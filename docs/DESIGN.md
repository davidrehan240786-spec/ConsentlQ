# Design System — ConsentIQ

ConsentIQ uses a **dark, black, glassmorphic** visual identity built with **Tailwind CSS v4** (`@tailwindcss/vite`) and custom theme tokens defined in `src/index.css`.

---

## 1. Visual Direction & Principles

- **Core Aesthetic:** Pure black canvas (`#000000`), subtle translucent glass cards (`rgba(255, 255, 255, 0.03)`), and hairline borders (`rgba(255, 255, 255, 0.08)`).
- **Quiet Chrome:** Primary navigation, cards, and typography rely on neutral blacks, whites, and grays (`#949494`, `#525252`), reserving color strictly for semantic status and severity indicators.
- **Restraint:** Avoid generic AI-generated UI tells, excessive neon glows, decorative emoji labels, or multi-hue surface gradients. Preserve existing layouts, typography, spacing, and animations.

---

## 2. Color Tokens (`src/index.css`)

### Surface & Brand Tokens
| Token | Value | Usage |
|---|---|---|
| `--color-brand-bg-top` / `--color-background` | `#000000` | Primary page background |
| `--color-brand-card` | `rgba(255, 255, 255, 0.03)` | `.glass` card surface |
| `--color-brand-border` | `rgba(255, 255, 255, 0.08)` | `.glass` hairline border |
| `--color-secondary` / `--color-muted` | `#171717` | Secondary/muted surfaces |
| `--color-border` / `--color-input` | `#262626` | Standard UI borders and inputs |

### Text Tokens
| Token | Value | Usage |
|---|---|---|
| `--color-foreground` | `#ffffff` | Primary headings and body text |
| `--color-brand-text-secondary` | `#949494` | `.text-secondary` descriptions and labels |
| `--color-muted-foreground` | `#737373` | Muted helper text |
| `--color-brand-text-muted` | `#525252` | `.text-muted` subtle metadata |

### Semantic & Severity Colors
| Semantic Role | Tailwind Classes Used | Hex (Charts) |
|---|---|---|
| **High Risk / Error** | `bg-red-500/15 text-red-400 border-red-500/25` | `#ef4444` |
| **Medium Risk / Under Review / Demo** | `bg-amber-500/15 text-amber-300 border-amber-500/25` | `#f59e0b` |
| **Low Risk / Processing / Info** | `bg-blue-500/15 text-blue-400 border-blue-500/25` | `#3b82f6` |
| **Completed / API Connected** | `bg-emerald-500/15 text-emerald-400 border-emerald-500/20` | `#34d399` |
| **Informational / Submitted** | `bg-white/10 text-zinc-300 border-white/15` | `#71717a` |

---

## 3. Typography

- **Font Family:** `"Inter", ui-sans-serif, system-ui, sans-serif` (loaded from Google Fonts in `src/index.css`).
- **Weights:** `300` through `900` available; headings commonly use `font-bold` / `font-black` with `tracking-tight`, and micro-labels use `text-[10px]`–`text-xs` with `uppercase tracking-wider` or `tracking-widest`.
- **Rendering:** `antialiased` with `selection:bg-white/20` (or `selection:bg-white selection:text-black` in `App.tsx`).

---

## 4. Key Utilities & Animations (`src/index.css`)

- **`.glass`**: `bg-brand-card backdrop-blur-md border border-brand-border`
- **`.glow-orb`**: Subtle radial blur (`rgba(99, 102, 241, 0.15)` to transparent, `blur(100px)`).
- **`.no-scrollbar` / `.hide-scrollbar`**: Hides scrollbars across browsers.
- **`.animate-float`**: 6s vertical float (`-10px`).
- **`.animate-dash-line`**: 2s dashed stroke animation.
- **`.animate-on-scroll` / `.show`**: IntersectionObserver-driven fade + `translateY(20px)` reveal (`src/lib/useScrollReveal.ts`).
- **WebGL Orb (`src/components/ui/Orb.tsx`)**: Powered by `ogl`, rendered behind the `Hero` section.

---

## 5. Layout, Navigation & Responsive Behavior

### Public Landing Page (`/`)
- Fixed top `Navbar` (`h-16 sm:h-20`), transitioning from transparent to `bg-black/80 backdrop-blur-md border-b border-white/5` after `window.scrollY > 100`.
- Mobile hamburger menu overlay (`md:hidden`) locks `document.body.style.overflow = "hidden"` and supports `Escape` key dismissal.
- Container max width: `1200px` on landing sections, `1280px` (`--max-w-container`) token, `max-w-7xl` inside Dashboard content.

### Dashboard Shell (`src/components/Dashboard.tsx`)
- **Desktop Sidebar (`lg:flex`):** Sticky `h-[100dvh]`, collapsible between `w-72` and `w-24`, housing the 4 primary navigation items (`Dashboard`, `Policy Analysis`, `Withdrawal Tracker`, `Settings / About`), `Back to Home`, and `Sign Out`.
- **Mobile Bottom Navigation (`lg:hidden`):** Fixed bottom 4-column grid (`grid-cols-4`) with `min-h-[48px]` touch targets and safe-area bottom padding: `pb-[max(0.5rem,env(safe-area-inset-bottom))]`.
- **Content Safe-Area Spacing:** Main content container applies `pb-[calc(6.5rem+env(safe-area-inset-bottom))] lg:pb-10` so mobile content is never obscured by the bottom bar.
- **Sticky Top Header:** Displays active section title, tagline (`ConsentIQ • Understand Consent. Identify Risks. Maintain Evidence.`), and the status badge button:
  - **Demo Preview** (`bg-amber-500/10 text-amber-300 border-amber-500/20`) when `health?.mode !== "live"` — clicking it navigates to `Settings / About`.
  - **API Connected** (`bg-emerald-500/10 text-emerald-400 border-emerald-500/20`) when `health?.mode === "live"`.
