import { CalendarPlus, Clock, MapPin, Navigation, Shirt } from "lucide-react";
import type { CSSProperties } from "react";
import type { WeddingEvent } from "@/types/wedding";
import { dateParts, formatLongDate, formatTimeRange, googleCalendarUrl } from "@/lib/date-utils";
import { googleMapsDirectionsUrl } from "@/lib/utils";
import { EventIllustration } from "@/components/illustrations/EventIllustration";
import { T } from "@/i18n/T";

export function EventCard({ event }: { event: WeddingEvent }) {
  const { theme, venue } = event;
  const d = dateParts(event.start);
  const dh = dateParts(event.start, "hi");
  const address = [venue.name, ...venue.addressLines, venue.city].join(", ");
  const directions = venue.mapsUrl ?? googleMapsDirectionsUrl(venue.mapsQuery);
  const style = {
    "--ev-primary": theme.primary,
    "--ev-secondary": theme.secondary,
    "--ev-bg": theme.background,
    "--ev-text": theme.text,
  } as CSSProperties;

  return (
    <article
      id={`event-${event.id}`}
      style={style}
      aria-labelledby={`event-${event.id}-title`}
      className="group relative flex h-full flex-col overflow-hidden rounded-t-[10rem] rounded-b-3xl bg-(--ev-bg) p-2 text-(--ev-text) shadow-[var(--shadow-card)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[var(--shadow-soft)]"
    >
      <div className="relative flex h-full flex-col rounded-t-[9.6rem] rounded-b-[1.25rem] border border-(--ev-secondary) px-6 pb-7 pt-8 sm:px-7">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-1.5 rounded-t-[9.3rem] rounded-b-[1rem] border border-(--ev-secondary) opacity-40"
        />
        <EventIllustration
          id={event.id}
          theme={theme}
          className="mx-auto h-32 w-40 transition-transform duration-700 group-hover:scale-105"
        />

        <p className="mt-3 text-center text-[0.7rem] font-bold uppercase tracking-[0.28em] text-(--ev-primary)">
          <T>{event.tagline}</T>
        </p>
        <h3
          id={`event-${event.id}-title`}
          className="mt-2 text-center font-serif text-[2.1rem] font-semibold leading-tight text-(--ev-primary)"
        >
          <T>{event.name}</T>
        </h3>
        <p className="mt-3 text-center font-serif text-lg italic leading-snug opacity-90"><T>{event.description}</T></p>

        <div className="my-6 flex items-center justify-center gap-4">
          <span className="h-px flex-1 bg-(--ev-secondary) opacity-60" />
          <div className="text-center leading-none">
            <span className="block text-xs font-bold uppercase tracking-[0.2em] opacity-80"><T hi={dh.weekday}>{d.weekday}</T></span>
            <span className="block font-serif text-5xl font-semibold lining-nums text-(--ev-primary)">{d.day}</span>
            <span className="block text-xs font-bold uppercase tracking-[0.2em] opacity-80">
              <T hi={`${dh.month} ${dh.year}`}>{`${d.month} ${d.year}`}</T>
            </span>
          </div>
          <span className="h-px flex-1 bg-(--ev-secondary) opacity-60" />
        </div>

        <dl className="space-y-3 text-[0.95rem]">
          <div className="flex gap-3">
            <dt className="sr-only">Date and time</dt>
            <Clock className="mt-0.5 size-5 shrink-0 text-(--ev-primary)" aria-hidden />
            <dd>
              <span className="block font-bold"><T hi={formatLongDate(event.start, "hi")}>{formatLongDate(event.start)}</T></span>
              <T hi={formatTimeRange(event.start, event.end, "hi")}>{formatTimeRange(event.start, event.end)}</T>
            </dd>
          </div>
          <div className="flex gap-3">
            <dt className="sr-only">Venue</dt>
            <MapPin className="mt-0.5 size-5 shrink-0 text-(--ev-primary)" aria-hidden />
            <dd>
              <span className="block font-bold"><T>{venue.name}</T></span>
              <address className="not-italic"><T>{[...venue.addressLines, venue.city].join(", ")}</T></address>
            </dd>
          </div>
          {event.dressCode && (
            <div className="flex gap-3">
              <dt className="sr-only">Dress code</dt>
              <Shirt className="mt-0.5 size-5 shrink-0 text-(--ev-primary)" aria-hidden />
              <dd><T>{event.dressCode}</T></dd>
            </div>
          )}
        </dl>

        <div className="mt-auto grid gap-2 pt-7">
          <a
            href={directions}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-(--ev-primary) px-4 text-sm font-bold text-white shadow-sm transition hover:brightness-110"
          >
            <Navigation className="size-4" aria-hidden />
            <T>Directions</T>
          </a>
          <a
            href={googleCalendarUrl({
              title: `${event.name} — ${event.tagline}`,
              start: event.start,
              end: event.end,
              details: event.description,
              location: address,
            })}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-(--ev-primary) px-4 text-sm font-bold text-(--ev-primary) transition hover:bg-(--ev-primary) hover:text-white"
          >
            <CalendarPlus className="size-4" aria-hidden />
            <T>Add to Calendar</T>
          </a>
        </div>
      </div>
    </article>
  );
}
