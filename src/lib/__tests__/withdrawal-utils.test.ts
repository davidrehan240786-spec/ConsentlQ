import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  DEFAULT_RESPONSE_PERIOD_DAYS,
  buildMailtoHref,
  buildRiskWithdrawalPrefill,
  calculateExpectedDueDate,
  extractPrioritizedContactEmail,
  generateWithdrawalLetter,
  getDeadlineCountdown,
  getStoredResponsePeriodDays,
  gmailComposeLink,
  inferRequestTypeFromRisk,
  isValidRecipientEmail,
  setStoredResponsePeriodDays,
} from "@/lib/withdrawal-utils";
import type { WithdrawalRequest } from "@/lib/consent-types";

const baseRequest: WithdrawalRequest = {
  id: "WD-2026-0061ROXO",
  referenceId: "C97868",
  requestType: "Consent Withdrawal",
  description: "Withdraw consent for behavioral advertising.",
  status: "Submitted",
  submittedAt: "2026-12-01T10:00:00.000Z",
  updatedAt: "2026-12-01T10:00:00.000Z",
  auditHistory: [],
};

describe("withdrawal-utils — Deadline Countdown", () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
      removeItem: (key: string) => {
        store.delete(key);
      },
      clear: () => {
        store.clear();
      },
    });
  });

  it("persists and clamps configurable response period days", () => {
    expect(getStoredResponsePeriodDays()).toBe(DEFAULT_RESPONSE_PERIOD_DAYS);
    expect(setStoredResponsePeriodDays(45)).toBe(45);
    expect(getStoredResponsePeriodDays()).toBe(45);
    expect(setStoredResponsePeriodDays(0)).toBe(1);
    expect(setStoredResponsePeriodDays(999)).toBe(365);
  });

  it("calculates expected due date and upcoming/today/overdue countdown states", () => {
    const due = calculateExpectedDueDate(baseRequest.submittedAt, 30);
    expect(due).not.toBeNull();

    const fiveDaysBefore = new Date(due!.getTime());
    fiveDaysBefore.setDate(fiveDaysBefore.getDate() - 5);
    const dueIn5 = getDeadlineCountdown(baseRequest, 30, fiveDaysBefore);
    expect(dueIn5.state).toBe("upcoming");
    expect(dueIn5.label).toBe("Due in 5 days");
    expect(dueIn5.isOverdue).toBe(false);

    const sameDay = new Date(due!.getTime());
    const dueToday = getDeadlineCountdown(baseRequest, 30, sameDay);
    expect(dueToday.state).toBe("due_today");
    expect(dueToday.label).toBe("Due today");
    expect(dueToday.isOverdue).toBe(false);

    const fourDaysAfter = new Date(due!.getTime());
    fourDaysAfter.setDate(fourDaysAfter.getDate() + 4);
    const overdue = getDeadlineCountdown(baseRequest, 30, fourDaysAfter);
    expect(overdue.state).toBe("overdue");
    expect(overdue.label).toBe("Overdue by 4 days");
    expect(overdue.isOverdue).toBe(true);
  });

  it("excludes Completed requests from overdue indicators", () => {
    const completedReq: WithdrawalRequest = {
      ...baseRequest,
      status: "Completed",
    };

    const result = getDeadlineCountdown(
      completedReq,
      15,
      new Date("2027-03-01T10:00:00.000Z")
    );

    expect(result.state).toBe("completed");
    expect(result.label).toBe("Completed");
    expect(result.isOverdue).toBe(false);
  });
});

