import NavBar from "@/components/NavBar";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import ProgrammePhasesSection from "@/components/ProgrammePhasesSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import PricingSection from "@/components/PricingSection";
import PrivateSessionsSection from "@/components/PrivateSessionsSection";
import FaqSection from "@/components/FaqSection";
import PageFooter from "@/components/PageFooter";
import { getOpenModules } from "@/lib/modules";

// Rebuild the homepage at most every 5 minutes, so module/price changes
// from the admin area show up.
export const revalidate = 300;

export default async function Home() {
  const modules = await getOpenModules();

  return (
    <>
      <NavBar />
      <main id="main">
        <HeroSection />
        <AboutSection />
        <ProgrammePhasesSection modules={modules} />
        <HowItWorksSection />
        <PricingSection modules={modules} />
        <PrivateSessionsSection />
        <FaqSection />
      </main>
      <PageFooter />
    </>
  );
}
