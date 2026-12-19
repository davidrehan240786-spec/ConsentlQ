import TextBlockAnimation from "./ui/text-block-animation";

export default function About() {
  return (
    <section className="py-16 sm:py-24 md:py-32 px-4 sm:px-6" id="about">
      <div className="max-w-[1200px] mx-auto space-y-6 sm:space-y-8">
        <TextBlockAnimation blockColor="#ffffff" duration={0.6} delay={0.1}>
          <div className="inline-block px-4 py-1.5 rounded-full glass border-white/10 text-[11px] sm:text-[12px] font-medium text-white/50 uppercase tracking-wider">
            ● Our Purpose
          </div>
        </TextBlockAnimation>

        <div className="w-full space-y-5 sm:space-y-6">
          <TextBlockAnimation blockColor="#ffffff" duration={0.8} stagger={0.05}>
            <p className="text-base sm:text-xl md:text-2xl lg:text-3xl font-bold tracking-tight leading-snug sm:leading-tight text-white">
              ConsentIQ helps business administrators, privacy teams and compliance reviewers turn dense privacy policies into structured, plain-language insights—surface unclear or potentially risky consent practices and maintain traceable records of consent withdrawal and data deletion requests.
            </p>
          </TextBlockAnimation>
          <p className="text-xs sm:text-sm uppercase tracking-[0.16em] sm:tracking-[0.2em] text-white/40 font-semibold">
            Understand Consent. Identify Risks. Maintain Evidence.
          </p>
        </div>
      </div>
    </section>
  );
}
