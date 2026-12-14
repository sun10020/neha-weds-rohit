import { enabledEvents } from "@/config/features";
import { wedding } from "@/config/wedding";
import { formatDate } from "@/lib/date-utils";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EventCard } from "./EventCard";

export function EventSection() {
  if (!enabledEvents.length) return null;
  const dated = enabledEvents.filter((e) => e.start && e.status !== "celebrated").map((e) => e.start!);
  const first = dated[0];
  const last = dated[dated.length - 1];
  const range = (lang: "en" | "hi") =>
    first && last
      ? formatDate(first, lang) === formatDate(last, lang)
        ? formatDate(first, lang)
        : `${formatDate(first, lang)} – ${formatDate(last, lang)}`
      : undefined;
  return (
    <section id="events" aria-labelledby="events-title" className="section overflow-hidden">
      <div className="container-narrow">
        <SectionHeading
          id="events-title"
          eyebrow={wedding.sections.events.eyebrow}
          title={wedding.sections.events.title}
          subtitle={range("en") ?? "Our wedding celebrations"}
          subtitleHi={range("hi")}
        />
        <ul className="flex flex-wrap justify-center gap-8">
          {enabledEvents.map((event, i) => (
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
