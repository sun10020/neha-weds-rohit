"use client";

import { Languages } from "lucide-react";
import { sectionEnabled } from "@/config/features";
import { cn } from "@/lib/utils";
import { setLang, useLang } from "./client";

/** हिंदी / EN switch. */
export function LanguageToggle({ className }: { className?: string }) {
  const lang = useLang();
  const next = lang === "hi" ? "en" : "hi";
  if (!sectionEnabled("languageToggle")) return null;
  return (
    <button
      type="button"
      onClick={() => setLang(next)}
      aria-label={lang === "hi" ? "Switch to English" : "हिंदी में देखें (Switch to Hindi)"}
      className={cn(
        "inline-flex min-h-10 items-center gap-1.5 rounded-full border border-gold/50 bg-ivory/80 px-3 text-sm font-bold text-ink-dark transition hover:border-gold hover:bg-ivory",
        className,
      )}
      data-testid="language-toggle"
    >
      <Languages className="size-4 text-gold-dark" aria-hidden />
      <span lang={next}>{lang === "hi" ? "English" : "हिंदी"}</span>
    </button>
  );
}
