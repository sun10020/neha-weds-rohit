import type { ReactNode } from "react";
import { OrnamentDivider } from "@/components/illustrations/OrnamentDivider";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  id?: string;
  className?: string;
  as?: "h1" | "h2";
}

export function SectionHeading({ eyebrow, title, subtitle, id, className, as: Tag = "h2" }: SectionHeadingProps) {
  return (
    <ScrollReveal className={cn("mx-auto mb-12 max-w-2xl text-center sm:mb-16", className)}>
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <Tag id={id} className="text-[2.6rem] font-medium leading-[1.05] sm:text-6xl">
        {title}
      </Tag>
      <OrnamentDivider className="mt-5" />
      {subtitle && <p className="mt-5 font-serif text-xl italic text-ink-soft sm:text-2xl">{subtitle}</p>}
    </ScrollReveal>
  );
}
