import type { Prediction, Round, RoundSummary, User } from "./types";
import { calcSummary } from "./logic";
import { getSupabaseAdmin, hasSupabaseAdmin } from "./supabase/server";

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
  const priority = ["USDJPY", "EURUSD", "GBPUSD", "AUDUSD", "EURJPY", "GBPJPY", "USDCHF", "USDCAD", "USDMXN", "AUDJPY", "CHFJPY", "CADJPY", "EURGBP", "EURAUD", "EURCHF", "EURCAD", "GBPAUD", "GBPCHF", "GBPCAD", "AUDCAD", "AUDCHF", "CADCHF", "EURMXN", "GBPMXN", "AUDMXN", "CADMXN", "CHFMXN"];
  pairs.sort((a, b) => {
    const ia = priority.indexOf(a.symbol);
    const ib = priority.indexOf(b.symbol);
    return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
  });
  return pairs;
}

function fridayOfWeek(date: Date) {
  const d = new Date(date);
  const day = d.getDay();
  const mondayBased = day === 0 ? 7 : day;
  const diff = 5 - mondayBased;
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

function buildWeeklyRounds(): Round[] {
  const now = new Date();
  const deadlineIso = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 0).toISOString();
  const base = fridayOfWeek(now);
  const target = addDays(base, 14);
  const baseDate = toDateIso(base);
  const targetDate = toDateIso(target);
  return listSupportedPairs().map((p) => ({
    id: `r-2026w-${p.symbol.toLowerCase()}`,
    pair: p.symbol,
    pairLabel: p.label,
    baseLabel: "莉企ｱ縺ｮ譛邨ょ霧讌ｭ譌･邨ょ､",
    targetLabel: "2騾ｱ髢灘ｾ後・譛邨ょ霧讌ｭ譌･邨ょ､",
    baseDate,
    targetDate,
    deadline: deadlineIso,
    status: "open" as const,
    basePrice: null,
    targetPrice: null,
    actualRatePct: null,
  }));
}

function seed(): DB {
  return { users: [], rounds: buildWeeklyRounds(), predictions: [] };
}

const DB_VERSION = 3;
function getDB(): DB {
  const g = globalThis as unknown as { __fxArenaDB?: DB; __fxArenaDBVersion?: number };
  if (!g.__fxArenaDB || g.__fxArenaDBVersion !== DB_VERSION) {
    g.__fxArenaDB = seed();
    g.__fxArenaDBVersion = DB_VERSION;
  }
  return g.__fxArenaDB;
}

function isDeveloperName(name: string) {
  const raw = process.env.DEVELOPER_NAMES || process.env.NEXT_PUBLIC_DEVELOPER_NAMES || "";
  const names = raw.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  return names.includes(name.trim().toLowerCase());
}

function rowToUser(r: any): User {
  return {
    id: String(r.id),
    name: r.display_name ?? r.name ?? "unknown",
    rating: Number(r.rating ?? 1500),
    participationCount: Number(r.participation_count ?? 0),
    avgAbsError: r.avg_abs_error == null ? null : Number(r.avg_abs_error),
    directionHitRate: r.direction_hit_rate == null ? null : Number(r.direction_hit_rate),
    streak: Number(r.streak ?? 0),
    isDeveloper: !!r.is_developer || isDeveloperName(r.display_name ?? r.name ?? ""),
  };
}

function rowToPrediction(r: any): Prediction {
  return {
    id: String(r.id),
    roundId: String(r.round_key ?? r.round_id ?? ""),
    userId: String(r.user_id),
    predictedRatePct: Number(r.predicted_rate_pct),
    submittedAt: r.submitted_at,
    updatedAt: r.updated_at ?? r.submitted_at,
  };
}

type RoundResultRow = {
  round_key: string;
  base_close: number | null;
  target_close: number | null;
  actual_rate_pct: number | null;
};

