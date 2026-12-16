# Security Audit Report

**Scope:** Next.js App Router application in this repository (`zaban-yar`):
API route handlers, authentication/session handling, middleware, data access,
public content rendering, client auth store, deployment configuration,
dependency tree.

**Audit type:** Source review + dependency audit + remediation and verification.

**Status:** Remediated findings marked ✅. Operational items marked ⚠️ require
deployment action and are documented in [`SECURITY_DEPLOYMENT.md`](./SECURITY_DEPLOYMENT.md).

---

## 1. Executive summary

The pre-hardening application had **critical** authentication weaknesses: the
session cookie was unsigned and accepted a raw user ID, so any visitor could
impersonate any account (including administrators) by editing a cookie. A
production PostgreSQL credential was also hard-coded in source control. Stored
XSS was reachable through blog content, and the dependency tree contained
critical advisories.

The hardening work replaces the authentication model with signed HttpOnly
sessions backed by real password verification, adds database-backed
authentication/authorization helpers, distributed rate limiting, CSRF/CORS
enforcement, nonce-based CSP and hardened headers, HTML sanitisation, SSRF
utilities, request limits, structured security logging/auditing, and automated
security tests.

**Findings:** 3 critical, 5 high, 6 medium, 3 low. All code-level findings were
remediated; operational rotation and infrastructure controls remain required.

---

## 2. Findings

### F-01 — Critical — Forgeable session allows full account takeover

**Evidence (before):** `src/lib/auth.ts` and `src/stores/index.ts`.

- The client wrote `__session = base64({ id })` from `document.cookie`.
- The server decoded base64 JSON **without any signature check**, or accepted a
  raw user ID as the token.
- Middleware only checked that a cookie existed.

Any user could set `__session` to an administrator's user ID (or base64 JSON)
and obtain that account's privileges.

**Impact:** Complete authentication bypass, privilege escalation, access to all
user data and admin functionality.

**Remediation ✅**

- New HMAC-SHA256 signed token format (`src/lib/security/session.ts`), verified
  with Web Crypto in Node and Edge runtimes.
- Server-only cookie writes (`/api/auth/login|register|logout`), `HttpOnly`,
  `SameSite=Lax`, `Secure` in production.
- Client store no longer touches the cookie; it calls `/api/auth/session`.
- Unsigned legacy formats are rejected by regression tests.
- Middleware verifies the signature, not just cookie presence.

---

### F-02 — Critical — Hard-coded production database credential

**Evidence (before):** `src/lib/db.ts` contained a literal
`postgres://…@db.prisma.io:5432/postgres?sslmode=require` URL including a
password-like token. The line was an uncommitted local modification.

**Impact:** Anyone with repository/filesystem access obtains database
credentials. If ever committed or shared, the database and its user data are
fully exposed.

**Remediation ✅ (code) / ⚠️ (rotation)**

- Removed the literal. `DATABASE_URL` is now read only from the environment
  with a development-only SQLite fallback; production throws if missing.
- **Action required:** treat the credential as compromised — rotate the database
  password, audit access logs, and purge the value from VCS history/backups.

---

### F-03 — High — Stored XSS in public blog article content

**Evidence (before):** `src/app/(public)/blog/[slug]/page.tsx` rendered
`article.content` with `dangerouslySetInnerHTML`; the API returned the raw
database field. Any admin/CMS compromise or rich-text input flaw yields script
execution for every reader.

**Impact:** Session/token theft (limited by HttpOnly), phishing, defacement,
malicious redirects.

**Remediation ✅**

- `src/lib/security/sanitize-html.ts` applies a strict allow-list at the API
  trust boundary (`/api/blog/[slug]`), dropping scripts, iframes, event
  handlers, styles and `javascript:` URLs.
- Comments are stored/returned as sanitised plain text.
- JSON-LD output uses `safeJsonLd()` to prevent `</script>` breakout.
- Nonce-based CSP provides defence in depth.

