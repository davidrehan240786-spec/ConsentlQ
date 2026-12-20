# Database Schema — ConsentIQ

**Source of Truth:** `supabase/migrations/001_initial_schema.sql`
**As of:** 20 December 2026

> No additional migrations exist beyond `001_initial_schema.sql`. All four tables enable Row Level Security (`RLS`).

---

## 1. Tables

### `public.profiles`
| Column | Type | Constraints / Default |
| --- | --- | --- |
| `id` | `uuid` | `PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE` |
| `email` | `text` | `NOT NULL` |
| `name` | `text` | Nullable |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

**RLS Policies:**
- `SELECT`: `auth.uid() = id` ("Users can view their own profile")
- `UPDATE`: `auth.uid() = id` (`USING` + `WITH CHECK`) ("Users can update their own profile")

### `public.policy_analyses`
| Column | Type | Constraints / Default |
| --- | --- | --- |
| `id` | `text` | `PRIMARY KEY` |
| `user_id` | `uuid` | `NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE` |
| `document_name` | `text` | Nullable |
| `analyzed_at` | `timestamptz` | `NOT NULL DEFAULT now()` |
| `word_count` | `integer` | `NOT NULL DEFAULT 0 CHECK (word_count >= 0)` |
| `summary` | `text` | `NOT NULL` |
| `clauses` | `jsonb` | `NOT NULL DEFAULT '[]'::jsonb` |
| `risks` | `jsonb` | `NOT NULL DEFAULT '[]'::jsonb` |
| `missing_information` | `jsonb` | `NOT NULL DEFAULT '[]'::jsonb` |
| `disclaimer` | `text` | `NOT NULL` |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

**Index:** `idx_policy_analyses_user_analyzed (user_id, analyzed_at DESC)`
**RLS Policies:** `SELECT`, `INSERT`, `DELETE` where `auth.uid() = user_id`.

### `public.withdrawal_requests`
| Column | Type | Constraints / Default |
| --- | --- | --- |
| `id` | `text` | `PRIMARY KEY` (e.g., `WD-2026-...`) |
| `user_id` | `uuid` | `NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE` |
| `reference_id` | `text` | `NOT NULL CHECK (char_length(trim(reference_id)) > 0)` |
| `request_type` | `text` | `NOT NULL CHECK (request_type IN ('Consent Withdrawal', 'Data Deletion'))` |
| `description` | `text` | Nullable |
| `status` | `text` | `NOT NULL DEFAULT 'Submitted' CHECK (status IN ('Submitted', 'Under Review', 'Processing', 'Completed'))` |
| `submitted_at` | `timestamptz` | `NOT NULL DEFAULT now()` |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

**Index:** `idx_withdrawal_requests_user_submitted (user_id, submitted_at DESC)`
**RLS Policies:**
- `SELECT`: `auth.uid() = user_id`
- `INSERT`: `auth.uid() = user_id AND status = 'Submitted'`
- `UPDATE`: `auth.uid() = user_id` (`USING` + `WITH CHECK`); direct status changes are blocked by trigger `before_withdrawal_status_update`.

### `public.withdrawal_audit_events`
| Column | Type | Constraints / Default |
| --- | --- | --- |
| `id` | `text` | `PRIMARY KEY` (`EVT-...`) |
| `withdrawal_id` | `text` | `NOT NULL REFERENCES public.withdrawal_requests(id) ON DELETE CASCADE` |
| `user_id` | `uuid` | `NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE` |
| `previous_status` | `text` | Nullable; `CHECK` in `('Submitted', 'Under Review', 'Processing', 'Completed')` |
| `new_status` | `text` | `NOT NULL CHECK` in `('Submitted', 'Under Review', 'Processing', 'Completed')` |
| `timestamp` | `timestamptz` | `NOT NULL DEFAULT now()` |
| `note` | `text` | Nullable |

**Index:** `idx_withdrawal_audit_events_withdrawal_ts (withdrawal_id, timestamp ASC)`
**RLS Policies:** `SELECT` only (`auth.uid() = user_id`). **No client `INSERT`, `UPDATE`, or `DELETE` policies exist.**

---

## 2. Triggers & Functions

| Object | Kind | Purpose |
| --- | --- | --- |
| `public.handle_new_user()` + `on_auth_user_created` | `SECURITY DEFINER` trigger on `auth.users` | Upserts a matching row into `public.profiles` on user signup |
| `public.handle_withdrawal_insert()` + `on_withdrawal_request_created` | `SECURITY DEFINER` trigger on `withdrawal_requests` | Automatically appends the initial `Submitted` audit event (`"Withdrawal request submitted."`) |
| `public.guard_withdrawal_status_update()` + `before_withdrawal_status_update` | `BEFORE UPDATE` trigger on `withdrawal_requests` | Blocks direct `status` updates unless `app.allow_status_update = 'true'` is set by the RPC |
| `public.update_withdrawal_status(p_id, p_status, p_note)` | `SECURITY DEFINER` RPC | Requires `auth.uid()`, checks row ownership, rejects changes to `Completed` records, enforces forward-only transitions (or same-status note append when `p_note` is non-empty), updates status, and appends to `withdrawal_audit_events` |

---

## 3. Verification Status

- Schema tables accessible and `anon` writes/RPC blocked: previously verified (`PASS`).
- **Two-user authenticated RLS isolation test:** `OUTSTANDING` — must be executed with two separate authenticated Supabase user sessions before claiming full multi-tenant verification. See [TESTING.md](./TESTING.md).
