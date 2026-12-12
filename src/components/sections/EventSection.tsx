import { wedding } from "@/config/wedding";
import { formatDate } from "@/lib/date-utils";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EventCard } from "./EventCard";

export function EventSection() {
  const first = wedding.events[0];
  const last = wedding.events[wedding.events.length - 1];
  return (
    <section id="events" aria-labelledby="events-title" className="section overflow-hidden">
      <div className="container-narrow">
        <SectionHeading
          id="events-title"
          eyebrow="Wedding celebrations"
          title="Join Us in Celebrating"
          subtitle={first && last ? `${formatDate(first.start)} – ${formatDate(last.start)}` : "Our wedding celebrations"}
          subtitleHi={first && last ? `${formatDate(first.start, "hi")} – ${formatDate(last.start, "hi")}` : undefined}
        />
        <ul className="flex flex-wrap justify-center gap-8">
          {wedding.events.map((event, i) => (
            <li key={event.id} className="w-full sm:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.35rem)]">
              <ScrollReveal delay={(i % 3) * 0.1} className="h-full">
                <EventCard event={event} />
              </ScrollReveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
