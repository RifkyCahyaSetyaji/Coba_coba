import crypto from "crypto";
import { cookies } from "next/headers";
import type { SafeUser, User, UserRole } from "./types";

const SESSION_COOKIE = "labsi_session";
const AUTH_SECRET = process.env.AUTH_SECRET || "lab-si-erimp-dev-secret-change-in-production";

export function hashPassword(password: string): string {
  return crypto
    .createHmac("sha256", AUTH_SECRET)
    .update(password)
    .digest("hex");
}

export function verifyPassword(password: string, hash: string): boolean {
  const computed = hashPassword(password);
  try {
    return crypto.timingSafeEqual(Buffer.from(computed), Buffer.from(hash));
  } catch {
    return false;
  }
}

export function toSafeUser(user: User): SafeUser {
  const { passwordHash: _ignored, ...safe } = user;
  return safe;
}

export function signSessionToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, iat: Date.now() })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", AUTH_SECRET)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): { uid: string } | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto
    .createHmac("sha256", AUTH_SECRET)
    .update(payload)
    .digest("base64url");
  try {
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
      return null;
    }
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return typeof parsed?.uid === "string" ? { uid: parsed.uid } : null;
  } catch {
    return null;
  }
}

export async function getSessionUserId(): Promise<string | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const parsed = verifySessionToken(token);
  return parsed?.uid ?? null;
}

export const SESSION_COOKIE_NAME = SESSION_COOKIE;

export function canManageMembers(role: UserRole): boolean {
  return ["SUPERADMIN", "LAB_HEAD", "ADMIN"].includes(role);
}

export function canAudit(role: UserRole): boolean {
  return ["SUPERADMIN", "LAB_HEAD", "AUDITOR"].includes(role);
}

export function canManageEnterprise(role: UserRole): boolean {
  return ["SUPERADMIN", "LAB_HEAD", "ADMIN", "LECTURER"].includes(role);
}

export const ROLE_LABELS: Record<UserRole, string> = {
  SUPERADMIN: "Super Admin",
  LAB_HEAD: "Kepala Lab",
  LECTURER: "Dosen",
  STUDENT: "Mahasiswa",
  ADMIN: "Admin",
  AUDITOR: "Auditor",
};
