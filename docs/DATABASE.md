# Database Documentation — ConsentIQ

## 1. Current Database Status

- **PostgreSQL Schema & Migration (`supabase/migrations/001_initial_schema.sql`):** `IMPLEMENTED`
- **Live Supabase Database Execution:** `NOT VERIFIED` (pending connection to a live Supabase project with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`)
- **Demo Fallback:** When Supabase is unconfigured, `src/lib/api.ts` continues to use `demoWithdrawalsStore` in browser memory.

---

## 2. Schema & Tables (`supabase/migrations/001_initial_schema.sql`)

### `public.profiles`
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `uuid` | `primary key references auth.users(id) on delete cascade` |
| `email` | `text` | `not null` |
| `name` | `text` | Nullable |
| `created_at` | `timestamptz` | `not null default now()` |
| `updated_at` | `timestamptz` | `not null default now()` |

- **Trigger:** `on_auth_user_created` (`public.handle_new_user()`, `SECURITY DEFINER`) automatically creates/updates the profile when a user signs up in `auth.users`.
- **RLS:** `SELECT` and `UPDATE` restricted to `auth.uid() = id`.

### `public.policy_analyses`
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `text` | `primary key` |
| `user_id` | `uuid` | `not null default auth.uid() references auth.users(id) on delete cascade` |
| `document_name` | `text` | Nullable |
| `analyzed_at` | `timestamptz` | `not null default now()` |
| `word_count` | `integer` | `not null default 0 check (word_count >= 0)` |
| `summary` | `text` | `not null` |
| `clauses` | `jsonb` | `not null default '[]'::jsonb` |
| `risks` | `jsonb` | `not null default '[]'::jsonb` |
| `missing_information` | `jsonb` | `not null default '[]'::jsonb` |
| `disclaimer` | `text` | `not null` |
| `created_at` | `timestamptz` | `not null default now()` |

- **Index:** `idx_policy_analyses_user_analyzed (user_id, analyzed_at desc)`
- **RLS:** `SELECT`, `INSERT`, `DELETE` restricted to `auth.uid() = user_id`.

### `public.withdrawal_requests`
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `text` | `primary key` (e.g., `WD-YYYY-...`) |
| `user_id` | `uuid` | `not null default auth.uid() references auth.users(id) on delete cascade` |
| `reference_id` | `text` | `not null check (char_length(trim(reference_id)) > 0)` |
| `request_type` | `text` | `check (request_type in ('Consent Withdrawal', 'Data Deletion'))` |
| `description` | `text` | Nullable |
| `status` | `text` | `default 'Submitted'`, `check (status in ('Submitted', 'Under Review', 'Processing', 'Completed'))` |
| `submitted_at` | `timestamptz` | `not null default now()` |
| `updated_at` | `timestamptz` | `not null default now()` |

- **Index:** `idx_withdrawal_requests_user_submitted (user_id, submitted_at desc)`
- **RLS:** `SELECT`, `INSERT` (enforces `status = 'Submitted'`), and `UPDATE` restricted to `auth.uid() = user_id`.
- **Status Guard Trigger:** `before_withdrawal_status_update` (`guard_withdrawal_status_update()`) blocks direct client `UPDATE`s to `status` unless executed inside `public.update_withdrawal_status()`.

### `public.withdrawal_audit_events` (Immutable / Append-Only)
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `text` | `primary key` |
| `withdrawal_id` | `text` | `not null references public.withdrawal_requests(id) on delete cascade` |
| `user_id` | `uuid` | `not null references auth.users(id) on delete cascade` |
| `previous_status` | `text` | `null` on creation, or valid `WithdrawalStatus` |
| `new_status` | `text` | `not null`, valid `WithdrawalStatus` |
| `timestamp` | `timestamptz` | `not null default now()` |
| `note` | `text` | Nullable |

- **Index:** `idx_withdrawal_audit_events_withdrawal_ts (withdrawal_id, timestamp asc)`
- **RLS:** **Read-only for clients** (`SELECT` where `auth.uid() = user_id`). No `INSERT`, `UPDATE`, or `DELETE` policies exist for `authenticated` or `anon` roles—clients cannot manipulate audit history.

---

## 3. Server-Side Triggers & RPCs

- **`on_withdrawal_request_created` (`handle_withdrawal_insert()`):** Automatically inserts the initial `Submitted` audit event when a `withdrawal_requests` row is created.
- **`public.update_withdrawal_status(p_id, p_status, p_note)` (`SECURITY DEFINER`):**
  1. Verifies `auth.uid()` owns the target `withdrawal_requests` row.
  2. Rejects any changes if current status is `Completed`.
  3. Enforces forward-only lifecycle transitions (`Submitted` → `Under Review` | `Processing` | `Completed`; `Under Review` → `Processing` | `Completed`; `Processing` → `Completed`; or same-status note append while not `Completed`).
  4. Updates `withdrawal_requests` and inserts the immutable audit event into `withdrawal_audit_events`.
