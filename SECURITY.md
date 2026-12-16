# Security Policy & Architecture

This document describes the security model of ZabanYar, the controls that are
implemented in this repository, and the rules contributors must follow.

It is written to be verifiable: every control below maps to code in this
repository. Controls that are operational (TLS, WAF, backups, key management)
are documented in [`SECURITY_DEPLOYMENT.md`](./SECURITY_DEPLOYMENT.md).

---

## 1. Reporting a vulnerability

- **Do not open a public issue for security problems.**
- Email the maintainers at `security@zabanyar.com` with:
  - affected component/endpoint,
  - reproduction steps or PoC,
  - impact assessment,
  - your preferred contact for follow-up.
- We aim to acknowledge within 72 hours and to provide a remediation timeline
  within 7 days.
- Please allow a reasonable disclosure window before publishing details.

Never include real user data, credentials, or production database dumps in a
report.

---

## 2. Trust boundaries

| Boundary | Trusted side | Controls |
| --- | --- | --- |
| Browser → Next.js | Server | Signed HttpOnly session cookie, CSRF/origin checks, CSP, security headers, Zod validation, body-size caps, rate limiting |
| Client components → API routes | API route handlers | Server-side authentication + authorization on every sensitive handler; the client is never trusted for identity or role |
| API → database | Prisma | Parameterised queries only (no raw SQL); least-privilege credentials |
| Server → external providers | `safeFetch` | SSRF protections: HTTPS-only in production, DNS resolution + private-IP blocking, DNS pinning, manual redirect validation, timeouts, response-size caps |
| Rich CMS content → public HTML | Sanitised HTML | `sanitize-html` allow-list applied before `dangerouslySetInnerHTML`; CSP as defence in depth |

The browser is treated as hostile. localStorage is never used for
authentication tokens.

---

## 3. Authentication

### 3.1 Session tokens

Implementation: `src/lib/security/session.ts`.

- Format: `v1.<base64url(payload)>.<base64url(HMAC-SHA256)>`.
- Signed with `SESSION_SECRET` (≥32 chars, required in production; the server
  refuses to start without it — see `src/instrumentation.ts`).
- Verification uses Web Crypto (`crypto.subtle`), so the same code runs in Node
  route handlers and Edge middleware.
- Claims: `sub` (user id), `role`, `sid` (random session id), `iat`, `exp`, `v`.
- Rejects tampered payloads, expired tokens, tokens with an implausible `iat`
  or lifetime, and oversized tokens.
- Supports `SESSION_SECRET_PREVIOUS` for zero-downtime secret rotation.
- The previous implementation accepted **unsigned** base64 JSON or a raw user
  ID; that path has been removed (regression test:
  `tests/security/session.test.ts`).

### 3.2 Cookie

- Name: `__session`.
- `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` in production/HTTPS.
- Written only by the server (`/api/auth/login`, `/api/auth/register`,
  `/api/auth/logout`).
- The client store (`src/stores/index.ts`) never writes or reads the token; it
  re-hydrates the public profile from `/api/auth/session`.

### 3.3 Passwords

Implementation: `src/lib/security/password.ts`.

- Node `crypto.scrypt` (memory-hard KDF, OWASP-acceptable when Argon2id is not
  available) with per-password random salt and bounded parameters.
- Constant-time comparison (`timingSafeEqual`).
- Login performs a dummy verification for unknown/disabled accounts to reduce
  timing-based account enumeration.
- Policy: minimum 10 characters (configurable), maximum 128, at least three of
  lowercase/uppercase/digit/symbol, rejected repetitive passwords.
- New registrations receive a `STUDENT` role; roles are never accepted from
  client input.

### 3.4 Brute force / credential stuffing

- `/api/auth/login` is limited by **IP + hashed account identifier** (5 attempts
  per 15 minutes by default, fail-closed).
- `/api/auth/register` is limited per IP (5/hour, fail-closed).
- Exceeding a limit triggers progressive `Retry-After` backoff.
- Successful and failed logins are written to the audit log and structured
  security logs.

### 3.5 Development demo login

Only available when **all** of the following are true:

1. `NODE_ENV !== 'production'`,
2. `ZABANYAR_ALLOW_DEV_BYPASS=true`,
3. the account is an `@zabanyar.com` seed account with no password hash,
4. the submitted password equals `ZABANYAR_DEV_PASSWORD` (default
   `demo-password`).

