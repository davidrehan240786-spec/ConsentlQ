import {
  FileSearch,
  ShieldCheck,
  AlertTriangle,
  ClipboardList,
  Scale,
  History,
} from "lucide-react";
import { Link } from "react-router-dom";
import Orb from "./ui/Orb";

const icons = [
  { Icon: FileSearch, color: "text-blue-400", label: "Policy Parsing" },
  { Icon: ShieldCheck, color: "text-emerald-400", label: "Consent Clarity" },
  { Icon: AlertTriangle, color: "text-amber-400", label: "Risk Screening" },
  { Icon: ClipboardList, color: "text-indigo-400", label: "Withdrawal Queue" },
  { Icon: History, color: "text-cyan-400", label: "Audit Trail" },
  { Icon: Scale, color: "text-purple-400", label: "Review Support" },
];

export default function Hero() {
  return (
    <section className="relative min-h-[100dvh] pt-28 sm:pt-36 md:pt-40 pb-14 sm:pb-20 flex flex-col items-center justify-center overflow-hidden bg-black">
      {/* Orb Background */}
      <div className="absolute inset-0 z-0 opacity-50">
        <Orb
          hoverIntensity={2}
          rotateOnHover
          hue={210}
          forceHoverState={false}
          backgroundColor="#000000"
        />
      </div>

      {/* Floating Elements - Left (Preserved layout) */}
      <div className="absolute left-[4%] 2xl:left-[8%] top-[30%] hidden xl:block z-20">
        <div className="absolute -inset-20 bg-amber-500/10 blur-[100px] rounded-full animate-pulse" />

        <div className="glass p-4 rounded-2xl w-64 mb-6 animate-float relative border-amber-500/20">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
              High Risk · Demo
            </span>
          </div>
          <p className="text-xs text-white/60 leading-relaxed">
            Retention period stated as &ldquo;as long as necessary&rdquo; without fixed duration.
          </p>
        </div>

        <div className="glass p-4 rounded-2xl w-56 ml-12 animate-float [animation-delay:1s] relative border-blue-500/20">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
              <FileSearch className="w-4 h-4 text-blue-400" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-blue-300">
              Clause Translated
            </span>
          </div>
          <p className="text-[11px] text-white/50">
            Plain-language purpose &amp; sharing breakdown ready.
          </p>
        </div>
      </div>

      {/* Floating Elements - Right (Preserved layout) */}
      <div className="absolute right-[4%] 2xl:right-[8%] top-[25%] hidden xl:block z-20">
        <div className="absolute -inset-20 bg-emerald-500/10 blur-[100px] rounded-full animate-pulse [animation-delay:1s]" />

        <div className="glass p-4 rounded-2xl w-72 mb-6 animate-float [animation-delay:0.5s] relative border-emerald-500/20">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
              <History className="w-4 h-4 text-emerald-400" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-300">
              Audit Event · Illustrative
            </span>
          </div>
          <div className="text-emerald-400 font-mono text-xs leading-relaxed">
            WD-2026-1001 · Processing → Completed
          </div>
        </div>

        <div className="glass p-4 rounded-2xl w-48 mr-12 animate-float [animation-delay:1.5s] relative border-indigo-500/20">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center">
              <ClipboardList className="w-4 h-4 text-indigo-400" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-300">
              Evidence Log
            </span>
          </div>
          <p className="text-[11px] text-white/50">
            Timestamped lifecycle history preserved.
          </p>
        </div>
      </div>

      {/* Hero Content */}
      <div className="max-w-[1000px] w-full px-4 sm:px-6 flex flex-col items-center text-center z-10 relative">
        <div className="inline-flex items-center gap-2 sm:gap-3 px-3.5 sm:px-4 py-2 rounded-full glass border-white/15 text-[11px] sm:text-[13px] font-medium text-white/70 mb-6 sm:mb-8 relative overflow-hidden group max-w-full">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-emerald-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <ShieldCheck className="w-4 h-4 text-emerald-400 relative z-10 shrink-0" />
          <span className="relative z-10 leading-snug">AI-Powered Consent Intelligence Platform</span>
        </div>

        <h1 className="text-[2rem] sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.12] sm:leading-[1.1] mb-5 sm:mb-6 text-white max-w-4xl">
          Understand Your Privacy. Take Control of Consent.
        </h1>

        <p className="text-sm sm:text-lg md:text-xl text-zinc-400 max-w-2xl mb-8 sm:mb-10 leading-relaxed">
          An intelligent platform helping businesses simplify privacy policies, identify transparency gaps and manage consent withdrawal records.
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto max-w-sm sm:max-w-none">
          <Link
            to="/policy-analysis"
            className="w-full sm:w-auto px-7 sm:px-8 py-3.5 min-h-[48px] inline-flex items-center justify-center rounded-full bg-white text-black font-bold text-sm hover:bg-white/90 transition-all shadow-[0_0_30px_rgba(255,255,255,0.18)] text-center"
          >
            Analyse Privacy Policy
          </Link>
          <Link
            to="/dashboard"
            className="w-full sm:w-auto px-7 sm:px-8 py-3.5 min-h-[48px] inline-flex items-center justify-center rounded-full glass border-white/15 text-white font-semibold text-sm hover:bg-white/10 transition-all text-center"
          >
            Open Dashboard
          </Link>
        </div>
      </div>

      {/* Bottom Icons (Preserved layout) */}
      <div className="mt-14 sm:mt-20 md:mt-28 flex flex-wrap justify-center gap-3 sm:gap-6 md:gap-10 px-4 sm:px-6 relative z-10">
        {icons.map(({ Icon, color, label }, i) => (
          <div
            key={i}
            title={label}
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border border-white/10 flex items-center justify-center hover:border-white/30 transition-colors"
          >
            <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${color}`} />
          </div>
        ))}
      </div>
    </section>
  );
}
