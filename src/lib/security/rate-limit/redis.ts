/**
 * Distributed rate-limit stores.
 *
 * Redis is the production backend (works with self-hosted Redis, managed Redis,
 * or Upstash's TCP endpoint). A bounded in-process store is used only as a
 * conservative fallback / for local development and tests.
 */

import Redis from 'ioredis';
import { RATE_LIMIT, IS_PRODUCTION } from '../config';
import { logSecurityEvent, reportSecurityIncident } from '../logging/security-logger';

export interface HitResult {
  count: number;
  ttlMs: number;
}

export interface RateLimitStore {
  readonly kind: 'redis' | 'memory';
  hit(key: string, windowMs: number): Promise<HitResult>;
  incr(key: string, ttlMs: number): Promise<number>;
  get(key: string): Promise<number>;
  close(): Promise<void>;
}

const HIT_SCRIPT = `
local current = redis.call('INCR', KEYS[1])
if current == 1 then
  redis.call('PEXPIRE', KEYS[1], ARGV[1])
end
local ttl = redis.call('PTTL', KEYS[1])
if ttl < 0 then
  redis.call('PEXPIRE', KEYS[1], ARGV[1])
  ttl = tonumber(ARGV[1])
end
return {current, ttl}
`;

const INCR_SCRIPT = `
local current = redis.call('INCR', KEYS[1])
if current == 1 then
  redis.call('PEXPIRE', KEYS[1], ARGV[1])
end
return current
`;

class RedisRateLimitStore implements RateLimitStore {
  readonly kind = 'redis' as const;
  private client: Redis | null = null;
  private connecting: Promise<Redis | null> | null = null;
  private lastFailureAt = 0;

  constructor(private readonly url: string) {}

  private async getClient(): Promise<Redis> {
    if (this.client && this.client.status === 'ready') return this.client;
    if (this.connecting) {
      const existing = await this.connecting;
      if (existing && existing.status === 'ready') return existing;
    }

    // Cooldown to avoid a reconnect storm while Redis is down.
    if (Date.now() - this.lastFailureAt < 5_000) {
      throw new Error('Redis temporarily unavailable (cooldown)');
    }

    this.connecting = (async () => {
      const client = new Redis(this.url, {
        lazyConnect: true,
        enableOfflineQueue: false,
        maxRetriesPerRequest: 1,
        connectTimeout: RATE_LIMIT.redisTimeoutMs,
        commandTimeout: RATE_LIMIT.redisTimeoutMs,
        retryStrategy: () => null,
        enableReadyCheck: true,
        tls: this.url.startsWith('rediss://') ? {} : undefined,
      });
      client.on('error', (error: Error) => {
        this.lastFailureAt = Date.now();
        logSecurityEvent('error', 'redis_rate_limit_error', { message: error.message });
      });
      try {
        await client.connect();
        this.client = client;
        return client;
      } catch (error) {
        this.lastFailureAt = Date.now();
        client.disconnect();
        this.client = null;
        throw error;
      } finally {
        this.connecting = null;
      }
    })();

    const client = await this.connecting;
    if (!client || client.status !== 'ready') throw new Error('Redis connection failed');
    return client;
  }

  async hit(key: string, windowMs: number): Promise<HitResult> {
    const client = await this.getClient();
    const raw = (await client.eval(HIT_SCRIPT, 1, key, String(windowMs))) as unknown[];
    const count = Number(raw?.[0] ?? 0);
    const ttlMs = Number(raw?.[1] ?? windowMs);
    return { count, ttlMs: ttlMs > 0 ? ttlMs : windowMs };
  }

  async incr(key: string, ttlMs: number): Promise<number> {
    const client = await this.getClient();
    const raw = await client.eval(INCR_SCRIPT, 1, key, String(ttlMs));
    return Number(raw ?? 0);
  }

  async get(key: string): Promise<number> {
    const client = await this.getClient();
    const raw = await client.get(key);
    return Number(raw ?? 0);
  }

