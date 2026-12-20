# Project Plan & Development Roadmap — ConsentIQ

## 1. Current Project Status

ConsentIQ has a complete React 19 + TypeScript + Vite 6 + Tailwind CSS v4 frontend and a newly implemented Supabase integration layer (`src/lib/supabase.ts`, `supabase/migrations/001_initial_schema.sql`, `supabase/functions/analyze-policy/index.ts`).

Because `.env` is configured locally (`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` set), Milestone 1 (live Supabase connection) is **PASS** and all 4 schema tables + `update_withdrawal_status` RPC are present in the live Supabase project (`status=200`). Authenticated cross-user RLS and Edge Function runtime tests remain **NOT VERIFIED**.

---

## 2. Status Breakdown: Implemented vs. Unverified vs. Pending

### Implemented (`IMPLEMENTED` — Verified in Codebase & Build)
- [x] Frontend UI: Public landing page (`/`), auth pages (`/login`, `/register`, `/forgot-password`, `/reset-password`), and 4-section protected workspace (`Dashboard`, `Policy Analysis`, `Withdrawal Tracker`, `Settings / About`).
- [x] Dark `#000000` glassmorphic design system (`src/index.css`), mobile bottom navigation, and `env(safe-area-inset-bottom)` spacing.
- [x] Supabase client (`src/lib/supabase.ts`) with `isSupabaseConfigured` guard preserving `Demo Preview` fallback.
- [x] Supabase Auth integration (`src/lib/auth-context.tsx`, `src/components/ui/modern-stunning-sign-in.tsx`, `src/components/ResetPassword.tsx`).
- [x] PostgreSQL schema, `profiles` trigger, RLS policies, forward-only `update_withdrawal_status` RPC, and read-only `withdrawal_audit_events` (`supabase/migrations/001_initial_schema.sql`).
- [x] Supabase Edge Function for server-side Gemini AI policy analysis (`supabase/functions/analyze-policy/index.ts`).
- [x] **Milestone 5 Persistence Hardening (`IMPLEMENTED`):** Live-mode empty/loading/error state isolation in `Dashboard.tsx`, `DashboardOverview.tsx`, `PolicyAnalysisView.tsx`, `auth-context.tsx`, and `api.ts` (never substituting demo records on Supabase query, Edge Function, or health-check failures; `bypassLogin` disabled when `isSupabaseConfigured` is `true`).
- [x] **Milestone 6 Security Audit, Cleanup & Unit Tests (`IMPLEMENTED`):**
  - Static security audit passed (no `dangerouslySetInnerHTML`, `eval`, `service_role`, or `GEMINI_API_KEY` in `src/`).
  - Hardened `supabase/functions/analyze-policy/index.ts` (explicit `.pdf`/`.txt` file type check, 250k char limit, safe `JSON.parse` handling).
  - Cleaned stale metadata/copy (`metadata.json`, `package.json` `"consentiq"` + cross-platform `clean` script, `mock-data.ts` Gemini copy).
  - Added Vitest unit tests (`src/lib/__tests__/api.test.ts`, `src/lib/__tests__/protected-route.test.tsx`) — 9/9 passing.
- [x] **Milestone 7 Production Readiness (`IMPLEMENTED` — Live Deployment `NOT VERIFIED`):**
  - Applied safe `npm audit fix` (reduced vulnerabilities from 19 down to 2: 0 critical, 0 high; remaining: `esbuild` low dev-only, `qs` moderate transitive from unused `express`).
  - Optimized Vite bundle with `React.lazy` route splitting and `manualChunks` (`vite.config.ts`).
  - Added `vercel.json` SPA rewrite rule (`/(.*) -> /index.html`) for direct route loads and refreshes.
- [x] TypeScript check (`npm run lint`), `npm test` (`vitest run`), and Vite build (`npm run build`) passing with exit code `0`.

