"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { getRoundByPair, upsertPrediction } from "@/lib/store";
import { checkRateLimit } from "@/lib/rateLimit";

export type CsvImportResult = {
  ok: boolean;
  message: string;
  imported: number;
  skipped: number;
  errors: string[];
};

export async function importPredictionsCsvAction(_prev: CsvImportResult, formData: FormData): Promise<CsvImportResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "ログインが必要です。", imported: 0, skipped: 0, errors: [] };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rl = checkRateLimit(`csv:${user.id}:${ip}`, 5, 10 * 60 * 1000);
  if (!rl.ok) return { ok: false, message: "試行回数が多すぎます。時間をおいて再度お試しください。", imported: 0, skipped: 0, errors: [] };

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, message: "CSVファイルを選択してください。", imported: 0, skipped: 0, errors: [] };
  }

  const text = await file.text();
  const lines = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n").filter((l) => l.trim().length > 0);
  if (lines.length === 0) return { ok: false, message: "CSVが空です。", imported: 0, skipped: 0, errors: [] };

  // header detection
  const start = /pair/i.test(lines[0]) && /pred/i.test(lines[0]) ? 1 : 0;
  let imported = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (let i = start; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const cols = line.split(",").map((s) => s.trim().replace(/^"|"$/g, ""));
    const pairRaw = (cols[0] || "").toUpperCase().replace("/", "").replace(/\s+/g, "");
    const valueRaw = (cols[1] || "").replace("%", "");
    const value = Number(valueRaw);

    if (!pairRaw) { errors.push(`${i + 1}行目: pairが空です`); continue; }
    if (!Number.isFinite(value)) { errors.push(`${i + 1}行目(${pairRaw}): 数値が不正です`); continue; }
    if (value < -20 || value > 20) { errors.push(`${i + 1}行目(${pairRaw}): 範囲外です（-20〜+20）`); continue; }

    const round = await getRoundByPair(pairRaw);
    if (!round) { errors.push(`${i + 1}行目(${pairRaw}): 対応するラウンドが見つかりません`); continue; }
    if (round.status !== "open") { errors.push(`${i + 1}行目(${pairRaw}): 締切済みです`); continue; }

    const result = await upsertPrediction(round.id, user.id, Math.round(value * 100) / 100);
    if (result.created) imported++;
    else skipped++; // already submitted
  }

  revalidatePath("/me");
  revalidatePath("/");
  revalidatePath("/rankings");

  return {
    ok: imported > 0 || (errors.length === 0 && skipped > 0),
    message: `登録: ${imported}件 / スキップ(提出済み): ${skipped}件 / エラー: ${errors.length}件`,
    imported,
    skipped,
    errors: errors.slice(0, 10),
  };
}
