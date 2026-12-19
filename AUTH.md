# Authentication & Security — ConsentIQ

## 1. Current Implementation Status

- **Route Protection (`ProtectedRoute.tsx`):** `IMPLEMENTED`
- **Auth Context & API Client (`src/lib/auth-context.tsx`):** `PARTIALLY IMPLEMENTED`
- **Temporary Login Bypass (`bypassLogin`):** `IMPLEMENTED` (for frontend preview without backend)
- **Backend Auth Server (`/api/auth/*`):** `NOT IMPLEMENTED`

---

## 2. How Authentication Currently Works

### `AuthProvider` (`src/lib/auth-context.tsx`)
1. On mount, `AuthProvider` calls `refreshSession()` (`GET /api/auth/me` with `credentials: "include"`).
2. If `/api/auth/me` returns a valid JSON `{ user: { id, email, name? } }`, any `sessionStorage` bypass user is cleared and the live user is set.
3. If `/api/auth/me` fails or returns non-JSON (current state when no backend is running), `AuthProvider` checks `sessionStorage.getItem("consentiq_bypass_user")`. If present and valid, it restores the preview user; otherwise `user` is `null`.

### Protected Routes (`src/components/ProtectedRoute.tsx`)
The following routes are wrapped in `<ProtectedRoute>`:
- `/dashboard`
- `/policy-analysis`
- `/withdrawal-tracker`
- `/settings`

While `isInitializing` is `true`, `ProtectedRoute` renders a full-screen `"Checking session..."` indicator. If `!isAuthenticated`, it redirects to `/login` while preserving `state={{ from: location }}`.

### Temporary Login Bypass (`src/components/ui/modern-stunning-sign-in.tsx`)
In `SignIn1.handleSignIn`:
- Submitting the `/login` form calls `bypassLogin(email)` directly instead of `login(email, password)`.
- `bypassLogin` creates a preview user (`id: "preview-user"`, `email: email || "preview@consentiq.local"`), stores it in `sessionStorage` under `consentiq_bypass_user`, and navigates to the requested route (default `/dashboard`).
- **Important:** Before production deployment, `SignIn1` must be switched to call `login(email, password)` against a real `/api/auth/login` backend, and `bypassLogin` should be removed or gated.

### Registration & Password Reset
- `/register` (`src/components/ui/animated-characters-signup-page.tsx`) calls `register(name, email, password)` → `POST /api/auth/register`.
- `/forgot-password` (`src/components/ForgotPassword.tsx`) calls `requestPasswordReset(email)` → `POST /api/auth/forgot-password`.
- Both show an error banner when the backend is unavailable.

### Sign Out
- Triggered from `Dashboard.tsx` sidebar or `SettingsAboutView.tsx`.
- Removes `consentiq_bypass_user` from `sessionStorage`, sends `POST /api/auth/logout`, clears `user` state, and navigates to `/login`.

---

## 3. Security Considerations

- **No Secrets in Client Code:** `GEMINI_API_KEY` is only referenced in `.env.example` (without `VITE_` prefix) and is never read in `src/`. Only `VITE_API_BASE_URL` is read client-side.
- **Credentials & Cookies:** `authRequest()` sets `credentials: "include"` to support HTTP-only session cookies once the backend is implemented.
- **Authorization / RBAC:** `NOT IMPLEMENTED` — `AuthUser` has no `role` or `permissions` field yet; all authenticated users access the same 4 workspace views.
