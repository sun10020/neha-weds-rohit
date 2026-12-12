import "server-only";
import type { WishRecord } from "@/types/upload";
import type { DriveEnv } from "./env";
import { listWishes } from "./google-drive";

const CACHE_MS = 30_000;
let cache: { at: number; wishes: WishRecord[] } | null = null;

/** Short per-instance cache so busy guestbooks don't hit Drive on every page view. */
export async function getCachedWishes(env: DriveEnv): Promise<WishRecord[]> {
  if (!cache || Date.now() - cache.at > CACHE_MS) cache = { at: Date.now(), wishes: await listWishes(env) };
  return cache.wishes;
}

export function rememberWish(wish: WishRecord) {
  if (cache) cache = { at: cache.at, wishes: [wish, ...cache.wishes] };
}

export function invalidateWishes() {
  cache = null;
}
