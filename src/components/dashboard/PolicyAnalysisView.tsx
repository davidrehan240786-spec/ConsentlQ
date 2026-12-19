import * as React from "react";
import { useState, useRef, useEffect } from "react";
import {
  FileSearch,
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
  HelpCircle,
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
import type {
  PolicyAnalysisResult,
  RiskSeverity,
} from "@/lib/consent-types";

interface PolicyAnalysisViewProps {
  latestResult: PolicyAnalysisResult | null;
  history: PolicyAnalysisResult[];
  focusTab?: "all" | "risks";
  onAnalysisComplete: (result: PolicyAnalysisResult) => void;
}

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

export function PolicyAnalysisView({
  latestResult,
  history,
  focusTab = "all",
  onAnalysisComplete,
}: PolicyAnalysisViewProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const risksRef = useRef<HTMLDivElement>(null);

  const [policyText, setPolicyText] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [demoNotice, setDemoNotice] = useState<string | null>(null);
  const [activeResult, setActiveResult] = useState<PolicyAnalysisResult | null>(
    latestResult
  );
  const [severityFilter, setSeverityFilter] = useState<RiskSeverity | "All">(
    "All"
  );

  useEffect(() => {
    if (latestResult && !activeResult) {
      setActiveResult(latestResult);
    }
  }, [latestResult, activeResult]);

  useEffect(() => {
    if (focusTab === "risks" && risksRef.current) {
      risksRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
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

  const handleAnalyze = async () => {
    if (!policyText.trim() && !selectedFile) {
      setErrorMsg(
        "Paste privacy policy text or attach a PDF document before running analysis."
      );
      return;
    }

    setErrorMsg(null);
    setDemoNotice(null);
    setIsAnalyzing(true);

    try {
      const response = await analyzePolicy({
        policyText,
        file: selectedFile,
      });

      setActiveResult(response.result);
      onAnalysisComplete(response.result);

      if (response.notice) {
        setDemoNotice(response.notice);
        toast({
          title: "Demo Preview Generated",
          message:
            "Backend /api/analyze is not connected. Output is labelled illustrative demo data.",
          variant: "default",
        });
      } else {
        toast({
          title: "Policy Analysis Complete",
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

  const riskSummaryCounts = SEVERITY_ORDER.reduce(
    (acc, sev) => {
      acc[sev] = activeResult
        ? activeResult.risks.filter((r) => r.severity === sev).length
        : 0;
      return acc;
    },
    {} as Record<RiskSeverity, number>
  );

  const filteredRisks = activeResult
    ? activeResult.risks.filter(
        (r) => severityFilter === "All" || r.severity === severityFilter
      )
    : [];

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Hero Section (Preserved scanner hero styling) */}
      <div className="relative group overflow-hidden rounded-[1.75rem] sm:rounded-[3rem] p-5 sm:p-8 md:p-10 border border-white/5 bg-gradient-to-br from-white/[0.03] to-transparent">
        <div className="absolute top-[-10%] right-[-10%] size-64 sm:size-96 bg-blue-500/[0.05] rounded-full blur-[100px] group-hover:bg-blue-500/[0.08] transition-all duration-1000" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-6 sm:gap-8">
          <div className="flex-1 space-y-3 sm:space-y-4 min-w-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10 max-w-full">
              <div className="size-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span className="text-[9px] sm:text-[10px] font-black text-white uppercase tracking-wider sm:tracking-widest leading-tight">
                POST /api/analyze • Unified Screening Engine
              </span>
            </div>
            <h1 className="hidden lg:block text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tighter leading-tight">
              Policy Analysis
            </h1>
            <p className="text-secondary text-sm sm:text-base md:text-lg max-w-2xl leading-relaxed">
              Submit a privacy policy to produce one structured response: executive summary, clause-wise plain-language translation, integrated Consent Reality &amp; Risk Checker observations, and missing policy information.
            </p>
            <div className="flex flex-wrap gap-2 sm:gap-3 pt-1 sm:pt-2">
              {[
                { label: "AI Consent Translator", icon: FileSearch },
                { label: "Risk Reality Checker", icon: AlertTriangle },
                { label: "Missing Disclosures", icon: HelpCircle },
              ].map((pill) => (
                <div
                  key={pill.label}
                  className="flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-white/5 border border-white/5 text-[11px] sm:text-xs font-bold text-white/70"
                >
                  <pill.icon className="size-3.5 sm:size-4 shrink-0" /> {pill.label}
                </div>
              ))}
            </div>
          </div>
          <div className="hidden md:flex size-52 items-center justify-center relative shrink-0">
            <div className="absolute inset-0 bg-white/[0.03] rounded-full blur-2xl" />
            <div className="size-40 rounded-[2rem] border border-white/10 bg-white/[0.02] flex items-center justify-center">
              <FileSearch className="size-16 text-white/80" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Main Input & Results Column */}
        <div className="lg:col-span-2 space-y-6 sm:space-y-8 min-w-0">
          {/* Input Card */}
          <div className="glass p-4 sm:p-6 md:p-8 rounded-[1.75rem] sm:rounded-[2.5rem] border-white/5 bg-white/[0.02] relative overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 sm:mb-6">
              <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                <FileText className="size-5 text-secondary shrink-0" /> Privacy Policy Input
              </h3>
              <Button
                type="button"
                variant="outline"
                onClick={handleLoadSample}
                className="rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold min-h-[40px] h-10 px-4 text-white w-full sm:w-auto justify-center"
              >
                <Sparkles className="size-3.5 mr-2 shrink-0" /> Load Sample Policy
              </Button>
            </div>

            <div className="space-y-4">
              <textarea
                value={policyText}
                onChange={(e) => {
                  setPolicyText(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="Paste the full privacy policy or relevant consent clauses here..."
                className="w-full h-48 sm:h-56 bg-black/40 border border-white/10 rounded-2xl p-4 sm:p-5 text-white text-base sm:text-sm leading-relaxed focus:outline-none focus:border-white/30 transition-all resize-y placeholder:text-white/25"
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
                        {(selectedFile.size / 1024).toFixed(1)} KB • Attached for backend extraction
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
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-300 flex items-center gap-2.5">
                  <AlertTriangle className="size-4 shrink-0 text-red-400" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 pt-1">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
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
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full sm:w-auto justify-center rounded-xl border-white/10 bg-white/5 hover:bg-white/10 min-h-[44px] h-11 px-4 gap-2 font-bold text-xs uppercase tracking-widest text-white"
                  >
                    <Upload className="size-4 shrink-0" /> Upload PDF (Optional)
                  </Button>
                  <span className="text-[11px] text-white/35 text-center sm:text-left">
                    {policyText.trim()
                      ? `${policyText.trim().split(/\s+/).filter(Boolean).length} words`
                      : "Max 10 MB"}
                  </span>
                </div>

                <Button
                  type="button"
                  disabled={isAnalyzing || (!policyText.trim() && !selectedFile)}
                  onClick={handleAnalyze}
                  className="w-full sm:w-auto justify-center rounded-xl bg-white text-black hover:bg-white/90 min-h-[44px] h-11 px-8 sm:px-10 font-black uppercase tracking-widest text-xs shadow-[0_0_30px_rgba(255,255,255,0.1)] disabled:opacity-40 transition-all"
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

          {/* Demo Fallback Notice */}
          {demoNotice && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-3">
              <Info className="size-4 text-amber-300 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-100/90 leading-relaxed">
                <strong className="uppercase tracking-wider mr-1.5">
                  Demo Preview:
                </strong>
                {demoNotice}
              </div>
            </div>
          )}

          {/* Results Section */}
          <AnimatePresence mode="wait">
            {activeResult && (
              <motion.div
                key={activeResult.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="space-y-8"
              >
                {/* Overall Summary */}
                <div className="glass p-5 sm:p-8 rounded-[1.75rem] sm:rounded-[2.5rem] border-white/10 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="size-10 rounded-2xl bg-blue-500/15 flex items-center justify-center text-blue-400">
                        <ClipboardCheck className="size-5" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white">
                          Overall Summary
                        </h3>
                        <p className="text-[11px] text-secondary">
                          {activeResult.documentName || "Privacy Policy"} •{" "}
                          {activeResult.wordCount} words
                        </p>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border",
                        activeResult.dataMode === "live"
                          ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/25"
                          : "bg-amber-500/15 text-amber-300 border-amber-500/25"
                      )}
                    >
                      {activeResult.dataMode === "live"
                        ? "Live AI Analysis"
                        : "Illustrative Demo Data"}
                    </span>
                  </div>
                  <p className="text-sm md:text-base text-white/80 leading-relaxed">
                    {activeResult.summary}
                  </p>
                  <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-start gap-2.5 text-[11px] text-white/60">
                    <Info className="size-4 text-white/40 shrink-0 mt-0.5" />
                    <span>{activeResult.disclaimer || AI_SCREENING_DISCLAIMER}</span>
                  </div>
                </div>

                {/* Clause-wise Translation */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-white tracking-tight">
                      Clause-wise Translation ({activeResult.clauses.length})
                    </h3>
                  </div>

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
                            { label: "Processing Purpose", value: clause.processingPurpose },
                            { label: "Third-Party Sharing", value: clause.thirdPartySharing },
                            { label: "Retention / Deletion", value: clause.retentionDeletion },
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
                </div>

                {/* Consent Reality & Risk Checker */}
                <div ref={risksRef} className="space-y-4 scroll-mt-28">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-bold text-white tracking-tight">
                        Consent Reality &amp; Risk Checker
                      </h3>
                      <p className="text-xs text-secondary mt-0.5">
                        AI-generated screening observations—not legal compliance determinations.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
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
                    </div>
                  </div>

                  {filteredRisks.length === 0 ? (
                    <div className="glass p-6 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] border-white/5 text-center text-sm text-secondary">
                      No findings match the selected severity filter.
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
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Missing Information */}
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
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6 min-w-0">
          {/* Risk Breakdown Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-3 sm:gap-4">
            {SEVERITY_ORDER.map((sev) => (
              <div
                key={sev}
                className="glass p-3.5 sm:p-4 rounded-2xl flex items-center justify-between gap-2 border-white/5 min-w-0"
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
              </div>
            ))}
          </div>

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
                    onClick={() => setActiveResult(item)}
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
                      <span className="text-[9px] font-bold uppercase text-white/40 shrink-0">
                        {item.dataMode}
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
              ConsentIQ uses a single unified request (<code className="text-white/70">POST /api/analyze</code>) to return summary, clause translations, risk findings, and missing policy disclosures together.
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
