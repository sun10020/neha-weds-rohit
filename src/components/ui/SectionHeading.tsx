import type { ReactNode } from "react";
import { OrnamentDivider } from "@/components/illustrations/OrnamentDivider";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { T } from "@/i18n/T";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Explicit Hindi subtitle (e.g. formatted dates). */
  subtitleHi?: string;
  id?: string;
  className?: string;
  as?: "h1" | "h2";
}

const bilingual = (node: ReactNode, hi?: string) => (typeof node === "string" ? <T hi={hi}>{node}</T> : node);

export function SectionHeading({ eyebrow, title, subtitle, subtitleHi, id, className, as: Tag = "h2" }: SectionHeadingProps) {
  return (
    <ScrollReveal className={cn("mx-auto mb-12 max-w-2xl text-center sm:mb-16", className)}>
      {eyebrow && (
        <p className="eyebrow mb-3">
          <T>{eyebrow}</T>
        </p>
      )}
      <Tag id={id} className="text-[2.6rem] font-medium leading-[1.05] sm:text-6xl">
        {bilingual(title)}
      </Tag>
      <OrnamentDivider className="mt-5" />
      {subtitle && <p className="mt-5 font-serif text-xl italic text-ink-soft sm:text-2xl">{bilingual(subtitle, subtitleHi)}</p>}
    </ScrollReveal>
  );
}
