"use client";

import { useSyncExternalStore } from "react";

const KEY = "wedding:invited-guest";

export function sanitizeGuestName(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const clean = raw
    .normalize("NFKC")
    .replace(/[^\p{L}\p{M}\p{N} .,&'’-]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
  return clean.length >= 2 ? clean : null;
}

function read(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = sanitizeGuestName(params.get("guest") ?? params.get("to"));
    if (fromUrl) {
      sessionStorage.setItem(KEY, fromUrl);
      return fromUrl;
    }
    return sessionStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

const noop = () => () => {};

/**
 * Name from a personalised invite link, e.g. /?guest=Sharma%20Family.
 * Remembered for the browsing session so it survives navigation.
 */
export function useInvitedGuest(): string | null {
  const name = useSyncExternalStore(noop, read, () => "");
  return name || null;
}

export function personalisedInviteUrl(base: string, guest: string, lang?: "hi"): string {
  const url = new URL(base);
  url.searchParams.set("guest", guest);
  if (lang) url.searchParams.set("lang", lang);
  return url.toString();
}
