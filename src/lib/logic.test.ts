import test from "node:test";
import assert from "node:assert/strict";
import { calcSummary, formatDateJa, formatMonthDay, formatPct } from "./logic.ts";
import type { Prediction, User } from "./types.ts";

function mkUser(id: string, rating: number): User {
  return { id, name: id, rating, participationCount: 10, avgAbsError: null, directionHitRate: null, streak: 0 };
}

function mkPred(id: string, userId: string, pct: number): Prediction {
  return { id, roundId: "r1", userId, predictedRatePct: pct, submittedAt: "2026-01-01T00:00:00Z", updatedAt: "2026-01-01T00:00:00Z" };
}

test("formatPct formats signed percentages", () => {
  assert.equal(formatPct(1.234), "+1.23%");
  assert.equal(formatPct(-0.5), "-0.50%");
  assert.equal(formatPct(0), "0.00%");
  assert.equal(formatPct(null), "-");
});

test("formatDateJa / formatMonthDay format dates", () => {
  assert.equal(formatDateJa("2026-04-03"), "2026年4月3日");
  assert.equal(formatMonthDay("2026-04-03"), "4月3日");
});

test("calcSummary returns zeros for empty predictions", () => {
  const s = calcSummary([], new Map());
  assert.deepEqual(s, { count: 0, simpleAvg: null, weightedAvg: null, median: null, top20Avg: null, bullPct: 0, bearPct: 0, flatPct: 0, min: null, max: null });
});

test("calcSummary computes averages and distribution", () => {
  const users = new Map([
    ["u1", mkUser("u1", 2000)],
    ["u2", mkUser("u2", 1000)],
    ["u3", mkUser("u3", 1000)],
    ["u4", mkUser("u4", 1000)],
  ]);
  const preds = [
    mkPred("p1", "u1", 2.0),  // bull, high rating
    mkPred("p2", "u2", 1.0),  // bull
    mkPred("p3", "u3", 0.0),  // flat
    mkPred("p4", "u4", -1.0), // bear
  ];
  const s = calcSummary(preds, users);
  assert.equal(s.count, 4);
  assert.equal(s.simpleAvg, 0.5);
  // weighted: (2*2000 + 1*1000 + 0*1000 + -1*1000) / 5000 = 4/5 = 0.8
  assert.equal(s.weightedAvg, 0.8);
  // median of [-1,0,1,2] = (0+1)/2 = 0.5
  assert.equal(s.median, 0.5);
  assert.equal(s.bullPct, 50);
  assert.equal(s.bearPct, 25);
  assert.equal(s.flatPct, 25);
});

test("calcSummary top20Avg uses top-rated users", () => {
  const users = new Map([
    ["u1", mkUser("u1", 3000)],
    ["u2", mkUser("u2", 2000)],
    ["u3", mkUser("u3", 1000)],
    ["u4", mkUser("u4", 500)],
    ["u5", mkUser("u5", 100)],
  ]);
  // top 20% of 5 = ceil(1)=1 => only u1
  const preds = [
    mkPred("p1", "u1", 2.0),
    mkPred("p2", "u2", 0.0),
    mkPred("p3", "u3", 0.0),
    mkPred("p4", "u4", 0.0),
    mkPred("p5", "u5", 0.0),
  ];
  const s = calcSummary(preds, users);
  assert.equal(s.top20Avg, 2);
});
