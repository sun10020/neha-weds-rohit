"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Camera } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { pageEnabled, rsvpEvents, sectionEnabled, type SectionFlag } from "@/config/features";
import { wedding } from "@/config/wedding";
import { cn } from "@/lib/utils";
import { FloralCorner } from "@/components/illustrations/FloralCorner";
import { useOptionalExperience } from "@/components/providers/ExperienceProvider";
import { useT } from "@/i18n/client";
import { LanguageToggle } from "@/i18n/LanguageToggle";
import { T } from "@/i18n/T";

const SECTIONS = (
  [
    { id: "home", label: "Home", flag: "hero" },
    { id: "story", label: "Our Story", flag: "story" },
    { id: "events", label: "Celebrations", flag: "events" },
    { id: "gallery", label: "Gallery", flag: "gallery" },
    { id: "invitation", label: "Invitation", flag: "invitation" },
    { id: "rsvp", label: "RSVP", flag: "rsvp" },
    { id: "wishes", label: "Wishes", flag: "guestbook" },
    { id: "venue", label: "Venue", flag: "venue" },
  ] as const satisfies ReadonlyArray<{ id: string; label: string; flag: SectionFlag }>
).filter((s) => sectionEnabled(s.flag) && (s.id !== "rsvp" || rsvpEvents.length > 0));
const SHOW_MEMORIES = pageEnabled("shareMemories");

export function Navbar() {
  const pathname = usePathname();
  const t = useT();
  const isHome = pathname === "/";
  const experience = useOptionalExperience();
  const hidden = isHome && experience !== null && !experience.introDone;
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState<string>("home");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isHome) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [isHome]);

  useEffect(() => {
    if (!menuOpen) return;
    document.body.classList.add("scroll-locked");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("scroll-locked");
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const href = (id: string) => (isHome ? `#${id}` : `/#${id}`);
  const solid = scrolled || !isHome;

  return (
    <>
      <header
        data-print-hide
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          hidden ? "pointer-events-none -translate-y-full opacity-0" : "translate-y-0 opacity-100",
        )}
      >
        <nav
          aria-label="Main"
          className={cn(
            "mx-auto mt-2 flex max-w-6xl items-center justify-between gap-4 rounded-full px-4 py-2 transition-all duration-500 sm:mt-3 sm:px-6",
            solid
              ? "mx-2 border border-gold/25 bg-ivory/85 shadow-[var(--shadow-card)] backdrop-blur-md sm:mx-4 xl:mx-auto"
              : "bg-transparent",
          )}
        >
          <Link href="/" className="flex items-baseline gap-1 font-script text-3xl leading-none text-ink-dark" aria-label="Home">
            {wedding.bride.firstName[0]}
            <span className="gold-text text-2xl">&amp;</span>
            {wedding.groom.firstName[0]}
          </Link>

          <ul className="hidden items-center gap-0.5 xl:flex">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <Link
                  href={href(s.id)}
                  aria-current={isHome && active === s.id ? "true" : undefined}
                  className={cn(
                    "relative whitespace-nowrap rounded-full px-2 py-2 text-[0.78rem] font-bold uppercase tracking-[0.1em] text-ink transition-colors hover:text-gold-dark",
                    isHome && active === s.id && "text-gold-dark",
                  )}
                >
                  <T>{s.label}</T>
                  {isHome && active === s.id && (
                    <motion.span layoutId="nav-dot" className="absolute inset-x-3 -bottom-0.5 h-px bg-gold" />
                  )}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <LanguageToggle className="hidden sm:inline-flex" />
            {SHOW_MEMORIES && (
              <Link
                href="/share-memories"
                className={cn(
                  "hidden min-h-10 items-center gap-2 whitespace-nowrap rounded-full border border-gold/60 px-4 text-[0.8rem] font-bold uppercase tracking-[0.12em] text-ink-dark transition hover:bg-gold hover:text-ivory sm:inline-flex",
                  pathname === "/share-memories" && "bg-gold text-ivory",
                )}
              >
                <Camera aria-hidden className="size-4" />
                <T>Share Memories</T>
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="grid size-11 place-items-center rounded-full text-ink-dark transition hover:bg-gold/10 xl:hidden"
              aria-label={t("Open menu")}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              <Menu className="size-6" aria-hidden />
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="paper fixed inset-0 z-[80] overflow-y-auto xl:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <FloralCorner corner="top-right" className="pointer-events-none absolute -right-6 -top-6 w-44" />
            <FloralCorner corner="bottom-left" className="pointer-events-none absolute -bottom-6 -left-6 w-44" />
            <div className="flex items-center justify-between px-5 pt-4">
              <span className="font-script text-3xl text-ink-dark">
                <T>{wedding.bride.firstName}</T> &amp; <T>{wedding.groom.firstName}</T>
              </span>
              <div className="flex items-center gap-2">
                <LanguageToggle />
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="grid size-11 place-items-center rounded-full bg-ivory/80 text-ink-dark shadow-sm"
                  aria-label={t("Close menu")}
                  autoFocus
                >
                  <X className="size-6" aria-hidden />
                </button>
              </div>
            </div>
            <ul className="relative mt-8 flex flex-col items-center gap-1 px-6 pb-16">
              {SECTIONS.map((s, i) => (
                <motion.li
                  key={s.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * i }}
                >
                  <Link
                    href={href(s.id)}
                    onClick={() => setMenuOpen(false)}
                    className="block px-6 py-2.5 font-serif text-3xl text-ink-dark transition hover:text-gold-dark"
                  >
                    <T>{s.label}</T>
                  </Link>
                </motion.li>
              ))}
              {SHOW_MEMORIES && (
                <motion.li initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                  <Link
                    href="/share-memories"
                    onClick={() => setMenuOpen(false)}
                    className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-olive px-7 font-bold text-ivory shadow"
                  >
                    <Camera aria-hidden className="size-5" /> <T>Share Memories</T>
                  </Link>
                </motion.li>
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
