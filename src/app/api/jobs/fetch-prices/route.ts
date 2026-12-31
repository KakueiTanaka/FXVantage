import { NextResponse } from "next/server";
import { fetchDukascopyDailyClose, calcRatePct } from "@/lib/prices/dukascopy";

/**
 * 価格取得ジョブ（Cron用）
 * - GitHub Actions / Vercel Cron などから呼び出す
 * - Authorization: Bearer <CRON_SECRET> で保護
 *
 * 例:
 * GET /api/jobs/fetch-prices?pair=USDJPY&base=2026-04-01&target=2026-04-15
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  if (secret && auth !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const pair = (searchParams.get("pair") || "USDJPY").toUpperCase();
  const base = searchParams.get("base");
  const target = searchParams.get("target");

  const baseDate = base ? new Date(base) : new Date();
  const targetDate = target ? new Date(target) : new Date();

  const [basePrice, targetPrice] = await Promise.all([
    fetchDukascopyDailyClose(pair, baseDate),
    fetchDukascopyDailyClose(pair, targetDate),
  ]);

  if (!basePrice || !targetPrice) {
    return NextResponse.json(
      {
        ok: false,
        error: "price_fetch_failed",
        detail: "価格データを取得できませんでした。PRICE_DATA_URL（許諾済みデータソース）を設定するか、時間をおいて再試行してください。",
        pair,
        basePrice,
        targetPrice,
      },
      { status: 502 },
    );
  }

  const actualRatePct = calcRatePct(basePrice.close, targetPrice.close);

  return NextResponse.json({
    ok: true,
    pair,
    base: { date: basePrice.time, close: basePrice.close },
    target: { date: targetPrice.time, close: targetPrice.close },
    actualRatePct,
    source: basePrice.source,
  });
}