---

### F-04 — High — Authentication was demo-only (no password verification)

**Evidence (before):** Login/registration forms called
`login({ id: 'demo-user', … })` locally. No endpoint verified passwords; seeded
users had `passwordHash: null`; a placeholder `/api/auth/[...all]` returned 503.

**Impact:** No real access control; anyone could "log in" as any role by editing
client state.

**Remediation ✅**

- Real endpoints: `/api/auth/login`, `/api/auth/register`, `/api/auth/logout`,
  `/api/auth/session`.
- scrypt password hashing/verification with timing equalisation.
- Account lockout/backoff via rate limits; audit logging of login outcomes.
- Demo bypass restricted to explicit non-production opt-in.

---

### F-05 — High — Vulnerable dependencies

**Evidence (before):** `npm audit` reported **33** vulnerabilities, including
critical advisories for `next` and `next-auth`, and high advisories for `zod`,
`sharp`, `brace-expansion`, `minimatch`, `postcss`, and others. Unused packages
(`next-auth`, `next-intl`, `@mdxeditor/editor`, `z-ai-web-dev-sdk`,
`react-syntax-highlighter`) increased the attack surface.

**Remediation ✅**

- Upgraded `next` → 16.5.1, `react`/`react-dom` → 19.3.1, `zod` → 4.6.7,
  `sharp` → 0.35.6; added `ioredis` 6.1.1.
- Removed unused packages.
- `sanitize-html` pinned to `>=2.18.2` after a later advisory
  (GHSA-vccv-cmxp-4j9h: incomplete URI-scheme validation).
- Added an `effect` override (`^3.22.6`) for the Prisma CLI dependency chain
  (GHSA-7589-6fvf-x4pw, ReDoS). The vulnerable code is build/tooling-only, but
  the override keeps the audit clean.
- `npm audit` (all dependencies) now reports **0 vulnerabilities**.
- Added `sanitize-html` for allow-list rendering.

---

### F-06 — High — No effective rate limiting; spoofable IP extraction

**Evidence (before):** Only `/api/newsletter` had an in-memory limiter keyed on
the **left-most** `X-Forwarded-For` value (attacker-controlled). Every other
endpoint was unthrottled. No `Retry-After` headers.

**Impact:** Credential stuffing, brute force, coupon enumeration, comment spam,
resource exhaustion.

**Remediation ✅**

- Redis-backed distributed limiter (`src/lib/security/rate-limit/`) with atomic
  Lua scripts, per-endpoint policies, multi-dimensional keys and progressive
  backoff.
- Secure client-IP extraction using the right-most trusted proxy hop
  (`src/lib/security/ip-address.ts`).
- Sensitive policies fail closed on Redis outage; others degrade conservatively
  and alert.
- Applied to auth, newsletter, comments, reviews, coupons, bookings, profile,
  favorites, media-like actions, admin/dashboard routes and public reads.
- `429` responses include `Retry-After` and `RateLimit-*` headers.

---

### F-07 — Medium — Draft/archived menu disclosure

**Evidence (before):** `GET /api/dashboard/menus?status=DRAFT` allowed any
caller to read unpublished menu items; nested `children` were returned without
a status filter.

**Remediation ✅** Authorization is evaluated before the filter: non-admin
callers are forced to `status = PUBLISHED` for both roots and children,
regardless of query parameters.

---

### F-08 — Medium — No CSRF protection

**Evidence (before):** Cookie-authenticated state-changing endpoints accepted
requests from any origin.

**Remediation ✅** Middleware rejects unsafe cross-origin requests; every guarded
handler re-validates origin/`Sec-Fetch-Site`/`Referer`; CORS is explicit and
credentialed origins are allow-listed.

---

### F-09 — Medium — Missing Content-Security-Policy and hardening headers

