import {
  formatWithdrawalDisplayId,
  type PolicyAnalysisResult,
  type PolicyRisk,
  type WithdrawalPrefill,
  type WithdrawalRequest,
  type WithdrawalRequestType,
} from "@/lib/consent-types";

export const DEFAULT_RESPONSE_PERIOD_DAYS = 30;
export const MIN_RESPONSE_PERIOD_DAYS = 1;
export const MAX_RESPONSE_PERIOD_DAYS = 365;
export const RESPONSE_PERIOD_PRESETS = [15, 30, 45, 60, 90] as const;

const RESPONSE_PERIOD_STORAGE_KEY = "consentiq_response_period_days";
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const RESPONSE_PERIOD_LIMITATION_NOTE =
  "The response period is an organizational tracking setting, not an automatic statement of a legally applicable deadline. Actual deadlines vary by jurisdiction and request type.";

export function clampResponsePeriodDays(days: number): number {
  if (!Number.isFinite(days)) return DEFAULT_RESPONSE_PERIOD_DAYS;
  const rounded = Math.round(days);
  return Math.min(
    MAX_RESPONSE_PERIOD_DAYS,
    Math.max(MIN_RESPONSE_PERIOD_DAYS, rounded)
  );
}

export function getStoredResponsePeriodDays(): number {
  try {
    const raw = localStorage.getItem(RESPONSE_PERIOD_STORAGE_KEY);
    if (!raw) return DEFAULT_RESPONSE_PERIOD_DAYS;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed < MIN_RESPONSE_PERIOD_DAYS) {
      return DEFAULT_RESPONSE_PERIOD_DAYS;
    }
    return clampResponsePeriodDays(parsed);
  } catch {
    return DEFAULT_RESPONSE_PERIOD_DAYS;
  }
}

export function setStoredResponsePeriodDays(days: number): number {
  const clamped = clampResponsePeriodDays(days);
  try {
    localStorage.setItem(RESPONSE_PERIOD_STORAGE_KEY, String(clamped));
  } catch {
    // ignore storage errors
  }
  return clamped;
}

export function calculateExpectedDueDate(
  submittedAt: string,
  responsePeriodDays: number
): Date | null {
  const submitted = new Date(submittedAt);
  if (Number.isNaN(submitted.getTime())) return null;
  const clampedDays = clampResponsePeriodDays(responsePeriodDays);
  const due = new Date(submitted.getTime());
  due.setDate(due.getDate() + clampedDays);
  return due;
}

export type DeadlineCountdownState =
  | "completed"
  | "upcoming"
  | "due_today"
  | "overdue"
  | "unknown";

export interface DeadlineCountdownInfo {
  state: DeadlineCountdownState;
  label: string;
  dueDate: Date | null;
  daysRemaining: number | null;
  isOverdue: boolean;
}

function toLocalMidnight(date: Date): number {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  ).getTime();
}

export function getDeadlineCountdown(
  request: Pick<WithdrawalRequest, "submittedAt" | "status">,
  responsePeriodDays: number,
  now: Date = new Date()
): DeadlineCountdownInfo {
  const dueDate = calculateExpectedDueDate(
    request.submittedAt,
    responsePeriodDays
  );

  if (request.status === "Completed") {
    return {
      state: "completed",
      label: "Completed",
      dueDate,
      daysRemaining: null,
      isOverdue: false,
    };
  }

  if (!dueDate) {
    return {
      state: "unknown",
      label: "No due date",
      dueDate: null,
      daysRemaining: null,
      isOverdue: false,
    };
  }

  const diffDays = Math.round(
    (toLocalMidnight(dueDate) - toLocalMidnight(now)) / MS_PER_DAY
  );

  if (diffDays === 0) {
    return {
      state: "due_today",
      label: "Due today",
      dueDate,
      daysRemaining: 0,
      isOverdue: false,
    };
  }

  if (diffDays > 0) {
    return {
      state: "upcoming",
      label: diffDays === 1 ? "Due in 1 day" : `Due in ${diffDays} days`,
      dueDate,
      daysRemaining: diffDays,
      isOverdue: false,
    };
  }

  const overdueDays = Math.abs(diffDays);
  return {
    state: "overdue",
    label:
      overdueDays === 1 ? "Overdue by 1 day" : `Overdue by ${overdueDays} days`,
    dueDate,
    daysRemaining: diffDays,
    isOverdue: true,
  };
}

export interface GenerateWithdrawalLetterInput {
  request: WithdrawalRequest;
  companyName?: string;
  userName?: string;
  userEmail?: string;
  currentDate?: Date;
}

export interface GeneratedWithdrawalLetter {
  subject: string;
  body: string;
}

