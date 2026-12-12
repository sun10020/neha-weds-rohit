import { SectionHeading } from "@/components/ui/SectionHeading";
import { Guestbook } from "./Guestbook";

export function WishesSection() {
  return (
    <section id="wishes" aria-labelledby="wishes-title" className="section overflow-hidden">
      <div className="container-narrow">
        <SectionHeading
          id="wishes-title"
          eyebrow="Digital guestbook"
          title="Words of Love"
          subtitle="Leave a note for the couple — every word will be treasured"
        />
        <Guestbook />
      </div>
    </section>
  );
}
