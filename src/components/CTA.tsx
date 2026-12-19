import { motion } from "motion/react";
import { Link } from "react-router-dom";

export default function CTA() {
  return (
    <section className="py-16 md:py-28 px-4 sm:px-6">
      <div className="max-w-[1200px] mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative glass p-6 sm:p-12 md:p-20 lg:p-28 rounded-[2rem] sm:rounded-[3.5rem] overflow-hidden text-center group"
        >
          <div className="absolute top-0 right-0 w-[300px] h-[300px] sm:w-[500px] sm:h-[500px] bg-gradient-to-bl from-blue-500/20 via-emerald-500/10 to-transparent blur-[120px] -z-10 group-hover:scale-110 transition-transform duration-1000" />

          <div className="relative z-10 max-w-3xl mx-auto">
            <h2 className="text-2xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-5 md:mb-10 leading-tight">
              Understand Consent. Identify Risks. Maintain Evidence.
            </h2>
            <p className="text-base sm:text-xl text-white/50 mb-8 md:mb-14 leading-relaxed">
              Review privacy policies clearly and track withdrawal and deletion requests with a structured audit trail.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
              <Link
                to="/dashboard"
                className="w-full sm:w-auto bg-white text-black px-6 sm:px-10 md:px-12 py-4 sm:py-5 min-h-[48px] inline-flex items-center justify-center rounded-full font-bold text-base sm:text-lg hover:bg-white/90 transition-all shadow-[0_0_30px_rgba(255,255,255,0.2)] text-center"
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
