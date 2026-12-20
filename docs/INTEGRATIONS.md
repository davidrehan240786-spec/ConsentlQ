# Integrations — ConsentIQ

**As of:** 20 December 2026 (Commit `62cb10d`)

---

## 1. Active Integrations

| Service | Purpose | Configuration | Status |
| --- | --- | --- | --- |
| **Supabase Auth** | Email/password authentication, JWT sessions, password recovery | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Connected (live browser auth flow re-verification pending) |
| **Supabase PostgreSQL + RLS** | Stores `profiles`, `policy_analyses`, `withdrawal_requests`, `withdrawal_audit_events` | `supabase/migrations/001_initial_schema.sql` | Schema applied; two-user RLS isolation test outstanding |
| **Supabase Edge Functions** | Hosts `analyze-policy` (Deno) with JWT verification | `supabase/functions/analyze-policy/index.ts` | Deployed (`401` unauthenticated verified); redeploy recommended with latest REST API fix |
| **Google Gemini (`v1beta` REST API)** | Policy text/PDF/TXT structured screening via `gemini-2.5-flash` (`gemini-2.0-flash` fallback on `404`) | `GEMINI_API_KEY` in Supabase Edge Function Secrets only | Secret configured; live 176.4 KB PDF re-test pending redeploy |
| **Gmail Compose Handoff** | Opens prefilled Gmail compose tab (`https://mail.google.com/mail/?view=cm&fs=1&...`) with recipient, subject, and generated formal letter | Client-side `gmailComposeLink()` in `src/lib/withdrawal-utils.ts` | Implemented (`window.open(..., "_blank", "noopener,noreferrer")`); Copy Letter fallback preserved |
| **Vercel** | Static SPA hosting with client-side route rewrites | `vercel.json` | Configuration ready; production URL pending manual confirmation |

---

## 2. Notable Package Details

- `@google/genai` is listed in `package.json`, while the deployed `supabase/functions/analyze-policy/index.ts` calls the Gemini `v1beta` REST API directly via `fetch` to avoid Deno npm polyfill issues and expose exact HTTP status codes.
- `express` is listed in `package.json` but not used by the Vite/Supabase architecture.
- No SMTP/Resend transactional email integration is implemented. Delivery is never claimed automatically on Gmail handoff; users must explicitly click **Confirm Email Sent**.
