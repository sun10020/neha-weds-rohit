import type { NextRequest } from "next/server";
import { z } from "zod";
import type { UploadCompleteResponse, UploadTokenPayload } from "@/types/upload";
import { guard, jsonError, jsonOk, parseBody } from "@/lib/api";
import { getDriveEnv } from "@/lib/env";
import { findFileByNonce, getFile } from "@/lib/google-drive";
import { verifyToken } from "@/lib/upload-security";

const schema = z.object({
  uploadToken: z.string().min(10).max(4000),
  fileId: z
    .string()
    .regex(/^[\w-]{10,200}$/)
    .optional(),
});

/**
 * POST /api/upload/complete
 * Confirms with Google Drive that the file really exists in the expected
 * folder with the expected size before the guest is told it succeeded.
 */
export async function POST(req: NextRequest) {
  const blocked = await guard(req, "complete", 400, 15 * 60_000);
  if (blocked) return blocked;
  const { config: drive } = getDriveEnv();
  if (!drive) return jsonError(503, "Uploads aren't configured.", "not_configured");

  const body = await parseBody(req, schema);
  if ("response" in body) return body.response;

  const token = verifyToken<UploadTokenPayload>(body.data.uploadToken, "upload");
  if (!token) return jsonError(401, "This upload link has expired. Please try again.", "invalid_token");

  try {
    let file = body.data.fileId ? await getFile(drive, body.data.fileId) : null;
    // Fallback when the browser couldn't read Google's final response.
    if (!file || file.appProperties?.uploadNonce !== token.nonce) file = await findFileByNonce(drive, token.folderId, token.nonce);

    if (!file || file.trashed) {
      return jsonError(404, "Google Drive hasn't received this file yet. Please retry.", "not_found");
    }
    const inFolder = file.parents?.includes(token.folderId) ?? false;
    const sizeMatches = Number(file.size ?? -1) === token.size;
    const nonceMatches = file.appProperties?.uploadNonce === token.nonce;
    if (!inFolder || !sizeMatches || !nonceMatches) {
      console.error("[upload/complete] verification mismatch", { inFolder, sizeMatches, nonceMatches });
      return jsonError(409, "The uploaded file couldn't be verified. Please retry.", "verification_failed");
    }
    return jsonOk<UploadCompleteResponse>({ ok: true, fileId: file.id, name: file.name, size: Number(file.size) });
  } catch (err) {
    console.error("[upload/complete] failed", err instanceof Error ? err.message : err);
    return jsonError(502, "We couldn't confirm the upload with Google Drive. Please retry.", "drive_error");
  }
}
