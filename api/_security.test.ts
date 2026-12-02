import test from 'node:test';
import assert from 'node:assert/strict';
import {
  API_RATE_LIMIT_MAX,
  API_RATE_LIMIT_WINDOW_MS,
  RATE_LIMIT_MAX_BUCKETS,
  checkIpRateLimit,
  extractClientIp,
} from './_security.ts';

test('rate limiter enforces the configured per-address window', () => {
  const store = new Map<string, { count: number; resetAt: number }>();
  const now = 1_000_000;
  for (let i = 0; i < API_RATE_LIMIT_MAX; i += 1) {
    assert.equal(checkIpRateLimit('203.0.113.10', now, API_RATE_LIMIT_MAX, API_RATE_LIMIT_WINDOW_MS, store).allowed, true);
  }
  const blocked = checkIpRateLimit('203.0.113.10', now, API_RATE_LIMIT_MAX, API_RATE_LIMIT_WINDOW_MS, store);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec > 0);
});

test('rate limiter prunes expired keys and strictly bounds in-memory buckets', () => {
  const store = new Map<string, { count: number; resetAt: number }>();
  const now = 2_000_000;
  store.set('expired', { count: 80, resetAt: now - 1 });

  for (let i = 0; i < RATE_LIMIT_MAX_BUCKETS + 100; i += 1) {
    checkIpRateLimit(`198.51.100.${i}`, now, 80, 60_000, store);
  }

  assert.ok(store.size <= RATE_LIMIT_MAX_BUCKETS);
  assert.equal(store.has('expired'), false);
});

test('IP extraction reads the platform-forwarded client address and bounds input length', () => {
  assert.equal(
    extractClientIp(new Headers({ 'x-forwarded-for': '203.0.113.12, 10.0.0.1' })),
    '203.0.113.12'
  );
  assert.equal(extractClientIp(new Headers({ 'x-forwarded-for': 'x'.repeat(100) })), 'unknown');
});
