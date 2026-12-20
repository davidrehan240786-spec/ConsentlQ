# Design System — ConsentIQ

**Last Updated:** 20 December 2026 (post site-wide `/unslop` refinement)

---

## 1. Visual Direction

- **Character:** Exact, quiet, operational B2B privacy workspace.
- **Foundation:** Pure black `#000000` canvas with subtle graphite glassmorphic surfaces (`bg-brand-card` + `backdrop-blur-md` + hairline borders).
- **Accent:** Restrained blue (`text-blue-400` / `bg-blue-400`) and crisp white primary actions (`bg-white text-black hover:bg-zinc-200`).
- **Semantic Colors:** Reserved strictly for risk severities, request statuses, and deadline states:
  - `High` / `Overdue` / Error: muted red (`red-500/15`, `text-red-400` / `text-red-300`, `border-red-500/25`)
  - `Medium` / `Under Review` / `Due today` / `Pending`: muted amber (`amber-500/15`, `text-amber-300`, `border-amber-500/25`)
  - `Low` / `Processing`: muted blue (`blue-500/15`, `text-blue-400`, `border-blue-500/25`)
  - `Completed` / Success / Connected: muted emerald (`emerald-500/15`, `text-emerald-400`, `border-emerald-500/25`)
  - `Informational` / Neutral: zinc/white hairlines (`white/10`, `text-zinc-300`)

---

## 2. Core Tokens (`src/index.css`)

```css
--font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
--color-brand-bg-top: #000000;
--color-brand-bg-bottom: #000000;
--color-brand-card: rgba(255, 255, 255, 0.03);
--color-brand-border: rgba(255, 255, 255, 0.08);
--color-brand-text-secondary: #949494;
--color-brand-text-muted: #525252;
```

Utility classes:
- `.glass` — `bg-brand-card backdrop-blur-md border border-brand-border`
- `.text-secondary` — `text-brand-text-secondary`
- `.text-muted` — `text-brand-text-muted`
- `.no-scrollbar` — hides scrollbars cleanly for horizontal filter bars

---

## 3. Shape, Typography & Motion Rules

Following the site-wide `/unslop` pass:
- **Radii:** Cards/panels `rounded-2xl` (16px) or `rounded-xl` (12px); inner blocks and controls `rounded-xl` / `rounded-lg` (8–12px). Avoid oversized `rounded-[2.5rem]` / `rounded-[3rem]` shells.
- **Weights:** Primarily `font-medium` and `font-semibold` (avoid heavy `font-black` headings/KPIs). Use `tabular-nums` for counts, dates, and monospace IDs (`WD-2026-...`, `CW-2026-...`).
- **Elevation & Chrome:** Depth comes from surface steps and hairline borders (`border-white/[0.08]` / `border-white/10`), not colored glows, blurred background blobs, or drop shadows.
- **Motion:** Avoid looping `animate-pulse` / `animate-float` on content cards, hover lift/scale bounces, and catch-all `transition-all`. Use targeted `transition-colors` / `transition-[width]`.

---

## 4. Layout & Responsive Behavior

- **Workspace Shell (`src/components/Dashboard.tsx`):**
  - Desktop (`lg+`): Collapsible sticky sidebar (`w-72` / `w-24`), sticky top header, fluid content capped at `max-w-7xl`.
  - Mobile (`< lg`): Fixed bottom navigation bar (`grid-cols-4`) with `env(safe-area-inset-bottom)` safe-area padding and `100dvh` viewport height.
- **Withdrawal Tracker (`WithdrawalTrackerView.tsx`):**
  - Desktop (`xl+`): Two-column `xl:grid-cols-12` layout with `xl:sticky xl:top-6 xl:self-start` left request list (`xl:col-span-7`) and 3-tab right **Request Record** panel (`xl:col-span-5`).
  - Narrow / Mobile: Single-column stack with mobile card list, `flex-nowrap overflow-x-auto` status filters, and natural-height letter preview.
- **Icons:** `lucide-react` (and `@hugeicons/react` where already used). No emoji labels in UI chrome.

---

## 5. Accessibility Conventions

- Every form input/select/textarea has either a `<Label htmlFor>` matching its `id` or a descriptive `aria-label`.
- Interactive tab bars use `role="tablist"`, `role="tab"`, and `aria-selected`.
- Clickable table rows (`DashboardOverview.tsx`, `WithdrawalTrackerView.tsx`) support `tabIndex={0}`, `Enter`/`Space` key activation, and visible focus backgrounds (`focus:bg-white/[0.06]`).
- Note: Live contrast ratio verification and interactive Tab-order walkthrough in Chrome are pending remote debugging setup (see [TESTING.md](./TESTING.md)).
