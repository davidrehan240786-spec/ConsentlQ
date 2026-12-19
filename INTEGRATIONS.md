# Integrations — ConsentIQ

## 1. Active Frontend Libraries (`package.json`)

| Package | Purpose in ConsentIQ | Status |
|---|---|---|
| `react-router-dom` (`^7.13.1`) | Client-side routing (`/`, `/login`, `/register`, `/forgot-password`, `/dashboard`, `/policy-analysis`, `/withdrawal-tracker`, `/settings`) | `IMPLEMENTED` |
| `recharts` (`^3.8.0`) | Area, Bar, and Pie charts in `DashboardOverview.tsx` and `Product.tsx` | `IMPLEMENTED` |
| `ogl` (`^1.0.11`) | WebGL background `Orb` in `src/components/ui/Orb.tsx` (`Hero.tsx`) | `IMPLEMENTED` |
| `framer-motion` / `motion` (`^12.38.0`) | UI transitions in auth pages, `PolicyAnalysisView`, `WithdrawalTrackerView`, and `ui/` | `IMPLEMENTED` |
| `gsap` / `@gsap/react` / `@studio-freight/lenis` | Animation and smooth-scroll utilities installed in `package.json` | `INSTALLED` (usage across `ui/` components) |
| `lucide-react` / `@hugeicons/react` | Iconography across landing page and dashboard | `IMPLEMENTED` |
| `@radix-ui/*` | Accessible primitives (Avatar, Checkbox, Label, Progress, Slot, Switch, Tooltip) | `IMPLEMENTED` |
| `sonner` | Toast library installed alongside custom `ToastProvider` (`src/lib/toast-context.tsx`) | `INSTALLED` |

---

## 2. Planned Backend & AI Integrations (Not Yet Implemented)

| Integration | Declared Dependency / Env | Purpose | Status |
|---|---|---|---|
| **Google Gemini AI** | `@google/genai` (`^1.29.0`), `GEMINI_API_KEY` in `.env.example` | Server-side policy analysis (`POST /api/analyze`) | `PLANNED` (not wired; no backend server exists yet; note `src/lib/mock-data.ts` line 367 still mentions "OpenAI service" in demo copy) |
| **Express Server** | `express` (`^4.21.2`), `@types/express`, `dotenv` (`^17.2.3`), `tsx` (`^4.21.0`) | HTTP API server for `/api/health`, `/api/analyze`, `/api/withdrawals`, `/api/auth/*` | `PLANNED` (dependencies installed; no server files exist) |
| **Backend Database** | None installed yet | Persistent storage for `WithdrawalRequest` and `AuditEvent` records | `PLANNED` |
