# Development Plan & Roadmap — ConsentIQ

**As of:** 20 December 2026 (Latest confirmed commit: `62cb10d`)

---

## 1. Completed Milestones

- [x] **M0 — Initial Frontend & Documentation Foundation:** React 19 + TypeScript + Vite SPA, marketing landing page, dark `#000000` glassmorphic design system, and `docs/` documentation index.
- [x] **M1 — Supabase Integration & Configuration:** `src/lib/supabase.ts`, `.env` / `.env.example` cleanup, `AuthProvider` with Supabase Auth, and live vs. unconfigured isolation.
- [x] **M2 — Database Schema & RLS Migration:** `supabase/migrations/001_initial_schema.sql` (`profiles`, `policy_analyses`, `withdrawal_requests`, `withdrawal_audit_events`, triggers, and `update_withdrawal_status()` RPC).
- [x] **M3 — Unified Auth & Protected Routes:** Shared split-screen `/login` & `/signup`, `/forgot-password`, `/reset-password`, and `ProtectedRoute`.
- [x] **M4 — Gemini Edge Function (`analyze-policy`):** Deployed with JWT `401` guard and refactored to Gemini `v1beta` REST API with structured error handling (redeploy recommended for latest fix).
- [x] **M5 — Live Data Persistence & Polish:** Removed fabricated demo data from live mode, unified canonical `WD-...` IDs, polished Dashboard/Policy Analysis/Withdrawal Tracker/Settings views.
- [x] **M6 — PRD v2.1 Features:**
  - Formal Withdrawal Letter Generator & Gmail compose handoff with distinct **Email Handoff Initiated** vs. **User-Confirmed Email Sent** audit workflow.
  - Configurable `1–365`-day Response Period countdown (`15/30/45/60/90` + `Custom`), excluding `Completed` requests from overdue.
  - **Risk-to-Action Quick Launch** (email extraction prioritizing `privacy`/`dpo`/`legal` + prefilled form from `High`-severity risks).
  - Replaced sparse Dashboard trend chart with **Recent Policy Screenings** table.
- [x] **M7 — Site-Wide `/unslop`, Layout & Accessibility Refinement:** Normalized radii, weights, glows, and transitions; sticky two-column Withdrawal Tracker with 3 compact tabs and `flex-nowrap` filter bar; fixed label/ARIA/keyboard accessibility issues (`62cb10d`).
- [x] **M8 — Automated Checks:** `npm run lint`, `npm test` (`8` files, `37/37`), and `npm run build` passing.

---

## 2. Outstanding Verification (P0 / P1)

| Priority | Task | Blocker / Dependency |
| --- | --- | --- |
| **P0** | Redeploy updated `analyze-policy` Edge Function & verify live 176.4 KB PDF upload | Manual deploy via Supabase Dashboard + authenticated session |
| **P0** | Complete live two-user Supabase RLS isolation test (`profiles`, `policy_analyses`, `withdrawal_requests`, `withdrawal_audit_events`, RPC) | Two separate authenticated test sessions |
| **P1** | Run live Chrome browser audit at `1440×900`, `768×1024`, and `390×844` | Enable Chrome remote debugging (`chrome://inspect/#remote-debugging`) |
| **P1** | Smoke-test live `/forgot-password` → `/reset-password` and Gmail compose → **Confirm Email Sent** flow | Live browser session |
| **P1** | Confirm Vercel production deployment URL & configure Supabase Auth redirect URLs | Manual Vercel import/deploy |

---

## 3. Future Roadmap (P2)

- Persist workspace preferences and default response period in `public.profiles`.
- Exportable PDF/CSV policy screening and withdrawal audit evidence reports.
- Optional server-side transactional email delivery (SMTP/Resend).
- Multi-user organizational workspaces and role-based access control.
- Remove unused template dependencies (`express`, `@google/genai` from client `package.json`) when safe.
