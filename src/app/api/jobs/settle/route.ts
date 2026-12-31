import { NextResponse } from "next/server";
import { fetchDailyClose, calcRatePct } from "@/lib/prices/dukascopy";
import { listRounds, listPredictions, recordJobRun, recomputeUserStats, saveRoundResult } from "@/lib/store";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  if (secret && auth !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const pairFilter = (searchParams.get("pair") || "").toUpperCase();
  const force = searchParams.get("force") === "1";

  const now = new Date();
  const todayIso = now.toISOString().slice(0, 10);
  const rounds = (await listRounds()).filter((r) => {
    if (pairFilter && r.pair.toUpperCase() !== pairFilter) return false;
    if (!force && r.targetDate > todayIso) return false;
    if (!force && r.actualRatePct != null) return false;
    return true;
  });

  const settled: Array<{ roundKey: string; pair: string; actualRatePct: number }> = [];
  const failed: Array<{ roundKey: string; pair: string; reason: string }> = [];

  for (const r of rounds.slice(0, 10)) {
    try {
      const baseDate = new Date(`${r.baseDate}T00:00:00Z`);
      const targetDate = new Date(`${r.targetDate}T00:00:00Z`);
      const [basePrice, targetPrice] = await Promise.all([
        fetchDailyClose(r.pair, baseDate),
        fetchDailyClose(r.pair, targetDate),
      ]);
      if (!basePrice || !targetPrice) {
        failed.push({ roundKey: r.id, pair: r.pair, reason: "price_fetch_failed" });
        continue;
      }
      const actualRatePct = calcRatePct(basePrice.close, targetPrice.close);
      await saveRoundResult({
        roundKey: r.id,
        pair: r.pair,
        baseDate: r.baseDate,
        targetDate: r.targetDate,
        baseClose: basePrice.close,
        targetClose: targetPrice.close,
        actualRatePct,
        source: basePrice.source,
      });

      // recompute stats for participants (best-effort)
      const preds = await listPredictions(r.id);
      for (const p of preds) {
        await recomputeUserStats(p.userId);
      }

      settled.push({ roundKey: r.id, pair: r.pair, actualRatePct });
    } catch (e: any) {
      failed.push({ roundKey: r.id, pair: r.pair, reason: e?.message || "error" });
    }
  }

  await recordJobRun("settle", failed.length > 0 && settled.length === 0 ? "failed" : "success", {
    checked: rounds.length,
    settledCount: settled.length,
    failedCount: failed.length,
    settled,
    failed,
  });

  return NextResponse.json({ ok: true, checked: rounds.length, settled, failed });
}
