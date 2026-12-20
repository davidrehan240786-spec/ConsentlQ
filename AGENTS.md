# AI Agent Instructions — ConsentIQ

This file defines rules, conventions, installed tooling, and verification requirements for AI coding agents working on ConsentIQ.

**As of:** 20 December 2026 (Latest confirmed commit: `62cb10d`)

---

## 1. Project Identity & Boundaries

- **Project:** ConsentIQ — Privacy & Consent Intelligence Platform.
- **Documentation Index:** See [docs/README.md](./docs/README.md) for the central index of all project documentation in `docs/`.
- **Product Spec:** See [docs/PRD.md](./docs/PRD.md) (PRD v2.0, 20 December 2026).
- **Source of Truth:** The existing codebase in `C:\Hackathon1\ConsentIQ`. Do not invent features, endpoints, or database tables, and do not import schemas or workflows from unrelated projects (such as Academio or ACE).
- **Honest Status:** Distinguish `IMPLEMENTED`, `IMPLEMENTED (NOT BROWSER-VERIFIED)`, `PARTIALLY IMPLEMENTED`, `PLANNED`, `BLOCKED`, and `NOT VERIFIED`. Never claim live browser or two-user RLS verification without actual execution evidence.

---

## 2. Installed Agent Tooling & Paths

| Tool | Location | Purpose |
| --- | --- | --- |
| **GSD Core** | `.agents/gsd-core/` & `.agents/skills/gsd-*/SKILL.md` | Structured workflow, phase planning, debugging, execution, and verification |
| **Unslop** | `.agents/skills/unslop/SKILL.md` | UI craft, spacing, color restraint, copy clarity, avoiding AI-generated slop |
| **GRAVITAS** | `.agents/skills/gravitas/SKILL.md` & `skills-lock.json` | Task contracts, allowed write scope, evidence-backed verification, honest reporting |
| **Hooks** | `.agents/settings.json` & `.agents/hooks/` | SessionStart, BeforeTool, and AfterTool guards (prompt/read/workflow/worktree guards) |

---

## 3. Coding Conventions

- **Stack:** React 19, TypeScript (`~5.8.2`), Tailwind CSS v4, Vite (`^6.2.0`), `react-router-dom` v7, Supabase (`@supabase/supabase-js` v2, PostgreSQL + RLS, Deno Edge Functions), Google Gemini (`v1beta` REST API).
- **Path Alias:** Always use `@/` for imports from `src/` (configured in `tsconfig.json` and `vite.config.ts`).
- **Styling:** Preserve the pure black (`#000000`) glassmorphic design system (`src/index.css` `.glass`, `brand-text-secondary`, `brand-border`), restrained blue accents, `rounded-xl`/`rounded-2xl` radii, `font-medium`/`font-semibold` weights, and `transition-colors` (avoid glows, bobbing animations, and `transition-all`). Maintain mobile bottom navigation and `env(safe-area-inset-bottom)` spacing in `src/components/Dashboard.tsx`.
- **Icons:** `lucide-react` (and `@hugeicons/react` where already used). Avoid emoji icons in UI labels.
- **API & Types:** Define shared domain types in `src/lib/consent-types.ts`; keep fetch/Supabase/Edge Function logic in `src/lib/api.ts` or `src/lib/auth-context.tsx`; keep withdrawal letter/deadline/email-extraction helpers in `src/lib/withdrawal-utils.ts`.
- **Withdrawal Audit Rules:** Use `formatWithdrawalDisplayId()` for canonical `WD-...` IDs. Never auto-submit Risk-to-Action prefills, and never append a sent-email audit event merely because Gmail compose opened — only on explicit **Confirm Email Sent**.
- **Security:** Never expose `GEMINI_API_KEY` or `service_role` keys via `VITE_*` client environment variables. Keep `withdrawal_audit_events` append-only via `public.update_withdrawal_status()`.
- **Accessibility:** Pair `<Label htmlFor>` with matching control `id`s, add `aria-label` on icon/search/note inputs, use `role="tablist"`/`role="tab"`/`aria-selected` for tab bars, and keep clickable table rows keyboard-accessible (`tabIndex={0}` + Enter/Space).

---

## 4. Verification Requirements

Before claiming any code change is complete:
1. Run `npm run lint` (`tsc --noEmit`) and confirm exit code `0`.
2. Run `npm test` (`vitest run`) and confirm all tests pass (currently `8` files, `37/37` tests).
3. Run `npm run build` (`vite build`) when bundling/routing/CSS changes are made.
4. Report any unverified live browser, Edge Function, or RLS behavior honestly as `NOT VERIFIED` or `BLOCKED`.
