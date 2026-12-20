import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, vi } from "vitest";

vi.mock("@/lib/toast-context", () => ({
  useToast: () => ({ toast: vi.fn() }),
}));

vi.mock("@/lib/api", () => ({
  analyzePolicy: vi.fn(),
}));

import { PolicyAnalysisView } from "@/components/dashboard/PolicyAnalysisView";
import type { PolicyAnalysisResult } from "@/lib/consent-types";

const sampleResult: PolicyAnalysisResult = {
  id: "POL-2026-9999",
  documentName: "Acme Privacy Notice",
  analyzedAt: "2026-12-20T05:00:00.000Z",
  wordCount: 120,
  summary: "Executive screening summary.",
  clauses: [
    {
      id: "c1",
      originalClause: "We collect usage data.",
      simplifiedExplanation: "Collects usage telemetry.",
      dataCategory: "Usage",
      processingPurpose: "Analytics",
      thirdPartySharing: "Not specified",
      retentionDeletion: "30 days",
    },
  ],
  risks: [
    {
      id: "r1",
      title: "Broad Sharing",
      severity: "High",
      explanation: "Third parties unnamed.",
      suggestedImprovement: "Name sub-processors.",
    },
  ],
  missingInformation: [
    {
      id: "m1",
      item: "DPO Contact",
      description: "No privacy email listed.",
      recommendedAction: "Add privacy contact.",
    },
  ],
  dataMode: "live",
  disclaimer: "Informational screening only.",
};

describe("PolicyAnalysisView — UI Polish & Dynamic Rendering", () => {
  it("hides risk cards and removes technical/demo copy before an analysis exists", () => {
    const html = renderToStaticMarkup(
      <PolicyAnalysisView
        latestResult={null}
        history={[]}
        onAnalysisComplete={vi.fn()}
      />
    );

    expect(html).toContain("Clear");
    expect(html).toContain("Upload PDF / TXT");
    expect(html).toContain("0 words");
    expect(html).not.toContain("POST /api/analyze");
    expect(html).not.toContain("Local Session");
    expect(html).not.toContain("Local Screening");
    expect(html).not.toContain("Informational");
  });

  it("renders dynamic result tabs, Screening Complete, and Re-analyze action when result exists", () => {
    const html = renderToStaticMarkup(
      <PolicyAnalysisView
        latestResult={sampleResult}
        history={[sampleResult]}
        onAnalysisComplete={vi.fn()}
      />
    );

    expect(html).toContain("Summary");
    expect(html).toContain("Clauses (1)");
    expect(html).toContain("Risks (1)");
    expect(html).toContain("Missing Info (1)");
    expect(html).toContain("Screening Complete");
    expect(html).toContain("Re-analyze / New Policy");
    expect(html).toContain("High");
  });

  it("renders Create Withdrawal Request action on High-severity risks when focusTab is risks", () => {
    const html = renderToStaticMarkup(
      <PolicyAnalysisView
        latestResult={sampleResult}
        history={[sampleResult]}
        focusTab="risks"
        onAnalysisComplete={vi.fn()}
        onCreateWithdrawalFromRisk={vi.fn()}
      />
    );

    expect(html).toContain("Broad Sharing");
    expect(html).toContain("Create Withdrawal Request");
  });
});
