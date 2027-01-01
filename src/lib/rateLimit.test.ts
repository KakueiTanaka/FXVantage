import test from "node:test";
import assert from "node:assert/strict";
import { checkRateLimit } from "./rateLimit.ts";

test("checkRateLimit allows up to limit then blocks", () => {
  const key = "t1:" + Math.random();
  const a = checkRateLimit(key, 2, 60_000);
  const b = checkRateLimit(key, 2, 60_000);
  const c = checkRateLimit(key, 2, 60_000);
  assert.equal(a.ok, true);
  assert.equal(b.ok, true);
  assert.equal(c.ok, false);
});

test("checkRateLimit resets after window", async () => {
  const key = "t2:" + Math.random();
  assert.equal(checkRateLimit(key, 1, 20).ok, true);
  assert.equal(checkRateLimit(key, 1, 20).ok, false);
  await new Promise((r) => setTimeout(r, 30));
  assert.equal(checkRateLimit(key, 1, 20).ok, true);
});
