import { wedding } from "@/config/wedding";
import { formatLongDate, formatTime } from "@/lib/date-utils";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { FloralCorner } from "@/components/illustrations/FloralCorner";
import { Ganesha } from "@/components/illustrations/Ganesha";
import { DotRule, OrnamentDivider } from "@/components/illustrations/OrnamentDivider";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PrintInvitationButton } from "./PrintInvitationButton";
import { ShareInvitation } from "./ShareInvitation";
import { T } from "@/i18n/T";

/** Printable formal invitation, styled like a physical card. */
export function InvitationCard() {
  const { invitation, bride, groom, venue } = wedding;
  const ceremony = wedding.events.find((e) => e.id === "wedding");
  const when = ceremony?.start ?? wedding.weddingDate;

  return (
    <section id="invitation" aria-labelledby="invitation-title" className="section overflow-hidden">
      <div className="container-narrow">
        <SectionHeading
          id="invitation-title"
          eyebrow={wedding.sections.invitation.eyebrow}
          title={wedding.sections.invitation.title}
          subtitle={wedding.sections.invitation.subtitle}
        />

        <ScrollReveal y={40} className="mx-auto max-w-[34rem]">
          <article
            id="formal-invitation-card"
            aria-label="Formal wedding invitation"
            className="paper relative overflow-hidden rounded-[1.5rem] p-3 shadow-[var(--shadow-soft)] sm:p-4"
          >
            <div className="relative rounded-[1.1rem] border-2 border-gold/70 p-1.5">
              <div className="relative overflow-hidden rounded-[0.8rem] border border-gold/50 px-6 pb-10 pt-8 text-center sm:px-12 sm:pb-12">
                <FloralCorner corner="top-left" className="absolute -left-3 -top-3 w-24 sm:w-32" />
                <FloralCorner corner="top-right" className="absolute -right-3 -top-3 w-24 sm:w-32" />
                <FloralCorner corner="bottom-left" className="absolute -bottom-3 -left-3 w-24 sm:w-32" />
                <FloralCorner corner="bottom-right" className="absolute -bottom-3 -right-3 w-24 sm:w-32" />

                <div className="relative">
                  <Ganesha className="mx-auto w-16 sm:w-20" />
                  <p lang="hi" className="mt-1 font-devanagari text-base text-gold-dark">
                    {invitation.invocation}
                  </p>

                  <p className="mx-auto mt-5 max-w-xs font-serif text-lg leading-snug text-ink">
                    <span className="block font-semibold text-ink-dark"><T>{invitation.brideFamily}</T></span>
                    <span className="block text-sm italic">&amp;</span>
                    <span className="block font-semibold text-ink-dark"><T>{invitation.groomFamily}</T></span>
                  </p>
                  <p className="mx-auto mt-3 max-w-sm font-serif text-lg italic leading-snug text-ink-soft">
                    <T>{invitation.request}</T>
                  </p>

                  <h3 className="mt-5 font-script text-[3.2rem] font-normal leading-none text-ink-dark sm:text-6xl">
                    <T>{bride.firstName}</T>
                  </h3>
                  <p className="font-serif text-sm italic text-ink-soft"><T>{bride.parentsLine}</T></p>
                  <p className="gold-text my-1 font-script text-4xl"><T>{wedding.sections.invitation.joiner}</T></p>
                  <h3 className="font-script text-[3.2rem] font-normal leading-none text-ink-dark sm:text-6xl">
                    <T>{groom.firstName}</T>
                  </h3>
                  <p className="font-serif text-sm italic text-ink-soft"><T>{groom.parentsLine}</T></p>

                  <OrnamentDivider className="mt-6 w-48" />

                  <p className="mt-4 font-serif text-xl font-semibold uppercase tracking-[0.12em] text-ink-dark sm:text-2xl">
                    <T hi={formatLongDate(when, "hi")}>{formatLongDate(when)}</T>
                  </p>
                  <p className="font-serif text-lg italic text-ink"><T vars={{ time: formatTime(when) }} hi={`??? ???????: ${formatTime(when, "hi")}`}>{"Auspicious muhurat at {time}"}</T></p>

                  <p className="mt-4 font-serif text-lg font-semibold text-ink-dark"><T>{venue.name}</T></p>
                  <p className="font-serif text-base text-ink-soft">
                    <T>{venue.addressLines.join(", ")}</T>
                    <br />
                    <T>{venue.city}</T>
                  </p>

                  <DotRule className="mt-6" />
                  <p className="mt-4 font-serif text-base italic text-ink"><T>{invitation.closing}</T></p>
                  <p className="mt-3 text-[0.7rem] font-bold uppercase tracking-[0.22em] text-gold-dark">
                    <T>{invitation.rsvpNote}</T>
                  </p>
                  <p className="mt-4 font-serif text-base text-ink-soft">
                    <T>{wedding.sections.invitation.complimentsLabel}</T>
                    <span className="block font-semibold text-ink-dark"><T>{invitation.hosts.join(" & ")}</T></span>
                  </p>
                </div>
              </div>
            </div>
          </article>
        </ScrollReveal>

        <div className="mt-10 flex flex-col items-center gap-3" data-print-hide>
          <PrintInvitationButton />
          <ShareInvitation />
        </div>
      </div>
    </section>
  );
}
