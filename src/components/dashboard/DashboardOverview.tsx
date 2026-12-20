import * as React from "react";
import {
  FileSearch,
  ClipboardList,
  CheckCircle2,
  Clock,
  ChevronRight,
  AlertTriangle,
  History,
  ShieldAlert,
} from "lucide-react";
import {
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  LabelList,
  PieChart,
  Pie,
} from "recharts";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  formatWithdrawalDisplayId,
  type PolicyAnalysisResult,
  type WithdrawalRequest,
  type RiskSeverity,
} from "@/lib/consent-types";

export type DashboardSection =
  | "Dashboard"
  | "Policy Analysis"
  | "Withdrawal Tracker"
  | "Settings / About";

interface DashboardOverviewProps {
  analyses: PolicyAnalysisResult[];
  withdrawals: WithdrawalRequest[];
  dataMode: "live" | "demo";
  onNavigate: (section: DashboardSection) => void;
  onFocusRisks: () => void;
  onSelectWithdrawal: (id: string) => void;
  onSelectAnalysis?: (id: string) => void;
}

const SEVERITY_COLORS: Record<RiskSeverity, string> = {
  High: "#ef4444",
  Medium: "#f59e0b",
  Low: "#3b82f6",
  Informational: "#71717a",
};

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function statusBadgeClass(status: WithdrawalRequest["status"]): string {
  switch (status) {
    case "Completed":
      return "bg-emerald-500/15 text-emerald-400 border-emerald-500/20";
    case "Processing":
      return "bg-blue-500/15 text-blue-400 border-blue-500/20";
    case "Under Review":
      return "bg-amber-500/15 text-amber-400 border-amber-500/20";
    default:
      return "bg-white/10 text-white border-white/15";
  }
}

function getHighestRiskSeverity(
  risks: PolicyAnalysisResult["risks"]
): RiskSeverity | "None" {
  if (risks.some((r) => r.severity === "High")) return "High";
  if (risks.some((r) => r.severity === "Medium")) return "Medium";
  if (risks.some((r) => r.severity === "Low")) return "Low";
  if (risks.some((r) => r.severity === "Informational")) return "Informational";
  return "None";
}

function severityBadgeClass(severity: RiskSeverity | "None"): string {
  switch (severity) {
    case "High":
      return "bg-red-500/15 text-red-400 border-red-500/25";
    case "Medium":
      return "bg-amber-500/15 text-amber-300 border-amber-500/25";
    case "Low":
      return "bg-blue-500/15 text-blue-400 border-blue-500/25";
    case "Informational":
      return "bg-white/10 text-zinc-300 border-white/15";
    default:
      return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
  }
}

