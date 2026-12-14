import { pageEnabled, sectionEnabled } from "@/config/features";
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

/** Every block can be switched off in src/config/features.json. */
export default function HomePage() {
  return (
    <ExperienceProvider>
      {sectionEnabled("welcomeScreen") && <WelcomeScreen />}
      <Navbar />
      <main id="main">
        {sectionEnabled("hero") && <HeroSection />}
        {sectionEnabled("story") && <OurStory />}
        {sectionEnabled("events") && <EventSection />}
        {sectionEnabled("gallery") && <GallerySection />}
        {sectionEnabled("invitation") && <InvitationCard />}
        {sectionEnabled("rsvp") && <RsvpSection />}
        {sectionEnabled("whatsappWishes") && <WhatsAppSection />}
        {sectionEnabled("guestbook") && <WishesSection />}
        {sectionEnabled("shareMemoriesBanner") && pageEnabled("shareMemories") && <ShareMemoriesCta />}
        {sectionEnabled("venue") && <VenueSection />}
      </main>
      <Footer />
      {sectionEnabled("flowerPetals") && <AmbientPetals />}
      {sectionEnabled("scrollHint") && <ScrollHint />}
      {sectionEnabled("music") && <MusicToggle />}
      <BackToTop />
    </ExperienceProvider>
  );
}
