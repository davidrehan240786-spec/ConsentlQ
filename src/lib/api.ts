import type {
  AuditEvent,
  CreateWithdrawalPayload,
  HealthResponse,
  PolicyAnalysisResult,
  UpdateWithdrawalPayload,
  WithdrawalRequest,
} from "./consent-types";
import {
  AI_SCREENING_DISCLAIMER,
  DEMO_ANALYSIS_RESULT,
  INITIAL_DEMO_WITHDRAWALS,
  buildDemoPolicyAnalysis,
} from "./mock-data";
import { isSupabaseConfigured, supabase } from "./supabase";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

/**
 * In-memory frontend preview store used strictly when Supabase / backend
 * database endpoints are unconfigured or unreachable.
 */
let demoWithdrawalsStore: WithdrawalRequest[] = INITIAL_DEMO_WITHDRAWALS.map(
  (item) => ({
    ...item,
    auditHistory: item.auditHistory.map((e) => ({ ...e })),
  })
);

function generateId(prefix: string): string {
  const randomPart = Math.random().toString(36).slice(2, 6).toUpperCase();
  const timePart = Date.now().toString().slice(-4);
  return `${prefix}-${new Date().getFullYear()}-${timePart}${randomPart}`;
}

interface DbAuditEventRow {
  id: string;
  previous_status: AuditEvent["previousStatus"];
  new_status: AuditEvent["newStatus"];
  timestamp: string;
  note: string | null;
}

interface DbWithdrawalRow {
  id: string;
  reference_id: string;
  request_type: WithdrawalRequest["requestType"];
  description: string | null;
  status: WithdrawalRequest["status"];
  submitted_at: string;
  updated_at: string;
  withdrawal_audit_events?: DbAuditEventRow[];
}

function mapWithdrawalRow(row: DbWithdrawalRow): WithdrawalRequest {
  const events = Array.isArray(row.withdrawal_audit_events)
    ? [...row.withdrawal_audit_events]
        .sort(
          (a, b) =>
            new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        )
        .map((evt) => ({
          id: evt.id,
          previousStatus: evt.previous_status,
          newStatus: evt.new_status,
          timestamp: evt.timestamp,
          note: evt.note ?? undefined,
        }))
    : [];

  return {
    id: row.id,
    referenceId: row.reference_id,
    requestType: row.request_type,
    description: row.description ?? undefined,
    status: row.status,
    submittedAt: row.submitted_at,
    updatedAt: row.updated_at,
    auditHistory: events,
    isDemo: false,
  };
}

async function fetchJson<T>(
  path: string,
  init?: RequestInit
): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        ...(init?.body instanceof FormData
          ? {}
          : { "Content-Type": "application/json" }),
        ...(init?.headers || {}),
      },
    });

    const contentType = response.headers.get("content-type") || "";
    if (!response.ok) {
      let message = `Request failed (${response.status})`;
      if (contentType.includes("application/json")) {
        try {
          const payload = await response.json();
          if (payload?.error || payload?.message) {
            message = String(payload.error || payload.message);
          }
        } catch {
          // ignore JSON parse failure on error body
        }
      }
      return { ok: false, error: message };
    }

    if (!contentType.includes("application/json")) {
      return { ok: false, error: "Backend endpoint returned non-JSON response." };
    }

    const data = (await response.json()) as T;
    return { ok: true, data };
  } catch {
    return { ok: false, error: "Backend API is currently unreachable." };
  }
}

/**
 * Health check: verifies Supabase connectivity when configured, or falls back
 * to GET /api/health and Demo Preview mode.
 */
export async function checkApiHealth(): Promise<HealthResponse> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from("withdrawal_requests")
      .select("id", { count: "exact", head: true });

    if (!error) {
      return {
        status: "ok",
        service: "ConsentIQ Supabase Backend",
        aiConfigured: true,
        databaseConnected: true,
        timestamp: new Date().toISOString(),
        mode: "live",
      };
    }

    return {
      status: "unavailable",
      service: "ConsentIQ Supabase Backend",
      aiConfigured: false,
      databaseConnected: false,
      timestamp: new Date().toISOString(),
      mode: "live",
    };
  }

  const res = await fetchJson<Partial<HealthResponse>>("/api/health", {
    method: "GET",
  });

  if (res.ok && res.data?.status === "ok") {
    return {
      status: "ok",
      service: res.data.service || "ConsentIQ API",
      version: res.data.version,
      aiConfigured: res.data.aiConfigured,
      databaseConnected: res.data.databaseConnected,
      timestamp: res.data.timestamp || new Date().toISOString(),
      mode: "live",
    };
  }

  return {
    status: "unavailable",
    service: "ConsentIQ Frontend Preview",
    aiConfigured: false,
    databaseConnected: false,
    timestamp: new Date().toISOString(),
    mode: "demo",
  };
}

/**
 * Lists saved policy analyses from Supabase when configured, or returns
 * the illustrative demo result in preview mode.
 */
