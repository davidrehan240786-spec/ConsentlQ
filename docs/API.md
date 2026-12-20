# API & Backend Contracts — ConsentIQ

**As of:** 20 December 2026 (Commit `62cb10d`)

> ConsentIQ does **not** run a custom Express `/api/analyze` server in production. In configured Supabase mode, all live operations go through Supabase Auth, PostgREST (with RLS), the `update_withdrawal_status` RPC, and the `analyze-policy` Edge Function.

---

## 1. Supabase Edge Function: `analyze-policy`

- **Source:** `supabase/functions/analyze-policy/index.ts` (Deno)
- **Endpoint:** `POST https://<project-ref>.supabase.co/functions/v1/analyze-policy`
- **Authentication:** Requires valid Supabase JWT (`Authorization: Bearer <access_token>`). Unauthenticated requests return **HTTP `401`** (verified).
- **Gemini Upstream:** Calls the Gemini `v1beta` REST API directly using `GEMINI_API_KEY` from Edge Function Secrets (`x-goog-api-key` header), trying `gemini-2.5-flash` with fallback to `gemini-2.0-flash` on `404`.

### Request Formats
1. **JSON (`application/json`):**
   ```json
   { "policyText": "<privacy policy text, max 250,000 chars>" }
   ```
2. **Multipart (`multipart/form-data`):**
   - `file`: `.pdf` or `.txt` file, maximum **10 MB**.
   - Optional `policyText` field.

### Response Structure
Returns structured JSON matching `PolicyAnalysisResult` (`src/lib/consent-types.ts`):
- `id`, `documentName`, `analyzedAt`, `wordCount`, `summary`
- `clauses[]`: `{ id, originalClause, simplifiedExplanation, dataCategory, processingPurpose, thirdPartySharing, retentionDeletion }`
- `risks[]`: `{ id, title, severity, explanation, sourceClause?, suggestedImprovement }`
- `missingInformation[]`: `{ id, item, description, recommendedAction }`
- `dataMode`: `"live"`, `disclaimer`

### Error Handling
- `400`: Malformed JSON / `formData()`, empty file, missing input, unsupported file type, file > 10 MB, or text > 250,000 chars.
- `401`: Missing or invalid JWT.
- `401` / `403` / `429` / `400` / `404` from Gemini are mapped to structured JSON `{ error: string }` payloads without exposing secrets.
- Markdown code fences (` ```json ... ``` `) are stripped before `JSON.parse`.
- **Client extraction (`src/lib/api.ts`):** On `FunctionsHttpError`, `analyzePolicy()` reads `{ error, message }` from `error.context.json()` so users see actionable errors instead of a generic non-2xx message.

---

## 2. Supabase PostgREST Operations (`src/lib/api.ts`)

| Function | Operation | Table / RPC |
| --- | --- | --- |
| `checkApiHealth()` | Session/connectivity probe | Supabase client |
| `listPolicyAnalyses()` | `SELECT` ordered by `analyzed_at DESC` | `public.policy_analyses` |
| `listWithdrawals()` | `SELECT` with nested `withdrawal_audit_events` | `public.withdrawal_requests` |
| `getWithdrawalById(id)` | `SELECT` single request + nested audit events | `public.withdrawal_requests` |
| `createWithdrawal(payload)` | `INSERT` with `status: 'Submitted'` (trigger writes initial audit event) | `public.withdrawal_requests` |
| `updateWithdrawalStatus(id, payload)` | `RPC` (`p_id`, `p_status`, `p_note`) | `public.update_withdrawal_status` |

### `update_withdrawal_status` Rules
- Rejects unauthenticated calls (`auth.uid()` null).
- Rejects cross-user IDs (`WHERE id = p_id AND user_id = v_uid`).
- Rejects any modification to `Completed` requests.
- Enforces forward-only lifecycle transitions (`Submitted → Under Review → Processing → Completed`) or same-status audit note appends (used by **Confirm Email Sent**) when `p_note` is non-empty.

---

## 3. Local Fallback Mode (Unconfigured Only)

When `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` are **not** set (`!isSupabaseConfigured`), `src/lib/api.ts` preserves an offline preview path without calling nonexistent `/api/analyze` endpoints. When Supabase **is** configured, errors are surfaced directly and never silently replaced with mock data.
