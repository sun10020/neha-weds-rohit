import { AmbientPetals } from "@/components/animations/AmbientPetals";
import { ScrollHint } from "@/components/animations/ScrollHint";
import { WelcomeScreen } from "@/components/intro/WelcomeScreen";
import { BackToTop, MusicToggle } from "@/components/layout/FloatingControls";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ExperienceProvider } from "@/components/providers/ExperienceProvider";
import { EventSection } from "@/components/sections/EventSection";
import { GallerySection } from "@/components/sections/GallerySection";
import { HeroSection } from "@/components/sections/HeroSection";
import { InvitationCard } from "@/components/sections/InvitationCard";
import { OurStory } from "@/components/sections/OurStory";
import { RsvpSection } from "@/components/sections/RsvpSection";
import { ShareMemoriesCta } from "@/components/sections/ShareMemoriesCta";
import { VenueSection } from "@/components/sections/VenueSection";
import { WhatsAppSection } from "@/components/sections/WhatsAppSection";
import { WishesSection } from "@/components/sections/WishesSection";

export default function HomePage() {
  return (
    <ExperienceProvider>
      <WelcomeScreen />
      <Navbar />
      <main id="main">
        <HeroSection />
        <OurStory />
        <EventSection />
        <GallerySection />
        <InvitationCard />
        <RsvpSection />
        <WhatsAppSection />
        <WishesSection />
        <ShareMemoriesCta />
        <VenueSection />
      </main>
      <Footer />
      <AmbientPetals />
      <ScrollHint />
      <MusicToggle />
      <BackToTop />
    </ExperienceProvider>
  );
}
