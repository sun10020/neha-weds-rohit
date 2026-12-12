/**
 * Browser upload engine.
 * 1. Ask our server for a Drive resumable session (metadata only).
 * 2. PUT the file bytes directly to Google in chunks (resumable, with progress).
 * 3. Ask our server to verify the file with Drive before reporting success.
 */
import type {
  ApiErrorBody,
  UploadCompleteResponse,
  UploadEventId,
  UploadSessionResponse,
} from "@/types/upload";

export class UploadError extends Error {
  constructor(
    message: string,
    readonly code: string,
    /** Whether retrying the same file is likely to help. */
    readonly retryable = true,
  ) {
    super(message);
    this.name = "UploadError";
  }
}

export interface UploadMeta {
  guestName: string;
  guestPhone?: string;
  event: UploadEventId;
  accessCode?: string;
}

interface UploadOptions {
  signal: AbortSignal;
  onProgress: (uploadedBytes: number) => void;
  onPhase?: (phase: "preparing" | "uploading" | "verifying") => void;
}

async function postJson<T>(url: string, body: unknown, signal: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
  } catch {
    if (signal.aborted) throw new UploadError("Upload cancelled.", "aborted", false);
    throw new UploadError("Network problem — check your connection and retry.", "network");
  }
  const json = (await res.json().catch(() => ({}))) as T & ApiErrorBody;
  if (!res.ok) {
    const retryable = !["invalid_access_code", "invalid_file", "not_configured", "bad_origin", "drive_full"].includes(json.code ?? "");
    throw new UploadError(json.error || `Request failed (${res.status}).`, json.code ?? `http_${res.status}`, retryable);
  }
  return json;
}

interface PutResult {
  status: number;
  range: string | null;
  body: string;
}

function put(
  url: string,
  body: Blob | null,
  contentRange: string,
  signal: AbortSignal,
  onUploadProgress?: (loaded: number) => void,
): Promise<PutResult> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url, true);
    xhr.setRequestHeader("Content-Range", contentRange);
    if (onUploadProgress) xhr.upload.onprogress = (e) => onUploadProgress(e.loaded);
    xhr.onload = () => resolve({ status: xhr.status, range: xhr.getResponseHeader("Range"), body: xhr.responseText });
    xhr.onerror = () => reject(new UploadError("Connection interrupted.", "network"));
    xhr.ontimeout = () => reject(new UploadError("Connection timed out.", "network"));
    const abort = () => xhr.abort();
    signal.addEventListener("abort", abort, { once: true });
    xhr.onabort = () => reject(new UploadError("Upload cancelled.", "aborted", false));
    xhr.onloadend = () => signal.removeEventListener("abort", abort);
    xhr.send(body);
  });
}

/** "bytes=0-1048575" → next byte offset (1048576). */
function nextOffsetFromRange(range: string | null): number | null {
  const match = range?.match(/bytes=\d+-(\d+)/);
  return match ? Number(match[1]) + 1 : null;
}

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new UploadError("Upload cancelled.", "aborted", false));
    }, { once: true });
  });

async function waitForOnline(signal: AbortSignal) {
  if (typeof navigator === "undefined" || navigator.onLine) return;
  await new Promise<void>((resolve) => {
    const done = () => {
      window.removeEventListener("online", done);
      resolve();
    };
    window.addEventListener("online", done);
    signal.addEventListener("abort", done, { once: true });
  });
}

/** Asks Google how many bytes it already has for this session. */
async function queryStatus(sessionUri: string, size: number, signal: AbortSignal): Promise<{ done: PutResult | null; offset: number }> {
  const res = await put(sessionUri, null, `bytes */${size}`, signal);
  if (res.status === 200 || res.status === 201) return { done: res, offset: size };
  if (res.status === 308) return { done: null, offset: nextOffsetFromRange(res.range) ?? 0 };
  if (res.status === 404 || res.status === 410) throw new UploadError("Upload session expired.", "session_expired");
  throw new UploadError(`Google Drive responded with ${res.status}.`, "drive_status");
}

