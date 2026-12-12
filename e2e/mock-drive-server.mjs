// Minimal Google Drive v3 + OAuth mock used by the Playwright e2e tests.
// Implements just enough of the real protocol to exercise the full upload
// pipeline: token exchange, folder search/create, resumable sessions with
// 308 + Range responses, CORS for direct browser uploads, files.get/list,
// multipart uploads, plus fault injection for interrupted uploads.
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";

const PORT = Number(process.env.MOCK_DRIVE_PORT ?? 4010);
const files = new Map(); // id -> { id, name, mimeType, parents, size, appProperties, createdTime, content? }
const sessions = new Map(); // id -> { meta, size, received, origin, done }
let failNextPuts = 0;

files.set("mockrootfolder123", {
  id: "mockrootfolder123",
  name: "Wedding Memories",
  mimeType: "application/vnd.google-apps.folder",
  parents: [],
  createdTime: new Date().toISOString(),
});

const newId = () => randomUUID().replace(/-/g, "").slice(0, 24);

function cors(req, res) {
  const origin = req.headers.origin;
  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "PUT, POST, GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Range, Content-Type");
    res.setHeader("Access-Control-Expose-Headers", "Range, Location");
  }
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, { "Content-Type": "application/json", ...headers });
  res.end(body === undefined ? "" : JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks)));
  });
}

function authorized(req) {
  return req.headers.authorization === "Bearer mock-access-token";
}

function publicFile(f) {
  return {
    id: f.id,
    name: f.name,
    mimeType: f.mimeType,
    parents: f.parents,
    size: f.size !== undefined ? String(f.size) : undefined,
    createdTime: f.createdTime,
    appProperties: f.appProperties,
    description: f.description,
    trashed: false,
    webViewLink: `https://drive.google.com/file/d/${f.id}/view`,
  };
}

function matchesQuery(f, q) {
  let ok = true;
  const name = q.match(/name = '((?:[^'\\]|\\.)*)'/);
  if (name) ok &&= f.name === name[1].replace(/\\'/g, "'").replace(/\\\\/g, "\\");
  const parent = q.match(/'([^']+)' in parents/);
  if (parent) ok &&= (f.parents ?? []).includes(parent[1]);
  if (q.includes("mimeType = 'application/vnd.google-apps.folder'")) ok &&= f.mimeType === "application/vnd.google-apps.folder";
  for (const m of q.matchAll(/appProperties has \{ key='([^']+)' and value='([^']+)' \}/g)) {
    ok &&= f.appProperties?.[m[1]] === m[2];
  }
  return ok;
}