export async function listPolicyAnalyses(): Promise<{
  items: PolicyAnalysisResult[];
  mode: "live" | "demo";
  error?: string;
}> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("policy_analyses")
      .select("*")
      .order("analyzed_at", { ascending: false });

    if (error) {
      return { items: [], mode: "live", error: error.message };
    }

    const items: PolicyAnalysisResult[] = (data || []).map((row) => ({
      id: String(row.id),
      documentName: row.document_name ?? undefined,
      analyzedAt: String(row.analyzed_at),
      wordCount: Number(row.word_count ?? 0),
      summary: String(row.summary ?? ""),
      clauses: Array.isArray(row.clauses) ? row.clauses : [],
      risks: Array.isArray(row.risks) ? row.risks : [],
      missingInformation: Array.isArray(row.missing_information)
        ? row.missing_information
        : [],
      dataMode: "live",
      disclaimer: String(row.disclaimer || AI_SCREENING_DISCLAIMER),
    }));
    return { items, mode: "live" };
  }

  return { items: [DEMO_ANALYSIS_RESULT], mode: "demo" };
}

/**
 * Invokes Supabase Edge Function `analyze-policy` (Gemini AI) and persists
 * the result to `policy_analyses` when configured. Falls back to Demo Preview
 * when Supabase or the Edge Function is unavailable.
 */
export async function analyzePolicy(input: {
  policyText: string;
  file?: File | null;
}): Promise<{ result: PolicyAnalysisResult; notice?: string }> {
  if (isSupabaseConfigured && supabase) {
    let body: FormData | Record<string, string>;
    if (input.file) {
      const formData = new FormData();
      formData.append("file", input.file);
      if (input.policyText.trim()) {
        formData.append("policyText", input.policyText.trim());
      }
      body = formData;
    } else {
      body = { policyText: input.policyText.trim() };
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();

    const { data, error } = await supabase.functions.invoke<
      Partial<PolicyAnalysisResult>
    >("analyze-policy", {
      body,
      headers: session?.access_token
        ? { Authorization: `Bearer ${session.access_token}` }
        : undefined,
    });

    if (!error && data?.summary) {
      const liveResult: PolicyAnalysisResult = {
        id: data.id || generateId("POL"),
        documentName:
          data.documentName || input.file?.name || "Submitted Privacy Policy",
        analyzedAt: data.analyzedAt || new Date().toISOString(),
        wordCount:
          data.wordCount ??
          input.policyText.trim().split(/\s+/).filter(Boolean).length,
        summary: data.summary,
        clauses: Array.isArray(data.clauses) ? data.clauses : [],
        risks: Array.isArray(data.risks) ? data.risks : [],
        missingInformation: Array.isArray(data.missingInformation)
          ? data.missingInformation
          : [],
        dataMode: "live",
        disclaimer: data.disclaimer || AI_SCREENING_DISCLAIMER,
      };

      const { error: saveError } = await supabase.from("policy_analyses").insert({
        id: liveResult.id,
        document_name: liveResult.documentName ?? null,
        analyzed_at: liveResult.analyzedAt,
        word_count: liveResult.wordCount,
        summary: liveResult.summary,
        clauses: liveResult.clauses,
        risks: liveResult.risks,
        missing_information: liveResult.missingInformation,
        disclaimer: liveResult.disclaimer,
      });

      if (saveError) {
        return {
          result: liveResult,
          notice: `Analysis completed, but saving to Supabase failed: ${saveError.message}`,
        };
      }

      return { result: liveResult };
    }

    let errorMessage =
      error?.message ||
      "Policy analysis failed via analyze-policy Edge Function. Please ensure you are signed in and try again.";

    const errContext = (error as { context?: { json?: () => Promise<unknown> } } | null)
      ?.context;
    if (errContext && typeof errContext.json === "function") {
      try {
        const errBody = (await errContext.json()) as {
          error?: unknown;
          message?: unknown;
        };
        if (errBody?.error || errBody?.message) {
          errorMessage = String(errBody.error || errBody.message);
        }
      } catch {
        // ignore non-JSON error context
      }
    }

    throw new Error(errorMessage);
  }

  // Intentional local-session fallback when Supabase is unconfigured (no /api/analyze fetch)
  await new Promise((resolve) => setTimeout(resolve, 650));

  const demoResult = buildDemoPolicyAnalysis(input.policyText, input.file?.name);
  return {
    result: demoResult,
    notice: "Local screening mode active (Supabase not configured).",
  };
}

/**
 * Lists withdrawal requests and their immutable audit events.
 */
export async function listWithdrawals(): Promise<{
  items: WithdrawalRequest[];
  mode: "live" | "demo";
  error?: string;
}> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("withdrawal_requests")
      .select(
        "id, reference_id, request_type, description, status, submitted_at, updated_at, withdrawal_audit_events(id, previous_status, new_status, timestamp, note)"
      )
      .order("submitted_at", { ascending: false });

    if (error) {
      return { items: [], mode: "live", error: error.message };
    }

    return {
      items: ((data || []) as unknown as DbWithdrawalRow[]).map(mapWithdrawalRow),
      mode: "live",
    };
  }

  const res = await fetchJson<
    WithdrawalRequest[] | { items: WithdrawalRequest[] }
  >("/api/withdrawals", { method: "GET" });

  if (res.ok) {
    const items = Array.isArray(res.data)
      ? res.data
      : Array.isArray(res.data?.items)
      ? res.data.items
      : [];
    return { items, mode: "live" };
  }

  return {
    items: demoWithdrawalsStore
      .map((item) => ({
        ...item,
        auditHistory: item.auditHistory.map((e) => ({ ...e })),
      }))
      .sort(
        (a, b) =>
          new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
      ),
    mode: "demo",
  };
}

