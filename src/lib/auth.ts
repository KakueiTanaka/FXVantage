import { cookies } from "next/headers";
import { createDemoUser, ensureProfile, getUser } from "./store";
import { createSupabaseServerClient, hasSupabase } from "./supabase/server";

export const SESSION_COOKIE = "fxa_uid";

export async function getCurrentUser() {
  if (hasSupabase()) {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    const name =
      (user.user_metadata?.name as string) ||
      (user.user_metadata?.full_name as string) ||
      (user.email ? user.email.split("@")[0] : "user");
    return await ensureProfile(user.id, name);
  }

  const cookieStore = await cookies();
  const uid = cookieStore.get(SESSION_COOKIE)?.value;
  if (!uid) return null;
  return (await getUser(uid)) ?? null;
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
  if (hasSupabase()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function loginAsName(name: string) {
  const user = await createDemoUser(name);
  await setCurrentUser(user.id);
  return user;
}
