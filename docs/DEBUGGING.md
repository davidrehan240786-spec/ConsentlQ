# Debugging & Troubleshooting — ConsentIQ

**As of:** 20 December 2026 (Commit `62cb10d`)

---

## 1. Known Issues & Verified Resolutions

### `analyze-policy` Edge Function returned HTTP 500 on PDF upload
- **Root Cause:** Previous version imported `npm:@google/genai` inside Deno, lacked `try/catch` around `req.formData()` / `req.json()`, did not strip markdown code fences before `JSON.parse`, and did not map Gemini HTTP status codes. Client `src/lib/api.ts` also did not read `error.context.json()` from `FunctionsHttpError`.
- **Resolution:** Rewrote `supabase/functions/analyze-policy/index.ts` to call Gemini `v1beta` REST API directly (`gemini-2.5-flash` → `gemini-2.0-flash` fallback on `404`), added `400` guards, stripped markdown fences, mapped Gemini errors to structured JSON, and updated `src/lib/api.ts` to extract `error.context.json()`.
- **Remaining Step:** Redeploy `supabase/functions/analyze-policy/index.ts` in Supabase Dashboard and re-test the 176.4 KB PDF upload.

### `npx -y supabase` fails on Windows (`win32-x64`)
- **Cause:** `npx -y supabase` resolves an incompatible npm binary package on Windows.
- **Workaround:** Deploy Edge Functions via **Supabase Dashboard → Edge Functions**, or install the official Windows CLI via Scoop.

### Browser audit blocked by `DevToolsActivePort` ENOENT
- **Symptom:** `Could not find DevToolsActivePort for chrome at ...\Google\Chrome\User Data\DevToolsActivePort`.
- **Fix:** Open Chrome, go to `chrome://inspect/#remote-debugging`, enable remote debugging, then re-run the browser audit.

### `POST /api/analyze` 404 in local development
- **Resolution:** Fixed in `src/lib/api.ts`. When Supabase is configured, `analyzePolicy()` invokes the `analyze-policy` Edge Function directly with the user's JWT; when unconfigured, it uses the local preview fallback without hitting `/api/analyze`.

### Inconsistent Withdrawal ID between Dashboard and Withdrawal Tracker
- **Resolution:** Unified both views to use `formatWithdrawalDisplayId(record)` from `src/lib/consent-types.ts` (displays canonical persisted `WD-2026-...` ID while preserving the separate `referenceId`).

### Vitest `localStorage is not defined` in Node environment
- **Cause:** Tests run in Vitest's Node environment without a browser `localStorage` global.
- **Resolution:** Stub `localStorage` with `vi.stubGlobal("localStorage", ...)` in tests that exercise storage helpers (`src/lib/__tests__/withdrawal-utils.test.ts`).

---

## 2. Diagnostic Commands (Windows PowerShell)

```powershell
# Type-check TypeScript
npm run lint

# Run unit tests
npm test

# Verify production build
npm run build

# Check recent commit and clean working tree
git log -1 --oneline
git status --short
```
