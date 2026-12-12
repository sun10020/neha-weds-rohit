import type { NextRequest } from "next/server";
import { z } from "zod";
import { wedding } from "@/config/wedding";
import type { UploadSessionResponse, UploadTokenPayload } from "@/types/upload";
import { guard, jsonError, jsonOk, parseBody } from "@/lib/api";
import { getDriveEnv } from "@/lib/env";
import { clampAppProperties, createResumableSession, DriveApiError, resolveUploadFolder } from "@/lib/google-drive";
import { checkFile, eventLabel, sanitizeFileName, slugifyName, UPLOAD_EVENT_IDS } from "@/lib/upload-validation";
import { getClientIp, randomNonce, rateLimit, signToken, verifyAccessCode } from "@/lib/upload-security";

const CHUNK_SIZE = 8 * 1024 * 1024; // multiple of 256 KiB, as required by Drive
const TOKEN_TTL_SECONDS = 60 * 60 * 24;

const schema = z.object({
  guestName: z.string().trim().min(2, "Please enter your name.").max(60, "Name is too long."),
  guestPhone: z
    .string()
    .trim()
    .max(20)
    .regex(/^[+\d][\d\s-]{6,19}$/, "Please enter a valid phone number.")
    .optional()
    .or(z.literal("")),
  event: z.enum(UPLOAD_EVENT_IDS),
  accessCode: z.string().max(100).optional(),
  file: z.object({
    name: z.string().min(1).max(255),
    size: z.number().int().positive(),
    type: z.string().max(100),
    lastModified: z.number().optional(),
  }),
});

function uploadTimestamp(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: wedding.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}_${get("hour")}${get("minute")}${get("second")}`;
}

/**
 * POST /api/upload/session
 * Validates a single file's metadata and creates a Google Drive resumable
 * upload session. The browser then uploads the bytes directly to Google —
 * large videos never pass through this serverless function.
 */
export async function POST(req: NextRequest) {
  const { uploads } = wedding;
  const blocked = await guard(req, "session", uploads.sessionsPerWindow, uploads.windowMinutes * 60_000);
  if (blocked) return blocked;

  const { config: drive } = getDriveEnv();
  if (!drive) return jsonError(503, "Photo uploads aren't configured yet. Please try again later.", "not_configured");

  const body = await parseBody(req, schema);
  if ("response" in body) return body.response;
  const { guestName, guestPhone, event, accessCode, file } = body.data;

  if (!verifyAccessCode(accessCode)) {
    const attempts = await rateLimit(`access-code:${getClientIp(req)}`, 10, 15 * 60_000);
    if (!attempts.ok) return jsonError(429, "Too many incorrect codes. Please wait and try again.", "rate_limited", attempts.retryAfterSeconds);
    return jsonError(401, "That access code isn't right. Please check your invitation.", "invalid_access_code");
  }

  const check = checkFile(file);
  if (!check.ok) return jsonError(422, check.error, "invalid_file");

  const origin = req.headers.get("origin")!;
  const safeName = sanitizeFileName(file.name);
  const driveName = `${uploadTimestamp()}_${slugifyName(guestName)}_${safeName}`;
  const nonce = randomNonce();
  const uploadedAt = new Date().toISOString();

  try {
    let folderId = await resolveUploadFolder(drive, event, check.kind);
    const sessionInput = {
      folderId,
      name: driveName,
      mimeType: check.mime,
      size: file.size,
      origin,
      description: `Shared by ${guestName}${guestPhone ? ` (${guestPhone})` : ""} for ${eventLabel(event)} · ${uploadedAt} · original file: ${safeName}`,
      appProperties: clampAppProperties({
        weddingUpload: "1",
        guestName,
        guestPhone: guestPhone || undefined,
        event,
        kind: check.kind,
        originalName: safeName,
        uploadedAt,
        uploadNonce: nonce,
      }),
    };
    let sessionUri: string;
    try {
      sessionUri = await createResumableSession(drive, sessionInput);
    } catch (err) {
      if (!(err instanceof DriveApiError && err.reason === "folderMissing")) throw err;
      folderId = await resolveUploadFolder(drive, event, check.kind);
      sessionUri = await createResumableSession(drive, { ...sessionInput, folderId }, false);
    }

    const uploadToken = signToken<UploadTokenPayload>(
      { v: 1, nonce, folderId, name: driveName, size: file.size, mime: check.mime, guest: guestName, event },
      "upload",
      TOKEN_TTL_SECONDS,
    );
    return jsonOk<UploadSessionResponse>({ sessionUri, uploadToken, driveFileName: driveName, chunkSize: CHUNK_SIZE });
  } catch (err) {
    console.error("[upload/session] failed", err instanceof Error ? err.message : err);
    if (err instanceof DriveApiError && err.status === 401) {
      return jsonError(503, "Uploads are temporarily unavailable. The couple has been notified.", "drive_auth");
    }
    if (err instanceof DriveApiError && (err.reason === "storageQuotaExceeded" || err.reason === "quotaExceeded")) {
      return jsonError(507, "The wedding Drive is full. Please let the couple know.", "drive_full");
    }
    return jsonError(502, "We couldn't start the upload. Please try again.", "drive_error");
  }
}
