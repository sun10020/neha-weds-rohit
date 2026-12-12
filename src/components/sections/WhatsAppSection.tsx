import { wedding } from "@/config/wedding";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ShareInvitation } from "./ShareInvitation";
import { WhatsAppGreetings } from "./WhatsAppGreetings";

export function WhatsAppSection() {
  return (
    <section id="whatsapp-wishes" aria-labelledby="whatsapp-title" className="section paper-sand overflow-hidden">
      <div className="container-narrow">
        <SectionHeading
          id="whatsapp-title"
          eyebrow="Blessings & greetings"
          title={
            <>
              Send Your Love &amp; Wishes <span aria-hidden>❤️</span>
            </>
          }
          subtitle={`Write a personal note and send it straight to ${wedding.whatsapp.recipientLabel} on WhatsApp`}
        />
        <WhatsAppGreetings />
        <div className="mt-16 text-center">
          <p className="font-serif text-2xl italic text-ink">Know someone who should see this invitation?</p>
          <ShareInvitation className="mt-5" />
        </div>
      </div>
    </section>
  );
}
