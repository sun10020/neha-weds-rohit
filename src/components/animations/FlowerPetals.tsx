"use client";

import { useReducedMotion } from "framer-motion";
import type { CSSProperties } from "react";
import { seeded } from "@/lib/utils";

const PALETTE = ["url(#g-petal)", "url(#g-petal)", "url(#g-petal-gold)", "#f3dcd6", "#e9b9b5"];

interface FlowerPetalsProps {
  active: boolean;
  /** Number of petals in the gentle continuous fall. */
  count?: number;
  /** Extra petals that fall once (e.g. when the invitation opens). */
  burst?: number;
  /** Changing this key replays the burst. */
  burstKey?: number;
}

function Petal({ index, once }: { index: number; once: boolean }) {
  const r = (n: number) => seeded(index * 13 + n + (once ? 500 : 0));
  const size = 10 + r(1) * 14;
  const style = {
    left: `${r(2) * 100}%`,
    width: size,
    height: size * 0.8,
    animationDuration: `${once ? 4 + r(3) * 3 : 11 + r(3) * 10}s`,
    animationDelay: `${once ? r(4) * 1.2 : r(4) * 14}s`,
    animationIterationCount: once ? 1 : "infinite",
    "--drift": `${(r(5) - 0.5) * 220}px`,
    "--spin": `${(r(6) - 0.5) * 720}deg`,
    opacity: 0,
  } as CSSProperties;
  return (
    <span className="petal absolute -top-8 block" style={style}>
      <svg viewBox="0 0 20 16" className="petal-sway block h-full w-full" style={{ animationDelay: `${r(7) * 3}s` }}>
        <path d="M1,8 C4,1 14,-1 19,6 C15,14 5,15 1,8Z" fill={PALETTE[index % PALETTE.length]} opacity="0.85" />
      </svg>
    </span>
  );
}

/** Lightweight CSS-animated falling petals. Hidden for reduced-motion users. */
export function FlowerPetals({ active, count = 14, burst = 0, burstKey = 0 }: FlowerPetalsProps) {
  const reduce = useReducedMotion();
  if (!active || reduce) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {Array.from({ length: count }, (_, i) => (
        <Petal key={`c-${i}`} index={i} once={false} />
      ))}
      {burst > 0 &&
        Array.from({ length: burst }, (_, i) => <Petal key={`b-${burstKey}-${i}`} index={i} once />)}
    </div>
  );
}
