/**
 * Feature flags from features.json. Anything missing from the JSON counts as enabled,
 * so new features never disappear by accident.
 */
import flags from "./features.json";
import { wedding } from "./wedding";
import type { EventId, WeddingEvent } from "@/types/wedding";

type PageFlag = "shareMemories";
export type SectionFlag =
  | "welcomeScreen"
  | "hero"
  | "countdown"
  | "story"
  | "events"
  | "gallery"
  | "invitation"
  | "rsvp"
  | "whatsappWishes"
  | "guestbook"
  | "shareMemoriesBanner"
  | "venue"
  | "liveStream"
  | "music"
  | "flowerPetals"
  | "languageToggle"
  | "scrollHint";

const raw = flags as {
  pages?: Partial<Record<PageFlag, boolean>>;
  sections?: Partial<Record<SectionFlag, boolean>>;
  events?: Partial<Record<EventId, boolean>>;
};

export const pageEnabled = (page: PageFlag): boolean => raw.pages?.[page] !== false;
export const sectionEnabled = (section: SectionFlag): boolean => raw.sections?.[section] !== false;
export const eventEnabled = (id: EventId): boolean => raw.events?.[id] !== false;

/** Celebrations to show (respects features.json). */
export const enabledEvents: WeddingEvent[] = wedding.events.filter((e) => eventEnabled(e.id));

/** Upcoming celebrations guests can RSVP to. */
export const rsvpEvents: WeddingEvent[] = enabledEvents.filter((e) => e.status !== "celebrated");
