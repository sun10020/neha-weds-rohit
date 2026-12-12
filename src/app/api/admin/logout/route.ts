import type { NextRequest } from "next/server";
import { jsonError, jsonOk } from "@/lib/api";
import { ADMIN_COOKIE, isAllowedOrigin } from "@/lib/upload-security";

/** POST /api/admin/logout — clears the admin session cookie. */
export async function POST(req: NextRequest) {
  if (!isAllowedOrigin(req)) return jsonError(403, "Request origin not allowed.", "bad_origin");
  const res = jsonOk({ ok: true });
  res.cookies.set(ADMIN_COOKIE, "", { httpOnly: true, sameSite: "strict", path: "/", maxAge: 0 });
  return res;
}