  async close(): Promise<void> {
    if (this.client) {
      this.client.disconnect();
      this.client = null;
    }
  }
}

interface MemoryEntry {
  count: number;
  resetAt: number;
}

const MAX_MEMORY_KEYS = 20_000;

export class MemoryRateLimitStore implements RateLimitStore {
  readonly kind = 'memory' as const;
  private readonly entries = new Map<string, MemoryEntry>();
  private operations = 0;

  constructor(private readonly maxKeys = MAX_MEMORY_KEYS) {}

  private prune(now: number): void {
    if (this.entries.size <= this.maxKeys && this.operations % 256 !== 0) return;
    for (const [key, entry] of this.entries) {
      if (entry.resetAt <= now) this.entries.delete(key);
      if (this.entries.size <= this.maxKeys) break;
    }
    // Hard cap: evict oldest insertion order when abuse fills the map.
    while (this.entries.size > this.maxKeys) {
      const oldest = this.entries.keys().next().value;
      if (oldest === undefined) break;
      this.entries.delete(oldest);
    }
  }

  async hit(key: string, windowMs: number): Promise<HitResult> {
    const now = Date.now();
    this.operations += 1;
    this.prune(now);
    const existing = this.entries.get(key);
    if (!existing || existing.resetAt <= now) {
      const entry = { count: 1, resetAt: now + windowMs };
      this.entries.set(key, entry);
      return { count: 1, ttlMs: windowMs };
    }
    existing.count += 1;
    return { count: existing.count, ttlMs: existing.resetAt - now };
  }

  async incr(key: string, ttlMs: number): Promise<number> {
    const now = Date.now();
    this.operations += 1;
    this.prune(now);
    const existing = this.entries.get(key);
    if (!existing || existing.resetAt <= now) {
      this.entries.set(key, { count: 1, resetAt: now + ttlMs });
      return 1;
    }
    existing.count += 1;
    return existing.count;
  }

  async get(key: string): Promise<number> {
    const now = Date.now();
    const existing = this.entries.get(key);
    if (!existing || existing.resetAt <= now) return 0;
    return existing.count;
  }

  async close(): Promise<void> {
    this.entries.clear();
  }

  /** Test helper. */
  clear(): void {
    this.entries.clear();
  }
}

let redisStore: RedisRateLimitStore | null = null;
let memoryStore: MemoryRateLimitStore | null = null;
let redisFailureReported = false;

export function getPrimaryStore(): RateLimitStore | null {
  if (!RATE_LIMIT.redisUrl) return null;
  if (!redisStore) redisStore = new RedisRateLimitStore(RATE_LIMIT.redisUrl);
  return redisStore;
}

export function getMemoryStore(): MemoryRateLimitStore {
  if (!memoryStore) memoryStore = new MemoryRateLimitStore();
  return memoryStore;
}

export function markRedisFailure(error: unknown): void {
  if (!redisFailureReported) {
    redisFailureReported = true;
    reportSecurityIncident(
      'redis_rate_limit_unavailable',
      {
        message: error instanceof Error ? error.message : 'unknown',
        fallback: RATE_LIMIT.requireRedis ? 'fail_closed' : 'conservative_memory',
        production: IS_PRODUCTION,
      },
      { throttleKey: 'redis_rate_limit_unavailable', throttleMs: 300_000 }
    );
  }
  // cooldown; cleared implicitly by the store's own cooldown logic.
  logSecurityEvent('warn', 'rate_limit_degraded', {
    message: error instanceof Error ? error.message : 'unknown',
  });
}

export function resetRedisFailureFlag(): void {
  redisFailureReported = false;
}

/** Test helper: replace the module-level stores. */
export function __setStoresForTests(
  redis: RateLimitStore | null,
  memory: MemoryRateLimitStore | null
): void {
  redisStore = redis as RedisRateLimitStore | null;
  memoryStore = memory;
}