async function uploadBytes(file: File, session: UploadSessionResponse, opts: UploadOptions): Promise<string | undefined> {
  const size = file.size;
  let offset = 0;
  let failures = 0;

  while (offset < size) {
    const end = Math.min(offset + session.chunkSize, size);
    try {
      const res = await put(session.sessionUri, file.slice(offset, end), `bytes ${offset}-${end - 1}/${size}`, opts.signal, (loaded) =>
        opts.onProgress(Math.min(size, offset + loaded)),
      );
      if (res.status === 200 || res.status === 201) {
        opts.onProgress(size);
        return (JSON.parse(res.body || "{}") as { id?: string }).id;
      }
      if (res.status === 308) {
        // Google reports what it has; fall back to the chunk end if the header isn't exposed.
        offset = nextOffsetFromRange(res.range) ?? end;
        failures = 0;
        opts.onProgress(offset);
        continue;
      }
      if (res.status === 404 || res.status === 410) throw new UploadError("Upload session expired.", "session_expired");
      if (res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429) {
        throw new UploadError(`Google Drive rejected the file (${res.status}).`, "drive_rejected", false);
      }
      throw new UploadError(`Google Drive is busy (${res.status}).`, "drive_busy");
    } catch (err) {
      if (!(err instanceof UploadError) || !err.retryable || err.code === "session_expired") throw err;
      failures += 1;
      if (failures > 6) throw new UploadError("The connection keeps dropping. Please retry on a stronger network.", "network");
      await waitForOnline(opts.signal);
      await sleep(Math.min(15_000, 800 * 2 ** failures), opts.signal);
      // Resume from wherever Google got to.
      const status = await queryStatus(session.sessionUri, size, opts.signal).catch((e: unknown) => {
        if (e instanceof UploadError && e.code === "session_expired") throw e;
        return { done: null, offset };
      });
      if (status.done) {
        opts.onProgress(size);
        return (JSON.parse(status.done.body || "{}") as { id?: string }).id;
      }
      offset = status.offset;
      opts.onProgress(offset);
    }
  }
  return undefined;
}

export async function uploadFileToDrive(file: File, meta: UploadMeta, opts: UploadOptions): Promise<UploadCompleteResponse> {
  for (let sessionAttempt = 0; sessionAttempt < 2; sessionAttempt++) {
    opts.onPhase?.("preparing");
    const session = await postJson<UploadSessionResponse>(
      "/api/upload/session",
      {
        ...meta,
        guestPhone: meta.guestPhone || undefined,
        accessCode: meta.accessCode || undefined,
        file: { name: file.name, size: file.size, type: file.type, lastModified: file.lastModified },
      },
      opts.signal,
    );
    opts.onPhase?.("uploading");
    let fileId: string | undefined;
    try {
      fileId = await uploadBytes(file, session, opts);
    } catch (err) {
      if (err instanceof UploadError && err.code === "session_expired" && sessionAttempt === 0) {
        opts.onProgress(0);
        continue;
      }
      throw err;
    }
    opts.onPhase?.("verifying");
    // Drive can take a moment to index a just-finished upload; retry verification briefly.
    for (let attempt = 0; ; attempt++) {
      try {
        return await postJson<UploadCompleteResponse>("/api/upload/complete", { uploadToken: session.uploadToken, fileId }, opts.signal);
      } catch (err) {
        if (!(err instanceof UploadError) || err.code !== "not_found" || attempt >= 3) throw err;
        await sleep(1500 * (attempt + 1), opts.signal);
      }
    }
  }
  throw new UploadError("Upload session expired. Please retry.", "session_expired");
}

/** Development-only simulation. Never reports files as stored in Google Drive. */
export async function simulateUpload(file: File, opts: UploadOptions): Promise<{ simulated: true }> {
  opts.onPhase?.("uploading");
  const steps = 16;
  for (let i = 1; i <= steps; i++) {
    await sleep(70 + Math.min(file.size / 4_000_000, 120), opts.signal);
    opts.onProgress(Math.round((file.size * i) / steps));
  }
  opts.onPhase?.("verifying");
  await sleep(250, opts.signal);
  return { simulated: true };
}

export function reportFailure(input: { guestName: string; event: UploadEventId; fileName: string; fileSize: number; error: string }) {
  void fetch("/api/upload/failure", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...input, guestName: input.guestName.slice(0, 60), error: input.error.slice(0, 300) }),
    keepalive: true,
  }).catch(() => undefined);
}
