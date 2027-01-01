import test from "node:test";
import assert from "node:assert/strict";
import { parsePredictionRate } from "./validation.ts";

test("parsePredictionRate accepts valid values and rounds to 2 decimals", () => {
  const r = parsePredictionRate("1.234");
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.value, 1.23);
  const p = parsePredictionRate(" +1.5% ");
  assert.equal(p.ok, true);
  if (p.ok) assert.equal(p.value, 1.5);
});

test("parsePredictionRate accepts boundaries", () => {
  assert.deepEqual(parsePredictionRate("-20"), { ok: true, value: -20 });
  assert.deepEqual(parsePredictionRate("20"), { ok: true, value: 20 });
  assert.deepEqual(parsePredictionRate("0"), { ok: true, value: 0 });
});

test("parsePredictionRate rejects invalid values", () => {
  assert.equal(parsePredictionRate("").ok, false);
  assert.equal(parsePredictionRate("abc").ok, false);
  assert.equal(parsePredictionRate("20.01").ok, false);
  assert.equal(parsePredictionRate("-20.01").ok, false);
});
