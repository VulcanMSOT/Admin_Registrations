/**
 * In-memory sliding window rate limiter for login protection.
 * Protects against brute-force password guessing and credential stuffing.
 */

interface RateLimitRecord {
  count: number;
  resetAt: number;
}

const rateLimitMap = new Map<string, RateLimitRecord>();

export interface RateLimitOptions {
  limit?: number;        // Max requests permitted in window (default: 5)
  windowMs?: number;     // Window duration in ms (default: 5 minutes = 300,000ms)
}

export function checkRateLimit(
  identifier: string,
  options: RateLimitOptions = {}
): { success: boolean; remaining: number; resetInMs: number } {
  // Relax rate limit in local development to prevent lockouts during setup & testing
  if (process.env.NODE_ENV !== 'production') {
    return {
      success: true,
      remaining: 99,
      resetInMs: 0,
    };
  }

  const limit = options.limit ?? 5;
  const windowMs = options.windowMs ?? 5 * 60 * 1000;
  const now = Date.now();

  // Clean up stale records periodically
  if (rateLimitMap.size > 2000) {
    for (const [key, val] of rateLimitMap.entries()) {
      if (val.resetAt < now) {
        rateLimitMap.delete(key);
      }
    }
  }

  const existing = rateLimitMap.get(identifier);

  if (!existing || existing.resetAt < now) {
    rateLimitMap.set(identifier, {
      count: 1,
      resetAt: now + windowMs,
    });
    return {
      success: true,
      remaining: limit - 1,
      resetInMs: windowMs,
    };
  }

  if (existing.count >= limit) {
    return {
      success: false,
      remaining: 0,
      resetInMs: Math.max(0, existing.resetAt - now),
    };
  }

  existing.count += 1;
  return {
    success: true,
    remaining: limit - existing.count,
    resetInMs: Math.max(0, existing.resetAt - now),
  };
}

export function resetRateLimit(identifier: string): void {
  rateLimitMap.delete(identifier);
}