async function getRoundResultsMap(): Promise<Map<string, RoundResultRow>> {
  if (hasSupabaseAdmin()) {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase.from("round_results").select("round_key, base_close, target_close, actual_rate_pct");
    if (data) return new Map(data.map((r: any) => [String(r.round_key), r as RoundResultRow]));
  }
  const g = globalThis as unknown as { __fxRoundResults?: Map<string, RoundResultRow> };
  if (!g.__fxRoundResults) g.__fxRoundResults = new Map();
  return g.__fxRoundResults;
}

function mergeRoundResult(round: Round, result?: RoundResultRow): Round {
  if (!result) return round;
  const actual = result.actual_rate_pct == null ? null : Number(result.actual_rate_pct);
  return {
    ...round,
    basePrice: result.base_close == null ? round.basePrice : Number(result.base_close),
    targetPrice: result.target_close == null ? round.targetPrice : Number(result.target_close),
    actualRatePct: actual,
    status: actual == null ? round.status : "settled",
  };
}

async function ensureRoundsInDb() {
  if (!hasSupabaseAdmin()) return;
  const supabase = getSupabaseAdmin();
  // Ensure instrument exists
  const { data: inst } = await supabase.from("instruments").select("id").eq("symbol", "USDJPY").maybeSingle();
  let instrumentId = inst?.id;
  if (!instrumentId) {
    const { data: inserted } = await supabase.from("instruments").insert({ symbol: "USDJPY", name: "USD / JPY" }).select("id").single();
    instrumentId = inserted?.id;
  }
  // We'll store rounds in-memory for week/pair selection and sync on demand.
  // For MVP persistence we use a simple "app_rounds" table fallback? No - schema exists.
  // Instead, create rounds rows if missing for current week.
  const rounds = buildWeeklyRounds();
  for (const r of rounds) {
    // upsert by unique natural key (instrument + base_date + target_date) not present; use id as text in a separate approach is hard.
    // For simplicity, use local rounds as source of truth for open rounds and persist predictions by round_key.
  }
  return rounds;
}

// ---------- ROUNDS (local definition, week-based) ----------
export async function listRounds(): Promise<Round[]> {
  const results = await getRoundResultsMap();
  return [...getDB().rounds]
    .map((r) => mergeRoundResult(r, results.get(r.id)))
    .sort((a, b) => (a.deadline < b.deadline ? 1 : -1));
}
export async function getRound(id: string): Promise<Round | undefined> {
  const results = await getRoundResultsMap();
  const r = getDB().rounds.find((x) => x.id === id);
  return r ? mergeRoundResult(r, results.get(r.id)) : undefined;
}
export async function getOpenRound(): Promise<Round | undefined> {
  const rounds = await listRounds();
  return rounds.find((r) => r.id === "r-2026w-usdjpy") ?? rounds.find((r) => r.status === "open");
}
export async function getRoundByPair(symbol: string): Promise<Round | undefined> {
  const s = symbol.toUpperCase();
  const rounds = await listRounds();
  return rounds.find((r) => r.pair.toUpperCase() === s && r.status === "open") ?? rounds.find((r) => r.pair.toUpperCase() === s);
}
export async function listRoundsByPair(symbol: string): Promise<Round[]> {
  const s = symbol.toUpperCase();
  const rounds = await listRounds();
  return rounds.filter((r) => r.pair.toUpperCase() === s).sort((a, b) => (a.deadline < b.deadline ? -1 : 1));
}

// ---------- USERS ----------
export async function listUsers(): Promise<User[]> {
  if (hasSupabaseAdmin()) {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from("profiles")
      .select("id, display_name, rating, participation_count, avg_abs_error, direction_hit_rate, streak, is_developer")
      .order("rating", { ascending: false })
      .limit(200);
    if (data) return data.map(rowToUser);
  }
  return [...getDB().users].sort((a, b) => b.rating - a.rating);
}

export async function getUser(id: string): Promise<User | undefined> {
  if (hasSupabaseAdmin()) {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from("profiles")
      .select("id, display_name, rating, participation_count, avg_abs_error, direction_hit_rate, streak, is_developer")
      .eq("id", id)
      .maybeSingle();
    if (data) return rowToUser(data);
  }
  return getDB().users.find((u) => u.id === id);
}

