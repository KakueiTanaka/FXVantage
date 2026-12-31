"use server";

import { redirect } from "next/navigation";
import { clearCurrentUser, loginAsName } from "@/lib/auth";

export async function loginAction(formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  const next = String(formData.get("next") || "/");
  if (!name) return;
  if (name.length < 2 || name.length > 20) return;
  await loginAsName(name);
  redirect(next.startsWith("/") ? next : "/");
}

export async function logoutAction() {
  await clearCurrentUser();
  redirect("/");
}
