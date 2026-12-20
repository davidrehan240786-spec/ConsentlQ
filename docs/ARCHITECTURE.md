# Architecture — ConsentIQ

## 1. High-Level Overview

ConsentIQ is currently a **client-side Single-Page Application (SPA)** built with React 19, TypeScript, Vite 6, and React Router v7. It is structured with a clean separation between UI components, typed domain contracts (`src/lib/consent-types.ts`), an API client layer (`src/lib/api.ts`), and an authentication context (`src/lib/auth-context.tsx`).

When backend endpoints are unavailable, `src/lib/api.ts` gracefully falls back to an in-memory demo store and deterministic preview generator (`src/lib/mock-data.ts`).

---

## 2. Repository Structure

```text
ConsentIQ/
├── .agents/                    # Installed agent skills (gravitas, unslop, gsd-*), hooks, mcp_config.json
├── src/
│   ├── main.tsx                # React root, ErrorBoundary, BrowserRouter, ToastProvider
│   ├── App.tsx                 # Route definitions, AuthProvider, scroll-reveal & hash scrolling
│   ├── index.css               # Tailwind v4 @theme tokens, .glass utilities, keyframes
│   ├── vite-env.d.ts           # Vite client type declarations
│   ├── components/
│   │   ├── Dashboard.tsx       # Authenticated shell (sidebar, mobile bottom nav, header, view switcher)
│   │   ├── ProtectedRoute.tsx  # Route guard checking AuthContext
│   │   ├── ErrorBoundary.tsx   # Global React error boundary with reload/home actions
│   │   ├── Login.tsx           # Wrapper for modern-stunning-sign-in
│   │   ├── SignUp.tsx          # Wrapper for animated-characters-signup-page
│   │   ├── ForgotPassword.tsx  # Password reset request form
│   │   ├── ResetPassword.tsx   # Password recovery update form (/reset-password)
│   │   ├── Dashboard.tsx       # Authenticated shell (sidebar, mobile bottom nav, header, view switcher)
│   │   ├── Navbar.tsx, Hero.tsx, About.tsx, Stats.tsx, Features.tsx,
│   │   │   Product.tsx, Testimonials.tsx, Blog.tsx, FAQ.tsx, Footer.tsx
│   │   │   └── ...             # Public landing page sections
│   │   ├── dashboard/
│   │   │   ├── DashboardOverview.tsx      # KPI cards, Recharts charts, recent activity
│   │   │   ├── PolicyAnalysisView.tsx     # Policy input/upload, clauses, risks, missing info
│   │   │   ├── WithdrawalTrackerView.tsx  # Request creation, filtering, status updates, audit log
│   │   │   └── SettingsAboutView.tsx      # API contract list, health check, preferences, sign out
│   │   └── ui/                 # Reusable primitives (Button, Input, Badge, Card, Orb, etc.)
│   └── lib/
│       ├── api.ts              # Supabase data/RPC/Edge Function client + demo fallback store
│       ├── auth-context.tsx    # AuthProvider (Supabase Auth + preview bypass fallback)
│       ├── supabase.ts         # Browser Supabase client & isSupabaseConfigured flag
│       ├── consent-types.ts    # Domain TypeScript interfaces & status constants
│       ├── mock-data.ts        # SAMPLE_PRIVACY_POLICY, DEMO_ANALYSIS_RESULT, INITIAL_DEMO_WITHDRAWALS
│       ├── toast-context.tsx   # Toast notification provider
│       ├── useScrollReveal.ts  # IntersectionObserver hook for .animate-on-scroll
│       └── utils.ts            # cn() helper (clsx + tailwind-merge)
├── index.html                  # Document head, SVG favicon, ConsentIQ meta tags
├── package.json                # Scripts & dependencies
├── tsconfig.json               # TypeScript compiler config (ES2022, @/* alias)
├── vite.config.ts              # Vite + React + Tailwind v4 config (HMR disabled)
└── .env.example                # Reference for GEMINI_API_KEY and APP_URL
```

---

## 3. Routing (`src/App.tsx`)

| Path | Access | Component / Target |
|---|---|---|
| `/` | Public | Landing page (`Navbar` + 8 sections + `Footer`) |
| `/login` | Public | `Login` (`SignIn1`) |
| `/register` | Public | `SignUp` (`SignUpPage`) |
| `/signup` | Public | Redirects to `/register` |
| `/forgot-password` | Public | `ForgotPassword` |
| `/reset-password` | Public | `ResetPassword` (Supabase recovery callback) |
| `/dashboard` | Protected | `Dashboard` (`initialSection="Dashboard"`) |
| `/policy-analysis` | Protected | `Dashboard` (`initialSection="Policy Analysis"`) |
| `/withdrawal-tracker` | Protected | `Dashboard` (`initialSection="Withdrawal Tracker"`) |
| `/settings` | Protected | `Dashboard` (`initialSection="Settings / About"`) |
| `*` | Public | Redirects to `/` |

---

## 4. Data Flow

1. **Bootstrap (`Dashboard.tsx`):** On mount, `Dashboard` calls `checkApiHealth()` and `listWithdrawals()` in parallel via `Promise.all`.
2. **API Base Resolution:** `src/lib/api.ts` and `src/lib/auth-context.tsx` read `import.meta.env.VITE_API_BASE_URL` (defaulting to same-origin `""`).
3. **Live vs. Demo Mode:**
   - Every API helper returns `{ ..., mode: "live" | "demo" }` (or `dataMode: "live" | "demo"`).
   - If the backend returns non-JSON (such as Vite's HTML fallback for unknown `/api/*` routes) or a network error, `fetchJson` returns `{ ok: false }` and the caller falls back to `mock-data.ts` / `demoWithdrawalsStore`.
4. **State Management:**
   - Workspace state (`analyses`, `withdrawals`, `health`, `dataMode`, `activeSection`) lives in `Dashboard.tsx` and is passed down as props to the 4 view components.
   - Auth state (`user`, `isAuthenticated`, `isInitializing`) lives in `AuthProvider`.
   - Toast state lives in `ToastProvider`.

---

## 5. Planned Backend Architecture (Not Yet Implemented)

While `express`, `@google/genai`, and `dotenv` are listed in `package.json`, no server files exist in the repository yet. Based on `SettingsAboutView.tsx` and `src/lib/api.ts`, the intended backend will:
- Expose `/api/health`, `/api/analyze`, `/api/withdrawals`, `/api/withdrawals/:id`, and `/api/auth/*`.
- Keep `GEMINI_API_KEY` and database connections strictly server-side.
- Persist `WithdrawalRequest` and `AuditEvent` records in a database rather than browser memory.
