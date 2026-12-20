import * as React from "react";
import { useState, useEffect } from "react";
import {
  LayoutGrid,
  FileSearch,
  ClipboardList,
  Settings,
  ShieldCheck,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { TextRoll } from "@/components/ui/animated-menu";
import { checkApiHealth, listPolicyAnalyses, listWithdrawals } from "@/lib/api";
import { isSupabaseConfigured } from "@/lib/supabase";
import { DEMO_ANALYSIS_RESULT } from "@/lib/mock-data";
import type {
  HealthResponse,
  PolicyAnalysisResult,
  WithdrawalPrefill,
  WithdrawalRequest,
} from "@/lib/consent-types";
import {
  DashboardOverview,
  type DashboardSection,
} from "./dashboard/DashboardOverview";
import { PolicyAnalysisView } from "./dashboard/PolicyAnalysisView";
import { WithdrawalTrackerView } from "./dashboard/WithdrawalTrackerView";
import { SettingsAboutView } from "./dashboard/SettingsAboutView";

interface NavItem {
  label: DashboardSection;
  shortLabel: string;
  path: string;
  icon: React.ElementType;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    shortLabel: "Dashboard",
    path: "/dashboard",
    icon: LayoutGrid,
  },
  {
    label: "Policy Analysis",
    shortLabel: "Policy",
    path: "/policy-analysis",
    icon: FileSearch,
  },
  {
    label: "Withdrawal Tracker",
    shortLabel: "Withdrawals",
    path: "/withdrawal-tracker",
    icon: ClipboardList,
  },
  {
    label: "Settings / About",
    shortLabel: "Settings",
    path: "/settings",
    icon: Settings,
  },
];

interface DashboardProps {
  initialSection?: DashboardSection;
}

