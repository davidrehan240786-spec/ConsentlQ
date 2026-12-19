import type {
  PolicyAnalysisResult,
  WithdrawalRequest,
} from "./consent-types";

export const SAMPLE_PRIVACY_POLICY = `1. Information We Collect
We collect account registration details (name, business email address, and company name), device identifiers, browser type, IP address, and usage telemetry whenever you interact with our platform.

2. How We Use Information
We use collected data to operate and maintain our services, personalize user experience, detect fraud, send administrative notifications, and improve product performance through analytics. We may also send promotional offers unless you opt out.

3. Sharing with Third Parties
We may share information with service providers, analytics vendors, advertising partners, and corporate affiliates. We may also disclose data where required by law or during a merger, acquisition, or sale of assets.

4. Data Retention
We retain personal information for as long as necessary to fulfill business purposes, comply with legal obligations, resolve disputes, and enforce our agreements.

5. Your Choices
You may update your account email or request deletion of certain data by contacting our support team. Some marketing communications include an unsubscribe link.`;

export const AI_SCREENING_DISCLAIMER =
  "These are AI-generated screening observations intended to assist internal review—not legal advice or formal compliance determinations.";

export const DEMO_ANALYSIS_RESULT: PolicyAnalysisResult = {
  id: "DEMO-POL-001",
  documentName: "Illustrative Sample Privacy Policy",
  analyzedAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
  wordCount: 152,
  dataMode: "demo",
  disclaimer: AI_SCREENING_DISCLAIMER,
  summary:
    "This illustrative screening outlines a standard commercial privacy notice covering account data, device telemetry, analytics, and third-party sharing. Several disclosures—particularly specific retention periods, advertising partner identities, and withdrawal response timelines—are broad or unspecified and merit closer review.",
  clauses: [
    {
      id: "cl-1",
      originalClause:
        "We collect account registration details (name, business email address, and company name), device identifiers, browser type, IP address, and usage telemetry whenever you interact with our platform.",
      simplifiedExplanation:
        "The service gathers both contact details you provide during sign-up and automatic technical information about your device and activity.",
      dataCategory: "Account Identifiers, Device & Usage Telemetry",
      processingPurpose: "Account setup, service delivery, and telemetry collection",
      thirdPartySharing: "Not specified in supplied policy",
      retentionDeletion: "Not specified in supplied policy",
    },
    {
      id: "cl-2",
      originalClause:
        "We use collected data to operate and maintain our services, personalize user experience, detect fraud, send administrative notifications, and improve product performance through analytics. We may also send promotional offers unless you opt out.",
      simplifiedExplanation:
        "Your data supports core operations, security, analytics, and marketing emails. Marketing uses an opt-out model rather than explicit opt-in.",
      dataCategory: "Account, Behavioral & Contact Data",
      processingPurpose: "Operations, personalization, security, analytics, and marketing",
      thirdPartySharing: "Not specified in supplied policy",
      retentionDeletion: "Not specified in supplied policy",
    },
    {
      id: "cl-3",
      originalClause:
        "We may share information with service providers, analytics vendors, advertising partners, and corporate affiliates. We may also disclose data where required by law or during a merger, acquisition, or sale of assets.",
      simplifiedExplanation:
        "Data can be shared with multiple external categories—including advertisers and affiliates—and transferred if the company is acquired.",
      dataCategory: "General Personal & Usage Information",
      processingPurpose: "Vendor operations, analytics, advertising, and legal compliance",
      thirdPartySharing: "Service providers, analytics vendors, advertising partners, affiliates, and M&A transferees",
      retentionDeletion: "Not specified in supplied policy",
    },
    {
      id: "cl-4",
      originalClause:
        "We retain personal information for as long as necessary to fulfill business purposes, comply with legal obligations, resolve disputes, and enforce our agreements.",
      simplifiedExplanation:
        "No fixed expiration timeframe is given; the company determines how long to keep your data based on broad operational and legal criteria.",
      dataCategory: "Personal Information (All Categories)",
      processingPurpose: "Ongoing business, legal, dispute, and enforcement needs",
      thirdPartySharing: "Not specified in supplied policy",
      retentionDeletion: "Broad / unspecified duration ('as long as necessary')",
    },
    {
      id: "cl-5",
      originalClause:
        "You may update your account email or request deletion of certain data by contacting our support team. Some marketing communications include an unsubscribe link.",
      simplifiedExplanation:
        "You can ask support to remove some data or unsubscribe from certain emails, though no guaranteed response timeframe or full erasure process is described.",
      dataCategory: "Account & Communication Preferences",
      processingPurpose: "User preference management and deletion handling",
      thirdPartySharing: "Not specified in supplied policy",
      retentionDeletion: "Partial deletion upon manual support request (timeline not specified)",
    },
  ],
  risks: [
    {
      id: "rk-1",
      title: "Unbounded Data Retention Period",
      severity: "High",
      explanation:
        "Keeping data 'for as long as necessary' without concrete time limits or category-level schedules makes it difficult for individuals to verify when records are actually removed.",
      sourceClause:
        "We retain personal information for as long as necessary to fulfill business purposes, comply with legal obligations, resolve disputes, and enforce our agreements.",
      suggestedImprovement:
        "Define specific retention durations by data category (e.g., active account lifetime plus X days, analytics logs retained for Y months) and explain deletion triggers.",
    },
    {
      id: "rk-2",
      title: "Broad Advertising & Third-Party Sharing",
      severity: "High",
      explanation:
        "References to 'advertising partners' and 'corporate affiliates' lack clarity on which categories of data are shared, whether data is sold, and how users can prevent sharing.",
      sourceClause:
        "We may share information with service providers, analytics vendors, advertising partners, and corporate affiliates.",
      suggestedImprovement:
        "List named vendors or defined sub-processor categories, state exact data elements shared with each, and offer an explicit opt-in or granular sharing control.",
    },
    {
      id: "rk-3",
      title: "Opt-Out Marketing Default",
      severity: "Medium",
      explanation:
        "Promotional communications appear to be sent by default unless the user actively opts out, which may not align with explicit consent expectations in stricter jurisdictions.",
      sourceClause:
        "We may also send promotional offers unless you opt out.",
      suggestedImprovement:
        "Switch promotional outreach to affirmative opt-in consent and provide a self-service preference center accessible from account settings.",
    },
    {
      id: "rk-4",
      title: "Partial Deletion Scope & Missing SLA",
      severity: "Medium",
      explanation:
        "Stating users may delete 'certain data' via manual support lacks transparency around what data is excluded and how quickly requests are fulfilled.",
      sourceClause:
        "You may update your account email or request deletion of certain data by contacting our support team.",
      suggestedImprovement:
        "Specify complete deletion scope, lawful exceptions (e.g., statutory tax records), a dedicated withdrawal channel, and a target completion window.",
    },
    {
      id: "rk-5",
      title: "Legal Basis Not Explicitly Mapped",
      severity: "Low",
      explanation:
        "The policy mentions operational and marketing uses without stating which lawful basis applies to each processing activity.",
      suggestedImprovement:
        "Map each processing purpose to its corresponding basis (e.g., contract fulfillment, consent, legitimate interest, or legal obligation).",
    },
    {
      id: "rk-6",
      title: "Policy Effective Date & Revision Notice",
      severity: "Informational",
      explanation:
        "The excerpt does not include a last-updated date, version number, or explanation of how users are notified about material changes.",
      suggestedImprovement:
        "Include a clear effective date, version history reference, and change-notification mechanism.",
    },
  ],
  missingInformation: [
    {
      id: "mi-1",
      item: "Specific Retention Schedules",
      description: "No concrete deletion timelines are stated for account, telemetry, or backup data.",
      recommendedAction: "Publish a table mapping each data category to its retention duration.",
    },
    {
      id: "mi-2",
      item: "Named Third-Party Recipients",
      description: "Service providers, analytics vendors, and advertising partners are not identified.",
      recommendedAction: "Provide a sub-processor list or link to an updated vendor disclosure page.",
    },
    {
      id: "mi-3",
      item: "Consent Withdrawal & Deletion SLA",
      description: "No turnaround timeframe or confirmation workflow is stated for user requests.",
      recommendedAction: "State verification steps and expected completion timelines.",
    },
    {
      id: "mi-4",
      item: "Cross-Border Data Transfers",
      description: "Storage regions and international transfer safeguards are not specified.",
      recommendedAction: "Document hosting regions and applicable transfer mechanisms.",
    },
    {
      id: "mi-5",
      item: "Data Protection Contact Details",
      description: "No privacy officer email, escalation contact, or grievance channel is provided.",
      recommendedAction: "Add a dedicated privacy contact address for consent inquiries.",
    },
  ],
};

