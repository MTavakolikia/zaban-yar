/**
 * Server-only SSRF protection for outbound HTTP(S) requests.
 *
 * Applies:
 *  - protocol allow-list (HTTPS by default)
 *  - credential rejection
 *  - hostname block-list (localhost, metadata services)
 *  - DNS resolution + private/reserved IP rejection
 *  - DNS pinning (prevents rebinding between validation and connect)
 *  - manual redirect validation (no redirect-based bypass)
 *  - connect/response timeouts and response size caps
 */

import { lookup } from 'node:dns/promises';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { isIP } from 'node:net';
import { LIMITS, IS_PRODUCTION } from './config';
import { isPrivateIp } from './ip-address';
import { SsrfError } from './errors/security-errors';

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'metadata',
  'metadata.google.internal',
  'metadata.google.internal.',
  'instance-data',
  'instance-data.ec2.internal',
  '169.254.169.254',
]);

export interface SafeUrlOptions {
  allowedProtocols?: readonly string[];
  allowedPorts?: readonly number[];
  allowHttpInDevelopment?: boolean;
  maxRedirects?: number;
}

function defaultProtocols(): readonly string[] {
  return IS_PRODUCTION ? ['https:'] : ['https:', 'http:'];
}

function assertHostname(hostname: string): void {
  const normalised = hostname.toLowerCase().replace(/\.$/, '');
  if (BLOCKED_HOSTNAMES.has(normalised)) {
    throw new SsrfError('Destination host is blocked');
  }
  if (normalised.endsWith('.localhost') || normalised.endsWith('.internal')) {
    throw new SsrfError('Destination host is blocked');
  }
  if (isIP(normalised) && isPrivateIp(normalised)) {
    throw new SsrfError('Destination address is in a private or reserved range');
  }
}

export interface ResolvedDestination {
  url: URL;
  address: string;
  family: 4 | 6;
}

/**
 * Validate a URL and resolve it to a pinned public IP address.
 */
export async function assertSafeOutboundUrl(
  raw: string | URL,
  options: SafeUrlOptions = {}
): Promise<ResolvedDestination> {
  let url: URL;
  try {
    url = raw instanceof URL ? new URL(raw.toString()) : new URL(raw);
  } catch {
    throw new SsrfError('Invalid destination URL');
  }

  const protocols = options.allowedProtocols ?? defaultProtocols();
  if (!protocols.includes(url.protocol)) {
    throw new SsrfError(`Protocol ${url.protocol} is not allowed`);
  }
  if (url.username || url.password) {
    throw new SsrfError('Credentials in destination URLs are not allowed');
  }

  const allowedPorts = options.allowedPorts ??
    (url.protocol === 'https:' ? [443] : url.protocol === 'http:' ? [80] : []);
  const port = url.port ? Number.parseInt(url.port, 10) : url.protocol === 'https:' ? 443 : 80;
  if (allowedPorts.length > 0 && !allowedPorts.includes(port)) {
    throw new SsrfError('Destination port is not allowed');
  }

  assertHostname(url.hostname);

  if (isIP(url.hostname)) {
    const ip = url.hostname;
    if (isPrivateIp(ip)) throw new SsrfError('Destination address is not allowed');
    return { url, address: ip, family: isIP(ip) === 6 ? 6 : 4 };
  }

  let addresses: Array<{ address: string; family: number }>;
  try {
    addresses = await lookup(url.hostname, { all: true, verbatim: true });
  } catch {
    throw new SsrfError('Destination hostname could not be resolved');
  }
  if (addresses.length === 0) throw new SsrfError('Destination hostname could not be resolved');

  for (const entry of addresses) {
    if (isPrivateIp(entry.address)) {
      throw new SsrfError('Destination resolves to a private or reserved address');
    }
  }
  const chosen = addresses[0];
  return {
    url,
    address: chosen.address,
    family: chosen.family === 6 ? 6 : 4,
  };
}

export interface SafeFetchInit {
  method?: string;
  headers?: Record<string, string>;
  body?: string | Uint8Array;
  timeoutMs?: number;
  maxBytes?: number;
  maxRedirects?: number;
}

export interface SafeFetchResponse {
  status: number;
  headers: Record<string, string | string[] | undefined>;
  body: Buffer;
  finalUrl: string;
}

async function singleRequest(
  destination: ResolvedDestination,
  init: SafeFetchInit
): Promise<{ status: number; headers: Record<string, string | string[] | undefined>; body: Buffer }> {
  const { url, address, family } = destination;
  const requestFn = url.protocol === 'https:' ? httpsRequest : httpRequest;
  const timeoutMs = init.timeoutMs ?? LIMITS.outboundTimeoutMs;
  const maxBytes = init.maxBytes ?? LIMITS.outboundBytes;

  return new Promise((resolve, reject) => {
    const req = requestFn(
      {
        protocol: url.protocol,
        hostname: url.hostname,
        servername: url.protocol === 'https:' ? url.hostname : undefined,
        port: url.port || (url.protocol === 'https:' ? 443 : 80),
        path: `${url.pathname}${url.search}`,
        method: init.method ?? 'GET',
        headers: {
          Accept: 'application/json, text/plain;q=0.9, */*;q=0.1',
          'User-Agent': 'ZabanYar-Integration/1.0',
          ...init.headers,
        },
        // DNS pinning: connect to the validated address only.
        lookup: (_hostname, _options, callback) => {
          callback(null, address, family);
        },
      },
      (response) => {
        const chunks: Buffer[] = [];
        let total = 0;
        response.on('data', (chunk: Buffer) => {
          total += chunk.length;
          if (total > maxBytes) {
            response.destroy(new Error('Response body exceeded the configured limit'));
            return;
          }
          chunks.push(chunk);
        });
        response.on('end', () => {
          resolve({
            status: response.statusCode ?? 0,
            headers: response.headers,
            body: Buffer.concat(chunks),
          });
        });
        response.on('error', reject);
      }
    );

    req.setTimeout(timeoutMs, () => {
      req.destroy(new Error('Outbound request timed out'));
    });
    req.on('error', reject);

    if (init.body) {
      req.write(init.body);
    }
    req.end();
  });
}

/**
 * Fetch an external resource with SSRF protections. Redirects are followed
 * manually and every hop is re-validated and DNS-pinned.
 */
export async function safeFetch(rawUrl: string, init: SafeFetchInit = {}): Promise<SafeFetchResponse> {
  const maxRedirects = init.maxRedirects ?? 3;
  let current = await assertSafeOutboundUrl(rawUrl);

  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    const response = await singleRequest(current, init);
    const location = response.headers.location;
    if (
      response.status >= 300 &&
      response.status < 400 &&
      typeof location === 'string' &&
      location.length > 0
    ) {
      const nextUrl = new URL(location, current.url).toString();
      current = await assertSafeOutboundUrl(nextUrl);
      continue;
    }
    return { ...response, finalUrl: current.url.toString() };
  }

  throw new SsrfError('Too many redirects');
}
