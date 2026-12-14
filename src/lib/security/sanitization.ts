/**
 * Output encoding, URL validation, and safe JSON-LD serialisation.
 * Edge-safe and usable from both client and server components.
 */

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const DANGEROUS_SCHEMES = new Set([
  'javascript:',
  'data:',
  'vbscript:',
  'file:',
  'blob:',
  'filesystem:',
]);

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);
}

export function sanitizePlainText(value: unknown, maxLength = 1000): string {
  if (typeof value !== 'string') return '';
  return value
    .normalize('NFKC')
    .replace(CONTROL_CHARS_RE, '')
    .trim()
    .slice(0, maxLength);
}

export function normaliseEmail(value: unknown): string {
  return sanitizePlainText(value, 254).toLowerCase();
}

export interface SafeUrlOptions {
  allowRelative?: boolean;
  allowMailto?: boolean;
  allowTel?: boolean;
  allowedProtocols?: readonly string[];
  maxLength?: number;
}

export function isSafeUrl(value: unknown, options: SafeUrlOptions = {}): boolean {
  if (typeof value !== 'string') return false;
  const raw = value.trim();
  if (!raw) return false;
  if (raw.length > (options.maxLength ?? 2048)) return false;
  if (CONTROL_CHARS_RE.test(raw)) return false;
  CONTROL_CHARS_RE.lastIndex = 0;

  const lower = raw.toLowerCase();

  if (options.allowRelative !== false && (raw.startsWith('/') || raw.startsWith('#'))) {
    // Protocol-relative URLs (//evil.example) are not "relative" for our purposes.
    if (raw.startsWith('//') || raw.startsWith('/\\')) return false;
    return true;
  }

  if (lower.startsWith('mailto:')) return options.allowMailto === true;
  if (lower.startsWith('tel:')) return options.allowTel === true;

  for (const scheme of DANGEROUS_SCHEMES) {
    if (lower.startsWith(scheme)) return false;
  }

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }

  const allowed = options.allowedProtocols ?? ['https:', 'http:'];
  if (!allowed.includes(url.protocol)) return false;
  if (url.username || url.password) return false;
  return true;
}

/**
 * Only allow internal absolute paths for post-login redirects.
 * Blocks //evil.com, /\evil.com, javascript:, CRLF injection.
 */
export function sanitizeRedirectPath(value: string | null | undefined, fallback = '/dashboard'): string {
  if (!value) return fallback;
  const raw = value.trim();
  if (!raw.startsWith('/')) return fallback;
  if (raw.startsWith('//') || raw.startsWith('/\\')) return fallback;
  if (raw.includes('\\') || raw.includes('\r') || raw.includes('\n')) return fallback;
  if (raw.length > 512) return fallback;
  // Disallow encoded protocol-relative / scheme tricks.
  const decoded = (() => {
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  })();
  if (decoded.startsWith('//') || /^[a-z][a-z0-9+.-]*:/i.test(decoded)) return fallback;
  return raw;
}

/**
 * Serialise JSON for embedding in an HTML <script> element.
 * Escapes `<`, `>`, `&`, JS line separators and the closing script sequence.
 */
export function safeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/** Safe for use in an HTML attribute / text node. */
export function encodeForHtml(value: string): string {
  return escapeHtml(value);
}
