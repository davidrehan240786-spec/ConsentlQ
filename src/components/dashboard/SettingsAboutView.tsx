import * as React from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Info,
  FileSearch,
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
import {
  getStoredResponsePeriodDays,
  setStoredResponsePeriodDays,
  RESPONSE_PERIOD_PRESETS,
  RESPONSE_PERIOD_LIMITATION_NOTE,
  MIN_RESPONSE_PERIOD_DAYS,
  MAX_RESPONSE_PERIOD_DAYS,
} from "@/lib/withdrawal-utils";
import type { HealthResponse } from "@/lib/consent-types";

interface SettingsAboutViewProps {
  health: HealthResponse | null;
  onHealthUpdate?: (next: HealthResponse) => void;
}

export function SettingsAboutView({ health }: SettingsAboutViewProps) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [showDemoBadges, setShowDemoBadges] = useState(true);
  const [includeSourceClauses, setIncludeSourceClauses] = useState(true);
  const [responsePeriodDays, setResponsePeriodDays] = useState<number>(() =>
    getStoredResponsePeriodDays()
  );
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleResponsePeriodChange = (nextDays: number) => {
    const saved = setStoredResponsePeriodDays(nextDays);
    setResponsePeriodDays(saved);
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

  const isLive = health?.mode === "live" && health?.status === "ok";

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div>
        <p className="text-secondary text-sm sm:text-base">
          ConsentIQ platform overview, workspace preferences, and account session.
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

          {/* Basic Workspace Preferences */}
          <div className="glass p-5 sm:p-8 rounded-[1.75rem] sm:rounded-[2.5rem] border-white/10 space-y-5">
            <div className="flex items-center gap-2.5">
              <FileSearch className="size-4 text-white/60" />
              <h3 className="text-lg font-bold text-white">
                Basic Preferences
              </h3>
            </div>
            <div className="space-y-3">
              <label className="flex items-start justify-between gap-4 cursor-pointer min-h-[44px] py-1">
                <div>
                  <p className="text-sm font-semibold text-white">
                    Show Source Mode Badges
                  </p>
                  <p className="text-[11px] text-secondary mt-0.5">
                    Display live database vs. offline storage indicators on workspace cards.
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

              <div className="pt-3 border-t border-white/5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Withdrawal Response Deadline Period
                    </p>
                    <p className="text-[11px] text-secondary mt-0.5">
                      Expected number of days from submission to track response countdowns.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <input
                      type="number"
                      aria-label="Response deadline period in days"
                      min={MIN_RESPONSE_PERIOD_DAYS}
                      max={MAX_RESPONSE_PERIOD_DAYS}
                      value={responsePeriodDays}
                      onChange={(e) => {
                        const parsed = Number(e.target.value);
                        if (!Number.isNaN(parsed) && parsed > 0) {
                          handleResponsePeriodChange(parsed);
                        }
                      }}
                      className="w-20 h-10 px-3 bg-black/50 border border-white/15 rounded-xl text-sm font-bold text-white text-center focus:outline-none focus:border-white/35"
                    />
                    <span className="text-xs text-secondary font-medium">
                      days
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {RESPONSE_PERIOD_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleResponsePeriodChange(preset)}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-colors",
                        responsePeriodDays === preset
                          ? "bg-white text-black border-white"
                          : "bg-white/5 text-white/60 border-white/10 hover:text-white"
                      )}
                    >
                      {preset} days
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-white/45 leading-relaxed">
                  {RESPONSE_PERIOD_LIMITATION_NOTE}
                </p>
              </div>
            </div>
            <p className="text-[10px] text-white/35 pt-1">
              Preferences apply to the current browser session.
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
                      <AlertTriangle className="size-3.5" /> Offline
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
