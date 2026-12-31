import type { Prediction, RoundSummary, User } from "./types";

export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export function round1(n: number) {
  return Math.round(n * 10) / 10;
}

export function round2(n: number) {
  return Math.round(n * 100) / 100;
}

export function formatPct(n: number | null | undefined, digits = 2) {
  if (n === null || n === undefined || Number.isNaN(n)) return "-";
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toFixed(digits)}%`;
}

export function formatDateJa(isoDate: string) {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

export function formatMonthDay(isoDate: string) {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

export function median(values: number[]) {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

export function calcSummary(
  predictions: Prediction[],
  usersById: Map<string, User>,
): RoundSummary {
  const values = predictions.map((p) => p.predictedRatePct);
  const count = values.length;
  if (count === 0) {
    return {
      count: 0,
      simpleAvg: null,
      weightedAvg: null,
      median: null,
      top20Avg: null,
      bullPct: 0,
      bearPct: 0,
      flatPct: 0,
      min: null,
      max: null,
    };
  }

  const simpleAvg = values.reduce((a, b) => a + b, 0) / count;

  // Weighted by rating, with participation dampening for new users.
  let weightedSum = 0;
  let weightTotal = 0;
  for (const p of predictions) {
    const u = usersById.get(p.userId);
    const rating = u?.rating ?? 1500;
    const participationFactor = Math.min((u?.participationCount ?? 0) / 5, 1);
    const weight = Math.max(0.3, (rating / 1500) * (0.5 + 0.5 * participationFactor));
    weightedSum += p.predictedRatePct * weight;
    weightTotal += weight;
  }
  const weightedAvg = weightTotal > 0 ? weightedSum / weightTotal : simpleAvg;

  // Top 20% active by rating
  const enriched = predictions
    .map((p) => ({ p, rating: usersById.get(p.userId)?.rating ?? 1500 }))
    .sort((a, b) => b.rating - a.rating);
  const topCount = Math.max(1, Math.ceil(enriched.length * 0.2));
  const topSlice = enriched.slice(0, topCount);
  const top20Avg = topSlice.reduce((s, x) => s + x.p.predictedRatePct, 0) / topSlice.length;

  const bull = values.filter((v) => v > 0.05).length;
  const bear = values.filter((v) => v < -0.05).length;
  const flat = count - bull - bear;

  return {
    count,
    simpleAvg,
    weightedAvg,
    median: median(values),
    top20Avg,
    bullPct: (bull / count) * 100,
    bearPct: (bear / count) * 100,
    flatPct: (flat / count) * 100,
    min: Math.min(...values),
    max: Math.max(...values),
  };
}

export function scorePrediction(predicted: number, actual: number) {
  const errorPct = Math.abs(predicted - actual);
  const score = clamp(100 - 20 * errorPct, 0, 100);
  const directionHit = predicted === 0 || actual === 0 ? Math.abs(predicted - actual) < 0.2 : Math.sign(predicted) === Math.sign(actual);
  return { errorPct, score, directionHit };
}
