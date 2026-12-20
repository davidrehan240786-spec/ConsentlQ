# Testing & Validation — ConsentIQ

## 1. Current Testing Status

- **Automated Unit Tests (`vitest`):** `IMPLEMENTED` (`npm test` → `vitest run`; 2 test files, 12/12 tests passing with mocked Supabase/Auth clients).
- **TypeScript Type Checking (`npm run lint`):** `IMPLEMENTED` and passing.

---

## 2. Available Verification Commands

| Check | Command | Last Observed Result |
|---|---|---|
| TypeScript check | `npm run lint` (`tsc --noEmit`) | **PASS** (exit code 0, verified after Milestone 7 edits) |
| Unit tests | `npm test` (`vitest run`) | **PASS** (2 files, 12/12 tests passing: `api.test.ts`, `protected-route.test.tsx`) |
| Production build | `npm run build` (`vite build`) | **PASS** (exit code 0, verified after Milestone 7 route/chunk splitting) |
| Dependency security audit | `npm audit` | **PARTIAL** (reduced 19 → 2: 0 critical, 0 high; 1 low `esbuild` dev-only, 1 moderate `qs` unused `express`) |
| Supabase live connection & schema | `sb.from(...)` & `sb.rpc('update_withdrawal_status')` | **PARTIAL PASS** (all 4 tables `200 OK`; `anon` audit insert blocked `401`; `anon` RPC blocked `400`; cross-user auth tests `BLOCKED` by Auth `email rate limit exceeded`) |
| Supabase Auth invalid login rejection | `sb.auth.signInWithPassword` (invalid creds) | **PASS** (`Invalid login credentials` returned) |
| Supabase Auth signup / two-user RLS | Browser DevTools & two-user authenticated sessions | **BLOCKED** (Chrome DevTools MCP `DevToolsActivePort` ENOENT; two-user credentials kept private—requires manual browser login) |
| Edge Function `analyze-policy` deployment & 401 guard | `POST https://eymrucdxwknfyxsekafw.supabase.co/functions/v1/analyze-policy` | **PASS** (deployed; unauthenticated `POST` returns **HTTP `401`**) |
| Edge Function authenticated Text/TXT/PDF tests | `/policy-analysis` (live session) | **BLOCKED** (requires manual browser login; Chrome `DevToolsActivePort` not enabled) |
| Vercel SPA routing & production deployment | `vercel.json` + Vercel Dashboard | **READY / BLOCKED ON MANUAL DEPLOY** (`vercel.json` rewrite & `vite build` verified; awaiting Git push, Vercel import, and live production URL smoke test) |
| Manual UI smoke test | `npm run dev` → `http://localhost:3000` | `NOT VERIFIED` in this session |

---

## 3. Recommended Testing Strategy (Future)

When adding tests, prioritize:
1. **API Client & Fallback Tests (`src/lib/api.ts`):** Verify `analyzePolicy`, `listWithdrawals`, `createWithdrawal`, `updateWithdrawalStatus`, and `checkApiHealth` handle both live JSON responses and demo fallback cleanly.
2. **Auth & Route Guard Tests (`src/lib/auth-context.tsx`, `src/components/ProtectedRoute.tsx`):** Verify unauthenticated redirects to `/login`, session restoration, and sign-out cleanup.
3. **Component & Workflow Tests:** Verify `.pdf`/`.txt` 10 MB file validation in `PolicyAnalysisView.tsx` and status transitions + append-only `auditHistory` in `WithdrawalTrackerView.tsx`.
4. **Supabase Integration & RLS Tests:** Once connected to a live Supabase project, test `001_initial_schema.sql` RLS isolation, `update_withdrawal_status` RPC transitions, Auth flows, and the `analyze-policy` Edge Function:
   - **TC-401 (Unauthenticated):** `POST /functions/v1/analyze-policy` without `Authorization: Bearer <jwt>` returns `401`.
   - **TC-Text (`application/json`):** Submit `SAMPLE_PRIVACY_POLICY` → `200` with `dataMode: "live"` and persisted row in `policy_analyses`.
   - **TC-TXT (`multipart/form-data`):** Upload `.txt` policy (< 10 MB) → `200` with `dataMode: "live"`.
   - **TC-PDF (`multipart/form-data`):** Upload `.pdf` policy (< 10 MB) → `200` with `dataMode: "live"` via Gemini `inlineData`.
