import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, vi } from "vitest";

vi.mock("@/lib/auth-context", () => ({
  useAuth: () => ({
    user: { id: "u-1", email: "alex@example.com", name: "Alex Rivera" },
    isAuthenticated: true,
    isInitializing: false,
  }),
}));

vi.mock("@/lib/toast-context", () => ({
  useToast: () => ({ toast: vi.fn() }),
}));

vi.mock("@/lib/api", () => ({
  createWithdrawal: vi.fn(),
  getWithdrawalById: vi.fn(),
  updateWithdrawalStatus: vi.fn(),
}));

import { WithdrawalTrackerView } from "@/components/dashboard/WithdrawalTrackerView";
import { formatWithdrawalDisplayId, type WithdrawalRequest } from "@/lib/consent-types";

describe("WithdrawalTrackerView — UI Polish & Empty State", () => {
  it("renders synthetic label, CW-2026-5201 placeholder, Fill Demo Request, and empty state", () => {
    const html = renderToStaticMarkup(
      <WithdrawalTrackerView
        withdrawals={[]}
        dataMode="live"
        onWithdrawalsChange={vi.fn()}
      />
    );

    expect(html).toContain("Reference ID (Synthetic) *");
    expect(html).toContain("e.g., CW-2026-5201");
    expect(html).toContain("Fill Sample Request");
    expect(html).toContain("No withdrawal requests logged yet.");
    expect(html).toContain("Pending");
    expect(html).toContain("Completed");
    expect(html).not.toContain("Reference ID (Synthetic / Demo) *");
  });

  it("preserves canonical Request ID and Reference ID identically", () => {
    const record: WithdrawalRequest = {
      id: "WD-2026-0061ROXO",
      referenceId: "C97868",
      requestType: "Data Deletion",
      status: "Submitted",
      submittedAt: "2026-12-20T05:00:00.000Z",
      updatedAt: "2026-12-20T05:00:00.000Z",
      auditHistory: [],
    };

    expect(formatWithdrawalDisplayId(record)).toBe("WD-2026-0061ROXO");

    const html = renderToStaticMarkup(
      <WithdrawalTrackerView
        withdrawals={[record]}
        dataMode="live"
        onWithdrawalsChange={vi.fn()}
      />
    );

    expect(html).toContain("WD-2026-0061ROXO");
    expect(html).toContain("C97868");
  });

  it("renders Request Record tabs, expected response deadline, single response-period selector, and unbroken filter bar", () => {
    const record: WithdrawalRequest = {
      id: "WD-2026-0061ROXO",
      referenceId: "C97868",
      requestType: "Data Deletion",
      description: "Delete all account analytics and marketing profile data.",
      status: "Submitted",
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      auditHistory: [],
    };

    const html = renderToStaticMarkup(
      <WithdrawalTrackerView
        withdrawals={[record]}
        dataMode="live"
        initialSelectedId={record.id}
        onWithdrawalsChange={vi.fn()}
      />
    );

    expect(html).toContain("Details &amp; Status");
    expect(html).toContain("Request Letter");
    expect(html).toContain("Audit History (0)");
    expect(html).toContain("Expected Response Deadline");
    expect(html).toContain("Due in 30 days");
    expect(html).toContain("Delete all account analytics and marketing profile data.");
    expect(html).toContain("Update Status (Appends New Audit Event)");
    expect(html).toContain("Custom");
    expect(html).toContain("flex-nowrap");
    expect(html).not.toContain('aria-label="Custom response period days"');
  });

  it("never marks Completed requests as overdue", () => {
    const oldDate = new Date();
    oldDate.setDate(oldDate.getDate() - 120);

    const completedRecord: WithdrawalRequest = {
      id: "WD-2026-DONE01",
      referenceId: "CW-9999",
      requestType: "Consent Withdrawal",
      status: "Completed",
      submittedAt: oldDate.toISOString(),
      updatedAt: oldDate.toISOString(),
      auditHistory: [],
    };

    const html = renderToStaticMarkup(
      <WithdrawalTrackerView
        withdrawals={[completedRecord]}
        dataMode="live"
        onWithdrawalsChange={vi.fn()}
      />
    );

    expect(html).toContain("Completed");
    expect(html).not.toContain("Overdue by");
  });

  it("prefills request form and detected email from Risk-to-Action without auto-submitting", () => {
    const html = renderToStaticMarkup(
      <WithdrawalTrackerView
        withdrawals={[]}
        dataMode="live"
        prefill={{
          requestType: "Data Deletion",
          description: "[Acme] Indefinite Retention: Data is kept forever.",
          recipientEmail: "privacy@acme.com",
          sourceRiskTitle: "Indefinite Retention",
        }}
        onWithdrawalsChange={vi.fn()}
      />
    );

    expect(html).toContain("Prefilled from Risk Finding");
    expect(html).toContain("Indefinite Retention");
    expect(html).toContain("privacy@acme.com");
    expect(html).toContain("[Acme] Indefinite Retention: Data is kept forever.");
    expect(html).toContain("Submit Request");
  });
});
