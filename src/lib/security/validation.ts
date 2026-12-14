/**
 * Request validation helpers built on Zod.
 *
 * Every JSON body is:
 *  - content-type checked
 *  - length checked before parsing (Content-Length + streamed byte count)
 *  - parsed as JSON with a bounded depth/size
 *  - validated against an explicit schema (no mass assignment)
 */

import { z } from 'zod';
import { LIMITS } from './config';
import {
  PayloadTooLargeError,
  SecurityError,
  ValidationError,
} from './errors/security-errors';

const MAX_JSON_DEPTH = 12;

export interface ReadJsonOptions {
  maxBytes?: number;
  requireJsonContentType?: boolean;
}

function checkDeclaredLength(request: Request, maxBytes: number): void {
  const header = request.headers.get('content-length');
  if (!header) return;
  const declared = Number.parseInt(header, 10);
  if (Number.isFinite(declared) && declared > maxBytes) {
    throw new PayloadTooLargeError();
  }
}

export async function readBodyWithLimit(request: Request, maxBytes: number): Promise<string> {
  checkDeclaredLength(request, maxBytes);

  if (!request.body) return '';

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => undefined);
        throw new PayloadTooLargeError();
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock?.();
  }

  const combined = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(combined);
}

function measureDepth(value: unknown, depth = 0): number {
  if (depth > MAX_JSON_DEPTH) return depth;
  if (Array.isArray(value)) {
    return value.reduce<number>((max, entry) => Math.max(max, measureDepth(entry, depth + 1)), depth);
  }
  if (value && typeof value === 'object') {
    return Object.values(value as Record<string, unknown>).reduce<number>(
      (max, entry) => Math.max(max, measureDepth(entry, depth + 1)),
      depth
    );
  }
  return depth;
}

export function assertJsonDepth(value: unknown): void {
  if (measureDepth(value) > MAX_JSON_DEPTH) {
    throw new ValidationError('Request payload is nested too deeply');
  }
}

function zodDetails(error: z.ZodError): Array<{ path: string; message: string }> {
  return error.issues.slice(0, 20).map((issue) => ({
    path: issue.path.join('.') || '_',
    message: issue.message,
  }));
}

export async function readJson<T extends z.ZodType>(
  request: Request,
  schema: T,
  options: ReadJsonOptions = {}
): Promise<z.infer<T>> {
  const maxBytes = options.maxBytes ?? LIMITS.bodyBytes.write;
  const contentType = request.headers.get('content-type') ?? '';
  if (options.requireJsonContentType !== false && !contentType.toLowerCase().includes('application/json')) {
    throw new SecurityError('Content-Type must be application/json', {
      status: 415,
      code: 'UNSUPPORTED_MEDIA_TYPE',
    });
  }

  const text = await readBodyWithLimit(request, maxBytes);
  if (!text.trim()) {
    throw new ValidationError('Request body is required');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new ValidationError('Malformed JSON payload');
  }
  assertJsonDepth(parsed);

  const result = schema.safeParse(parsed);
  if (!result.success) {
    throw new ValidationError('Invalid request payload', zodDetails(result.error));
  }
  return result.data;
}

export function parseQuery<T extends z.ZodType>(url: string, schema: T): z.infer<T> {
  const params = new URL(url).searchParams;
  const object: Record<string, string | string[]> = {};
  for (const key of new Set(params.keys())) {
    const values = params.getAll(key);
    object[key] = values.length > 1 ? values : values[0];
  }
  const result = schema.safeParse(object);
  if (!result.success) {
    throw new ValidationError('Invalid query parameters', zodDetails(result.error));
  }
  return result.data;
}

export function assertRequestShape(request: Request): void {
  const url = request.url;
  if (url.length > LIMITS.urlLength) {
    throw new SecurityError('Request URL is too long', { status: 414, code: 'INVALID_REQUEST' });
  }
  const params = new URL(url).searchParams;
  let count = 0;
  for (const _key of params.keys()) {
    count += 1;
    if (count > LIMITS.queryParams) {
      throw new SecurityError('Too many query parameters', { status: 400, code: 'INVALID_REQUEST' });
    }
  }
}

/** Common reusable primitives. */
export const commonSchemas = {
  id: z.string().trim().min(1).max(128),
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(8).max(128),
  name: z.string().trim().min(2).max(50),
  shortText: z.string().trim().min(1).max(200),
  longText: z.string().trim().min(1).max(5000),
  pagination: z.object({
    page: z.coerce.number().int().min(1).max(LIMITS.pagination.maxPage).default(1),
    limit: z.coerce.number().int().min(1).max(LIMITS.pagination.maxLimit).default(LIMITS.pagination.defaultLimit),
  }),
};

export function paginationFrom(url: string): { page: number; limit: number; skip: number } {
  const { page, limit } = parseQuery(url, commonSchemas.pagination);
  return { page, limit, skip: (page - 1) * limit };
}
