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
        <div className="mb-10 sm:mb-16">
          <div className="inline-block px-4 py-1.5 rounded-full glass border-white/10 text-[11px] sm:text-[12px] font-medium text-white/50 mb-5 sm:mb-6 uppercase tracking-wider">
            ● Core Capabilities
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight">
            Three Focused Workflows
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
          {capabilities.map((cap, i) => (
            <div
              key={i}
              className="group glass p-6 sm:p-8 lg:p-10 rounded-[1.75rem] sm:rounded-[2.25rem] lg:rounded-[2.5rem] hover:-translate-y-[6px] hover:border-white/20 hover:shadow-[0_0_40px_rgba(255,255,255,0.05)] transition-all duration-300 relative overflow-hidden animate-on-scroll flex flex-col"
              style={{ transitionDelay: `${i * 150}ms` }}
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl glass flex items-center justify-center mb-6 sm:mb-8 group-hover:scale-110 transition-transform">
                {cap.icon}
              </div>
              <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-3 sm:mb-4">{cap.title}</h3>
              <p className="text-sm sm:text-base text-brand-text-secondary leading-relaxed flex-1 mb-6">
                {cap.description}
              </p>
              <Link
                to={cap.to}
                className="inline-flex items-center min-h-[40px] text-xs font-bold uppercase tracking-widest text-white/60 group-hover:text-white transition-colors"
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
