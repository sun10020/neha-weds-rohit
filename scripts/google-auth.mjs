#!/usr/bin/env node
/**
 * One-time Google Drive authorisation for the wedding owner.
 *
 *   npm run google:auth                # least-privilege scope (drive.file) — recommended
 *   npm run google:auth -- --full      # full Drive scope (only if you must use a folder you created by hand)
 *
 * Reads GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and GOOGLE_REDIRECT_URI from
 * .env.local (or the environment), opens Google's consent screen, then prints:
 *   • GOOGLE_REFRESH_TOKEN
 *   • GOOGLE_DRIVE_ROOT_FOLDER_ID (creates "Wedding Memories" + event folders if not set)
 * Copy both into .env.local and your Vercel project's environment variables.
 * Nothing is written to disk by this script.
 */
import { createHash, randomBytes } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { exec } from "node:child_process";

function loadEnvFile(path) {
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
loadEnvFile(".env.local");

const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
const redirectUri = process.env.GOOGLE_REDIRECT_URI || "http://localhost:53682/oauth2callback";
const full = process.argv.includes("--full");
const scope = full ? "https://www.googleapis.com/auth/drive" : "https://www.googleapis.com/auth/drive.file";

if (!clientId || !clientSecret) {
  console.error("✖ Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local first (see README → Google Drive setup).");
  process.exit(1);
}

const redirect = new URL(redirectUri);
if (!["localhost", "127.0.0.1"].includes(redirect.hostname)) {
  console.error("✖ GOOGLE_REDIRECT_URI must point to localhost for this setup script, e.g. http://localhost:53682/oauth2callback");
  process.exit(1);
}

const state = randomBytes(16).toString("hex");
const verifier = randomBytes(32).toString("base64url");
const challenge = createHash("sha256").update(verifier).digest("base64url");

const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
authUrl.search = new URLSearchParams({
  client_id: clientId,
  redirect_uri: redirectUri,
  response_type: "code",
  scope,
  access_type: "offline",
  prompt: "consent",
  state,
  code_challenge: challenge,
  code_challenge_method: "S256",
}).toString();

async function api(token, path, init = {}) {
  const res = await fetch(`https://www.googleapis.com${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init.headers ?? {}) },
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error?.message ?? `Drive API error ${res.status}`);
  return json;
}

async function folder(token, name, parent) {
  const body = { name, mimeType: "application/vnd.google-apps.folder", ...(parent ? { parents: [parent] } : {}) };
  return (await api(token, "/drive/v3/files?supportsAllDrives=true&fields=id", { method: "POST", body: JSON.stringify(body) })).id;
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, redirectUri);
  if (url.pathname !== redirect.pathname) {
    res.writeHead(404).end();
    return;
  }
  const done = (msg) => {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(`<body style="font-family:Georgia;background:#f8f3e9;color:#342a22;text-align:center;padding:4rem"><h1>${msg}</h1><p>You can close this tab and return to the terminal.</p></body>`);
  };
  try {
    if (url.searchParams.get("state") !== state) throw new Error("State mismatch — please run the script again.");
    if (url.searchParams.get("error")) throw new Error(`Google returned: ${url.searchParams.get("error")}`);
    const code = url.searchParams.get("code");
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
        code_verifier: verifier,
      }),
    });
    const tokens = await tokenRes.json();
    if (!tokenRes.ok || !tokens.refresh_token) {
      throw new Error(tokens.error_description || tokens.error || "No refresh token returned. Remove the app's access at https://myaccount.google.com/permissions and retry.");
    }
    done("Google Drive connected ✓");

    let rootId = process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID;
    if (!rootId) {
      console.log("\nCreating the “Wedding Memories” folder tree in your Google Drive…");
      rootId = await folder(tokens.access_token, "Wedding Memories");
      for (const event of ["Mehndi", "Haldi", "Sangeet", "Wedding", "Reception", "Other"]) {
        const eventId = await folder(tokens.access_token, event, rootId);
        await folder(tokens.access_token, "Photos", eventId);
        await folder(tokens.access_token, "Videos", eventId);
      }
    } else {
      // Confirm the app can see the configured folder (drive.file can only see folders it created).
      await api(tokens.access_token, `/drive/v3/files/${rootId}?supportsAllDrives=true&fields=id,name`).catch((e) => {
        console.warn(`\n⚠ Could not access GOOGLE_DRIVE_ROOT_FOLDER_ID (${e.message}).`);
        console.warn("  With the default drive.file scope the app can only use folders it created itself.");
        console.warn("  Remove GOOGLE_DRIVE_ROOT_FOLDER_ID and rerun to create one, or rerun with --full.");
      });
    }

    console.log("\n✔ Success! Add these to .env.local and to Vercel → Project → Settings → Environment Variables:\n");
    console.log(`GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}`);
    console.log(`GOOGLE_DRIVE_ROOT_FOLDER_ID=${rootId}`);
    console.log("\nKeep the refresh token secret — it grants upload access to your Drive.");
  } catch (err) {
    done("Something went wrong — check the terminal.");
    console.error(`\n✖ ${err.message}`);
    process.exitCode = 1;
  } finally {
    server.close();
  }
});

server.listen(Number(redirect.port || 80), redirect.hostname, () => {
  console.log(`Scope: ${scope}`);
  console.log("\nOpen this URL to authorise (it should open automatically):\n");
  console.log(authUrl.toString());
  const opener = process.platform === "win32" ? `start "" "${authUrl}"` : process.platform === "darwin" ? `open "${authUrl}"` : `xdg-open "${authUrl}"`;
  exec(opener, () => undefined);
});
