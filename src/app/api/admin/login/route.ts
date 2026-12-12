import type { NextRequest } from "next/server";
import { z } from "zod";
import { guard, jsonError, jsonOk, parseBody } from "@/lib/api";
import { getAdminPassword, getAppSecret } from "@/lib/env";
import {
  ADMIN_COOKIE,
  ADMIN_SESSION_TTL_SECONDS,
  createAdminSessionToken,
  verifyAdminPassword,
} from "@/lib/upload-security";

const schema = z.object({ password: z.string().min(1).max(200) });

/** POST /api/admin/login — password login, sets an httpOnly signed session cookie. */
export async function POST(req: NextRequest) {
  const blocked = await guard(req, "admin-login", 6, 15 * 60_000);
  if (blocked) return blocked;
  if (!getAdminPassword() || !getAppSecret()) {
    return jsonError(503, "Admin access is not configured. Set ADMIN_PASSWORD and APP_SECRET.", "not_configured");
  }
  const body = await parseBody(req, schema);
  if ("response" in body) return body.response;
  if (!verifyAdminPassword(body.data.password)) return jsonError(401, "Incorrect password.", "invalid_password");

  const res = jsonOk({ ok: true });
  res.cookies.set(ADMIN_COOKIE, createAdminSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: ADMIN_SESSION_TTL_SECONDS,
  });
  return res;
}
