import ScrollRevealAnimation from "../animations/ScrollRevealAnimation";

export default function SectionWrapper({
  children,
  className = ""
}) {
  return (
    <ScrollRevealAnimation>

      <section
        className={`
          max-w-7xl mx-auto
          px-6 py-20
          ${className}
        `}
      >
        {children}
      </section>

    </ScrollRevealAnimation>
  );
}