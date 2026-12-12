import "server-only";
import { createSign } from "node:crypto";
import type {
  AdminFailureRecord,
  AdminUploadRecord,
  MediaKind,
  RsvpInput,
  RsvpRecord,
  UploadEventId,
  WishRecord,
} from "@/types/upload";
import { wedding } from "@/config/wedding";
import type { DriveAuth, DriveEnv } from "./env";
import { eventFolder, UPLOAD_EVENT_IDS } from "./upload-validation";

/**
 * Minimal Google Drive v3 REST client (no SDK → small serverless bundle).
 * Credentials never leave the server; the browser only ever receives a
 * single-file resumable upload session URI.
 */

const API_BASE = (process.env.GOOGLE_API_BASE_URL_OVERRIDE || "https://www.googleapis.com").replace(/\/+$/, "");
const TOKEN_URL = process.env.GOOGLE_OAUTH_TOKEN_URL_OVERRIDE || "https://oauth2.googleapis.com/token";
const FOLDER_MIME = "application/vnd.google-apps.folder";
const LOGS_FOLDER = "_Upload Logs";

export class DriveApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly reason?: string,
  ) {
    super(message);
    this.name = "DriveApiError";
  }
}

// ───────────────────────── Auth ─────────────────────────

let tokenCache: { key: string; token: string; expiresAt: number } | null = null;

function authKey(auth: DriveAuth): string {
  return auth.type === "oauth" ? `oauth:${auth.clientId}:${auth.refreshToken.slice(-8)}` : `sa:${auth.email}`;
}

function serviceAccountAssertion(auth: Extract<DriveAuth, { type: "service-account" }>): string {
  const now = Math.floor(Date.now() / 1000);
  const encode = (obj: object) => Buffer.from(JSON.stringify(obj)).toString("base64url");
  const unsigned = `${encode({ alg: "RS256", typ: "JWT" })}.${encode({
    iss: auth.email,
    scope: "https://www.googleapis.com/auth/drive",
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  })}`;
  const signature = createSign("RSA-SHA256").update(unsigned).sign(auth.privateKey).toString("base64url");
  return `${unsigned}.${signature}`;
}

async function getAccessToken(auth: DriveAuth): Promise<string> {
  const key = authKey(auth);
  if (tokenCache && tokenCache.key === key && tokenCache.expiresAt - 60_000 > Date.now()) return tokenCache.token;

  const body =
    auth.type === "oauth"
      ? new URLSearchParams({
          client_id: auth.clientId,
          client_secret: auth.clientSecret,
          refresh_token: auth.refreshToken,
          grant_type: "refresh_token",
        })
      : new URLSearchParams({
          grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
          assertion: serviceAccountAssertion(auth),
        });

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as { access_token?: string; expires_in?: number; error?: string; error_description?: string };
  if (!res.ok || !json.access_token) {
    const reason = json.error ?? `http_${res.status}`;
    const hint =
      reason === "invalid_grant"
        ? "The Google refresh token is invalid, expired or was revoked. Run `npm run google:auth` again and update GOOGLE_REFRESH_TOKEN."
        : "Could not authenticate with Google.";
    throw new DriveApiError(hint, 401, reason);
  }
  tokenCache = { key, token: json.access_token, expiresAt: Date.now() + (json.expires_in ?? 3600) * 1000 };
  return json.access_token;
}

// ───────────────────────── HTTP ─────────────────────────

async function driveFetch(env: DriveEnv, path: string, init: RequestInit = {}, attempt = 0): Promise<Response> {
  const token = await getAccessToken(env.auth);
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, ...(init.headers ?? {}) },
    cache: "no-store",
  });
  if ((res.status === 429 || res.status >= 500) && attempt < 2) {
    await new Promise((r) => setTimeout(r, 400 * 2 ** attempt + Math.floor(Math.random() * 200)));
    return driveFetch(env, path, init, attempt + 1);
  }
  if (res.status === 401 && attempt === 0) {
    tokenCache = null;
    return driveFetch(env, path, init, attempt + 1);
  }
  return res;
}

async function driveJson<T>(env: DriveEnv, path: string, init?: RequestInit): Promise<T> {
  const res = await driveFetch(env, path, init);
  if (!res.ok) throw await toError(res);
  return (await res.json()) as T;
}

async function toError(res: Response): Promise<DriveApiError> {
  const json = (await res.json().catch(() => ({}))) as { error?: { message?: string; errors?: Array<{ reason?: string }> } };
  const reason = json.error?.errors?.[0]?.reason;
  return new DriveApiError(json.error?.message ?? `Google Drive request failed (${res.status})`, res.status, reason);
}

const ALL_DRIVES = "supportsAllDrives=true&includeItemsFromAllDrives=true";

