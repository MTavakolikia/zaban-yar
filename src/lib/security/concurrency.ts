/**
 * In-process concurrency and timeout protection.
 *
 * These limits complement distributed rate limiting: they bound simultaneous
 * expensive work per application instance (password hashing, provider calls,
 * heavy rendering) and prevent a single burst from exhausting CPU/memory.
 */

import { LIMITS } from './config';
import { ServiceUnavailableError } from './errors/security-errors';

interface Bucket {
  active: number;
  limit: number;
}

const buckets = new Map<string, Bucket>();

function getBucket(key: string, limit: number): Bucket {
  let bucket = buckets.get(key);
  if (!bucket) {
    bucket = { active: 0, limit };
    buckets.set(key, bucket);
  }
  bucket.limit = limit;
  return bucket;
}

export interface ConcurrencyLease {
  release: () => void;
}

/** Throws ServiceUnavailableError when the bucket is saturated. */
export function acquireConcurrency(key: string, limit: number): ConcurrencyLease {
  const bucket = getBucket(key, limit);
  if (bucket.active >= bucket.limit) {
    throw new ServiceUnavailableError(
      'The server is handling too many requests right now. Please retry shortly.'
    );
  }
  bucket.active += 1;
  let released = false;
  return {
    release: () => {
      if (released) return;
      released = true;
      bucket.active = Math.max(0, bucket.active - 1);
    },
  };
}

export async function withConcurrencyLimit<T>(
  key: string,
  limit: number,
  fn: () => Promise<T>
): Promise<T> {
  const lease = acquireConcurrency(key, limit);
  try {
    return await fn();
  } finally {
    lease.release();
  }
}

export function withAuthConcurrency<T>(fn: () => Promise<T>): Promise<T> {
  return withConcurrencyLimit('auth', LIMITS.authConcurrency, fn);
}

export function withExpensiveConcurrency<T>(fn: () => Promise<T>): Promise<T> {
  return withConcurrencyLimit('expensive', LIMITS.expensiveConcurrency, fn);
}

export async function withTimeout<T>(
  operation: Promise<T>,
  timeoutMs: number,
  message = 'Operation timed out'
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const timeout = new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => reject(new ServiceUnavailableError(message)), timeoutMs);
    });
    return await Promise.race([operation, timeout]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** Test/diagnostics helper. */
export function currentConcurrency(key: string): number {
  return buckets.get(key)?.active ?? 0;
}
