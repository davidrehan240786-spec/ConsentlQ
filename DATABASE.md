# Database Documentation — ConsentIQ

## 1. Current Database Status

- **Database Engine / ORM / Migrations:** `NOT IMPLEMENTED`
- There are **no** `.sql`, `.prisma`, Drizzle, or migration files in this repository.
- No database server connection exists yet. All data is currently held in **client-side memory** (`demoWithdrawalsStore` in `src/lib/api.ts` and React state in `src/components/Dashboard.tsx`) and `sessionStorage` (`consentiq_bypass_user` in `src/lib/auth-context.tsx`).

> **Note from `SettingsAboutView.tsx`:** *"Withdrawal records and audit events should persist in a backend database rather than browser storage."*

---

## 2. Domain Data Models (from `src/lib/consent-types.ts`)

While no database tables exist yet, the frontend TypeScript interfaces define the exact data structures the future database schema will need to support:

### `PolicyAnalysisResult` (Session-only in `Dashboard.tsx`)
| Field | Type | Notes |
|---|---|---|
| `id` | `string` | e.g., `DEMO-POL-001` or `POL-YYYY-...` |
| `documentName` | `string?` | Uploaded filename or label |
| `analyzedAt` | `string` | ISO 8601 timestamp |
| `wordCount` | `number` | Word count of analyzed text |
| `summary` | `string` | Executive plain-language summary |
| `clauses` | `PolicyClause[]` | Clause-level breakdowns |
| `risks` | `PolicyRisk[]` | Screening observations (`High` / `Medium` / `Low` / `Informational`) |
| `missingInformation` | `MissingPolicyInfo[]` | Missing transparency disclosures |
| `dataMode` | `"live" \| "demo"` | Origin indicator |
| `disclaimer` | `string` | Screening disclaimer text |

### `WithdrawalRequest` (In-memory `demoWithdrawalsStore`)
| Field | Type | Notes |
|---|---|---|
| `id` | `string` | Primary identifier (`WD-YYYY-...`) |
| `referenceId` | `string` | Synthetic/external reference ID (`DEMO-REF-...`) |
| `requestType` | `"Consent Withdrawal" \| "Data Deletion"` | Request category |
| `description` | `string?` | Optional request description |
| `status` | `"Submitted" \| "Under Review" \| "Processing" \| "Completed"` | Current lifecycle status |
| `submittedAt` | `string` | ISO 8601 creation timestamp |
| `updatedAt` | `string` | ISO 8601 last update timestamp |
| `auditHistory` | `AuditEvent[]` | Append-only chronological status history |
| `isDemo` | `boolean?` | Marks illustrative demo records |

### `AuditEvent` (Nested inside `WithdrawalRequest`)
| Field | Type | Notes |
|---|---|---|
| `id` | `string` | Event identifier (`EVT-...`) |
| `previousStatus` | `WithdrawalStatus \| null` | `null` on initial submission |
| `newStatus` | `WithdrawalStatus` | Target status |
| `timestamp` | `string` | ISO 8601 event timestamp |
| `note` | `string?` | Optional reviewer note |

### `AuthUser` (`src/lib/auth-context.tsx`)
| Field | Type |
|---|---|
| `id` | `string` |
| `email` | `string` |
| `name` | `string?` |

---

## 3. Relationships, Constraints, Indexes & Security Policies

- **Tables / Foreign Keys / Indexes / RLS:** `NOT IMPLEMENTED` (no database exists in the repository).
- **Planned Invariants (from code comments):**
  - `auditHistory` is intended to be **append-only** (immutable audit trail on every `PATCH /api/withdrawals/:id`).
  - Real user credentials, withdrawal records, and audit logs must be persisted server-side once a database is provisioned.
