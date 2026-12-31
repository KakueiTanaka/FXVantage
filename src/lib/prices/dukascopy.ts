/**
 * Price fetcher (server-side only).
 *
 * 目的: ラウンド確定用の終値(close)を取得する。
 *
 * 方針:
 * - データソースの利用規約に従うこと（公開無断スクレイピング前提にしない）
 * - 既定では外部公開エンドポイントへ自動アクセスしない
 * - 本番は PRICE_DATA_URL で許諾済み/契約済みデータソース（または自前API）を指定する
 * - APIキーはコードに書かず環境変数から読む
 */

const DUKASCOPY_PAIR_MAP: Record<string, string> = {
  EURUSD: "EUR/USD",
  GBPUSD: "GBP/USD",
  AUDUSD: "AUD/USD",
  USDJPY: "USD/JPY",
  USDCHF: "USD/CHF",
  USDCAD: "USD/CAD",
  USDMXN: "USD/MXN",
  EURJPY: "EUR/JPY",
  GBPJPY: "GBP/JPY",
  AUDJPY: "AUD/JPY",
  CHFJPY: "CHF/JPY",
  CADJPY: "CAD/JPY",
  EURGBP: "EUR/GBP",
  EURAUD: "EUR/AUD",
  EURCHF: "EUR/CHF",
  EURCAD: "EUR/CAD",
  GBPAUD: "GBP/AUD",
  GBPCHF: "GBP/CHF",
  GBPCAD: "GBP/CAD",
  AUDCAD: "AUD/CAD",
  AUDCHF: "AUD/CHF",
  CADCHF: "CAD/CHF",
  EURMXN: "EUR/MXN",
  GBPMXN: "GBP/MXN",
  AUDMXN: "AUD/MXN",
  CADMXN: "CAD/MXN",
  CHFMXN: "CHF/MXN",
};

export type PricePoint = {
  pair: string; // e.g. USDJPY
  time: string; // ISO
  close: number;
  source: "dukascopy" | "custom";
};

function toDukascopyInstrument(pair: string) {
  const key = pair.replace("/", "").toUpperCase();
  return DUKASCOPY_PAIR_MAP[key] ?? `${key.slice(0, 3)}/${key.slice(3, 6)}`;
}

/**
 * 終値(close)を取得する。
 * - 推奨: PRICE_DATA_URL（自前/契約済みプロバイダ）を使用
 * - オプトイン: PRICE_PROVIDER=dukascopy_public を明示した場合のみDukascopy公開endpointを試す
 *   （利用前にDukascopyの利用条件・許諾を確認すること）
 */
export async function fetchDukascopyDailyClose(pair: string, asOf: Date): Promise<PricePoint | null> {
  const instrument = toDukascopyInstrument(pair);
  const end = asOf.getTime();
  const start = end - 14 * 24 * 60 * 60 * 1000;

  // 1) 推奨: 自前/契約済みデータソース
  const base = process.env.PRICE_DATA_URL || process.env.DUKASCOPY_DATA_URL;
  const apiKey = process.env.PRICE_DATA_API_KEY || process.env.DUKASCOPY_API_KEY;
  if (base) {
    const url = `${base}?pair=${encodeURIComponent(pair)}&asOf=${encodeURIComponent(asOf.toISOString())}`;
    const res = await fetch(url, {
      headers: apiKey ? { Authorization: `Bearer ${apiKey}` } : undefined,
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { close?: number; time?: string };
    if (typeof json.close !== "number") return null;
    return {
      pair: pair.replace("/", "").toUpperCase(),
      time: json.time ?? asOf.toISOString(),
      close: json.close,
      source: "custom",
    };
  }

  // 2) 明示オプトイン時のみ（規約確認・許諾前提）
  if (process.env.PRICE_PROVIDER !== "dukascopy_public") {
    return null;
  }

  const url =
    `https://freeserv.dukascopy.com/2.0/index.php?path=chart/json3` +
    `&instrument=${encodeURIComponent(instrument)}` +
    `&offer_side=B&period=D1&time_direction=0&points=10&end=${end}&start=${start}`;

  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "fx-vantage/0.1 (settlement-job; explicit-opt-in)",
        Accept: "application/json,text/plain,*/*",
      },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const text = await res.text();
    const data = JSON.parse(text) as unknown;
    if (!Array.isArray(data) || data.length === 0) return null;
    const last = data[data.length - 1] as unknown;
    if (!Array.isArray(last) || last.length < 3) return null;
    const ts = Number(last[0]);
    const close = Number(last[2]); // [ts, open, close, low, high, ...]
    if (!Number.isFinite(ts) || !Number.isFinite(close)) return null;
    return {
      pair: pair.replace("/", "").toUpperCase(),
      time: new Date(ts).toISOString(),
      close,
      source: "dukascopy",
    };
  } catch {
    return null;
  }
}

export function calcRatePct(basePrice: number, targetPrice: number) {
  return ((targetPrice / basePrice) - 1) * 100;
}
