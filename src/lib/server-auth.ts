import { redirect } from "next/navigation";
import { getSessionUserId } from "./auth";
import { findSafeUserById } from "./store";
import type { SafeUser } from "./types";

export async function requireUser(): Promise<SafeUser> {
  const userId = await getSessionUserId();
  if (!userId) {
    redirect("/login");
  }
  const user = findSafeUserById(userId);
  if (!user) {
    redirect("/login");
  }
  return user;
}
