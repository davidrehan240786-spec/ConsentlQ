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
  Mail,
  Copy,
  Check,
  CalendarClock,
  Send,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/lib/toast-context";
import {
  createWithdrawal,
  getWithdrawalById,
  updateWithdrawalStatus,
} from "@/lib/api";
import {
  WITHDRAWAL_STATUSES,
  formatWithdrawalDisplayId,
  type WithdrawalPrefill,
  type WithdrawalRequest,
  type WithdrawalRequestType,
  type WithdrawalStatus,
} from "@/lib/consent-types";
import {
  RESPONSE_PERIOD_LIMITATION_NOTE,
  RESPONSE_PERIOD_PRESETS,
  MIN_RESPONSE_PERIOD_DAYS,
  MAX_RESPONSE_PERIOD_DAYS,
  gmailComposeLink,
  generateWithdrawalLetter,
  getDeadlineCountdown,
  getStoredResponsePeriodDays,
  isValidRecipientEmail,
  setStoredResponsePeriodDays,
  type DeadlineCountdownInfo,
} from "@/lib/withdrawal-utils";

interface WithdrawalTrackerViewProps {
  withdrawals: WithdrawalRequest[];
  dataMode: "live" | "demo";
  initialSelectedId?: string | null;
  prefill?: WithdrawalPrefill | null;
  onPrefillConsumed?: () => void;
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

function formatShortDate(date: Date | null): string {
  if (!date || Number.isNaN(date.getTime())) return "N/A";
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getCountdownBadgeClass(state: DeadlineCountdownInfo["state"]): string {
  switch (state) {
    case "completed":
      return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    case "overdue":
      return "bg-red-500/15 text-red-300 border-red-500/30";
    case "due_today":
      return "bg-amber-500/15 text-amber-300 border-amber-500/30";
    default:
      return "bg-white/[0.06] text-white/75 border-white/15";
  }
}

interface EmailHandoffRecord {
  status: "initiated" | "confirmed";
  recipient: string;
  recordedInAudit?: boolean;
}

type DetailTab = "details" | "letter" | "audit";

export function WithdrawalTrackerView({
  withdrawals,
  dataMode,
  initialSelectedId,
  prefill,
  onPrefillConsumed,
  onWithdrawalsChange,
}: WithdrawalTrackerViewProps) {
  const { user } = useAuth();
  const { toast } = useToast();

  // Deadline tracking state
  const [responsePeriodDays, setResponsePeriodDays] = useState<number>(() =>
    getStoredResponsePeriodDays()
  );
  const [isCustomPeriod, setIsCustomPeriod] = useState<boolean>(
    () =>
      !RESPONSE_PERIOD_PRESETS.includes(
        getStoredResponsePeriodDays() as (typeof RESPONSE_PERIOD_PRESETS)[number]
      )
  );
  const [activeDetailTab, setActiveDetailTab] = useState<DetailTab>("details");

  // Letter & email handoff state
  const [companyName, setCompanyName] = useState("");
  const [recipientEmail, setRecipientEmail] = useState(
    () => prefill?.recipientEmail || ""
  );
  const [emailError, setEmailError] = useState<string | null>(null);
  const [copiedLetter, setCopiedLetter] = useState(false);
  const [isConfirmingEmail, setIsConfirmingEmail] = useState(false);
  const [emailHandoffById, setEmailHandoffById] = useState<
    Record<string, EmailHandoffRecord>
  >({});

  // Form state
  const [isCreateOpen, setIsCreateOpen] = useState(true);
  const [referenceId, setReferenceId] = useState("");
  const [requestType, setRequestType] = useState<WithdrawalRequestType>(
    () => prefill?.requestType || "Consent Withdrawal"
  );
  const [description, setDescription] = useState(
    () => prefill?.description || ""
  );
  const [prefillContext, setPrefillContext] = useState<{
    sourceRiskTitle?: string;
    recipientEmail?: string;
  } | null>(() =>
    prefill
      ? {
          sourceRiskTitle: prefill.sourceRiskTitle,
          recipientEmail: prefill.recipientEmail,
        }
      : null
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFillSampleRequest = () => {
    setReferenceId("CW-2026-5201");
    setRequestType("Consent Withdrawal");
    setDescription("Request to withdraw marketing and promotional email consent.");
    setFormError(null);
  };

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
    useState<WithdrawalRequest | null>(() => {
      const targetId = initialSelectedId || withdrawals[0]?.id || null;
      return targetId
        ? withdrawals.find((w) => w.id === targetId) || null
        : null;
    });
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

  useEffect(() => {
    setEmailError(null);
    setCopiedLetter(false);
  }, [selectedId]);

  useEffect(() => {
    if (!prefill) return;
    setIsCreateOpen(true);
    setRequestType(prefill.requestType);
    setDescription(prefill.description);
    setRecipientEmail(prefill.recipientEmail || "");
    setPrefillContext({
      sourceRiskTitle: prefill.sourceRiskTitle,
      recipientEmail: prefill.recipientEmail,
    });
    setFormError(null);
    onPrefillConsumed?.();
  }, [prefill, onPrefillConsumed]);

  const handleResponsePeriodChange = (nextDays: number) => {
    const saved = setStoredResponsePeriodDays(nextDays);
    setResponsePeriodDays(saved);
  };

  const generatedLetter = selectedDetail
    ? generateWithdrawalLetter({
        request: selectedDetail,
        companyName,
        userName: user?.name,
        userEmail: user?.email,
      })
    : null;

  const selectedCountdown = selectedDetail
    ? getDeadlineCountdown(selectedDetail, responsePeriodDays)
    : null;

  const activeHandoff = selectedDetail
    ? emailHandoffById[selectedDetail.id]
    : undefined;

  const handleCopyLetter = async () => {
    if (!generatedLetter) return;
    try {
      await navigator.clipboard.writeText(generatedLetter.body);
      setCopiedLetter(true);
      toast({
        title: "Letter Copied",
        message: "Formal request letter copied to your clipboard.",
        variant: "success",
      });
      setTimeout(() => setCopiedLetter(false), 2000);
    } catch {
      toast({
        title: "Copy Failed",
        message: "Could not access clipboard. Select and copy the letter text manually.",
        variant: "destructive",
      });
    }
  };

  const handleSendViaEmail = () => {
    if (!selectedDetail || !generatedLetter) return;
    if (!isValidRecipientEmail(recipientEmail)) {
      setEmailError(
        "Enter a valid company privacy contact email address to open your email client."
      );
      return;
    }

    setEmailError(null);
    const trimmedRecipient = recipientEmail.trim();
    const url = gmailComposeLink(
      trimmedRecipient,
      generatedLetter.subject,
      generatedLetter.body
    );

    window.open(url, "_blank", "noopener,noreferrer");

    setEmailHandoffById((prev) => ({
      ...prev,
      [selectedDetail.id]: {
        status: "initiated",
        recipient: trimmedRecipient,
      },
    }));

    toast({
      title: "Email Handoff Initiated",
      message: `Opened Gmail compose for ${trimmedRecipient}. Confirm after sending to record it in the audit trail.`,
      variant: "default",
    });
  };

  const handleConfirmEmailSent = async () => {
    if (!selectedDetail) return;
    const handoff = emailHandoffById[selectedDetail.id];
    if (!handoff) return;

    const note = `User-confirmed email sent to ${handoff.recipient} (Ref: ${selectedDetail.referenceId}).`;

    if (selectedDetail.status === "Completed") {
      setEmailHandoffById((prev) => ({
        ...prev,
        [selectedDetail.id]: {
          ...handoff,
          status: "confirmed",
          recordedInAudit: false,
        },
      }));
      toast({
        title: "Email Marked Sent",
        message:
          "Confirmed locally. Completed requests have an immutable audit history and cannot accept new audit events.",
        variant: "default",
      });
      return;
    }

    setIsConfirmingEmail(true);
    try {
      const res = await updateWithdrawalStatus(selectedDetail.id, {
        status: selectedDetail.status,
        note,
      });

      const nextList = withdrawals.map((w) =>
        w.id === res.item.id ? res.item : w
      );
      onWithdrawalsChange(nextList);
      setSelectedDetail(res.item);
      setEmailHandoffById((prev) => ({
        ...prev,
        [selectedDetail.id]: {
          ...handoff,
          status: "confirmed",
          recordedInAudit: true,
        },
      }));

      toast({
        title: "Email Confirmation Recorded",
        message: `Confirmed email sent to ${handoff.recipient} in audit history.`,
        variant: "success",
      });
    } catch (err) {
      toast({
        title: "Could Not Record Confirmation",
        message:
          err instanceof Error
            ? err.message
            : "Failed to record email confirmation in audit history.",
        variant: "destructive",
      });
    } finally {
      setIsConfirmingEmail(false);
    }
  };

  const handleDismissHandoff = () => {
    if (!selectedDetail) return;
    setEmailHandoffById((prev) => {
      const next = { ...prev };
      delete next[selectedDetail.id];
      return next;
    });
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!referenceId.trim()) {
      setFormError(
        "Please enter a Reference ID (e.g., CW-2026-5201)."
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
      setIsCreateOpen(false);

      toast({
        title: "Withdrawal Request Logged",
        message:
          res.mode === "live"
            ? `${res.item.id} saved via backend API.`
            : `${res.item.id} saved to browser storage.`,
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

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== "All" ||
    typeFilter !== "All";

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
            <h1 className="hidden lg:block text-2xl sm:text-3xl font-semibold text-white tracking-tighter">
              Withdrawal Tracker
            </h1>
            <span
              className={cn(
                "text-[10px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full border whitespace-nowrap",
                dataMode === "live"
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                  : "bg-amber-500/10 text-amber-300 border-amber-500/20"
              )}
            >
              {dataMode === "live" ? "Database Connected" : "Browser Storage"}
            </span>
          </div>
          <p className="text-secondary text-sm">
            Log Consent Withdrawal and Data Deletion requests with an append-only audit trail.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto shrink-0">
          <div className="flex flex-wrap items-center gap-2 glass border-white/10 rounded-xl px-3 py-2 min-h-[44px]">
            <CalendarClock className="size-3.5 text-white/50 shrink-0" />
            <label
              htmlFor="tracker-response-period"
              className="text-xs font-medium text-white/60 whitespace-nowrap"
            >
              Response Period
            </label>
            <select
              id="tracker-response-period"
              aria-label="Response deadline period"
              value={isCustomPeriod ? "custom" : String(responsePeriodDays)}
              onChange={(e) => {
                if (e.target.value === "custom") {
                  setIsCustomPeriod(true);
                } else {
                  setIsCustomPeriod(false);
                  handleResponsePeriodChange(Number(e.target.value));
                }
              }}
              className="bg-black/60 border border-white/10 rounded-lg px-2 py-1 text-xs font-semibold text-white focus:outline-none focus:border-white/30 cursor-pointer"
            >
              {RESPONSE_PERIOD_PRESETS.map((days) => (
                <option key={days} value={days} className="bg-zinc-900">
                  {days} days
                </option>
              ))}
              <option value="custom" className="bg-zinc-900">
                Custom
              </option>
            </select>
            {isCustomPeriod && (
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  aria-label="Custom response period days"
                  min={MIN_RESPONSE_PERIOD_DAYS}
                  max={MAX_RESPONSE_PERIOD_DAYS}
                  value={responsePeriodDays}
                  onChange={(e) => {
                    const parsed = Number(e.target.value);
                    if (!Number.isNaN(parsed) && parsed > 0) {
                      handleResponsePeriodChange(parsed);
                    }
                  }}
                  className="w-14 h-7 bg-black/60 border border-white/15 rounded-lg px-1.5 text-xs font-semibold text-white text-center tabular-nums focus:outline-none focus:border-white/35"
                />
                <span className="text-[11px] text-white/50">days</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 glass border-white/10 px-4 py-2.5 rounded-xl flex-1 sm:flex-initial justify-between">
            <div className="flex-1 md:flex-initial text-center md:text-right px-3 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20">
              <p className="text-[10px] font-semibold text-amber-300/80 uppercase tracking-wider">
                Pending
              </p>
              <p className="text-lg font-semibold text-amber-300 tabular-nums leading-tight">
                {pendingCount}
              </p>
            </div>
            <div className="flex-1 md:flex-initial text-center md:text-right px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <p className="text-[10px] font-semibold text-emerald-400/80 uppercase tracking-wider">
                Completed
              </p>
              <p className="text-lg font-semibold text-emerald-400 tabular-nums leading-tight">
                {completedCount}
              </p>
            </div>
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
      <div className="glass p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-2xl border-white/5 bg-white/[0.02]">
        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-3",
            isCreateOpen && "mb-5 sm:mb-6"
          )}
        >
          <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <Plus className="size-5 text-emerald-400 shrink-0" /> Create Withdrawal / Deletion Request
          </h3>
          {isCreateOpen ? (
            <Button
              type="button"
              variant="outline"
              onClick={handleFillSampleRequest}
              disabled={isSubmitting}
              className="rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold min-h-[36px] h-9 px-3.5 text-white/80"
            >
              Fill Sample Request
            </Button>
          ) : (
            <Button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="rounded-xl bg-white text-black hover:bg-white/90 text-xs font-semibold uppercase tracking-widest min-h-[38px] h-9 px-4 gap-1.5"
            >
              <Plus className="size-3.5" /> New Request
            </Button>
          )}
        </div>
        {isCreateOpen && (
        <form onSubmit={handleCreate} className="space-y-5 sm:space-y-6">
          {prefillContext && (
            <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/15 flex items-start justify-between gap-3">
              <div className="space-y-0.5 text-xs">
                <p className="font-bold text-white">
                  Prefilled from Risk Finding
                  {prefillContext.sourceRiskTitle
                    ? `: ${prefillContext.sourceRiskTitle}`
                    : ""}
                </p>
                <p className="text-white/60">
                  {prefillContext.recipientEmail
                    ? `Detected privacy contact (${prefillContext.recipientEmail}) prefilled for email handoff.`
                    : "No contact email detected in policy—you can enter one manually in the letter panel."}
                </p>
              </div>
              <button
                type="button"
                aria-label="Dismiss prefill notice"
                onClick={() => setPrefillContext(null)}
                className="p-1 rounded-lg text-white/40 hover:text-white hover:bg-white/10 shrink-0"
              >
                <X className="size-3.5" />
              </button>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <div className="space-y-2">
              <Label
                htmlFor="withdrawal-reference-id"
                className="text-[10px] font-semibold uppercase tracking-widest text-white/40 ml-1"
              >
                Reference ID (Synthetic) *
              </Label>
              <Input
                id="withdrawal-reference-id"
                value={referenceId}
                onChange={(e) => {
                  setReferenceId(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="e.g., CW-2026-5201"
                className="h-12 text-base sm:text-sm bg-black/40 border-white/10 rounded-xl text-white placeholder:text-white/25"
              />
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="withdrawal-request-type"
                className="text-[10px] font-semibold uppercase tracking-widest text-white/40 ml-1"
              >
                Request Type *
              </Label>
              <select
                id="withdrawal-request-type"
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
              <Label
                htmlFor="withdrawal-description"
                className="text-[10px] font-semibold uppercase tracking-widest text-white/40 ml-1"
              >
                Description (Optional)
              </Label>
              <Textarea
                id="withdrawal-description"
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
              className="w-full sm:w-auto min-h-[44px] h-11 rounded-xl bg-white text-black hover:bg-white/90 font-semibold uppercase tracking-widest text-xs px-8"
            >
              {isSubmitting ? "Submitting..." : "Submit Request"}
            </Button>
          </div>
        </form>
        )}
      </div>

      {/* Filters + Table + Detail Drawer */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Request Table Column */}
        <div className="xl:col-span-7 xl:sticky xl:top-6 xl:self-start space-y-4 min-w-0">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative min-w-0">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-white/30" />
              <input
                type="text"
                aria-label="Search withdrawal requests"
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

          {/* Status Filter Tabs (single unbroken row) */}
          <div className="flex flex-nowrap gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {(["All", ...WITHDRAWAL_STATUSES] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={cn(
                  "px-3.5 py-2 min-h-[36px] rounded-lg text-[11px] font-semibold border transition-colors whitespace-nowrap shrink-0",
                  statusFilter === status
                    ? "bg-white text-black border-white"
                    : "bg-white/[0.04] text-white/60 border-white/10 hover:text-white hover:border-white/20"
                )}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Requests List (Cards on Mobile, Table on sm+) */}
          <div className="glass rounded-xl sm:rounded-2xl border-white/5 overflow-hidden">
            {filteredWithdrawals.length === 0 ? (
              <div className="p-8 sm:p-12 text-center space-y-3">
                <ClipboardList className="size-8 text-white/20 mx-auto" />
                <p className="text-sm text-secondary">
                  {withdrawals.length === 0 && !hasActiveFilters
                    ? "No withdrawal requests logged yet."
                    : "No requests match your current search or filters."}
                </p>
              </div>
            ) : (
              <>
                {/* Mobile Card List */}
                <div className="sm:hidden divide-y divide-white/5">
                  {filteredWithdrawals.map((req) => {
                    const isSelected = selectedDetail?.id === req.id;
                    const countdown = getDeadlineCountdown(
                      req,
                      responsePeriodDays
                    );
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
                              {formatWithdrawalDisplayId(req)}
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
                          <span
                            className={cn(
                              "inline-flex px-2 py-0.5 rounded-md border text-[10px] font-semibold",
                              getCountdownBadgeClass(countdown.state)
                            )}
                          >
                            {countdown.label}
                          </span>
                          <span>{formatDateTime(req.submittedAt)}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Desktop / Tablet Table */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full min-w-[600px] text-left border-collapse">
                    <thead>
                      <tr className="bg-white/[0.03] border-b border-white/5">
                        <th className="p-4 text-[10px] font-semibold uppercase tracking-widest text-white/35">
                          Request ID
                        </th>
                        <th className="p-4 text-[10px] font-semibold uppercase tracking-widest text-white/35">
                          Reference
                        </th>
                        <th className="p-4 text-[10px] font-semibold uppercase tracking-widest text-white/35">
                          Type
                        </th>
                        <th className="p-4 text-[10px] font-semibold uppercase tracking-widest text-white/35">
                          Deadline
                        </th>
                        <th className="p-4 text-[10px] font-semibold uppercase tracking-widest text-white/35">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredWithdrawals.map((req) => {
                        const isSelected = selectedDetail?.id === req.id;
                        const countdown = getDeadlineCountdown(
                          req,
                          responsePeriodDays
                        );
                        return (
                          <tr
                            key={req.id}
                            tabIndex={0}
                            onClick={() => setSelectedId(req.id)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setSelectedId(req.id);
                              }
                            }}
                            className={cn(
                              "cursor-pointer transition-colors focus:outline-none focus:bg-white/[0.06]",
                              isSelected
                                ? "bg-white/[0.08]"
                                : "hover:bg-white/[0.03]"
                            )}
                          >
                            <td className="p-4">
                              <p className="text-xs font-bold text-white font-mono">
                                {formatWithdrawalDisplayId(req)}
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
                                  "inline-flex px-2.5 py-1 rounded-lg border text-[10px] font-semibold whitespace-nowrap",
                                  getCountdownBadgeClass(countdown.state)
                                )}
                              >
                                {countdown.label}
                              </span>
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
              <div className="glass p-8 sm:p-10 rounded-xl sm:rounded-2xl border-white/5 flex items-center justify-center gap-3 text-sm text-secondary">
                <RefreshCcw className="size-4 animate-spin" /> Loading record...
              </div>
            ) : selectedDetail ? (
              <motion.div
                key={selectedDetail.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="glass p-4 sm:p-6 md:p-7 rounded-xl sm:rounded-2xl border-white/10 space-y-5 sm:space-y-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-1">
                      Request Record
                    </p>
                    <h3 className="text-base sm:text-lg font-semibold text-white font-mono break-all">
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
                      "px-2.5 py-1 rounded-lg border text-[11px] font-semibold",
                      getStatusBadge(selectedDetail.status)
                    )}
                  >
                    {selectedDetail.status}
                  </span>
                  <span className="text-[11px] text-white/45 flex items-center gap-1">
                    <Clock className="size-3" /> Submitted{" "}
                    {formatDateTime(selectedDetail.submittedAt)}
                  </span>
                </div>

                {/* Request Record Tabs */}
                <div
                  role="tablist"
                  aria-label="Request record sections"
                  className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-black/40 border border-white/10"
                >
                  {(
                    [
                      { id: "details", label: "Details & Status" },
                      { id: "letter", label: "Request Letter" },
                      {
                        id: "audit",
                        label: `Audit History (${selectedDetail.auditHistory.length})`,
                      },
                    ] as const
                  ).map((tab) => {
                    const isActive = activeDetailTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        role="tab"
                        type="button"
                        aria-selected={isActive}
                        onClick={() => setActiveDetailTab(tab.id)}
                        className={cn(
                          "px-2 py-2 rounded-lg text-[11px] font-semibold transition-colors text-center leading-tight",
                          isActive
                            ? "bg-white text-black"
                            : "text-white/55 hover:text-white hover:bg-white/[0.06]"
                        )}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Tab 1: Details & Status */}
                {activeDetailTab === "details" && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-black/40 border border-white/[0.08] space-y-1.5">
                      <p className="text-[11px] font-medium text-white/45 flex items-center gap-1.5">
                        <FileText className="size-3.5" /> Description
                      </p>
                      <p className="text-xs text-white/80 leading-relaxed">
                        {selectedDetail.description?.trim() ||
                          "No description provided for this request."}
                      </p>
                    </div>

                    {/* Expected Response Deadline */}
                    {selectedCountdown && (
                      <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.08] space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-white/75 flex items-center gap-1.5">
                            <CalendarClock className="size-3.5 text-white/55" />{" "}
                            Expected Response Deadline
                          </p>
                          <span
                            className={cn(
                              "inline-flex px-2.5 py-0.5 rounded-lg border text-[11px] font-semibold",
                              getCountdownBadgeClass(selectedCountdown.state)
                            )}
                          >
                            {selectedCountdown.label}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="text-white/55">
                            Expected Due Date ({responsePeriodDays}-day period)
                          </span>
                          <span className="font-semibold text-white tabular-nums">
                            {formatShortDate(selectedCountdown.dueDate)}
                          </span>
                        </div>
                        <p className="text-[11px] text-white/40 leading-relaxed">
                          {RESPONSE_PERIOD_LIMITATION_NOTE}
                        </p>
                      </div>
                    )}

                    {/* Status Update Form */}
                    <form
                      onSubmit={handleUpdateStatus}
                      className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.08] space-y-3"
                    >
                      <p className="text-xs font-semibold text-white/75">
                        Update Status (Appends New Audit Event)
                      </p>
                      <div className="space-y-3">
                        <select
                          aria-label="New status"
                          value={nextStatus}
                          onChange={(e) =>
                            setNextStatus(e.target.value as WithdrawalStatus)
                          }
                          className="w-full h-10 min-h-[40px] px-3 bg-black/50 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-white/30"
                        >
                          {WITHDRAWAL_STATUSES.map((st) => (
                            <option key={st} value={st} className="bg-zinc-900">
                              {st}
                            </option>
                          ))}
                        </select>
                        <Input
                          aria-label="Optional action note"
                          value={actionNote}
                          onChange={(e) => setActionNote(e.target.value)}
                          placeholder="Optional action note (preserved in audit trail)"
                          className="h-10 min-h-[40px] bg-black/50 border-white/10 rounded-lg text-xs text-white placeholder:text-white/25"
                        />
                        <Button
                          type="submit"
                          disabled={isUpdating}
                          className="w-full h-10 min-h-[40px] rounded-lg bg-white text-black hover:bg-zinc-200 font-semibold text-xs"
                        >
                          {isUpdating ? "Appending Event..." : "Save Status Update"}
                        </Button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Tab 2: Request Letter */}
                {activeDetailTab === "letter" && generatedLetter && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label
                          htmlFor="letter-company-name"
                          className="text-xs font-medium text-white/55"
                        >
                          Company Name
                        </Label>
                        <Input
                          id="letter-company-name"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          placeholder="e.g., Acme Corp"
                          className="h-10 bg-black/50 border-white/10 rounded-lg text-xs text-white placeholder:text-white/25"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label
                          htmlFor="letter-recipient-email"
                          className="text-xs font-medium text-white/55"
                        >
                          Privacy Contact Email
                        </Label>
                        <Input
                          id="letter-recipient-email"
                          type="email"
                          value={recipientEmail}
                          onChange={(e) => {
                            setRecipientEmail(e.target.value);
                            if (emailError) setEmailError(null);
                          }}
                          placeholder="privacy@company.com"
                          className="h-10 bg-black/50 border-white/10 rounded-lg text-xs text-white placeholder:text-white/25"
                        />
                      </div>
                    </div>

                    {emailError && (
                      <p className="text-xs text-red-400 font-medium" role="alert">
                        {emailError}
                      </p>
                    )}

                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-white/55 flex items-center gap-1.5">
                        <Mail className="size-3.5 text-white/45" /> Formal Request Letter
                      </p>
                      <pre
                        aria-label="Generated withdrawal letter"
                        className="p-4 rounded-xl bg-black/50 border border-white/10 text-xs text-white/85 whitespace-pre-wrap font-sans leading-relaxed"
                      >
                        {generatedLetter.body}
                      </pre>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleCopyLetter}
                        className="flex-1 h-10 rounded-lg border-white/15 bg-white/[0.04] hover:bg-white/[0.08] text-xs font-semibold text-white gap-2"
                      >
                        {copiedLetter ? (
                          <>
                            <Check className="size-3.5 text-emerald-400" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="size-3.5" /> Copy Letter
                          </>
                        )}
                      </Button>
                      <Button
                        type="button"
                        onClick={handleSendViaEmail}
                        className="flex-1 h-10 rounded-lg bg-white text-black hover:bg-zinc-200 text-xs font-semibold gap-2"
                      >
                        <Send className="size-3.5" /> Send via Email
                      </Button>
                    </div>

                    {activeHandoff?.status === "initiated" && (
                      <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 space-y-3">
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-amber-300">
                            Email Handoff Initiated
                          </p>
                          <p className="text-xs text-amber-100/85 leading-relaxed">
                            Opened Gmail compose for{" "}
                            <span className="font-semibold text-white">
                              {activeHandoff.recipient}
                            </span>
                            . ConsentIQ cannot verify email delivery automatically—confirm below only after you have sent the message.
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            type="button"
                            onClick={handleConfirmEmailSent}
                            disabled={isConfirmingEmail}
                            className="h-9 px-3.5 rounded-lg bg-emerald-500 text-black hover:bg-emerald-400 text-xs font-semibold"
                          >
                            {isConfirmingEmail
                              ? "Recording..."
                              : "Confirm Email Sent"}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={handleDismissHandoff}
                            disabled={isConfirmingEmail}
                            className="h-9 px-3.5 rounded-lg border-white/15 bg-transparent hover:bg-white/10 text-xs font-medium text-white/75"
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}

                    {activeHandoff?.status === "confirmed" && (
                      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-start gap-2.5">
                        <CheckCircle2 className="size-4 text-emerald-400 shrink-0 mt-0.5" />
                        <p className="text-xs text-emerald-200/90 leading-relaxed">
                          <span className="font-semibold text-emerald-300">
                            User-Confirmed Email Sent:
                          </span>{" "}
                          Confirmed sent to {activeHandoff.recipient}
                          {activeHandoff.recordedInAudit
                            ? " and recorded in audit history."
                            : " (audit history unchanged because request is Completed)."}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Tab 3: Audit History */}
                {activeDetailTab === "audit" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-semibold text-white/75 flex items-center gap-2">
                        <History className="size-4 text-emerald-400" /> Audit History (
                        {selectedDetail.auditHistory.length})
                      </h4>
                      <span className="text-[11px] text-white/40">
                        Append-only
                      </span>
                    </div>

                    {selectedDetail.auditHistory.length === 0 ? (
                      <div className="p-6 rounded-xl bg-black/40 border border-white/[0.08] text-center">
                        <p className="text-xs text-secondary">
                          No audit events recorded yet.
                        </p>
                      </div>
                    ) : (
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
                            <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-white">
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
                            <p className="text-[11px] text-white/40 tabular-nums">
                              {formatDateTime(evt.timestamp)}
                            </p>
                            {evt.note && (
                              <p className="text-xs text-white/70 leading-relaxed pt-0.5">
                                {evt.note}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            ) : (
              <div className="glass p-8 sm:p-12 rounded-xl sm:rounded-2xl border-white/5 text-center space-y-3">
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
