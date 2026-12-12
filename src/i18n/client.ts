"use client";

import { useCallback, useSyncExternalStore } from "react";
import { LANG_STORAGE_KEY, tr, type Lang } from "./translate";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-lang"] });
  return () => observer.disconnect();
}

const getLang = (): Lang => (document.documentElement.dataset.lang === "hi" ? "hi" : "en");
const getServerLang = (): Lang => "en";

/** Current language (English during SSR, then the guest's choice). */
export function useLang(): Lang {
  return useSyncExternalStore(subscribe, getLang, getServerLang);
}

/** Translator for attributes and composed strings (placeholders, aria-labels, WhatsApp messages). */
export function useT() {
  const lang = useLang();
  return useCallback((text: string, vars?: Record<string, string | number>) => tr(text, lang, vars), [lang]);
}

export function setLang(lang: Lang) {
  const root = document.documentElement;
  root.dataset.lang = lang;
  root.lang = lang === "hi" ? "hi" : "en";
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    /* storage unavailable */
  }
}
