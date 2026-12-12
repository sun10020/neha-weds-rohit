import type { NextRequest } from "next/server";
import { connection } from "next/server";
import { z } from "zod";
import { guard, jsonError, jsonOk, parseBody } from "@/lib/api";
import { getDriveEnv } from "@/lib/env";
import { saveWish } from "@/lib/google-drive";
import { getCachedWishes, rememberWish } from "@/lib/wishes-cache";

/** GET /api/wishes — public, visible wishes (or demo mode when Drive isn't configured). */
export async function GET() {
  await connection();
  const { config } = getDriveEnv();
  if (!config) return jsonOk({ mode: "demo", wishes: [] });
  try {
    const wishes = (await getCachedWishes(config))
      .filter((w) => !w.hidden)
      .slice(0, 200)
      .map((w) => ({ id: w.id, name: w.name, relationship: w.relationship, message: w.message, createdAt: w.createdAt }));
    return jsonOk({ mode: "remote", wishes });
  } catch (err) {
    console.error("[wishes] list failed", err instanceof Error ? err.message : err);
    return jsonError(502, "Couldn't load wishes right now.", "drive_error");
  }
}

const schema = z.object({
  name: z.string().trim().min(2).max(60),
  relationship: z.string().trim().max(60).optional(),
  message: z
    .string()
    .trim()
    .min(5)
    .max(500)
    .refine((m) => !/(https?:\/\/|www\.)/i.test(m), "Links aren't allowed in wishes."),
});

/** POST /api/wishes — adds a wish to the permanent guestbook (visible immediately; the couple can hide it). */
export async function POST(req: NextRequest) {
  const blocked = await guard(req, "wishes", 5, 10 * 60_000);
  if (blocked) return blocked;
  const { config } = getDriveEnv();
  if (!config) return jsonError(503, "The online guestbook isn't available yet.", "not_configured");
  const body = await parseBody(req, schema);
  if ("response" in body) return body.response;
  try {
    const wish = await saveWish(config, { ...body.data, relationship: body.data.relationship || undefined });
    rememberWish(wish);
    return jsonOk({ wish }, 201);
  } catch (err) {
    console.error("[wishes] save failed", err instanceof Error ? err.message : err);
    return jsonError(502, "We couldn't save your wish. Please try again.", "drive_error");
  }
}
