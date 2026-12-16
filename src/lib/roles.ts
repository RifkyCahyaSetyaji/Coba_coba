import type { UserRole } from "./types";

export const ROLE_LABELS: Record<UserRole, string> = {
  SUPERADMIN: "Super Admin",
  LAB_HEAD: "Kepala Lab",
  LECTURER: "Dosen",
  STUDENT: "Mahasiswa",
  ADMIN: "Admin",
  AUDITOR: "Auditor",
};

export function canManageMembers(role: UserRole): boolean {
  return ["SUPERADMIN", "LAB_HEAD", "ADMIN"].includes(role);
}

export function canAudit(role: UserRole): boolean {
  return ["SUPERADMIN", "LAB_HEAD", "AUDITOR"].includes(role);
}

export function canManageEnterprise(role: UserRole): boolean {
  return ["SUPERADMIN", "LAB_HEAD", "ADMIN", "LECTURER"].includes(role);
}
