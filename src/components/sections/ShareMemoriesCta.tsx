import { Camera, Images, Upload } from "lucide-react";
import { wedding } from "@/config/wedding";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { FloralCorner } from "@/components/illustrations/FloralCorner";
import { ButtonLink } from "@/components/ui/Button";
import { T } from "@/i18n/T";

export function ShareMemoriesCta() {
  return (
    <section aria-labelledby="memories-cta-title" className="section">
      <ScrollReveal className="container-narrow">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-olive px-6 py-14 text-center text-ivory shadow-[var(--shadow-soft)] sm:px-12 sm:py-20">
          <div className="absolute inset-3 rounded-[2rem] border border-ivory/25" aria-hidden />
          <FloralCorner corner="top-left" wash={false} className="absolute -left-6 -top-6 w-32 opacity-90 sm:w-48" />
          <FloralCorner corner="bottom-right" wash={false} className="absolute -bottom-6 -right-6 w-32 opacity-90 sm:w-48" />
          <div className="relative">
            <div className="mx-auto flex w-fit items-center gap-3 text-gold-light">
              <Camera className="size-7" aria-hidden />
              <Images className="size-7" aria-hidden />
            </div>
            <p className="eyebrow mt-4 text-gold-light"><T>{wedding.sections.shareMemories.eyebrow}</T></p>
            <h2 id="memories-cta-title" className="mt-3 text-4xl font-medium text-ivory sm:text-6xl">
              <T>{wedding.sections.shareMemories.title}</T>
            </h2>
            <p className="mx-auto mt-4 max-w-xl font-serif text-xl italic text-ivory/85">
              <T>{wedding.sections.shareMemories.text}</T>
            </p>
            <ButtonLink href="/share-memories" variant="gold" size="lg" className="mt-8" icon={<Upload className="size-5" aria-hidden />}>
              <T>{wedding.sections.shareMemories.button}</T>
            </ButtonLink>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
