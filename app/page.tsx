import NavBar from "@/components/NavBar";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import FloatingPhoto from "@/components/FloatingPhoto";
import ProgrammePhasesSection from "@/components/ProgrammePhasesSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import PricingSection from "@/components/PricingSection";
import PrivateSessionsSection from "@/components/PrivateSessionsSection";
import FaqSection from "@/components/FaqSection";
import PageFooter from "@/components/PageFooter";
import { getGalleryPhotos } from "@/lib/gallery";
import { getOpenModules } from "@/lib/modules";

// Rebuild the homepage at most every 5 minutes, so new photos and
// module/price changes from the admin area show up.
export const revalidate = 300;

export default async function Home() {
  const [photos, modules] = await Promise.all([getGalleryPhotos(), getOpenModules()]);

  return (
    <>
      <NavBar />
      <main id="main">
        <HeroSection />
        <AboutSection />
        <FloatingPhoto photo={photos[0]} side="right" />
        <ProgrammePhasesSection modules={modules} />
        <FloatingPhoto photo={photos[1]} side="left" />
        <HowItWorksSection />
        <FloatingPhoto photo={photos[2]} side="right" />
        <PricingSection modules={modules} />
        <PrivateSessionsSection />
        <FloatingPhoto photo={photos[3]} side="left" />
        <FaqSection />
      </main>
      <PageFooter />
    </>
  );
}
