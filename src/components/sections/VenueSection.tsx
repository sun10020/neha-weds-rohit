import { BedDouble, Car, MapPin, Navigation, Plane } from "lucide-react";
import { wedding } from "@/config/wedding";
import { googleMapsDirectionsUrl, googleMapsEmbedUrl, googleMapsSearchUrl } from "@/lib/utils";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { FloralCorner } from "@/components/illustrations/FloralCorner";
import { ButtonLink } from "@/components/ui/Button";
import { ImagePlaceholder } from "@/components/ui/ImagePlaceholder";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { T } from "@/i18n/T";

export function VenueSection() {
  const { venue } = wedding;
  const directions = venue.mapsUrl ?? googleMapsDirectionsUrl(venue.mapsQuery);

  return (
    <section id="venue" aria-labelledby="venue-title" className="section paper-sand overflow-hidden">
      <FloralCorner corner="top-left" className="absolute -left-8 -top-8 w-40 opacity-80 sm:w-56" />
      <div className="container-narrow">
        <SectionHeading id="venue-title" eyebrow={wedding.sections.venue.eyebrow} title={venue.name} subtitle={venue.city} />

        <div className="grid items-stretch gap-8 lg:grid-cols-2">
          <ScrollReveal className="paper gold-frame flex flex-col overflow-hidden rounded-[2rem] shadow-[var(--shadow-card)]">
            <ImagePlaceholder image={venue.photo} sizes="(max-width: 1024px) 100vw, 50vw" className="aspect-[3/2]" />
            <div className="flex flex-1 flex-col p-6 sm:p-8">
              <p className="font-serif text-xl italic leading-relaxed text-ink"><T>{venue.description}</T></p>
              <address className="mt-5 flex gap-3 not-italic text-ink-dark">
                <MapPin className="mt-1 size-5 shrink-0 text-gold" aria-hidden />
                <span>
                  <strong className="block"><T>{venue.name}</T></strong>
                  <T>{venue.addressLines.join(", ")}</T>
                  <br />
                  <T>{venue.city}</T>
                </span>
              </address>
              <div className="mt-auto flex flex-wrap gap-3 pt-6">
                <ButtonLink href={directions} external variant="primary" icon={<Navigation className="size-4" aria-hidden />}>
                  <T>Get Directions</T>
                </ButtonLink>
                <ButtonLink href={googleMapsSearchUrl(venue.mapsQuery)} external variant="outline" icon={<MapPin className="size-4" aria-hidden />}>
                  <T>Open in Google Maps</T>
                </ButtonLink>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.1} className="paper gold-frame overflow-hidden rounded-[2rem] p-2 shadow-[var(--shadow-card)]">
            <iframe
              title={`Map showing ${venue.name}`}
              src={googleMapsEmbedUrl(venue.embedQuery ?? venue.mapsQuery)}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full min-h-80 w-full rounded-[1.6rem] border-0 grayscale-[35%] sepia-[15%]"
            />
          </ScrollReveal>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <ScrollReveal className="paper rounded-3xl border border-gold/30 p-6 shadow-[var(--shadow-card)]">
            <h3 className="flex items-center gap-2 text-2xl font-semibold">
              <Car className="size-5 text-gold" aria-hidden /> <T>Parking</T>
            </h3>
            <ul className="mt-4 space-y-2 text-[0.95rem]">
              {venue.parking.map((p) => (
                <li key={p} className="flex gap-2">
                  <span className="mt-2.5 size-1.5 shrink-0 rotate-45 bg-gold" aria-hidden />
                  <T>{p}</T>
                </li>
              ))}
            </ul>
          </ScrollReveal>
          <ScrollReveal delay={0.08} className="paper rounded-3xl border border-gold/30 p-6 shadow-[var(--shadow-card)]">
            <h3 className="flex items-center gap-2 text-2xl font-semibold">
              <Plane className="size-5 text-gold" aria-hidden /> <T>Getting There</T>
            </h3>
            <dl className="mt-4 space-y-3 text-[0.95rem]">
              {venue.travel.map((t) => (
                <div key={t.title}>
                  <dt className="font-bold text-ink-dark"><T>{t.title}</T></dt>
                  <dd><T>{t.detail}</T></dd>
                </div>
              ))}
            </dl>
          </ScrollReveal>
          {venue.accommodation && (
            <ScrollReveal delay={0.16} className="paper rounded-3xl border border-gold/30 p-6 shadow-[var(--shadow-card)]">
              <h3 className="flex items-center gap-2 text-2xl font-semibold">
                <BedDouble className="size-5 text-gold" aria-hidden /> <T>Stay</T>
              </h3>
              <p className="mt-4 text-[0.95rem]"><T>{venue.accommodation}</T></p>
            </ScrollReveal>
          )}
        </div>
      </div>
    </section>
  );
}
