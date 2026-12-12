import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { getAdminPassword, getAppSecret, getUploadAccessCode } from "./env";

// ───────────────────────── Request helpers ─────────────────────────

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

/**
 * CSRF protection for state-changing JSON endpoints: the browser's Origin must
 * match the host serving the request (or the configured public site URL).
 */
export function isAllowedOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    return false;
  }
  const hosts = new Set<string>();
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (host) hosts.add(host);
  for (const value of [process.env.NEXT_PUBLIC_SITE_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL, process.env.VERCEL_URL]) {
    if (!value) continue;
    try {
      hosts.add(new URL(value.startsWith("http") ? value : `https://${value}`).host);
    } catch {
      /* ignore malformed */
    }
  }
  return hosts.has(originHost);
}

// ───────────────────────── Rate limiting ─────────────────────────

const buckets = new Map<string, number[]>();
let lastSweep = Date.now();

/**
 * Sliding-window in-memory rate limiter. On serverless platforms each
 * instance keeps its own window, so this is best-effort protection; set
 * UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN for a shared limit.
 */
function memoryRateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  if (now - lastSweep > 60_000) {
    for (const [k, hits] of buckets) if (!hits.length || now - hits[hits.length - 1]! > 3_600_000) buckets.delete(k);
    lastSweep = now;
  }
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return { ok: false, retryAfterSeconds: Math.max(1, Math.ceil((windowMs - (now - hits[0]!)) / 1000)) };
  }
  hits.push(now);
  buckets.set(key, hits);
  return { ok: true, retryAfterSeconds: 0 };
}

/** Fixed-window limit shared across all instances via Upstash Redis REST. */
async function upstashRateLimit(
  url: string,
  token: string,
  key: string,
  limit: number,
  windowMs: number,
): Promise<{ ok: boolean; retryAfterSeconds: number }> {
  const redisKey = `wedding-rl:${key}`;
  const res = await fetch(`${url.replace(/\/+$/, "")}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify([
      ["INCR", redisKey],
      ["PEXPIRE", redisKey, String(windowMs), "NX"],
      ["PTTL", redisKey],
    ]),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Upstash ${res.status}`);
  const [count, , ttl] = (await res.json()) as Array<{ result: number }>;
  const used = Number(count?.result ?? 0);
  const ttlMs = Math.max(0, Number(ttl?.result ?? windowMs));
  return used > limit ? { ok: false, retryAfterSeconds: Math.max(1, Math.ceil(ttlMs / 1000)) } : { ok: true, retryAfterSeconds: 0 };
}

export async function rateLimit(key: string, limit: number, windowMs: number): Promise<{ ok: boolean; retryAfterSeconds: number }> {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (url && token) {
    try {
      return await upstashRateLimit(url, token, key, limit, windowMs);
    } catch (err) {
      console.error("[rate-limit] Upstash unavailable, using in-memory limit", err instanceof Error ? err.message : err);
    }
  }
  return memoryRateLimit(key, limit, windowMs);
}

// ───────────────────────── Secrets & comparisons ─────────────────────────

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

/** Constant-time string comparison (hashing first equalises lengths). */
export function safeEqual(a: string, b: string): boolean {
  return timingSafeEqual(digest(a), digest(b));
}

export function verifyAccessCode(input: string | undefined): boolean {
  const expected = getUploadAccessCode();
  if (!expected) return true;
  if (!input) return false;
  return safeEqual(input.trim().toLowerCase(), expected.trim().toLowerCase());
}

export function verifyAdminPassword(input: string): boolean {
  const expected = getAdminPassword();
  if (!expected) return false;
  return safeEqual(input, expected);
}

export function randomNonce(bytes = 16): string {
  return randomBytes(bytes).toString("base64url");
}

// ───────────────────────── Signed tokens ─────────────────────────

function requireSecret(): string {
  const secret = getAppSecret();
  if (!secret) throw new Error("APP_SECRET is not configured (min 32 characters).");
  return secret;
}

function sign(data: string, purpose: string): string {
  return createHmac("sha256", requireSecret()).update(`${purpose}.${data}`).digest("base64url");
}

/** Compact HMAC-signed token: base64url(JSON payload).signature */
export function signToken<T extends object>(payload: T, purpose: string, ttlSeconds: number): string {
  const body = Buffer.from(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + ttlSeconds })).toString("base64url");
  return `${body}.${sign(body, purpose)}`;
}

export function verifyToken<T extends object>(token: string, purpose: string): (T & { exp: number }) | null {
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  let expected: string;
  try {
    expected = sign(body, purpose);
  } catch {
    return null;
  }
  if (!safeEqual(signature, expected)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as T & { exp: number };
    if (typeof payload.exp !== "number" || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

// ───────────────────────── Admin session ─────────────────────────

export const ADMIN_COOKIE = "wm_admin";
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 12;

// Sessions are bound to the current password: changing ADMIN_PASSWORD signs everyone out.
function adminPurpose(): string {
  return `admin-session:${digest(getAdminPassword() ?? "").toString("base64url").slice(0, 16)}`;
}

export function createAdminSessionToken(): string {
  return signToken({ role: "admin", sid: randomNonce(8) }, adminPurpose(), ADMIN_SESSION_TTL_SECONDS);
}

export function isValidAdminSession(token: string | undefined): boolean {
  if (!token || !getAdminPassword()) return false;
  const payload = verifyToken<{ role: string }>(token, adminPurpose());
  return payload?.role === "admin";
}