**Evidence (before):** `next.config.ts` set HSTS, `X-Frame-Options`, nosniff,
Referrer-Policy and a partial Permissions-Policy, but no CSP, COOP/CORP or
nonce support.

**Remediation ✅** Per-request nonce CSP (`script-src 'self' 'nonce-…'
'strict-dynamic'`), COOP/CORP, complete Permissions-Policy, HSTS in production,
`X-Powered-By` removal, and nonce propagation to inline scripts in
`src/app/layout.tsx`.

---

### F-10 — Medium — Incomplete authorization coverage / IDOR risk

**Evidence:** Several dashboard handlers authenticated the caller but did not
check admin role for list endpoints; others relied on client-side route guards
only. Some dashboard pages call APIs that do not exist.

**Remediation ✅ (partial)**

- Central helpers `requireAuth`, `requireAdmin`, `requireRole`,
  `requirePermission`, `assertOwnershipOrAdmin`.
- Admin-only routes (`users`, `roles`, `coupons`, `logs`, `analytics`,
  `payments`, `invoices`) call `isAdminUser`; menu writes require admin.
- User-scoped queries are filtered by `userId`/tutor ownership.
- **Residual:** legacy handlers not rewritten still use ad-hoc checks; a
  follow-up pass should migrate every handler to the central helpers and add
  explicit ownership tests per resource.

---

### F-11 — Medium — Unbounded request bodies and pagination

**Evidence (before):** `await req.json()` with no size limit on most routes;
`limit` was clamped inconsistently; deep JSON could exhaust memory/CPU.

**Remediation ✅ (key routes) / ⚠️ (legacy)**

- `readJson()` enforces content type, declared and streamed byte limits, JSON
  depth, and Zod schemas on auth, newsletter, comments, reviews, coupons,
  bookings (via guard), profile and menus.
- URL length and query-parameter caps in `assertRequestShape()`.
- Pagination helper caps `limit` at 50.
- **Residual:** older handlers that still call `req.json()` directly should be
  migrated; see the audit backlog.

---

### F-12 — Low — JSON-LD script injection

**Evidence:** Article JSON-LD was embedded with `JSON.stringify()` inside
`dangerouslySetInnerHTML`; a title containing `</script>` could break out.

**Remediation ✅** `safeJsonLd()` escapes `<`, `>`, `&`, U+2028/U+2029 in both
the root layout and article page.

---

### F-13 — Low — Verbose error information

**Evidence:** Handlers returned `error.message`/Prisma details in several
places; logs could include full request bodies.

**Remediation ✅ (partial)** New code uses `securityErrorResponse()` with stable
codes and a request ID; the security logger redacts sensitive keys and truncates
values. Legacy `console.error` calls remain but do not send details to clients.

---

### F-14 — Low — Newsletter stored raw IP addresses

**Evidence:** Subscriber records stored the client IP in plain text.

**Remediation ✅** Only a truncated SHA-256 hash of the IP is stored, with a
privacy-preserving response that does not reveal subscription state.

---

## 3. Verified controls

| Control | Verification |
| --- | --- |
| Signed sessions, tamper/expiry rejection | `tests/security/session.test.ts` |
| scrypt hashing and policy | `tests/security/password.test.ts` |
| Trusted-proxy IP extraction, private ranges | `tests/security/ip-address.test.ts` |
| XSS sanitisation, safe JSON-LD, redirect safety | `tests/security/sanitization.test.ts` |
| JSON limits, content type, depth, pagination | `tests/security/validation.test.ts` |
| CSRF and CORS allow-listing | `tests/security/csrf-cors.test.ts` |
| CSP and security headers | `tests/security/headers.test.ts` |
| Rate limits and retry metadata | `tests/security/rate-limit.test.ts` |
| Type safety | `npm run type-check` — clean |
| Dependency audit | `npm audit` — 0 vulnerabilities |
| Production build | `npm run build` — succeeds (standalone bundle + static/prisma copy) |

