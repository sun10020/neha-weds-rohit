import type { NextRequest } from "next/server";
import { z } from "zod";
import { guard, jsonError, jsonOk, parseBody } from "@/lib/api";
import { getDriveEnv } from "@/lib/env";
import { DriveApiError, setWishHidden } from "@/lib/google-drive";
import { ADMIN_COOKIE, isValidAdminSession } from "@/lib/upload-security";
import { invalidateWishes } from "@/lib/wishes-cache";

const schema = z.object({ id: z.string().regex(/^[\w-]{10,200}$/), hidden: z.boolean() });

/** POST /api/admin/wishes — hide or restore a guestbook wish (admin only). */
export async function POST(req: NextRequest) {
  const blocked = await guard(req, "admin-wishes", 120, 15 * 60_000);
  if (blocked) return blocked;
  if (!isValidAdminSession(req.cookies.get(ADMIN_COOKIE)?.value)) return jsonError(401, "Please sign in again.", "unauthorized");
  const { config } = getDriveEnv();
  if (!config) return jsonError(503, "Google Drive isn't configured.", "not_configured");
  const body = await parseBody(req, schema);
  if ("response" in body) return body.response;
  try {
    await setWishHidden(config, body.data.id, body.data.hidden);
    invalidateWishes();
    return jsonOk({ ok: true });
  } catch (err) {
    if (err instanceof DriveApiError && err.status === 404) return jsonError(404, "Wish not found.", "not_found");
    console.error("[admin/wishes] failed", err instanceof Error ? err.message : err);
    return jsonError(502, "Couldn't update the wish.", "drive_error");
  }
}
