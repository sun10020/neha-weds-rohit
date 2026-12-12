"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronsDown } from "lucide-react";
import { useEffect, useState } from "react";
import { useExperience } from "@/components/providers/ExperienceProvider";
import { useT } from "@/i18n/client";
import { T } from "@/i18n/T";

/** Floating "scroll down" cue shown after the invitation opens, until the guest scrolls. */
export function ScrollHint() {
  const { introDone } = useExperience();
  const t = useT();
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY < 120);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = () => document.getElementById("story")?.scrollIntoView({ behavior: "smooth" });

  return (
    <AnimatePresence>
      {introDone && atTop && (
        <motion.button
          type="button"
          onClick={go}
          aria-label={t("Scroll down to explore")}
          data-print-hide
          data-testid="scroll-hint"
          className="fixed right-3 top-1/2 z-40 flex -translate-y-1/2 flex-col items-center gap-2 rounded-full border border-gold/50 bg-ivory/90 px-2 py-4 text-gold-dark shadow-[var(--shadow-soft)] backdrop-blur sm:right-5"
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 16 }}
          transition={{ delay: 1.2, duration: 0.5 }}
        >
          <span className="text-[0.65rem] font-bold uppercase tracking-[0.2em] [writing-mode:vertical-rl]">
            <T>Scroll to explore</T>
          </span>
          <ChevronsDown className="size-5 animate-bounce" aria-hidden />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
