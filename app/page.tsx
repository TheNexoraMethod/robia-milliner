import NavBar from "@/components/NavBar";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import GallerySection from "@/components/GallerySection";
import ProgrammePhasesSection from "@/components/ProgrammePhasesSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import PricingSection from "@/components/PricingSection";
import PrivateSessionsSection from "@/components/PrivateSessionsSection";
import FaqSection from "@/components/FaqSection";
import PageFooter from "@/components/PageFooter";
import { getGalleryPhotos } from "@/lib/gallery";

// Rebuild the homepage at most every 5 minutes, so new gallery photos show up.
export const revalidate = 300;

export default async function Home() {
  const photos = await getGalleryPhotos();

  return (
    <>
      <NavBar />
      <main id="main">
        <HeroSection />
        <AboutSection />
        <GallerySection photos={photos} />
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