export function isValidRecipientEmail(email: string): boolean {
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

const PRIORITY_EMAIL_PATTERN = /(privacy|dpo|legal)/i;
const EMAIL_EXTRACT_PATTERN = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

/**
 * Extracts email addresses from analyzed policy text and structured findings,
 * prioritizing addresses containing `privacy`, `dpo`, or `legal`.
 */
export function extractPrioritizedContactEmail(
  texts: Array<string | undefined | null>
): string | null {
  const candidates: string[] = [];
  const seen = new Set<string>();

  for (const chunk of texts) {
    if (!chunk) continue;
    const matches = chunk.match(EMAIL_EXTRACT_PATTERN);
    if (!matches) continue;
    for (const raw of matches) {
      const cleaned = raw.replace(/[.,;:!?)]+$/, "");
      const key = cleaned.toLowerCase();
      if (!seen.has(key) && isValidRecipientEmail(cleaned)) {
        seen.add(key);
        candidates.push(cleaned);
      }
    }
  }

  if (candidates.length === 0) return null;
  const prioritized = candidates.find((email) =>
    PRIORITY_EMAIL_PATTERN.test(email)
  );
  return prioritized ?? candidates[0];
}

export function collectAnalysisTextSources(
  result: PolicyAnalysisResult | null,
  rawPolicyText?: string
): string[] {
  const texts: Array<string | undefined> = [rawPolicyText];
  if (!result) return texts.filter((t): t is string => Boolean(t));

  texts.push(result.summary);
  for (const clause of result.clauses) {
    texts.push(
      clause.originalClause,
      clause.simplifiedExplanation,
      clause.retentionDeletion
    );
  }
  for (const risk of result.risks) {
    texts.push(risk.title, risk.explanation, risk.sourceClause);
  }
  for (const missing of result.missingInformation) {
    texts.push(missing.item, missing.description, missing.recommendedAction);
  }

  return texts.filter((t): t is string => Boolean(t));
}

export function inferRequestTypeFromRisk(
  risk: Pick<PolicyRisk, "title" | "explanation" | "sourceClause">
): WithdrawalRequestType {
  const combined = `${risk.title} ${risk.explanation} ${risk.sourceClause || ""}`;
  if (/\b(delet(e|ion)|eras(e|ure)|retention|purge|remove)\b/i.test(combined)) {
    return "Data Deletion";
  }
  return "Consent Withdrawal";
}

export function buildRiskWithdrawalPrefill(
  risk: PolicyRisk,
  contactEmail: string | null,
  documentName?: string
): WithdrawalPrefill {
  const prefix = documentName?.trim() ? `[${documentName.trim()}] ` : "";
  return {
    requestType: inferRequestTypeFromRisk(risk),
    description: `${prefix}${risk.title}: ${risk.explanation}`,
    recipientEmail: contactEmail || undefined,
    sourceRiskTitle: risk.title,
  };
}

export function generateWithdrawalLetter({
  request,
  companyName,
  userName,
  userEmail,
  currentDate = new Date(),
}: GenerateWithdrawalLetterInput): GeneratedWithdrawalLetter {
  const cleanCompany = companyName?.trim() || "[Company Name]";
  const cleanUser = userName?.trim() || userEmail?.trim() || "[Your Name]";
  const formattedDate = currentDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const displayId = formatWithdrawalDisplayId(request);
  const descriptionLine = request.description?.trim()
    ? `Request Details: ${request.description.trim()}`
    : "Request Details: No additional scope notes provided.";

  if (request.requestType === "Data Deletion") {
    const subject = `Formal Data Deletion Request — Reference ${request.referenceId} (${displayId})`;
    const body = [
      `Date: ${formattedDate}`,
      `To: Privacy Team, ${cleanCompany}`,
      `Subject: ${subject}`,
      "",
      `Dear ${cleanCompany} Privacy Team,`,
      "",
      `I am writing to formally request the deletion of my personal data held by ${cleanCompany}.`,
      "",
      `Request Type: Data Deletion`,
      `Reference ID: ${request.referenceId}`,
      `Tracking ID: ${displayId}`,
      descriptionLine,
      "",
      `Please confirm receipt of this request and notify me once my personal data has been deleted or let me know if you require any additional information to verify my identity.`,
      "",
      "Sincerely,",
      cleanUser,
      ...(userEmail?.trim() && userEmail.trim() !== cleanUser
        ? [userEmail.trim()]
        : []),
    ].join("\n");

    return { subject, body };
  }

  const subject = `Formal Consent Withdrawal Request — Reference ${request.referenceId} (${displayId})`;
  const body = [
    `Date: ${formattedDate}`,
    `To: Privacy Team, ${cleanCompany}`,
    `Subject: ${subject}`,
    "",
    `Dear ${cleanCompany} Privacy Team,`,
    "",
    `I am writing to formally withdraw my consent for the processing of my personal data by ${cleanCompany}.`,
    "",
    `Request Type: Consent Withdrawal`,
    `Reference ID: ${request.referenceId}`,
    `Tracking ID: ${displayId}`,
    descriptionLine,
    "",
    `Please stop processing my personal data for the withdrawn purposes and confirm receipt of this consent withdrawal request.`,
    "",
    "Sincerely,",
    cleanUser,
    ...(userEmail?.trim() && userEmail.trim() !== cleanUser
      ? [userEmail.trim()]
      : []),
  ].join("\n");

  return { subject, body };
}

export const gmailComposeLink = (to: string, subject: string, body: string) =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export function buildMailtoHref(params: {
  recipientEmail: string;
  subject: string;
  body: string;
}): string {
  const recipient = params.recipientEmail.trim();
  const query = `subject=${encodeURIComponent(params.subject)}&body=${encodeURIComponent(params.body)}`;
  return `mailto:${encodeURIComponent(recipient)}?${query}`;
}
