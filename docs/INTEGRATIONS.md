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
| `@supabase/supabase-js` (`^2.x`) | Supabase Auth, PostgreSQL queries/RPCs, and Edge Function invocation (`src/lib/supabase.ts`) | `IMPLEMENTED` (Live runtime `NOT VERIFIED` without credentials) |
| **Google Gemini AI (Edge Function)** | `@google/genai` (`^1.29.0`) inside `supabase/functions/analyze-policy/index.ts` | Server-side policy analysis using `GEMINI_API_KEY` secret | `IMPLEMENTED` (Deployment & live call `NOT VERIFIED`) |
| **Express Server** | `express` (`^4.21.2`), `@types/express`, `dotenv` (`^17.2.3`), `tsx` (`^4.21.0`) | HTTP API server for `/api/health`, `/api/analyze`, `/api/withdrawals`, `/api/auth/*` | `PLANNED` (dependencies installed; no server files exist) |
| **Backend Database** | None installed yet | Persistent storage for `WithdrawalRequest` and `AuditEvent` records | `PLANNED` |
