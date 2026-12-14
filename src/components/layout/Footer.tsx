import { Camera, Heart } from "lucide-react";
import Link from "next/link";
import { pageEnabled, rsvpEvents, sectionEnabled } from "@/config/features";
import { wedding } from "@/config/wedding";
import { formatDate } from "@/lib/date-utils";
import { FloralCorner } from "@/components/illustrations/FloralCorner";
import { Lotus } from "@/components/illustrations/botanicals";
import { OrnamentDivider } from "@/components/illustrations/OrnamentDivider";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { ButtonLink } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { ShareInvitation } from "@/components/sections/ShareInvitation";
import { T } from "@/i18n/T";

const SHOW_MEMORIES = pageEnabled("shareMemories");
const SHOW_WHATSAPP = sectionEnabled("whatsappWishes");
const LINKS = [
  { href: "/#story", label: "Our Story", show: sectionEnabled("story") },
  { href: "/#events", label: "Celebrations", show: sectionEnabled("events") },
  { href: "/#gallery", label: "Gallery", show: sectionEnabled("gallery") },
  { href: "/#invitation", label: "Invitation", show: sectionEnabled("invitation") },
  { href: "/#rsvp", label: "RSVP", show: sectionEnabled("rsvp") && rsvpEvents.length > 0 },
  { href: "/#whatsapp-wishes", label: "Send Wishes", show: SHOW_WHATSAPP },
  { href: "/#venue", label: "Venue", show: sectionEnabled("venue") },
  { href: "/share-memories", label: "Share Memories", show: SHOW_MEMORIES },
].filter((l) => l.show);

/** Closing message + footer. */
export function Footer() {
  return (
    <footer data-print-hide className="paper-sand relative overflow-hidden border-t border-gold/30">
      <FloralCorner corner="top-left" className="absolute -left-8 -top-8 w-40 opacity-90 sm:w-56" />
      <FloralCorner corner="top-right" className="absolute -right-8 -top-8 w-40 opacity-90 sm:w-56" />

      <div className="section container-narrow text-center">
        <ScrollReveal>
          <svg viewBox="-40 -70 80 80" className="mx-auto h-16 w-20" aria-hidden="true">
            <Lotus x={0} y={0} />
          </svg>
          <h2 className="mt-4 font-script text-6xl text-ink-dark sm:text-7xl"><T>{wedding.closing.title}</T></h2>
          <OrnamentDivider className="mt-4" />
          <p className="mx-auto mt-6 max-w-2xl font-serif text-xl italic leading-relaxed text-ink sm:text-2xl">
            <T>{wedding.closing.message}</T>
          </p>
          <p className="mt-6 font-script text-4xl text-gold-dark"><T>{wedding.closing.signature}</T></p>
          <p className="eyebrow mt-4">
            <T hi={formatDate(wedding.weddingDate, "hi")}>{formatDate(wedding.weddingDate)}</T> · <T>{wedding.venue.city.split(",")[0]!}</T> ·{" "}
            {wedding.hashtag}
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            {SHOW_WHATSAPP && (
              <ButtonLink href="/#whatsapp-wishes" variant="whatsapp" icon={<WhatsAppIcon className="size-5" />}>
                <T>Send Wishes on WhatsApp</T>
              </ButtonLink>
            )}
            {SHOW_MEMORIES && (
              <ButtonLink href="/share-memories" variant="outline" icon={<Camera className="size-4" aria-hidden />}>
                <T>Share Memories</T>
              </ButtonLink>
            )}
          </div>
          <ShareInvitation compact className="mt-3" />
        </ScrollReveal>

        <nav aria-label="Footer" className="mt-14 border-t border-gold/25 pt-8">
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-bold uppercase tracking-[0.14em] text-ink-soft">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-block py-1.5 transition hover:text-gold-dark">
                  <T>{l.label}</T>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6 flex items-center justify-center gap-1.5 text-sm text-ink-soft">
            <Heart className="size-4 fill-rose text-rose" aria-hidden />
            <T vars={{ couple: `${wedding.bride.firstName} & ${wedding.groom.firstName}` }}>{"Made with love for {couple}"}</T>
          </p>
        </nav>
      </div>
    </footer>
  );
}
