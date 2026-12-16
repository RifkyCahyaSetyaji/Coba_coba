import { NextResponse } from "next/server";
import { getSessionUserId, toSafeUser } from "@/lib/auth";
import { getDb, recordAudit, saveDb } from "@/lib/store";

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  const db = getDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  const member = db.members.find((m) => m.userId === user.id) ?? null;
  return NextResponse.json({ user: toSafeUser(user), member });
}

export async function PATCH(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = getDb();
  const userIdx = db.users.findIndex((u) => u.id === userId);
  if (userIdx === -1) {
    return NextResponse.json({ error: "User tidak ditemukan" }, { status: 404 });
  }

  const body = (await request.json()) as Record<string, string>;
  const user = db.users[userIdx];
  user.firstName = body.firstName ?? user.firstName;
  user.lastName = body.lastName ?? user.lastName;
  user.email = body.email ?? user.email;
  user.phone = body.phone ?? user.phone;
  user.institutionId = body.institutionId ?? user.institutionId;

  const memberIdx = db.members.findIndex((m) => m.userId === user.id);
  if (memberIdx !== -1) {
    const member = db.members[memberIdx];
    member.expertise = body.expertise ?? member.expertise;
    member.programStudy = body.programStudy ?? member.programStudy;
    member.position = body.position ?? member.position;
    member.notes = body.notes ?? member.notes;
  }

  saveDb(db);
  recordAudit(user.username, "PROFILE_UPDATE", "/api/auth/me", "PATCH");

  return NextResponse.json({
    user: toSafeUser(user),
    member: memberIdx !== -1 ? db.members[memberIdx] : null,
  });
}
