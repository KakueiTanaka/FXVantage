import type { Prediction, Round, RoundSummary, User } from "./types";
import { calcSummary } from "./logic";

type DB = {
  users: User[];
  rounds: Round[];
  predictions: Prediction[];
};

export const CURRENCIES = ["USD", "JPY", "CHF", "EUR", "GBP", "CAD", "MXN", "AUD"] as const;
const ORDER = ["EUR", "GBP", "AUD", "USD", "CAD", "CHF", "JPY", "MXN"];

export function pairSymbol(a: string, b: string) {
  const ia = ORDER.indexOf(a);
  const ib = ORDER.indexOf(b);
  const base = ia <= ib ? a : b;
  const quote = ia <= ib ? b : a;
  return `${base}${quote}`;
}

export function pairLabel(symbol: string) {
  return `${symbol.slice(0, 3)} / ${symbol.slice(3, 6)}`;
}

export function listSupportedPairs() {
  const pairs: { symbol: string; label: string; base: string; quote: string }[] = [];
  for (let i = 0; i < CURRENCIES.length; i++) {
    for (let j = i + 1; j < CURRENCIES.length; j++) {
      const symbol = pairSymbol(CURRENCIES[i], CURRENCIES[j]);
      pairs.push({ symbol, label: pairLabel(symbol), base: symbol.slice(0, 3), quote: symbol.slice(3, 6) });
    }
  }
  // sort by common relevance
  const priority = ["USDJPY", "EURUSD", "GBPUSD", "AUDUSD", "EURJPY", "GBPJPY", "USDCHF", "USDCAD", "USDMXN", "AUDJPY", "CHFJPY", "CADJPY", "EURGBP", "EURAUD", "EURCHF", "EURCAD", "GBPAUD", "GBPCHF", "GBPCAD", "AUDCAD", "AUDCHF", "CADCHF", "EURMXN", "GBPMXN", "AUDMXN", "CADMXN", "CHFMXN", "JPYMXN"];
  pairs.sort((a, b) => {
    const ia = priority.indexOf(a.symbol);
    const ib = priority.indexOf(b.symbol);
    return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
  });
  return pairs;
}

function fridayOfWeek(date: Date) {
  const d = new Date(date);
  const day = d.getDay(); // 0 Sun, 1 Mon ... 5 Fri, 6 Sat
  const mondayBased = day === 0 ? 7 : day; // Mon=1..Sun=7
  const diff = 5 - mondayBased; // to Friday
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function toDateIso(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function seed(): DB {
  const now = new Date();
  const deadlineIso = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 0).toISOString();
  const base = fridayOfWeek(now);
  const target = addDays(base, 14);
  const baseDate = toDateIso(base);
  const targetDate = toDateIso(target);
  const users: User[] = [];

  const pairs = listSupportedPairs();
  const rounds: Round[] = pairs.map((p) => ({
    id: `r-2026w-${p.symbol.toLowerCase()}`,
    pair: p.symbol,
    pairLabel: p.label,
    baseLabel: "今週の最終営業日終値",
    targetLabel: "2週間後の最終営業日終値",
    baseDate,
    targetDate,
    deadline: deadlineIso,
    status: "open" as const,
    basePrice: null,
    targetPrice: null,
    actualRatePct: null,
  }));

  const predictions: Prediction[] = [];
  return { users, rounds, predictions };
}

const DB_VERSION = 3;

function getDB(): DB {
  const g = globalThis as unknown as { __fxArenaDB?: DB; __fxArenaDBVersion?: number };
  if (!g.__fxArenaDB || g.__fxArenaDBVersion !== DB_VERSION) {
    g.__fxArenaDB = seed();
    g.__fxArenaDBVersion = DB_VERSION;
  }
  // migration for dev hot reload: ensure all pairs exist
  const db = g.__fxArenaDB;
  const pairs = listSupportedPairs();
  const now = new Date();
  const base = fridayOfWeek(now);
  const target = addDays(base, 14);
  for (const p of pairs) {
    const id = `r-2026w-${p.symbol.toLowerCase()}`;
    if (!db.rounds.find((r) => r.id === id)) {
      db.rounds.push({
        id, pair: p.symbol, pairLabel: p.label, baseLabel: "今週の最終営業日終値", targetLabel: "2週間後の最終営業日終値",
        baseDate: toDateIso(base), targetDate: toDateIso(target),
        deadline: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 0).toISOString(),
        status: "open", basePrice: null, targetPrice: null, actualRatePct: null,
      });
    }
  }
  return db;
}

