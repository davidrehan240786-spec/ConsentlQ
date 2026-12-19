import {
  FileSearch,
  AlertTriangle,
  ClipboardList,
  ShieldCheck,
  History,
  Server,
  Info,
  CheckCircle2,
  ArrowUpRight,
} from "lucide-react";
import { Line, LineChart, ResponsiveContainer } from "recharts";

export default function Product() {
  const severityCards = [
    {
      icon: <AlertTriangle className="w-4 h-4 text-red-400" />,
      label: "High Severity",
    },
    {
      icon: <AlertTriangle className="w-4 h-4 text-amber-400" />,
      label: "Medium Severity",
    },
    {
      icon: <ShieldCheck className="w-4 h-4 text-blue-400" />,
      label: "Low Severity",
    },
    {
      icon: <Info className="w-4 h-4 text-zinc-400" />,
      label: "Informational",
    },
    {
      icon: <FileSearch className="w-4 h-4 text-indigo-400" />,
      label: "Missing Details",
    },
    {
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
      label: "Suggested Fixes",
    },
  ];

  const illustrativeCards = [
    {
      date: "Illustrative Example",
      label: "Withdrawal Lifecycle",
      color: "bg-emerald-500/15",
      icon: <ClipboardList className="text-emerald-400" />,
      data: [{ v: 1 }, { v: 2 }, { v: 3 }, { v: 4 }],
      chartColor: "#34d399",
      status: "4 Tracked Stages",
    },
    {
      date: "Illustrative Preview",
      label: "Risk Screening Mix",
      color: "bg-amber-500/15",
      icon: <AlertTriangle className="text-amber-400" />,
      active: true,
      data: [{ v: 2 }, { v: 4 }, { v: 3 }, { v: 5 }, { v: 6 }],
      chartColor: "#f59e0b",
      status: "Screening Observations",
    },
  ];

  return (
    <section className="py-16 sm:py-24 md:py-32 px-4 sm:px-6 space-y-16 sm:space-y-24 md:space-y-40 overflow-x-clip">
      <div className="max-w-[1200px] mx-auto">
        <div className="inline-block px-4 py-1.5 rounded-full glass border-white/10 text-[11px] sm:text-[12px] font-medium text-white/50 mb-5 sm:mb-6 uppercase tracking-wider">
          ● Product Walkthrough
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-10 sm:mb-14 md:mb-20">
          Structured Consent Intelligence
        </h2>

        {/* 1. AI Consent Translator */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-20 items-center animate-on-scroll">
          <div className="glass p-5 sm:p-6 md:p-8 rounded-[1.75rem] sm:rounded-[2rem] md:rounded-[3rem] shadow-2xl relative overflow-hidden group min-w-0">
            <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="space-y-4 sm:space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] uppercase tracking-widest text-white/40 font-bold">
                <span>Illustrative Policy Input</span>
                <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 whitespace-nowrap">
                  Demo Example
                </span>
              </div>
              <div className="flex justify-end">
                <div className="glass px-4 md:px-6 py-3 md:py-4 rounded-[1.5rem] md:rounded-[2rem] rounded-tr-none text-[13px] md:text-[14px] max-w-[92%] md:max-w-[85%] text-white/80 break-words">
                  &ldquo;We retain personal information for as long as necessary to fulfill business purposes and enforce agreements.&rdquo;
                </div>
              </div>
              <div className="flex justify-start">
                <div className="bg-white/10 px-4 md:px-6 py-3 md:py-4 rounded-[1.5rem] md:rounded-[2rem] rounded-tl-none text-[13px] md:text-[14px] max-w-[92%] md:max-w-[85%] text-white/70 space-y-2 break-words">
                  <span className="text-amber-400 font-bold block">
                    High Screening Concern · Unspecified Retention
                  </span>
                  <p>
                    No concrete expiration timeframe is defined. Specify retention durations by data category and deletion triggers.
                  </p>
                  <p className="text-[11px] text-white/40">
                    Third-Party Sharing: Not specified in supplied policy.
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div>
            <div className="w-12 h-12 rounded-2xl glass flex items-center justify-center mb-6 md:mb-8">
              <FileSearch className="w-6 h-6" />
            </div>
            <h3 className="text-3xl md:text-4xl font-bold mb-4 md:mb-6">
              AI Consent Translator
            </h3>
            <p className="text-base md:text-lg text-brand-text-secondary leading-relaxed mb-6">
              Submit pasted privacy policy text or attach a PDF document to receive a single structured response containing an executive summary, clause-wise plain-language translations, risk observations, and missing policy disclosures.
            </p>
            <p className="text-xs text-white/40 leading-relaxed">
              Example shown above is illustrative demo content. Live AI processing is handled securely by the backend service (<code className="text-white/60">POST /api/analyze</code>).
            </p>
          </div>
        </div>
      </div>

      {/* 2. Consent Reality & Risk Checker */}
      <div className="max-w-[1200px] mx-auto animate-on-scroll">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div className="order-2 lg:order-1">
            <div className="w-12 h-12 rounded-2xl glass flex items-center justify-center mb-6 md:mb-8">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-3xl md:text-4xl font-bold mb-4 md:mb-6">
              Consent Reality &amp; Risk Checker
            </h3>
            <p className="text-base md:text-lg text-brand-text-secondary leading-relaxed">
              Built directly into the same Policy Analysis workflow without duplicate requests. Every screening finding includes a severity tier, explanation of the concern, source clause reference where available, and a suggested improvement.
            </p>
          </div>
          <div className="order-1 lg:order-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {severityCards.map((item, i) => (
              <div
                key={i}
                className="glass p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] flex items-center gap-4 hover:bg-white/5 transition-all group relative overflow-hidden"
              >
                <div className="w-10 h-10 rounded-xl glass flex items-center justify-center group-hover:scale-110 transition-transform">
                  {item.icon}
                </div>
                <span className="text-[13px] font-medium text-white/70">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Illustrative Trend Views */}
      <div className="max-w-[1200px] mx-auto animate-on-scroll">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div className="flex gap-4 md:gap-6 overflow-x-auto pt-4 pb-8 hide-scrollbar px-4 -mx-4 md:px-2 md:mx-0 snap-x snap-mandatory min-w-0">
            {illustrativeCards.map((card, i) => (
              <div
                key={i}
                className={`flex-shrink-0 snap-center w-56 sm:w-60 md:w-64 glass p-5 sm:p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] transition-all duration-500 relative overflow-hidden ${
                  card.active
                    ? "sm:scale-105 md:scale-110 border-white/20 shadow-[0_0_40px_rgba(255,255,255,0.05)]"
                    : "opacity-70 sm:opacity-60 sm:scale-95"
                }`}
              >
                <div className="text-[10px] md:text-[11px] text-white/40 mb-6 uppercase tracking-widest">
                  {card.date}
                </div>
                <div
                  className={`w-16 h-16 md:w-20 md:h-20 rounded-full ${card.color} flex items-center justify-center mb-6 mx-auto`}
                >
                  {card.icon}
                </div>
                <div className="h-16 md:h-20 w-full mb-6">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={card.data}>
                      <Line
                        type="monotone"
                        dataKey="v"
                        stroke={card.chartColor}
                        strokeWidth={2}
                        dot={false}
                        className={card.active ? "animate-dash-line" : ""}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="text-center">
                  <div className="text-base md:text-lg font-bold mb-1">
                    {card.label}
                  </div>
                  <p
                    className={`text-[12px] font-medium ${
                      card.active ? "text-amber-400" : "text-emerald-400"
                    }`}
                  >
                    {card.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div>
            <div className="w-12 h-12 rounded-2xl glass flex items-center justify-center mb-6 md:mb-8">
              <History className="w-6 h-6" />
            </div>
            <h3 className="text-3xl md:text-4xl font-bold mb-4 md:mb-6">
              Screening &amp; Lifecycle Visibility
            </h3>
            <p className="text-base md:text-lg text-brand-text-secondary leading-relaxed">
              Monitor policies analysed, active withdrawal requests, severity distributions, and chronological status updates from a single business dashboard. Charts distinguish illustrative demo data from live database records.
            </p>
          </div>
        </div>
      </div>

      {/* 4. Architecture & Governance */}
      <div className="max-w-[1200px] mx-auto animate-on-scroll">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div className="md:pr-10">
            <div className="w-12 h-12 rounded-2xl glass flex items-center justify-center mb-6 md:mb-8">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-3xl md:text-4xl font-bold mb-4 md:mb-6">
              Consent Withdrawal &amp; Audit Tracker
            </h3>
            <p className="text-base md:text-lg text-brand-text-secondary leading-relaxed">
              Designed around traceable recordkeeping: every status change appends a new immutable audit event with the prior status, updated status, timestamp, and optional action note.
            </p>
          </div>
          <div className="space-y-4">
            {[
              {
                label: "Immutable Audit Events",
                icon: <History className="w-5 h-5 text-emerald-400" />,
              },
              {
                label: "Structured Status Lifecycle",
                icon: <ClipboardList className="w-5 h-5 text-blue-400" />,
              },
              {
                label: "Backend API-Ready Architecture",
                icon: <Server className="w-5 h-5 text-purple-400" />,
              },
            ].map((tool, i) => (
              <div
                key={i}
                className="glass p-4 sm:p-6 md:p-8 rounded-[1.5rem] md:rounded-[2rem] flex items-center justify-between gap-3 hover:bg-white/5 transition-all group relative overflow-hidden"
              >
                <div className="flex items-center gap-3 sm:gap-4 md:gap-6 min-w-0">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl glass flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    {tool.icon}
                  </div>
                  <span className="text-base sm:text-lg md:text-xl font-bold opacity-85 truncate">
                    {tool.label}
                  </span>
                </div>
                <div className="w-8 h-8 md:w-10 md:h-10 glass rounded-full flex items-center justify-center shrink-0 opacity-60 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
