import { NextResponse } from "next/server";
import { getSessionUserId, SESSION_COOKIE_NAME } from "@/lib/auth";
import { findSafeUserById, recordAudit } from "@/lib/store";

export async function POST() {
  const userId = await getSessionUserId();
  if (userId) {
    const user = findSafeUserById(userId);
    if (user) {
      recordAudit(user.username, "USER_LOGOUT", "/api/auth/logout", "POST");
    }
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
