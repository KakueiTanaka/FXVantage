"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { getRound, upsertPrediction } from "@/lib/store";
import { checkRateLimit } from "@/lib/rateLimit";
import { parsePredictionRate } from "@/lib/validation";

export type SubmitState = { ok: boolean; message: string };

export async function submitPredictionAction(_prev: SubmitState, formData: FormData): Promise<SubmitState> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, message: "ログインが必要です。" };
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rl = checkRateLimit(`predict:${user.id}:${ip}`, 20, 10 * 60 * 1000);
  if (!rl.ok) {
    return { ok: false, message: "送信回数が多すぎます。少し時間をおいて再度お試しください。" };
  }

  const roundId = String(formData.get("roundId") || "");
  const raw = String(formData.get("predictedRatePct") || "");
  const parsed = parsePredictionRate(raw);
  if (!parsed.ok) return { ok: false, message: parsed.message };

  if (!roundId) return { ok: false, message: "ラウンドが見つかりません。" };
  const round = await getRound(roundId);
  if (!round) return { ok: false, message: "ラウンドが見つかりません。" };
  if (round.status !== "open") return { ok: false, message: "このラウンドは締切済みです。" };

  const result = await upsertPrediction(roundId, user.id, parsed.value);
  if (!result.created) {
    return { ok: false, message: "このペアは提出済みのため修正できません（提出後の変更は不可です）。" };
  }

  revalidatePath(`/rounds/${roundId}`);
  revalidatePath("/");
  revalidatePath("/rankings");
  return { ok: true, message: "予想を提出しました。みんなの予想が見られます。" };
}
