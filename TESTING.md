# Testing & Validation — ConsentIQ

## 1. Current Testing Status

- **Automated Unit / Integration / E2E Test Suite:** `NOT IMPLEMENTED`
  - No test runner (`vitest`, `jest`, `playwright`, `cypress`) is installed in `package.json`.
  - No `*.test.*` or `*.spec.*` files exist in `src/`.
- **TypeScript Type Checking (`npm run lint`):** `IMPLEMENTED` and passing.

---

## 2. Available Verification Commands

| Check | Command | Last Observed Result |
|---|---|---|
| TypeScript check | `npm run lint` (`tsc --noEmit`) | **PASS** (exit code 0, verified in this session) |
| Production build | `npm run build` (`vite build`) | **PASS** (exit code 0, verified in this session; emits >500 kB chunk-size warning) |
| Manual UI smoke test | `npm run dev` → `http://localhost:3000` | `NOT VERIFIED` in this session |

---

## 3. Recommended Testing Strategy (Future)

When adding tests, prioritize:
1. **API Client & Fallback Tests (`src/lib/api.ts`):** Verify `analyzePolicy`, `listWithdrawals`, `createWithdrawal`, `updateWithdrawalStatus`, and `checkApiHealth` handle both live JSON responses and demo fallback cleanly.
2. **Auth & Route Guard Tests (`src/lib/auth-context.tsx`, `src/components/ProtectedRoute.tsx`):** Verify unauthenticated redirects to `/login`, session restoration, and sign-out cleanup.
3. **Component & Workflow Tests:** Verify `.pdf`/`.txt` 10 MB file validation in `PolicyAnalysisView.tsx` and status transitions + append-only `auditHistory` in `WithdrawalTrackerView.tsx`.
4. **Backend API & DB Integration Tests:** Once Express and the database are implemented, test `/api/health`, `/api/analyze`, `/api/withdrawals`, and `/api/auth/*`.
