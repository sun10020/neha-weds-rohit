import { SectionHeading } from "@/components/ui/SectionHeading";
import { wedding } from "@/config/wedding";
import { Guestbook } from "./Guestbook";

export function WishesSection() {
  return (
    <section id="wishes" aria-labelledby="wishes-title" className="section overflow-hidden">
      <div className="container-narrow">
        <SectionHeading
          id="wishes-title"
          eyebrow={wedding.sections.guestbook.eyebrow}
          title={wedding.sections.guestbook.title}
          subtitle={wedding.sections.guestbook.subtitle}
        />
        <Guestbook />
      </div>
    </section>
  );
}
