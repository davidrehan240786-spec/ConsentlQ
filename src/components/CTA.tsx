import { motion } from "motion/react";
import { Link } from "react-router-dom";

export default function CTA() {
  return (
    <section className="py-16 md:py-28 px-4 sm:px-6">
      <div className="max-w-[1200px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="relative glass p-6 sm:p-12 md:p-16 lg:p-20 rounded-2xl border-white/[0.08] overflow-hidden text-center"
        >
          <div className="relative z-10 max-w-3xl mx-auto">
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-semibold tracking-tight mb-4 md:mb-6 leading-tight text-white">
              Understand Consent. Identify Risks. Maintain Evidence.
            </h2>
            <p className="text-sm sm:text-lg text-white/55 mb-8 md:mb-10 leading-relaxed">
              Review privacy policies clearly and track withdrawal and deletion requests with a structured audit trail.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/dashboard"
                className="w-full sm:w-auto bg-white text-black px-7 py-3 min-h-[44px] inline-flex items-center justify-center rounded-xl font-semibold text-sm hover:bg-zinc-200 transition-colors text-center"
              >
                Open ConsentIQ Workspace
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
