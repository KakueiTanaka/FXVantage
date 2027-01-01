export function parsePredictionRate(input: string): { ok: true; value: number } | { ok: false; message: string } {
  const raw = input.replace("%", "").trim();
  if (!raw) return { ok: false, message: "数値を入力してください。" };
  const value = Number(raw);
  if (!Number.isFinite(value)) return { ok: false, message: "数値を入力してください。" };
  if (value < -20 || value > 20) return { ok: false, message: "予想は -20.00% 〜 +20.00% の範囲で入力してください。" };
  const rounded = Math.round(value * 100) / 100;
  return { ok: true, value: rounded };
}