/**
 * Fetches a single withdrawal request and its immutable audit history.
 */
export async function getWithdrawalById(
  id: string
): Promise<{ item: WithdrawalRequest | null; mode: "live" | "demo" }> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("withdrawal_requests")
      .select(
        "id, reference_id, request_type, description, status, submitted_at, updated_at, withdrawal_audit_events(id, previous_status, new_status, timestamp, note)"
      )
      .eq("id", id)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    return {
      item: data ? mapWithdrawalRow(data as unknown as DbWithdrawalRow) : null,
      mode: "live",
    };
  }

  const res = await fetchJson<WithdrawalRequest>(
    `/api/withdrawals/${encodeURIComponent(id)}`,
    { method: "GET" }
  );

  if (res.ok && res.data?.id) {
    return { item: res.data, mode: "live" };
  }

  const found = demoWithdrawalsStore.find((w) => w.id === id) || null;
  return {
    item: found
      ? {
          ...found,
          auditHistory: found.auditHistory.map((e) => ({ ...e })),
        }
      : null,
    mode: "demo",
  };
}

/**
 * Creates a new withdrawal request. In Supabase mode, the database trigger
 * automatically creates the initial immutable audit event.
 */
export async function createWithdrawal(
  payload: CreateWithdrawalPayload
): Promise<{ item: WithdrawalRequest; mode: "live" | "demo" }> {
  if (isSupabaseConfigured && supabase) {
    const newId = generateId("WD");
    const { error: insertError } = await supabase
      .from("withdrawal_requests")
      .insert({
        id: newId,
        reference_id: payload.referenceId.trim(),
        request_type: payload.requestType,
        description: payload.description?.trim() || null,
        status: "Submitted",
      });

    if (insertError) {
      throw new Error(insertError.message);
    }

    const fetched = await getWithdrawalById(newId);
    if (!fetched.item) {
      throw new Error("Withdrawal request was created but could not be loaded.");
    }
    return { item: fetched.item, mode: "live" };
  }

  const res = await fetchJson<WithdrawalRequest>("/api/withdrawals", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  if (res.ok && res.data?.id) {
    return { item: res.data, mode: "live" };
  }

  const now = new Date().toISOString();
  const created: WithdrawalRequest = {
    id: generateId("WD"),
    referenceId: payload.referenceId.trim(),
    requestType: payload.requestType,
    description: payload.description?.trim() || undefined,
    status: "Submitted",
    submittedAt: now,
    updatedAt: now,
    isDemo: true,
    auditHistory: [
      {
        id: generateId("EVT"),
        previousStatus: null,
        newStatus: "Submitted",
        timestamp: now,
        note: "Request created in frontend preview session (backend database not yet connected).",
      },
    ],
  };

  demoWithdrawalsStore = [created, ...demoWithdrawalsStore];
  return {
    item: {
      ...created,
      auditHistory: created.auditHistory.map((e) => ({ ...e })),
    },
    mode: "demo",
  };
}

/**
 * Updates withdrawal status via the server-side `update_withdrawal_status` RPC
 * in Supabase mode, enforcing valid transitions and immutable audit history.
 */
export async function updateWithdrawalStatus(
  id: string,
  payload: UpdateWithdrawalPayload
): Promise<{ item: WithdrawalRequest; mode: "live" | "demo" }> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc("update_withdrawal_status", {
      p_id: id,
      p_status: payload.status,
      p_note: payload.note?.trim() || null,
    });

    if (error) {
      throw new Error(error.message);
    }

    return {
      item: {
        ...(data as WithdrawalRequest),
        isDemo: false,
      },
      mode: "live",
    };
  }

  const res = await fetchJson<WithdrawalRequest>(
    `/api/withdrawals/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );

  if (res.ok && res.data?.id) {
    return { item: res.data, mode: "live" };
  }

  const target = demoWithdrawalsStore.find((w) => w.id === id);
  if (!target) {
    throw new Error("Withdrawal request not found.");
  }

  const now = new Date().toISOString();
  const previousStatus = target.status;
  const auditEvent = {
    id: generateId("EVT"),
    previousStatus,
    newStatus: payload.status,
    timestamp: now,
    note: payload.note?.trim() || undefined,
  };

  const updated: WithdrawalRequest = {
    ...target,
    status: payload.status,
    updatedAt: now,
    auditHistory: [...target.auditHistory, auditEvent],
  };

  demoWithdrawalsStore = demoWithdrawalsStore.map((w) =>
    w.id === id ? updated : w
  );

  return {
    item: {
      ...updated,
      auditHistory: updated.auditHistory.map((e) => ({ ...e })),
    },
    mode: "demo",
  };
}
