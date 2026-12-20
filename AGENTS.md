# AI Agent Instructions — ConsentIQ

This file defines rules, conventions, installed tooling, and verification requirements for AI coding agents working on ConsentIQ.

---

## 1. Project Identity & Boundaries

- **Project:** ConsentIQ — AI-powered consent intelligence platform.
- **Documentation Index:** See [docs/README.md](./docs/README.md) for the central index of all project documentation in `docs/`.
- **Source of Truth:** The existing codebase in `C:\Hackathon1\ConsentIQ`. Do not invent features, endpoints, or database tables, and do not import schemas or workflows from unrelated projects (such as Academio or ACE).
- **Honest Status:** Distinguish `IMPLEMENTED`, `PARTIALLY IMPLEMENTED`, `PLANNED`, and `NOT VERIFIED`. Keep `Demo Preview` indicators accurate until live backend endpoints are verified.

---

## 2. Installed Agent Tooling & Paths

| Tool | Location | Purpose |
|---|---|---|
| **GSD Core** | `.agents/gsd-core/` & `.agents/skills/gsd-*/SKILL.md` | Structured workflow, phase planning, execution, and verification |
| **Unslop** | `.agents/skills/unslop/SKILL.md` | UI craft, spacing, color restraint, copy clarity, avoiding AI-generated slop |
| **GRAVITAS** | `.agents/skills/gravitas/SKILL.md` & `skills-lock.json` | Task contracts, allowed write scope, evidence-backed verification, honest reporting |
| **Hooks** | `.agents/settings.json` & `.agents/hooks/` | SessionStart, BeforeTool, and AfterTool guards (prompt/read/workflow/worktree guards) |

---

## 3. Coding Conventions

- **Stack:** React 19, TypeScript (`~5.8.2`), Tailwind CSS v4, `react-router-dom` v7.
- **Path Alias:** Always use `@/` for imports from `src/` (configured in `tsconfig.json` and `vite.config.ts`).
- **Styling:** Preserve the dark black (`#000000`) glassmorphic design system (`src/index.css` `.glass`, `brand-text-secondary`, `brand-border`). Maintain mobile bottom navigation and `env(safe-area-inset-bottom)` spacing in `Dashboard.tsx`.
- **Icons:** `lucide-react` (and `@hugeicons/react` where already used). Avoid emoji icons in UI labels.
- **API & Types:** Define shared domain types in `src/lib/consent-types.ts` and keep all fetch logic in `src/lib/api.ts` or `src/lib/auth-context.tsx`.
- **Security:** Never expose `GEMINI_API_KEY` or server secrets via `VITE_*` client environment variables.

---

## 4. Verification Requirements

Before claiming any code change is complete:
1. Run `npm run lint` (`tsc --noEmit`) and confirm exit code `0`.
2. Run `npm run build` (`vite build`) when bundling/routing/CSS changes are made.
3. Verify affected routes and UI states; report any unverified runtime behavior honestly as `NOT VERIFIED`.
