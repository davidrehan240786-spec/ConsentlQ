# Architecture — ConsentIQ

**As of:** 20 December 2026 (Commit `62cb10d`)

---

## 1. High-Level Architecture

```text
Browser (React 19 + TypeScript + Vite SPA)
 ├── Public Landing (/)
 ├── Auth (/login, /signup, /register, /forgot-password, /reset-password)
 └── Protected Workspace (/dashboard, /policy-analysis, /withdrawal-tracker, /settings)
       │
       ├──► Supabase Auth (email/password, JWT sessions, password reset)
       ├──► Supabase PostgreSQL (RLS-enforced tables + update_withdrawal_status RPC)
       └──► Supabase Edge Function (analyze-policy, Deno)
                  └──► Google Gemini v1beta REST API (x-goog-api-key server secret)
```

External browser handoff:
- **Gmail Compose Handoff:** `window.open("https://mail.google.com/mail/?view=cm&fs=1&...", "_blank", "noopener,noreferrer")` from `WithdrawalTrackerView.tsx`. No server-side email relay exists.

---

## 2. Project Structure

| Path | Responsibility |
| --- | --- |
| `src/App.tsx` | Route definitions, lazy route splitting, `AuthProvider`, `ProtectedRoute` |
| `src/index.css` | Tailwind v4 theme tokens, `#000000` base, `.glass` utility |
| `src/components/Dashboard.tsx` | Authenticated shell (sidebar, mobile bottom nav, header, section routing, `selectedAnalysisId`, `selectedWithdrawalId`, `withdrawalPrefill`) |
| `src/components/dashboard/DashboardOverview.tsx` | KPIs, **Recent Policy Screenings** table, Risk Distribution chart, Policy Analysis Summary donut, Recent Activity |
| `src/components/dashboard/PolicyAnalysisView.tsx` | Text/PDF/TXT input, 4 result tabs, severity filtering, **Risk-to-Action Quick Launch** |
| `src/components/dashboard/WithdrawalTrackerView.tsx` | Create form, sticky request list, unbroken status filter bar, header response-period selector, 3-tab **Request Record** panel, formal letter & Gmail handoff |
| `src/components/dashboard/SettingsAboutView.tsx` | Product overview, disclaimer, workspace preferences, response deadline default, account/Sign Out |
| `src/components/ui/animated-characters-auth-page.tsx` | Shared split-screen `/login` and `/signup` component |
| `src/lib/supabase.ts` | Browser Supabase client (`isSupabaseConfigured`) |
| `src/lib/auth-context.tsx` | Auth state, login, register, logout, password reset, session restoration |
| `src/lib/api.ts` | `checkApiHealth`, `analyzePolicy`, `listPolicyAnalyses`, `listWithdrawals`, `getWithdrawalById`, `createWithdrawal`, `updateWithdrawalStatus` |
| `src/lib/consent-types.ts` | Shared TypeScript domain models (`PolicyAnalysisResult`, `WithdrawalRequest`, `WithdrawalPrefill`, `AuditEvent`, `formatWithdrawalDisplayId`) |
| `src/lib/withdrawal-utils.ts` | Response deadline math (`localStorage`), letter generator, `gmailComposeLink`, `buildMailtoHref`, `extractPrioritizedContactEmail`, `inferRequestTypeFromRisk`, `buildRiskWithdrawalPrefill` |
| `supabase/migrations/001_initial_schema.sql` | PostgreSQL tables, indexes, RLS policies, triggers, and `update_withdrawal_status` RPC |
| `supabase/functions/analyze-policy/index.ts` | Deno Edge Function calling Gemini `v1beta` REST API |
| `vercel.json` | SPA rewrite rule for client-side routing |

---

## 3. Data Flow Highlights

### Policy Analysis
1. User pastes text or attaches `.pdf` / `.txt` (≤ 10 MB) in `PolicyAnalysisView.tsx`.
2. `analyzePolicy()` in `src/lib/api.ts` calls `supabase.functions.invoke("analyze-policy")` with the user's JWT access token (`FormData` for files, JSON for pasted text).
3. On `FunctionsHttpError`, `analyzePolicy()` extracts `{ error, message }` from `error.context.json()`.
4. Edge Function validates JWT, size limits, and file type; calls Gemini `v1beta` (`gemini-2.5-flash` → `gemini-2.0-flash` fallback on `404`); strips markdown code fences; parses structured JSON; persists to `policy_analyses` (in live mode) or returns structured error JSON.
5. In live mode, failed requests never silently fall back to fabricated mock results.

### Risk-to-Action Quick Launch
1. On a `High`-severity risk card, `extractPrioritizedContactEmail()` scans pasted/TXT text and structured analysis fields (`privacy`, `dpo`, `legal`, else first valid email).
2. `buildRiskWithdrawalPrefill()` infers `Data Deletion` vs. `Consent Withdrawal` and populates `withdrawalPrefill` in `Dashboard.tsx`.
3. `Dashboard.tsx` navigates to `/withdrawal-tracker`, where `WithdrawalTrackerView.tsx` opens and prefills the create form (never auto-submitting).

### Withdrawal Tracking & Immutable Audit Trail
1. Requests are inserted into `withdrawal_requests` with status `Submitted`.
2. Trigger `on_withdrawal_request_created` inserts the initial `Submitted` row into `withdrawal_audit_events`.
3. Status transitions and confirmation notes (e.g., **Confirm Email Sent**) execute exclusively through `public.update_withdrawal_status(p_id, p_status, p_note)`.

---

## 4. Deployment Architecture

- **Frontend:** Built with `vite build` to `dist/` with route-level lazy chunks (`ForgotPassword`, `ResetPassword`, `Dashboard`, `animated-characters-auth-page`). Configured for Vercel SPA hosting via `vercel.json`.
- **Backend:** Hosted on Supabase (PostgreSQL, Auth, Edge Functions).
- **Related Docs:** [DATABASE.md](./DATABASE.md) · [API.md](./API.md) · [AUTH.md](./AUTH.md) · [INTEGRATIONS.md](./INTEGRATIONS.md)
