# Product Requirements Document (PRD) — ConsentIQ

**Version:** 2.0
**Date:** 20 December 2026
**Latest Confirmed Commit:** `62cb10d`
**Status:** Active (Core MVP implemented; live browser & two-user RLS verification pending)

---

## 1. Executive Summary

ConsentIQ is a privacy operations platform that helps businesses translate dense privacy policies into structured plain-language summaries, screen for transparency risks, and manage consent withdrawal and data deletion requests with an append-only audit trail.

Built with React 19, TypeScript, Vite, Tailwind CSS v4, Supabase (Auth, PostgreSQL with RLS, Edge Functions), and Google Gemini, ConsentIQ connects policy findings directly to actionable withdrawal workflows via **Risk-to-Action Quick Launch**, formal letter generation, Gmail compose handoff, and configurable response deadline tracking.

> **Disclaimer:** ConsentIQ screening findings are informational observations intended to support internal review. They do not constitute legal advice or formal compliance determinations.

---

## 2. Problem Statement

1. **Opaque privacy policies:** Legal wording obscures data categories, processing purposes, third-party sharing, and retention limits.
2. **Disconnected remediation:** Identifying a high-risk clause rarely translates into a concrete, trackable consent withdrawal or deletion request.
3. **Weak auditability:** Ad-hoc email threads lose lifecycle history, recipient confirmations, and expected response deadlines.

---

## 3. Vision & Objectives

- Simplify privacy policy review into structured, scannable views (**Summary**, **Clauses**, **Risks**, **Missing Info**).
- Connect `High`-severity risk findings directly to prefilled withdrawal/deletion requests without fabricating contact data or auto-submitting.
- Maintain traceable, append-only lifecycle evidence for every withdrawal/deletion request.
- Provide a quiet, high-contrast `#000000` dark glassmorphic B2B workspace that works across desktop, tablet, and mobile.

---

## 4. Target Personas

1. **Business Administrators:** Monitor overall workspace metrics, recent policy screenings, and open vs. completed withdrawal requests on `/dashboard`.
2. **Privacy Reviewers:** Upload PDF/TXT or paste policy text on `/policy-analysis`, filter findings by severity, and launch withdrawal requests from `High`-severity risks.
3. **Compliance / Ops Teams:** Manage `Consent Withdrawal` and `Data Deletion` requests on `/withdrawal-tracker`, configure response windows, generate formal letters, initiate Gmail handoff, confirm sends, and inspect append-only audit trails.

---

## 5. Functional Requirements & Implementation Status

| ID | Requirement | Status |
| --- | --- | --- |
| FR-01 | Public marketing site (`/`) with Navbar, Hero, About, Stats, Features, Product, Testimonials, Blog, FAQ, CTA, Footer | `IMPLEMENTED` (unslop-refined; live browser check pending) |
| FR-02 | Unified split-screen `/login` & `/signup` authentication + `/forgot-password` & `/reset-password` | `IMPLEMENTED` (Supabase Auth; live email reset flow not re-verified) |
| FR-03 | Protected workspace routes (`/dashboard`, `/policy-analysis`, `/withdrawal-tracker`, `/settings`) | `IMPLEMENTED` (tested in `protected-route.test.tsx`) |
| FR-04 | Policy analysis accepting pasted text, `.txt`, and `.pdf` uploads (max 10 MB, 250,000 chars) | `IMPLEMENTED` (Edge Function uses Gemini REST API; live 176.4 KB PDF re-test pending redeploy) |
| FR-05 | Result tabs: **Summary**, **Clauses**, **Risks** (severity filterable), **Missing Info** + **Re-analyze / New Policy** | `IMPLEMENTED` (tested in `policy-analysis-view.test.tsx`) |
| FR-06 | **Risk-to-Action Quick Launch:** extract emails (`privacy`, `dpo`, `legal`, else first valid), prefill Withdrawal Tracker from `High`-severity risks, never auto-submit | `IMPLEMENTED` (tested in `withdrawal-utils.test.ts`, `policy-analysis-view.test.tsx`, `withdrawal-tracker-view.test.tsx`) |
| FR-07 | **Withdrawal Tracker** sticky two-column layout, unbroken horizontal status filter bar, and 3 compact **Request Record** tabs (**Details & Status**, **Request Letter**, **Audit History**) | `IMPLEMENTED` (tested in `withdrawal-tracker-view.test.tsx`; browser visual check pending) |
| FR-08 | **Configurable Response Period** (`1–365` days; presets `15/30/45/60/90` + `Custom`), countdown badges (`Due in X days`, `Due today`, `Overdue by X days`, `Completed`), excluding `Completed` from overdue | `IMPLEMENTED` (persisted in `localStorage`; organizational tracking setting, not legal deadline) |
| FR-09 | **Formal Withdrawal Letter Generator** (`Consent Withdrawal` / `Data Deletion`), natural-height preview, **Copy Letter**, **Send via Email** (Gmail compose URL), distinct **Email Handoff Initiated** vs. **User-Confirmed Email Sent** audit workflow | `IMPLEMENTED` (tested in `withdrawal-utils.test.ts`; live browser click-through pending) |
| FR-10 | **Dashboard** KPIs, **Recent Policy Screenings** table (latest 5 persisted analyses, newest-first, clickable to open), Risk Distribution bar chart, Policy Analysis Summary donut | `IMPLEMENTED` (tested in `dashboard-overview.test.tsx`) |
| FR-11 | **Settings / About** with account info, Sign Out, basic preferences, and configurable response period default | `IMPLEMENTED` |
| FR-12 | Server-side email delivery (SMTP/Resend) | `PLANNED` (not implemented; Gmail compose handoff used instead) |
| FR-13 | Team multi-user workspace sharing / RBAC | `PLANNED` (not implemented; single-user RLS isolation only) |
| FR-14 | Exportable PDF/CSV compliance reports | `PLANNED` (not implemented) |