### Verified (`PASS` in Live / Local Checks)
- [x] **Milestone 1 (Live Supabase Connection):** `isSupabaseConfigured` is `true`, `npm run lint` & `npm run build` pass, and live Supabase REST `HEAD` checks return `200 OK`.
- [x] **Milestone 2 (Partial — Schema & Anon RLS):** All 4 tables (`profiles`, `policy_analyses`, `withdrawal_requests`, `withdrawal_audit_events`) exist (`status=200`); `anon` insert on `withdrawal_audit_events` is blocked by RLS (`401`); `anon` `update_withdrawal_status` RPC call is blocked (`400: Authentication required.`).
- [x] **Milestone 4 (Deployment & 401 Probe):** `analyze-policy` deployed at `https://eymrucdxwknfyxsekafw.supabase.co/functions/v1/analyze-policy`; unauthenticated `POST` returns **HTTP `401`** (authenticated Text/TXT/PDF analysis `NOT VERIFIED`).
- [x] **Milestone 3 (Partial — Invalid Credentials):** `supabase.auth.signInWithPassword` with invalid credentials returns `Invalid login credentials`.

### Unverified (`NOT VERIFIED` — Requires Authenticated Test Users / Edge Function Deployment)
- [ ] **Milestone 2 (Remaining):** Cross-user RLS isolation with two separate authenticated users (User A vs. User B), `on_withdrawal_request_created` initial `Submitted` audit event, `before_withdrawal_status_update` guard trigger, and `update_withdrawal_status` forward-only transitions.
- [ ] **Milestone 3:** Live email/password signup, login, session persistence across reloads, password reset email/recovery, and logout.
- [ ] **Milestone 4:** Edge Function `analyze-policy` deployment with `GEMINI_API_KEY` and live PDF/text analysis.
- [ ] **Milestone 5:** End-to-end persistence of `policy_analyses`, `withdrawal_requests`, and `withdrawal_audit_events` across browser reloads.

### Pending (`PLANNED` / `PARTIALLY IMPLEMENTED`)
- [ ] Automated test suite (unit/component/integration tests — none installed yet).
- [ ] Global persistence for `SettingsAboutView` workspace preferences (`Show Demo Labels`, `Display Source Clauses`).
- [ ] Cleanup of stale template metadata (`metadata.json`, `package.json` `"name": "react-example"`, POSIX `clean` script).
- [ ] Production bundle code-splitting (`dist/assets/index-*.js` currently > 500 kB) and production deployment verification.

---

## 3. Dependencies & Blockers

| Blocker | Blocks | Owner / Resolution |
|---|---|---|
| Missing `.env` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) | Milestones 1, 3, 5 | Create Supabase project and populate local `.env` (gitignored) |
| Migration `001_initial_schema.sql` not yet applied | Milestones 1, 2, 3, 5 | Apply SQL migration in Supabase SQL Editor or via `supabase db push` |
| Production hosting & Git push | Milestone 7 (Vercel) | Local changes (37 working-tree entries) are uncommitted/unpushed; commit & push `main` to GitHub, connect repo to Vercel with `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY`, and add `<vercel-url>/reset-password` to Supabase Auth Redirect URLs |
| Supabase Auth Redirect URLs & Email Rate Limit | Milestone 3 (Auth & Two-User RLS) | Disable **Confirm email** for dev/testing or configure custom SMTP in Supabase Auth (hit `email rate limit exceeded` on `signUp`), and add `http://localhost:3000/reset-password` to Redirect URLs |

---

## 4. Prioritized Development Roadmap

### Milestone 1 — Live Supabase Connection & Configuration (`P0`)
- **Objective:** Connect the local ConsentIQ frontend to a live Supabase project without breaking `Demo Preview` fallback when env vars are removed.
- **Tasks:**
  1. Create `.env` locally (never commit) with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
  2. Start `npm run dev` and verify `isSupabaseConfigured` evaluates to `true`.
- **Acceptance Criteria:**
  - `npm run dev` loads without console initialization errors.
  - Unset `.env` still renders `Demo Preview` cleanly.

### Milestone 2 — Database Migration & RLS Verification (`P0`)
- **Objective:** Apply `supabase/migrations/001_initial_schema.sql` and prove user-level isolation and audit immutability.
- **Tasks:**
  1. Apply `001_initial_schema.sql` to the target Supabase PostgreSQL database.
  2. Test with two separate test accounts (User A and User B): verify User B cannot `SELECT`, `UPDATE`, or `DELETE` User A's `profiles`, `policy_analyses`, `withdrawal_requests`, or `withdrawal_audit_events`.
  3. Verify direct client `INSERT`/`UPDATE`/`DELETE` on `withdrawal_audit_events` and direct `status` updates on `withdrawal_requests` are rejected by RLS/triggers.
  4. Verify `update_withdrawal_status` RPC enforces forward-only transitions and blocks edits to `Completed` requests.
