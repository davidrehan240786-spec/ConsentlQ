# Authentication & Security — ConsentIQ

## 1. Current Implementation Status

- **Supabase Auth Integration (`src/lib/supabase.ts`, `src/lib/auth-context.tsx`):** `IMPLEMENTED` (Live runtime `NOT VERIFIED` until `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured)
- **Route Protection (`src/components/ProtectedRoute.tsx`):** `IMPLEMENTED`
- **Password Reset & Recovery (`/forgot-password`, `/reset-password`):** `IMPLEMENTED`
- **Demo Preview Fallback (`bypassLogin`):** `IMPLEMENTED` (active only when Supabase is unconfigured)

---

## 2. How Authentication Works

### `AuthProvider` (`src/lib/auth-context.tsx`)
1. **When `isSupabaseConfigured` is `true`:**
   - Calls `supabase.auth.getSession()` on mount and subscribes to `supabase.auth.onAuthStateChange()`.
   - **`login(email, password)`:** Calls `supabase.auth.signInWithPassword({ email, password })`.
   - **`register(name, email, password)`:** Calls `supabase.auth.signUp({ email, password, options: { data: { name } } })`. If email confirmation is enabled and `data.session` is `null`, returns a clear prompt to confirm email before signing in.
   - **`requestPasswordReset(email)`:** Calls `supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + "/reset-password" })`.
   - **`updatePassword(newPassword)`:** Calls `supabase.auth.updateUser({ password: newPassword })` on `/reset-password` (`src/components/ResetPassword.tsx`).
   - **`logout()`:** Calls `supabase.auth.signOut()` and clears any residual `consentiq_bypass_user` key.
2. **When `isSupabaseConfigured` is `false` (Demo Preview Mode):**
   - Preserves the `/api/auth/me` check and `sessionStorage` `consentiq_bypass_user` fallback.
   - `SignIn1` (`src/components/ui/modern-stunning-sign-in.tsx`) invokes `bypassLogin(email)` only when `!isSupabaseConfigured`.

### Protected Routes (`src/components/ProtectedRoute.tsx`)
Wrapped routes: `/dashboard`, `/policy-analysis`, `/withdrawal-tracker`, `/settings`.
Displays `"Checking session..."` while `isInitializing` is `true` and redirects unauthenticated users to `/login`.

---

## 3. Security Considerations

- **Public vs. Secret Keys:** Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are exposed to the browser. `GEMINI_API_KEY` remains strictly server-side in the Supabase Edge Function (`Deno.env.get("GEMINI_API_KEY")`).
- **Row-Level Security (RLS):** All PostgreSQL tables enforce `auth.uid()` ownership policies (see [DATABASE.md](./DATABASE.md)).
- **Edge Function JWT Verification:** `supabase/functions/analyze-policy/index.ts` verifies the caller's `Authorization: Bearer <token>` via `supabase.auth.getUser()` before calling Gemini.
