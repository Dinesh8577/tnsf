/**
 * Minimal in-memory rate limiter (per process). Good enough for a single instance; swap for a shared store
 * (Redis / database) if the app is scaled out.
 */
const g = globalThis as unknown as { __rateHits?: Map<string, number[]> };
const hits = (g.__rateHits ??= new Map<string, number[]>());

/** Returns true when `key` has exceeded `max` calls within `windowMs`. Records the call. */
export function isRateLimited(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.delete(hits.keys().next().value as string);
  return recent.length > max;
}
