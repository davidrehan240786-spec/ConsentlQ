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
        <div className="mb-10 sm:mb-16">
          <div className="inline-block px-4 py-1.5 rounded-full glass border-white/10 text-[11px] sm:text-[12px] font-medium text-white/50 mb-5 sm:mb-6 uppercase tracking-wider">
            ● Platform Structure
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight">
            Built for Clear Consent Governance
          </h2>
          <p className="text-white/40 mt-4 text-sm max-w-2xl">
            Structural platform capabilities below reflect the application architecture—no fabricated usage metrics or unverified performance claims.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8 sm:mb-12">
          {highlights.map((stat, i) => (
            <div
              key={i}
              className="glass p-6 sm:p-8 rounded-[1.75rem] sm:rounded-[2rem] hover:-translate-y-2 transition-transform duration-300 relative overflow-hidden animate-on-scroll"
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              <div className="text-[11px] sm:text-[12px] text-white/40 mb-2 uppercase tracking-widest">
                {stat.label}
              </div>
              <div className="text-4xl sm:text-5xl font-bold mb-3 sm:mb-4 tracking-tighter">
                {stat.value}
              </div>
              <p className="text-[13px] text-white/40 leading-relaxed">
                {stat.description}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 animate-on-scroll">
          <Card className="glass border-white/10 rounded-[1.75rem] sm:rounded-[2rem] overflow-hidden relative">
            <CardHeader className="p-5 sm:p-6 pb-2">
              <div className="size-11 sm:size-12 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-4">
                <Eye className="size-5 sm:size-6 text-blue-400" />
              </div>
              <CardTitle className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Consent Transparency
              </CardTitle>
              <CardDescription className="text-white/40 mt-1">
                Structured review for privacy policies and consent language.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-5 sm:p-6 space-y-6 sm:space-y-8 pt-4 sm:pt-6">
              <div className="flex gap-4 group">
                <div className="mt-1 flex-shrink-0 size-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <FileText className="size-4 text-blue-400" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white mb-1">
                    Plain-Language Clause Breakdown
                  </h4>
                  <p className="text-sm text-white/40 leading-relaxed">
                    Extract data categories, processing purposes, third-party sharing, and retention details side-by-side with the original source clause.
                  </p>
                </div>
              </div>
              <div className="flex gap-4 group">
                <div className="mt-1 flex-shrink-0 size-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <ShieldAlert className="size-4 text-amber-400" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white mb-1">
                    Non-Legal Screening Observations
                  </h4>
                  <p className="text-sm text-white/40 leading-relaxed">
                    Surface broad wording and missing policy disclosures with clear severity labels to support internal review—never presented as legal determinations.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass border-white/10 rounded-[1.75rem] sm:rounded-[2rem] overflow-hidden relative">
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
