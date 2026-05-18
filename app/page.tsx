import NavBar from "@/components/NavBar";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import ProgrammePhasesSection from "@/components/ProgrammePhasesSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import PricingSection from "@/components/PricingSection";
import FaqSection from "@/components/FaqSection";
import PageFooter from "@/components/PageFooter";

export default function Home() {
  return (
    <>
      <NavBar />
      <main>
        <HeroSection />
        <AboutSection />
        <ProgrammePhasesSection />
        <HowItWorksSection />
        <PricingSection />
        <FaqSection />
      </main>
      <PageFooter />
    </>
  );
}
