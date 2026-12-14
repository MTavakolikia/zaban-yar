/**
 * Centralised security configuration.
 *
 * This module is intentionally dependency-free and Edge-runtime safe so it can
 * be imported from middleware, route handlers, and server components.
 *
 * Never import the Prisma client or Node-only modules from this file.
 */

export type AppEnvironment = 'development' | 'test' | 'production';

function readEnv(key: string): string | undefined {
  const value = process.env[key];
  if (!value) return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function readInt(key: string, fallback: number, min: number, max: number): number {
  const raw = readEnv(key);
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(Math.max(parsed, min), max);
}

function readBool(key: string, fallback: boolean): boolean {
  const raw = readEnv(key)?.toLowerCase();
  if (raw === undefined) return fallback;
  return raw === '1' || raw === 'true' || raw === 'yes' || raw === 'on';
}

export const NODE_ENV: AppEnvironment = (() => {
  if (process.env.NODE_ENV === 'production') return 'production';
  if (process.env.NODE_ENV === 'test') return 'test';
  return 'development';
})();

export const IS_PRODUCTION = NODE_ENV === 'production';

function normaliseOrigin(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    return url.origin;
  } catch {
    return null;
  }
}

function readAllowedOrigins(appUrl: string): string[] {
  const origins = new Set<string>([appUrl]);
  const extra = readEnv('ALLOWED_ORIGINS');
  if (extra) {
    for (const entry of extra.split(',')) {
      const origin = normaliseOrigin(entry.trim());
      if (origin) origins.add(origin);
    }
  }
  if (!IS_PRODUCTION) {
    origins.add('http://localhost:3000');
    origins.add('http://127.0.0.1:3000');
  }
  return [...origins];
}

const configuredAppUrl = (() => {
  const candidate =
    readEnv('APP_URL') ?? readEnv('NEXT_PUBLIC_APP_URL') ?? readEnv('NEXTAUTH_URL');
  if (candidate) {
    const origin = normaliseOrigin(candidate);
    if (origin) return origin;
  }
  return 'http://localhost:3000';
})();

/**
 * Public application URL, normalised to an origin (no trailing slash).
 */
export const APP_URL = configuredAppUrl;

export const ALLOWED_ORIGINS: readonly string[] = Object.freeze(
  readAllowedOrigins(APP_URL)
);

export const SESSION = {
  cookieName: '__session',
  /** 7 days, matching the existing UX. */
  ttlSeconds: readInt('SESSION_TTL_SECONDS', 60 * 60 * 24 * 7, 300, 60 * 60 * 24 * 30),
  /** Rotate the cookie when less than this remains. */
  rotateAfterSeconds: 60 * 60 * 24,
  cookiePath: '/',
  sameSite: 'lax' as const,
};

export const PROXY = {
  /**
   * Number of trusted reverse-proxy hops in front of the application.
   *
   * 1 == a single reverse proxy (Nginx/Caddy/Cloudflare Tunnel) appends the
   * client address to X-Forwarded-For. The right-most entries are trusted;
   * entries to the left are attacker-controlled and are ignored.
   *
   * Set to 0 to ignore forwarding headers entirely.
   */
  trustedHops: readInt('TRUSTED_PROXY_HOPS', 1, 0, 10),
  /** Optional comma-separated proxy IP/CIDR list (documentation + future use). */
  trustedProxyIps: (readEnv('TRUSTED_PROXY_IPS') ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean),
};

export const LIMITS = {
  /** Request body caps by endpoint category (bytes). */
  bodyBytes: {
    auth: readInt('MAX_AUTH_BODY_BYTES', 8 * 1024, 1024, 64 * 1024),
    write: readInt('MAX_WRITE_BODY_BYTES', 64 * 1024, 4096, 1024 * 1024),
    admin: readInt('MAX_ADMIN_BODY_BYTES', 256 * 1024, 4096, 2 * 1024 * 1024),
    upload: readInt('MAX_UPLOAD_BODY_BYTES', 5 * 1024 * 1024, 1024, 25 * 1024 * 1024),
  },
  /** Maximum URL length accepted by the security guard. */
  urlLength: readInt('MAX_URL_LENGTH', 2048, 256, 16 * 1024),
  /** Maximum number of query parameters. */
  queryParams: readInt('MAX_QUERY_PARAMS', 32, 1, 128),
  /** Maximum concurrent in-process expensive operations. */
  authConcurrency: readInt('MAX_CONCURRENT_AUTH', 10, 1, 100),
  expensiveConcurrency: readInt('MAX_CONCURRENT_EXPENSIVE', 5, 1, 100),
  /** Maximum concurrent API requests per instance before returning 503. */
  apiConcurrency: readInt('MAX_CONCURRENT_API_REQUESTS', 128, 8, 4096),
  /** Outbound fetch timeout for integrations. */
  outboundTimeoutMs: readInt('OUTBOUND_TIMEOUT_MS', 5000, 500, 60_000),
  /** Maximum outbound response body accepted by safeFetch. */
  outboundBytes: readInt('MAX_OUTBOUND_RESPONSE_BYTES', 2 * 1024 * 1024, 1024, 50 * 1024 * 1024),
  /** Pagination defaults. */
  pagination: {
    defaultLimit: 20,
    maxLimit: 50,
    maxPage: 1000,
  },
};

