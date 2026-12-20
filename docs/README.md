# ConsentIQ

**Privacy & Consent Intelligence Platform**
*Understand Consent. Identify Risks. Maintain Evidence.*

ConsentIQ is a React + TypeScript + Vite web application backed by Supabase (Auth, PostgreSQL with Row Level Security, and Edge Functions) and Google Gemini. It helps business administrators, privacy reviewers, and compliance teams translate privacy policies into plain language, surface transparency risks, and manage consent withdrawal and data deletion requests with an append-only audit history.

> **Project Status (20 December 2026 · Commit `62cb10d`):** Core frontend workflows, Supabase schema/RLS, Gemini `analyze-policy` Edge Function, Risk-to-Action Quick Launch, Withdrawal Tracker tabs, configurable 1–365-day response deadlines, Gmail compose handoff, and accessibility fixes are **implemented** (`npm run lint`, `npm test` 37/37, `npm run build` passing). Live Chrome browser verification and two-user live RLS isolation tests remain **outstanding**. See [TESTING.md](./TESTING.md) and [PLAN.md](./PLAN.md).

---

## Problem & Solution

Privacy policies are dense, difficult to audit consistently, and disconnected from operational request tracking. ConsentIQ unifies three privacy operations workflows in one dark glassmorphic workspace:

1. **Policy Analysis (`/policy-analysis`)** — Paste policy text or upload `.pdf` / `.txt` files (up to 10 MB / 250,000 characters) to generate structured **Summary**, **Clauses**, **Risks** (`High`, `Medium`, `Low`, `Informational`), and **Missing Info** tabs via the `analyze-policy` Supabase Edge Function.
2. **Risk-to-Action Quick Launch** — Extract prioritized contact emails (`privacy`, `dpo`, `legal`, or first valid email) from analyzed policy content and jump from any `High`-severity risk directly into a prefilled Withdrawal Tracker form (never auto-submitted).
3. **Withdrawal Tracker (`/withdrawal-tracker`)** — Manage `Consent Withdrawal` and `Data Deletion` requests with a sticky request list, unbroken horizontal status filters, configurable 1–365-day response deadline countdowns, three compact **Request Record** tabs (**Details & Status**, **Request Letter**, **Audit History**), formal letter generation, **Copy Letter**, **Send via Email** (Gmail compose handoff), user-confirmed send recording, and append-only audit history.
4. **Dashboard & Settings (`/dashboard`, `/settings`)** — Live KPIs, **Recent Policy Screenings** table (latest 5 persisted analyses, clickable to open), Risk Distribution and Policy Analysis Summary charts, workspace preferences, response deadline default, and account session management.

---

## Technology Stack

| Layer | Technologies (from `package.json`) |
| --- | --- |
| **Frontend** | React 19 (`^19.0.0`), TypeScript (`~5.8.2`), Vite (`^6.2.0`), `react-router-dom` (`^7.13.1`) |
| **Styling & UI** | Tailwind CSS v4 (`@tailwindcss/vite`, `^4.1.14`), Radix UI primitives, `class-variance-authority`, `clsx`, `tailwind-merge` |
| **Animation & Visuals** | `framer-motion` (`^12.38.0`), `motion` (`^12.38.0`), `gsap` (`^3.14.2`), `@studio-freight/lenis`, `ogl` (`^1.0.11`) |
| **Icons & Charts** | `lucide-react` (`^0.546.0`), `@hugeicons/react`, `recharts` (`^3.8.0`) |
| **Backend & AI** | Supabase (`@supabase/supabase-js` `^2.120.1`, PostgreSQL + RLS, Auth, Deno Edge Functions), Google Gemini `v1beta` REST API (`gemini-2.5-flash` with `gemini-2.0-flash` fallback) |
| **Testing** | Vitest (`^5.1.2`) |
| **Deployment** | Vercel SPA config (`vercel.json`) — production URL pending confirmation |

---

## Quick Start (Windows PowerShell)

```powershell
# 1. Install dependencies
npm install

# 2. Configure local environment variables (leave values private, never commit .env)
Copy-Item .env.example .env

# 3. Start Vite dev server (default port 3000)
npm run dev

# 4. Type-check, test, and build
npm run lint
npm test
npm run build
```

### Environment Variables

Only client-safe Supabase variables belong in `.env` / Vercel:

| Variable | Location | Purpose |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | `.env` / Vercel | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | `.env` / Vercel | Supabase anonymous public key |
| `GEMINI_API_KEY` | Supabase Edge Function Secrets only | Gemini API key for `analyze-policy` (never use `VITE_*`) |

See [SETUP.md](./SETUP.md) for full Windows setup and deployment instructions.

---

## Security & Honest Status Notes

- `GEMINI_API_KEY` is strictly server-side in Supabase Edge Function Secrets; never exposed to client bundles.
- `withdrawal_audit_events` is append-only; clients have read-only RLS access and must transition statuses via `public.update_withdrawal_status()`.
- AI screening observations are informational and **do not** constitute legal advice.
- Response deadlines are organizational tracking settings (`1–365` days), not automatic statements of legal deadlines.
- No live screenshots are embedded in this documentation because none are committed to the repository.

---

## Documentation Index

| Document | Purpose |
| --- | --- |
| [PRD.md](./PRD.md) | Complete ConsentIQ PRD v2.0 (20 December 2026) |
| [FEATURES.md](./FEATURES.md) | Feature inventory, workflows, and verification status |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Frontend, Supabase, Edge Function, and data-flow architecture |
| [DATABASE.md](./DATABASE.md) | Actual SQL schema, tables, indexes, RLS policies, triggers, and RPCs |
| [API.md](./API.md) | Edge Function `analyze-policy`, Supabase RPCs, and error handling |
| [AUTH.md](./AUTH.md) | Authentication flows, session persistence, protected routes, and password reset |
| [DESIGN.md](./DESIGN.md) | Dark `#000000` glassmorphic design system, typography, spacing, and accessibility |
| [INTEGRATIONS.md](./INTEGRATIONS.md) | Supabase, Gemini REST API, Gmail compose handoff, and Vercel |
| [SETUP.md](./SETUP.md) | Prerequisites, PowerShell commands, environment variables, and deployment |
| [TESTING.md](./TESTING.md) | Automated tests (`37/37`), commands, manual QA checklist, and gaps |
| [DEBUGGING.md](./DEBUGGING.md) | Known issues, diagnosis steps, and verified resolutions |
| [PLAN.md](./PLAN.md) | Completed milestones, current verification status, and roadmap |
| [MCP.md](./MCP.md) | MCP server configuration and availability status |
| [AGENTS.md](../AGENTS.md) | AI agent rules, conventions, installed tooling, and verification requirements |
