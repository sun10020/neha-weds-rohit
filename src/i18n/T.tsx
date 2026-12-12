import { hi } from "./hi";

interface TProps {
  /** English text — also the lookup key in src/i18n/hi.ts. */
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
  const en = fill(children, vars);
  const hindi = explicit ?? (hi[children] !== undefined ? fill(hi[children], vars) : undefined);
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