- **Acceptance Criteria:**
  - All 4 tables and triggers exist in `public` schema with RLS enabled.
  - Cross-user queries return 0 rows; direct audit table mutations fail with permission/trigger errors.
  - `/settings` **Check /api/health** shows `Connected` and header badge displays `API Connected`.

### Milestone 3 — Authentication Flow Testing (`P0`)
- **Objective:** Verify all Supabase Auth flows end-to-end in the browser.
- **Tasks:**
  1. Configure `http://localhost:3000/reset-password` in Supabase Auth Redirect URLs.
  2. Test `/register` (verify `public.profiles` row is auto-created by `on_auth_user_created`).
  3. Test `/login` with valid and invalid credentials (confirm `bypassLogin` is not triggered).
  4. Reload `/dashboard` to confirm session persistence; test `/forgot-password` -> `/reset-password` -> `updatePassword`; test `Sign Out`.
- **Acceptance Criteria:**
  - Unauthenticated access to `/dashboard`, `/policy-analysis`, `/withdrawal-tracker`, and `/settings` redirects to `/login`.
  - Authenticated session persists across hard browser refresh and clears completely on Sign Out.

### Milestone 4 — Gemini Edge Function Deployment & Testing (`P0`)
- **Objective:** Deploy `analyze-policy` and verify live AI screening with server-side `GEMINI_API_KEY`.
- **Tasks:**
  1. Set `GEMINI_API_KEY` via `supabase secrets set` and deploy `supabase/functions/analyze-policy`.
  2. Test `POST` invocation via `/policy-analysis` with pasted policy text, `.txt` upload, and `.pdf` upload.
  3. Verify unauthenticated requests to the Edge Function return `401`.
- **Acceptance Criteria:**
  - `analyzePolicy()` returns `dataMode: "live"` with `summary`, `clauses[]`, `risks[]`, and `missingInformation[]`.
  - No `GEMINI_API_KEY` appears in `dist/` or browser network requests.

### Milestone 5 — End-to-End Feature & Data Persistence Testing (`P1`)
- **Objective:** Verify full CRUD and reload persistence across all dashboard workflows.
- **Tasks:**
  1. Run a live policy analysis and confirm it persists in `policy_analyses` and reloads on refresh.
  2. Create a `Consent Withdrawal` and `Data Deletion` request in `/withdrawal-tracker`, advance statuses (`Submitted` → `Under Review` → `Processing` → `Completed`), and verify chronological `auditHistory`.
  3. Confirm `DashboardOverview` KPIs and charts reflect persisted live records.
- **Acceptance Criteria:**
  - Data survives hard refresh and re-login; `Demo Preview` notices do not appear for live records.

### Milestone 6 — Security Audit, Bug Fixing & Cleanup (`P1`)
- **Objective:** Address known discrepancies and harden the application before release.
- **Tasks:**
  1. Run a security review of RLS policies, Edge Function error handling, and `vite.config.ts` / `AuthContext` edge cases.
  2. Clean up stale template metadata (`metadata.json`, `package.json` name, Windows `clean` script, and `mock-data.ts` line 367 `"OpenAI"` copy).
  3. Wire `SettingsAboutView` preferences (`Show Demo Labels`, `Display Source Clauses`) if desired, or document as intentional session toggles.
  4. Add initial Vitest/Playwright tests for `api.ts`, `auth-context.tsx`, and `ProtectedRoute.tsx` (see [TESTING.md](./TESTING.md)).
- **Acceptance Criteria:**
  - Zero critical/high security findings; `npm run lint` and `npm run build` pass cleanly.

### Milestone 7 — Production Readiness (`P2`)
- **Objective:** Optimize bundle size, configure production environment, and verify live deployment.
- **Tasks:**
  1. Add Vite `manualChunks` / dynamic imports to resolve the `>500 kB` chunk-size warning.
  2. Set production `APP_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and Supabase production Redirect URLs.
  3. Run final `npm run lint`, `npm run build`, and live production smoke test across desktop and mobile viewports.
- **Acceptance Criteria:**
  - Production build passes with no oversized chunk warnings; all routes and auth/data flows pass smoke verification on the deployed URL.
