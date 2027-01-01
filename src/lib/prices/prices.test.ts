import test from "node:test";
import assert from "node:assert/strict";
import { calcRatePct, computeCross, fetchDailyClose } from "./dukascopy.ts";

test("calcRatePct computes percentage change", () => {
  assert.ok(Math.abs(calcRatePct(100, 110) - 10) < 1e-9);
  assert.ok(Math.abs(calcRatePct(150, 147) - (-2)) < 1e-9);
  assert.equal(calcRatePct(100, 100), 0);
});

test("computeCross computes EUR-base cross rates", () => {
  const eurRates = { USD: 1.1, JPY: 165, GBP: 0.85, AUD: 1.65, CHF: 0.95, CAD: 1.5, MXN: 20 };
  // USDJPY = (EUR/JPY) / (EUR/USD) = 165 / 1.1 = 150
  assert.ok(Math.abs((computeCross("USDJPY", eurRates) ?? 0) - 150) < 1e-9);
  // EURUSD = (EUR/USD) / (EUR/EUR) = 1.1
  assert.ok(Math.abs((computeCross("EURUSD", eurRates) ?? 0) - 1.1) < 1e-9);
  // EURJPY = 165
  assert.ok(Math.abs((computeCross("EURJPY", eurRates) ?? 0) - 165) < 1e-9);
  // JPYEUR would be inverse; but pairSymbol normalizes order in app. computeCross handles given pair.
  assert.ok(Math.abs((computeCross("JPYUSD", eurRates) ?? 0) - (1.1 / 165)) < 1e-12);
});

test("computeCross returns null for unsupported/invalid input", () => {
  assert.equal(computeCross("USDBTC", { USD: 1.1 }), null);
  assert.equal(computeCross("USDJPY", { USD: 0, JPY: 150 }), null);
});

test("fetchDailyClose returns null when Frankfurter fetch fails", async () => {
  const prevUrl = process.env.PRICE_DATA_URL;
  const originalFetch = globalThis.fetch;
  delete process.env.PRICE_DATA_URL;
  globalThis.fetch = (async () => new Response("err", { status: 500 })) as any;
  try {
    const res = await fetchDailyClose("USDJPY", new Date("2026-01-02T00:00:00Z"));
    assert.equal(res, null);
  } finally {
    globalThis.fetch = originalFetch;
    if (prevUrl === undefined) delete process.env.PRICE_DATA_URL; else process.env.PRICE_DATA_URL = prevUrl;
  }
});

test("fetchDailyClose uses PRICE_DATA_URL when configured", async () => {
  const prevUrl = process.env.PRICE_DATA_URL;
  const prevKey = process.env.PRICE_DATA_API_KEY;
  const originalFetch = globalThis.fetch;
  process.env.PRICE_DATA_URL = "https://example.test/prices";
  process.env.PRICE_DATA_API_KEY = "secret";
  globalThis.fetch = (async (input: any, init?: any) => {
    const url = String(input);
    assert.ok(url.includes("pair=USDJPY"));
    assert.equal(init?.headers?.Authorization, "Bearer secret");
    return new Response(JSON.stringify({ close: 150.12, time: "2026-01-02T00:00:00Z" }), { status: 200 });
  }) as any;
  try {
    const res = await fetchDailyClose("USDJPY", new Date("2026-01-02T00:00:00Z"));
    assert.deepEqual(res, { pair: "USDJPY", time: "2026-01-02T00:00:00Z", close: 150.12, source: "custom" });
  } finally {
    globalThis.fetch = originalFetch;
    if (prevUrl === undefined) delete process.env.PRICE_DATA_URL; else process.env.PRICE_DATA_URL = prevUrl;
    if (prevKey === undefined) delete process.env.PRICE_DATA_API_KEY; else process.env.PRICE_DATA_API_KEY = prevKey;
  }
});

test("fetchDailyClose fetches Frankfurter and computes cross rate by default path", async () => {
  const prevUrl = process.env.PRICE_DATA_URL;
  const prevProvider = process.env.PRICE_PROVIDER;
  const originalFetch = globalThis.fetch;
  delete process.env.PRICE_DATA_URL;
  delete process.env.PRICE_PROVIDER; // default is frankfurter
  globalThis.fetch = (async (input: any) => {
    const url = String(input);
    assert.ok(url.includes("api.frankfurter.dev/v1/2026-01-02"));
    return new Response(JSON.stringify({ amount: 1, base: "EUR", date: "2026-01-02", rates: { USD: 1.1, JPY: 165, AUD: 1.6, GBP: 0.85, CHF: 0.95, CAD: 1.5, MXN: 20 } }), { status: 200 });
  }) as any;
  try {
    const res = await fetchDailyClose("USDJPY", new Date("2026-01-02T00:00:00Z"));
    assert.equal(res?.pair, "USDJPY");
    assert.equal(res?.source, "frankfurter-ecb");
    assert.equal(res?.time, "2026-01-02T00:00:00Z");
    assert.ok(Math.abs((res?.close ?? 0) - 150) < 1e-9);
  } finally {
    globalThis.fetch = originalFetch;
    if (prevUrl === undefined) delete process.env.PRICE_DATA_URL; else process.env.PRICE_DATA_URL = prevUrl;
    if (prevProvider === undefined) delete process.env.PRICE_PROVIDER; else process.env.PRICE_PROVIDER = prevProvider;
  }
});