export const INITIAL_DEMO_WITHDRAWALS: WithdrawalRequest[] = [
  {
    id: "WD-2026-1001",
    referenceId: "DEMO-REF-4821",
    requestType: "Consent Withdrawal",
    description: "Illustrative request to withdraw marketing and promotional email consent.",
    status: "Completed",
    submittedAt: "2026-12-10T09:15:00.000Z",
    updatedAt: "2026-12-12T16:40:00.000Z",
    isDemo: true,
    auditHistory: [
      {
        id: "EVT-1001-1",
        previousStatus: null,
        newStatus: "Submitted",
        timestamp: "2026-12-10T09:15:00.000Z",
        note: "Demo request logged via ConsentIQ Withdrawal Tracker.",
      },
      {
        id: "EVT-1001-2",
        previousStatus: "Submitted",
        newStatus: "Under Review",
        timestamp: "2026-12-10T14:20:00.000Z",
        note: "Verified synthetic reference scope against marketing preference table.",
      },
      {
        id: "EVT-1001-3",
        previousStatus: "Under Review",
        newStatus: "Processing",
        timestamp: "2026-12-11T11:05:00.000Z",
        note: "Queued suppression update across campaign distribution lists.",
      },
      {
        id: "EVT-1001-4",
        previousStatus: "Processing",
        newStatus: "Completed",
        timestamp: "2026-12-12T16:40:00.000Z",
        note: "Marketing consent flag disabled and archived in illustrative audit log.",
      },
    ],
  },
  {
    id: "WD-2026-1002",
    referenceId: "DEMO-REF-4907",
    requestType: "Data Deletion",
    description: "Illustrative deletion request covering archived account profile data.",
    status: "Processing",
    submittedAt: "2026-12-15T10:30:00.000Z",
    updatedAt: "2026-12-17T08:50:00.000Z",
    isDemo: true,
    auditHistory: [
      {
        id: "EVT-1002-1",
        previousStatus: null,
        newStatus: "Submitted",
        timestamp: "2026-12-15T10:30:00.000Z",
        note: "Demo deletion request received.",
      },
      {
        id: "EVT-1002-2",
        previousStatus: "Submitted",
        newStatus: "Under Review",
        timestamp: "2026-12-16T09:10:00.000Z",
        note: "Checked linked billing and retention exceptions.",
      },
      {
        id: "EVT-1002-3",
        previousStatus: "Under Review",
        newStatus: "Processing",
        timestamp: "2026-12-17T08:50:00.000Z",
        note: "Awaiting confirmation from simulated storage cleanup job.",
      },
    ],
  },
  {
    id: "WD-2026-1003",
    referenceId: "DEMO-REF-5014",
    requestType: "Consent Withdrawal",
    description: "Illustrative request to opt out of third-party analytics tracking.",
    status: "Under Review",
    submittedAt: "2026-12-18T13:12:00.000Z",
    updatedAt: "2026-12-18T17:45:00.000Z",
    isDemo: true,
    auditHistory: [
      {
        id: "EVT-1003-1",
        previousStatus: null,
        newStatus: "Submitted",
        timestamp: "2026-12-18T13:12:00.000Z",
        note: "Demo analytics opt-out submitted.",
      },
      {
        id: "EVT-1003-2",
        previousStatus: "Submitted",
        newStatus: "Under Review",
        timestamp: "2026-12-18T17:45:00.000Z",
        note: "Assigned to privacy reviewer for vendor telemetry verification.",
      },
    ],
  },
  {
    id: "WD-2026-1004",
    referenceId: "DEMO-REF-5088",
    requestType: "Data Deletion",
    description: "Illustrative request for deletion of demo webinar registration details.",
    status: "Submitted",
    submittedAt: "2026-12-19T08:05:00.000Z",
    updatedAt: "2026-12-19T08:05:00.000Z",
    isDemo: true,
    auditHistory: [
      {
        id: "EVT-1004-1",
        previousStatus: null,
        newStatus: "Submitted",
        timestamp: "2026-12-19T08:05:00.000Z",
        note: "Initial illustrative request recorded.",
      },
    ],
  },
];