function listCorpora(env: DriveEnv): string {
  // Service accounts usually write to a Shared Drive; personal OAuth sees "My Drive".
  return env.auth.type === "service-account" ? "&corpora=allDrives" : "";
}

/** Escapes a value for use inside a single-quoted Drive query string. */
export function escapeQueryValue(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

/** Drive appProperties are limited to 124 bytes per key+value (UTF-8). */
export function clampAppProperties(props: Record<string, string | undefined>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, raw] of Object.entries(props)) {
    if (raw === undefined || raw === "") continue;
    let value = raw;
    while (Buffer.byteLength(key + value, "utf8") > 124) value = value.slice(0, -1);
    out[key] = value;
  }
  return out;
}

// ───────────────────────── Folders ─────────────────────────

interface DriveFileLite {
  id: string;
  name: string;
  createdTime?: string;
}

const folderCache = new Map<string, Promise<string>>();

async function findOrCreateFolder(env: DriveEnv, name: string, parentId: string): Promise<string> {
  const cacheKey = `${parentId}/${name}`;
  const cached = folderCache.get(cacheKey);
  if (cached) return cached;

  const promise = (async () => {
    const q = `name = '${escapeQueryValue(name)}' and '${escapeQueryValue(parentId)}' in parents and mimeType = '${FOLDER_MIME}' and trashed = false`;
    const found = await driveJson<{ files: DriveFileLite[] }>(
      env,
      `/drive/v3/files?q=${encodeURIComponent(q)}&fields=${encodeURIComponent("files(id,name,createdTime)")}&pageSize=10&${ALL_DRIVES}${listCorpora(env)}`,
    );
    if (found.files.length) {
      // If concurrent requests ever created duplicates, consistently use the oldest.
      return [...found.files].sort((a, b) => (a.createdTime ?? "").localeCompare(b.createdTime ?? ""))[0]!.id;
    }
    const created = await driveJson<DriveFileLite>(env, `/drive/v3/files?supportsAllDrives=true&fields=id,name`, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=UTF-8" },
      body: JSON.stringify({ name, mimeType: FOLDER_MIME, parents: [parentId] }),
    });
    return created.id;
  })();

  folderCache.set(cacheKey, promise);
  try {
    return await promise;
  } catch (err) {
    folderCache.delete(cacheKey);
    throw err;
  }
}

function clearFolderCache() {
  folderCache.clear();
}

/** Wedding Memories/<Event>/<Photos|Videos> — created on demand. */
export async function resolveUploadFolder(env: DriveEnv, event: UploadEventId, kind: MediaKind): Promise<string> {
  const eventId = await findOrCreateFolder(env, eventFolder(event), env.rootFolderId);
  return findOrCreateFolder(env, kind === "photo" ? "Photos" : "Videos", eventId);
}

/** Pre-creates the whole folder tree (used by the setup script / health checks). */
export async function ensureFolderTree(env: DriveEnv): Promise<void> {
  for (const event of UPLOAD_EVENT_IDS) {
    await resolveUploadFolder(env, event, "photo");
    await resolveUploadFolder(env, event, "video");
  }
}

// ───────────────────────── Resumable uploads ─────────────────────────

export interface ResumableSessionInput {
  folderId: string;
  name: string;
  mimeType: string;
  size: number;
  description: string;
  appProperties: Record<string, string>;
  /** Browser origin — Google echoes CORS headers for this origin on the upload URL. */
  origin: string;
}

