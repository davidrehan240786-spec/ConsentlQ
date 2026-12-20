import * as React from "react";
import { useState, useRef, useEffect } from "react";
import {
  Upload,
  FileText,
  AlertTriangle,
  ShieldCheck,
  Info,
  RefreshCcw,
  X,
  Sparkles,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  HelpCircle,
  RotateCcw,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useToast } from "@/lib/toast-context";
import { analyzePolicy } from "@/lib/api";
import {
  AI_SCREENING_DISCLAIMER,
  SAMPLE_PRIVACY_POLICY,
} from "@/lib/mock-data";
import {
  buildRiskWithdrawalPrefill,
  collectAnalysisTextSources,
  extractPrioritizedContactEmail,
} from "@/lib/withdrawal-utils";
import type {
  PolicyAnalysisResult,
  RiskSeverity,
  WithdrawalPrefill,
} from "@/lib/consent-types";

interface PolicyAnalysisViewProps {
  latestResult: PolicyAnalysisResult | null;
  history: PolicyAnalysisResult[];
  focusTab?: "all" | "risks";
  initialSelectedId?: string | null;
  onAnalysisComplete: (result: PolicyAnalysisResult) => void;
  onCreateWithdrawalFromRisk?: (prefill: WithdrawalPrefill) => void;
}

type ResultTab = "summary" | "clauses" | "risks" | "missing";

const SEVERITY_ORDER: RiskSeverity[] = [
  "High",
  "Medium",
  "Low",
  "Informational",
];

function getSeverityBadge(severity: RiskSeverity): string {
  switch (severity) {
    case "High":
      return "bg-red-500/15 text-red-400 border-red-500/25";
    case "Medium":
      return "bg-amber-500/15 text-amber-300 border-amber-500/25";
    case "Low":
      return "bg-blue-500/15 text-blue-400 border-blue-500/25";
    default:
      return "bg-white/10 text-zinc-300 border-white/15";
  }
}

function getSeverityCardBorder(severity: RiskSeverity): string {
  switch (severity) {
    case "High":
      return "border-red-500/20 bg-red-500/[0.04]";
    case "Medium":
      return "border-amber-500/20 bg-amber-500/[0.04]";
    case "Low":
      return "border-blue-500/20 bg-blue-500/[0.04]";
    default:
      return "border-white/10 bg-white/[0.02]";
  }
}

function formatAnalyzedTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Screening Complete";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function PolicyAnalysisView({
  latestResult,
  history,
  focusTab = "all",
  initialSelectedId,
  onAnalysisComplete,
  onCreateWithdrawalFromRisk,
}: PolicyAnalysisViewProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inputSectionRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const [policyText, setPolicyText] = useState("");
  const [analyzedSourceText, setAnalyzedSourceText] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);
  const [activeResult, setActiveResult] = useState<PolicyAnalysisResult | null>(
    () =>
      (initialSelectedId
        ? history.find((item) => item.id === initialSelectedId)
        : null) || latestResult
  );
  const [activeTab, setActiveTab] = useState<ResultTab>(
    focusTab === "risks" ? "risks" : "summary"
  );
  const [severityFilter, setSeverityFilter] = useState<RiskSeverity | "All">(
    "All"
  );

  useEffect(() => {
    if (latestResult && !activeResult) {
      setActiveResult(latestResult);
    } else if (!latestResult && history.length === 0 && activeResult?.dataMode === "demo") {
      setActiveResult(null);
    }
  }, [latestResult, history.length, activeResult]);

  useEffect(() => {
    if (initialSelectedId) {
      const matched = history.find((item) => item.id === initialSelectedId);
      if (matched) {
        setActiveResult(matched);
        setActiveTab(focusTab === "risks" ? "risks" : "summary");
        setSeverityFilter("All");
      }
    }
  }, [initialSelectedId, history, focusTab]);

  useEffect(() => {
    if (focusTab === "risks") {
      setActiveTab("risks");
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [focusTab]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    const isText =
      file.type === "text/plain" || file.name.toLowerCase().endsWith(".txt");

    if (!isPdf && !isText) {
      setErrorMsg("Please upload a PDF (.pdf) or plain text (.txt) policy file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg("File exceeds the 10 MB limit. Please upload a smaller document.");
      return;
    }

    setErrorMsg(null);
    setSelectedFile(file);

    if (isText) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setPolicyText(reader.result);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleLoadSample = () => {
    setPolicyText(SAMPLE_PRIVACY_POLICY);
    setSelectedFile(null);
    setErrorMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClear = () => {
    setPolicyText("");
    setSelectedFile(null);
    setErrorMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleReanalyze = () => {
    inputSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    textareaRef.current?.focus();
  };

  const handleSelectRiskCard = (sev: RiskSeverity) => {
    setSeverityFilter(sev);
    setActiveTab("risks");
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleAnalyze = async () => {
    if (!policyText.trim() && !selectedFile) {
      setErrorMsg(
        "Paste privacy policy text or attach a PDF/TXT document before running analysis."
      );
      return;
    }

    setErrorMsg(null);
    setNoticeMsg(null);
    setIsAnalyzing(true);

    try {
      let sourceSnapshot = policyText;
      if (
        !sourceSnapshot.trim() &&
        selectedFile &&
        (selectedFile.type === "text/plain" ||
          selectedFile.name.toLowerCase().endsWith(".txt"))
      ) {
        try {
          sourceSnapshot = await selectedFile.text();
        } catch {
          sourceSnapshot = "";
        }
      }

      const response = await analyzePolicy({
        policyText,
        file: selectedFile,
      });

      setAnalyzedSourceText(sourceSnapshot);
      setActiveResult(response.result);
      setActiveTab("summary");
      setSeverityFilter("All");
      onAnalysisComplete(response.result);

      if (response.notice) {
        setNoticeMsg(response.notice);
        toast({
          title: "Analysis Notice",
          message: response.notice,
          variant: "default",
        });
      } else {
        toast({
          title: "Screening Complete",
          message: "Structured summary, clauses, and risk observations are ready.",
          variant: "success",
        });
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to analyse policy right now. Please try again.";
      setErrorMsg(message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const wordCount = policyText.trim()
    ? policyText.trim().split(/\s+/).filter(Boolean).length
    : 0;
  const charCount = policyText.length;

  const riskSummaryCounts = activeResult
    ? SEVERITY_ORDER.reduce(
        (acc, sev) => {
          acc[sev] = activeResult.risks.filter((r) => r.severity === sev).length;
          return acc;
        },
        {} as Record<RiskSeverity, number>
      )
    : null;

  const filteredRisks = activeResult
    ? activeResult.risks.filter(
        (r) => severityFilter === "All" || r.severity === severityFilter
      )
    : [];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Compact Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="hidden lg:block text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Policy Analysis
          </h1>
          <p className="text-secondary text-sm">
            Translate privacy policies into plain-language clauses, risk findings, and missing disclosure checks.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Main Input & Results Column */}
        <div className="lg:col-span-2 space-y-6 min-w-0">
          {/* Input Card */}
          <div
            ref={inputSectionRef}
            className="glass p-4 sm:p-6 md:p-8 rounded-[1.75rem] sm:rounded-[2.5rem] border-white/5 bg-white/[0.02] relative overflow-hidden scroll-mt-24"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 sm:mb-5">
              <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                <FileText className="size-5 text-secondary shrink-0" /> Privacy Policy Input
              </h3>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleLoadSample}
                  disabled={isAnalyzing}
                  className="flex-1 sm:flex-initial rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold min-h-[40px] h-10 px-4 text-white justify-center"
                >
                  <Sparkles className="size-3.5 mr-2 shrink-0" /> Load Sample Policy
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClear}
                  disabled={isAnalyzing || (!policyText && !selectedFile)}
                  className="rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold min-h-[40px] h-10 px-3.5 text-white/80 disabled:opacity-40 justify-center"
                >
                  Clear
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              <textarea
                ref={textareaRef}
                value={policyText}
                onChange={(e) => {
                  setPolicyText(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="Paste the full privacy policy or relevant consent clauses here..."
                className="w-full h-44 sm:h-52 bg-black/40 border border-white/10 rounded-2xl p-4 sm:p-5 text-white text-base sm:text-sm leading-relaxed focus:outline-none focus:border-white/30 transition-all resize-y placeholder:text-white/25"
              />

              {selectedFile && (
                <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="size-4 text-blue-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">
                        {selectedFile.name}
                      </p>
                      <p className="text-[11px] text-secondary">
                        {(selectedFile.size / 1024).toFixed(1)} KB • Attached for analysis
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    aria-label="Remove attached file"
                    className="p-2.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 shrink-0"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-300 flex items-center gap-2.5"
                >
                  <AlertTriangle className="size-4 shrink-0 text-red-400" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.txt,application/pdf,text/plain"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isAnalyzing}
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full sm:w-auto justify-center rounded-xl border-white/10 bg-white/5 hover:bg-white/10 min-h-[44px] h-11 px-4 gap-2 font-bold text-xs uppercase tracking-widest text-white shrink-0"
                  >
                    <Upload className="size-4 shrink-0" /> Upload PDF / TXT
                  </Button>
                  <span className="text-[11px] text-white/45 text-center sm:text-left tabular-nums">
                    {wordCount} {wordCount === 1 ? "word" : "words"} •{" "}
                    {charCount.toLocaleString()} {charCount === 1 ? "char" : "chars"} • Max 10 MB
                  </span>
                </div>

                <Button
                  type="button"
                  disabled={isAnalyzing || (!policyText.trim() && !selectedFile)}
                  onClick={handleAnalyze}
                  className="w-full sm:w-auto sm:ml-auto shrink-0 justify-center rounded-xl bg-white text-black hover:bg-white/90 min-h-[44px] h-11 px-6 font-black uppercase tracking-widest text-xs shadow-[0_0_30px_rgba(255,255,255,0.1)] disabled:opacity-40 transition-all"
                >
                  {isAnalyzing ? (
                    <span className="flex items-center gap-2">
                      <RefreshCcw className="size-4 animate-spin" /> Analysing...
                    </span>
                  ) : (
                    "Analyse Policy"
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Notice Banner (e.g., partial save warning) */}
          {noticeMsg && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-3">
              <Info className="size-4 text-amber-300 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-100/90 leading-relaxed">
                <strong className="uppercase tracking-wider mr-1.5">
                  Notice:
                </strong>
                {noticeMsg}
              </div>
            </div>
          )}

          {/* Results Section */}
          <AnimatePresence mode="wait">
            {activeResult && (
              <motion.div
                ref={resultsRef}
                key={activeResult.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="space-y-5 scroll-mt-24"
              >
                {/* Results Tab Switcher */}
                <div
                  role="tablist"
                  aria-label="Policy analysis sections"
                  className="glass p-1.5 rounded-2xl border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-1.5"
                >
                  {(
                    [
                      { id: "summary", label: "Summary" },
                      {
                        id: "clauses",
                        label: `Clauses (${activeResult.clauses.length})`,
                      },
                      {
                        id: "risks",
                        label: `Risks (${activeResult.risks.length})`,
                      },
                      {
                        id: "missing",
                        label: `Missing Info (${activeResult.missingInformation.length})`,
                      },
                    ] as const
                  ).map((tab) => {
                    const selected = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveTab(tab.id)}
                        className={cn(
                          "px-3 py-2.5 min-h-[40px] rounded-xl text-xs font-bold transition-all truncate",
                          selected
                            ? "bg-white text-black shadow-sm"
                            : "text-white/60 hover:text-white hover:bg-white/5"
                        )}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Tab 1: Summary */}
                {activeTab === "summary" && (
                  <div className="glass p-5 sm:p-8 rounded-[1.75rem] sm:rounded-[2.5rem] border-white/10 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="size-10 rounded-2xl bg-blue-500/15 flex items-center justify-center text-blue-400 shrink-0">
                          <ClipboardCheck className="size-5" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-xl font-bold text-white">
                            Overall Summary
                          </h3>
                          <p className="text-[11px] text-secondary truncate">
                            {activeResult.documentName || "Privacy Policy"} •{" "}
                            {activeResult.wordCount} words •{" "}
                            {formatAnalyzedTimestamp(activeResult.analyzedAt)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border bg-emerald-500/15 text-emerald-400 border-emerald-500/25">
                          Screening Complete
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleReanalyze}
                          className="rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold min-h-[36px] h-9 px-3 text-white gap-1.5"
                        >
                          <RotateCcw className="size-3.5" /> Re-analyze / New Policy
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm md:text-base text-white/80 leading-relaxed">
                      {activeResult.summary}
                    </p>
                    <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-start gap-2.5 text-[11px] text-white/60">
                      <Info className="size-4 text-white/40 shrink-0 mt-0.5" />
                      <span>{activeResult.disclaimer || AI_SCREENING_DISCLAIMER}</span>
                    </div>
                  </div>
                )}

                {/* Tab 2: Clauses */}
                {activeTab === "clauses" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-bold text-white tracking-tight">
                        Clause-wise Translation ({activeResult.clauses.length})
                      </h3>
                    </div>

                    {activeResult.clauses.length === 0 ? (
                      <div className="glass p-6 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] border-white/5 text-center text-sm text-secondary">
                        No individual clauses were extracted for this policy.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {activeResult.clauses.map((clause, index) => (
                          <div
                            key={clause.id}
                            className="glass p-4 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] border-white/10 space-y-4"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-black uppercase tracking-widest text-white/40">
                                Clause {index + 1}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 min-w-0">
                                <p className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-2">
                                  Original Clause
                                </p>
                                <p className="text-xs text-white/70 leading-relaxed break-words">
                                  {clause.originalClause}
                                </p>
                              </div>
                              <div className="p-4 rounded-2xl bg-blue-500/[0.06] border border-blue-500/15 min-w-0">
                                <p className="text-[10px] font-bold uppercase tracking-widest text-blue-300 mb-2">
                                  Simplified Explanation
                                </p>
                                <p className="text-xs text-white/85 leading-relaxed">
                                  {clause.simplifiedExplanation}
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                              {[
                                { label: "Data Category", value: clause.dataCategory },
                                {
                                  label: "Processing Purpose",
                                  value: clause.processingPurpose,
                                },
                                {
                                  label: "Third-Party Sharing",
                                  value: clause.thirdPartySharing,
                                },
                                {
                                  label: "Retention / Deletion",
                                  value: clause.retentionDeletion,
                                },
                              ].map((meta) => {
                                const isUnspecified = meta.value
                                  .toLowerCase()
                                  .includes("not specified");
                                return (
                                  <div
                                    key={meta.label}
                                    className="p-3 rounded-xl bg-white/[0.02] border border-white/5"
                                  >
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-white/35 mb-1">
                                      {meta.label}
                                    </p>
                                    <p
                                      className={cn(
                                        "text-xs leading-relaxed",
                                        isUnspecified
                                          ? "text-amber-300/90 italic"
                                          : "text-white/80"
                                      )}
                                    >
                                      {meta.value}
                                    </p>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Tab 3: Risks */}
                {activeTab === "risks" && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-bold text-white tracking-tight">
                          Consent Reality &amp; Risk Checker
                        </h3>
                        <p className="text-xs text-secondary mt-0.5">
                          AI-generated screening observations—not legal compliance determinations.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {(["All", ...SEVERITY_ORDER] as const).map((sev) => (
                          <button
                            key={sev}
                            type="button"
                            onClick={() => setSeverityFilter(sev)}
                            className={cn(
                              "px-3 py-2 min-h-[36px] rounded-lg text-[10px] font-bold uppercase tracking-wider border transition-all",
                              severityFilter === sev
                                ? "bg-white text-black border-white"
                                : "bg-white/5 text-white/50 border-white/10 hover:text-white"
                            )}
                          >
                            {sev}
                          </button>
                        ))}
                        {severityFilter !== "All" && (
                          <button
                            type="button"
                            onClick={() => setSeverityFilter("All")}
                            className="px-2.5 py-2 min-h-[36px] rounded-lg text-[10px] font-bold uppercase tracking-wider text-white/60 hover:text-white underline underline-offset-4"
                          >
                            Clear filter
                          </button>
                        )}
                      </div>
                    </div>

                    {filteredRisks.length === 0 ? (
                      <div className="glass p-6 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] border-white/5 text-center space-y-3">
                        <p className="text-sm text-secondary">
                          No findings match the selected severity filter.
                        </p>
                        {severityFilter !== "All" && (
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setSeverityFilter("All")}
                            className="rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold text-white min-h-[36px] px-4"
                          >
                            Clear Filter
                          </Button>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {filteredRisks.map((risk) => (
                          <div
                            key={risk.id}
                            className={cn(
                              "glass p-4 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] border space-y-3 min-w-0",
                              getSeverityCardBorder(risk.severity)
                            )}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
                              <h4 className="text-sm sm:text-base font-bold text-white break-words">
                                {risk.title}
                              </h4>
                              <span
                                className={cn(
                                  "px-2.5 py-1 rounded-lg border text-[10px] font-black uppercase tracking-widest shrink-0",
                                  getSeverityBadge(risk.severity)
                                )}
                              >
                                {risk.severity}
                              </span>
                            </div>
                            <p className="text-xs md:text-sm text-white/75 leading-relaxed break-words">
                              {risk.explanation}
                            </p>
                            {risk.sourceClause && (
                              <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 min-w-0">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-white/35 mb-1">
                                  Source Clause
                                </p>
                                <p className="text-xs text-white/60 italic leading-relaxed break-words">
                                  &ldquo;{risk.sourceClause}&rdquo;
                                </p>
                              </div>
                            )}
                            <div className="p-3.5 rounded-xl bg-emerald-500/[0.06] border border-emerald-500/15 flex items-start gap-2.5">
                              <CheckCircle2 className="size-4 text-emerald-400 shrink-0 mt-0.5" />
                              <div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 mb-0.5">
                                  Suggested Improvement
                                </p>
                                <p className="text-xs text-white/80 leading-relaxed">
                                  {risk.suggestedImprovement}
                                </p>
                              </div>
                            </div>
                            {risk.severity === "High" &&
                              onCreateWithdrawalFromRisk && (
                                <div className="pt-1 flex justify-end">
                                  <Button
                                    type="button"
                                    onClick={() => {
                                      const detectedEmail =
                                        extractPrioritizedContactEmail(
                                          collectAnalysisTextSources(
                                            activeResult,
                                            analyzedSourceText || policyText
                                          )
                                        );
                                      onCreateWithdrawalFromRisk(
                                        buildRiskWithdrawalPrefill(
                                          risk,
                                          detectedEmail,
                                          activeResult?.documentName
                                        )
                                      );
                                    }}
                                    className="w-full sm:w-auto h-10 rounded-xl bg-white text-black hover:bg-white/90 text-xs font-black uppercase tracking-wider gap-2 px-4"
                                  >
                                    <ClipboardList className="size-3.5 shrink-0" />
                                    Create Withdrawal Request
                                  </Button>
                                </div>
                              )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Tab 4: Missing Info */}
                {activeTab === "missing" && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-bold text-white tracking-tight">
                      Missing or Unspecified Policy Information (
                      {activeResult.missingInformation.length})
                    </h3>
                    {activeResult.missingInformation.length === 0 ? (
                      <div className="glass p-6 rounded-[2rem] border-white/5 text-sm text-secondary">
                        No missing disclosures were flagged in this screening.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {activeResult.missingInformation.map((item) => (
                          <div
                            key={item.id}
                            className="glass p-5 rounded-[1.75rem] border-white/10 space-y-2"
                          >
                            <div className="flex items-center gap-2">
                              <HelpCircle className="size-4 text-amber-300 shrink-0" />
                              <h4 className="text-sm font-bold text-white">
                                {item.item}
                              </h4>
                            </div>
                            <p className="text-xs text-secondary leading-relaxed">
                              {item.description}
                            </p>
                            <p className="text-[11px] text-white/70 pt-1">
                              <span className="text-white/40 uppercase font-bold tracking-wider mr-1">
                                Recommended:
                              </span>
                              {item.recommendedAction}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6 min-w-0">
          {/* Risk Breakdown Stats (only shown once an analysis exists) */}
          {activeResult && riskSummaryCounts && (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-3 sm:gap-4">
              {SEVERITY_ORDER.map((sev) => {
                const isSelected =
                  activeTab === "risks" && severityFilter === sev;
                return (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => handleSelectRiskCard(sev)}
                    className={cn(
                      "w-full text-left glass p-3.5 sm:p-4 rounded-2xl flex items-center justify-between gap-2 border transition-all min-w-0 hover:bg-white/[0.06]",
                      isSelected
                        ? "border-white/30 bg-white/[0.08]"
                        : "border-white/5"
                    )}
                  >
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                      <div
                        className={cn(
                          "size-8 sm:size-9 rounded-xl flex items-center justify-center border shrink-0",
                          getSeverityBadge(sev)
                        )}
                      >
                        {sev === "Informational" ? (
                          <Info className="size-4" />
                        ) : sev === "Low" ? (
                          <ShieldCheck className="size-4" />
                        ) : (
                          <AlertTriangle className="size-4" />
                        )}
                      </div>
                      <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-white/70 truncate">
                        {sev}
                      </span>
                    </div>
                    <span className="text-xl sm:text-2xl font-black text-white shrink-0">
                      {riskSummaryCounts[sev]}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Session Analysis History */}
          <div className="glass p-6 rounded-[2rem] border-white/5 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Recent Analyses
            </h3>
            {history.length === 0 ? (
              <p className="text-xs text-secondary">No analyses yet.</p>
            ) : (
              <div className="space-y-2.5">
                {history.slice(0, 5).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveResult(item);
                      setActiveTab("summary");
                      setSeverityFilter("All");
                    }}
                    className={cn(
                      "w-full text-left p-3.5 rounded-xl border transition-all",
                      activeResult?.id === item.id
                        ? "bg-white/10 border-white/25"
                        : "bg-white/[0.02] border-white/5 hover:bg-white/[0.05]"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-bold text-white truncate">
                        {item.documentName || "Privacy Policy"}
                      </span>
                      <span className="text-[9px] font-semibold text-white/40 shrink-0">
                        {formatAnalyzedTimestamp(item.analyzedAt)}
                      </span>
                    </div>
                    <p className="text-[11px] text-secondary">
                      {item.clauses.length} clauses • {item.risks.length} findings
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Screening Guidance */}
          <div className="glass p-6 rounded-[2rem] border-white/5 space-y-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Review Guidance
            </h3>
            <p className="text-xs text-secondary leading-relaxed">
              ConsentIQ analyses your policy in one pass to surface an executive summary, plain-language clause translations, risk findings, and missing disclosures.
            </p>
            <p className="text-xs text-white/50 leading-relaxed">
              Always validate AI screening observations with qualified privacy counsel before treating them as compliance decisions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
