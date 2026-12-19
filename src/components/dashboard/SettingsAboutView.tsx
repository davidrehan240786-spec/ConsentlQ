import * as React from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Server,
  Info,
  FileSearch,
  RefreshCcw,
  CheckCircle2,
  AlertTriangle,
  LogOut,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/lib/toast-context";
import type { HealthResponse } from "@/lib/consent-types";
import { checkApiHealth } from "@/lib/api";

interface SettingsAboutViewProps {
  health: HealthResponse | null;
  onHealthUpdate: (next: HealthResponse) => void;
}

const API_CONTRACTS = [
  { method: "GET", path: "/api/health", desc: "Service health and backend readiness check" },
  { method: "POST", path: "/api/analyze", desc: "Unified policy summary, clause translation, risks & missing info" },
  { method: "POST", path: "/api/withdrawals", desc: "Create a Consent Withdrawal or Data Deletion request" },
  { method: "GET", path: "/api/withdrawals", desc: "List stored withdrawal and deletion records" },
  { method: "GET", path: "/api/withdrawals/:id", desc: "Fetch request details and immutable audit history" },
  { method: "PATCH", path: "/api/withdrawals/:id", desc: "Update status and append a new audit event" },
];

export function SettingsAboutView({
  health,
  onHealthUpdate,
}: SettingsAboutViewProps) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [showDemoBadges, setShowDemoBadges] = useState(true);
  const [includeSourceClauses, setIncludeSourceClauses] = useState(true);
  const [isChecking, setIsChecking] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleRecheckHealth = async () => {
    setIsChecking(true);
    try {
      const next = await checkApiHealth();
      onHealthUpdate(next);
    } finally {
      setIsChecking(false);
    }
  };

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      await logout();
      toast({
        title: "Signed Out",
        message: "You have been signed out of your session.",
        variant: "success",
      });
      navigate("/login", { replace: true });
    } finally {
      setIsSigningOut(false);
    }
  };

  const isLive = health?.mode === "live";

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div>
        <h2 className="hidden lg:block text-2xl sm:text-3xl font-bold tracking-tight text-white">
          Settings / About
        </h2>
        <p className="text-secondary text-sm sm:text-base lg:mt-1">
          ConsentIQ platform overview, basic workspace preferences, and backend API contract details.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Left 2 Columns */}
        <div className="lg:col-span-2 space-y-5 sm:space-y-6 min-w-0">
          {/* Product Information */}
          <div className="glass p-5 sm:p-8 rounded-[1.75rem] sm:rounded-[2.5rem] border-white/10 space-y-5">
            <div className="flex items-center gap-4">
              <div className="size-12 rounded-2xl bg-white flex items-center justify-center shrink-0">
                <ShieldCheck className="size-6 text-black" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">ConsentIQ</h3>
                <p className="text-xs text-secondary uppercase tracking-widest">
                  AI-Powered Consent Intelligence Platform
                </p>
              </div>
            </div>
            <p className="text-sm font-semibold text-white/85">
              Understand Consent. Identify Risks. Maintain Evidence.
            </p>
            <p className="text-sm text-secondary leading-relaxed">
              ConsentIQ helps business administrators, privacy reviewers, and compliance teams translate complex privacy policies into structured plain-language insights, surface transparency gaps with severity screening, and maintain traceable records for consent withdrawal and data deletion requests.
            </p>
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-start gap-3">
              <Info className="size-4 text-blue-400 shrink-0 mt-0.5" />
              <p className="text-xs text-white/65 leading-relaxed">
                AI analysis findings displayed in ConsentIQ are informational screening observations intended to assist internal review. They do not constitute legal advice or formal compliance determinations.
              </p>
            </div>
          </div>

          {/* Prepared Backend API Contracts */}
          <div className="glass p-5 sm:p-8 rounded-[1.75rem] sm:rounded-[2.5rem] border-white/10 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
              <div className="flex items-center gap-3">
                <Server className="size-5 text-white/70 shrink-0" />
                <h3 className="text-lg font-bold text-white">
                  Backend API Contracts
                </h3>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={handleRecheckHealth}
                disabled={isChecking}
                className="w-full sm:w-auto justify-center rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold min-h-[44px] sm:min-h-[38px] h-10 px-4 text-white gap-2"
              >
                <RefreshCcw
                  className={cn("size-3.5 shrink-0", isChecking && "animate-spin")}
                />
                Check /api/health
              </Button>
            </div>

            <div className="space-y-2.5">
              {API_CONTRACTS.map((api) => (
                <div
                  key={`${api.method}-${api.path}`}
                  className="p-3.5 rounded-xl bg-black/40 border border-white/5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 min-w-0"
                >
                  <span
                    className={cn(
                      "w-fit shrink-0 px-2 py-0.5 rounded text-[10px] font-black font-mono uppercase tracking-wider border",
                      api.method === "GET"
                        ? "bg-blue-500/15 text-blue-300 border-blue-500/20"
                        : api.method === "POST"
                        ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/20"
                        : "bg-amber-500/15 text-amber-300 border-amber-500/20"
                    )}
                  >
                    {api.method}
                  </span>
                  <code className="text-xs text-white font-mono break-all sm:shrink-0">
                    {api.path}
                  </code>
                  <span className="text-xs text-secondary sm:ml-auto sm:text-right break-words">
                    {api.desc}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-white/40 leading-relaxed">
              API secrets and AI provider integration belong exclusively in the backend service. Withdrawal records and audit events should persist in a backend database rather than browser storage.
            </p>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-5 sm:space-y-6 min-w-0">
          {/* Application Information */}
          <div className="glass p-5 sm:p-7 rounded-[1.75rem] sm:rounded-[2.5rem] border-white/10 space-y-5">
            <h3 className="text-base font-bold text-white">
              Application Information
            </h3>
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between gap-3 py-2 border-b border-white/5">
                <span className="text-secondary shrink-0">Product</span>
                <span className="font-bold text-white text-right">ConsentIQ</span>
              </div>
              <div className="flex items-center justify-between gap-3 py-2 border-b border-white/5">
                <span className="text-secondary shrink-0">Frontend Stack</span>
                <span className="font-semibold text-white/80 text-right">React + TypeScript + Vite</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-white/5">
                <span className="text-secondary">Backend Status</span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 font-bold",
                    isLive ? "text-emerald-400" : "text-amber-300"
                  )}
                >
                  {isLive ? (
                    <>
                      <CheckCircle2 className="size-3.5" /> Connected
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="size-3.5" /> Demo Preview
                    </>
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-secondary">Workflows</span>
                <span className="font-semibold text-white/80">3 Core Modules</span>
              </div>
            </div>
          </div>

          {/* Basic Workspace Preferences */}
          <div className="glass p-5 sm:p-7 rounded-[1.75rem] sm:rounded-[2.5rem] border-white/10 space-y-5">
            <div className="flex items-center gap-2.5">
              <FileSearch className="size-4 text-white/60" />
              <h3 className="text-base font-bold text-white">
                Basic Preferences
              </h3>
            </div>
            <div className="space-y-3">
              <label className="flex items-start justify-between gap-4 cursor-pointer min-h-[44px] py-1">
                <div>
                  <p className="text-sm font-semibold text-white">
                    Show Demo Labels
                  </p>
                  <p className="text-[11px] text-secondary mt-0.5">
                    Clearly distinguish illustrative preview data from live API results.
                  </p>
                </div>
                <Checkbox
                  checked={showDemoBadges}
                  onCheckedChange={(v) => setShowDemoBadges(Boolean(v))}
                  className="mt-1 size-5 shrink-0 rounded-md border-white/20 data-[state=checked]:bg-white data-[state=checked]:text-black"
                />
              </label>

              <label className="flex items-start justify-between gap-4 cursor-pointer min-h-[44px] py-1">
                <div>
                  <p className="text-sm font-semibold text-white">
                    Display Source Clauses
                  </p>
                  <p className="text-[11px] text-secondary mt-0.5">
                    Show original policy excerpts alongside screening observations.
                  </p>
                </div>
                <Checkbox
                  checked={includeSourceClauses}
                  onCheckedChange={(v) => setIncludeSourceClauses(Boolean(v))}
                  className="mt-1 size-5 shrink-0 rounded-md border-white/20 data-[state=checked]:bg-white data-[state=checked]:text-black"
                />
              </label>
            </div>
            <p className="text-[10px] text-white/35 pt-1">
              Workspace preferences are session-only until backend persistence is connected.
            </p>
          </div>

          {/* Account / Session */}
          <div className="glass p-5 sm:p-7 rounded-[1.75rem] sm:rounded-[2.5rem] border-white/10 space-y-5">
            <div className="flex items-center gap-2.5">
              <User className="size-4 text-white/60" />
              <h3 className="text-base font-bold text-white">
                Account / Session
              </h3>
            </div>
            {user && (
              <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5 space-y-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">
                  {user.name || "Active User"}
                </p>
                <p className="text-xs text-secondary truncate">{user.email}</p>
              </div>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={handleSignOut}
              disabled={isSigningOut}
              className="w-full justify-center rounded-xl border-red-500/25 bg-red-500/10 hover:bg-red-500/20 hover:border-red-500/40 text-red-300 hover:text-red-200 text-sm font-bold min-h-[44px] h-11 px-4 gap-2 transition-colors"
            >
              <LogOut className="size-4 shrink-0" />
              {isSigningOut ? "Signing Out..." : "Sign Out"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
