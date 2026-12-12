"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MailOpen } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { wedding } from "@/config/wedding";
import { formatLongDate } from "@/lib/date-utils";
import { Button } from "@/components/ui/Button";
import { Ganesha } from "@/components/illustrations/Ganesha";
import { FloralCorner } from "@/components/illustrations/FloralCorner";
import { Mandala } from "@/components/illustrations/Mandala";
import { OrnamentDivider } from "@/components/illustrations/OrnamentDivider";
import { useExperience } from "@/components/providers/ExperienceProvider";
import { LanguageToggle } from "@/i18n/LanguageToggle";
import { T } from "@/i18n/T";
import { useInvitedGuest } from "@/lib/invited-guest";
import { EnvelopeAnimation, type EnvelopePhase } from "./EnvelopeAnimation";

/** Full-screen ceremonial welcome with the envelope reveal. */
export function WelcomeScreen() {
  const { introDone, completeIntro, startMusic } = useExperience();
  const invitedGuest = useInvitedGuest();
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState<EnvelopePhase>("closed");
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (introDone) {
      document.body.classList.remove("scroll-locked");
      return;
    }
    document.body.classList.add("scroll-locked");
    buttonRef.current?.focus({ preventScroll: true });
    return () => document.body.classList.remove("scroll-locked");
  }, [introDone]);

  useEffect(() => {
    if (phase !== "opening") return;
    const timer = window.setTimeout(() => setPhase("revealed"), reduceMotion ? 150 : 2100);
    return () => window.clearTimeout(timer);
  }, [phase, reduceMotion]);

  useEffect(() => {
    if (phase !== "revealed") return;
    window.scrollTo({ top: 0 });
    completeIntro();
  }, [phase, completeIntro]);

  const open = () => {
    if (phase !== "closed") return;
    // Must start inside the click handler so browsers allow audio playback.
    startMusic();
    setPhase("opening");
  };

  return (
    <AnimatePresence>
      {!introDone && (
        <motion.div
          key="welcome"
          data-welcome-screen
          role="dialog"
          aria-modal="true"
          aria-labelledby="welcome-title"
          className="paper fixed inset-0 z-[70] overflow-y-auto overflow-x-hidden"
          exit={{ opacity: 0, scale: 1.04, filter: "blur(6px)" }}
          transition={{ duration: reduceMotion ? 0.2 : 0.9, ease: [0.65, 0, 0.35, 1] }}
        >
          <FloralCorner corner="top-left" className="fixed -left-4 -top-4 w-36 animate-[sway_9s_ease-in-out_infinite] sm:w-56 lg:w-72" />
          <FloralCorner corner="top-right" className="fixed -right-4 -top-4 w-36 sm:w-56 lg:w-72" />
          <FloralCorner corner="bottom-left" className="fixed -bottom-4 -left-4 w-32 sm:w-52 lg:w-64" />
          <FloralCorner corner="bottom-right" className="fixed -bottom-4 -right-4 w-32 animate-[sway_10s_ease-in-out_infinite] sm:w-52 lg:w-64" />
          <Mandala className="fixed left-1/2 top-1/2 w-[46rem] max-w-none -translate-x-1/2 -translate-y-1/2 animate-spin-slow opacity-[0.13]" />

          <div className="fixed right-3 top-3 z-10 sm:right-5 sm:top-5">
            <LanguageToggle />
          </div>

          <div className="relative mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center px-6 py-8 text-center">
            <div className="intro-fade" style={{ animationDelay: "0.1s" }}>
              <Ganesha className="mx-auto w-16 sm:w-20" />
              <p lang="hi" className="mt-1 font-devanagari text-base text-gold-dark sm:text-lg">
                {wedding.intro.mantra}
              </p>
            </div>

            {invitedGuest && (
              <p className="intro-fade mt-2 font-serif text-xl italic text-ink" style={{ animationDelay: "0.25s" }} data-testid="invited-guest">
                <T vars={{ name: invitedGuest }}>{"Dear {name},"}</T>
              </p>
            )}

            <p className="eyebrow intro-fade mt-2 tracking-[0.2em] sm:mt-3" style={{ animationDelay: "0.35s" }}>
              <T>{wedding.intro.blessing}</T>
            </p>

            <h2 id="welcome-title" className="intro-fade mt-3 sm:mt-4" style={{ animationDelay: "0.6s" }}>
              <span className="font-script text-[2.75rem] leading-[1.1] text-ink-dark sm:block sm:text-[4.2rem]">
                <T>{wedding.bride.firstName}</T>
              </span>
              <span className="gold-text mx-2 font-script text-4xl leading-none sm:mx-0 sm:block sm:text-5xl">&amp;</span>
              <span className="font-script text-[2.75rem] leading-[1.1] text-ink-dark sm:block sm:text-[4.2rem]">
                <T>{wedding.groom.firstName}</T>
              </span>
            </h2>

            <div className="intro-fade" style={{ animationDelay: "0.85s" }}>
              <OrnamentDivider className="mt-2" />
              <p className="mt-2 font-serif text-xl font-semibold tracking-wide text-ink-dark sm:text-2xl">
                <T hi={formatLongDate(wedding.weddingDate, "hi")}>{formatLongDate(wedding.weddingDate)}</T>
              </p>
              <p className="mx-auto mt-1 max-w-sm font-serif text-lg italic leading-snug text-ink-soft">
                <T>{wedding.intro.invitationMessage}</T>
              </p>
            </div>

            <div className="intro-fade mt-6 w-full sm:mt-7" style={{ animationDelay: "1.1s" }}>
              <EnvelopeAnimation phase={phase} onOpen={open} />
            </div>

            <div className="intro-fade mt-7 sm:mt-8" style={{ animationDelay: "1.35s" }}>
              <Button
                ref={buttonRef}
                variant="gold"
                size="lg"
                onClick={open}
                disabled={phase !== "closed"}
                icon={<MailOpen aria-hidden className="size-5" />}
                className="animate-[glow_2.8s_ease-in-out_infinite]"
              >
                <T>{phase === "closed" ? wedding.intro.buttonLabel : "Opening…"}</T>
              </Button>
              <p className="mt-3 text-xs tracking-wide text-ink-soft">
                <T>Best experienced with sound on 🎶</T>
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
