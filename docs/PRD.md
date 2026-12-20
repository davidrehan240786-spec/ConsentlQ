# Product Requirements Document (PRD) — ConsentIQ

## 1. Product Identity & Overview

- **Product Name:** ConsentIQ
- **Category:** AI-Powered Consent Intelligence Platform
- **Tagline:** *Understand Consent. Identify Risks. Maintain Evidence.*
- **Mission:** Help businesses, privacy reviewers, and compliance teams simplify complex privacy policies, identify transparency gaps, and maintain traceable consent withdrawal and data deletion records.
- **Disclaimer:** AI analysis findings displayed in ConsentIQ are informational screening observations intended to assist internal review—they do **not** constitute legal advice or formal compliance determinations (`AI_SCREENING_DISCLAIMER` in `src/lib/mock-data.ts`).

---

## 2. Target Users

Based on `src/components/dashboard/SettingsAboutView.tsx` and the application workflows:

1. **Business Administrators** — Need a high-level overview of policy screenings, active withdrawal/deletion requests, and completion metrics.
2. **Privacy Reviewers** — Analyze privacy policy text or PDFs to translate legal clauses into plain language and review missing disclosures.
3. **Compliance Teams** — Track `Consent Withdrawal` and `Data Deletion` requests through controlled lifecycle stages with an immutable audit trail.

---

## 3. Core User Journeys

### Journey 1: Landing & Exploration (`/` -> `/dashboard` or `/policy-analysis`)
- **Status:** `IMPLEMENTED`
- User lands on `/` (`Hero`, `About`, `Stats`, `Features`, `Product`, `Testimonials`, `Blog`, `FAQ`, `Footer`).
- User clicks **Analyse Privacy Policy**, **Analyse Policy**, or **Open Dashboard** in `Navbar` or `Hero`.
- `ProtectedRoute` checks authentication state (`AuthContext`) and redirects unauthenticated users to `/login`.

### Journey 2: Sign In / Workspace Entry (`/login`, `/register`, `/forgot-password`)
- **Status:** `PARTIALLY IMPLEMENTED`
- On `/login`, submitting the form currently invokes `bypassLogin(email)` (`src/components/ui/modern-stunning-sign-in.tsx`), storing a temporary preview user in `sessionStorage` so users can enter the workspace while backend auth endpoints are not yet connected.
- `/register` (`SignUpPage`) and `/forgot-password` (`ForgotPassword`) call `/api/auth/register` and `/api/auth/forgot-password` via `AuthContext`, returning an error when the backend is unavailable.

### Journey 3: Policy Analysis (`/policy-analysis`)
- **Status:** `PARTIALLY IMPLEMENTED`
- User pastes privacy policy text, clicks **Load Sample** (`SAMPLE_PRIVACY_POLICY`), or attaches a `.pdf` / `.txt` file (max 10 MB).
- Clicking analyze calls `analyzePolicy()` (`POST /api/analyze`).
- If the backend is unreachable, ConsentIQ displays a clearly labeled **Demo Preview** (`buildDemoPolicyAnalysis()`) with a notice explaining it is illustrative rather than genuine AI output.
- User inspects the summary, clause-by-clause breakdown, severity-filtered risks (`High`, `Medium`, `Low`, `Informational`), and missing policy information.

### Journey 4: Consent Withdrawal & Deletion Tracking (`/withdrawal-tracker`)
- **Status:** `PARTIALLY IMPLEMENTED`
- User creates a new `Consent Withdrawal` or `Data Deletion` request with a synthetic/demo Reference ID and optional description.
- User filters/searches existing requests, selects a record, updates its status (`Submitted`, `Under Review`, `Processing`, `Completed`) with an optional note, and inspects the chronological `auditHistory`.
- Currently backed by an in-memory `demoWithdrawalsStore` when `/api/withdrawals` is unreachable.

### Journey 5: System Status & Preferences (`/settings`)
- **Status:** `PARTIALLY IMPLEMENTED`
- User checks backend connectivity via **Check /api/health** (`GET /api/health`), views the 6 prepared API contracts, toggles session-only workspace preferences (`Show Demo Labels`, `Display Source Clauses`), views active user session details, and signs out.

---

## 4. Functional Requirements & Status

| ID | Requirement | Status | Notes |
|---|---|---|---|
| FR-1 | Public marketing & informational landing page | `IMPLEMENTED` | 8 sections in `src/App.tsx` |
| FR-2 | Protected workspace routes (`/dashboard`, `/policy-analysis`, `/withdrawal-tracker`, `/settings`) | `IMPLEMENTED` | Guarded by `ProtectedRoute` |
| FR-3 | Real backend authentication (`/api/auth/*`) | `PARTIALLY IMPLEMENTED` | Frontend client ready; `/login` uses `bypassLogin` |
| FR-4 | Policy text & `.pdf`/`.txt` upload analysis (`POST /api/analyze`) | `PARTIALLY IMPLEMENTED` | UI + demo fallback implemented; backend AI endpoint missing |
| FR-5 | Structured output: summary, clauses, risks, missing info | `IMPLEMENTED` (Types/UI) | Defined in `src/lib/consent-types.ts` |
| FR-6 | Withdrawal & deletion CRUD + append-only audit trail | `PARTIALLY IMPLEMENTED` | UI + in-memory demo store; backend DB missing |
| FR-7 | Backend health probe (`GET /api/health`) & Demo/Live badge | `IMPLEMENTED` | Surfaces `Demo Preview` vs `API Connected` |
| FR-8 | Persistent workspace preferences | `PLANNED` | Currently session-only React state in `SettingsAboutView.tsx` |

---

## 5. Non-Functional Requirements

- **Transparency & Honesty:** Demo/illustrative data must always be clearly distinguished from live API/AI results via `Demo Preview` badges and notices.
- **Responsive Design:** Full usability across mobile, tablet, and desktop, including `100dvh` layouts, mobile bottom navigation, and `env(safe-area-inset-bottom)` padding.
- **Security:** API keys (e.g., `GEMINI_API_KEY`) and database credentials must remain strictly server-side; never exposed in Vite client bundles (`VITE_*`).
- **Type Safety:** Zero TypeScript errors under `npm run lint` (`tsc --noEmit`).

---

## 6. Success Criteria

1. Users can navigate all four workspace views (`/dashboard`, `/policy-analysis`, `/withdrawal-tracker`, `/settings`) seamlessly on desktop and mobile.
2. Live backend endpoints (`/api/health`, `/api/analyze`, `/api/withdrawals`, `/api/auth/*`) can be connected without changing frontend types or UI contracts.
3. All demo states remain clearly labeled until live backend persistence and AI processing are verified.
