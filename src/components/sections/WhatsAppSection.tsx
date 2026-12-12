import { wedding } from "@/config/wedding";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ShareInvitation } from "./ShareInvitation";
import { WhatsAppGreetings } from "./WhatsAppGreetings";
import { T } from "@/i18n/T";

export function WhatsAppSection() {
  return (
    <section id="whatsapp-wishes" aria-labelledby="whatsapp-title" className="section paper-sand overflow-hidden">
      <div className="container-narrow">
        <SectionHeading
          id="whatsapp-title"
          eyebrow="Blessings & greetings"
          title={
            <>
              <T>Send Your Love & Wishes</T> <span aria-hidden>❤️</span>
            </>
          }
          subtitle={<T vars={{ couple: wedding.whatsapp.recipientLabel }}>{"Write a personal note and send it straight to {couple} on WhatsApp"}</T>}
        />
        <WhatsAppGreetings />
        <div className="mt-16 text-center">
          <p className="font-serif text-2xl italic text-ink"><T>Know someone who should see this invitation?</T></p>
          <ShareInvitation className="mt-5" />
        </div>
      </div>
    </section>
  );
}
