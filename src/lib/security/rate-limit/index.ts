/**
 * Central rate-limit engine.
 *
 * - Uses Redis for distributed, multi-instance consistency.
 * - Applies multiple dimensions (IP, user, account, session, global).
 * - Adds progressive backoff for repeat offenders.
 * - Fails closed for sensitive policies when Redis is unavailable, and degrades
 *   to a conservative in-process limiter for non-critical policies.
 */

import { RATE_LIMIT, IS_PRODUCTION } from '../config';
import { ipRateLimitKey } from '../ip-address';
import { reportSecurityIncident } from '../logging/security-logger';
import { getMemoryStore, getPrimaryStore, markRedisFailure, type HitResult, type RateLimitStore } from './redis';
import { getPolicy, type PolicyName } from './policies';
import type {
  RateLimitDimension,
  RateLimitKeyInput,
  RateLimitPolicy,
  RateLimitResult,
} from './types';

const PENALTY_TTL_MS = 60 * 60 * 1000;
const MAX_RETRY_AFTER_SECONDS = 60 * 60;

function dimensionValue(
  dimension: RateLimitDimension,
  input: RateLimitKeyInput
): string | undefined {
  switch (dimension) {
    case 'ip':
      return input.ip ? ipRateLimitKey(input.ip) : undefined;
    case 'user':
      return input.userId;
    case 'account':
      return input.account;
    case 'session':
      return input.sessionId;
    case 'global':
      return 'global';
    default:
      return undefined;
  }
}

function buildKeys(
  policy: RateLimitPolicy,
  input: RateLimitKeyInput
): Array<{ dimension: RateLimitDimension; value: string; key: string; penaltyKey: string }> {
  const keys: Array<{
    dimension: RateLimitDimension;
    value: string;
    key: string;
    penaltyKey: string;
  }> = [];

  const ipFallback = input.ip ? ipRateLimitKey(input.ip) : 'unknown';

  for (const dimension of policy.identifiers) {
    // Fall back to IP for authenticated dimensions on anonymous requests so a
    // policy can never be bypassed by omitting the identifier.
    const value =
      dimensionValue(dimension, input) ??
      (dimension === 'global' ? 'global' : ipFallback);
    const encoded = encodeURIComponent(value);
    const base = `${RATE_LIMIT.keyPrefix}${policy.name}:${dimension}:${encoded}`;
    keys.push({
      dimension,
      value,
      key: base,
      penaltyKey: `${base}:penalty`,
    });
  }
  return keys;
}

async function performHits(
  store: RateLimitStore,
  keys: ReturnType<typeof buildKeys>,
  windowMs: number
): Promise<Array<HitResult & { dimension: RateLimitDimension; penaltyKey: string }>> {
  return Promise.all(
    keys.map(async (entry) => {
      const result = await store.hit(entry.key, windowMs);
      return { ...result, dimension: entry.dimension, penaltyKey: entry.penaltyKey };
    })
  );
}

async function computePenalty(store: RateLimitStore, penaltyKey: string): Promise<number> {
  try {
    return await store.incr(penaltyKey, PENALTY_TTL_MS);
  } catch {
    return 1;
  }
}

function deniedResult(
  policy: RateLimitPolicy,
  limit: number,
  retryAfterSeconds: number,
  store: RateLimitResult['store'],
  degraded: boolean,
  exceededDimension?: RateLimitDimension,
  ttlMs = retryAfterSeconds * 1000
): RateLimitResult {
  return {
    allowed: false,
    policy,
    limit,
    remaining: 0,
    resetAt: Date.now() + ttlMs,
    retryAfterSeconds: Math.min(Math.max(retryAfterSeconds, 1), MAX_RETRY_AFTER_SECONDS),
    degraded,
    store,
    exceededDimension,
  };
}

/**
 * Consume one unit of the given policy for the supplied identifiers.
 */
