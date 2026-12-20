# Feature Inventory — ConsentIQ

**As of:** 20 December 2026 (Commit `62cb10d`)

Status legend:
- `IMPLEMENTED` — Present in source code and covered by `tsc --noEmit` / unit tests / build.
- `IMPLEMENTED (NOT BROWSER-VERIFIED)` — Implemented and built, pending live Chrome interactive verification.
- `PLANNED` — Not yet implemented.

---

## 1. Public Marketing Site (`/`)

| Feature | File(s) | Status |
| --- | --- | --- |
| Navigation bar with mobile menu & Escape handling | `src/components/Navbar.tsx` | `IMPLEMENTED (NOT BROWSER-VERIFIED)` |
| Hero section with Orb visual & restrained sample cards | `src/components/Hero.tsx` | `IMPLEMENTED (NOT BROWSER-VERIFIED)` |
| Platform Structure stats & Capabilities grid | `src/components/Stats.tsx`, `src/components/Features.tsx` | `IMPLEMENTED (NOT BROWSER-VERIFIED)` |
| Product Walkthrough, Testimonials, Blog, FAQ, CTA, Footer | `src/components/Product.tsx`, `Testimonials.tsx`, `Blog.tsx`, `FAQ.tsx`, `CTA.tsx`, `Footer.tsx` | `IMPLEMENTED (NOT BROWSER-VERIFIED)` |

---

## 2. Authentication & Access Control

| Feature | Route / File | Status |
| --- | --- | --- |
| Unified split-screen Login & Signup with animated characters | `/login`, `/signup`, `/register` (`animated-characters-auth-page.tsx`) | `IMPLEMENTED` (tested in `auth-split-page.test.tsx`) |
| Password recovery & reset | `/forgot-password`, `/reset-password` | `IMPLEMENTED (NOT BROWSER-VERIFIED)` |
| Protected route guard redirecting unauthenticated users | `src/components/ProtectedRoute.tsx` | `IMPLEMENTED` (tested in `protected-route.test.tsx`) |
| Supabase Auth session persistence, refresh & logout | `src/lib/auth-context.tsx` | `IMPLEMENTED` (tested in `auth-context.test.tsx`) |

---

## 3. Dashboard (`/dashboard`)

| Feature | File(s) | Status |
| --- | --- | --- |
| Live KPIs derived from persisted user records | `src/components/dashboard/DashboardOverview.tsx` | `IMPLEMENTED` |
| **Recent Policy Screenings** table (latest 5, newest-first, clickable to open analysis; mobile card list) | `DashboardOverview.tsx`, `Dashboard.tsx` | `IMPLEMENTED` (tested in `dashboard-overview.test.tsx`) |
| Recent Withdrawal Requests list with canonical `WD-...` IDs | `DashboardOverview.tsx` | `IMPLEMENTED` |
| Risk Distribution bar chart & Policy Analysis Summary donut | `DashboardOverview.tsx` | `IMPLEMENTED (NOT BROWSER-VERIFIED)` |
| Recent Activity feed derived from actual records | `DashboardOverview.tsx` | `IMPLEMENTED` |

---

## 4. Policy Analysis (`/policy-analysis`)

| Feature | File(s) | Status |
| --- | --- | --- |
| Pasted text, `.txt`, and `.pdf` upload (max 10 MB, 250,000 chars) | `src/components/dashboard/PolicyAnalysisView.tsx` | `IMPLEMENTED` (live 176.4 KB PDF re-test pending Edge Function redeploy) |
| Live word & character counter, **Clear** button, **Load Sample** | `PolicyAnalysisView.tsx` | `IMPLEMENTED` |
| Dynamic result tabs: **Summary**, **Clauses**, **Risks**, **Missing Info** | `PolicyAnalysisView.tsx` | `IMPLEMENTED` (tested in `policy-analysis-view.test.tsx`) |
| Clickable risk severity cards filtering the **Risks** tab | `PolicyAnalysisView.tsx` | `IMPLEMENTED` |
| **Re-analyze / New Policy** action | `PolicyAnalysisView.tsx` | `IMPLEMENTED` |
| **Risk-to-Action Quick Launch** (email extraction prioritizing `privacy`/`dpo`/`legal` + **Create Withdrawal Request** on `High` risks) | `PolicyAnalysisView.tsx`, `src/lib/withdrawal-utils.ts` | `IMPLEMENTED` (tested across 3 test files) |

---

## 5. Withdrawal Tracker (`/withdrawal-tracker`)

| Feature | File(s) | Status |
| --- | --- | --- |
| Create `Consent Withdrawal` / `Data Deletion` request with synthetic Reference ID (`CW-2026-5201` placeholder) & **Fill Sample Request** | `src/components/dashboard/WithdrawalTrackerView.tsx` | `IMPLEMENTED` (Supabase-backed) |
| Prefill notice banner from Risk-to-Action (no auto-submit) | `WithdrawalTrackerView.tsx` | `IMPLEMENTED` (tested) |
| Sticky left request-list column (`xl:sticky xl:top-6 xl:self-start`) & single-column mobile layout | `WithdrawalTrackerView.tsx` | `IMPLEMENTED (NOT BROWSER-VERIFIED)` |
| Unbroken horizontal status filter bar (`flex-nowrap overflow-x-auto`) + search + request type filter | `WithdrawalTrackerView.tsx` | `IMPLEMENTED` (tested) |
| Single **Response Period** selector (`15/30/45/60/90` + `Custom` 1–365 input) in header | `WithdrawalTrackerView.tsx` | `IMPLEMENTED` (tested) |
| Deadline countdown badges (`Due in X days`, `Due today`, `Overdue by X days`, `Completed` never overdue) | `WithdrawalTrackerView.tsx`, `withdrawal-utils.ts` | `IMPLEMENTED` (tested) |
| **Request Record** 3-tab panel (**Details & Status**, **Request Letter**, **Audit History**) | `WithdrawalTrackerView.tsx` | `IMPLEMENTED` (tested) |
| Natural-height formal letter preview, **Copy Letter**, **Send via Email** (Gmail compose URL) | `WithdrawalTrackerView.tsx`, `withdrawal-utils.ts` | `IMPLEMENTED` (tested) |
| Distinct **Email Handoff Initiated** vs. **User-Confirmed Email Sent** audit workflow | `WithdrawalTrackerView.tsx` | `IMPLEMENTED (NOT BROWSER-VERIFIED)` |
| Keyboard-accessible table rows (`tabIndex={0}` + Enter/Space) & linked form labels | `WithdrawalTrackerView.tsx` | `IMPLEMENTED` (commit `62cb10d`) |

---

## 6. Settings / About (`/settings`)

| Feature | File(s) | Status |
| --- | --- | --- |
| Product overview & non-legal screening disclaimer | `src/components/dashboard/SettingsAboutView.tsx` | `IMPLEMENTED` |
| Basic preferences + configurable **Withdrawal Response Deadline Period** (`1–365` days) with limitation note | `SettingsAboutView.tsx` | `IMPLEMENTED` |
| Account / Session info & single **Sign Out** button | `SettingsAboutView.tsx` | `IMPLEMENTED` |

---

## 7. Planned / Not Implemented

- `PLANNED` — Server-side email sending (SMTP / Resend) instead of browser Gmail compose handoff.
- `PLANNED` — Multi-user team workspaces / shared organizational RBAC.
- `PLANNED` — Exportable PDF/CSV audit and policy analysis reports.
- `PLANNED` — Persisting workspace preferences and response period default in `profiles`.