export default function Dashboard({
  initialSection = "Dashboard",
}: DashboardProps) {
  const navigate = useNavigate();

  const [activeSection, setActiveSection] =
    useState<DashboardSection>(initialSection);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [analyses, setAnalyses] = useState<PolicyAnalysisResult[]>(
    isSupabaseConfigured ? [] : [DEMO_ANALYSIS_RESULT]
  );
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [dataMode, setDataMode] = useState<"live" | "demo">(
    isSupabaseConfigured ? "live" : "demo"
  );
  const [isLoadingWithdrawals, setIsLoadingWithdrawals] = useState(true);
  const [isLoadingAnalyses, setIsLoadingAnalyses] = useState(isSupabaseConfigured);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [focusPolicyTab, setFocusPolicyTab] = useState<"all" | "risks">("all");
  const [selectedWithdrawalId, setSelectedWithdrawalId] = useState<
    string | null
  >(null);
  const [selectedAnalysisId, setSelectedAnalysisId] = useState<
    string | null
  >(null);
  const [withdrawalPrefill, setWithdrawalPrefill] =
    useState<WithdrawalPrefill | null>(null);

  useEffect(() => {
    setActiveSection(initialSection);
  }, [initialSection]);

  useEffect(() => {
    let mounted = true;
    async function bootstrap() {
      const [healthRes, withdrawalRes, analysesRes] = await Promise.all([
        checkApiHealth(),
        listWithdrawals(),
        listPolicyAnalyses(),
      ]);
      if (!mounted) return;
      setHealth(healthRes);
      setWithdrawals(withdrawalRes.items);
      setAnalyses(analysesRes.items);
      const errors = [withdrawalRes.error, analysesRes.error].filter(Boolean);
      setLoadError(errors.length > 0 ? errors.join(" • ") : null);
      setDataMode(
        healthRes.mode === "live" || withdrawalRes.mode === "live"
          ? "live"
          : "demo"
      );
      setIsLoadingWithdrawals(false);
      setIsLoadingAnalyses(false);
    }
    bootstrap();
    return () => {
      mounted = false;
    };
  }, []);

  const handleNavigate = (section: DashboardSection) => {
    setActiveSection(section);
    setFocusPolicyTab("all");
    setSelectedAnalysisId(null);
    const target = NAV_ITEMS.find((i) => i.label === section);
    if (target) {
      navigate(target.path);
    }
  };

  const handleFocusRisks = () => {
    setFocusPolicyTab("risks");
    setActiveSection("Policy Analysis");
    navigate("/policy-analysis");
  };

  const handleSelectWithdrawal = (id: string) => {
    setSelectedWithdrawalId(id);
    setActiveSection("Withdrawal Tracker");
    navigate("/withdrawal-tracker");
  };

  const handleSelectAnalysis = (id: string) => {
    setSelectedAnalysisId(id);
    setFocusPolicyTab("all");
    setActiveSection("Policy Analysis");
    navigate("/policy-analysis");
  };

  const handleCreateWithdrawalFromRisk = (prefill: WithdrawalPrefill) => {
    setWithdrawalPrefill(prefill);
    setActiveSection("Withdrawal Tracker");
    navigate("/withdrawal-tracker");
  };

  const handleAnalysisComplete = (result: PolicyAnalysisResult) => {
    setAnalyses((prev) => [
      result,
      ...prev.filter((item) => item.id !== result.id),
    ]);
  };

  const renderSection = () => {
    switch (activeSection) {
      case "Policy Analysis":
        return isLoadingAnalyses ? (
          <div className="glass p-12 rounded-[2.5rem] border-white/5 text-center text-sm text-secondary">
            Loading saved policy analyses...
          </div>
        ) : (
          <PolicyAnalysisView
            latestResult={analyses[0] || null}
            history={analyses}
            focusTab={focusPolicyTab}
            initialSelectedId={selectedAnalysisId}
            onAnalysisComplete={handleAnalysisComplete}
            onCreateWithdrawalFromRisk={handleCreateWithdrawalFromRisk}
          />
        );
      case "Withdrawal Tracker":
        return isLoadingWithdrawals ? (
          <div className="glass p-12 rounded-[2.5rem] border-white/5 text-center text-sm text-secondary">
            Loading withdrawal records...
          </div>
        ) : (
          <WithdrawalTrackerView
            withdrawals={withdrawals}
            dataMode={dataMode}
            initialSelectedId={selectedWithdrawalId}
            prefill={withdrawalPrefill}
            onPrefillConsumed={() => setWithdrawalPrefill(null)}
            onWithdrawalsChange={setWithdrawals}
          />
        );
      case "Settings / About":
        return (
          <SettingsAboutView
            health={health}
            onHealthUpdate={(next) => {
              setHealth(next);
              if (next.mode === "live") setDataMode("live");
            }}
          />
        );
      case "Dashboard":
      default:
        return (
          <DashboardOverview
            analyses={analyses}
            withdrawals={withdrawals}
            dataMode={dataMode}
            onNavigate={handleNavigate}
            onFocusRisks={handleFocusRisks}
            onSelectWithdrawal={handleSelectWithdrawal}
            onSelectAnalysis={handleSelectAnalysis}
          />
        );
    }
  };

  return (
    <div className="min-h-[100dvh] bg-black text-white flex">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col h-[100dvh] sticky top-0 border-r border-white/5 bg-black/40 backdrop-blur-2xl p-5 transition-all duration-300 shrink-0",
          isCollapsed ? "w-24" : "w-72"
        )}
      >
        <div
          className={cn(
            "flex items-center mb-10",
            isCollapsed ? "justify-center" : "justify-between px-1"
          )}
        >
          <Link to="/" className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-white flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.2)] shrink-0">
              <ShieldCheck className="size-5 text-black" />
            </div>
            {!isCollapsed && (
              <span className="text-xl font-black tracking-tight">
                ConsentIQ
              </span>
            )}
          </Link>
          {!isCollapsed && (
            <button
              type="button"
              onClick={() => setIsCollapsed(true)}
              aria-label="Collapse sidebar"
              className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-colors"
            >
              <ChevronLeft className="size-4" />
            </button>
          )}
        </div>

        {isCollapsed && (
          <button
            type="button"
            onClick={() => setIsCollapsed(false)}
            aria-label="Expand sidebar"
            className="mx-auto mb-6 p-2 rounded-xl text-white/40 hover:text-white hover:bg-white/5 transition-colors"
          >
            <ChevronRight className="size-4" />
          </button>
        )}

        <nav className="flex-1 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.label;
            return (
              <button
                key={item.label}
                type="button"
                title={isCollapsed ? item.label : undefined}
                onClick={() => handleNavigate(item.label)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 group",
                  isCollapsed && "justify-center px-0",
                  isActive
                    ? "bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.1)]"
                    : "text-secondary hover:text-white hover:bg-white/5"
                )}
              >
                <item.icon
                  className={cn(
                    "size-5 shrink-0 transition-transform group-hover:scale-110",
                    isActive ? "text-black" : "text-secondary"
                  )}
                />
                {!isCollapsed && (
                  <TextRoll className="font-bold text-sm tracking-wide">
                    {item.label}
                  </TextRoll>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto pt-6 border-t border-white/5 space-y-2">
          <Link
            to="/"
            title={isCollapsed ? "Back to Home" : undefined}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-secondary hover:text-white hover:bg-white/5 transition-all group",
              isCollapsed && "justify-center px-0"
            )}
          >
            <ArrowLeft className="size-5 shrink-0 group-hover:-translate-x-1 transition-transform" />
            {!isCollapsed && (
              <TextRoll className="font-bold text-sm tracking-wide">
                Back to Home
              </TextRoll>
            )}
          </Link>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Primary mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 bg-black/90 backdrop-blur-2xl border-t border-white/5 z-50 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] grid grid-cols-4 gap-1"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.label;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => handleNavigate(item.label)}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex flex-col items-center justify-center gap-1 transition-all px-1 min-h-[48px] w-full rounded-xl",
                isActive ? "text-white bg-white/[0.06]" : "text-secondary"
              )}
            >
              <item.icon className="size-5 shrink-0" />
              <span className="text-[10px] font-bold uppercase tracking-tight whitespace-nowrap truncate max-w-full">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 lg:h-[100dvh] lg:overflow-y-auto no-scrollbar relative">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-40 bg-black/85 backdrop-blur-md border-b border-white/5 px-4 sm:px-6 md:px-10 py-3.5 sm:py-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/"
              aria-label="Back to Home"
              title="Back to Home"
              className="lg:hidden size-10 rounded-xl bg-white flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:scale-105 active:scale-95 transition-transform shrink-0"
            >
              <ShieldCheck className="size-5 text-black" />
            </Link>
            <div className="flex flex-col min-w-0">
              <h1 className="text-base sm:text-lg md:text-xl font-bold text-white tracking-tight truncate">
                {activeSection}
              </h1>
              <p className="hidden sm:block text-xs text-secondary font-medium truncate">
                ConsentIQ • Understand Consent. Identify Risks. Maintain Evidence.
              </p>
            </div>
          </div>
          {health?.mode === "live" && (
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={() => handleNavigate("Settings / About")}
                className={cn(
                  "px-2.5 sm:px-3 py-1.5 min-h-[34px] rounded-full border text-[9px] sm:text-[10px] font-black uppercase tracking-wider sm:tracking-widest whitespace-nowrap transition-colors",
                  health.status === "ok"
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                    : "bg-red-500/10 text-red-300 border-red-500/20 hover:bg-red-500/20"
                )}
              >
                {health.status === "ok" ? "Workspace Connected" : "Connection Issue"}
              </button>
            </div>
          )}
        </header>

        {/* Section Content */}
        <div className="px-4 sm:px-6 md:px-10 py-5 sm:py-8 pb-[calc(6.5rem+env(safe-area-inset-bottom))] lg:pb-10 max-w-7xl mx-auto space-y-5">
          {loadError && (
            <div
              role="alert"
              className="rounded-2xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-xs text-red-300"
            >
              Failed to load saved Supabase records: {loadError}
            </div>
          )}
          {renderSection()}
        </div>
      </main>
    </div>
  );
}
