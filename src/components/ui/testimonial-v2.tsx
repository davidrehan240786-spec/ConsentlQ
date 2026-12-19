import React from "react";
import { motion } from "framer-motion";
import {
  Building2,
  ClipboardCheck,
  FileSearch,
  History,
  Layers,
  ShieldAlert,
} from "lucide-react";

interface UseCaseCard {
  text: string;
  title: string;
  category: string;
  icon: React.ElementType;
}

const useCases: UseCaseCard[] = [
  {
    title: "Policy Onboarding Review",
    category: "Illustrative Scenario · Admin",
    text: "Business administrators paste a draft privacy policy to generate a plain-language clause summary before publishing updates.",
    icon: FileSearch,
  },
  {
    title: "Retention Gap Screening",
    category: "Illustrative Scenario · Privacy",
    text: "Privacy reviewers flag broad 'as long as necessary' retention wording and document suggested category-level timeframes.",
    icon: ShieldAlert,
  },
  {
    title: "Withdrawal Request Intake",
    category: "Illustrative Scenario · Operations",
    text: "Teams log synthetic or customer-referenced Consent Withdrawal requests with automatic IDs and submission timestamps.",
    icon: ClipboardCheck,
  },
  {
    title: "Third-Party Sharing Clarity",
    category: "Illustrative Scenario · Compliance",
    text: "Missing sub-processor details and unnamed advertising partners are grouped clearly under Missing Policy Information.",
    icon: Layers,
  },
  {
    title: "Data Deletion Traceability",
    category: "Illustrative Scenario · Governance",
    text: "Each Data Deletion status update records previous status, new status, timestamp, and optional reviewer note without overwriting history.",
    icon: History,
  },
  {
    title: "Structured Internal Briefs",
    category: "Illustrative Scenario · Leadership",
    text: "Export-ready screening observations distinguish AI-assisted review notes from formal legal determinations.",
    icon: Building2,
  },
];

const firstColumn = useCases.slice(0, 2);
const secondColumn = useCases.slice(2, 4);
const thirdColumn = useCases.slice(4, 6);

const ScenarioColumn = (props: {
  className?: string;
  items: UseCaseCard[];
  duration?: number;
}) => {
  return (
    <div className={props.className}>
      <motion.ul
        animate={{ translateY: "-50%" }}
        transition={{
          duration: props.duration || 16,
          repeat: Infinity,
          ease: "linear",
          repeatType: "loop",
        }}
        className="flex flex-col gap-6 pb-6 bg-transparent list-none m-0 p-0"
      >
        {[0, 1].map((dupIndex) => (
          <React.Fragment key={dupIndex}>
            {props.items.map(({ text, title, category, icon: Icon }, i) => (
              <motion.li
                key={`${dupIndex}-${i}`}
                aria-hidden={dupIndex === 1 ? "true" : "false"}
                tabIndex={dupIndex === 1 ? -1 : 0}
                whileHover={{ scale: 1.03, y: -6 }}
                className="p-5 sm:p-8 rounded-3xl border border-white/10 shadow-lg shadow-black/20 max-w-xs w-full bg-white/[0.03] backdrop-blur-md transition-all duration-300 cursor-default select-none group focus:outline-none focus:ring-2 focus:ring-white/20"
              >
                <div className="flex items-center gap-3 mb-5">
                  <div className="size-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/80">
                    <Icon className="size-5" />
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="font-semibold tracking-tight leading-5 text-white text-sm">
                      {title}
                    </span>
                    <span className="text-[11px] leading-4 text-white/40 mt-0.5">
                      {category}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-white/60 leading-relaxed text-left">
                  {text}
                </p>
              </motion.li>
            ))}
          </React.Fragment>
        ))}
      </motion.ul>
    </div>
  );
};

export const TestimonialsSectionV2 = () => {
  return (
    <section
      aria-labelledby="scenarios-heading"
      className="bg-transparent py-16 md:py-24 relative overflow-hidden"
    >
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="container px-4 sm:px-6 z-10 mx-auto"
      >
        <div className="flex flex-col items-center justify-center max-w-[600px] mx-auto mb-10 md:mb-16">
          <div className="border border-white/15 py-1 px-4 rounded-full text-xs font-semibold tracking-wide uppercase text-white/60 bg-white/5">
            Illustrative Use Cases
          </div>

          <h2
            id="scenarios-heading"
            className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight mt-6 text-center text-white"
          >
            How Teams Use ConsentIQ
          </h2>
          <p className="text-center mt-5 text-zinc-400 text-base sm:text-lg leading-relaxed max-w-md">
            Representative workflow examples illustrating privacy review and consent governance—no fabricated customer testimonials.
          </p>
        </div>

        <div
          className="flex justify-center gap-6 mt-10 [mask-image:linear-gradient(to_bottom,transparent,black_10%,black_90%,transparent)] max-h-[560px] overflow-hidden"
          role="region"
          aria-label="Illustrative workflow scenarios"
        >
          <ScenarioColumn items={firstColumn} duration={18} />
          <ScenarioColumn items={secondColumn} className="hidden md:block" duration={22} />
          <ScenarioColumn items={thirdColumn} className="hidden lg:block" duration={20} />
        </div>
      </motion.div>
    </section>
  );
};

export default TestimonialsSectionV2;
