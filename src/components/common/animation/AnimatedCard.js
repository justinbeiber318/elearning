import ScrollRevealAnimation from "../../../animations/ScrollRevealAnimation";
import BackgroundGlow from "../../../animations/BackgroundGlow";

export default function AnimatedCard({
  children
}) {
  return (
    <ScrollRevealAnimation>

      <BackgroundGlow>
        {children}
      </BackgroundGlow>

    </ScrollRevealAnimation>
  );
}