import * as React from "react";
import { useState, useEffect } from "react";
import {
  ClipboardList,
  Search,
  Plus,
  History,
  CheckCircle2,
  Clock,
  RefreshCcw,
  FileText,
  X,
  Info,
  ArrowRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useToast } from "@/lib/toast-context";
import {
  createWithdrawal,
  getWithdrawalById,
  updateWithdrawalStatus,
} from "@/lib/api";
import {
  WITHDRAWAL_STATUSES,
  type WithdrawalRequest,
  type WithdrawalRequestType,
  type WithdrawalStatus,
} from "@/lib/consent-types";

interface WithdrawalTrackerViewProps {
  withdrawals: WithdrawalRequest[];
  dataMode: "live" | "demo";
  initialSelectedId?: string | null;
  onWithdrawalsChange: (updated: WithdrawalRequest[]) => void;
}

function getStatusBadge(status: WithdrawalStatus): string {
  switch (status) {
    case "Completed":
      return "bg-emerald-500/15 text-emerald-400 border-emerald-500/25";
    case "Processing":
      return "bg-blue-500/15 text-blue-400 border-blue-500/25";
    case "Under Review":
      return "bg-amber-500/15 text-amber-300 border-amber-500/25";
    default:
      return "bg-white/10 text-white border-white/15";
  }
}

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function WithdrawalTrackerView({
  withdrawals,
  dataMode,
  initialSelectedId,
  onWithdrawalsChange,
}: WithdrawalTrackerViewProps) {
  const { toast } = useToast();

  // Form state
  const [referenceId, setReferenceId] = useState("");
  const [requestType, setRequestType] =
    useState<WithdrawalRequestType>("Consent Withdrawal");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter & selection state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<WithdrawalStatus | "All">(
    "All"
  );
  const [typeFilter, setTypeFilter] = useState<WithdrawalRequestType | "All">(
    "All"
  );
  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelectedId || withdrawals[0]?.id || null
  );
  const [selectedDetail, setSelectedDetail] =
    useState<WithdrawalRequest | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  // Status update form state
  const [nextStatus, setNextStatus] = useState<WithdrawalStatus>("Under Review");
  const [actionNote, setActionNote] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (initialSelectedId) {
      setSelectedId(initialSelectedId);
    }
  }, [initialSelectedId]);

  useEffect(() => {
    let active = true;
    async function loadDetail() {
      if (!selectedId) {
        setSelectedDetail(null);
        return;
      }
      setIsLoadingDetail(true);
      try {
        const res = await getWithdrawalById(selectedId);
        if (!active) return;
        const match =
          res.item || withdrawals.find((w) => w.id === selectedId) || null;
        setSelectedDetail(match);
        if (match) {
          setNextStatus(match.status);
        }
      } finally {
        if (active) setIsLoadingDetail(false);
      }
    }
    loadDetail();
    return () => {
      active = false;
    };
  }, [selectedId, withdrawals]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!referenceId.trim()) {
      setFormError(
        "Please enter a synthetic or demo Reference ID (e.g., DEMO-REF-5201)."
      );
      return;
    }

    setFormError(null);
    setIsSubmitting(true);
    try {
      const res = await createWithdrawal({
        referenceId: referenceId.trim(),
        requestType,
        description: description.trim() || undefined,
      });

      const updated = [res.item, ...withdrawals];
      onWithdrawalsChange(updated);
      setSelectedId(res.item.id);
      setSelectedDetail(res.item);
      setReferenceId("");
      setDescription("");

      toast({
        title: "Withdrawal Request Logged",
        message:
          res.mode === "live"
            ? `${res.item.id} saved via backend API.`
            : `${res.item.id} added to demo preview session (backend DB pending).`,
        variant: "success",
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to create request.";
      setFormError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDetail) return;

    if (nextStatus === selectedDetail.status && !actionNote.trim()) {
      toast({
        title: "No Change Detected",
        message: "Select a new status or enter an action note to append an audit event.",
        variant: "default",
      });
      return;
    }

    setIsUpdating(true);
    try {
      const res = await updateWithdrawalStatus(selectedDetail.id, {
        status: nextStatus,
        note: actionNote.trim() || undefined,
      });

      const nextList = withdrawals.map((w) =>
        w.id === res.item.id ? res.item : w
      );
      onWithdrawalsChange(nextList);
      setSelectedDetail(res.item);
      setActionNote("");

      toast({
        title: "Audit Event Appended",
        message: `${res.item.id} updated to ${res.item.status}.`,
        variant: "success",
      });
    } catch (err) {
      toast({
        title: "Update Failed",
        message:
          err instanceof Error
            ? err.message
            : "Could not update request status.",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const filteredWithdrawals = withdrawals.filter((item) => {
    const matchesStatus =
      statusFilter === "All" || item.status === statusFilter;
    const matchesType =
      typeFilter === "All" || item.requestType === typeFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.id.toLowerCase().includes(q) ||
      item.referenceId.toLowerCase().includes(q) ||
      (item.description || "").toLowerCase().includes(q);
    return matchesStatus && matchesType && matchesQuery;
  });

  const pendingCount = withdrawals.filter(
    (w) => w.status !== "Completed"
  ).length;
  const completedCount = withdrawals.filter(
    (w) => w.status === "Completed"
  ).length;

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 sm:gap-6">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <h1 className="hidden lg:block text-2xl sm:text-3xl font-black text-white tracking-tighter">
              Withdrawal Tracker
            </h1>
            <span
              className={cn(
                "text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border whitespace-nowrap",
                dataMode === "live"
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                  : "bg-amber-500/10 text-amber-300 border-amber-500/20"
              )}
            >
              {dataMode === "live" ? "Database Connected" : "Demo Preview Store"}
            </span>
          </div>
          <p className="text-secondary text-sm">
            Log Consent Withdrawal and Data Deletion requests with an append-only audit trail.
          </p>
        </div>

        <div className="flex items-center justify-around md:justify-start gap-5 glass border-white/10 px-5 py-3.5 rounded-2xl w-full md:w-auto shrink-0">
          <div className="text-center md:text-right">
            <p className="text-[10px] font-bold text-white/35 uppercase tracking-widest">
              Pending
            </p>
            <p className="text-xl font-black text-amber-300">{pendingCount}</p>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div className="text-center md:text-right">
            <p className="text-[10px] font-bold text-white/35 uppercase tracking-widest">
              Completed
            </p>
            <p className="text-xl font-black text-emerald-400">
              {completedCount}
            </p>
          </div>
        </div>
      </div>

      {dataMode === "demo" && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
          <Info className="size-4 text-amber-300 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-100/90 leading-relaxed">
            <strong>Frontend Preview Mode:</strong> Backend endpoints (<code className="text-white">/api/withdrawals</code>) are not yet connected. Records created or updated here live in memory for this preview session—never use real personal data or rely on browser state as a permanent database.
          </p>
        </div>
      )}

      {/* Create Request Form */}
      <div className="glass p-4 sm:p-6 md:p-8 rounded-[1.75rem] sm:rounded-[2.5rem] border-white/5 bg-white/[0.02]">
        <h3 className="text-base sm:text-lg font-bold text-white mb-5 sm:mb-6 flex items-center gap-2">
          <Plus className="size-5 text-emerald-400 shrink-0" /> Create Withdrawal / Deletion Request
        </h3>
        <form onSubmit={handleCreate} className="space-y-5 sm:space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-1">
                Reference ID (Synthetic / Demo) *
              </Label>
              <Input
                value={referenceId}
                onChange={(e) => {
                  setReferenceId(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="e.g., DEMO-REF-5201"
                className="h-12 text-base sm:text-sm bg-black/40 border-white/10 rounded-xl text-white placeholder:text-white/25"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-1">
                Request Type *
              </Label>
              <select
                value={requestType}
                onChange={(e) =>
                  setRequestType(e.target.value as WithdrawalRequestType)
                }
                className="w-full h-12 px-4 bg-black/40 border border-white/10 rounded-xl text-white text-base sm:text-sm focus:outline-none focus:border-white/30"
              >
                <option value="Consent Withdrawal" className="bg-zinc-900">
                  Consent Withdrawal
                </option>
                <option value="Data Deletion" className="bg-zinc-900">
                  Data Deletion
                </option>
              </select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-1">
                Description (Optional)
              </Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief context about the scope of consent withdrawal or data deletion..."
                className="min-h-[88px] text-base sm:text-sm bg-black/40 border-white/10 rounded-xl text-white placeholder:text-white/25 resize-none"
              />
            </div>
          </div>

          {formError && (
            <p className="text-xs text-red-400 font-medium">{formError}</p>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <p className="text-[11px] text-white/40">
              Unique Request ID and submission timestamp are generated automatically.
            </p>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto min-h-[44px] h-11 rounded-xl bg-white text-black hover:bg-white/90 font-black uppercase tracking-widest text-xs px-8"
            >
              {isSubmitting ? "Submitting..." : "Submit Request"}
            </Button>
          </div>
        </form>
      </div>

      {/* Filters + Table + Detail Drawer */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Request Table Column */}
        <div className="xl:col-span-7 space-y-4 min-w-0">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative min-w-0">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-white/30" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Request ID, Reference ID, or notes..."
                className="w-full h-11 min-h-[44px] pl-10 pr-4 bg-white/[0.04] border border-white/10 rounded-xl text-base sm:text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-white/25"
              />
            </div>
            <select
              aria-label="Filter by request type"
              value={typeFilter}
              onChange={(e) =>
                setTypeFilter(e.target.value as WithdrawalRequestType | "All")
              }
              className="w-full sm:w-auto h-11 min-h-[44px] px-3 bg-white/[0.04] border border-white/10 rounded-xl text-sm sm:text-xs font-semibold text-white focus:outline-none"
            >
              <option value="All" className="bg-zinc-900">
                All Types
              </option>
              <option value="Consent Withdrawal" className="bg-zinc-900">
                Consent Withdrawal
              </option>
              <option value="Data Deletion" className="bg-zinc-900">
                Data Deletion
              </option>
            </select>
          </div>

          {/* Status Filter Tabs */}
          <div className="flex flex-wrap gap-2">
            {(["All", ...WITHDRAWAL_STATUSES] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={cn(
                  "px-3.5 py-2 min-h-[36px] rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all",
                  statusFilter === status
                    ? "bg-white text-black border-white"
                    : "bg-white/5 text-white/50 border-white/10 hover:text-white"
                )}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Requests List (Cards on Mobile, Table on sm+) */}
          <div className="glass rounded-[1.5rem] sm:rounded-[2rem] border-white/5 overflow-hidden">
            {filteredWithdrawals.length === 0 ? (
              <div className="p-8 sm:p-12 text-center space-y-3">
                <ClipboardList className="size-8 text-white/20 mx-auto" />
                <p className="text-sm text-secondary">
                  No requests match your current search or filters.
                </p>
              </div>
            ) : (
              <>
                {/* Mobile Card List */}
                <div className="sm:hidden divide-y divide-white/5">
                  {filteredWithdrawals.map((req) => {
                    const isSelected = selectedDetail?.id === req.id;
                    return (
                      <button
                        key={req.id}
                        type="button"
                        onClick={() => setSelectedId(req.id)}
                        className={cn(
                          "w-full text-left p-4 space-y-2 transition-colors",
                          isSelected
                            ? "bg-white/[0.08]"
                            : "hover:bg-white/[0.03]"
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-white font-mono break-all">
                              {req.id}
                            </p>
                            <p className="text-[11px] text-white/75 font-medium mt-0.5 break-words">
                              {req.referenceId}
                            </p>
                          </div>
                          <span
                            className={cn(
                              "inline-flex shrink-0 px-2.5 py-1 rounded-lg border text-[10px] font-bold uppercase tracking-wider whitespace-nowrap",
                              getStatusBadge(req.status)
                            )}
                          >
                            {req.status}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-white/40">
                          <span>{req.requestType}</span>
                          <span>{formatDateTime(req.submittedAt)}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Desktop / Tablet Table */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full min-w-[540px] text-left border-collapse">
                    <thead>
                      <tr className="bg-white/[0.03] border-b border-white/5">
                        <th className="p-4 text-[10px] font-black uppercase tracking-widest text-white/35">
                          Request ID
                        </th>
                        <th className="p-4 text-[10px] font-black uppercase tracking-widest text-white/35">
                          Reference
                        </th>
                        <th className="p-4 text-[10px] font-black uppercase tracking-widest text-white/35">
                          Type
                        </th>
                        <th className="p-4 text-[10px] font-black uppercase tracking-widest text-white/35">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredWithdrawals.map((req) => {
                        const isSelected = selectedDetail?.id === req.id;
                        return (
                          <tr
                            key={req.id}
                            onClick={() => setSelectedId(req.id)}
                            className={cn(
                              "cursor-pointer transition-colors",
                              isSelected
                                ? "bg-white/[0.08]"
                                : "hover:bg-white/[0.03]"
                            )}
                          >
                            <td className="p-4">
                              <p className="text-xs font-bold text-white font-mono">
                                {req.id}
                              </p>
                              <p className="text-[10px] text-white/35 mt-0.5">
                                {formatDateTime(req.submittedAt)}
                              </p>
                            </td>
                            <td className="p-4 text-xs text-white/80 font-medium">
                              {req.referenceId}
                            </td>
                            <td className="p-4 text-xs text-white/60">
                              {req.requestType}
                            </td>
                            <td className="p-4">
                              <span
                                className={cn(
                                  "inline-flex px-2.5 py-1 rounded-lg border text-[10px] font-bold uppercase tracking-wider whitespace-nowrap",
                                  getStatusBadge(req.status)
                                )}
                              >
                                {req.status}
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
        </div>

        {/* Selected Request Details + Immutable Audit Timeline */}
        <div className="xl:col-span-5 min-w-0">
          <AnimatePresence mode="wait">
            {isLoadingDetail ? (
              <div className="glass p-8 sm:p-10 rounded-[1.5rem] sm:rounded-[2rem] border-white/5 flex items-center justify-center gap-3 text-sm text-secondary">
                <RefreshCcw className="size-4 animate-spin" /> Loading record...
              </div>
            ) : selectedDetail ? (
              <motion.div
                key={selectedDetail.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="glass p-4 sm:p-6 md:p-7 rounded-[1.5rem] sm:rounded-[2rem] border-white/10 space-y-5 sm:space-y-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-1">
                      Request Record
                    </p>
                    <h3 className="text-base sm:text-lg font-black text-white font-mono break-all">
                      {selectedDetail.id}
                    </h3>
                    <p className="text-xs text-secondary mt-1 break-words">
                      Ref: {selectedDetail.referenceId} • {selectedDetail.requestType}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Clear selection"
                    onClick={() => setSelectedId(null)}
                    className="p-2 shrink-0 rounded-lg text-white/30 hover:text-white hover:bg-white/10"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "px-3 py-1 rounded-lg border text-[10px] font-black uppercase tracking-widest",
                      getStatusBadge(selectedDetail.status)
                    )}
                  >
                    {selectedDetail.status}
                  </span>
                  <span className="text-[11px] text-white/40 flex items-center gap-1">
                    <Clock className="size-3" /> Submitted{" "}
                    {formatDateTime(selectedDetail.submittedAt)}
                  </span>
                </div>

                {selectedDetail.description && (
                  <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-white/35 flex items-center gap-1.5">
                      <FileText className="size-3" /> Description
                    </p>
                    <p className="text-xs text-white/80 leading-relaxed">
                      {selectedDetail.description}
                    </p>
                  </div>
                )}

                {/* Status Update Form */}
                <form
                  onSubmit={handleUpdateStatus}
                  className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-4"
                >
                  <p className="text-[10px] font-black uppercase tracking-widest text-white/50">
                    Update Status (Appends New Audit Event)
                  </p>
                  <div className="space-y-3">
                    <select
                      aria-label="New status"
                      value={nextStatus}
                      onChange={(e) =>
                        setNextStatus(e.target.value as WithdrawalStatus)
                      }
                      className="w-full h-11 min-h-[44px] px-3 bg-black/50 border border-white/10 rounded-xl text-base sm:text-sm text-white focus:outline-none focus:border-white/30"
                    >
                      {WITHDRAWAL_STATUSES.map((st) => (
                        <option key={st} value={st} className="bg-zinc-900">
                          {st}
                        </option>
                      ))}
                    </select>
                    <Input
                      value={actionNote}
                      onChange={(e) => setActionNote(e.target.value)}
                      placeholder="Optional action note (preserved in audit trail)..."
                      className="h-11 min-h-[44px] bg-black/50 border-white/10 rounded-xl text-base sm:text-xs text-white placeholder:text-white/25"
                    />
                    <Button
                      type="submit"
                      disabled={isUpdating}
                      className="w-full h-11 min-h-[44px] rounded-xl bg-white text-black hover:bg-white/90 font-bold text-xs uppercase tracking-widest"
                    >
                      {isUpdating ? "Appending Event..." : "Save Status Update"}
                    </Button>
                  </div>
                </form>

                {/* Immutable Chronological Audit History */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black uppercase tracking-widest text-white/60 flex items-center gap-2">
                      <History className="size-4 text-emerald-400" /> Audit History (
                      {selectedDetail.auditHistory.length})
                    </h4>
                    <span className="text-[10px] text-white/30 uppercase tracking-wider">
                      Append-Only
                    </span>
                  </div>

                  <div className="space-y-4 border-l border-white/10 pl-4 ml-1.5">
                    {selectedDetail.auditHistory.map((evt, idx) => (
                      <div key={evt.id} className="relative space-y-1">
                        <div
                          className={cn(
                            "absolute -left-[21px] top-1 size-2.5 rounded-full border-2 border-black",
                            idx === selectedDetail.auditHistory.length - 1
                              ? "bg-emerald-400"
                              : "bg-white/40"
                          )}
                        />
                        <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-white">
                          {evt.previousStatus ? (
                            <>
                              <span className="text-white/50">
                                {evt.previousStatus}
                              </span>
                              <ArrowRight className="size-3 text-white/30" />
                              <span>{evt.newStatus}</span>
                            </>
                          ) : (
                            <span className="flex items-center gap-1.5">
                              <CheckCircle2 className="size-3 text-emerald-400" />
                              {evt.newStatus}
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-white/35">
                          {formatDateTime(evt.timestamp)}
                        </p>
                        {evt.note && (
                          <p className="text-xs text-white/65 leading-relaxed pt-0.5">
                            {evt.note}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="glass p-8 sm:p-12 rounded-[1.5rem] sm:rounded-[2rem] border-white/5 text-center space-y-3">
                <History className="size-8 text-white/20 mx-auto" />
                <p className="text-sm text-secondary">
                  Select a request to inspect details, update status, and review its immutable audit history.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
