export const API_RATE_LIMIT_MAX = 80;
export const API_RATE_LIMIT_WINDOW_MS = 60_000;

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitBucket>();
const MAX_RATE_LIMIT_BUCKETS = 5_000;
let rateLimitRequestCounter = 0;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

export function extractClientIp(
  headers?: Headers | Record<string, string | string[] | undefined> | null,
  fallbackIp?: string | null
): string {
  const readHeader = (name: string): string => {
    if (!headers) return '';
    if (typeof (headers as Headers).get === 'function') {
      return (headers as Headers).get(name) || '';
    }
    const record = headers as Record<string, string | string[] | undefined>;
    const val = record[name] ?? record[name.toLowerCase()];
    if (Array.isArray(val)) return val[0] || '';
    return typeof val === 'string' ? val : '';
  };

  const forwarded = readHeader('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first && first.length <= 64) return first;
  }

  const realIp = readHeader('x-real-ip').trim();
  if (realIp && realIp.length <= 64) return realIp;

  const fallback = (fallbackIp || '').trim();
  return fallback && fallback.length <= 64 ? fallback : 'unknown';
}

export function checkIpRateLimit(
  ip: string,
  now = Date.now(),
  maxRequests = API_RATE_LIMIT_MAX,
  windowMs = API_RATE_LIMIT_WINDOW_MS,
  store: Map<string, RateLimitBucket> = rateLimitStore
): RateLimitResult {
  // Keep memory bounded even if many distinct client addresses are observed.
  // Vercel overwrites X-Forwarded-For at its edge; self-hosted Express routes
  // use req.ip (with a trusted proxy hop) instead of trusting raw request headers.
  rateLimitRequestCounter += 1;
  if (rateLimitRequestCounter % 128 === 0) {
    for (const [key, entry] of store.entries()) {
      if (entry.resetAt <= now) store.delete(key);
    }
  }

  const normalizedIp = (ip || 'unknown').slice(0, 64);
  const existing = store.get(normalizedIp);

  if (!existing || existing.resetAt <= now) {
    if (store.size >= MAX_RATE_LIMIT_BUCKETS) {
      const oldestKey = store.keys().next().value;
      if (oldestKey !== undefined) store.delete(oldestKey);
    }
    store.set(normalizedIp, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - 1),
      retryAfterSec: Math.ceil(windowMs / 1000),
    };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  store.delete(normalizedIp);
  store.set(normalizedIp, existing);
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - existing.count),
    retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

export function resetRateLimitStore(): void {
  rateLimitStore.clear();
  rateLimitRequestCounter = 0;
}

export const RATE_LIMIT_MAX_BUCKETS = MAX_RATE_LIMIT_BUCKETS;

export function jsonErrorResponse(
  status: number,
  error: string,
  message: string,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify({ error, message }), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders,
    },
  });
}

export function methodNotAllowedResponse(allowedMethod: 'GET' | 'POST'): Response {
  return jsonErrorResponse(
    405,
    'METHOD_NOT_ALLOWED',
    `Only ${allowedMethod} requests are allowed.`,
    { Allow: allowedMethod }
  );
}
