import { describe, it, expect, vi, beforeEach } from "vitest";

const mockFrom = vi.fn();
const mockFunctionsInvoke = vi.fn();
const mockRpc = vi.fn();
const mockGetSession = vi.fn();

const mockState = {
  isSupabaseConfigured: true,
  supabase: {
    auth: { getSession: mockGetSession },
    from: mockFrom,
    functions: { invoke: mockFunctionsInvoke },
    rpc: mockRpc,
  } as unknown,
};

vi.mock("../supabase", () => ({
  get isSupabaseConfigured() {
    return mockState.isSupabaseConfigured;
  },
  get supabase() {
    return mockState.isSupabaseConfigured ? mockState.supabase : null;
  },
}));

import {
  analyzePolicy,
  checkApiHealth,
  createWithdrawal,
  getWithdrawalById,
  listPolicyAnalyses,
  listWithdrawals,
  updateWithdrawalStatus,
} from "../api";
import { DEMO_ANALYSIS_RESULT } from "../mock-data";

describe("api.ts — Live vs Demo Isolation & Persistence", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockState.isSupabaseConfigured = true;
    mockGetSession.mockResolvedValue({
      data: { session: { access_token: "test-jwt-token" } },
    });
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("Network disabled in unit test"))
    );
  });

  it("does not fall back to demo analyses when Supabase query fails in live mode", async () => {
    mockFrom.mockReturnValue({
      select: () => ({
        order: async () => ({
          data: null,
          error: { message: "RLS permission denied" },
        }),
      }),
    });

    const res = await listPolicyAnalyses();
    expect(res.mode).toBe("live");
    expect(res.items).toEqual([]);
    expect(res.error).toBe("RLS permission denied");
  });

  it("does not fall back to demo withdrawals when Supabase query fails in live mode", async () => {
    mockFrom.mockReturnValue({
      select: () => ({
        order: async () => ({
          data: null,
          error: { message: "Connection timeout" },
        }),
      }),
    });

    const res = await listWithdrawals();
    expect(res.mode).toBe("live");
    expect(res.items).toEqual([]);
    expect(res.error).toBe("Connection timeout");
  });

  it("returns demo data only when Supabase is not configured", async () => {
    mockState.isSupabaseConfigured = false;

    const analysesRes = await listPolicyAnalyses();
    expect(analysesRes.mode).toBe("demo");
    expect(analysesRes.items).toHaveLength(1);
    expect(analysesRes.items[0].id).toBe(DEMO_ANALYSIS_RESULT.id);

    const withdrawalsRes = await listWithdrawals();
    expect(withdrawalsRes.mode).toBe("demo");
    expect(withdrawalsRes.items.length).toBeGreaterThan(0);
    expect(withdrawalsRes.items[0].isDemo).toBe(true);
  });

  it("surfaces save failure notice when Edge Function succeeds but DB insert fails", async () => {
    mockFunctionsInvoke.mockResolvedValue({
      data: {
        id: "POL-LIVE-1",
        summary: "Live summary",
        clauses: [],
        risks: [],
        missingInformation: [],
      },
      error: null,
    });

    mockFrom.mockReturnValue({
      insert: async () => ({
        error: { message: "violates row-level security policy" },
      }),
    });

    const res = await analyzePolicy({ policyText: "Sample policy text" });
    expect(res.result.dataMode).toBe("live");
    expect(res.notice).toContain("saving to Supabase failed");
    expect(res.notice).toContain("violates row-level security policy");
  });

  it("creates withdrawal with Submitted status and reads back audit history", async () => {
    const insertMock = vi.fn().mockResolvedValue({ error: null });
    const maybeSingleMock = vi.fn().mockResolvedValue({
      data: {
        id: "WD-2026-TEST",
        reference_id: "REF-100",
        request_type: "Consent Withdrawal",
        description: null,
        status: "Submitted",
        submitted_at: "2026-12-20T00:00:00.000Z",
        updated_at: "2026-12-20T00:00:00.000Z",
        withdrawal_audit_events: [
          {
            id: "EVT-1",
            previous_status: null,
            new_status: "Submitted",
            timestamp: "2026-12-20T00:00:00.000Z",
            note: "Withdrawal request submitted.",
          },
        ],
      },
      error: null,
    });

    mockFrom.mockImplementation(() => ({
      insert: insertMock,
      select: () => ({
        eq: () => ({
          maybeSingle: maybeSingleMock,
        }),
      }),
    }));

    const res = await createWithdrawal({
      referenceId: "REF-100",
      requestType: "Consent Withdrawal",
    });

    expect(insertMock).toHaveBeenCalledWith(
      expect.objectContaining({
        reference_id: "REF-100",
        request_type: "Consent Withdrawal",
        status: "Submitted",
      })
    );
    expect(res.mode).toBe("live");
    expect(res.item.status).toBe("Submitted");
    expect(res.item.auditHistory).toHaveLength(1);
  });

  it("throws when update_withdrawal_status RPC rejects an invalid transition", async () => {
    mockRpc.mockResolvedValue({
      data: null,
      error: { message: "Invalid status transition from Completed to Submitted." },
    });

    await expect(
      updateWithdrawalStatus("WD-2026-1", { status: "Submitted" })
    ).rejects.toThrow("Invalid status transition from Completed to Submitted.");
  });

  it("throws instead of falling back to demo data when Edge Function fails in live mode", async () => {
    mockFunctionsInvoke.mockResolvedValue({
      data: null,
      error: { message: "Edge Function unavailable" },
    });

    await expect(
      analyzePolicy({ policyText: "Sample policy text" })
    ).rejects.toThrow("Edge Function unavailable");
  });

  it("extracts actionable error message from FunctionsHttpError context JSON", async () => {
    mockFunctionsInvoke.mockResolvedValue({
      data: null,
      error: {
        message: "Edge Function returned a non-2xx status code",
        context: {
          json: async () => ({
            error: "AI analysis quota or rate limit exceeded. Please try again shortly.",
          }),
        },
      },
    });

    await expect(
      analyzePolicy({ policyText: "Sample policy text" })
    ).rejects.toThrow(
      "AI analysis quota or rate limit exceeded. Please try again shortly."
    );
  });

  it("sends FormData with Authorization header for PDF uploads in live mode", async () => {
    const pdfFile = new File(["%PDF-1.4 sample"], "privacy.pdf", {
      type: "application/pdf",
    });

    mockFunctionsInvoke.mockResolvedValue({
      data: {
        id: "POL-PDF-1",
        documentName: "privacy.pdf",
        summary: "PDF summary",
        clauses: [],
        risks: [],
        missingInformation: [],
      },
      error: null,
    });

    mockFrom.mockReturnValue({
      insert: async () => ({ error: null }),
    });

    const res = await analyzePolicy({ policyText: "", file: pdfFile });
    expect(mockFunctionsInvoke).toHaveBeenCalledWith(
      "analyze-policy",
      expect.objectContaining({
        body: expect.any(FormData),
        headers: { Authorization: "Bearer test-jwt-token" },
      })
    );
    expect(res.result.dataMode).toBe("live");
    expect(res.result.documentName).toBe("privacy.pdf");
  });

  it("throws instead of falling back to demo store when getWithdrawalById fails in live mode", async () => {
    mockFrom.mockReturnValue({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({
            data: null,
            error: { message: "Database read failed" },
          }),
        }),
      }),
    });

    await expect(getWithdrawalById("WD-2026-1001")).rejects.toThrow(
      "Database read failed"
    );
  });

  it("keeps mode=live with status=unavailable when health check fails in Supabase mode", async () => {
    mockFrom.mockReturnValue({
      select: async () => ({
        error: { message: "Network error" },
      }),
    });

    const health = await checkApiHealth();
    expect(health.mode).toBe("live");
    expect(health.status).toBe("unavailable");
    expect(health.databaseConnected).toBe(false);
  });

  it("runs local analysis without calling /api/analyze when Supabase is unconfigured", async () => {
    mockState.isSupabaseConfigured = false;
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const res = await analyzePolicy({ policyText: "We collect your email and usage telemetry." });
    expect(res.result.dataMode).toBe("demo");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
