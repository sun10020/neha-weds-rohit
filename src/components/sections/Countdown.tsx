"use client";

import { AnimatePresence, motion } from "framer-motion";
import { startTransition, useEffect, useRef, useState } from "react";
import { wedding } from "@/config/wedding";
import { getCountdown, getWeddingPhase, timezoneLabel, type WeddingPhase } from "@/lib/date-utils";
import { cn } from "@/lib/utils";
import { useOptionalExperience } from "@/components/providers/ExperienceProvider";
import { useT } from "@/i18n/client";
import { T } from "@/i18n/T";

const UNITS = [
  { key: "days", label: "Days" },
  { key: "hours", label: "Hours" },
  { key: "minutes", label: "Minutes" },
  { key: "seconds", label: "Seconds" },
] as const;

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

/** Live countdown to the wedding ceremony; becomes a celebration on the day. */
export function Countdown({ className }: { className?: string }) {
  const experience = useOptionalExperience();
  const t = useT();
  const [now, setNow] = useState<number | null>(null);
  const celebrated = useRef(false);

  useEffect(() => {
    // Time is read only in the browser (after mount) so prerendered HTML stays deterministic.
    const tick = () => startTransition(() => setNow(Date.now()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const phase: WeddingPhase | null = now === null ? null : getWeddingPhase(now);
  const parts = now === null ? null : getCountdown(wedding.weddingDate, now);

  useEffect(() => {
    if (phase === "today" && experience?.introDone && !celebrated.current) {
      celebrated.current = true;
      experience.celebrate();
    }
  }, [phase, experience]);

  if (phase === "today" || phase === "married") {
    return (
      <div className={cn("text-center", className)} role="status">
        <p className="font-script text-5xl text-gold-dark sm:text-6xl">
          <T>{phase === "today" ? "Today is the day!" : "Happily married"}</T>
        </p>
        <p className="mt-2 font-serif text-xl italic text-ink">
          <T vars={{ couple: `${wedding.bride.firstName} & ${wedding.groom.firstName}` }}>
            {phase === "today" ? "{couple} are getting married today 🎉" : "Thank you for celebrating with us — {couple}"}
          </T>
        </p>
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="grid grid-cols-4 gap-2 sm:gap-4" role="timer" aria-live="off" aria-label={t("Time until the wedding")}>
        {UNITS.map(({ key, label }) => {
          const value = parts ? (key === "days" ? String(parts.days) : pad(parts[key])) : "--";
          return (
            <div
              key={key}
              className="gold-frame paper flex aspect-[4/5] flex-col items-center justify-center rounded-2xl px-1 shadow-[var(--shadow-card)] sm:aspect-square"
            >
              <span className="relative h-[1.1em] overflow-hidden font-serif text-[2rem] font-semibold leading-none lining-nums tabular-nums text-ink-dark sm:text-5xl">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={value}
                    className="block"
                    initial={{ y: "-60%", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: "60%", opacity: 0 }}
                    transition={{ duration: 0.35 }}
                  >
                    {value}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span className="mt-2 text-[0.62rem] font-bold uppercase tracking-[0.2em] text-gold-dark sm:text-xs">
                <T>{label}</T>
              </span>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-center text-xs tracking-wide text-ink-soft">
        <T>{wedding.hero.countdownLabel}</T> · {timezoneLabel()}
      </p>
    </div>
  );
}
