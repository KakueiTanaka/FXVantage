/**
 * FX price fetcher (server-side only).
 *
 * 既定: Frankfurter (ECB参照レート) を使用。
 * - 公開・商用利用可（Frankfurter側）。ただし元データ提供元(ECB等)の条件に従う。
 * - 参照レートであり、取引所の売買終値ではない。
 * - ECBレートはEUR基準のため、クロスレートは算出値（算出である旨を明示）。
 *
 * 上書き: PRICE_DATA_URL が設定されている場合はそちらを優先（自前/契約済みプロバイダ）。
 */

const SUPPORTED = ["USD", "JPY", "CHF", "EUR", "GBP", "CAD", "MXN", "AUD"] as const;
type Cur = (typeof SUPPORTED)[number];

export type PricePoint = {
  pair: string; // e.g. USDJPY
  time: string; // ISO date/time
  close: number;
  source: "frankfurter-ecb" | "custom";
};

function normalizePair(pair: string) {
  return pair.replace("/", "").toUpperCase();
}

function toIsoDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

async function fetchFrankfurterEurRates(asOf: Date): Promise<{ date: string; rates: Record<string, number> } | null> {
  const date = toIsoDate(asOf);
  const symbols = SUPPORTED.filter((c) => c !== "EUR").join(",");
  const url = `https://api.frankfurter.dev/v1/${date}?base=EUR&symbols=${encodeURIComponent(symbols)}`;
  try {
    const res = await fetch(url, { cache: "no-store", headers: { Accept: "application/json" } });
    if (!res.ok) return null;
    const json = (await res.json()) as { date?: string; rates?: Record<string, number> };
    if (!json?.rates || !json.date) return null;
    return { date: json.date, rates: json.rates };
  } catch {
    return null;
  }
}

export function computeCross(pair: string, eurRates: Record<string, number>): number | null {
  const p = normalizePair(pair);
  const base = p.slice(0, 3) as Cur;
  const quote = p.slice(3, 6) as Cur;
  if (!SUPPORTED.includes(base) || !SUPPORTED.includes(quote)) return null;
  const eurToBase = base === "EUR" ? 1 : eurRates[base];
  const eurToQuote = quote === "EUR" ? 1 : eurRates[quote];
  if (!Number.isFinite(eurToBase) || !Number.isFinite(eurToQuote) || eurToBase === 0) return null;
  // 1 base = (EUR/quote) / (EUR/base) quote
  return eurToQuote / eurToBase;
}

export async function fetchDailyClose(pair: string, asOf: Date): Promise<PricePoint | null> {
  const normalized = normalizePair(pair);

  // 1) 任意のカスタム/契約済みデータソース（あれば優先）
  const baseUrl = process.env.PRICE_DATA_URL;
  const apiKey = process.env.PRICE_DATA_API_KEY;
  if (baseUrl) {
    const url = `${baseUrl}?pair=${encodeURIComponent(normalized)}&asOf=${encodeURIComponent(asOf.toISOString())}`;
    const res = await fetch(url, {
      headers: apiKey ? { Authorization: `Bearer ${apiKey}` } : undefined,
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { close?: number; time?: string };
    if (typeof json.close !== "number") return null;
    return { pair: normalized, time: json.time ?? asOf.toISOString(), close: json.close, source: "custom" };
  }

  // 2) 既定: Frankfurter (ECB参照レート)
  const fx = await fetchFrankfurterEurRates(asOf);
  if (!fx) return null;
  const close = computeCross(normalized, fx.rates);
  if (close == null || !Number.isFinite(close)) return null;
  return {
    pair: normalized,
    time: `${fx.date}T00:00:00Z`,
    close,
    source: "frankfurter-ecb",
  };
}

// backward-compatible alias
export const fetchDukascopyDailyClose = fetchDailyClose;

export function calcRatePct(basePrice: number, targetPrice: number) {
  return ((targetPrice / basePrice) - 1) * 100;
}
