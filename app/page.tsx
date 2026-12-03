import NavBar from "@/components/NavBar";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import ProgrammePhasesSection from "@/components/ProgrammePhasesSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import PricingSection from "@/components/PricingSection";
import FaqSection from "@/components/FaqSection";
import PageFooter from "@/components/PageFooter";
import { getOpenSeasonAvailability } from "@/lib/public-season";

// Rebuild the page at most once a minute (and instantly when the admin changes places).
export const revalidate = 60;

export default async function Home() {
  const season = await getOpenSeasonAvailability();

  return (
    <>
      <NavBar />
      <main id="main">
        <HeroSection />
        <AboutSection />
        <ProgrammePhasesSection />
        <HowItWorksSection />
        <PricingSection
          placesTaken={season?.placesTaken}
          capacity={season?.capacity}
          seasonName={season?.name}
        />
        <FaqSection />
      </main>
      <PageFooter />
    </>
  );
}