export async function getUserByName(name: string): Promise<User | undefined> {
  const n = name.trim().toLowerCase();
  if (hasSupabaseAdmin()) {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from("profiles")
      .select("id, display_name, rating, participation_count, avg_abs_error, direction_hit_rate, streak, is_developer")
      .ilike("display_name", name.trim())
      .maybeSingle();
    if (data) return rowToUser(data);
  }
  return getDB().users.find((u) => u.name.toLowerCase() === n);
}

export async function ensureProfile(userId: string, name: string): Promise<User> {
  if (hasSupabaseAdmin()) {
    const supabase = getSupabaseAdmin();
    const existing = await getUser(userId);
    if (existing) return existing;
    const payload = {
      id: userId,
      display_name: name.trim(),
      rating: 1500,
      participation_count: 0,
      streak: 0,
      is_developer: isDeveloperName(name),
    };
    await supabase.from("profiles").upsert(payload, { onConflict: "id" });
    return (await getUser(userId)) ?? {
      id: userId, name: name.trim(), rating: 1500, participationCount: 0, avgAbsError: null, directionHitRate: null, streak: 0, isDeveloper: isDeveloperName(name),
    };
  }
  // local fallback
  const db = getDB();
  const existing = db.users.find((u) => u.id === userId) ?? db.users.find((u) => u.name.toLowerCase() === name.trim().toLowerCase());
  if (existing) return existing;
  const user: User = { id: userId, name: name.trim(), rating: 1500, participationCount: 0, avgAbsError: null, directionHitRate: null, streak: 0, isDeveloper: isDeveloperName(name) };
  db.users.push(user);
  return user;
}

export async function createDemoUser(name: string): Promise<User> {
  // demo/local only
  const db = getDB();
  const existing = db.users.find((u) => u.name.toLowerCase() === name.trim().toLowerCase());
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

// ---------- PREDICTIONS ----------
export async function listPredictions(roundId: string): Promise<Prediction[]> {
  if (hasSupabaseAdmin()) {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from("predictions")
      .select("id, round_key, round_id, user_id, predicted_rate_pct, submitted_at, updated_at")
      .eq("round_key", roundId)
      .order("submitted_at", { ascending: false });
    if (data) return data.map(rowToPrediction);
  }
  return getDB().predictions.filter((p) => p.roundId === roundId).sort((a, b) => (a.submittedAt < b.submittedAt ? 1 : -1));
}

export async function getPrediction(roundId: string, userId: string): Promise<Prediction | undefined> {
  if (hasSupabaseAdmin()) {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from("predictions")
      .select("id, round_key, round_id, user_id, predicted_rate_pct, submitted_at, updated_at")
      .eq("round_key", roundId)
      .eq("user_id", userId)
      .maybeSingle();
    if (data) return rowToPrediction(data);
  }
  return getDB().predictions.find((p) => p.roundId === roundId && p.userId === userId);
}

export async function listPredictionsByUser(userId: string): Promise<Prediction[]> {
  if (hasSupabaseAdmin()) {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from("predictions")
      .select("id, round_key, round_id, user_id, predicted_rate_pct, submitted_at, updated_at")
      .eq("user_id", userId)
      .order("submitted_at", { ascending: false });
    if (data) return data.map(rowToPrediction);
  }
  return getDB().predictions.filter((p) => p.userId === userId).sort((a, b) => (a.submittedAt < b.submittedAt ? 1 : -1));
}

export async function upsertPrediction(roundId: string, userId: string, predictedRatePct: number): Promise<{ prediction: Prediction; created: boolean }> {
  const existing = await getPrediction(roundId, userId);
  if (existing) {
    return { prediction: existing, created: false };
  }

  if (hasSupabaseAdmin()) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("predictions")
      .insert({
        round_key: roundId,
        round_id: null,
        user_id: userId,
        predicted_rate_pct: predictedRatePct,
      })
      .select("id, round_key, round_id, user_id, predicted_rate_pct, submitted_at, updated_at")
      .single();
    if (!error && data) {
      // bump participation (best-effort)
      const user = await getUser(userId);
      if (user) {
        await supabase.from("profiles").update({ participation_count: (user.participationCount ?? 0) + 1 }).eq("id", userId);
      }
      return { prediction: rowToPrediction({ ...data, round_id: roundId }), created: true };
    }
    // if unique conflict, treat as not created
    const again = await getPrediction(roundId, userId);
    if (again) return { prediction: again, created: false };
  }

  const db = getDB();
  const now = new Date().toISOString();
  const pred: Prediction = {
    id: "p_" + Math.random().toString(36).slice(2, 10),
    roundId,
    userId,
    predictedRatePct,
    submittedAt: now,
    updatedAt: now,
  };
  db.predictions.push(pred);
  const user = db.users.find((u) => u.id === userId);
  if (user) user.participationCount += 1;
  return { prediction: pred, created: true };
}

