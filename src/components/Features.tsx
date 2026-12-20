import { FileSearch, ShieldAlert, ClipboardList } from "lucide-react";
import { Link } from "react-router-dom";

export default function Features() {
  const capabilities = [
    {
      icon: <FileSearch className="w-6 h-6 text-blue-400" />,
      title: "AI Consent Translator",
      description:
        "Break down lengthy privacy policies into a concise summary and clause-by-clause explanations covering data categories, purposes, sharing, and retention—explicitly flagging unspecified terms.",
      to: "/policy-analysis",
      cta: "Open Policy Analysis",
    },
    {
      icon: <ShieldAlert className="w-6 h-6 text-amber-400" />,
      title: "Consent Reality & Risk Checker",
      description:
        "Integrated into the same analysis workflow to surface High, Medium, Low, and Informational observations alongside source clauses, missing disclosures, and practical improvement suggestions.",
      to: "/policy-analysis",
      cta: "Inspect Risk Checks",
    },
    {
      icon: <ClipboardList className="w-6 h-6 text-emerald-400" />,
      title: "Consent Withdrawal & Audit Tracker",
      description:
        "Create and manage Consent Withdrawal and Data Deletion requests with automatic IDs, controlled lifecycle statuses, optional reviewer notes, and an append-only chronological audit history.",
      to: "/withdrawal-tracker",
      cta: "Open Withdrawal Tracker",
    },
  ];

  return (
    <section className="py-16 sm:py-24 md:py-32 px-4 sm:px-6" id="features">
      <div className="max-w-[1200px] mx-auto">
        <div className="mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass border-white/10 text-xs font-medium text-white/55 mb-5">
            <span className="size-1.5 rounded-full bg-blue-400" />
            Core Capabilities
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-white">
            Three Focused Workflows
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {capabilities.map((cap, i) => (
            <div
              key={i}
              className="group glass p-6 rounded-2xl border-white/[0.08] hover:border-white/20 hover:bg-white/[0.04] transition-colors duration-200 relative overflow-hidden animate-on-scroll flex flex-col"
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              <div className="w-11 h-11 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center mb-5">
                {cap.icon}
              </div>
              <h3 className="text-lg sm:text-xl font-semibold mb-2.5 text-white tracking-tight">{cap.title}</h3>
              <p className="text-sm text-brand-text-secondary leading-relaxed flex-1 mb-5">
                {cap.description}
              </p>
              <Link
                to={cap.to}
                className="inline-flex items-center min-h-[36px] text-xs font-semibold text-white/70 group-hover:text-white transition-colors"
              >
                {cap.cta} →
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
