import BackgroundGlow from "../animations/BackgroundGlow";
import Container from "../components/common/layout/Container";

export default function AuthLayout({ children }) {

  return (
    <div className="bg-[#020617] min-h-screen flex items-center">

      <BackgroundGlow />

      <Container className="max-w-md">
        {children}
      </Container>

    </div>
  );
}