// ---------- AGGREGATES ----------
export async function getUsersById(): Promise<Map<string, User>> {
  const users = await listUsers();
  return new Map(users.map((u) => [u.id, u]));
}

export async function getRoundSummary(roundId: string): Promise<RoundSummary> {
  const predictions = await listPredictions(roundId);
  return calcSummary(predictions, await getUsersById());
}

export async function saveRoundResult(input: {
  roundKey: string;
  pair: string;
  baseDate: string;
  targetDate: string;
  baseClose: number;
  targetClose: number;
  actualRatePct: number;
}) {
  if (hasSupabaseAdmin()) {
    const supabase = getSupabaseAdmin();
    await supabase.from("round_results").upsert({
      round_key: input.roundKey,
      pair: input.pair,
      base_date: input.baseDate,
      target_date: input.targetDate,
      base_close: input.baseClose,
      target_close: input.targetClose,
      actual_rate_pct: input.actualRatePct,
      settled_at: new Date().toISOString(),
      source: "dukascopy",
    }, { onConflict: "round_key" });
    return;
  }
  const g = globalThis as unknown as { __fxRoundResults?: Map<string, RoundResultRow> };
  if (!g.__fxRoundResults) g.__fxRoundResults = new Map();
  g.__fxRoundResults.set(input.roundKey, {
    round_key: input.roundKey,
    base_close: input.baseClose,
    target_close: input.targetClose,
    actual_rate_pct: input.actualRatePct,
  });
}

export async function recordJobRun(jobName: string, status: "running" | "success" | "failed", detail?: unknown) {
  if (!hasSupabaseAdmin()) return;
  const supabase = getSupabaseAdmin();
  await supabase.from("job_runs").insert({
    job_name: jobName,
    status,
    detail: detail ?? null,
    finished_at: new Date().toISOString(),
  });
}

export async function recomputeUserStats(userId: string) {
  if (!hasSupabaseAdmin()) return;
  const supabase = getSupabaseAdmin();
  const preds = await listPredictionsByUser(userId);
  let settledCount = 0;
  let absErrSum = 0;
  let dirHits = 0;
  for (const p of preds) {
    const round = await getRound(p.roundId);
    if (!round || round.actualRatePct == null) continue;
    settledCount += 1;
    absErrSum += Math.abs(p.predictedRatePct - round.actualRatePct);
    const dirOk = (p.predictedRatePct === 0 && round.actualRatePct === 0) || (p.predictedRatePct * round.actualRatePct > 0);
    if (dirOk) dirHits += 1;
  }
  if (settledCount === 0) return;
  const avgAbsError = absErrSum / settledCount;
  const directionHitRate = dirHits / settledCount;
  // simple rating: 1500 baseline minus avg error penalty plus direction bonus
  const rating = Math.round(1500 + (directionHitRate - 0.5) * 400 - Math.min(avgAbsError, 5) * 40);
  await supabase.from("profiles").update({
    avg_abs_error: avgAbsError,
    direction_hit_rate: directionHitRate,
    rating,
  }).eq("id", userId);
}