export function listRounds(): Round[] {
  return [...getDB().rounds].sort((a, b) => (a.deadline < b.deadline ? 1 : -1));
}

export function getRound(id: string): Round | undefined {
  return getDB().rounds.find((r) => r.id === id);
}

export function getOpenRound(): Round | undefined {
  return getDB().rounds.find((r) => r.id === "r-2026w-usdjpy") ?? listRounds().find((r) => r.status === "open");
}

export function getRoundByPair(symbol: string): Round | undefined {
  const s = symbol.toUpperCase();
  return getDB().rounds.find((r) => r.pair.toUpperCase() === s && r.status === "open") ?? getDB().rounds.find((r) => r.pair.toUpperCase() === s);
}

export function listRoundsByPair(symbol: string): Round[] {
  const s = symbol.toUpperCase();
  return getDB().rounds.filter((r) => r.pair.toUpperCase() === s).sort((a, b) => (a.deadline < b.deadline ? -1 : 1));
}

export function listUsers(): User[] {
  return [...getDB().users].sort((a, b) => b.rating - a.rating);
}

export function getUser(id: string): User | undefined {
  return getDB().users.find((u) => u.id === id);
}

export function getUserByName(name: string): User | undefined {
  const n = name.trim().toLowerCase();
  return getDB().users.find((u) => u.name.toLowerCase() === n);
}

function isDeveloperName(name: string) {
  const raw = process.env.DEVELOPER_NAMES || process.env.NEXT_PUBLIC_DEVELOPER_NAMES || "";
  const names = raw.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  return names.includes(name.trim().toLowerCase());
}

export function createDemoUser(name: string): User {
  const db = getDB();
  const existing = getUserByName(name);
  if (existing) {
    existing.isDeveloper = isDeveloperName(existing.name);
    return existing;
  }
  const user: User = {
    id: "u_" + Math.random().toString(36).slice(2, 10),
    name: name.trim(),
    rating: 1500,
    participationCount: 0,
    avgAbsError: null,
    directionHitRate: null,
    streak: 0,
    isDeveloper: isDeveloperName(name),
  };
  db.users.push(user);
  return user;
}

export function listPredictions(roundId: string): Prediction[] {
  return getDB()
    .predictions.filter((p) => p.roundId === roundId)
    .sort((a, b) => (a.submittedAt < b.submittedAt ? 1 : -1));
}

export function listPredictionsByUser(userId: string): Prediction[] {
  return getDB()
    .predictions.filter((p) => p.userId === userId)
    .sort((a, b) => (a.submittedAt < b.submittedAt ? 1 : -1));
}

export function getPrediction(roundId: string, userId: string): Prediction | undefined {
  return getDB().predictions.find((p) => p.roundId === roundId && p.userId === userId);
}

export function upsertPrediction(roundId: string, userId: string, predictedRatePct: number): { prediction: Prediction; created: boolean } {
  const db = getDB();
  const existing = getPrediction(roundId, userId);
  const now = new Date().toISOString();
  if (existing) {
    // Once submitted, do not allow editing (prevents changing after seeing others' votes).
    return { prediction: existing, created: false };
  }
  const pred: Prediction = {
    id: "p_" + Math.random().toString(36).slice(2, 10),
    roundId,
    userId,
    predictedRatePct,
    submittedAt: now,
    updatedAt: now,
  };
  db.predictions.push(pred);
  const user = getUser(userId);
  if (user) {
    user.participationCount += 1;
  }
  return { prediction: pred, created: true };
}

export function getUsersById(): Map<string, User> {
  return new Map(getDB().users.map((u) => [u.id, u]));
}

export function getRoundSummary(roundId: string): RoundSummary {
  const predictions = listPredictions(roundId);
  return calcSummary(predictions, getUsersById());
}
