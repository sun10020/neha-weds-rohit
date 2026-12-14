"use client";

import { motion } from "framer-motion";
import { wedding } from "@/config/wedding";
import { FloralCorner } from "@/components/illustrations/FloralCorner";
import { T } from "@/i18n/T";
import { initials } from "@/lib/utils";

export type EnvelopePhase = "closed" | "opening" | "revealed";

interface EnvelopeAnimationProps {
  phase: EnvelopePhase;
  onOpen: () => void;
}

const ease = [0.65, 0, 0.35, 1] as const;

/** Ivory envelope with wax seal; the flap opens and the card rises out. */
export function EnvelopeAnimation({ phase, onOpen }: EnvelopeAnimationProps) {
  const open = phase !== "closed";
  const monogram = `${initials(wedding.bride.firstName)}${initials(wedding.groom.firstName)}`;

  return (
    <div className="relative mx-auto w-[min(17rem,70vw)] [perspective:1200px] sm:w-[19rem]" style={{ aspectRatio: "3 / 2" }}>
      {/* soft shadow */}
      <div className="absolute -bottom-3 left-1/2 h-6 w-[90%] -translate-x-1/2 rounded-[50%] bg-ink-dark/15 blur-md" />

      {/* back of envelope */}
      <div className="absolute inset-0 rounded-md border border-gold/40 bg-[#eadcc2] shadow-[var(--shadow-soft)]" />

      {/* the invitation card */}
      <motion.div
        className="paper gold-frame absolute inset-x-[7%] top-[6%] bottom-[6%] flex flex-col items-center justify-center rounded-sm px-3 text-center"
        initial={false}
        animate={open ? { y: "-62%" } : { y: "0%" }}
        transition={{ duration: 1.0, delay: open ? 0.65 : 0, ease }}
        style={{ zIndex: 2 }}
      >
        <span className="font-sans text-[0.6rem] font-bold uppercase tracking-[0.3em] text-gold-dark">
          <T>{wedding.intro.envelopeLabel}</T>
        </span>
        <span className="mt-1 font-script text-[1.65rem] leading-tight text-ink-dark">
          <T>{wedding.bride.firstName}</T> &amp; <T>{wedding.groom.firstName}</T>
        </span>
        <span className="mt-1 font-serif text-sm italic text-ink-soft">{wedding.hashtag}</span>
      </motion.div>

      {/* front pocket */}
      <svg viewBox="0 0 300 200" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" style={{ zIndex: 3 }} aria-hidden="true">
        <path d="M0,0 L150,112 L0,200Z" fill="#f3e9d6" />
        <path d="M300,0 L150,112 L300,200Z" fill="#efe3cd" />
        <path d="M0,200 L150,96 L300,200Z" fill="#f6eddd" />
        <path d="M0,200 L150,96 L300,200" fill="none" stroke="#b69a62" strokeOpacity="0.45" strokeWidth="1" />
        <path d="M0,0 L150,112 L300,0" fill="none" stroke="#b69a62" strokeOpacity="0.25" strokeWidth="1" />
      </svg>
      <FloralCorner corner="bottom-left" wash={false} className="absolute -bottom-6 -left-6 w-24" />
      <FloralCorner corner="bottom-right" wash={false} className="absolute -right-5 -bottom-5 w-16 opacity-90" />

      {/* flap */}
      <motion.div
        className="absolute inset-x-0 top-0 h-[58%] origin-top"
        initial={false}
        animate={open ? { rotateX: 180, zIndex: 1 } : { rotateX: 0, zIndex: 4 }}
        transition={{ rotateX: { duration: 0.75, ease }, zIndex: { delay: open ? 0.35 : 0 } }}
        style={{ transformStyle: "preserve-3d" }}
      >
        <div
          className="absolute inset-0 bg-[#f1e5cf]"
          style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)", backfaceVisibility: "hidden" }}
        >
          <svg viewBox="0 0 300 116" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
            <path d="M0,0 L150,116 L300,0" fill="none" stroke="#b69a62" strokeOpacity="0.55" strokeWidth="1.2" />
            <path d="M24,0 L150,98 L276,0" fill="none" stroke="#b69a62" strokeOpacity="0.3" strokeWidth="0.8" />
          </svg>
        </div>
        <div
          className="absolute inset-0 bg-[#e6d6b9]"
          style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)", transform: "rotateX(180deg)", backfaceVisibility: "hidden" }}
        />
      </motion.div>

      {/* wax seal */}
      <motion.button
        type="button"
        onClick={onOpen}
        disabled={open}
        aria-label="Open the invitation envelope"
        className="absolute left-1/2 top-[58%] grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
        style={{
          zIndex: 5,
          background: "radial-gradient(circle at 35% 30%, #c0505a, #8e1f2b 60%, #6b1520)",
          boxShadow: "0 6px 14px -4px rgba(80,20,25,.6), inset 0 0 0 3px rgba(255,255,255,.08)",
        }}
        initial={false}
        animate={open ? { scale: 0.4, opacity: 0 } : { scale: 1, opacity: 1 }}
        whileHover={open ? undefined : { scale: 1.06 }}
        transition={{ duration: 0.4 }}
      >
        <span className="absolute inset-1.5 rounded-full border border-dashed border-[#e7c98f]/60" />
        <span className="font-serif text-lg font-semibold tracking-wide text-[#f3dca7]">{monogram}</span>
      </motion.button>
    </div>
  );
}
