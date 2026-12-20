# Authentication & Authorization — ConsentIQ

**As of:** 20 December 2026 (Commit `62cb10d`)

---

## 1. Architecture Overview

- **Provider:** Supabase Auth (`@supabase/supabase-js`) via `src/lib/supabase.ts` (`persistSession: true`, `autoRefreshToken: true`, `detectSessionInUrl: true`).
- **Context:** `src/lib/auth-context.tsx` (`AuthProvider`, `useAuth()`).
- **Route Guard:** `src/components/ProtectedRoute.tsx`.

---

## 2. Routes

| Route | Component | Access |
| --- | --- | --- |
| `/` | Marketing landing page | Public |
| `/login` | `animated-characters-auth-page.tsx` | Public (split-screen) |
| `/signup`, `/register` | `animated-characters-auth-page.tsx` | Public (shared split-screen; characters remain mounted across switch) |
| `/forgot-password` | `src/components/ForgotPassword.tsx` | Public |
| `/reset-password` | `src/components/ResetPassword.tsx` | Public (recovery link target) |
| `/dashboard` | `Dashboard` (`DashboardOverview`) | Protected |
| `/policy-analysis` | `Dashboard` (`PolicyAnalysisView`) | Protected |
| `/withdrawal-tracker` | `Dashboard` (`WithdrawalTrackerView`) | Protected |
| `/settings` | `Dashboard` (`SettingsAboutView`) | Protected |

---

## 3. Key Flows

- **Login:** Calls `supabase.auth.signInWithPassword({ email, password })` when Supabase is configured.
- **Signup:** Calls `supabase.auth.signUp({ email, password, options: { data: { name } } })`. Database trigger `on_auth_user_created` automatically creates/upserts the user's `public.profiles` row.
- **Session Restoration:** `AuthProvider` calls `supabase.auth.getSession()` on mount and subscribes to `onAuthStateChange`.
- **Password Reset:** `requestPasswordReset(email)` sends a recovery email redirecting to `<origin>/reset-password`. `ResetPassword` calls `updatePassword(newPassword)`.
- **Logout:** Single **Sign Out** button inside **Settings / About → Account / Session** calls `logout()`, clears the Supabase session, and redirects to `/login`.

---

## 4. Security Boundaries

- Never expose `GEMINI_API_KEY` or Supabase `service_role` keys in frontend code or `VITE_*` variables.
- All protected workspace routes redirect unauthenticated users to `/login`.
- Supabase Edge Function `analyze-policy` enforces JWT verification (`401` on unauthenticated calls).
- Live multi-user RLS isolation and end-to-end password-reset email delivery remain pending manual verification (see [TESTING.md](./TESTING.md)).
