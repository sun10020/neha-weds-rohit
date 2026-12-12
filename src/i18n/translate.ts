import { hi } from "./hi";

export type Lang = "en" | "hi";
export const LANG_STORAGE_KEY = "wedding:lang";

function interpolate(text: string, vars?: Record<string, string | number>): string {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

/** Translate an English string (used as the key). Falls back to English when untranslated. */
export function tr(text: string, lang: Lang, vars?: Record<string, string | number>): string {
  return interpolate(lang === "hi" ? (hi[text] ?? text) : text, vars);
}
