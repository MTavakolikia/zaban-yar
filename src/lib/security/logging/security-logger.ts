/**
 * Structured security logging with redaction and alerting hooks.
 *
 * Edge-safe: no Node-only imports. Logs are JSON lines so they can be shipped
 * to any log aggregator (Loki, ELK, CloudWatch, etc.).
 */

import { OBSERVABILITY } from '../config';
import { maskIpForLogs } from '../ip-address';

export type SecurityLogLevel = 'debug' | 'info' | 'warn' | 'error';

const LEVEL_WEIGHT: Record<SecurityLogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const configuredWeight = LEVEL_WEIGHT[OBSERVABILITY.logLevel] ?? LEVEL_WEIGHT.info;

const SENSITIVE_KEY_RE =
  /pass(word)?|secret|token|cookie|authorization|api[-_]?key|session|otp|credit|card|cvv|ssn/i;

const MAX_STRING_LENGTH = 500;
const MAX_DEPTH = 4;
const MAX_ARRAY = 20;

function redactValue(key: string, value: unknown, depth: number): unknown {
  if (SENSITIVE_KEY_RE.test(key)) return '[REDACTED]';
  if (depth > MAX_DEPTH) return '[TRUNCATED]';

  if (typeof value === 'string') {
    return value.length > MAX_STRING_LENGTH ? `${value.slice(0, MAX_STRING_LENGTH)}…` : value;
  }
  if (typeof value === 'number' || typeof value === 'boolean' || value === null) return value;
  if (value === undefined) return undefined;
  if (Array.isArray(value)) {
    return value.slice(0, MAX_ARRAY).map((entry) => redactValue('', entry, depth + 1));
  }
  if (value instanceof Error) {
    return { name: value.name, message: value.message };
  }
  if (typeof value === 'object') {
    const result: Record<string, unknown> = {};
    for (const [entryKey, entryValue] of Object.entries(value as Record<string, unknown>)) {
      const redacted = redactValue(entryKey, entryValue, depth + 1);
      if (redacted !== undefined) result[entryKey] = redacted;
    }
    return result;
  }
  return '[UNSERIALIZABLE]';
}

export function redact(fields: Record<string, unknown>): Record<string, unknown> {
  return redactValue('', fields, 0) as Record<string, unknown>;
}

let lastAlertAt = 0;
let lastAlertKey = '';

function emit(level: SecurityLogLevel, event: string, fields: Record<string, unknown>): void {
  if (LEVEL_WEIGHT[level] < configuredWeight) return;
  const line = {
    timestamp: new Date().toISOString(),
    level,
    type: 'security',
    event,
    ...redact(fields),
  };
  const serialised = JSON.stringify(line);
  if (level === 'error' || level === 'warn') {
    // eslint-disable-next-line no-console
    console.error(serialised);
  } else {
    // eslint-disable-next-line no-console
    console.log(serialised);
  }
}

export function logSecurityEvent(
  level: SecurityLogLevel,
  event: string,
  fields: Record<string, unknown> = {}
): void {
  emit(level, event, fields);
}

export interface RequestLogContext {
  requestId: string;
  method: string;
  path: string;
  ip: string;
  userAgent?: string | null;
  userId?: string | null;
}

export function requestLogFields(context: RequestLogContext): Record<string, unknown> {
  return {
    requestId: context.requestId,
    method: context.method,
    path: context.path,
    ip: maskIpForLogs(context.ip),
    userId: context.userId ?? undefined,
    userAgent: context.userAgent ? context.userAgent.slice(0, 300) : undefined,
  };
}

/**
 * Alert operators about incidents that need human attention (Redis outage,
 * credential stuffing, brute force). Throttled per key to avoid alert storms.
 */
export function reportSecurityIncident(
  event: string,
  fields: Record<string, unknown> = {},
  options: { throttleKey?: string; throttleMs?: number; severity?: 'warn' | 'error' } = {}
): void {
  emit(options.severity ?? 'error', event, fields);

  const key = options.throttleKey ?? event;
  const now = Date.now();
  const throttleMs = options.throttleMs ?? 60_000;
  if (key === lastAlertKey && now - lastAlertAt < throttleMs) return;
  lastAlertKey = key;
  lastAlertAt = now;

  if (!OBSERVABILITY.alertWebhookUrl) return;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), OBSERVABILITY.alertWebhookTimeoutMs);
  void fetch(OBSERVABILITY.alertWebhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      source: 'zabanyar',
      event,
      timestamp: new Date().toISOString(),
      severity: options.severity ?? 'error',
      fields: redact(fields),
    }),
    signal: controller.signal,
  })
    .catch((error: unknown) => {
      // eslint-disable-next-line no-console
      console.error(
        JSON.stringify({
          timestamp: new Date().toISOString(),
          level: 'error',
          type: 'security',
          event: 'alert_delivery_failed',
          message: error instanceof Error ? error.message : 'unknown',
        })
      );
    })
    .finally(() => clearTimeout(timer));
}

/** Non-reversible identifier for logs (email, API key, etc.). */
export async function hashForLog(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest))
    .slice(0, 12)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}
