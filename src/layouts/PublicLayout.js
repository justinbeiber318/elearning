import BackgroundGlow from "../animations/BackgroundGlow";
import PublicHeader from "../components/public/PublicHeader";
import Footer from "../components/Footer";

export default function PublicLayout({ children }) {
  return (
    <div className="relative min-h-screen bg-gradient-to-br from-[#020617] via-[#0f172a] to-[#020617] text-white">
      <BackgroundGlow />

      <div className="relative z-10">
        <PublicHeader />
        <main>{children}</main>
        <Footer />
      </div>
    </div>
  );
}