import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import {
  FileText,
  ShieldAlert,
  ClipboardCheck,
  History,
  Layers,
  Eye,
} from "lucide-react";

export default function Stats() {
  const highlights = [
    {
      label: "Core Workflows",
      value: "3",
      description: "Translation, risk screening, and withdrawal tracking in one workspace.",
    },
    {
      label: "Risk Severity Tiers",
      value: "4",
      description: "High, Medium, Low, and Informational screening classifications.",
    },
    {
      label: "Lifecycle Stages",
      value: "4",
      description: "Submitted, Under Review, Processing, and Completed audit statuses.",
    },
    {
      label: "API Contracts",
      value: "6",
      description: "Prepared backend endpoints for health, AI analysis, and persistence.",
    },
  ];

  return (
    <section className="py-16 sm:py-24 md:py-32 px-4 sm:px-6">
      <div className="max-w-[1200px] mx-auto">
        <div className="mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass border-white/10 text-xs font-medium text-white/55 mb-5">
            <span className="size-1.5 rounded-full bg-blue-400" />
            Platform Structure
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-white">
            Built for Clear Consent Governance
          </h2>
          <p className="text-white/50 mt-3 text-sm max-w-2xl leading-relaxed">
            Structural platform capabilities below reflect the application architecture—no fabricated usage metrics or unverified performance claims.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {highlights.map((stat, i) => (
            <div
              key={i}
              className="glass p-5 sm:p-6 rounded-2xl border-white/[0.08] relative overflow-hidden animate-on-scroll"
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              <div className="text-xs font-medium text-white/50 mb-2">
                {stat.label}
              </div>
              <div className="text-3xl sm:text-4xl font-semibold mb-2 tracking-tight tabular-nums text-white">
                {stat.value}
              </div>
              <p className="text-xs text-white/45 leading-relaxed">
                {stat.description}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 animate-on-scroll">
          <Card className="glass border-white/[0.08] rounded-2xl overflow-hidden relative">
            <CardHeader className="p-5 sm:p-6 pb-2">
              <div className="size-10 rounded-lg bg-white/[0.05] border border-white/[0.08] flex items-center justify-center mb-4">
                <Eye className="size-5 text-blue-400" />
              </div>
              <CardTitle className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
                Consent Transparency
              </CardTitle>
              <CardDescription className="text-white/45 mt-1">
                Structured review for privacy policies and consent language.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-5 sm:p-6 space-y-5 pt-4">
              <div className="flex gap-3.5">
                <div className="mt-0.5 flex-shrink-0 size-8 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center">
                  <FileText className="size-4 text-white/70" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white mb-1">
                    Plain-Language Clause Breakdown
                  </h4>
                  <p className="text-xs sm:text-sm text-white/50 leading-relaxed">
                    Extract data categories, processing purposes, third-party sharing, and retention details side-by-side with the original source clause.
                  </p>
                </div>
              </div>
              <div className="flex gap-3.5">
                <div className="mt-0.5 flex-shrink-0 size-8 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center">
                  <ShieldAlert className="size-4 text-white/70" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white mb-1">
                    Non-Legal Screening Observations
                  </h4>
                  <p className="text-xs sm:text-sm text-white/50 leading-relaxed">
                    Surface broad wording and missing policy disclosures with clear severity labels to support internal review—never presented as legal determinations.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass border-white/[0.08] rounded-2xl overflow-hidden relative">
            <CardHeader className="p-5 sm:p-6 pb-2">
              <div className="size-11 sm:size-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-4">
                <Layers className="size-5 sm:size-6 text-emerald-400" />
              </div>
              <CardTitle className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Traceable Evidence
              </CardTitle>
              <CardDescription className="text-white/40 mt-1">
                Consistent documentation for withdrawal and deletion handling.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-5 sm:p-6 space-y-6 sm:space-y-8 pt-4 sm:pt-6">
              <div className="flex gap-4 group">
                <div className="mt-1 flex-shrink-0 size-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <ClipboardCheck className="size-4 text-emerald-400" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white mb-1">
                    Lifecycle Status Tracking
                  </h4>
                  <p className="text-sm text-white/40 leading-relaxed">
                    Log consent withdrawal and data deletion requests with unique IDs and move records cleanly from Submitted to Completed.
                  </p>
                </div>
              </div>
              <div className="flex gap-4 group">
                <div className="mt-1 flex-shrink-0 size-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <History className="size-4 text-indigo-400" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white mb-1">
                    Append-Only Audit Events
                  </h4>
                  <p className="text-sm text-white/40 leading-relaxed">
                    Every status transition records the previous status, new status, timestamp, and optional reviewer note without overwriting history.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
