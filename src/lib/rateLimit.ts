type Bucket = { count: number; resetAt: number };

function getStore() {
  const g = globalThis as unknown as { __fxRateLimit?: Map<string, Bucket> };
  if (!g.__fxRateLimit) g.__fxRateLimit = new Map();
  return g.__fxRateLimit;
}

export function checkRateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const store = getStore();
  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1 };
  }
  if (existing.count >= limit) {
    return { ok: false, remaining: 0, retryAfterMs: existing.resetAt - now };
  }
  existing.count += 1;
  return { ok: true, remaining: limit - existing.count };
}
