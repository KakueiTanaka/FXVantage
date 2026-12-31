export type RoundStatus = "open" | "locked" | "settled";

export type User = {
  id: string;
  name: string;
  rating: number;
  participationCount: number;
  avgAbsError: number | null;
  directionHitRate: number | null;
  streak: number;
  isDeveloper?: boolean;
};

export type Round = {
  id: string;
  pair: string;
  pairLabel: string;
  baseLabel: string;
  targetLabel: string;
  baseDate: string; // ISO date
  targetDate: string; // ISO date
  deadline: string; // ISO
  status: RoundStatus;
  basePrice: number | null;
  targetPrice: number | null;
  actualRatePct: number | null;
};

export type Prediction = {
  id: string;
  roundId: string;
  userId: string;
  predictedRatePct: number;
  submittedAt: string;
  updatedAt: string;
};

export type PredictionScore = {
  roundId: string;
  userId: string;
  errorPct: number;
  score: number;
  directionHit: boolean;
  ratingDelta: number;
};

export type RoundSummary = {
  count: number;
  simpleAvg: number | null;
  weightedAvg: number | null;
  median: number | null;
  top20Avg: number | null;
  bullPct: number;
  bearPct: number;
  flatPct: number;
  min: number | null;
  max: number | null;
};
