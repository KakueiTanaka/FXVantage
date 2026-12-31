"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { getRound, upsertPrediction } from "@/lib/store";

export type SubmitState = { ok: boolean; message: string };

export async function submitPredictionAction(_prev: SubmitState, formData: FormData): Promise<SubmitState> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, message: "ログインが必要です。" };
  }

  const roundId = String(formData.get("roundId") || "");
  const raw = String(formData.get("predictedRatePct") || "").replace("%", "").trim();
  const value = Number(raw);

  if (!roundId) return { ok: false, message: "ラウンドが見つかりません。" };
  const round = await getRound(roundId);
  if (!round) return { ok: false, message: "ラウンドが見つかりません。" };
  if (round.status !== "open") return { ok: false, message: "このラウンドは締切済みです。" };
  if (!Number.isFinite(value)) return { ok: false, message: "数値を入力してください。" };
  if (value < -20 || value > 20) return { ok: false, message: "予想は -20.00% 〜 +20.00% の範囲で入力してください。" };

  const rounded = Math.round(value * 100) / 100;
  const result = await upsertPrediction(roundId, user.id, rounded);
  if (!result.created) {
    return { ok: false, message: "このペアは提出済みのため修正できません（提出後の変更は不可です）。" };
  }

  revalidatePath(`/rounds/${roundId}`);
  revalidatePath("/");
  revalidatePath("/rankings");
  return { ok: true, message: "予想を提出しました。みんなの予想が見られます。" };
}
