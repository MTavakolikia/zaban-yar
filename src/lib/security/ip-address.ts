/**
 * Secure client IP extraction and validation.
 *
 * Rules:
 *  - Never trust the left-most X-Forwarded-For value.
 *  - Only the right-most N hops (N = TRUSTED_PROXY_HOPS) are considered.
 *  - Every candidate is validated and normalised before use.
 *  - Invalid / missing addresses fall back to a shared "unknown" bucket rather
 *    than allowing an attacker to choose an arbitrary key.
 *
 * All functions are Edge-runtime safe (no `node:net`).
 */

export interface ClientIpResult {
  /** Normalised address, or "unknown" when it cannot be trusted. */
  ip: string;
  /** Where the value came from (for diagnostics only). */
  source: 'x-forwarded-for' | 'x-real-ip' | 'none';
}

const IPV4_RE = /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;

function isIpv4(value: string): boolean {
  if (!IPV4_RE.test(value)) return false;
  // Reject leading zeroes (octal ambiguity / parser differentials).
  return value.split('.').every((part) => part === '0' || !part.startsWith('0'));
}

/**
 * Normalise an IPv4 or IPv6 address. Returns null when invalid.
 * IPv6 literals are normalised (compressed, lowercase) by the URL parser.
 */
export function normaliseIp(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let value = raw.trim();
  if (!value) return null;

  // Strip brackets and IPv6 zone identifiers.
  if (value.startsWith('[') && value.endsWith(']')) value = value.slice(1, -1);
  const zoneIndex = value.indexOf('%');
  if (zoneIndex !== -1) value = value.slice(0, zoneIndex);

  if (isIpv4(value)) return value;

  if (!value.includes(':')) return null;

  // URL accepts IPv6 literals and normalises them. It rejects malformed ones.
  try {
    const host = new URL(`http://[${value}]`).hostname;
    if (!host.startsWith('[') || !host.endsWith(']')) return null;
    return host.slice(1, -1).toLowerCase();
  } catch {
    return null;
  }
}

export function isValidIp(value: string): boolean {
  return normaliseIp(value) !== null;
}

function ipv4ToOctets(ip: string): number[] {
  return ip.split('.').map((part) => Number.parseInt(part, 10));
}

function isPrivateIpv4(ip: string): boolean {
  const [a, b] = ipv4ToOctets(ip);
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // loopback
  if (a === 169 && b === 254) return true; // link-local + cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64.0.0/10
  if (a === 192 && b === 0 && ipv4ToOctets(ip)[2] === 0) return true; // 192.0.0.0/24
  if (a === 192 && b === 0 && ipv4ToOctets(ip)[2] === 2) return true; // TEST-NET-1
  if (a === 198 && (b === 18 || b === 19)) return true; // benchmarking
  if (a === 198 && b === 51 && ipv4ToOctets(ip)[2] === 100) return true; // TEST-NET-2
  if (a === 203 && b === 0 && ipv4ToOctets(ip)[2] === 113) return true; // TEST-NET-3
  if (a >= 224) return true; // multicast + reserved + broadcast
  return false;
}

function ipv6ToGroups(ip: string): number[] | null {
  if (ip === '::') return [0, 0, 0, 0, 0, 0, 0, 0];
  const halves = ip.split('::');
  if (halves.length > 2) return null;

  const parseGroups = (part: string): number[] =>
    part
      .split(':')
      .filter((segment) => segment.length > 0)
      .map((segment) => Number.parseInt(segment, 16));

  const head = halves[0] ? parseGroups(halves[0]) : [];
  const tail = halves.length === 2 && halves[1] ? parseGroups(halves[1]) : [];
  if (head.some((n) => Number.isNaN(n) || n < 0 || n > 0xffff)) return null;
  if (tail.some((n) => Number.isNaN(n) || n < 0 || n > 0xffff)) return null;

  if (halves.length === 2) {
    const missing = 8 - head.length - tail.length;
    if (missing < 1) return null;
    return [...head, ...new Array<number>(missing).fill(0), ...tail];
  }
  return head.length === 8 ? head : null;
}

