# Features Inventory — ConsentIQ

This document catalogs every feature present in the codebase and its verified implementation status.

---

## Status Legend

- **IMPLEMENTED:** Fully functional in the current codebase.
- **PARTIALLY IMPLEMENTED:** Frontend UI, types, and demo/fallback behavior are implemented; backend API/persistence/AI execution is not yet connected.
- **PLANNED:** Referenced in UI/comments/contracts as future work, not yet built.

---

## 1. Public Landing Page (`/`)

| Feature | Location | Status |
|---|---|---|
| Responsive `Navbar` with scroll blur & mobile drawer | `src/components/Navbar.tsx` | `IMPLEMENTED` |
| `Hero` with WebGL `Orb`, floating preview cards, CTAs | `src/components/Hero.tsx` | `IMPLEMENTED` |
| `About`, `Stats`, `Features`, `Product` walkthrough | `src/components/About.tsx`, `Stats.tsx`, `Features.tsx`, `Product.tsx` | `IMPLEMENTED` |
| `Testimonials` (scenarios), `Blog` (guides), `FAQ`, `Footer` | `src/components/Testimonials.tsx`, `Blog.tsx`, `FAQ.tsx`, `Footer.tsx` | `IMPLEMENTED` |
| Scroll-reveal intersection animations | `src/lib/useScrollReveal.ts` | `IMPLEMENTED` |

---

## 2. Authentication & Session Workspace Entry

| Feature | Location | Status | Notes |
|---|---|---|---|
| Protected route wrapper | `src/components/ProtectedRoute.tsx` | `IMPLEMENTED` | Redirects unauthenticated users to `/login` |
| Session check (`GET /api/auth/me`) | `src/lib/auth-context.tsx` | `PARTIALLY IMPLEMENTED` | Falls back to `sessionStorage` bypass user |
| Temporary login bypass (`bypassLogin`) | `src/components/ui/modern-stunning-sign-in.tsx` | `IMPLEMENTED` (Temporary) | Submitting `/login` enters workspace without backend auth |
| User registration (`POST /api/auth/register`) | `src/components/ui/animated-characters-signup-page.tsx` | `PARTIALLY IMPLEMENTED` | UI ready; requires backend endpoint |
| Password reset (`POST /api/auth/forgot-password`) | `src/components/ForgotPassword.tsx` | `PARTIALLY IMPLEMENTED` | UI ready; requires backend endpoint |
| Sign out (`POST /api/auth/logout`) | `src/lib/auth-context.tsx` | `IMPLEMENTED` | Clears `sessionStorage` bypass key and calls `/api/auth/logout` |

---

## 3. Dashboard Overview (`/dashboard`)

| Feature | Location | Status |
|---|---|---|
| KPI summary cards (requests, completion %, policies analysed, risks) | `src/components/dashboard/DashboardOverview.tsx` | `IMPLEMENTED` |
| Risk distribution chart & activity series (`recharts`) | `src/components/dashboard/DashboardOverview.tsx` | `IMPLEMENTED` (uses `CONSENT_ACTIVITY_SERIES` mock + live/demo state) |
| Recent withdrawals list with click-through to detail | `src/components/dashboard/DashboardOverview.tsx` | `IMPLEMENTED` |
| Recent activity feed combining audit events & analyses | `src/components/dashboard/DashboardOverview.tsx` | `IMPLEMENTED` |

---

## 4. Policy Analysis (`/policy-analysis`)

| Feature | Location | Status |
|---|---|---|
| Paste policy text & Load Sample (`SAMPLE_PRIVACY_POLICY`) | `src/components/dashboard/PolicyAnalysisView.tsx` | `IMPLEMENTED` |
| `.pdf` and `.txt` file upload (10 MB max, `FileReader` for `.txt`) | `src/components/dashboard/PolicyAnalysisView.tsx` | `IMPLEMENTED` |
| Unified `POST /api/analyze` API call | `src/lib/api.ts` | `PARTIALLY IMPLEMENTED` (falls back to `buildDemoPolicyAnalysis`) |
| Executive summary & clause-by-clause translation cards | `src/components/dashboard/PolicyAnalysisView.tsx` | `IMPLEMENTED` |
| Severity-filtered risk observations (`High`, `Medium`, `Low`, `Informational`) | `src/components/dashboard/PolicyAnalysisView.tsx` | `IMPLEMENTED` |
| Missing policy disclosures list with recommended actions | `src/components/dashboard/PolicyAnalysisView.tsx` | `IMPLEMENTED` |
| Analysis history switcher (in-memory for current session) | `src/components/dashboard/PolicyAnalysisView.tsx` | `IMPLEMENTED` |

---

## 5. Withdrawal Tracker (`/withdrawal-tracker`)

| Feature | Location | Status |
|---|---|---|
| Create `Consent Withdrawal` / `Data Deletion` request | `src/components/dashboard/WithdrawalTrackerView.tsx` | `PARTIALLY IMPLEMENTED` (persists to `demoWithdrawalsStore` when offline) |
| Search by ID/reference & filter by status/type | `src/components/dashboard/WithdrawalTrackerView.tsx` | `IMPLEMENTED` |
| Status lifecycle updates (`Submitted`, `Under Review`, `Processing`, `Completed`) | `src/components/dashboard/WithdrawalTrackerView.tsx` | `PARTIALLY IMPLEMENTED` (calls `PATCH /api/withdrawals/:id`, falls back to demo store) |
| Append-only chronological `auditHistory` timeline | `src/components/dashboard/WithdrawalTrackerView.tsx` | `IMPLEMENTED` |

---

## 6. Settings / About (`/settings`)

| Feature | Location | Status |
|---|---|---|
| Product overview & AI screening disclaimer | `src/components/dashboard/SettingsAboutView.tsx` | `IMPLEMENTED` |
| Prepared Backend API Contracts reference & live `/api/health` re-check | `src/components/dashboard/SettingsAboutView.tsx` | `IMPLEMENTED` |
| Basic Preferences (`Show Demo Labels`, `Display Source Clauses`) | `src/components/dashboard/SettingsAboutView.tsx` | `PARTIALLY IMPLEMENTED` (session-only local React state; not persisted or wired globally) |
| Active account/session display & Sign Out button | `src/components/dashboard/SettingsAboutView.tsx` | `IMPLEMENTED` |
