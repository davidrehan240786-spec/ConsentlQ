# Local Setup & Development — ConsentIQ

## 1. Prerequisites

- **OS:** Windows (verified on Windows local development environment)
- **Node.js:** v22+ recommended (`@types/node` `^22.14.0` in `package.json`)
- **npm:** Included with Node.js (`package-lock.json` is present)
- **Git:** For version control

---

## 2. Environment Variables

Inspect `.env.example` in the project root. **Never commit `.env` or real secrets.**

| Variable | Scope | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | Backend (Planned) | Required for future server-side Gemini AI API calls (`@google/genai`) |
| `APP_URL` | Backend / Hosting | Hosted application URL |
| `VITE_API_BASE_URL` | Frontend (Optional) | Base URL for `/api/*` requests in `src/lib/api.ts` and `src/lib/auth-context.tsx` (defaults to `""` for same-origin) |

---

## 3. Installation & Startup

Run from `C:\Hackathon1\ConsentIQ`:

```powershell
# 1. Install dependencies
npm install

# 2. Start development server (http://localhost:3000)
npm run dev
```

### Available `package.json` Scripts

| Script | Command | Notes |
|---|---|---|
| `dev` | `vite --port=3000 --host=0.0.0.0` | Starts Vite dev server on port 3000 |
| `build` | `vite build` | Produces production bundle in `dist/` |
| `preview` | `vite preview` | Previews the built `dist/` bundle locally |
| `lint` | `tsc --noEmit` | Runs TypeScript type checking |
| `clean` | `rm -rf dist` | POSIX command; on Windows PowerShell use `Remove-Item -Recurse -Force dist` |

---

## 4. Vite Configuration Notes (`vite.config.ts`)

- Uses `@vitejs/plugin-react` and `@tailwindcss/vite`.
- Path alias `@` resolves to `./src`.
- `server.hmr` is explicitly set to `false` (comment notes HMR is disabled to prevent flickering during agent edits).
