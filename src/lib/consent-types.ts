export type RiskSeverity = "High" | "Medium" | "Low" | "Informational";

export type WithdrawalRequestType = "Consent Withdrawal" | "Data Deletion";

export type WithdrawalStatus =
  | "Submitted"
  | "Under Review"
  | "Processing"
  | "Completed";

export const WITHDRAWAL_STATUSES: WithdrawalStatus[] = [
  "Submitted",
  "Under Review",
  "Processing",
  "Completed",
];

export interface HealthResponse {
  status: "ok" | "unavailable";
  service: string;
  version?: string;
  aiConfigured?: boolean;
  databaseConnected?: boolean;
  timestamp: string;
  mode: "live" | "demo";
}

export interface PolicyClause {
  id: string;
  originalClause: string;
  simplifiedExplanation: string;
  dataCategory: string;
  processingPurpose: string;
  thirdPartySharing: string;
  retentionDeletion: string;
}

export interface PolicyRisk {
  id: string;
  title: string;
  severity: RiskSeverity;
  explanation: string;
  sourceClause?: string;
  suggestedImprovement: string;
}

export interface MissingPolicyInfo {
  id: string;
  item: string;
  description: string;
  recommendedAction: string;
}

export interface PolicyAnalysisResult {
  id: string;
  documentName?: string;
  analyzedAt: string;
  wordCount: number;
  summary: string;
  clauses: PolicyClause[];
  risks: PolicyRisk[];
  missingInformation: MissingPolicyInfo[];
  dataMode: "live" | "demo";
  disclaimer: string;
}

export interface AuditEvent {
  id: string;
  previousStatus: WithdrawalStatus | null;
  newStatus: WithdrawalStatus;
  timestamp: string;
  note?: string;
}

export interface WithdrawalRequest {
  id: string;
  referenceId: string;
  requestType: WithdrawalRequestType;
  description?: string;
  status: WithdrawalStatus;
  submittedAt: string;
  updatedAt: string;
  auditHistory: AuditEvent[];
  isDemo?: boolean;
}

export interface CreateWithdrawalPayload {
  referenceId: string;
  requestType: WithdrawalRequestType;
  description?: string;
}

export interface WithdrawalPrefill {
  requestType: WithdrawalRequestType;
  description: string;
  recipientEmail?: string;
  sourceRiskTitle?: string;
}

export interface UpdateWithdrawalPayload {
  status: WithdrawalStatus;
  note?: string;
}

export interface DashboardActivityItem {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  category: "analysis" | "withdrawal" | "audit";
  isDemo?: boolean;
}

/**
 * Returns the canonical persisted Withdrawal Request ID (e.g., `WD-2026-0061ROXO`)
 * so Dashboard and Withdrawal Tracker display identical identifiers.
 */
export function formatWithdrawalDisplayId(
  record: Pick<WithdrawalRequest, "id">
): string {
  return record.id.trim();
}