describe("withdrawal-utils — Letter Generator & Email Handoff", () => {
  it("generates a formal Consent Withdrawal letter with all required fields", () => {
    const letter = generateWithdrawalLetter({
      request: baseRequest,
      companyName: "Acme Corp",
      userName: "Alex Rivera",
      userEmail: "alex@example.com",
      currentDate: new Date("2026-12-20T10:00:00.000Z"),
    });

    expect(letter.subject).toContain("Consent Withdrawal");
    expect(letter.subject).toContain("C97868");
    expect(letter.body).toContain("Acme Corp");
    expect(letter.body).toContain("Alex Rivera");
    expect(letter.body).toContain("C97868");
    expect(letter.body).toContain("Withdraw consent for behavioral advertising.");
    expect(letter.body).toContain("December 20, 2026");
  });

  it("generates a formal Data Deletion letter", () => {
    const deletionReq: WithdrawalRequest = {
      ...baseRequest,
      requestType: "Data Deletion",
    };
    const letter = generateWithdrawalLetter({
      request: deletionReq,
      companyName: "Northwind",
      userName: "Samira Patel",
      currentDate: new Date("2026-12-20T10:00:00.000Z"),
    });

    expect(letter.subject).toContain("Data Deletion");
    expect(letter.body).toContain("deletion of my personal data");
    expect(letter.body).toContain("Northwind");
    expect(letter.body).toContain("Samira Patel");
  });

  it("validates recipient email and encodes mailto and Gmail compose links", () => {
    expect(isValidRecipientEmail("privacy@acme.com")).toBe(true);
    expect(isValidRecipientEmail("not-an-email")).toBe(false);

    const href = buildMailtoHref({
      recipientEmail: "privacy@acme.com",
      subject: "Data Deletion Request",
      body: "Line 1\nLine 2",
    });

    expect(href).toBe(
      "mailto:privacy%40acme.com?subject=Data%20Deletion%20Request&body=Line%201%0ALine%202"
    );

    const gmailUrl = gmailComposeLink(
      "privacy+gdpr@acme.com",
      "Formal Data Deletion Request — Ref #123",
      "Hello,\nPlease delete my data."
    );

    expect(gmailUrl).toBe(
      "https://mail.google.com/mail/?view=cm&fs=1&to=privacy%2Bgdpr%40acme.com&su=Formal%20Data%20Deletion%20Request%20%E2%80%94%20Ref%20%23123&body=Hello%2C%0APlease%20delete%20my%20data."
    );
  });
});

describe("withdrawal-utils — Risk-to-Action Extraction & Prefill", () => {
  it("prioritizes privacy, dpo, and legal emails over general emails", () => {
    expect(
      extractPrioritizedContactEmail([
        "Contact support@acme.com or dpo@acme.com for assistance.",
      ])
    ).toBe("dpo@acme.com");

    expect(
      extractPrioritizedContactEmail([
        "General: hello@acme.com.",
        "Legal team: legal-team@acme.com",
      ])
    ).toBe("legal-team@acme.com");

    expect(
      extractPrioritizedContactEmail([
        "Reach out to privacy@acme.com or info@acme.com.",
      ])
    ).toBe("privacy@acme.com");
  });

  it("falls back to first valid email or null when none exist", () => {
    expect(
      extractPrioritizedContactEmail(["Support: help@acme.com, sales@acme.com"])
    ).toBe("help@acme.com");

    expect(
      extractPrioritizedContactEmail(["No email address in this policy."])
    ).toBeNull();
  });

  it("infers request type and builds risk prefill without fabricating missing email", () => {
    const deletionPrefill = buildRiskWithdrawalPrefill(
      {
        id: "r1",
        title: "Indefinite Retention",
        severity: "High",
        explanation: "Data is never erased after account closure.",
        suggestedImprovement: "Add deletion timeline.",
      },
      null,
      "Acme Policy"
    );

    expect(deletionPrefill.requestType).toBe("Data Deletion");
    expect(deletionPrefill.description).toContain("[Acme Policy] Indefinite Retention");
    expect(deletionPrefill.recipientEmail).toBeUndefined();

    expect(
      inferRequestTypeFromRisk({
        title: "Unbounded Ad Sharing",
        explanation: "Shares profile with third-party brokers.",
      })
    ).toBe("Consent Withdrawal");
  });
});
