import test from "node:test";
import assert from "node:assert/strict";
import { CURRENCIES, listSupportedPairs, pairLabel, pairSymbol } from "./pairs.ts";

test("CURRENCIES has 8 currencies", () => {
  assert.equal(CURRENCIES.length, 8);
});

test("pairSymbol normalizes order", () => {
  assert.equal(pairSymbol("USD", "JPY"), "USDJPY");
  assert.equal(pairSymbol("JPY", "USD"), "USDJPY");
  assert.equal(pairSymbol("EUR", "USD"), "EURUSD");
});

test("listSupportedPairs returns 28 unique pairs", () => {
  const pairs = listSupportedPairs();
  assert.equal(pairs.length, 28);
  const symbols = pairs.map((p) => p.symbol);
  assert.equal(new Set(symbols).size, 28);
  assert.ok(symbols.includes("USDJPY"));
  assert.ok(symbols.includes("EURUSD"));
  assert.ok(symbols.includes("AUDMXN"));
});

test("pairLabel formats symbol", () => {
  assert.equal(pairLabel("USDJPY"), "USD / JPY");
});