---

## 6. Non-Functional Requirements

- **Security:** `GEMINI_API_KEY` stored exclusively in Supabase Edge Function Secrets. RLS enforced on all 4 PostgreSQL tables. Clients cannot mutate `withdrawal_audit_events` directly; status transitions go through `public.update_withdrawal_status()`.
- **Accessibility:** Associated `<Label htmlFor>` / `id` pairs, `aria-label` on icon-only/search/note inputs, `role="tablist"` / `role="tab"` / `aria-selected`, keyboard-operable table rows (`tabIndex={0}` + Enter/Space), visible focus indicators.
- **Responsiveness:** Desktop, tablet, and mobile layouts (`100dvh`, mobile bottom nav, `env(safe-area-inset-bottom)` safe-area padding, `flex-nowrap overflow-x-auto` filter bar).
- **Reliability:** Graceful empty/error states; live mode never silently replaces failed Supabase or Edge Function calls with fabricated mock data.
- **Type Safety:** Zero TypeScript errors (`npm run lint` → `tsc --noEmit`).

---

## 7. Complete Feature Specifications

### 7.1 Withdrawal Communication & Deadline Tracking (v2.1 Amendment)
- **Letter Templates:** Distinct formal templates for `Consent Withdrawal` and `Data Deletion` containing company name, user name/email, reference ID, canonical tracking ID (`WD-...`), request description, and current date.
- **Email Handoff:** Opens `https://mail.google.com/mail/?view=cm&fs=1&to=...&su=...&body=...` via `window.open(url, "_blank", "noopener,noreferrer")`.
- **Audit Distinction:** Opening Gmail triggers **Email Handoff Initiated** (never claims delivery and does **not** append a sent-email audit event). Only clicking **Confirm Email Sent** appends a confirmation note with the recipient email to audit history via `update_withdrawal_status()` (for non-`Completed` requests).
- **Deadline Limitation:** Displayed clearly in both Settings and Withdrawal Tracker — *"The response period is an organizational tracking setting, not an automatic statement of a legally applicable deadline. Actual deadlines vary by jurisdiction and request type."*

### 7.2 Risk-to-Action Quick Launch
- Scans pasted text, `.txt` upload content, and returned structured findings (`summary`, `clauses`, `risks`, `missingInformation`).
- Prioritizes email addresses containing `privacy`, `dpo`, or `legal`; otherwise falls back to the first valid email; returns `null` when absent.
- `High`-severity risk cards expose **Create Withdrawal Request**, prefilling `requestType` (`Data Deletion` if deletion/erasure/retention/purge/remove keywords appear, else `Consent Withdrawal`), `description`, and detected `recipientEmail`.

---

## 8. Acceptance Criteria (Current State)

- [x] Formal letters generated from actual request data (`withdrawal-utils.test.ts`).
- [x] Editable recipient email and **Copy Letter** fallback.
- [x] Gmail compose URL encoding and handoff banner separated from **Confirm Email Sent**.
- [x] Configurable `1–365`-day response period (`15/30/45/60/90` + `Custom`).
- [x] Accurate countdown states; `Completed` never marked overdue.
- [x] `High`-severity risks launch prefilled Withdrawal Tracker form without auto-submitting.
- [x] **Recent Policy Screenings** table replaces sparse time-series chart.
- [x] `npm run lint`, `npm test` (`37/37`), and `npm run build` pass.
- [ ] Live Chrome visual/responsive audit across `1440×900`, `768×1024`, `390×844` (blocked by Chrome `DevToolsActivePort`).
- [ ] Two-user live Supabase RLS isolation test executed end-to-end.
- [ ] Redeployed `analyze-policy` Edge Function verified live against the 176.4 KB PDF.

---

## 9. Technical Architecture & Security Model

See [ARCHITECTURE.md](./ARCHITECTURE.md), [DATABASE.md](./DATABASE.md), [API.md](./API.md), and [AUTH.md](./AUTH.md).

---

## 10. Testing Strategy & Success Metrics

See [TESTING.md](./TESTING.md). Key quality gates: zero TypeScript errors, 100% passing unit tests, clean production bundle, zero exposed client secrets, verified RLS cross-user isolation, and verified live PDF analysis.

---

## 11. Risks & Limitations

- **Client-side PDF extraction:** PDFs are sent directly to the Edge Function as `inline_data`; email extraction for PDFs inspects the returned structured analysis fields rather than raw PDF text.
- **Browser preference storage:** Response period default (`consentiq_response_period_days`) is stored in `localStorage`, not synced to Supabase `profiles`.
- **Completed request immutability:** `update_withdrawal_status()` rejects new events on `Completed` records by design; late email confirmations are reflected in local UI state only.

---

## 12. Future Roadmap

1. Complete live Chrome browser audit & two-user Supabase RLS verification.
2. Redeploy and smoke-test `analyze-policy` against real PDF/TXT documents.
3. Confirm Vercel production deployment URL and Auth redirect URLs.
4. Optional future enhancements: server-synced user preferences, CSV/PDF evidence export, and optional transactional email delivery.