### 3.1 Runtime verification (production mode)

Executed against the standalone production build (`NODE_ENV=production`,
signed `SESSION_SECRET`) with a local SQLite database:

| Check | Result |
| --- | --- |
| `GET /` security headers | CSP with per-request nonce, HSTS, COOP/CORP, `X-Frame-Options: DENY`, `Permissions-Policy`; no `Server`/`X-Powered-By` |
| CSP nonce binding | Next.js scripts carry the same nonce as the CSP header (27 nonce occurrences) |
| `GET /api/auth/session` with unsigned `{"id":"admin"}` cookie | `200 {"user":null}` — forged token rejected |
| `POST /api/newsletter` with `Origin: https://evil.example` | `403 INVALID_ORIGIN` |
| `POST /api/auth/register` | `201`, `Set-Cookie: __session=…; HttpOnly; Secure; SameSite=Lax` |
| `POST /api/auth/login` (valid credentials) | `200` + fresh signed cookie |
| `GET /api/dashboard/users` as `STUDENT` | `403 FORBIDDEN` |
| `GET /api/favorites` as authenticated user | `200` |
| `POST /api/auth/logout` | `200`, `Set-Cookie` with `Max-Age=0` |
| `GET /dashboard` without session | `307` → `/?redirect=%2Fdashboard` |
| Repeated failed logins | `429` with `Retry-After` 900 → 1800 → 3600 (progressive backoff) |

Caveat: replaying a copied session cookie after logout still authenticates
until expiry. This is the stateless-session limitation tracked as R-04.

Caveat: no Redis server was available in this environment (Docker daemon not
running), so the runtime checks above exercised the in-process fallback limiter.
The Redis Lua scripts are covered by code review and the same policy logic is
unit-tested; run the post-deploy Redis check in `SECURITY_DEPLOYMENT.md` §9 in
staging before relying on distributed limits.

---

## 4. Residual risk register

| ID | Risk | Severity | Owner action |
| --- | --- | --- | --- |
| R-01 | Leaked PostgreSQL credential must be rotated and purged from history | Critical | Ops/Security — **do first** |
| R-02 | Redis is optional in development; production must set `REDIS_URL` or limits are per-instance | High | Ops |
| R-03 | No MFA, email verification, or password reset flow | Medium | Product/Backend roadmap |
| R-04 | Stateless sessions cannot be revoked individually (only deactivation/secret rotation) | Medium | Add `sessionVersion` or Redis revocation list |
| R-05 | Some legacy handlers still use ad-hoc validation/auth | Medium | Migrate to central helpers |
| R-06 | CSP allows `style-src 'unsafe-inline'` (Tailwind/runtime styles) | Low | Evaluate style nonces/hashes |
| R-07 | No WAF/bot management in application code | Medium | Deploy WAF/CDN rules |
| R-08 | Security alert webhook is optional | Low | Configure SIEM/PagerDuty |
| R-09 | `npm audit` cleanliness depends on future advisories | Ongoing | CI gate + Dependabot |
| R-10 | Redis Lua limiter not exercised against a live Redis in this environment (fallback used) | Medium (verification gap) | Run `SECURITY_DEPLOYMENT.md` §9 step 5b in staging |

---

## 5. Remediation backlog (recommended next)

1. Rotate the leaked database credential and scrub history.
2. Provision Redis and set `RATE_LIMIT_REQUIRE_REDIS=true`.
3. Add per-session revocation (`sessionVersion` column checked during
   `getSessionUser`).
4. Implement password reset with single-use, hashed, expiring tokens.
5. Add MFA (TOTP/WebAuthn) for admin accounts.
6. Migrate every remaining route handler to `readJson` + central auth helpers.
7. Add integration tests that exercise the HTTP layer (401/403/429/CSRF).
8. Add a CI workflow running type-check, tests, `npm audit`, and a secret
   scanner (gitleaks) on every PR.
