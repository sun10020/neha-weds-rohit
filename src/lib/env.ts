import "server-only";
import type { UploadPortalStatus } from "@/types/upload";

/**
 * Server-side environment validation. Values are read at request time so
 * Vercel environment variable changes apply after a redeploy without code
 * changes. Secret values are never returned to the browser — only
 * human-readable issue descriptions.
 */

export type DriveAuth =
  | { type: "oauth"; clientId: string; clientSecret: string; refreshToken: string }
  | { type: "service-account"; email: string; privateKey: string };

export interface DriveEnv {
  auth: DriveAuth;
  rootFolderId: string;
}

const read = (name: string): string | undefined => {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
};

export function getAppSecret(): string | null {
  const secret = read("APP_SECRET");
  return secret && secret.length >= 32 ? secret : null;
}

export function getDriveEnv(): { config: DriveEnv | null; issues: string[] } {
  const issues: string[] = [];
  const rootFolderId = read("GOOGLE_DRIVE_ROOT_FOLDER_ID");
  if (!rootFolderId) issues.push("GOOGLE_DRIVE_ROOT_FOLDER_ID is not set.");
  else if (!/^[\w-]{10,}$/.test(rootFolderId)) issues.push("GOOGLE_DRIVE_ROOT_FOLDER_ID doesn't look like a Drive folder ID.");

  if (!read("APP_SECRET")) issues.push("APP_SECRET is not set (needed to sign upload tokens).");
  else if (!getAppSecret()) issues.push("APP_SECRET must be at least 32 characters.");

  const saEmail = read("GOOGLE_SERVICE_ACCOUNT_EMAIL");
  const saKey = read("GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY");
  let auth: DriveAuth | null = null;

  if (saEmail || saKey) {
    if (!saEmail) issues.push("GOOGLE_SERVICE_ACCOUNT_EMAIL is not set.");
    if (!saKey) issues.push("GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY is not set.");
    else if (!saKey.includes("PRIVATE KEY")) issues.push("GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY is not a PEM private key.");
    if (saEmail && saKey?.includes("PRIVATE KEY")) {
      auth = { type: "service-account", email: saEmail, privateKey: saKey.replace(/\\n/g, "\n") };
    }
  } else {
    const clientId = read("GOOGLE_CLIENT_ID");
    const clientSecret = read("GOOGLE_CLIENT_SECRET");
    const refreshToken = read("GOOGLE_REFRESH_TOKEN");
    if (!clientId) issues.push("GOOGLE_CLIENT_ID is not set.");
    else if (!clientId.endsWith(".apps.googleusercontent.com")) issues.push("GOOGLE_CLIENT_ID should end with .apps.googleusercontent.com.");
    if (!clientSecret) issues.push("GOOGLE_CLIENT_SECRET is not set.");
    if (!refreshToken) issues.push("GOOGLE_REFRESH_TOKEN is not set (run `npm run google:auth`).");
    if (clientId && clientSecret && refreshToken) auth = { type: "oauth", clientId, clientSecret, refreshToken };
  }

  if (issues.length || !auth || !rootFolderId) return { config: null, issues };
  return { config: { auth, rootFolderId }, issues: [] };
}

export function getUploadAccessCode(): string | null {
  return read("WEDDING_UPLOAD_ACCESS_CODE") ?? null;
}

export function getAdminPassword(): string | null {
  const password = read("ADMIN_PASSWORD");
  return password && password.length >= 8 ? password : null;
}

/**
 * The labelled upload simulation is only available outside production, or in
 * non-production Vercel environments when explicitly enabled (used for e2e tests).
 */
export function isSimulationAllowed(): boolean {
  if (process.env.VERCEL_ENV === "production") return false;
  return process.env.NODE_ENV !== "production" || read("UPLOAD_SIMULATION") === "true";
}

export function getUploadPortalStatus(): UploadPortalStatus {
  const { config, issues } = getDriveEnv();
  const requiresAccessCode = Boolean(getUploadAccessCode());
  if (config) return { mode: "drive", requiresAccessCode, configIssues: [] };
  return {
    mode: isSimulationAllowed() ? "simulation" : "disabled",
    requiresAccessCode,
    // Only expose configuration hints outside production.
    configIssues: process.env.NODE_ENV === "production" ? [] : issues,
  };
}
