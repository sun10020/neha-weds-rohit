/**
 * Upload validation shared by the browser (fast feedback) and the server
 * (authoritative). Never rely on the client-side checks alone.
 */
import { eventEnabled } from "@/config/features";
import { wedding } from "@/config/wedding";
import type { MediaKind, UploadEventId } from "@/types/upload";

export interface UploadEventOption {
  id: UploadEventId;
  label: string;
  /** Google Drive folder name. */
  folder: string;
}

const FOLDER_NAMES: Record<UploadEventId, string> = {
  engagement: "Engagement",
  mehndi: "Mehndi",
  haldi: "Haldi",
  sangeet: "Sangeet",
  wedding: "Wedding",
  reception: "Reception",
  other: "Other",
};

/** Every celebration (used for server validation and Drive folders). */
const ALL_UPLOAD_EVENTS: UploadEventOption[] = [
  ...wedding.events.map((e) => ({ id: e.id, label: e.name, folder: FOLDER_NAMES[e.id] })),
  { id: "other", label: "Other / Candid moments", folder: FOLDER_NAMES.other },
];

/** Celebrations guests can choose when uploading (respects features.json). */
export const UPLOAD_EVENTS: UploadEventOption[] = ALL_UPLOAD_EVENTS.filter((e) => e.id === "other" || eventEnabled(e.id));

export const UPLOAD_EVENT_IDS = ALL_UPLOAD_EVENTS.map((e) => e.id) as [UploadEventId, ...UploadEventId[]];

export function eventLabel(id: string): string {
  return ALL_UPLOAD_EVENTS.find((e) => e.id === id)?.label ?? "Other";
}

export function eventFolder(id: UploadEventId): string {
  return FOLDER_NAMES[id];
}

interface FormatRule {
  kind: MediaKind;
  /** Canonical MIME type stored in Drive. */
  mime: string;
  /** MIME types browsers may report for this extension ("" = unknown, common for HEIC/MOV on some devices). */
  accepted: string[];
}

const FORMATS: Record<string, FormatRule> = {
  jpg: { kind: "photo", mime: "image/jpeg", accepted: ["image/jpeg", "image/jpg", "image/pjpeg"] },
  jpeg: { kind: "photo", mime: "image/jpeg", accepted: ["image/jpeg", "image/jpg", "image/pjpeg"] },
  png: { kind: "photo", mime: "image/png", accepted: ["image/png"] },
  webp: { kind: "photo", mime: "image/webp", accepted: ["image/webp"] },
  // HEIC/HEIF are stored as-is; Google Drive and Google Photos preview them natively.
  heic: { kind: "photo", mime: "image/heic", accepted: ["image/heic", "image/heif", "image/heic-sequence", ""] },
  heif: { kind: "photo", mime: "image/heif", accepted: ["image/heif", "image/heic", "image/heif-sequence", ""] },
  mp4: { kind: "video", mime: "video/mp4", accepted: ["video/mp4", ""] },
  mov: { kind: "video", mime: "video/quicktime", accepted: ["video/quicktime", "video/mov", ""] },
  webm: { kind: "video", mime: "video/webm", accepted: ["video/webm", ""] },
};

export const PHOTO_ACCEPT = "image/jpeg,image/png,image/webp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.heic,.heif";
export const VIDEO_ACCEPT = "video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm";
export const ALL_ACCEPT = `${PHOTO_ACCEPT},${VIDEO_ACCEPT}`;
export const SUPPORTED_LABEL = "JPG, PNG, WEBP, HEIC photos · MP4, MOV, WEBM videos";

const MB = 1024 * 1024;

export function maxBytesFor(kind: MediaKind): number {
  return (kind === "photo" ? wedding.uploads.maxPhotoSizeMB : wedding.uploads.maxVideoSizeMB) * MB;
}

export function fileExtension(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "";
  const dot = base.lastIndexOf(".");
  return dot > 0 ? base.slice(dot + 1).toLowerCase() : "";
}

export type FileCheck =
  | { ok: true; kind: MediaKind; mime: string; ext: string }
  | { ok: false; error: string };

export function checkFile(input: { name: string; type: string; size: number }): FileCheck {
  const ext = fileExtension(input.name);
  const rule = FORMATS[ext];
  if (!rule) return { ok: false, error: `Unsupported file type${ext ? ` (.${ext})` : ""}. Use ${SUPPORTED_LABEL}.` };
  const reported = (input.type || "").toLowerCase();
  if (!rule.accepted.includes(reported)) {
    return { ok: false, error: "This file's type doesn't match its extension." };
  }
  if (!Number.isFinite(input.size) || input.size <= 0) return { ok: false, error: "This file is empty." };
  const limit = maxBytesFor(rule.kind);
  if (input.size > limit) {
    const limitLabel = limit >= 1024 * MB ? `${(limit / (1024 * MB)).toFixed(limit % (1024 * MB) ? 1 : 0)} GB` : `${limit / MB} MB`;
    return { ok: false, error: `Too large — ${rule.kind === "photo" ? "photos" : "videos"} can be up to ${limitLabel}.` };
  }
  return { ok: true, kind: rule.kind, mime: rule.mime, ext };
}

/** Browser can render a preview thumbnail for this file. */
export function canPreviewImage(mime: string): boolean {
  return ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"].includes(mime);
}

/**
 * Makes a filename safe for Drive and logs: strips paths and control
 * characters, keeps letters/numbers from any script, limits length.
 */
export function sanitizeFileName(original: string, maxBaseLength = 80): string {
  const ext = fileExtension(original);
  const base = (original.split(/[\\/]/).pop() ?? "file")
    .replace(/\.[^.]*$/, "")
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}\-_ ]+/gu, "_")
    .replace(/\s+/g, " ")
    .replace(/_+/g, "_")
    .trim()
    .slice(0, maxBaseLength)
    .replace(/^[_\s.-]+|[_\s.-]+$/g, "");
  return `${base || "file"}${ext ? `.${ext}` : ""}`;
}

export function slugifyName(name: string, max = 40): string {
  return (
    name
      .normalize("NFKC")
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, max) || "Guest"
  );
}

/**
 * Stable identity of a picked file, used to avoid uploading the same file twice.
 * lastModified is deliberately ignored: iOS sets it to "now" whenever a photo is picked from the library.
 */
export function fileFingerprint(file: { name: string; size: number }, event: string): string {
  return `${event}|${file.name}|${file.size}`;
}
