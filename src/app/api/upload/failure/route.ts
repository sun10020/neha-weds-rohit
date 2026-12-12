import type { NextRequest } from "next/server";
import { z } from "zod";
import { guard, jsonOk, parseBody } from "@/lib/api";
import { getDriveEnv } from "@/lib/env";
import { recordFailure } from "@/lib/google-drive";
import { UPLOAD_EVENT_IDS } from "@/lib/upload-validation";

const schema = z.object({
  guestName: z.string().trim().min(1).max(60),
  event: z.enum(UPLOAD_EVENT_IDS),
  fileName: z.string().trim().min(1).max(255),
  fileSize: z.number().int().nonnegative().optional(),
  error: z.string().trim().min(1).max(300),
});

/**
 * POST /api/upload/failure
 * Records a failed upload so the couple can see it in /admin/memories.
 * Best-effort: never blocks the guest.
 */
export async function POST(req: NextRequest) {
  const blocked = await guard(req, "failure", 40, 15 * 60_000);
  if (blocked) return blocked;
  const body = await parseBody(req, schema);
  if ("response" in body) return body.response;

  const { config: drive } = getDriveEnv();
  console.warn("[upload/failure]", body.data.event, body.data.fileName, body.data.error);
  if (drive) {
    try {
      await recordFailure(drive, { ...body.data, userAgent: req.headers.get("user-agent")?.slice(0, 200) ?? undefined });
    } catch (err) {
      console.error("[upload/failure] could not write log", err instanceof Error ? err.message : err);
    }
  }
  return jsonOk({ ok: true }, 202);
}
