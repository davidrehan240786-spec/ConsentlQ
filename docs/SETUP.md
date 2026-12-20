# Setup & Deployment — ConsentIQ

**Platform:** Windows PowerShell (local development)
**As of:** 20 December 2026 (Commit `62cb10d`)

---

## 1. Prerequisites

- Node.js (LTS recommended; tested locally with Vite `v6.4.6` / Vitest `v5.1.2`)
- `npm`
- Git
- A Supabase project with `001_initial_schema.sql` applied and `GEMINI_API_KEY` set in Edge Function Secrets

---

## 2. Local Setup (Windows PowerShell)

```powershell
# 1. Install dependencies
npm install

# 2. Copy the environment template
Copy-Item .env.example .env

# 3. Populate .env with your own values (never commit .env):
#    VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
#    VITE_SUPABASE_ANON_KEY=<your-anon-key>

# 4. Start the development server
npm run dev
```

Default Vite dev server runs at `http://localhost:3000` (configured in `package.json`).

---

## 3. Environment Variables

| Variable | Where to Set | Security Rule |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Local `.env` & Vercel Environment Variables | Public project URL |
| `VITE_SUPABASE_ANON_KEY` | Local `.env` & Vercel Environment Variables | Public anon key (enforced by RLS) |
| `GEMINI_API_KEY` | **Supabase Dashboard → Edge Functions → Secrets** | **Server-side only.** Never prefix with `VITE_` or place in `.env` / Git |

---

## 4. Supabase Setup

1. **Database Migration:** Apply `supabase/migrations/001_initial_schema.sql` via the Supabase SQL Editor (creates `profiles`, `policy_analyses`, `withdrawal_requests`, `withdrawal_audit_events`, indexes, RLS policies, triggers, and `update_withdrawal_status()`).
2. **Edge Function (`analyze-policy`):**
   - Because `npx -y supabase` resolves an incompatible package on `win32-x64`, deploy via **Supabase Dashboard → Edge Functions → `analyze-policy`** (paste `supabase/functions/analyze-policy/index.ts` and click **Deploy**), or use the official Windows CLI installed via Scoop.
   - Keep **Enforce JWT Verification** enabled.
   - Ensure `GEMINI_API_KEY` is configured in **Edge Functions → Secrets**.
3. **Auth Redirect URLs:** In **Supabase Dashboard → Authentication → URL Configuration**, add both local (`http://localhost:3000/reset-password`) and your Vercel production URL (`https://<your-domain>/reset-password`).

---

## 5. Verification Commands

```powershell
npm run lint    # TypeScript check (tsc --noEmit)
npm test        # Unit / SSR tests (vitest run)
npm run build   # Production Vite bundle (dist/)
npm run preview # Preview production build locally
```

---

## 6. Vercel Deployment

1. Import the GitHub repository into Vercel (`vercel.json` handles SPA rewrites for nested routes).
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel Project Settings → Environment Variables.
3. Deploy and add the generated production `/reset-password` URL to Supabase Auth redirect URLs.
4. Production deployment URL has **not** yet been confirmed in this repository.
