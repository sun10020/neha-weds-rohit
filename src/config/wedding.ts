/**
 * Loads the wedding content from ./wedding.json — the single source of truth
 * for every name, date, venue, story, quote and heading on the site.
 * To create a site for another couple, edit wedding.json (and
 * translations.hi.json / features.json). No component needs to change.
 *
 * Secrets (Google credentials, passwords) NEVER go in JSON — use env vars.
 */
import type { EventId, WeddingConfig } from "@/types/wedding";
import data from "./wedding.json";

const EVENT_IDS: EventId[] = ["engagement", "haldi", "mehndi", "sangeet", "wedding", "reception"];

function validate(config: WeddingConfig): WeddingConfig {
  const problems: string[] = [];
  const isDate = (v: unknown) => typeof v === "string" && !Number.isNaN(Date.parse(v));
  if (!config.bride?.firstName || !config.groom?.firstName) problems.push("bride.firstName and groom.firstName are required");
  if (!isDate(config.weddingDate)) problems.push("weddingDate must be an ISO date, e.g. 2027-05-09T19:00:00+05:30");
  const seen = new Set<string>();
  for (const event of config.events ?? []) {
    if (!EVENT_IDS.includes(event.id)) problems.push(`events: unknown id "${event.id}" (allowed: ${EVENT_IDS.join(", ")})`);
    if (seen.has(event.id)) problems.push(`events: duplicate id "${event.id}"`);
    seen.add(event.id);
    for (const key of ["start", "end"] as const) {
      if (event[key] !== undefined && !isDate(event[key])) problems.push(`events.${event.id}.${key} is not a valid ISO date`);
    }
  }
  if (!config.sections) problems.push("sections block is missing");
  if (problems.length) throw new Error(`Invalid src/config/wedding.json:\n - ${problems.join("\n - ")}`);
  return config;
}

export const wedding: WeddingConfig = validate(data as unknown as WeddingConfig);