export async function checkRateLimit(
  policyName: PolicyName,
  input: RateLimitKeyInput
): Promise<RateLimitResult> {
  const policy = getPolicy(policyName);
  const windowMs = policy.windowSeconds * 1000;

  if (!RATE_LIMIT.enabled) {
    return {
      allowed: true,
      policy,
      limit: policy.limit,
      remaining: policy.limit,
      resetAt: Date.now() + windowMs,
      retryAfterSeconds: 0,
      degraded: false,
      store: 'none',
    };
  }

  const keys = buildKeys(policy, input);
  const primary = getPrimaryStore();

  if (primary) {
    try {
      const hits = await performHits(primary, keys, windowMs);
      const exceeded = hits.find((hit) => hit.count > policy.limit);
      if (exceeded) {
        const penalty = await computePenalty(primary, exceeded.penaltyKey);
        const retry = Math.min(
          Math.max(
            Math.ceil(exceeded.ttlMs / 1000),
            policy.windowSeconds * Math.pow(2, Math.min(penalty - 1, 6))
          ),
          MAX_RETRY_AFTER_SECONDS
        );
        reportSecurityIncident(
          'rate_limit_exceeded',
          {
            policy: policy.name,
            dimension: exceeded.dimension,
            count: exceeded.count,
            limit: policy.limit,
            degraded: false,
          },
          { severity: 'warn', throttleKey: `rl:${policy.name}`, throttleMs: 30_000 }
        );
        return deniedResult(
          policy,
          policy.limit,
          retry,
          'redis',
          false,
          exceeded.dimension,
          exceeded.ttlMs
        );
      }
      const max = hits.reduce((acc, hit) => (hit.count > acc ? hit.count : acc), 0);
      const minTtl = hits.reduce(
        (acc, hit) => (hit.ttlMs < acc ? hit.ttlMs : acc),
        Number.POSITIVE_INFINITY
      );
      return {
        allowed: true,
        policy,
        limit: policy.limit,
        remaining: Math.max(0, policy.limit - max),
        resetAt: Date.now() + (Number.isFinite(minTtl) ? minTtl : windowMs),
        retryAfterSeconds: 0,
        degraded: false,
        store: 'redis',
      };
    } catch (error) {
      markRedisFailure(error);
      if (RATE_LIMIT.requireRedis || policy.failMode === 'closed') {
        reportSecurityIncident(
          'rate_limit_fail_closed',
          {
            policy: policy.name,
            message: error instanceof Error ? error.message : 'unknown',
            production: IS_PRODUCTION,
          },
          { throttleKey: `rl-fail:${policy.name}`, throttleMs: 60_000 }
        );
        return deniedResult(policy, 0, 60, 'none', true);
      }
      // Fall through to the conservative memory fallback.
    }
  } else if (RATE_LIMIT.requireRedis && policy.failMode === 'closed') {
    reportSecurityIncident(
      'rate_limit_redis_not_configured',
      { policy: policy.name, production: IS_PRODUCTION },
      { throttleKey: `rl-nocfg:${policy.name}`, throttleMs: 300_000 }
    );
    return deniedResult(policy, 0, 60, 'none', true);
  }

  // Conservative fallback: half the configured limit per instance. This is not
  // a distributed guarantee; it exists to avoid an unbounded outage window and
  // is accompanied by an alert above.
  const fallbackLimit = Math.max(1, Math.floor(policy.limit / 2));
  const memory = getMemoryStore();
  try {
    const hits = await performHits(memory, keys, windowMs);
    const exceeded = hits.find((hit) => hit.count > fallbackLimit);
    if (exceeded) {
      const penalty = await computePenalty(memory, exceeded.penaltyKey);
      const retry = Math.min(
        Math.max(
          Math.ceil(exceeded.ttlMs / 1000),
          policy.windowSeconds * Math.pow(2, Math.min(penalty - 1, 6))
        ),
        MAX_RETRY_AFTER_SECONDS
      );
      return deniedResult(
        policy,
        fallbackLimit,
        retry,
        'memory',
        true,
        exceeded.dimension,
        exceeded.ttlMs
      );
    }
    const max = hits.reduce((acc, hit) => (hit.count > acc ? hit.count : acc), 0);
    return {
      allowed: true,
      policy,
      limit: fallbackLimit,
      remaining: Math.max(0, fallbackLimit - max),
      resetAt: Date.now() + windowMs,
      retryAfterSeconds: 0,
      degraded: true,
      store: 'memory',
    };
  } catch {
    // Last resort: fail closed for sensitive policies, allow with alert for the
    // rest. Never silently accept unbounded traffic for authentication.
    if (policy.failMode === 'closed') {
      return deniedResult(policy, 0, 60, 'none', true);
    }
    return {
      allowed: true,
      policy,
      limit: policy.limit,
      remaining: 0,
      resetAt: Date.now() + windowMs,
      retryAfterSeconds: 0,
      degraded: true,
      store: 'none',
    };
  }
}

export function rateLimitHeaders(result: RateLimitResult): Record<string, string> {
  const headers: Record<string, string> = {
    'RateLimit-Limit': String(result.limit),
    'RateLimit-Remaining': String(result.remaining),
    'RateLimit-Reset': String(Math.max(0, Math.ceil((result.resetAt - Date.now()) / 1000))),
    'X-RateLimit-Limit': String(result.limit),
    'X-RateLimit-Remaining': String(result.remaining),
    'X-RateLimit-Policy': result.policy.name,
  };
  if (!result.allowed) headers['Retry-After'] = String(result.retryAfterSeconds);
  if (result.degraded) headers['X-RateLimit-Degraded'] = '1';
  return headers;
}

/** Test helper: clear the in-process fallback. */
export function clearMemoryRateLimits(): void {
  getMemoryStore().clear();
}