function isPrivateIpv6(ip: string): boolean {
  const groups = ipv6ToGroups(ip);
  if (!groups) return true; // malformed -> treat as unsafe

  // Unspecified / loopback
  if (groups.every((g) => g === 0)) return true;
  if (groups.slice(0, 7).every((g) => g === 0) && groups[7] === 1) return true;

  const first = groups[0];
  if ((first & 0xfe00) === 0xfc00) return true; // unique local fc00::/7
  if ((first & 0xffc0) === 0xfe80) return true; // link local fe80::/10
  if ((first & 0xff00) === 0xff00) return true; // multicast ff00::/8
  if (first === 0x2001 && groups[1] === 0x0db8) return true; // documentation
  if (first === 0x0064 && groups[1] === 0xff9b) return true; // NAT64
  if (first === 0x2002) return true; // 6to4

  // IPv4-mapped ::ffff:a.b.c.d (Normalised by URL as ::ffff:xxxx:yyyy)
  if (
    groups.slice(0, 5).every((g) => g === 0) &&
    groups[5] === 0xffff
  ) {
    const octets = [
      (groups[6] >> 8) & 0xff,
      groups[6] & 0xff,
      (groups[7] >> 8) & 0xff,
      groups[7] & 0xff,
    ];
    return isPrivateIpv4(octets.join('.'));
  }

  return false;
}

/**
 * True for loopback, private, link-local, CGNAT, documentation and multicast
 * ranges. Used by SSRF protection and outbound network policy.
 */
export function isPrivateIp(value: string): boolean {
  const ip = normaliseIp(value);
  if (!ip) return true;
  if (isIpv4(ip)) return isPrivateIpv4(ip);
  return isPrivateIpv6(ip);
}

function pickRightMostTrusted(chain: string[], trustedHops: number): string | null {
  if (trustedHops <= 0 || chain.length === 0) return null;
  // With a single proxy, the client address is appended last (index -1).
  // With N proxies, walk N entries from the right.
  const index = chain.length - trustedHops;
  if (index < 0 || index >= chain.length) {
    // The chain is shorter than expected; the right-most value is still the
    // closest trusted hop's view of the client.
    return normaliseIp(chain[chain.length - 1]);
  }
  return normaliseIp(chain[index]);
}

export function getClientIp(
  request: Pick<Request, 'headers'>,
  trustedHops: number
): ClientIpResult {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const chain = forwarded
      .split(',')
      .map((part) => part.trim())
      .filter((part) => part.length > 0);
    const candidate = pickRightMostTrusted(chain, trustedHops);
    if (candidate) return { ip: candidate, source: 'x-forwarded-for' };
  }

  const realIp = normaliseIp(request.headers.get('x-real-ip'));
  if (realIp && trustedHops > 0) {
    return { ip: realIp, source: 'x-real-ip' };
  }

  return { ip: 'unknown', source: 'none' };
}

/**
 * Non-reversible display form for logs (keeps operational value, limits PII).
 */
export function maskIpForLogs(ip: string): string {
  const normalised = normaliseIp(ip);
  if (!normalised) return 'unknown';
  if (isIpv4(normalised)) {
    const parts = normalised.split('.');
    return `${parts[0]}.${parts[1]}.${parts[2]}.0`;
  }
  const groups = ipv6ToGroups(normalised);
  if (!groups) return 'unknown';
  return groups
    .slice(0, 3)
    .map((group) => group.toString(16))
    .join(':') + '::';
}

/** Stable bucket key for IPv6 privacy addresses (keeps /64 networks together). */
export function ipRateLimitKey(ip: string): string {
  const normalised = normaliseIp(ip);
  if (!normalised) return 'unknown';
  if (isIpv4(normalised)) return `v4:${normalised}`;
  const groups = ipv6ToGroups(normalised);
  if (!groups) return 'unknown';
  return `v6:${groups
    .slice(0, 4)
    .map((group) => group.toString(16).padStart(4, '0'))
    .join(':')}`;
}
