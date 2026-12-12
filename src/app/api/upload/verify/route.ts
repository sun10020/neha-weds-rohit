import type { NextRequest } from "next/server";
import { z } from "zod";
import { getUploadPortalStatus } from "@/lib/env";
import { guard, jsonOk, parseBody } from "@/lib/api";
import { verifyAccessCode } from "@/lib/upload-security";

const schema = z.object({ accessCode: z.string().max(100).optional() });

/**
 * POST /api/upload/verify
 * Reports whether uploads are available and (optionally) validates the
 * wedding access code before a guest starts selecting files.
 */
export async function POST(req: NextRequest) {
  const blocked = await guard(req, "verify", 20, 10 * 60_000);
  if (blocked) return blocked;
  const body = await parseBody(req, schema);
  if ("response" in body) return body.response;

  const status = getUploadPortalStatus();
  const accessCodeValid = body.data.accessCode === undefined ? null : verifyAccessCode(body.data.accessCode);
  return jsonOk({
    mode: status.mode,
    requiresAccessCode: status.requiresAccessCode,
    accessCodeValid: status.requiresAccessCode ? accessCodeValid : true,
  });
}
