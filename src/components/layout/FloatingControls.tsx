"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, Music2, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";
import { useOptionalExperience } from "@/components/providers/ExperienceProvider";
import { useT } from "@/i18n/client";

export function BackToTop() {
  const t = useT();
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          data-print-hide
          type="button"
          aria-label={t("Back to top")}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 grid size-12 place-items-center rounded-full border border-gold/50 bg-ivory/90 text-gold-dark shadow-[var(--shadow-card)] backdrop-blur transition hover:bg-gold hover:text-ivory"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
        >
          <ArrowUp className="size-5" aria-hidden />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

export function MusicToggle() {
  const experience = useOptionalExperience();
  const t = useT();
  if (!experience || !experience.introDone || !experience.musicAvailable) return null;
  const { musicPlaying, toggleMusic } = experience;
  return (
    <motion.button
      data-print-hide
      type="button"
      onClick={toggleMusic}
      aria-pressed={musicPlaying}
      aria-label={t(musicPlaying ? "Pause background music" : "Play background music")}
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-40 flex h-12 items-center gap-2 rounded-full border border-gold/50 bg-ivory/90 px-4 text-gold-dark shadow-[var(--shadow-card)] backdrop-blur transition hover:bg-ivory"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      {musicPlaying ? <Music2 className="size-5" aria-hidden /> : <VolumeX className="size-5" aria-hidden />}
      <span className="flex h-4 items-end gap-[3px]" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="w-[3px] rounded-full bg-gold"
            style={{
              height: musicPlaying ? undefined : 4,
              animation: musicPlaying ? `eq 1s ${i * 0.15}s ease-in-out infinite alternate` : "none",
            }}
          />
        ))}
      </span>
    </motion.button>
  );
}
