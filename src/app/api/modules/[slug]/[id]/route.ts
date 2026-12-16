import { NextResponse } from "next/server";
import {
  canManageEnterprise,
  canManageMembers,
  getSessionUserId,
  toSafeUser,
} from "@/lib/auth";
import { MODULE_MAP } from "@/lib/modules";
import { getDb, recordAudit, saveDb } from "@/lib/store";
import type { User } from "@/lib/types";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string; id: string }> }
) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const actor = db.users.find((u) => u.id === userId);
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug, id } = await context.params;
  const mod = MODULE_MAP[slug];
  if (!mod) {
    return NextResponse.json({ error: "Modul tidak ditemukan" }, { status: 404 });
  }

  if (mod.collection === "users" && !canManageMembers(actor.role)) {
    return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
  }
  if (
    mod.collection !== "bookings" &&
    mod.collection !== "users" &&
    !canManageEnterprise(actor.role)
  ) {
    return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
  }

  const list = db[mod.collection] as unknown as Array<Record<string, unknown>>;
  const idx = list.findIndex((item) => item.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Data tidak ditemukan" }, { status: 404 });
  }

  const body = (await request.json()) as Record<string, unknown>;
  const current = list[idx];

  for (const field of mod.fields) {
    if (body[field.key] === undefined) continue;
    const val = body[field.key];
    if (field.type === "number" || field.type === "currency") {
      current[field.key] = val === "" || val === null ? 0 : Number(val);
    } else if (field.type === "boolean") {
      current[field.key] = Boolean(val);
    } else if (field.type === "relation") {
      current[field.key] = val || null;
    } else {
      current[field.key] = val;
    }
  }

  saveDb(db);
  recordAudit(actor.username, `UPDATE_${mod.collection.toUpperCase()}`, `/api/modules/${slug}/${id}`, "PATCH", {
    id,
  });

  const safe =
    mod.collection === "users" ? toSafeUser(current as unknown as User) : current;
  return NextResponse.json({ item: safe });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ slug: string; id: string }> }
) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const actor = db.users.find((u) => u.id === userId);
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug, id } = await context.params;
  const mod = MODULE_MAP[slug];
  if (!mod) {
    return NextResponse.json({ error: "Modul tidak ditemukan" }, { status: 404 });
  }

  if (!canManageEnterprise(actor.role)) {
    return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
  }

  const list = db[mod.collection] as unknown as Array<Record<string, unknown>>;
  const idx = list.findIndex((item) => item.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Data tidak ditemukan" }, { status: 404 });
  }

  list.splice(idx, 1);
  saveDb(db);
  recordAudit(actor.username, `DELETE_${mod.collection.toUpperCase()}`, `/api/modules/${slug}/${id}`, "DELETE", {
    id,
  });

  return NextResponse.json({ ok: true });
}