export const CONSENT_ACTIVITY_SERIES = [
  { label: "Wk 1", submitted: 1, completed: 0 },
  { label: "Wk 2", submitted: 2, completed: 1 },
  { label: "Wk 3", submitted: 1, completed: 0 },
  { label: "Wk 4", submitted: 3, completed: 2 },
  { label: "Wk 5", submitted: 2, completed: 1 },
  { label: "Wk 6", submitted: 4, completed: 3 },
];

/**
 * Generates a clearly labelled illustrative demo analysis response derived
 * strictly from simple text heuristics—never presented as real AI output.
 */
export function buildDemoPolicyAnalysis(
  policyText: string,
  documentName?: string
): PolicyAnalysisResult {
  const cleaned = policyText.trim();
  const wordCount = cleaned ? cleaned.split(/\s+/).filter(Boolean).length : 0;

  if (!cleaned) {
    return {
      ...DEMO_ANALYSIS_RESULT,
      id: `DEMO-POL-${Date.now().toString().slice(-4)}`,
      documentName: documentName || "Uploaded Policy Document (Demo Preview)",
      analyzedAt: new Date().toISOString(),
      dataMode: "demo",
      summary:
        "Backend API (/api/analyze) is not connected in this frontend preview, so PDF text extraction cannot run here. Showing a clearly labelled illustrative analysis structure below.",
    };
  }

  const lower = cleaned.toLowerCase();
  const paragraphs = cleaned
    .split(/\n{2,}|\r?\n(?=\d+\.\s)/)
    .map((p) => p.trim())
    .filter((p) => p.length > 25)
    .slice(0, 5);

  const clauses = paragraphs.map((p, idx) => {
    const pLower = p.toLowerCase();
    const mentionsThirdParty =
      pLower.includes("third party") ||
      pLower.includes("third-party") ||
      pLower.includes("partner") ||
      pLower.includes("vendor") ||
      pLower.includes("affiliate");
    const mentionsRetention =
      pLower.includes("retain") ||
      pLower.includes("retention") ||
      pLower.includes("delete") ||
      pLower.includes("erasure") ||
      pLower.includes("store");

    return {
      id: `demo-cl-${idx + 1}`,
      originalClause: p.length > 360 ? `${p.slice(0, 360)}...` : p,
      simplifiedExplanation:
        "Illustrative preview: connect the backend OpenAI service via POST /api/analyze to generate a genuine plain-language clause translation.",
      dataCategory:
        pLower.includes("email") || pLower.includes("name") || pLower.includes("account")
          ? "Account & Contact Information (detected keyword)"
          : pLower.includes("ip") || pLower.includes("cookie") || pLower.includes("device")
          ? "Device, Cookie & Usage Telemetry (detected keyword)"
          : "Not specified in supplied policy",
      processingPurpose:
        pLower.includes("analytics") || pLower.includes("improve")
          ? "Analytics & Service Improvement (detected keyword)"
          : pLower.includes("marketing") || pLower.includes("promotional")
          ? "Marketing & Communications (detected keyword)"
          : pLower.includes("fraud") || pLower.includes("security")
          ? "Security & Fraud Prevention (detected keyword)"
          : "Not specified in supplied policy",
      thirdPartySharing: mentionsThirdParty
        ? "Mentions external/third-party sharing (full AI extraction pending backend)"
        : "Not specified in supplied policy",
      retentionDeletion: mentionsRetention
        ? "Mentions retention or deletion terms (full AI extraction pending backend)"
        : "Not specified in supplied policy",
    };
  });

  const risks = DEMO_ANALYSIS_RESULT.risks.filter((r) => {
    if (r.id === "rk-2") {
      return lower.includes("third") || lower.includes("partner") || lower.includes("vendor");
    }
    if (r.id === "rk-3") {
      return lower.includes("marketing") || lower.includes("promotional") || lower.includes("opt out");
    }
    return true;
  });

  const missingInformation = [...DEMO_ANALYSIS_RESULT.missingInformation];
  if (lower.includes("dpo") || lower.includes("privacy@") || lower.includes("data protection officer")) {
    const idx = missingInformation.findIndex((m) => m.id === "mi-5");
    if (idx !== -1) missingInformation.splice(idx, 1);
  }
  if (lower.includes("gdpr") || lower.includes("transfer") || lower.includes("international")) {
    const idx = missingInformation.findIndex((m) => m.id === "mi-4");
    if (idx !== -1) missingInformation.splice(idx, 1);
  }

  return {
    id: `DEMO-POL-${Date.now().toString().slice(-4)}`,
    documentName: documentName || "Pasted Policy Text (Demo Preview)",
    analyzedAt: new Date().toISOString(),
    wordCount,
    dataMode: "demo",
    disclaimer: AI_SCREENING_DISCLAIMER,
    summary: `Demo Preview Mode: backend endpoint POST /api/analyze is unavailable, so this is NOT a live AI analysis. ConsentIQ parsed ${wordCount} words into ${clauses.length || 1} illustrative clause preview(s) to demonstrate the structured response format.`,
    clauses: clauses.length > 0 ? clauses : DEMO_ANALYSIS_RESULT.clauses.slice(0, 2),
    risks,
    missingInformation,
  };
}
