import NavBar from "@/components/NavBar";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import ProgrammePhasesSection from "@/components/ProgrammePhasesSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import PricingSection from "@/components/PricingSection";
import PrivateSessionsSection from "@/components/PrivateSessionsSection";
import FaqSection from "@/components/FaqSection";
import PageFooter from "@/components/PageFooter";

export default function Home() {
  return (
    <>
      <NavBar />
      <main id="main">
        <HeroSection />
        <AboutSection />
        <ProgrammePhasesSection />
        <HowItWorksSection />
        <PricingSection />
        <PrivateSessionsSection />
        <FaqSection />
      </main>
      <PageFooter />
    </>
  );
}
