import { cookies } from "next/headers";
import { createDemoUser, getUser } from "./store";

export const SESSION_COOKIE = "fxa_uid";

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const uid = cookieStore.get(SESSION_COOKIE)?.value;
  if (!uid) return null;
  return getUser(uid) ?? null;
}

export async function setCurrentUser(userId: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, userId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearCurrentUser() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function loginAsName(name: string) {
  const user = createDemoUser(name);
  await setCurrentUser(user.id);
  return user;
}
