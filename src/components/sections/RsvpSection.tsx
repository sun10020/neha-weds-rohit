import { rsvpEvents } from "@/config/features";
import { wedding } from "@/config/wedding";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RsvpForm } from "./RsvpForm";

export function RsvpSection() {
  if (!wedding.rsvp.enabled || !rsvpEvents.length) return null;
  return (
    <section id="rsvp" aria-labelledby="rsvp-title" className="section paper-sand overflow-hidden">
      <div className="container-narrow">
        <SectionHeading id="rsvp-title" eyebrow={wedding.sections.rsvp.eyebrow} title={wedding.sections.rsvp.title} subtitle={wedding.sections.rsvp.subtitle} />
        <RsvpForm />
      </div>
    </section>
  );
}
