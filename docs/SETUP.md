# Local Setup & Development — ConsentIQ

## 1. Prerequisites

- **OS:** Windows (verified on Windows local development environment)
- **Node.js:** v22+ recommended (`@types/node` `^22.14.0` in `package.json`)
- **npm:** Included with Node.js (`package-lock.json` is present)
- **Git:** For version control
- **Supabase Project & CLI (Optional for Live Mode):** Required to apply `supabase/migrations/001_initial_schema.sql` and deploy `supabase/functions/analyze-policy`.

---

## 2. Environment Variables

Inspect `.env.example` in the project root. **Never commit `.env` or real secrets.**

| Variable | Where It Belongs | Purpose |
|---|---|---|
| `VITE_SUPABASE_URL` | Local `.env` & Vercel Environment Variables | Public Supabase project URL (`https://<project-ref>.supabase.co`) |
| `VITE_SUPABASE_ANON_KEY` | Local `.env` & Vercel Environment Variables | Public Supabase anon/publishable key (safe in browser with RLS enabled) |
| `GEMINI_API_KEY` | **Supabase Edge Function Secrets only** | Server-side Gemini API key for `analyze-policy`; never add to `.env` as `VITE_*` or to Vercel |

If `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are omitted locally, ConsentIQ runs in **Demo Preview** mode.

---

## 3. Installation & Startup

Run from `C:\Hackathon1\ConsentIQ`:

```powershell
# 1. Install dependencies
npm install

# 2. Start development server (http://localhost:3000)
npm run dev
```

### Supabase Provisioning (For Live Mode)

1. Apply `supabase/migrations/001_initial_schema.sql` to your Supabase PostgreSQL database (via Supabase SQL Editor or `supabase db push`).
2. In Supabase Auth settings, add `http://localhost:3000/reset-password` (and your production URL) to **Redirect URLs**.
3. Set the Gemini secret and deploy the Edge Function:
   ```powershell
   supabase secrets set GEMINI_API_KEY=your_key_here
   supabase functions deploy analyze-policy
   ```

### Available `package.json` Scripts

| Script | Command | Notes |
|---|---|---|
| `dev` | `vite --port=3000 --host=0.0.0.0` | Starts Vite dev server on port 3000 |
| `build` | `vite build` | Produces production bundle in `dist/` |
| `preview` | `vite preview` | Previews the built `dist/` bundle locally |
| `lint` | `tsc --noEmit` | Runs TypeScript type checking |
| `test` | `vitest run` | Runs Vitest unit tests |
| `clean` | `node -e "require('fs').rmSync('dist',{recursive:true,force:true})"` | Cross-platform removal of `dist/` |

---

## 4. Vercel Production Deployment

ConsentIQ includes `vercel.json` (`rewrites: [{ source: "/(.*)", destination: "/index.html" }]`) so direct navigation and page refreshes on nested SPA routes (`/dashboard`, `/policy-analysis`, `/withdrawal-tracker`, `/settings`, `/reset-password`) resolve cleanly.

1. **Push Latest Changes:** Review, commit, and push your local branch (`main`) to GitHub (`origin`).
2. **Import Project in Vercel:** Connect the GitHub repository (`ConsentlQ`) in the Vercel Dashboard with the **Vite** framework preset:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. **Configure Vercel Environment Variables** (Production & Preview):
   - `VITE_SUPABASE_URL` — your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` — your Supabase anon/publishable key
   - *(Do **not** add `GEMINI_API_KEY` to Vercel; it belongs exclusively in Supabase Edge Function secrets.)*
4. **Update Supabase Auth Redirect URLs:** After Vercel generates your deployment URL, open Supabase Dashboard → **Authentication → URL Configuration** and:
   - Set **Site URL** to your Vercel deployment URL.
   - Add `<your-vercel-url>/reset-password` to **Redirect URLs**.
