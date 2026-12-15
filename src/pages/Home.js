import Header from "../components/public/PublicHeader";
import HeroSection from "../sections/HeroSection";
import AboutSection from "../sections/AboutSection";
import ProgramsSection from "../sections/ProgramsSection";
import CoursesSection from "../sections/CoursesSection";
import FacultySection from "../sections/FacultySection";
import AdmissionsSection from "../sections/AdmissionsSection";
import TestimonialsSection from "../sections/TestimonialsSection";
import ContactSection from "../sections/ContactSection";
import Footer from "components/Footer";
import FloatingAiChatBubble from "sections/AiChatPreview";

export default function Home() {
  return (
    <>
      <Header />
      <FloatingAiChatBubble></FloatingAiChatBubble>
      <HeroSection />
      <AboutSection />
      <ProgramsSection />
      <CoursesSection />
      <FacultySection />
      <AdmissionsSection />
      <TestimonialsSection />
      <ContactSection />
      <Footer />
    </>
  );
}