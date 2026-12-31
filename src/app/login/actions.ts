"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { clearCurrentUser, loginAsName } from "@/lib/auth";
import { createSupabaseServerClient, hasSupabase } from "@/lib/supabase/server";

export async function loginAction(formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  const next = String(formData.get("next") || "/");
  if (!name) return;
  if (name.length < 2 || name.length > 20) return;
  await loginAsName(name);
  redirect(next.startsWith("/") ? next : "/");
}

export async function emailLoginAction(formData: FormData) {
  if (!hasSupabase()) {
    redirect("/login?error=supabase_not_configured");
  }
  const email = String(formData.get("email") || "").trim();
  const next = String(formData.get("next") || "/");
  if (!email) redirect("/login?error=missing_email");

  const supabase = await createSupabaseServerClient();
  const origin = (await headers()).get("origin") || process.env.NEXT_PUBLIC_SITE_URL || "";
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });
  if (error) redirect(`/login?error=${encodeURIComponent(error.message)}`);
  redirect(`/login?sent=1&email=${encodeURIComponent(email)}`);
}

export async function oauthLoginAction(formData: FormData) {
  if (!hasSupabase()) {
    redirect("/login?error=supabase_not_configured");
  }
  const provider = String(formData.get("provider") || "") as "google" | "github" | "twitter";
  const next = String(formData.get("next") || "/");
  if (!provider) redirect("/login?error=missing_provider");

  const supabase = await createSupabaseServerClient();
  const origin = (await headers()).get("origin") || process.env.NEXT_PUBLIC_SITE_URL || "";
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });
  if (error || !data.url) redirect(`/login?error=${encodeURIComponent(error?.message || "oauth_failed")}`);
  redirect(data.url);
}

export async function logoutAction() {
  await clearCurrentUser();
  redirect("/");
}
