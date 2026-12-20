# Testing & Validation — ConsentIQ

**As of:** 20 December 2026 (Commit `62cb10d`)

---

## 1. Automated Verification Results (Latest Run)

| Check | Command | Result | Details |
| --- | --- | --- | --- |
| TypeScript check | `npm run lint` (`tsc --noEmit`) | **PASS** | Exit code `0` |
| Unit / SSR tests | `npm test` (`vitest run`) | **PASS** | `8` test files, `37/37` tests passed |
| Production build | `npm run build` (`vite build`) | **PASS** | Exit code `0`, built in `9.93s` |
| Static client security scan | `Select-String` on `src/` | **PASS** | `0` matches for `dangerouslySetInnerHTML`, `innerHTML`, `eval(`, `VITE_GEMINI`, `service_role`, `SUPABASE_SERVICE` |

### Test Files (`37/37` passing)

| Test File | Tests | Scope |
| --- | --- | --- |
| `src/lib/__tests__/api.test.ts` | 12 | Live vs. demo isolation, persistence error handling, `FunctionsHttpError` `context.json()` extraction, PDF `FormData` upload |
| `src/lib/__tests__/withdrawal-utils.test.ts` | 9 | Response period clamping/persistence, countdown states, `Completed` non-overdue rule, letter templates, `mailto:` & `gmailComposeLink` encoding, `privacy`/`dpo`/`legal` email extraction, prefill builder |
| `src/lib/__tests__/withdrawal-tracker-view.test.tsx` | 5 | Synthetic label, empty state, canonical `WD-...` ID, 3 tabs + single `Custom` response-period selector + `flex-nowrap` filter bar, `Completed` non-overdue, Risk-to-Action prefill |
| `src/lib/__tests__/policy-analysis-view.test.tsx` | 3 | Empty state, dynamic result tabs + **Screening Complete** + **Re-analyze**, **Create Withdrawal Request** on `High`-severity risks |
| `src/lib/__tests__/protected-route.test.tsx` | 3 | Unauthenticated redirect to `/login` and authenticated rendering |
| `src/lib/__tests__/auth-split-page.test.tsx` | 2 | Shared split-screen `/login` and `/signup` rendering |
| `src/lib/__tests__/dashboard-overview.test.tsx` | 2 | **Recent Policy Screenings** empty state, newest-first top-5 ordering, findings/severity, omission of removed `Consent Activity Overview` chart |
| `src/lib/__tests__/auth-context.test.tsx` | 1 | Auth context initialization |

---

## 2. Outstanding Manual & Live Verification

| Area | Status | Reason / Next Step |
| --- | --- | --- |
| Live Chrome browser audit (`1440×900`, `768×1024`, `390×844`) | **BLOCKED** | Chrome remote debugging not enabled (`ENOENT: DevToolsActivePort`). Enable at `chrome://inspect/#remote-debugging` and re-run. |
| Two-user live Supabase RLS isolation | **OUTSTANDING** | Requires two separate authenticated browser/API sessions verifying cross-user reads/writes are blocked across all 4 tables and direct audit mutations fail. |
| `analyze-policy` live 176.4 KB PDF upload | **OUTSTANDING** | Redeploy updated `supabase/functions/analyze-policy/index.ts` in Supabase Dashboard, then upload a real PDF while signed in. |
| Password reset email flow (`/forgot-password` → `/reset-password`) | **NOT VERIFIED** | Requires live email delivery + Supabase Auth redirect URL confirmation. |
| Interactive Withdrawal Tracker flows | **NOT VERIFIED** | Live click-through of sticky column scrolling, tab switching, `Custom` response period input, Gmail compose tab launch, and **Confirm Email Sent** RPC append. |
| Vercel production deployment smoke test | **OUTSTANDING** | Production URL not yet confirmed. |

---

## 3. Known Non-Blocking Warnings

- `vite build` prints an esbuild warning for `[file:line]` / `[file:lines]` utility classes (`"file" is not a known CSS property`). Non-fatal.
- `dashboard-overview.test.tsx` prints Recharts `width(-1) height(-1)` warnings under SSR `renderToStaticMarkup`.
- `withdrawal-tracker-view.test.tsx` prints Node's `ExperimentalWarning: localStorage is not available` outside a browser runtime.
