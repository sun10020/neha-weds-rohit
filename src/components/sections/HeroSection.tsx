import { CalendarHeart, ChevronDown, MapPin } from "lucide-react";
import { sectionEnabled } from "@/config/features";
import { wedding } from "@/config/wedding";
import { formatLongDate } from "@/lib/date-utils";
import { T } from "@/i18n/T";
import { FloralCorner } from "@/components/illustrations/FloralCorner";
import { Mandala } from "@/components/illustrations/Mandala";
import { OrnamentDivider } from "@/components/illustrations/OrnamentDivider";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { ButtonLink } from "@/components/ui/Button";
import { ImagePlaceholder } from "@/components/ui/ImagePlaceholder";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { Countdown } from "./Countdown";
import { LiveStreamButton } from "./LiveStreamButton";

export function HeroSection() {
  const { bride, groom, hero, venue } = wedding;
  return (
    <section id="home" aria-labelledby="hero-title" className="relative isolate overflow-hidden pt-24 pb-16 sm:pt-28 lg:min-h-dvh">
      <Mandala className="absolute -right-40 top-10 -z-10 w-[38rem] animate-spin-slow opacity-[0.12] lg:right-[-10rem] lg:w-[52rem]" />
      <FloralCorner corner="top-left" className="absolute -left-6 top-0 -z-10 hidden w-40 opacity-90 sm:block sm:w-64" />
      <FloralCorner corner="bottom-right" className="absolute -bottom-6 -right-6 -z-10 w-40 opacity-80 sm:w-60" />

      <div className="container-narrow grid items-center gap-12 px-5 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div className="text-center lg:text-left">
          <ScrollReveal>
            <p className="eyebrow">
              <T>{hero.announcement}</T>
            </p>
            <h1 id="hero-title" className="mt-5 font-serif font-medium">
              <span className="block text-[3.6rem] leading-[0.95] sm:text-8xl xl:text-[7.5rem]">
                <T>{bride.firstName}</T>
              </span>
              <span className="my-1 block font-script text-5xl text-gold-dark sm:text-6xl">&amp;</span>
              <span className="block text-[3.6rem] leading-[0.95] sm:text-8xl xl:text-[7.5rem]">
                <T>{groom.firstName}</T>
              </span>
            </h1>
            <OrnamentDivider className="mt-6 lg:mx-0" />
            <p className="mt-5 font-serif text-xl italic text-ink-soft sm:text-2xl">
              <T>{hero.subline}</T>
            </p>
            <div className="mt-6 flex flex-col items-center gap-2 text-ink sm:flex-row sm:justify-center sm:gap-6 lg:justify-start">
              <span className="inline-flex items-center gap-2 font-semibold">
                <CalendarHeart className="size-5 text-gold" aria-hidden />
                <T hi={formatLongDate(wedding.weddingDate, "hi")}>{formatLongDate(wedding.weddingDate)}</T>
              </span>
              <span className="inline-flex items-center gap-2 font-semibold">
                <MapPin className="size-5 text-gold" aria-hidden />
                <T>{venue.city.split(",")[0]!}</T>
              </span>
            </div>
          </ScrollReveal>

          {sectionEnabled("countdown") && (
            <ScrollReveal delay={0.15} className="mx-auto mt-10 max-w-md lg:mx-0">
              <Countdown />
            </ScrollReveal>
          )}

          <ScrollReveal delay={0.25} className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
            <LiveStreamButton />
            {sectionEnabled("events") && (
              <ButtonLink href="#events" variant="primary" size="lg">
                <T>View Celebrations</T>
              </ButtonLink>
            )}
            {sectionEnabled("whatsappWishes") && (
              <ButtonLink href="#whatsapp-wishes" variant="whatsapp" size="lg" icon={<WhatsAppIcon className="size-5" />}>
                <T>Send Wishes on WhatsApp</T>
              </ButtonLink>
            )}
          </ScrollReveal>
        </div>

        <ScrollReveal delay={0.1} y={40} className="relative mx-auto w-full max-w-sm sm:max-w-md">
          <div className="absolute -inset-4 rounded-t-full border border-gold/40" aria-hidden />
          <div className="absolute -inset-2 rounded-t-full border border-gold/25" aria-hidden />
          <ImagePlaceholder
            image={hero.photo}
            eager
            sizes="(max-width: 1024px) 90vw, 40vw"
            className="aspect-[4/5] rounded-t-full shadow-[var(--shadow-soft)]"
          />
          <FloralCorner corner="bottom-left" className="absolute -bottom-10 -left-10 w-36 sm:w-44" />
          <FloralCorner corner="top-right" className="absolute -right-8 top-16 w-24 sm:w-28" />
        </ScrollReveal>
      </div>

      <a
        href="#story"
        className="mx-auto mt-14 flex w-fit flex-col items-center gap-1 text-xs font-bold uppercase tracking-[0.3em] text-gold-dark"
        aria-label="Scroll to our story"
      >
        <T>Scroll</T>
        <ChevronDown className="size-6 animate-bounce" aria-hidden />
      </a>
    </section>
  );
}