function finishSession(id, s) {
  const fileId = newId();
  const file = {
    id: fileId,
    name: s.meta.name,
    mimeType: s.meta.mimeType ?? s.contentType,
    parents: s.meta.parents,
    size: s.size,
    appProperties: s.meta.appProperties,
    description: s.meta.description,
    createdTime: new Date().toISOString(),
  };
  files.set(fileId, file);
  s.done = file;
  return file;
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const path = url.pathname;
  cors(req, res);
  if (req.method === "OPTIONS") return send(res, 204);

  // ── test controls ──
  if (path === "/__state") return send(res, 200, { files: [...files.values()].map(publicFile), sessions: sessions.size });
  if (path === "/__fail-next-puts" && req.method === "POST") {
    failNextPuts = Number(url.searchParams.get("count") ?? 1);
    return send(res, 200, { failNextPuts });
  }
  if (path === "/__reset" && req.method === "POST") {
    for (const id of [...files.keys()]) if (id !== "mockrootfolder123") files.delete(id);
    sessions.clear();
    return send(res, 200, { ok: true });
  }

  // ── OAuth ──
  if (path === "/token" && req.method === "POST") {
    const body = new URLSearchParams((await readBody(req)).toString());
    if (body.get("grant_type") === "refresh_token" && body.get("refresh_token") === "mock-refresh-token") {
      return send(res, 200, { access_token: "mock-access-token", expires_in: 3600, token_type: "Bearer" });
    }
    return send(res, 400, { error: "invalid_grant" });
  }

  // ── Resumable upload bytes (browser → "Google") ──
  if (path.startsWith("/upload-session/") && req.method === "PUT") {
    const id = path.split("/").pop();
    const s = sessions.get(id);
    if (!s) return send(res, 404, { error: { message: "Not found" } });
    const range = req.headers["content-range"] ?? "";
    if (failNextPuts > 0 && !range.startsWith("bytes */")) {
      failNextPuts -= 1;
      // Accept part of the chunk then drop the connection, like a flaky mobile network.
      const partial = await new Promise((resolve) => {
        let got = Buffer.alloc(0);
        req.on("data", (c) => {
          got = Buffer.concat([got, c]);
          if (got.length > 300_000) {
            req.socket.destroy();
            resolve(got);
          }
        });
        req.on("end", () => resolve(got));
      });
      const m = range.match(/bytes (\d+)-(\d+)\/(\d+)/);
      if (m && Number(m[1]) === s.received) s.received += Math.min(partial.length, 262_144); // keep a 256 KiB-aligned prefix
      if (!res.destroyed) res.destroy();
      return;
    }
    const body = await readBody(req);
    if (range.startsWith("bytes */")) {
      if (s.done) return send(res, 200, publicFile(s.done));
      return send(res, 308, undefined, s.received > 0 ? { Range: `bytes=0-${s.received - 1}` } : {});
    }
    const m = range.match(/bytes (\d+)-(\d+)\/(\d+)/);
    if (!m) return send(res, 400, { error: { message: "Bad Content-Range" } });
    const [start, end, total] = [Number(m[1]), Number(m[2]), Number(m[3])];
    if (total !== s.size) return send(res, 400, { error: { message: "Size mismatch" } });
    if (start !== s.received) {
      return send(res, 308, undefined, s.received > 0 ? { Range: `bytes=0-${s.received - 1}` } : {});
    }
    if (body.length !== end - start + 1) return send(res, 400, { error: { message: "Body length mismatch" } });
    s.received = end + 1;
    if (s.received === s.size) return send(res, 200, publicFile(finishSession(id, s)));
    return send(res, 308, undefined, { Range: `bytes=0-${s.received - 1}` });
  }

  if (!authorized(req)) return send(res, 401, { error: { message: "Invalid Credentials", errors: [{ reason: "authError" }] } });

  // ── Resumable session initiation (server → "Google") ──
  if (path === "/upload/drive/v3/files" && req.method === "POST" && url.searchParams.get("uploadType") === "resumable") {
    const meta = JSON.parse((await readBody(req)).toString() || "{}");
    const parent = meta.parents?.[0];
    if (!files.has(parent)) return send(res, 404, { error: { message: "File not found", errors: [{ reason: "notFound" }] } });
    if (!req.headers.origin) return send(res, 400, { error: { message: "Origin header expected for browser uploads" } });
    const id = newId();
    sessions.set(id, {
      meta,
      size: Number(req.headers["x-upload-content-length"]),
      contentType: req.headers["x-upload-content-type"],
      received: 0,
      origin: req.headers.origin,
    });
    res.writeHead(200, { Location: `http://localhost:${PORT}/upload-session/${id}` });
    return res.end();
  }

  // ── Multipart upload (failure logs) ──
  if (path === "/upload/drive/v3/files" && req.method === "POST" && url.searchParams.get("uploadType") === "multipart") {
    const raw = (await readBody(req)).toString();
    const json = raw.match(/\r\n\r\n(\{.*?\})\r\n--/s);
    const meta = json ? JSON.parse(json[1]) : {};
    const id = newId();
    files.set(id, { id, ...meta, size: 100, createdTime: new Date().toISOString() });
    return send(res, 200, { id });
  }

  // ── Files API ──
  if (path === "/drive/v3/files" && req.method === "GET") {
    const q = url.searchParams.get("q") ?? "";
    const list = [...files.values()].filter((f) => matchesQuery(f, q)).map(publicFile);
    return send(res, 200, { files: list });
  }
  if (path === "/drive/v3/files" && req.method === "POST") {
    const meta = JSON.parse((await readBody(req)).toString() || "{}");
    const id = newId();
    files.set(id, { id, ...meta, createdTime: new Date().toISOString() });
    return send(res, 200, { id, name: meta.name });
  }
  if (path.startsWith("/drive/v3/files/") && req.method === "PATCH") {
    const f = files.get(decodeURIComponent(path.split("/").pop()));
    if (!f) return send(res, 404, { error: { message: "File not found" } });
    const patch = JSON.parse((await readBody(req)).toString() || "{}");
    if (patch.appProperties) {
      f.appProperties = { ...(f.appProperties ?? {}) };
      for (const [k, v] of Object.entries(patch.appProperties)) if (v === null) delete f.appProperties[k]; else f.appProperties[k] = v;
    }
    return send(res, 200, { id: f.id });
  }
  if (path.startsWith("/drive/v3/files/") && req.method === "GET") {
    const f = files.get(decodeURIComponent(path.split("/").pop()));
    return f ? send(res, 200, publicFile(f)) : send(res, 404, { error: { message: "File not found" } });
  }

  send(res, 404, { error: { message: `Mock: unhandled ${req.method} ${path}` } });
});

server.listen(PORT, () => console.log(`mock drive listening on http://localhost:${PORT}`));
