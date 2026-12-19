import { ArticleCardGrid } from "./ui/card-grid";

const guides = [
  {
    id: 1,
    imageSrc:
      "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?q=80&w=1600&auto=format&fit=crop",
    title: "Translating complex privacy clauses into plain language",
    linkText: "Open Policy Analysis",
    linkHref: "/policy-analysis",
  },
  {
    id: 2,
    imageSrc:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?q=80&w=1600&auto=format&fit=crop",
    title: "How to review missing retention and third-party disclosures",
    linkText: "Review Risk Workflow",
    linkHref: "/policy-analysis",
  },
  {
    id: 3,
    imageSrc:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=1600&auto=format&fit=crop",
    title: "Maintaining an append-only audit trail for withdrawal requests",
    linkText: "Open Withdrawal Tracker",
    linkHref: "/withdrawal-tracker",
  },
];

export default function Blog() {
  return (
    <section className="py-16 md:py-28 px-4 sm:px-6">
      <div className="max-w-[1200px] mx-auto">
        <div className="mb-10 md:mb-16 text-center">
          <div className="inline-block px-4 py-1.5 rounded-full glass border-white/10 text-[11px] sm:text-[12px] font-medium text-white/50 mb-5 sm:mb-6 uppercase tracking-wider">
            ● Workflow Guides
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
            Practical Consent Operations
          </h2>
        </div>

        <ArticleCardGrid
          title="Explore ConsentIQ workflows"
          articles={guides}
        />
      </div>
    </section>
  );
}