export async function createResumableSession(env: DriveEnv, input: ResumableSessionInput, retry = true): Promise<string> {
  const res = await driveFetch(
    env,
    `/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true&fields=${encodeURIComponent("id,name,size,mimeType")}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=UTF-8",
        "X-Upload-Content-Type": input.mimeType,
        "X-Upload-Content-Length": String(input.size),
        Origin: input.origin,
      },
      body: JSON.stringify({
        name: input.name,
        parents: [input.folderId],
        mimeType: input.mimeType,
        description: input.description,
        appProperties: input.appProperties,
      }),
    },
  );
  if (!res.ok) {
    // A cached folder may have been deleted in Drive; refresh the cache once.
    if (res.status === 404 && retry) {
      clearFolderCache();
      throw new DriveApiError("Upload folder not found", 404, "folderMissing");
    }
    throw await toError(res);
  }
  const location = res.headers.get("location");
  if (!location) throw new DriveApiError("Google Drive did not return an upload session URL.", 502);
  return location;
}

export interface DriveFileDetails {
  id: string;
  name: string;
  size?: string;
  mimeType: string;
  parents?: string[];
  trashed?: boolean;
  appProperties?: Record<string, string>;
}

const DETAIL_FIELDS = "id,name,size,mimeType,parents,trashed,appProperties";

export async function getFile(env: DriveEnv, fileId: string): Promise<DriveFileDetails | null> {
  const res = await driveFetch(env, `/drive/v3/files/${encodeURIComponent(fileId)}?supportsAllDrives=true&fields=${encodeURIComponent(DETAIL_FIELDS)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw await toError(res);
  return (await res.json()) as DriveFileDetails;
}

export async function findFileByNonce(env: DriveEnv, folderId: string, nonce: string): Promise<DriveFileDetails | null> {
  const q = `'${escapeQueryValue(folderId)}' in parents and appProperties has { key='uploadNonce' and value='${escapeQueryValue(nonce)}' } and trashed = false`;
  const data = await driveJson<{ files: DriveFileDetails[] }>(
    env,
    `/drive/v3/files?q=${encodeURIComponent(q)}&fields=${encodeURIComponent(`files(${DETAIL_FIELDS})`)}&pageSize=5&${ALL_DRIVES}${listCorpora(env)}`,
  );
  return data.files[0] ?? null;
}

// ───────────────────────── Admin listing ─────────────────────────

interface ListedFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  createdTime: string;
  webViewLink?: string;
  description?: string;
  appProperties?: Record<string, string>;
}

async function listByAppProperty(env: DriveEnv, key: string, maxPages = 10): Promise<ListedFile[]> {
  const q = `appProperties has { key='${key}' and value='1' } and trashed = false`;
  const fields = "nextPageToken, files(id,name,mimeType,size,createdTime,webViewLink,description,appProperties)";
  const files: ListedFile[] = [];
  let pageToken: string | undefined;
  for (let page = 0; page < maxPages; page++) {
    const data = await driveJson<{ files: ListedFile[]; nextPageToken?: string }>(
      env,
      `/drive/v3/files?q=${encodeURIComponent(q)}&fields=${encodeURIComponent(fields)}&pageSize=1000&${ALL_DRIVES}${listCorpora(env)}${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ""}`,
    );
    files.push(...data.files);
    if (!data.nextPageToken) break;
    pageToken = data.nextPageToken;
  }
  return files;
}

export async function listUploads(env: DriveEnv): Promise<AdminUploadRecord[]> {
  const files = await listByAppProperty(env, "weddingUpload");
  return files
    .map((f) => {
      const p = f.appProperties ?? {};
      return {
        id: f.id,
        name: f.name,
        originalName: p.originalName ?? f.name,
        guestName: p.guestName ?? "Unknown guest",
        guestPhone: p.guestPhone,
        event: (UPLOAD_EVENT_IDS as string[]).includes(p.event ?? "") ? (p.event as UploadEventId) : "other",
        kind: (p.kind === "video" || f.mimeType.startsWith("video/") ? "video" : "photo") as MediaKind,
        mimeType: f.mimeType,
        size: Number(f.size ?? 0),
        uploadedAt: p.uploadedAt ?? f.createdTime,
        webViewLink: f.webViewLink,
      } satisfies AdminUploadRecord;
    })
    .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
}

export async function listFailures(env: DriveEnv): Promise<AdminFailureRecord[]> {
  const files = await listByAppProperty(env, "weddingUploadFailure", 2);
  return files
    .map((f) => {
      const p = f.appProperties ?? {};
      return {
        id: f.id,
        guestName: p.guestName ?? "Unknown guest",
        event: p.event ?? "other",
        fileName: p.fileName ?? "unknown file",
        error: p.error ?? "Unknown error",
        reportedAt: p.reportedAt ?? f.createdTime,
      };
    })
    .sort((a, b) => b.reportedAt.localeCompare(a.reportedAt));
}

// ───────────────────────── Failure log ─────────────────────────

/** Writes a small JSON record to "_Upload Logs" so failures persist across serverless instances. */
export async function recordFailure(
  env: DriveEnv,
  report: { guestName: string; event: string; fileName: string; fileSize?: number; error: string; userAgent?: string },
): Promise<void> {
  const logsFolder = await findOrCreateFolder(env, LOGS_FOLDER, env.rootFolderId);
  const reportedAt = new Date().toISOString();
  await createRecordFile(env, logsFolder, {
    name: `failure-${reportedAt.replace(/[:.]/g, "-")}.json`,
    appProperties: {
      weddingUploadFailure: "1",
      guestName: report.guestName,
      event: report.event,
      fileName: report.fileName,
      error: report.error,
      reportedAt,
    },
    content: { ...report, reportedAt, wedding: wedding.hashtag },
  });
}

/** Creates a small JSON file with searchable appProperties (multipart upload). */
async function createRecordFile(
  env: DriveEnv,
  folderId: string,
  record: { name: string; appProperties: Record<string, string | undefined>; description?: string; content: unknown },
): Promise<string> {
  const metadata = {
    name: record.name,
    parents: [folderId],
    mimeType: "application/json",
    description: record.description,
    appProperties: clampAppProperties(record.appProperties),
  };
  const boundary = `wedding-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  const body =
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(record.content, null, 2)}\r\n` +
    `--${boundary}--`;
  const res = await driveFetch(env, `/upload/drive/v3/files?uploadType=multipart&supportsAllDrives=true&fields=id`, {
    method: "POST",
    headers: { "Content-Type": `multipart/related; boundary=${boundary}` },
    body,
  });
  if (!res.ok) throw await toError(res);
  return ((await res.json()) as { id: string }).id;
}

async function updateAppProperties(env: DriveEnv, fileId: string, props: Record<string, string | null>): Promise<void> {
  const res = await driveFetch(env, `/drive/v3/files/${encodeURIComponent(fileId)}?supportsAllDrives=true&fields=id`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json; charset=UTF-8" },
    body: JSON.stringify({ appProperties: props }),
  });
  if (!res.ok) throw await toError(res);
}

