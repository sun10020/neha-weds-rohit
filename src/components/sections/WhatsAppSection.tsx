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
          eyebrow={wedding.sections.whatsapp.eyebrow}
          title={
            <>
              <T>{wedding.sections.whatsapp.title}</T> <span aria-hidden>❤️</span>
            </>
          }
          subtitle={<T vars={{ couple: wedding.whatsapp.recipientLabel }}>{wedding.sections.whatsapp.subtitle ?? ""}</T>}
        />
        <WhatsAppGreetings />
        <div className="mt-16 text-center">
          <p className="font-serif text-2xl italic text-ink"><T>{wedding.sections.whatsapp.shareQuestion}</T></p>
          <ShareInvitation className="mt-5" />
        </div>
      </div>
    </section>
  );
}
