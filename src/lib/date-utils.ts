import { wedding } from "@/config/wedding";

/**
 * All dates are stored as ISO strings with an explicit offset and are always
 * displayed in the wedding timezone, so every guest sees the same local
 * wedding time no matter where they are.
 */

function normalizeSpaces(value: string): string {
  // ICU builds differ in whether they emit narrow/no-break spaces; normalise
  // so server-rendered and browser-rendered strings are identical.
  return value.replace(/[\u202f\u00a0]/g, " ");
}

function format(iso: string, options: Intl.DateTimeFormatOptions, lang: "en" | "hi" = "en"): string {
  return normalizeSpaces(
    new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : wedding.locale, { timeZone: wedding.timezone, ...options }).format(
      new Date(iso),
    ),
  );
}

type L = "en" | "hi";

/** "Sunday, 14 February 2027" */
export function formatLongDate(iso: string, lang: L = "en"): string {
  return format(iso, { weekday: "long", day: "numeric", month: "long", year: "numeric" }, lang);
}

/** "14 February 2027" */
export function formatDate(iso: string, lang: L = "en"): string {
  return format(iso, { day: "numeric", month: "long", year: "numeric" }, lang);
}

/** "14 · 02 · 2027" */
export function formatDottedDate(iso: string): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: wedding.timezone,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("day")} · ${get("month")} · ${get("year")}`;
}

/** "Sun" / "14" / "Feb" pieces for calendar style badges. */
export function dateParts(iso: string, lang: L = "en"): { weekday: string; day: string; month: string; year: string } {
  return {
    weekday: format(iso, { weekday: "short" }, lang),
    day: format(iso, { day: "numeric" }, lang),
    month: format(iso, { month: "short" }, lang),
    year: format(iso, { year: "numeric" }, lang),
  };
}

/** "6:30 pm" / "6:30 pm" (hi-IN uses "pm" too; we render Hindi as "शाम 6:30") */
export function formatTime(iso: string, lang: L = "en"): string {
  if (lang === "hi") {
    const hour = Number(format(iso, { hour: "numeric", hour12: false }));
    const period = hour < 4 ? "रात" : hour < 12 ? "सुबह" : hour < 16 ? "दोपहर" : hour < 20 ? "शाम" : "रात";
    return `${period} ${format(iso, { hour: "numeric", minute: "2-digit", hour12: true }).replace(/\s?(am|pm)$/i, "")}`;
  }
  return format(iso, { hour: "numeric", minute: "2-digit", hour12: true }).toLowerCase();
}

export function formatTimeRange(startIso: string, endIso: string, lang: L = "en"): string {
  return `${formatTime(startIso, lang)} – ${formatTime(endIso, lang)}`;
}

/** Short timezone label for the wedding timezone, e.g. "IST". */
export function timezoneLabel(): string {
  if (wedding.timezone === "Asia/Kolkata" || wedding.timezone === "Asia/Calcutta") return "IST";
  const part = new Intl.DateTimeFormat("en-US", {
    timeZone: wedding.timezone,
    timeZoneName: "short",
  })
    .formatToParts(new Date(wedding.weddingDate))
    .find((p) => p.type === "timeZoneName");
  return part?.value ?? wedding.timezone;
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
}

export function getCountdown(targetIso: string, nowMs: number): CountdownParts {
  const totalMs = Math.max(0, new Date(targetIso).getTime() - nowMs);
  const totalSeconds = Math.floor(totalMs / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    totalMs,
  };
}

/** Calendar date (YYYY-MM-DD) of an instant, in the wedding timezone. */
export function weddingDayKey(ms: number): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: wedding.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(ms));
}

export type WeddingPhase = "upcoming" | "today" | "married";

export function getWeddingPhase(nowMs: number): WeddingPhase {
  const target = new Date(wedding.weddingDate).getTime();
  const sameDay = weddingDayKey(nowMs) === weddingDayKey(target);
  if (sameDay) return "today";
  return nowMs < target ? "upcoming" : "married";
}

function toGoogleCalendarStamp(iso: string): string {
  return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export function googleCalendarUrl(input: {
  title: string;
  start: string;
  end: string;
  details: string;
  location: string;
}): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: input.title,
    dates: `${toGoogleCalendarStamp(input.start)}/${toGoogleCalendarStamp(input.end)}`,
    details: input.details,
    location: input.location,
    ctz: wedding.timezone,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