The production environment check is compile-time/runtime enforced by
`AUTH.devBypass`; it cannot be enabled in production even if the env var is set.

---

## 4. Authorization

Implementation: `src/lib/security/authorization.ts` (re-exported by
`src/lib/auth.ts`).

- `getSessionUser()` verifies the signed token **and re-loads the user from the
  database**, rejecting deleted/deactivated accounts (session revocation).
- `requireAuth()`, `requireAdmin()`, `requireRole()`, `requirePermission()` throw
  typed `SecurityError`s that handlers convert into 401/403 responses.
- Ownership/IDOR checks use `assertOwnershipOrAdmin()` or explicit user-scoped
  Prisma `where` clauses.
- Role assignments are read from `UserRoleAssignment`; a user cannot escalate
  their own role through profile or API payloads.
- Middleware only performs coarse checks (valid signed cookie for
  `/dashboard/*`). It is **never** the sole authorization boundary.

Known limitation: many dashboard pages are client components. They rely on the
APIs for enforcement; unauthorized users may still load the empty page shell.
Sensitive data never leaves the server without an authenticated, authorized API
call.

---

## 5. CSRF and CORS

Implementation: `src/lib/security/csrf.ts`, `src/lib/security/cors.ts`,
`src/middleware.ts`, and `guardApiRequest()`.

- Unsafe methods (`POST`, `PUT`, `PATCH`, `DELETE`) must present an allowed
  `Origin`, or a non-cross-site `Sec-Fetch-Site`, or an allowed `Referer`.
- Requests carrying a session cookie with no origin evidence are rejected.
- Origin comparison is exact after normalisation (no substring/prefix checks).
- Cookies are `SameSite=Lax`; no cross-site credentialed CORS is enabled by
  default.
- `Access-Control-Allow-Origin` is only emitted for origins in
  `ALLOWED_ORIGINS`, never `*` together with credentials.

---

## 6. Cross-site scripting (XSS)

- React escapes text by default. `dangerouslySetInnerHTML` is limited to:
  - the theme bootstrap script (static, nonce-protected),
  - JSON-LD blocks (serialised with `safeJsonLd`, which escapes `<`, `>`, `&`,
    U+2028/U+2029),
  - CMS article bodies.
- CMS article HTML is sanitised at the trust boundary with a strict allow-list
  (`src/lib/security/sanitize-html.ts`): no `<script>`, `<iframe>`, event
  handlers, `style`, or `javascript:` URLs. Links get
  `rel="noopener noreferrer nofollow"`.
- User-generated comments are stored as plain text and stripped of control
  characters/markup.
- CSP is nonce-based (`src/lib/security/headers.ts`):
  - `script-src 'self' 'nonce-…' 'strict-dynamic'`
  - `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'none'`,
    `form-action 'self'`.
  - `unsafe-eval` is only added in development (Next.js HMR requirement).

---

## 7. SQL injection / ORM

- All database access uses Prisma's typed query builder. No `$queryRawUnsafe`,
  string-concatenated SQL, or `eval` exists in `src/`.
- User input is validated with Zod and never interpolated into query fragments.
- Sort/order fields are allow-listed where used.

## 8. SSRF, path traversal, command injection

- `src/lib/security/ssrf.ts` provides `assertSafeOutboundUrl()` and
  `safeFetch()`:
  - production allows HTTPS only,
  - rejects credentials in URLs, localhost/metadata hostnames, private,
    loopback, link-local, CGNAT, documentation and multicast addresses,
  - resolves DNS and **pins** the connection to the validated IP (anti-rebinding),
  - follows redirects manually, re-validating and re-pinning each hop,
  - enforces connect/response timeouts and a maximum response size.
- No endpoint currently accepts arbitrary outbound URLs. When adding one, use
  `safeFetch` — never global `fetch` with user input.
- Uploaded/static file paths are not derived from raw user input. Filenames
  must be generated server-side (UUID) and stored outside the web root or in
  object storage.
- No `child_process`, `exec`, `spawn`, or shell invocation exists in the
  application code. If a future feature needs one, it must use argument arrays
  and an allow-list, never a shell string.

## 9. Rate limiting

See [`docs/RATE_LIMITING.md`](./docs/RATE_LIMITING.md) for the full policy
table. Summary:

