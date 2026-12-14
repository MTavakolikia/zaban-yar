/**
 * Security error primitives shared by the HTTP guards, authorization layer,
 * and route handlers.
 */

export type SecurityErrorCode =
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'RATE_LIMITED'
  | 'INVALID_ORIGIN'
  | 'INVALID_REQUEST'
  | 'PAYLOAD_TOO_LARGE'
  | 'UNSUPPORTED_MEDIA_TYPE'
  | 'METHOD_NOT_ALLOWED'
  | 'NOT_FOUND'
  | 'SSRF_BLOCKED'
  | 'UNSAFE_URL'
  | 'SERVICE_UNAVAILABLE'
  | 'INTERNAL_ERROR';

export interface SecurityErrorOptions {
  status?: number;
  code?: SecurityErrorCode;
  details?: unknown;
  headers?: Record<string, string>;
  expose?: boolean;
}

export class SecurityError extends Error {
  readonly status: number;
  readonly code: SecurityErrorCode;
  readonly details?: unknown;
  readonly headers?: Record<string, string>;
  readonly expose: boolean;

  constructor(message: string, options: SecurityErrorOptions = {}) {
    super(message);
    this.name = 'SecurityError';
    this.status = options.status ?? 400;
    this.code = options.code ?? 'INVALID_REQUEST';
    this.details = options.details;
    this.headers = options.headers;
    this.expose = options.expose ?? true;
  }
}

export class UnauthorizedError extends SecurityError {
  constructor(message = 'Authentication required') {
    super(message, { status: 401, code: 'UNAUTHORIZED' });
  }
}

export class ForbiddenError extends SecurityError {
  constructor(message = 'You do not have permission to perform this action') {
    super(message, { status: 403, code: 'FORBIDDEN' });
  }
}

export class RateLimitError extends SecurityError {
  constructor(
    message = 'Too many requests. Please try again later.',
    public readonly retryAfterSeconds = 60,
    headers: Record<string, string> = {}
  ) {
    super(message, {
      status: 429,
      code: 'RATE_LIMITED',
      headers: { 'Retry-After': String(retryAfterSeconds), ...headers },
    });
    this.name = 'RateLimitError';
  }
}

export class ValidationError extends SecurityError {
  constructor(message = 'Invalid request payload', details?: unknown) {
    super(message, { status: 400, code: 'INVALID_REQUEST', details });
  }
}

export class PayloadTooLargeError extends SecurityError {
  constructor(message = 'Request body is too large') {
    super(message, { status: 413, code: 'PAYLOAD_TOO_LARGE' });
  }
}

export class CsrfError extends SecurityError {
  constructor(message = 'Cross-origin request rejected') {
    super(message, { status: 403, code: 'INVALID_ORIGIN' });
  }
}

export class SsrfError extends SecurityError {
  constructor(message = 'Destination URL is not allowed') {
    super(message, { status: 400, code: 'SSRF_BLOCKED' });
  }
}

export class ServiceUnavailableError extends SecurityError {
  constructor(message = 'Service temporarily unavailable. Please retry shortly.') {
    super(message, { status: 503, code: 'SERVICE_UNAVAILABLE' });
  }
}
