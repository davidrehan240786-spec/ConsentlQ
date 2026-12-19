# Debugging & Troubleshooting — ConsentIQ

## 1. Known Issues & Repository Discrepancies

1. **No Backend Server Running (`Demo Preview` Mode):**
   - **Symptom:** Header badge shows `Demo Preview`, `Settings / About` shows `Backend Status: Demo Preview`, and `POST /api/analyze` shows a notice that it is displaying an illustrative preview.
   - **Cause:** No backend server exists in the repository yet; Vite serves HTML for unknown `/api/*` paths, which `fetchJson()` in `src/lib/api.ts` rejects as non-JSON and falls back to `mock-data.ts`.
   - **Resolution:** Expected behavior until the Express backend is implemented and running (or `VITE_API_BASE_URL` points to a live API).

2. **Temporary Login Bypass Active (`/login`):**
   - **Symptom:** Entering any or no credentials on `/login` signs in as a preview user (`preview@consentiq.local` or entered email).
   - **Cause:** `SignIn1` (`src/components/ui/modern-stunning-sign-in.tsx`) calls `bypassLogin(email)` instead of `login(email, password)`.
   - **Impact:** `/register` and `/forgot-password` still call `/api/auth/*` and will show an unreachable-server error without a backend.

3. **Workspace Preferences Reset on Refresh:**
   - **Symptom:** `Show Demo Labels` and `Display Source Clauses` checkboxes in `SettingsAboutView.tsx` reset on reload and do not affect other views.
   - **Cause:** Stored in local component `useState` only.

4. **Stale Template Metadata (`metadata.json`, `package.json`):**
   - **Symptom:** `metadata.json` still lists `"name": "Remix ScamShield - Protect Your Digital Life"` and `package.json` lists `"name": "react-example"`.
   - **Note:** `index.html` is correctly updated to ConsentIQ.

5. **`npm run clean` Fails on Windows PowerShell:**
   - **Symptom:** `npm run clean` executes `rm -rf dist`, which fails in Windows `cmd.exe` / PowerShell unless a POSIX shell is used.
   - **Workaround:** Run `Remove-Item -Recurse -Force dist` in PowerShell.

6. **HMR Disabled in `vite.config.ts`:**
   - **Symptom:** Editing files while `npm run dev` is running does not hot-reload automatically.
   - **Cause:** `server.hmr` is set to `false` in `vite.config.ts`. Refresh the browser manually after edits.

7. **AI Provider Copy Mismatch in Demo Fallback (`src/lib/mock-data.ts`):**
   - **Symptom:** Demo clause fallback text (line 367) refers to `"connect the backend OpenAI service via POST /api/analyze"`, whereas `.env.example` (`GEMINI_API_KEY`) and `package.json` (`@google/genai`) target Google Gemini.

8. **Unused Components in `src/components/`:**
   - `CTA.tsx` and `LoadingScreen.tsx` exist in `src/components/` but are not currently imported in `src/App.tsx`.

---

## 2. Diagnostic Procedures

- **Check TypeScript errors:** Run `npm run lint` (`tsc --noEmit`).
- **Check Backend Connectivity:** Open `/settings` and click **Check /api/health**, or inspect browser DevTools Network tab for `/api/health`.
- **Clear Preview Auth Session:** Click **Sign Out** in the sidebar or `/settings`, or clear `consentiq_bypass_user` from `sessionStorage` in browser DevTools.
- **Runtime React Errors:** Caught by `ErrorBoundary` (`src/components/ErrorBoundary.tsx`), which logs `"ConsentIQ runtime error boundary caught:"` to the browser console and offers **Reload Page** / **Back to Home**.