- Redis-backed sliding/fixed-window counters with atomic Lua scripts.
- Multi-dimensional keys: IP, user, hashed account, session, global.
- Payloads: `429`, `Retry-After`, `RateLimit-*` headers.
- Sensitive policies fail **closed** when Redis is unavailable; others degrade
  to a conservative per-instance limit and emit an alert.

## 10. Input validation and resource limits

- Zod schemas on every JSON body introduced by this hardening work; unknown
  fields are rejected where schemas are `.strict()`.
- Content-Type must be `application/json` for JSON endpoints.
- Byte limits enforced from `Content-Length` **and** by counting streamed bytes.
- JSON nesting depth is capped (12 levels).
- URL length and query-parameter count are capped.
- Pagination is bounded (`limit ≤ 50`, `page ≤ 1000`).
- In-process concurrency gates bound password hashing, expensive provider calls
  and total concurrent API work; saturation returns `503` rather than exhausting
  the event loop.

## 11. Security headers

Set both in `next.config.ts` (all responses) and per-request in middleware
(HTML documents):

- `Content-Security-Policy` (nonce-based)
- `Strict-Transport-Security` (production only)
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY` + `frame-ancestors 'none'`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` (camera/mic/geolocation/payment/USB/etc. disabled)
- `Cross-Origin-Opener-Policy: same-origin`
- `Cross-Origin-Resource-Policy: same-origin`
- `X-DNS-Prefetch-Control: off`
- `X-Permitted-Cross-Domain-Policies: none`
- `X-Powered-By` removed (`poweredByHeader: false`)

## 12. Error handling and information disclosure

- API errors return `{ error, code, requestId }`. Stack traces, Prisma errors,
  SQL, file paths and secrets are never returned to clients.
- Security-relevant failures are logged as structured JSON with sensitive keys
  redacted (`password`, `token`, `cookie`, `authorization`, `secret`, …).
- IP addresses are masked in logs; account identifiers are hashed.

## 13. Secrets management

- No credentials are hard-coded. `src/lib/db.ts` now reads `DATABASE_URL` from
  the environment only.
- `.env` is git-ignored; `.env.example` contains placeholders only.
- Production startup fails if `SESSION_SECRET`, `DATABASE_URL` are missing or if
  the session secret is still the example value.
- A production PostgreSQL credential was previously committed in
  `src/lib/db.ts`. It must be considered compromised: rotate it, audit database
  access, and purge it from VCS history (see `SECURITY_DEPLOYMENT.md` §7).

## 14. Dependency security

- `npm audit` is expected to report **0 known vulnerabilities**. Run
  `npm run audit:prod` in CI.
- Unused/abandoned packages were removed (`next-auth`, `next-intl`,
  `@mdxeditor/editor`, `z-ai-web-dev-sdk`, `react-syntax-highlighter`).
- `next`, `react`, `zod`, `sharp` and `ioredis` were upgraded to patched
  releases.
- A `package.json` override pins the transitive Prisma CLI dependency
  `effect` to a patched 3.22.x release (GHSA-7589-6fvf-x4pw, ReDoS in
  `Schema.TemplateLiteral`). Remove the override once `@prisma/config`
  depends on a patched version.
- `sanitize-html` is pinned to `>=2.18.2` (URI-scheme and mutation-XSS fixes).
- `npm audit --audit-level=high` runs on every push/PR via
  `.github/workflows/security.yml`, together with type-check, security tests
  and a production build. A gitleaks job scans for committed secrets.
- Dependabot/Renovate should be enabled with a short review SLA for critical
  advisories.

## 15. Contributor rules

1. Never trust the client for identity, role, price, ownership, or status.
2. Every new API route must:
   - call `guardApiRequest(request, '<policy>')`,
   - verify authentication/authorization server-side,
   - validate the body with Zod (`readJson`) and cap its size,
   - return `securityErrorResponse()`/typed errors rather than raw exceptions.
3. Never introduce `dangerouslySetInnerHTML` without sanitisation + a comment
   explaining why it is safe.
4. Never use `fetch(userSuppliedUrl)`; use `safeFetch`.
5. Never read/write auth tokens in `localStorage`.
6. Add or update tests in `tests/security/` for security-relevant changes.
7. Run `npm run type-check`, `npm test`, `npm run lint`, `npm run build`, and
   `npm audit` before opening a PR.
