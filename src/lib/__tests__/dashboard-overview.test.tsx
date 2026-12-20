import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, vi } from "vitest";
import { DashboardOverview } from "@/components/dashboard/DashboardOverview";
import type { PolicyAnalysisResult } from "@/lib/consent-types";

function makeAnalysis(
  id: string,
  documentName: string,
  analyzedAt: string,
  severity: "High" | "Medium" | "Low" | "Informational" | "None"
): PolicyAnalysisResult {
  return {
    id,
    documentName,
    analyzedAt,
    wordCount: 100,
    summary: "Summary",
    clauses: [],
    risks:
      severity === "None"
        ? []
        : [
            {
              id: `${id}-r1`,
              title: "Finding",
              severity,
              explanation: "Explanation",
              suggestedImprovement: "Fix",
            },
          ],
    missingInformation: [],
    dataMode: "live",
    disclaimer: "Disclaimer",
  };
}

describe("DashboardOverview — Recent Policy Screenings", () => {
  it("renders empty state when no policy analyses exist and omits the removed trend chart", () => {
    const html = renderToStaticMarkup(
      <DashboardOverview
        analyses={[]}
        withdrawals={[]}
        dataMode="live"
        onNavigate={vi.fn()}
        onFocusRisks={vi.fn()}
        onSelectWithdrawal={vi.fn()}
        onSelectAnalysis={vi.fn()}
      />
    );

    expect(html).toContain("Recent Policy Screenings");
    expect(html).toContain("No policy screenings saved yet.");
    expect(html).toContain("Analyze a Policy");
    expect(html).not.toContain("Consent Activity Overview");
  });

  it("renders the latest 5 policy screenings newest-first with findings and severity", () => {
    const analyses = [
      makeAnalysis("POL-1", "Oldest Policy", "2026-12-01T10:00:00.000Z", "Low"),
      makeAnalysis("POL-2", "Second Policy", "2026-12-05T10:00:00.000Z", "Medium"),
      makeAnalysis("POL-3", "Third Policy", "2026-12-10T10:00:00.000Z", "Informational"),
      makeAnalysis("POL-4", "Fourth Policy", "2026-12-15T10:00:00.000Z", "High"),
      makeAnalysis("POL-5", "Fifth Policy", "2026-12-18T10:00:00.000Z", "None"),
      makeAnalysis("POL-6", "Newest Policy", "2026-12-20T10:00:00.000Z", "High"),
    ];

    const html = renderToStaticMarkup(
      <DashboardOverview
        analyses={analyses}
        withdrawals={[]}
        dataMode="live"
        onNavigate={vi.fn()}
        onFocusRisks={vi.fn()}
        onSelectWithdrawal={vi.fn()}
        onSelectAnalysis={vi.fn()}
      />
    );

    expect(html).toContain("Recent Policy Screenings");
    expect(html).toContain("Newest Policy");
    expect(html).toContain("Fifth Policy");
    expect(html).toContain("Fourth Policy");
    expect(html).toContain("Third Policy");
    expect(html).toContain("Second Policy");
    expect(html).not.toContain("Oldest Policy");
    expect(html).toContain("High");
    expect(html).not.toContain("Consent Activity Overview");
  });
});
