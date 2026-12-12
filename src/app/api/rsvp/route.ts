import type { NextRequest } from "next/server";
import { z } from "zod";
import { wedding } from "@/config/wedding";
import { guard, jsonError, jsonOk, parseBody } from "@/lib/api";
import { getDriveEnv } from "@/lib/env";
import { saveRsvp } from "@/lib/google-drive";

const eventIds = wedding.events.map((e) => e.id) as [string, ...string[]];

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(60),
  phone: z
    .string()
    .trim()
    .regex(/^$|^[+\d][\d\s-]{6,19}$/, "Please enter a valid phone number.")
    .optional(),
  attending: z.enum(["yes", "no", "maybe"]),
  guests: z.number().int().min(0).max(wedding.rsvp.maxGuests),
  events: z.array(z.enum(eventIds)).max(eventIds.length),
  dietary: z.string().trim().max(40).optional(),
  message: z.string().trim().max(500).optional(),
});

/** POST /api/rsvp — stores an RSVP as a small JSON record in the couple's Drive. */
export async function POST(req: NextRequest) {
  const blocked = await guard(req, "rsvp", 10, 60 * 60_000);
  if (blocked) return blocked;
  if (!wedding.rsvp.enabled || Date.now() > new Date(wedding.rsvp.deadline).getTime()) {
    return jsonError(403, "RSVPs are closed — please contact the family directly.", "closed");
  }
  const { config } = getDriveEnv();
  if (!config) return jsonError(503, "Online RSVP isn't available yet.", "not_configured");

  const body = await parseBody(req, schema);
  if ("response" in body) return body.response;
  const data = body.data;
  try {
    await saveRsvp(config, {
      ...data,
      phone: data.phone || undefined,
      guests: data.attending === "no" ? 0 : Math.max(1, data.guests),
      events: data.attending === "no" ? [] : data.events,
      dietary: data.dietary || undefined,
      message: data.message || undefined,
    });
    return jsonOk({ ok: true });
  } catch (err) {
    console.error("[rsvp] failed", err instanceof Error ? err.message : err);
    return jsonError(502, "We couldn't save your RSVP. Please try again.", "drive_error");
  }
}