// ───────────────────────── Folder links (admin) ─────────────────────────

export function driveFolderUrl(folderId: string): string {
  return `https://drive.google.com/drive/folders/${folderId}`;
}

export async function getEventFolderLinks(
  env: DriveEnv,
): Promise<Array<{ event: UploadEventId; photos: string; videos: string }>> {
  const links = [];
  for (const event of UPLOAD_EVENT_IDS) {
    const [photos, videos] = await Promise.all([resolveUploadFolder(env, event, "photo"), resolveUploadFolder(env, event, "video")]);
    links.push({ event, photos: driveFolderUrl(photos), videos: driveFolderUrl(videos) });
  }
  return links;
}

// ───────────────────────── RSVPs ─────────────────────────

export async function saveRsvp(env: DriveEnv, rsvp: RsvpInput): Promise<string> {
  const folder = await findOrCreateFolder(env, "_RSVPs", env.rootFolderId);
  const submittedAt = new Date().toISOString();
  return createRecordFile(env, folder, {
    name: `rsvp-${submittedAt.replace(/[:.]/g, "-")}-${rsvp.name.replace(/[^\p{L}\p{N}]+/gu, "-").slice(0, 30)}.json`,
    description: rsvp.message,
    appProperties: {
      weddingRsvp: "1",
      name: rsvp.name,
      phone: rsvp.phone,
      attending: rsvp.attending,
      guests: String(rsvp.guests),
      events: rsvp.events.join(","),
      dietary: rsvp.dietary,
      submittedAt,
    },
    content: { ...rsvp, submittedAt },
  });
}

export async function listRsvps(env: DriveEnv): Promise<RsvpRecord[]> {
  const files = await listByAppProperty(env, "weddingRsvp", 5);
  return files
    .map((f) => {
      const p = f.appProperties ?? {};
      const attending = (["yes", "no", "maybe"] as const).find((a) => a === p.attending) ?? "maybe";
      return {
        id: f.id,
        name: p.name ?? "Guest",
        phone: p.phone,
        attending,
        guests: Number(p.guests ?? 1) || 1,
        events: (p.events ?? "").split(",").filter(Boolean),
        dietary: p.dietary,
        message: f.description,
        submittedAt: p.submittedAt ?? f.createdTime,
      } satisfies RsvpRecord;
    })
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
}

// ───────────────────────── Guestbook ─────────────────────────

export async function saveWish(env: DriveEnv, wish: { name: string; relationship?: string; message: string }): Promise<WishRecord> {
  const folder = await findOrCreateFolder(env, "_Guestbook", env.rootFolderId);
  const createdAt = new Date().toISOString();
  const id = await createRecordFile(env, folder, {
    name: `wish-${createdAt.replace(/[:.]/g, "-")}.json`,
    // The message lives in the description (appProperties are limited to 124 bytes).
    description: wish.message,
    appProperties: { weddingWish: "1", name: wish.name, relationship: wish.relationship, createdAt },
    content: { ...wish, createdAt },
  });
  return { id, ...wish, createdAt };
}

export async function listWishes(env: DriveEnv): Promise<WishRecord[]> {
  const files = await listByAppProperty(env, "weddingWish", 3);
  return files
    .map((f) => {
      const p = f.appProperties ?? {};
      return {
        id: f.id,
        name: p.name ?? "Guest",
        relationship: p.relationship,
        message: f.description ?? "",
        createdAt: p.createdAt ?? f.createdTime,
        hidden: p.hidden === "1",
      } satisfies WishRecord;
    })
    .filter((w) => w.message)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function setWishHidden(env: DriveEnv, fileId: string, hidden: boolean): Promise<void> {
  const file = await getFile(env, fileId);
  if (!file || file.appProperties?.weddingWish !== "1") throw new DriveApiError("Wish not found", 404, "notFound");
  await updateAppProperties(env, fileId, { hidden: hidden ? "1" : null });
}
