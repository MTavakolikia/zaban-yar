import test from 'node:test';
import assert from 'node:assert/strict';
import { checkRateLimit, rateLimitHeaders, clearMemoryRateLimits } from '../../src/lib/security/rate-limit';
import { RATE_LIMIT } from '../../src/lib/security/config';

test('per-endpoint limits are enforced and expose retry metadata', async () => {
  clearMemoryRateLimits();
  const ip = '198.51.100.10';

  // No Redis in the test environment: the conservative fallback enforces half
  // of the configured limit per instance.
  const expected = Math.max(1, Math.floor(RATE_LIMIT.enabled ? 5 / 2 : 5));
  const results: Awaited<ReturnType<typeof checkRateLimit>>[] = [];
  for (let i = 0; i < expected + 1; i += 1) {
    results.push(await checkRateLimit('auth-login', { ip, account: 'account-hash' }));
  }

  const allowed = results.filter((result) => result.allowed);
  const denied = results.filter((result) => !result.allowed);
  assert.equal(allowed.length, expected);
  assert.equal(denied.length, 1);

  const headers = rateLimitHeaders(denied[0]);
  assert.equal(headers['Retry-After'] !== undefined, true);
  assert.ok(Number(headers['Retry-After']) >= 1);
  assert.equal(headers['X-RateLimit-Degraded'], '1');
});

test('separate identifiers have independent buckets', async () => {
  clearMemoryRateLimits();
  assert.equal((await checkRateLimit('newsletter', { ip: '203.0.113.1' })).allowed, true);
  assert.equal((await checkRateLimit('newsletter', { ip: '203.0.113.2' })).allowed, true);
});

test('IPv6 privacy addresses share a /64 bucket', async () => {
  clearMemoryRateLimits();
  await checkRateLimit('newsletter', { ip: '2001:db8:1:2::1' });
  const second = await checkRateLimit('newsletter', { ip: '2001:db8:1:2::abcd' });
  assert.equal(second.remaining < 5, true);
});
