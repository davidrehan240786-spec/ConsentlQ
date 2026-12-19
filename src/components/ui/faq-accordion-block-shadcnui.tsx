import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, HelpCircle } from "lucide-react";
import { useState } from "react";
import CometCardDemo from "./comet-card-demo";

export function FAQAccordionBlock() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      question: "How does ConsentIQ analyse privacy policies?",
      answer:
        "Submit pasted privacy policy text or attach an optional PDF document in Policy Analysis. The frontend sends a single request to POST /api/analyze, which returns a structured summary, clause-wise plain-language translations, risk screening findings, and missing policy disclosures.",
    },
    {
      question: "Are the risk findings legal advice or compliance certifications?",
      answer:
        "No. Findings surfaced by the Consent Reality & Risk Checker (High, Medium, Low, and Informational) are AI-generated screening observations designed to assist internal review. They do not constitute legal advice or formal compliance determinations.",
    },
    {
      question: "Is the current preview using live AI or demo data?",
      answer:
        "The frontend is wired to call GET /api/health, POST /api/analyze, and the /api/withdrawals endpoints. When backend endpoints are unavailable, ConsentIQ clearly labels its fallback output as Demo Preview Mode—never presenting mock output as genuine AI analysis.",
    },
    {
      question: "How does the Withdrawal Tracker maintain audit evidence?",
      answer:
        "Every Consent Withdrawal or Data Deletion request receives an automatic unique ID and submission date. Whenever status changes across Submitted, Under Review, Processing, or Completed, a new immutable audit event is appended with previous status, new status, timestamp, and optional note.",
    },
    {
      question: "Are API keys stored in the frontend application?",
      answer:
        "No. AI provider integration (such as OpenAI) belongs strictly on the backend service, and withdrawal records should persist in a backend database rather than browser storage.",
    },
  ];

  return (
    <section className="w-full bg-gradient-to-b from-background to-muted/30 px-4 py-16 md:py-24">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12 text-center md:mb-16"
        >
          <Badge className="mb-4" variant="secondary">
            <HelpCircle className="mr-1 h-3 w-3" />
            FAQ
          </Badge>
          <h2 className="mb-4 text-3xl font-bold tracking-tight md:text-4xl lg:text-5xl">
            Frequently Asked Questions
          </h2>
          <p className="mx-auto max-w-2xl text-base text-muted-foreground md:text-lg">
            Key details about ConsentIQ workflows, screening limitations, audit logging, and backend API readiness.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-7 space-y-4 min-w-0">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index;

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.4 }}
                >
                  <Card className="overflow-hidden border-white/10 bg-white/[0.03] backdrop-blur-md transition-all hover:border-white/20 hover:shadow-md">
                    <motion.button
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      className="flex w-full items-center justify-between p-4 text-left md:p-6"
                      whileHover={{
                        backgroundColor: "rgba(255, 255, 255, 0.03)",
                      }}
                    >
                      <span className="pr-4 text-base font-semibold text-white md:text-lg">
                        {faq.question}
                      </span>
                      <motion.div
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="flex-shrink-0"
                      >
                        <ChevronDown className="h-5 w-5 text-white/50" />
                      </motion.div>
                    </motion.button>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-white/10 p-4 md:p-6">
                            <motion.p
                              initial={{ y: -10 }}
                              animate={{ y: 0 }}
                              className="text-sm text-zinc-400 md:text-base leading-relaxed"
                            >
                              {faq.answer}
                            </motion.p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          <div className="lg:col-span-5 flex justify-center lg:justify-end w-full min-w-0 overflow-hidden px-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="w-full max-w-[340px]"
            >
              <CometCardDemo />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