export const RATE_LIMIT = {
  enabled: readBool('RATE_LIMIT_ENABLED', true),
  /** When true, Redis outages fail closed for every policy. */
  requireRedis: readBool('RATE_LIMIT_REQUIRE_REDIS', IS_PRODUCTION),
  redisUrl: readEnv('REDIS_URL') ?? readEnv('UPSTASH_REDIS_URL'),
  keyPrefix: `${readEnv('RATE_LIMIT_KEY_PREFIX') ?? 'zy:rl'}:`,
  redisTimeoutMs: readInt('REDIS_TIMEOUT_MS', 1000, 100, 10_000),
};

export const AUTH = {
  /** Argon2 is unavailable in some environments; scrypt is used as the KDF. */
  scrypt: {
    N: readInt('SCRYPT_N', 16384, 4096, 65536),
    r: readInt('SCRYPT_R', 8, 1, 32),
    p: readInt('SCRYPT_P', 1, 1, 16),
    keyLength: 64,
    saltBytes: 16,
  },
  password: {
    minLength: readInt('PASSWORD_MIN_LENGTH', 10, 8, 128),
    maxLength: 128,
  },
  login: {
    /** Equalise timing for unknown accounts. */
    dummyHash:
      'scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA==$' +
      'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==',
  },
  /**
   * Development-only demo login. Never active in production, even if the env
   * flag is set accidentally.
   */
  devBypass:
    !IS_PRODUCTION && readBool('ZABANYAR_ALLOW_DEV_BYPASS', false),
};

export const OBSERVABILITY = {
  alertWebhookUrl: readEnv('SECURITY_ALERT_WEBHOOK_URL'),
  alertWebhookTimeoutMs: readInt('SECURITY_ALERT_TIMEOUT_MS', 3000, 500, 15_000),
  logLevel: (readEnv('SECURITY_LOG_LEVEL') ?? (IS_PRODUCTION ? 'info' : 'debug')) as
    | 'debug'
    | 'info'
    | 'warn'
    | 'error',
};

export const CSP = {
  reportUri: readEnv('CSP_REPORT_URI'),
};

/** Values that must be present at runtime in production. */
export function missingProductionSecrets(): string[] {
  const missing: string[] = [];
  const secret = process.env.SESSION_SECRET ?? process.env.BETTER_AUTH_SECRET ?? '';
  if (secret.length < 32) missing.push('SESSION_SECRET (min 32 characters)');
  if (secret.includes('change-me')) missing.push('SESSION_SECRET (example value detected)');
  if (!process.env.DATABASE_URL) missing.push('DATABASE_URL');
  return missing;
}

/**
 * Validate critical environment configuration.
 * Called from instrumentation.ts on server startup, never at module import time.
 */
export function assertProductionEnvironment(): void {
  if (!IS_PRODUCTION) return;
  const missing = missingProductionSecrets();
  if (missing.length > 0) {
    throw new Error(
      `Refusing to start with insecure configuration. Missing/invalid: ${missing.join(', ')}`
    );
  }
  if (!RATE_LIMIT.redisUrl) {
    // Do not crash: the limiter degrades to a conservative in-process fallback
    // and emits alerts. Documented in SECURITY_DEPLOYMENT.md.
    // eslint-disable-next-line no-console
    console.warn(
      '[security] REDIS_URL is not configured. Distributed rate limiting is DISABLED; a conservative per-instance fallback will be used. Configure Redis before production traffic.'
    );
  }
}
