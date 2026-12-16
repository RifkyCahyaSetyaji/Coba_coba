import { NextResponse } from "next/server";
import {
  canManageEnterprise,
  canManageMembers,
  getSessionUserId,
  hashPassword,
  toSafeUser,
} from "@/lib/auth";
import { MODULE_MAP } from "@/lib/modules";
import { generateId, getDb, recordAudit, saveDb } from "@/lib/store";
import type { CollectionKey, User } from "@/lib/types";

function getRelationOptions(db: ReturnType<typeof getDb>) {
  return {
    users: db.users.map((u) => ({
      value: u.id,
      label: `${u.firstName} ${u.lastName}`.trim() || u.username,
    })),
    members: db.members.map((m) => {
      const u = db.users.find((usr) => usr.id === m.userId);
      const name = u ? `${u.firstName} ${u.lastName}`.trim() || u.username : m.id;
      return { value: m.id, label: `${name}${m.position ? ` (${m.position})` : ""}` };
    }),
    researchGroups: db.researchGroups.map((g) => ({ value: g.id, label: g.name })),
    researchProjects: db.researchProjects.map((r) => ({ value: r.id, label: r.title })),
    partners: db.partners.map((p) => ({ value: p.id, label: p.name })),
    organizations: db.organizations.map((o) => ({ value: o.id, label: o.name })),
  } as Partial<Record<CollectionKey, { value: string; label: string }[]>>;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug } = await context.params;
  const mod = MODULE_MAP[slug];
  if (!mod) {
    return NextResponse.json({ error: "Modul tidak ditemukan" }, { status: 404 });
  }

  const db = getDb();
  const rawItems = db[mod.collection] as unknown as Array<Record<string, unknown>>;
  const items =
    mod.collection === "users"
      ? (rawItems as unknown as User[]).map((u) => toSafeUser(u))
      : rawItems;

  return NextResponse.json({
    items,
    relations: getRelationOptions(db),
  });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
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

  const { slug } = await context.params;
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

  const body = (await request.json()) as Record<string, unknown>;
  const newItem: Record<string, unknown> = {
    id: generateId(slug.slice(0, 3)),
    createdAt: new Date().toISOString(),
  };

  for (const field of mod.fields) {
    const val = body[field.key];
    if (field.required && (val === undefined || val === null || val === "")) {
      return NextResponse.json(
        { error: `Field "${field.label}" wajib diisi.` },
        { status: 400 }
      );
    }
    if (field.type === "number" || field.type === "currency") {
      newItem[field.key] = val !== undefined && val !== "" ? Number(val) : field.defaultValue ?? 0;
    } else if (field.type === "boolean") {
      newItem[field.key] = Boolean(val);
    } else if (field.type === "relation") {
      newItem[field.key] = val || null;
    } else {
      newItem[field.key] = val ?? field.defaultValue ?? "";
    }
  }

  if (mod.collection === "users") {
    newItem.passwordHash = hashPassword(
      typeof body.password === "string" && body.password ? body.password : "ChangeMe123!"
    );
  }

  const list = db[mod.collection] as unknown as Array<Record<string, unknown>>;
  list.unshift(newItem);
  saveDb(db);
  recordAudit(actor.username, `CREATE_${mod.collection.toUpperCase()}`, `/api/modules/${slug}`, "POST", {
    id: newItem.id,
  });

  const safe =
    mod.collection === "users" ? toSafeUser(newItem as unknown as User) : newItem;
  return NextResponse.json({ item: safe }, { status: 201 });
}
