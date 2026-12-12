import { cn } from "@/lib/utils";

/** Gold ornamental divider with a lotus-diamond centre. */
export function OrnamentDivider({ className, tone = "gold" }: { className?: string; tone?: "gold" | "light" }) {
  const stroke = tone === "gold" ? "url(#g-gold)" : "rgba(255,253,247,0.85)";
  const fill = tone === "gold" ? "#b69a62" : "rgba(255,253,247,0.9)";
  return (
    <svg viewBox="0 0 320 28" aria-hidden="true" className={cn("mx-auto h-6 w-60 sm:w-72", className)}>
      <g fill="none" stroke={stroke} strokeWidth="1.1" strokeLinecap="round">
        <path d="M4,14 H118" opacity="0.6" />
        <path d="M202,14 H316" opacity="0.6" />
        <path d="M118,14 C128,4 138,4 146,14 C138,24 128,24 118,14Z" />
        <path d="M202,14 C192,4 182,4 174,14 C182,24 192,24 202,14Z" />
        <path d="M160,2 L170,14 L160,26 L150,14Z" />
        <path d="M160,7 L165,14 L160,21 L155,14Z" />
      </g>
      <g fill={fill}>
        <circle cx="160" cy="14" r="1.8" />
        <circle cx="100" cy="14" r="1.6" />
        <circle cx="220" cy="14" r="1.6" />
        <circle cx="84" cy="14" r="1.1" />
        <circle cx="236" cy="14" r="1.1" />
      </g>
    </svg>
  );
}

/** Simple paisley-and-dots line for small separators. */
export function DotRule({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("flex items-center justify-center gap-2 text-gold", className)}>
      <span className="h-px w-10 bg-linear-to-r from-transparent to-gold/70" />
      <span className="size-1.5 rotate-45 bg-gold/80" />
      <span className="size-1 rounded-full bg-gold/70" />
      <span className="size-1.5 rotate-45 bg-gold/80" />
      <span className="h-px w-10 bg-linear-to-l from-transparent to-gold/70" />
    </div>
  );
}
