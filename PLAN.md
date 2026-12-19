# Project Plan & Status — ConsentIQ

## 1. Current Project Status

ConsentIQ is in **Frontend Preview / Demo Mode**:
- The complete React + TypeScript + Vite frontend (landing page, auth pages, 4-section dashboard, charts, forms, and API client layer) is built and passes TypeScript type checking (`npm run lint`).
- Backend API endpoints, database persistence, real authentication, and live `@google/genai` policy analysis are **pending**.

---

## 2. Completed Work (`IMPLEMENTED`)

- [x] Project scaffolding with React 19, Vite 6, TypeScript 5.8, Tailwind CSS v4, and React Router v7.
- [x] Public landing page (`/`) with 8 sections (`Hero`, `About`, `Stats`, `Features`, `Product`, `Testimonials`, `Blog`, `FAQ`) and WebGL `Orb`.
- [x] Dark glassmorphic design system (`src/index.css`) with mobile bottom navigation and safe-area inset support.
- [x] Protected workspace shell (`Dashboard.tsx`, `ProtectedRoute.tsx`) with `Demo Preview` / `API Connected` status indicator.
- [x] `DashboardOverview`, `PolicyAnalysisView`, `WithdrawalTrackerView`, and `SettingsAboutView` UIs.
- [x] Typed domain contracts (`src/lib/consent-types.ts`), API client with demo fallback (`src/lib/api.ts`), and `AuthProvider` (`src/lib/auth-context.tsx`).
- [x] Global `ErrorBoundary` and `ToastProvider`.
- [x] Agent tooling installed (`.agents/skills/gravitas`, `.agents/skills/unslop`, `.agents/gsd-core`).

---

## 3. Pending Work (`PARTIALLY IMPLEMENTED` / `PLANNED`)

### High Priority — Backend & Persistence
1. **Backend Server Setup:** Create Express server entrypoint (using already-installed `express` and `dotenv`).
2. **Health Endpoint (`GET /api/health`):** Report live service status, `aiConfigured`, and `databaseConnected`.
3. **AI Policy Analysis (`POST /api/analyze`):** Integrate `@google/genai` using server-side `GEMINI_API_KEY`, support text and `.pdf`/`.txt` uploads, and return structured `PolicyAnalysisResult` JSON.
4. **Database & Withdrawals API (`/api/withdrawals`):** Provision a database, define tables for `WithdrawalRequest` and append-only `AuditEvent`, and implement `GET`, `POST`, and `PATCH` endpoints.
5. **Real Authentication (`/api/auth/*`):** Implement `/me`, `/login`, `/register`, `/forgot-password`, and `/logout`, then remove `bypassLogin` from `SignIn1`.

### Medium Priority — Polish & Cleanup
6. **Workspace Preferences Persistence:** Wire `Show Demo Labels` and `Display Source Clauses` in `SettingsAboutView.tsx` to persist and control UI behavior globally.
7. **Metadata & Script Cleanup:** Update `metadata.json` (currently still references `"Remix ScamShield"`), `package.json` `"name": "react-example"`, and Windows-friendly `clean` script.
8. **Automated Testing:** Add unit/component/E2E tests (see [TESTING.md](./TESTING.md)).
