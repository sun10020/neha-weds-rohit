"use client";

import { MotionConfig } from "framer-motion";
import {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { sectionEnabled } from "@/config/features";
import { wedding } from "@/config/wedding";
import { INTRO_STORAGE_KEY } from "@/lib/constants";

interface ExperienceContextValue {
  introDone: boolean;
  completeIntro: () => void;
  musicPlaying: boolean;
  musicAvailable: boolean;
  startMusic: () => void;
  toggleMusic: () => void;
  burstKey: number;
  celebrate: () => void;
}

const ExperienceContext = createContext<ExperienceContextValue | null>(null);

export function useExperience(): ExperienceContextValue {
  const ctx = useContext(ExperienceContext);
  if (!ctx) throw new Error("useExperience must be used inside <ExperienceProvider>");
  return ctx;
}

/** Optional variant for components that can render outside the homepage. */
export function useOptionalExperience(): ExperienceContextValue | null {
  return useContext(ExperienceContext);
}

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // With the welcome screen switched off (features.json) the site opens straight away.
  const [introDone, setIntroDone] = useState(!sectionEnabled("welcomeScreen"));
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicAvailable, setMusicAvailable] = useState(true);
  const [burstKey, setBurstKey] = useState(0);

  useEffect(() => {
    if (document.documentElement.dataset.intro === "seen") {
      startTransition(() => setIntroDone(true));
    }
  }, []);

  const completeIntro = useCallback(() => {
    setIntroDone(true);
    setBurstKey((k) => k + 1);
    try {
      sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
    } catch {
      /* storage unavailable (private mode) — fine */
    }
  }, []);

  const startMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !musicAvailable || !sectionEnabled("music")) return;
    audio.volume = wedding.music.volume;
    audio.play().then(
      () => setMusicPlaying(true),
      () => setMusicPlaying(false),
    );
  }, [musicAvailable]);

  const toggleMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) startMusic();
    else {
      audio.pause();
      setMusicPlaying(false);
    }
  }, [startMusic]);

  const celebrate = useCallback(() => setBurstKey((k) => k + 1), []);

  const value = useMemo(
    () => ({ introDone, completeIntro, musicPlaying, musicAvailable, startMusic, toggleMusic, burstKey, celebrate }),
    [introDone, completeIntro, musicPlaying, musicAvailable, startMusic, toggleMusic, burstKey, celebrate],
  );

  return (
    <MotionConfig reducedMotion="user">
      <ExperienceContext.Provider value={value}>
        {children}
        <audio
          ref={audioRef}
          src={wedding.music.src}
          loop
          preload="none"
          onError={() => {
            setMusicAvailable(false);
            setMusicPlaying(false);
          }}
          onPause={() => setMusicPlaying(false)}
          onPlay={() => setMusicPlaying(true)}
        />
      </ExperienceContext.Provider>
    </MotionConfig>
  );
}
