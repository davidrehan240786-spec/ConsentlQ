# API Documentation — ConsentIQ

## 1. Current Implementation Status

- **Supabase Client Data & RPC Layer (`src/lib/api.ts`, `src/lib/supabase.ts`):** `IMPLEMENTED` (Live runtime `NOT VERIFIED` until tested with real Supabase credentials)
- **Supabase Edge Function (`supabase/functions/analyze-policy/index.ts`):** `IMPLEMENTED` (Deployment & live Gemini call `NOT VERIFIED`)
- **Demo Preview Fallback (`src/lib/mock-data.ts`):** `IMPLEMENTED` (automatically used when `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` are not set or the Edge Function is unavailable)

---

## 2. Application Data & Edge Function Operations

### Health Check (`checkApiHealth()`)
- **Supabase Mode:** Queries `withdrawal_requests` (`head: true`) to verify connectivity. Returns `mode: "live"`, `databaseConnected: true`, `aiConfigured: true` when reachable.
- **Fallback Mode:** Checks `GET /api/health` if `VITE_API_BASE_URL` is used, otherwise returns `mode: "demo"`.

### Policy Analysis (`analyzePolicy({ policyText, file })` & `listPolicyAnalyses()`)
- **Edge Function:** `POST /functions/v1/analyze-policy` (invoked via `supabase.functions.invoke("analyze-policy", { body })`).
  - Requires `Authorization: Bearer <supabase-jwt>`.
  - Accepts JSON (`{ policyText, documentName? }`) or `FormData` (`file` `.pdf`/`.txt` up to 10 MB + optional `policyText`).
  - Calls `@google/genai` (`gemini-2.5-flash`) using server-side `GEMINI_API_KEY`.
  - Returns `PolicyAnalysisResult` with `dataMode: "live"` and `AI_SCREENING_DISCLAIMER`.
- **Persistence:** `src/lib/api.ts` inserts live results into `public.policy_analyses` and loads history via `listPolicyAnalyses()`.
- **Fallback:** Returns `buildDemoPolicyAnalysis()` with `dataMode: "demo"` and a clear UI notice.

### Withdrawals & Audit History (`src/lib/api.ts`)
| Operation | Supabase Implementation | Demo Fallback |
|---|---|---|
| `listWithdrawals()` | `SELECT` from `withdrawal_requests` with nested `withdrawal_audit_events` | `demoWithdrawalsStore` |
| `getWithdrawalById(id)` | `SELECT` single `withdrawal_requests` + `withdrawal_audit_events` | `demoWithdrawalsStore` |
| `createWithdrawal(payload)` | `INSERT` into `withdrawal_requests` (`status: "Submitted"`); DB trigger creates initial `withdrawal_audit_events` row | `demoWithdrawalsStore` |
| `updateWithdrawalStatus(id, payload)` | `supabase.rpc("update_withdrawal_status", { p_id, p_status, p_note })` enforcing valid transitions & immutable audit log | `demoWithdrawalsStore` |

---

## 3. Authentication Operations (`src/lib/auth-context.tsx`)

| Operation | Supabase Implementation | Fallback (Unconfigured) |
|---|---|---|
| `refreshSession()` | `supabase.auth.getSession()` + `onAuthStateChange` | `GET /api/auth/me` or `consentiq_bypass_user` |
| `login(email, password)` | `supabase.auth.signInWithPassword` | `bypassLogin` in `SignIn1` |
| `register(name, email, password)` | `supabase.auth.signUp` | `POST /api/auth/register` |
| `requestPasswordReset(email)` | `supabase.auth.resetPasswordForEmail` | `POST /api/auth/forgot-password` |
| `updatePassword(newPassword)` | `supabase.auth.updateUser` | Error (requires Supabase) |
| `logout()` | `supabase.auth.signOut()` | `POST /api/auth/logout` |
