# ConsentIQ

**AI-Powered Consent Intelligence Platform**  
*Understand Consent. Identify Risks. Maintain Evidence.*

ConsentIQ is a React + TypeScript + Vite web application designed to help business administrators, privacy reviewers, and compliance teams simplify privacy policies, surface transparency gaps with severity screening, and maintain traceable consent withdrawal and data deletion records.

> **Current Implementation Status:** Frontend-first application with full UI workflows, client-side API contract layer, and **Demo Preview** fallback mode. Backend API endpoints, database persistence, and live AI provider execution are **NOT YET IMPLEMENTED** in this repository.

---

## Core Capabilities

1. **AI Consent Translator** (`/policy-analysis`) — `PARTIALLY IMPLEMENTED` (Frontend UI + Demo Preview; awaits `POST /api/analyze` backend)
   - Accepts pasted privacy policy text or `.pdf` / `.txt` file uploads (up to 10 MB).
   - Displays an executive summary and clause-by-clause plain-language explanations covering data categories, processing purposes, third-party sharing, and retention/deletion.
2. **Consent Reality & Risk Checker** (`/policy-analysis`) — `PARTIALLY IMPLEMENTED` (Frontend UI + Demo Preview; awaits `POST /api/analyze` backend)
   - Surfaces `High`, `Medium`, `Low`, and `Informational` screening observations with source clause references, missing policy disclosures, and suggested improvements.
3. **Consent Withdrawal & Audit Tracker** (`/withdrawal-tracker`) — `PARTIALLY IMPLEMENTED` (Frontend UI + in-memory Demo Store; awaits `/api/withdrawals` backend)
   - Creates `Consent Withdrawal` and `Data Deletion` requests with generated IDs (`WD-YYYY-...`), controlled lifecycle statuses (`Submitted` → `Under Review` → `Processing` → `Completed`), optional reviewer notes, and an append-only chronological audit history.
4. **Dashboard & Settings** (`/dashboard`, `/settings`) — `IMPLEMENTED` (UI & Health Probe)
   - Aggregated metrics, Recharts visualizations, recent activity feed, backend `/api/health` status check, and workspace preferences (session-only).

---

## Technology Stack

| Layer | Technologies (from `package.json`) |
|---|---|
| **Framework** | React 19 (`^19.0.0`), TypeScript (`~5.8.2`), Vite (`^6.2.0`) |
| **Routing** | `react-router-dom` (`^7.13.1`) |
| **Styling & UI** | Tailwind CSS v4 (`@tailwindcss/vite`, `^4.1.14`), Radix UI primitives, `class-variance-authority`, `clsx`, `tailwind-merge` |
| **Animation & 3D** | `framer-motion` (`^12.38.0`), `motion` (`^12.38.0`), `gsap` (`^3.14.2`), `@gsap/react`, `@studio-freight/lenis`, `ogl` (`^1.0.11`) |
| **Icons & Charts** | `lucide-react` (`^0.546.0`), `@hugeicons/react`, `recharts` (`^3.8.0`) |
| **Notifications** | `sonner` (`^2.0.7`) + custom `ToastProvider` (`src/lib/toast-context.tsx`) |
| **Declared Backend/AI Deps** | `express` (`^4.21.2`), `@google/genai` (`^1.29.0`), `dotenv` (`^17.2.3`), `tsx` (`^4.21.0`) *(installed in `package.json`, no server entrypoint present yet)* |

---

## Quick Start

```powershell
# 1. Install dependencies
npm install

# 2. Start Vite dev server on port 3000
npm run dev

# 3. Type-check TypeScript
npm run lint

# 4. Build production bundle
npm run build
```

See [SETUP.md](./SETUP.md) for environment variables, prerequisites, and Windows-specific notes.

---

## Documentation Index

| Document | Purpose |
|---|---|
| [PRD.md](./PRD.md) | Product requirements, users, journeys, and success criteria |
| [DESIGN.md](./DESIGN.md) | Visual identity, color tokens, typography, spacing, and responsive UI |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Folder structure, routing, components, services, and data flow |
| [FEATURES.md](./FEATURES.md) | Feature inventory, workflows, and implementation status |
| [API.md](./API.md) | Backend API contracts, request/response shapes, and error handling |
| [DATABASE.md](./DATABASE.md) | Data models and database status (currently in-memory demo only) |
| [AUTH.md](./AUTH.md) | Authentication, temporary login bypass, protected routes, and security |
| [SETUP.md](./SETUP.md) | Prerequisites, environment variables, installation, and startup |
| [PLAN.md](./PLAN.md) | Completed work, current status, pending tasks, and roadmap |
| [TESTING.md](./TESTING.md) | Type checking, test coverage status, and validation gaps |
| [DEBUGGING.md](./DEBUGGING.md) | Known issues, repository discrepancies, and troubleshooting |
| [INTEGRATIONS.md](./INTEGRATIONS.md) | External libraries, SDKs, and planned service integrations |
| [MCP.md](./MCP.md) | MCP server configuration and status |
| [AGENTS.md](../AGENTS.md) | Rules, conventions, installed skills, and verification requirements |