export function DashboardOverview({
  analyses,
  withdrawals,
  dataMode,
  onNavigate,
  onFocusRisks,
  onSelectWithdrawal,
  onSelectAnalysis,
}: DashboardOverviewProps) {
  const totalRequests = withdrawals.length;
  const completedRequests = withdrawals.filter(
    (w) => w.status === "Completed"
  ).length;
  const pendingRequests = totalRequests - completedRequests;
  const policiesAnalysed = analyses.length;

  const completionPct =
    totalRequests > 0
      ? Math.round((completedRequests / totalRequests) * 100)
      : 0;

  const riskCounts: Record<RiskSeverity, number> = {
    High: 0,
    Medium: 0,
    Low: 0,
    Informational: 0,
  };
  let totalClauses = 0;
  let totalMissing = 0;
  analyses.forEach((a) => {
    totalClauses += a.clauses.length;
    totalMissing += a.missingInformation.length;
    a.risks.forEach((r) => {
      riskCounts[r.severity] = (riskCounts[r.severity] || 0) + 1;
    });
  });

  const totalRisks = Object.values(riskCounts).reduce((sum, n) => sum + n, 0);

  const riskDistributionData = (
    ["High", "Medium", "Low", "Informational"] as RiskSeverity[]
  ).map((severity) => ({
    name: severity,
    value: riskCounts[severity],
    color: SEVERITY_COLORS[severity],
  }));

  const recentWithdrawals = [...withdrawals]
    .sort(
      (a, b) =>
        new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    )
    .slice(0, 4);

  const recentActivity = [
    ...withdrawals.flatMap((w) =>
      w.auditHistory.map((evt) => ({
        id: evt.id,
        title: evt.previousStatus
          ? `${evt.previousStatus} → ${evt.newStatus}`
          : "Request Submitted",
        desc: `${w.referenceId} (${w.requestType})${evt.note ? ` — ${evt.note}` : ""}`,
        timestamp: evt.timestamp,
        kind: "audit" as const,
      }))
    ),
    ...analyses.map((a) => {
      const isGenericName =
        !a.documentName ||
        a.documentName === "Submitted Privacy Policy" ||
        a.documentName === "Submitted Policy Text";
      const firstLine = (a.clauses?.[0]?.originalClause || a.summary || "")
        .split(/\r?\n/)[0]
        .trim();
      const label =
        !isGenericName
          ? a.documentName
          : firstLine
          ? firstLine.length > 48
            ? `${firstLine.slice(0, 48)}...`
            : firstLine
          : "Privacy Policy";
      return {
        id: a.id,
        title: "Policy Analysed",
        desc: `${label} • ${a.risks.length} screening observation(s)`,
        timestamp: a.analyzedAt,
        kind: "analysis" as const,
      };
    }),
  ]
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )
    .slice(0, 5);

  const latestAnalysis = analyses[0] || null;

  const recentScreenings = React.useMemo(
    () =>
      [...analyses]
        .sort(
          (a, b) =>
            new Date(b.analyzedAt).getTime() - new Date(a.analyzedAt).getTime()
        )
        .slice(0, 5),
    [analyses]
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row gap-4 sm:gap-6 items-start md:items-center justify-between">
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <h1 className="hidden lg:block text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Consent Intelligence Overview
            </h1>
            {dataMode === "live" && (
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border whitespace-nowrap bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                Live Records
              </span>
            )}
          </div>
          <p className="text-secondary text-sm">
            Understand Consent. Identify Risks. Maintain Evidence.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row w-full md:w-auto gap-3 shrink-0">
          <Button
            variant="outline"
            onClick={() => onNavigate("Withdrawal Tracker")}
            className="glass border-white/10 min-h-[44px] h-11 px-4 rounded-xl gap-2 text-white hover:bg-white/10 w-full sm:w-auto justify-center"
          >
            <ClipboardList className="size-4 shrink-0" /> Create Withdrawal Request
          </Button>
          <Button
            onClick={() => onNavigate("Policy Analysis")}
            className="bg-white text-black hover:bg-white/90 min-h-[44px] h-11 px-6 rounded-xl font-bold gap-2 shadow-[0_0_20px_rgba(255,255,255,0.18)] w-full sm:w-auto justify-center"
          >
            <FileSearch className="size-4 shrink-0" /> Analyse Privacy Policy
          </Button>
        </div>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-5 sm:gap-6">
        {/* Left 3 Columns */}
        <div className="xl:col-span-3 space-y-5 sm:space-y-6 min-w-0">
          {/* 4 Required KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            <div className="group glass p-4 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] border-white/5 hover:border-white/15 transition-all relative overflow-hidden min-w-0">
              <div className="absolute top-0 right-0 p-3 sm:p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <FileSearch className="size-10 sm:size-14" />
              </div>
              <p className="text-[10px] sm:text-[11px] font-bold text-secondary uppercase tracking-[0.14em] sm:tracking-[0.18em] mb-3 sm:mb-4 pr-6">
                Policies Analysed
              </p>
              <div className="flex items-end gap-2">
                <h2 className="text-3xl sm:text-4xl font-black text-white">
                  {policiesAnalysed}
                </h2>
              </div>
              <p className="text-[11px] sm:text-xs text-white/40 mt-3 sm:mt-4 leading-relaxed">
                {latestAnalysis
                  ? "Stored policy screenings in workspace."
                  : "No policies analysed yet."}
              </p>
            </div>

            <div className="group glass p-4 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] border-white/5 hover:border-white/15 transition-all relative overflow-hidden min-w-0">
              <div className="absolute top-0 right-0 p-3 sm:p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <ClipboardList className="size-10 sm:size-14" />
              </div>
              <p className="text-[10px] sm:text-[11px] font-bold text-secondary uppercase tracking-[0.14em] sm:tracking-[0.18em] mb-3 sm:mb-4 pr-6">
                Total Requests
              </p>
              <div className="flex items-end gap-2">
                <h2 className="text-3xl sm:text-4xl font-black text-white">
                  {totalRequests}
                </h2>
              </div>
              <p className="text-[11px] sm:text-xs text-white/40 mt-3 sm:mt-4 leading-relaxed">
                Consent withdrawal &amp; deletion records.
              </p>
            </div>

            <div className="group glass p-4 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] border-white/5 hover:border-white/15 transition-all relative overflow-hidden min-w-0">
              <div className="absolute top-0 right-0 p-3 sm:p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Clock className="size-10 sm:size-14" />
              </div>
              <p className="text-[10px] sm:text-[11px] font-bold text-secondary uppercase tracking-[0.14em] sm:tracking-[0.18em] mb-3 sm:mb-4 pr-6">
                Pending Requests
              </p>
              <div className="flex items-end gap-2">
                <h2 className="text-3xl sm:text-4xl font-black text-amber-300">
                  {pendingRequests}
                </h2>
              </div>
              <p className="text-[11px] sm:text-xs text-white/40 mt-3 sm:mt-4 leading-relaxed">
                Submitted, under review, or processing.
              </p>
            </div>

            <div className="group glass p-4 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] border-white/5 hover:border-white/15 transition-all relative overflow-hidden bg-white/[0.04] min-w-0">
              <div className="absolute top-0 right-0 p-3 sm:p-4 opacity-15 transition-opacity">
                <CheckCircle2 className="size-10 sm:size-14 text-emerald-400" />
              </div>
              <p className="text-[10px] sm:text-[11px] font-bold text-white uppercase tracking-[0.14em] sm:tracking-[0.18em] mb-3 sm:mb-4 pr-6">
                Completed Requests
              </p>
              <div className="flex items-end gap-2">
                <h2 className="text-3xl sm:text-4xl font-black text-emerald-400">
                  {completedRequests}
                </h2>
              </div>
              <p className="text-[11px] sm:text-xs text-white/40 mt-3 sm:mt-4 leading-relaxed">
                Closed with traceable audit trail.
              </p>
            </div>
          </div>

          {/* Recent Policy Screenings */}
          <div className="glass p-4 sm:p-6 md:p-8 rounded-[1.75rem] sm:rounded-[2.5rem] border-white/5 min-w-0">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-4 mb-5 sm:mb-6">
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-white">
                  Recent Policy Screenings
                </h3>
                <p className="text-[11px] sm:text-xs text-secondary mt-1 tracking-wider uppercase">
                  Latest persisted privacy policy analyses
                </p>
              </div>
              {recentScreenings.length > 0 && (
                <button
                  type="button"
                  onClick={() => onNavigate("Policy Analysis")}
                  className="text-xs font-bold text-white/50 hover:text-white flex items-center gap-1 self-start sm:self-auto shrink-0"
                >
                  View All <ChevronRight className="size-3.5" />
                </button>
              )}
            </div>

            {recentScreenings.length === 0 ? (
              <div className="py-10 px-4 rounded-2xl border border-white/5 bg-black/30 text-center space-y-3">
                <FileSearch className="size-7 text-white/25 mx-auto" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-white">
                    No policy screenings saved yet.
                  </p>
                  <p className="text-xs text-secondary">
                    Run a policy analysis to review clauses, risk severity, and missing disclosures here.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onNavigate("Policy Analysis")}
                  className="rounded-xl border-white/15 bg-white/5 hover:bg-white/10 text-xs font-bold text-white h-9 px-4"
                >
                  Analyze a Policy
                </Button>
              </div>
            ) : (
              <>
                {/* Mobile Cards */}
                <div className="sm:hidden space-y-2.5">
                  {recentScreenings.map((analysis) => {
                    const topSeverity = getHighestRiskSeverity(analysis.risks);
                    const policyTitle =
                      analysis.documentName?.trim() || "Pasted Privacy Policy";
                    return (
                      <button
                        key={analysis.id}
                        type="button"
                        onClick={() =>
                          onSelectAnalysis
                            ? onSelectAnalysis(analysis.id)
                            : onNavigate("Policy Analysis")
                        }
                        className="w-full text-left p-3.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/5 transition-colors space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-bold text-white break-words min-w-0">
                            {policyTitle}
                          </p>
                          <span
                            className={cn(
                              "inline-flex shrink-0 px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase tracking-wider",
                              severityBadgeClass(topSeverity)
                            )}
                          >
                            {topSeverity}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-[11px] text-secondary">
                          <span>{formatShortDate(analysis.analyzedAt)}</span>
                          <span className="font-semibold text-white/75">
                            {analysis.risks.length}{" "}
                            {analysis.risks.length === 1 ? "finding" : "findings"}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Desktop / Tablet Table */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-[10px] font-black uppercase tracking-widest text-white/40">
                        <th className="py-3 pr-4">Policy Name</th>
                        <th className="py-3 px-4">Analysis Date</th>
                        <th className="py-3 px-4">Findings</th>
                        <th className="py-3 pl-4 text-right">Risk Severity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {recentScreenings.map((analysis) => {
                        const topSeverity = getHighestRiskSeverity(analysis.risks);
                        const policyTitle =
                          analysis.documentName?.trim() || "Pasted Privacy Policy";
                        return (
                          <tr
                            key={analysis.id}
                            tabIndex={0}
                            onClick={() =>
                              onSelectAnalysis
                                ? onSelectAnalysis(analysis.id)
                                : onNavigate("Policy Analysis")
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                if (onSelectAnalysis) {
                                  onSelectAnalysis(analysis.id);
                                } else {
                                  onNavigate("Policy Analysis");
                                }
                              }
                            }}
                            className="cursor-pointer hover:bg-white/[0.04] focus:bg-white/[0.05] focus:outline-none transition-colors group"
                          >
                            <td className="py-3.5 pr-4">
                              <span className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors">
                                {policyTitle}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-xs text-secondary whitespace-nowrap">
                              {formatShortDate(analysis.analyzedAt)}
                            </td>
                            <td className="py-3.5 px-4 text-xs font-semibold text-white/80 tabular-nums whitespace-nowrap">
                              {analysis.risks.length}
                            </td>
                            <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                              <span
                                className={cn(
                                  "inline-flex px-2.5 py-1 rounded-lg border text-[10px] font-bold uppercase tracking-wider",
                                  severityBadgeClass(topSeverity)
                                )}
                              >
                                {topSeverity}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>

          {/* Bottom Row: Recent Withdrawal Requests + Policy Analysis Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {/* Recent Withdrawal Requests */}
            <div className="glass p-5 sm:p-6 rounded-[1.75rem] sm:rounded-[2.5rem] border-white/5 flex flex-col min-w-0">
              <div className="flex justify-between items-center gap-2 mb-5 sm:mb-6">
                <h3 className="font-bold text-white text-base sm:text-lg truncate">
                  Recent Withdrawal Requests
                </h3>
                <Button
                  variant="ghost"
                  className="text-secondary hover:text-white text-xs font-bold uppercase px-2 shrink-0 min-h-[36px]"
                  onClick={() => onNavigate("Withdrawal Tracker")}
                >
                  View All <ChevronRight className="size-3 ml-1" />
                </Button>
              </div>
              {recentWithdrawals.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center py-8 text-center gap-3">
                  <ClipboardList className="size-8 text-white/20" />
                  <p className="text-sm text-secondary">
                    No withdrawal requests recorded yet.
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => onNavigate("Withdrawal Tracker")}
                    className="rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold text-white min-h-[38px] px-4"
                  >
                    Create Withdrawal Request
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentWithdrawals.map((req) => {
                    const displayId = formatWithdrawalDisplayId(req);
                    return (
                    <button
                      key={req.id}
                      onClick={() => onSelectWithdrawal(req.id)}
                      className="w-full text-left flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/5 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white font-mono truncate">
                          {displayId}
                        </p>
                        <p className="text-[11px] text-secondary truncate">
                          {req.requestType} • {req.referenceId} • {formatShortDate(req.submittedAt)}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 px-2.5 py-1 rounded-lg border text-[10px] font-bold uppercase tracking-wider",
                          statusBadgeClass(req.status)
                        )}
                      >
                        {req.status}
                      </span>
                    </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Policy Analysis Summary */}
            <div className="glass p-5 sm:p-6 rounded-[1.75rem] sm:rounded-[2.5rem] border-white/5 flex flex-col min-w-0">
              <div className="flex justify-between items-center gap-2 mb-4">
                <h3 className="font-bold text-white text-base sm:text-lg truncate">
                  Policy Analysis Summary
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/40 shrink-0">
                  {latestAnalysis ? "Active" : "Empty"}
                </span>
              </div>
              <div className="relative h-[188px] flex items-center justify-center">
                <div className="absolute inset-0 flex items-center justify-center flex-col z-10 pointer-events-none px-4 text-center">
                  <span className="text-2xl sm:text-3xl font-black text-white leading-none">
                    {completionPct}%
                  </span>
                  <span className="text-[10px] font-bold text-secondary uppercase tracking-wider mt-1.5">
                    Closed
                  </span>
                </div>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: "Completed", value: Math.max(completedRequests, 0) },
                        {
                          name: "Pending",
                          value:
                            totalRequests === 0 ? 1 : Math.max(pendingRequests, 0),
                        },
                      ]}
                      innerRadius={64}
                      outerRadius={80}
                      paddingAngle={totalRequests === 0 ? 0 : 4}
                      dataKey="value"
                      stroke="none"
                    >
                      <Cell fill="#34d399" />
                      <Cell fill="rgba(255,255,255,0.08)" />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              {analyses.length === 0 ? (
                <div className="mt-2 flex-1 flex flex-col items-center justify-center text-center gap-3 pt-2">
                  <p className="text-xs text-secondary">
                    No policy analyses saved yet.
                  </p>
                  <Button
                    className="w-full rounded-xl bg-white text-black hover:bg-white/90 font-bold text-xs min-h-[44px] h-10"
                    onClick={() => onNavigate("Policy Analysis")}
                  >
                    Analyse Policy
                  </Button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-3 gap-2 mt-2 mb-5 text-center">
                    <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
                      <p className="text-lg font-black text-white">{totalClauses}</p>
                      <p className="text-[10px] text-secondary uppercase tracking-wider">
                        Clauses
                      </p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
                      <p className="text-lg font-black text-amber-300">{totalRisks}</p>
                      <p className="text-[10px] text-secondary uppercase tracking-wider">
                        Findings
                      </p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
                      <p className="text-lg font-black text-white">{totalMissing}</p>
                      <p className="text-[10px] text-secondary uppercase tracking-wider">
                        Missing
                      </p>
                    </div>
                  </div>
                  <div className="mt-auto flex flex-col sm:flex-row gap-2">
                    <Button
                      className="flex-1 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold text-xs min-h-[44px] h-10 border border-white/10"
                      onClick={onFocusRisks}
                    >
                      View Risk Findings
                    </Button>
                    <Button
                      className="flex-1 rounded-xl bg-white text-black hover:bg-white/90 font-bold text-xs min-h-[44px] h-10"
                      onClick={() => onNavigate("Policy Analysis")}
                    >
                      Analyse Policy
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="space-y-5 sm:space-y-6 min-w-0">
          {/* Recent Activity */}
          <div className="glass p-5 sm:p-7 rounded-[1.75rem] sm:rounded-[2.5rem] border-white/5 bg-gradient-to-b from-white/[0.03] to-transparent">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-white">Recent Activity</h3>
              <History className="size-4 text-white/40" />
            </div>

            {recentActivity.length === 0 ? (
              <div className="py-4 flex flex-col items-start gap-3">
                <p className="text-xs text-secondary">No recent events recorded.</p>
                <Button
                  variant="outline"
                  onClick={() => onNavigate("Policy Analysis")}
                  className="rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold text-white min-h-[36px] px-3.5"
                >
                  Analyse Privacy Policy
                </Button>
              </div>
            ) : (
              <div className="space-y-5">
                {recentActivity.map((item) => (
                  <div
                    key={item.id}
                    className="group relative pl-4 border-l border-white/10 hover:border-white/50 transition-colors"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 mb-1">
                      <span className="text-[11px] font-bold text-white tracking-wide flex items-center gap-1.5 min-w-0">
                        {item.kind === "analysis" ? (
                          <FileSearch className="size-3 text-blue-400 shrink-0" />
                        ) : (
                          <History className="size-3 text-emerald-400 shrink-0" />
                        )}
                        <span className="truncate">{item.title}</span>
                      </span>
                      <span className="text-[9px] text-white/35 font-semibold shrink-0">
                        {formatShortDate(item.timestamp)}
                      </span>
                    </div>
                    <p className="text-xs text-secondary leading-relaxed break-words">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Risk Distribution */}
          <div className="glass p-5 sm:p-7 rounded-[1.75rem] sm:rounded-[2.5rem] border-white/5">
            <div className="flex items-center justify-between mb-5 sm:mb-6">
              <h3 className="font-bold text-white">Risk Distribution</h3>
              <ShieldAlert className="size-4 text-amber-400" />
            </div>
            {totalRisks === 0 ? (
              <div className="py-6 flex flex-col items-center justify-center text-center gap-3">
                <p className="text-xs text-secondary">
                  No risk findings recorded yet.
                </p>
                <Button
                  variant="outline"
                  onClick={() => onNavigate("Policy Analysis")}
                  className="rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold text-white min-h-[36px] px-3.5"
                >
                  Run Policy Analysis
                </Button>
              </div>
            ) : (
              <>
                <div className="h-[190px] min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={riskDistributionData}
                      margin={{ top: 20, right: 8, left: 8, bottom: 4 }}
                    >
                      <Bar dataKey="value" radius={[6, 6, 6, 6]}>
                        {riskDistributionData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                        <LabelList
                          dataKey="value"
                          position="top"
                          fill="rgba(255,255,255,0.75)"
                          fontSize={11}
                          fontWeight={700}
                        />
                      </Bar>
                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v) => (v === "Informational" ? "Info" : v)}
                        tick={{ fill: "rgba(255,255,255,0.6)", fontSize: 10, fontWeight: "700" }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(0,0,0,0.92)",
                          border: "1px solid rgba(255,255,255,0.12)",
                          borderRadius: "10px",
                        }}
                        itemStyle={{ color: "#fff", fontSize: "12px" }}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
