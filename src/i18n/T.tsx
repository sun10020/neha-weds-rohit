import { hi } from "./hi";
import { wedding } from "@/config/wedding";

interface TProps {
  /** English text — also the lookup key in src/config/translations.hi.json. */
  children: string;
  /** Explicit Hindi text (e.g. a date formatted in Hindi). Overrides the dictionary. */
  hi?: string;
  vars?: Record<string, string | number>;
}

function fill(text: string, vars?: Record<string, string | number>) {
  return vars ? text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : text;
}

/**
 * Bilingual text. Renders both languages; CSS shows the active one
 * (html[data-lang]) so there's no flash and no hydration mismatch.
 * Works in Server and Client Components.
 */
export function T({ children, hi: explicit, vars }: TProps) {
  const source = wedding.uiText?.[children] ?? children;
  const en = fill(source, vars);
  const key = hi[children] !== undefined ? children : source;
  const hindi = explicit ?? (hi[key] !== undefined ? fill(hi[key], vars) : undefined);
  if (hindi === undefined || hindi === en) return <>{en}</>;
  return (
    <>
      <span data-lang-en="">{en}</span>
      <span data-lang-hi="" lang="hi">
        {hindi}
      </span>
    </>
  );
}
