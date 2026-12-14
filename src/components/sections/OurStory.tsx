import { Camera, Coffee, Gem, Heart, Home, Plane, Sparkles, Star, type LucideIcon } from "lucide-react";
import { wedding } from "@/config/wedding";
import type { Person, StoryMilestone } from "@/types/wedding";
import { cn } from "@/lib/utils";
import { T } from "@/i18n/T";
import { Leaf, Rose } from "@/components/illustrations/botanicals";
import { FloralCorner } from "@/components/illustrations/FloralCorner";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { ImagePlaceholder } from "@/components/ui/ImagePlaceholder";
import { SectionHeading } from "@/components/ui/SectionHeading";

const ICONS: Record<StoryMilestone["icon"], LucideIcon> = {
  sparkles: Sparkles,
  coffee: Coffee,
  plane: Plane,
  heart: Heart,
  ring: Gem,
  camera: Camera,
  home: Home,
  star: Star,
};

function PersonCard({ person, role, delay }: { person: Person; role: string; delay: number }) {
  return (
    <ScrollReveal delay={delay} className="paper gold-frame relative rounded-[2rem] p-6 text-center shadow-[var(--shadow-card)] sm:p-8">
      <ImagePlaceholder
        image={person.photo}
        sizes="(max-width: 640px) 60vw, 240px"
        className="mx-auto aspect-[4/5] w-44 rounded-[50%] border-4 border-ivory shadow-[var(--shadow-soft)] sm:w-52"
        showBadge={false}
      />
      <p className="eyebrow mt-6"><T>{role}</T></p>
      <h3 className="mt-2 text-4xl font-medium"><T>{person.fullName}</T></h3>
      <p className="mt-1 font-serif text-lg italic text-gold-dark"><T>{person.parentsLine}</T></p>
      <p className="mt-4 text-[0.98rem] leading-relaxed text-ink"><T>{person.bio}</T></p>
      {person.photo.placeholder && (
        <p className="mt-3 text-xs uppercase tracking-wider text-ink-soft/80"><T>Portrait placeholder</T></p>
      )}
    </ScrollReveal>
  );
}

export function OurStory() {
  const { story, bride, groom } = wedding;
  return (
    <section id="story" aria-labelledby="story-title" className="section paper-sand overflow-hidden">
      <FloralCorner corner="top-right" className="absolute -right-8 -top-8 w-40 opacity-80 sm:w-60" />
      <div className="container-narrow">
        <SectionHeading id="story-title" eyebrow={wedding.sections.story.eyebrow} title={story.title} subtitle={story.subtitle} />

        <div className="relative grid gap-8 md:grid-cols-2 md:gap-10">
          <PersonCard person={bride} role="The Bride" delay={0} />
          <PersonCard person={groom} role="The Groom" delay={0.12} />
          <div
            aria-hidden
            className="absolute left-1/2 top-1/2 hidden size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-gold/50 bg-ivory font-script text-4xl text-gold-dark shadow-[var(--shadow-card)] md:grid"
          >
            &amp;
          </div>
        </div>

        <ol className="relative mx-auto mt-20 max-w-4xl" aria-label="Our journey timeline">
          <span
            aria-hidden
            className="absolute bottom-4 left-6 top-4 w-px bg-linear-to-b from-transparent via-gold/70 to-transparent md:left-1/2"
          />
          {story.milestones.map((m, i) => {
            const Icon = ICONS[m.icon];
            const right = i % 2 === 1;
            return (
              <li key={m.id} className="relative mb-10 pl-16 last:mb-0 md:mb-14 md:grid md:grid-cols-2 md:gap-14 md:pl-0">
                <span
                  aria-hidden
                  className="absolute left-6 top-6 z-10 grid size-12 -translate-x-1/2 place-items-center rounded-full border border-gold/60 bg-ivory text-gold-dark shadow-[var(--shadow-card)] md:left-1/2"
                >
                  <Icon className="size-5" />
                </span>
                <ScrollReveal
                  x={right ? 30 : -30}
                  y={10}
                  className={cn("md:col-span-1", right ? "md:col-start-2" : "md:col-start-1 md:text-right")}
                >
                  <article className="paper relative overflow-hidden rounded-3xl border border-gold/30 p-6 shadow-[var(--shadow-card)] sm:p-7">
                    <svg
                      viewBox="0 0 120 80"
                      aria-hidden
                      className={cn("absolute -bottom-4 w-24 opacity-50", right ? "-right-4" : "-right-4 md:-left-4 md:right-auto md:-scale-x-100")}
                    >
                      <Leaf x={20} y={60} rotate={-40} length={40} light />
                      <Leaf x={40} y={66} rotate={-80} length={34} />
                      <Rose x={30} y={62} scale={0.6} variant="blush" />
                    </svg>
                    <p className="eyebrow tracking-[0.2em]"><T>{m.dateLabel}</T></p>
                    <h3 className="mt-2 text-3xl font-medium"><T>{m.title}</T></h3>
                    <p className="relative mt-3 leading-relaxed text-ink"><T>{m.description}</T></p>
                  </article>
                </ScrollReveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
