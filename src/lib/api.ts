import type {
  CreateWithdrawalPayload,
  HealthResponse,
  PolicyAnalysisResult,
  UpdateWithdrawalPayload,
  WithdrawalRequest,
} from "./consent-types";
import {
  AI_SCREENING_DISCLAIMER,
  INITIAL_DEMO_WITHDRAWALS,
  buildDemoPolicyAnalysis,
} from "./mock-data";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

/**
 * In-memory frontend preview store used strictly when the backend database API
 * endpoints are unreachable. Never treated as permanent database storage.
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
 * GET /api/health
 */
export async function checkApiHealth(): Promise<HealthResponse> {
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
 * POST /api/analyze
 * Single request returning structured { summary, clauses[], risks[], missingInformation[] }.
 * Falls back to clearly labelled demo preview when backend is not yet connected.
 */
export async function analyzePolicy(input: {
  policyText: string;
  file?: File | null;
}): Promise<{ result: PolicyAnalysisResult; notice?: string }> {
  let body: BodyInit;
  if (input.file) {
    const formData = new FormData();
    formData.append("file", input.file);
    if (input.policyText.trim()) {
      formData.append("policyText", input.policyText.trim());
    }
    body = formData;
  } else {
    body = JSON.stringify({ policyText: input.policyText.trim() });
  }

  const res = await fetchJson<Partial<PolicyAnalysisResult>>("/api/analyze", {
    method: "POST",
    body,
  });

  if (res.ok && res.data?.summary) {
    return {
      result: {
        id: res.data.id || generateId("POL"),
        documentName:
          res.data.documentName || input.file?.name || "Submitted Privacy Policy",
        analyzedAt: res.data.analyzedAt || new Date().toISOString(),
        wordCount:
          res.data.wordCount ??
          input.policyText.trim().split(/\s+/).filter(Boolean).length,
        summary: res.data.summary,
        clauses: Array.isArray(res.data.clauses) ? res.data.clauses : [],
        risks: Array.isArray(res.data.risks) ? res.data.risks : [],
        missingInformation: Array.isArray(res.data.missingInformation)
          ? res.data.missingInformation
          : [],
        dataMode: "live",
        disclaimer: res.data.disclaimer || AI_SCREENING_DISCLAIMER,
      },
    };
  }

  // Simulate realistic brief processing feedback while clearly marking output as demo
  await new Promise((resolve) => setTimeout(resolve, 650));

  const demoResult = buildDemoPolicyAnalysis(input.policyText, input.file?.name);
  return {
    result: demoResult,
    notice:
      "Backend endpoint POST /api/analyze is not connected. Displaying an illustrative demo preview—not a genuine AI analysis.",
  };
}

/**
 * GET /api/withdrawals
 */
export async function listWithdrawals(): Promise<{
  items: WithdrawalRequest[];
  mode: "live" | "demo";
}> {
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
 * GET /api/withdrawals/:id
 */
export async function getWithdrawalById(
  id: string
): Promise<{ item: WithdrawalRequest | null; mode: "live" | "demo" }> {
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
 * POST /api/withdrawals
 */
export async function createWithdrawal(
  payload: CreateWithdrawalPayload
): Promise<{ item: WithdrawalRequest; mode: "live" | "demo" }> {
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
 * PATCH /api/withdrawals/:id
 * Appends a new immutable audit event on every status change.
 */
export async function updateWithdrawalStatus(
  id: string,
  payload: UpdateWithdrawalPayload
): Promise<{ item: WithdrawalRequest; mode: "live" | "demo" }> {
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
