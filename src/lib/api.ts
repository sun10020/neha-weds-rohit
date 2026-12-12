import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import type { z } from "zod";
import type { ApiErrorBody } from "@/types/upload";
import { isAllowedOrigin, rateLimit, getClientIp } from "./upload-security";

const NO_STORE = { "Cache-Control": "no-store" };

export function jsonOk<T>(body: T, status = 200): NextResponse<T> {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

export function jsonError(status: number, error: string, code?: string, retryAfterSeconds?: number): NextResponse<ApiErrorBody> {
  const headers: Record<string, string> = { ...NO_STORE };
  if (retryAfterSeconds) headers["Retry-After"] = String(retryAfterSeconds);
  return NextResponse.json({ error, code, retryAfterSeconds }, { status, headers });
}

/** Common guard: origin check + per-IP rate limit. Returns an error response or null. */
export async function guard(req: NextRequest, bucket: string, limit: number, windowMs: number): Promise<NextResponse<ApiErrorBody> | null> {
  if (!isAllowedOrigin(req)) return jsonError(403, "Request origin not allowed.", "bad_origin");
  const rl = await rateLimit(`${bucket}:${getClientIp(req)}`, limit, windowMs);
  if (!rl.ok) {
    return jsonError(429, "Too many requests — please wait a moment and try again.", "rate_limited", rl.retryAfterSeconds);
  }
  return null;
}

export async function parseBody<S extends z.ZodType>(
  req: NextRequest,
  schema: S,
  maxBytes = 16_384,
): Promise<{ data: z.infer<S> } | { response: NextResponse<ApiErrorBody> }> {
  const length = Number(req.headers.get("content-length") ?? 0);
  if (length > maxBytes) return { response: jsonError(413, "Request too large.", "too_large") };
  let raw: unknown;
  try {
    const text = await req.text();
    if (text.length > maxBytes) return { response: jsonError(413, "Request too large.", "too_large") };
    raw = text ? JSON.parse(text) : {};
  } catch {
    return { response: jsonError(400, "Invalid JSON body.", "bad_json") };
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return { response: jsonError(400, first?.message ?? "Invalid request.", "invalid_request") };
  }
  return { data: parsed.data };
}
