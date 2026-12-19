# API Documentation — ConsentIQ

## 1. Current Implementation Status

- **Frontend API Client (`src/lib/api.ts`, `src/lib/auth-context.tsx`):** `IMPLEMENTED`
- **Backend HTTP Endpoints (`/api/*`):** `NOT IMPLEMENTED` (no server entrypoint exists in the repository; all `/api/*` requests currently fall back to Vite's non-JSON response or fail, triggering ConsentIQ's **Demo Preview** mode).

All requests use `VITE_API_BASE_URL` (defaulting to `""` for same-origin `/api/*` calls). `fetchJson()` in `src/lib/api.ts` validates `response.ok` and `content-type: application/json`, returning `{ ok: false, error }` otherwise.

---

## 2. Core Application Endpoints

### `GET /api/health`
- **Client Function:** `checkApiHealth()` in `src/lib/api.ts`
- **Status:** `PARTIALLY IMPLEMENTED` (Client implemented; backend endpoint pending)
- **Expected Live Response (`HealthResponse`):**
  ```json
  {
    "status": "ok",
    "service": "ConsentIQ API",
    "version": "1.0.0",
    "aiConfigured": true,
    "databaseConnected": true,
    "timestamp": "2026-12-20T00:00:00.000Z"
  }
  ```
- **Fallback Behavior:** Returns `{ status: "unavailable", service: "ConsentIQ Frontend Preview", aiConfigured: false, databaseConnected: false, mode: "demo" }`.

---

### `POST /api/analyze`
- **Client Function:** `analyzePolicy({ policyText, file })` in `src/lib/api.ts`
- **Status:** `PARTIALLY IMPLEMENTED` (Client implemented; backend AI endpoint pending)
- **Request Formats:**
  - **JSON:** `{ "policyText": "..." }` when no file is attached.
  - **Multipart (`FormData`):** `file` (`.pdf` or `.txt`, max 10 MB enforced in UI) + optional `policyText`.
- **Expected Live Response (`PolicyAnalysisResult`):**
  - `id`: string
  - `documentName`: string (optional)
  - `analyzedAt`: ISO timestamp
  - `wordCount`: number
  - `summary`: string
  - `clauses`: `PolicyClause[]` (`id`, `originalClause`, `simplifiedExplanation`, `dataCategory`, `processingPurpose`, `thirdPartySharing`, `retentionDeletion`)
  - `risks`: `PolicyRisk[]` (`id`, `title`, `severity`: `"High" | "Medium" | "Low" | "Informational"`, `explanation`, `sourceClause?`, `suggestedImprovement`)
  - `missingInformation`: `MissingPolicyInfo[]` (`id`, `item`, `description`, `recommendedAction`)
  - `disclaimer`: string
- **Fallback Behavior:** Waits 650ms and returns `buildDemoPolicyAnalysis()` with `dataMode: "demo"` and a UI `notice` stating the output is an illustrative preview.

---

### `GET /api/withdrawals`
- **Client Function:** `listWithdrawals()` in `src/lib/api.ts`
- **Status:** `PARTIALLY IMPLEMENTED` (Client implemented; backend DB endpoint pending)
- **Expected Live Response:** `WithdrawalRequest[]` or `{ items: WithdrawalRequest[] }`.
- **Fallback Behavior:** Returns sorted records from the in-memory `demoWithdrawalsStore` with `mode: "demo"`.

---

### `GET /api/withdrawals/:id`
- **Client Function:** `getWithdrawalById(id)` in `src/lib/api.ts`
- **Status:** `PARTIALLY IMPLEMENTED`
- **Expected Live Response:** `WithdrawalRequest` including `auditHistory: AuditEvent[]`.
- **Fallback Behavior:** Looks up `id` in `demoWithdrawalsStore` with `mode: "demo"`.

---

### `POST /api/withdrawals`
- **Client Function:** `createWithdrawal(payload)` in `src/lib/api.ts`
- **Status:** `PARTIALLY IMPLEMENTED`
- **Request Body (`CreateWithdrawalPayload`):**
  ```json
  {
    "referenceId": "DEMO-REF-5201",
    "requestType": "Consent Withdrawal",
    "description": "Optional details"
  }
  ```
  (`requestType` is `"Consent Withdrawal" | "Data Deletion"`.)
- **Fallback Behavior:** Generates a `WD-YYYY-...` ID and initial `Submitted` `AuditEvent`, prepends to `demoWithdrawalsStore`, and returns `mode: "demo"`.

---

### `PATCH /api/withdrawals/:id`
- **Client Function:** `updateWithdrawalStatus(id, payload)` in `src/lib/api.ts`
- **Status:** `PARTIALLY IMPLEMENTED`
- **Request Body (`UpdateWithdrawalPayload`):**
  ```json
  {
    "status": "Under Review",
    "note": "Optional reviewer note"
  }
  ```
  (`status` is `"Submitted" | "Under Review" | "Processing" | "Completed"`.)
- **Behavior:** Appends a new immutable `AuditEvent` (`previousStatus`, `newStatus`, `timestamp`, `note`) to `auditHistory`. Throws `"Withdrawal request not found."` if `id` is missing in `demoWithdrawalsStore`.

---

## 3. Authentication Endpoints (`src/lib/auth-context.tsx`)

All auth requests use `credentials: "include"` and expect JSON responses:

| Method | Path | Client Method | Status |
|---|---|---|---|
| `GET` | `/api/auth/me` | `refreshSession()` | `PARTIALLY IMPLEMENTED` (falls back to `sessionStorage` bypass) |
| `POST` | `/api/auth/login` | `login(email, password)` | `PARTIALLY IMPLEMENTED` (`SignIn1` currently calls `bypassLogin`) |
| `POST` | `/api/auth/register` | `register(name, email, password)` | `PARTIALLY IMPLEMENTED` |
| `POST` | `/api/auth/forgot-password` | `requestPasswordReset(email)` | `PARTIALLY IMPLEMENTED` |
| `POST` | `/api/auth/logout` | `logout()` | `PARTIALLY IMPLEMENTED` |

See [AUTH.md](./AUTH.md) for session handling details.
