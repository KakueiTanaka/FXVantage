/**
 * Dukascopy price fetcher (server-side only).
 *
 * 目的: ラウンド確定用の「終値（close）」を取得する。
 *
 * 注意:
 * - APIキーはコードに書かない。必要になった場合は環境変数から読む。
 * - Dukascopyの公開データ取得はレート制限/ブロックされる場合があるため、
 *   本番では取得失敗時の再試行・手動確定フローを用意する。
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
  source: "dukascopy";
};

function toDukascopyInstrument(pair: string) {
  const key = pair.replace("/", "").toUpperCase();
  return DUKASCOPY_PAIR_MAP[key] ?? `${key.slice(0, 3)}/${key.slice(3, 6)}`;
}

/**
 * Dukascopyの公開chartエンドポイントから日足closeを取得（APIキー不要）。
 * 取得できない場合はnullを返す（呼び出し側で再試行/フォールバック）。
 */
export async function fetchDukascopyDailyClose(pair: string, asOf: Date): Promise<PricePoint | null> {
  const instrument = toDukascopyInstrument(pair);
  const end = asOf.getTime();
  const start = end - 14 * 24 * 60 * 60 * 1000;

  // 任意: 自前プロキシ/別データソースに切り替え可能（キーはenvで管理）
  const base = process.env.DUKASCOPY_DATA_URL;
  const apiKey = process.env.DUKASCOPY_API_KEY; // 通常は不要。必要な場合のみ設定。

  // 1) カスタム（自前）エンドポイントが設定されている場合
  if (base) {
    const url = `${base}?pair=${encodeURIComponent(pair)}&asOf=${encodeURIComponent(asOf.toISOString())}`;
    const res = await fetch(url, {
      headers: apiKey ? { Authorization: `Bearer ${apiKey}` } : undefined,
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { close?: number; time?: string };
    if (typeof json.close !== "number") return null;
    return { pair: pair.replace("/", "").toUpperCase(), time: json.time ?? asOf.toISOString(), close: json.close, source: "dukascopy" };
  }

  // 2) Dukascopy公開エンドポイント（ベストエフォート・APIキー不要）
  //    低頻度（1日数回）での利用を想定。失敗時はnull。
  const url =
    `https://freeserv.dukascopy.com/2.0/index.php?path=chart/json3` +
    `&instrument=${encodeURIComponent(instrument)}` +
    `&offer_side=B&period=D1&time_direction=0&points=10&end=${end}&start=${start}`;

  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "fx-arena/0.1 (price-settlement-job)",
        Accept: "application/json,text/plain,*/*",
      },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const text = await res.text();
    // 期待形式: [[timestamp, open, close, low, high, volume], ...] など
    const data = JSON.parse(text) as unknown;
    if (!Array.isArray(data) || data.length === 0) return null;

    // 最後の確定っぽいローを採用
    const last = data[data.length - 1] as unknown;
    if (!Array.isArray(last) || last.length < 3) return null;
    const ts = Number(last[0]);
    const close = Number(last[2]); // [ts, open, close, low, high, ...] 想定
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
