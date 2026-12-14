import { rsvpEvents } from "@/config/features";
import { wedding } from "@/config/wedding";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RsvpForm } from "./RsvpForm";

export function RsvpSection() {
  if (!wedding.rsvp.enabled || !rsvpEvents.length) return null;
  return (
    <section id="rsvp" aria-labelledby="rsvp-title" className="section paper-sand overflow-hidden">
      <div className="container-narrow">
        <SectionHeading id="rsvp-title" eyebrow="Kindly respond" title="RSVP" subtitle="Let us know if you'll be celebrating with us" />
        <RsvpForm />
      </div>
    </section>
  );
}
