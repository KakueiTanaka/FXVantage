import test from "node:test";
import assert from "node:assert/strict";
import { calcRatePct } from "./dukascopy.ts";

test("calcRatePct computes percentage change", () => {
  assert.ok(Math.abs(calcRatePct(100, 110) - 10) < 1e-9);
  assert.ok(Math.abs(calcRatePct(150, 147) - (-2)) < 1e-9);
  assert.equal(calcRatePct(100, 100), 0);
});
