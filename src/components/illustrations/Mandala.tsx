import { cn } from "@/lib/utils";

function ring(count: number, radius: number, d: string, opacity = 1) {
  return Array.from({ length: count }, (_, i) => (
    <path
      key={`${radius}-${i}`}
      d={d}
      transform={`rotate(${(360 / count) * i}) translate(0 ${-radius})`}
      opacity={opacity}
    />
  ));
}

/** Fine-line gold mandala, used as a soft background ornament. */
export function Mandala({ className }: { className?: string }) {
  return (
    <svg viewBox="-200 -200 400 400" aria-hidden="true" className={cn("pointer-events-none", className)}>
      <g fill="none" stroke="#b69a62" strokeWidth="0.9">
        <circle r="194" opacity="0.5" />
        <circle r="186" opacity="0.35" strokeDasharray="2 5" />
        <circle r="150" opacity="0.5" />
        <circle r="96" opacity="0.5" />
        <circle r="54" opacity="0.6" />
        <circle r="22" opacity="0.7" />
        {ring(24, 150, "M0,0 C-12,-14 -10,-28 0,-36 C10,-28 12,-14 0,0Z", 0.6)}
        {ring(16, 96, "M0,0 C-14,-16 -12,-36 0,-50 C12,-36 14,-16 0,0Z", 0.65)}
        {ring(12, 54, "M0,0 C-10,-10 -9,-24 0,-30 C9,-24 10,-10 0,0Z", 0.7)}
        {ring(8, 22, "M0,0 C-6,-8 -5,-16 0,-20 C5,-16 6,-8 0,0Z", 0.8)}
        {ring(48, 186, "M0,0 L0,-8", 0.5)}
      </g>
      <g fill="#b69a62" opacity="0.6">
        {ring(24, 120, "M0,-2 a2,2 0 1,0 0.01,0Z")}
        {ring(16, 72, "M0,-1.6 a1.6,1.6 0 1,0 0.01,0Z")}
      </g>
    </svg>
  );
}
