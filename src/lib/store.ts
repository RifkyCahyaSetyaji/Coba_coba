import fs from "fs";
import path from "path";
import crypto from "crypto";
import { createSeedDatabase } from "./seed";
import type { CollectionKey, LabDatabase, SafeUser, User } from "./types";
import { toSafeUser } from "./auth";

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "lab-si-db.json");

declare global {
  var __labsiDb: LabDatabase | undefined;
}

function loadFromDisk(): LabDatabase | null {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, "utf8");
      const parsed = JSON.parse(raw) as LabDatabase;
      if (parsed && Array.isArray(parsed.users)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to seed if unreadable
  }
  return null;
}

function persistToDisk(db: LabDatabase): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf8");
  } catch {
    // Ignore on read-only serverless filesystems; in-memory state still works
  }
}

export function getDb(): LabDatabase {
  if (!globalThis.__labsiDb) {
    const disk = loadFromDisk();
    if (disk) {
      globalThis.__labsiDb = disk;
    } else {
      globalThis.__labsiDb = createSeedDatabase();
      persistToDisk(globalThis.__labsiDb);
    }
  }
  return globalThis.__labsiDb;
}

export function saveDb(db: LabDatabase): void {
  globalThis.__labsiDb = db;
  persistToDisk(db);
}

export function generateId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

export function findUserById(id: string): User | undefined {
  return getDb().users.find((u) => u.id === id);
}

export function findSafeUserById(id: string): SafeUser | undefined {
  const user = findUserById(id);
  return user ? toSafeUser(user) : undefined;
}

export function recordAudit(
  username: string,
  action: string,
  pathStr: string,
  method: string,
  metadata: Record<string, unknown> = {}
): void {
  const db = getDb();
  db.auditLogs.unshift({
    id: generateId("aud"),
    username,
    action,
    path: pathStr,
    method,
    metadata,
    createdAt: new Date().toISOString(),
  });
  if (db.auditLogs.length > 500) {
    db.auditLogs = db.auditLogs.slice(0, 500);
  }
  saveDb(db);
}

export function listCollection<K extends CollectionKey>(
  key: K
): LabDatabase[K] {
  const db = getDb();
  return db[key];
}

export function getMemberName(memberId: string | null | undefined): string {
  if (!memberId) return "-";
  const db = getDb();
  const member = db.members.find((m) => m.id === memberId);
  if (!member) return "-";
  const user = db.users.find((u) => u.id === member.userId);
  if (!user) return member.position || member.id;
  return `${user.firstName} ${user.lastName}`.trim() || user.username;
}

export function getGroupName(groupId: string | null | undefined): string {
  if (!groupId) return "-";
  const group = getDb().researchGroups.find((g) => g.id === groupId);
  return group?.name ?? "-";
}

export function getPartnerName(partnerId: string | null | undefined): string {
  if (!partnerId) return "-";
  const partner = getDb().partners.find((p) => p.id === partnerId);
  return partner?.name ?? "-";
}

export function getProjectTitle(projectId: string | null | undefined): string {
  if (!projectId) return "-";
  const project = getDb().researchProjects.find((p) => p.id === projectId);
  return project?.title ?? "-";
}
