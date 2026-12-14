export type RateLimitDimension = 'ip' | 'user' | 'account' | 'session' | 'global';

export type RateLimitFailureMode = 'open' | 'closed';

export interface RateLimitPolicy {
  /** Stable policy identifier (used in Redis keys and logs). */
  name: string;
  /** Requests allowed per window. */
  limit: number;
  /** Window length in seconds. */
  windowSeconds: number;
  /** Dimensions that must all remain under the limit. */
  identifiers: readonly RateLimitDimension[];
  /**
   * closed => if Redis is unavailable, deny (or use a drastically reduced
   *           per-instance fallback) instead of silently allowing traffic.
   * open   => degrade to a conservative per-instance fallback and alert.
   */
  failMode: RateLimitFailureMode;
  description: string;
}

export interface RateLimitResult {
  allowed: boolean;
  policy: RateLimitPolicy;
  limit: number;
  remaining: number;
  /** Unix ms when the current window resets. */
  resetAt: number;
  retryAfterSeconds: number;
  /** True when the distributed store was unavailable during this decision. */
  degraded: boolean;
  /** Store used for the decision. */
  store: 'redis' | 'memory' | 'none';
  /** Dimension that triggered the rejection, when applicable. */
  exceededDimension?: RateLimitDimension;
}

export interface RateLimitKeyInput {
  ip?: string;
  userId?: string;
  account?: string;
  sessionId?: string;
}
