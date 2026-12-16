# Rate Limiting

ZabanYar enforces application-level rate limits in addition to any
CDN/WAF/Nginx limits. Limits are distributed through Redis so they remain
correct across multiple instances and serverless workers.

Implementation: `src/lib/security/rate-limit/`.

---

## 1. How it works

1. `guardApiRequest(request, '<policy>')` is called at the top of every guarded
   route handler.
2. The client IP is extracted from the **right-most trusted proxy hop**
   (`TRUSTED_PROXY_HOPS`), never from attacker-controlled left-most
   `X-Forwarded-For` entries.
3. A key is built per policy/dimension, e.g.
   `zy:rl:auth-login:ip:v4:203.0.113.9`.
4. Each key is incremented atomically with a Lua script that sets the expiry on
   first use (`INCR` + `PEXPIRE`, returning the count and TTL).
5. Every dimension must be under its limit. The first exceeded dimension
   determines the response.
6. Exceeding a limit increments a penalty counter and returns:
   - HTTP `429`
   - `Retry-After` (seconds, progressive backoff)
   - `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset`
   - `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Policy`

IPv6 clients are bucketed by `/64` so privacy addresses cannot trivially bypass
limits.

---

## 2. Policies

Defined in `src/lib/security/rate-limit/policies.ts`.

| Policy | Limit | Window | Dimensions | Redis outage |
| --- | ---: | ---: | --- | --- |
| `global-api` | 120 | 60s | IP | degrade |
| `public-read` | 60 | 60s | IP | degrade |
| `search` | 30 | 60s | IP | degrade |
| `auth-login` | 5 | 15m | IP + account | **fail closed** |
| `auth-register` | 5 | 60m | IP | **fail closed** |
| `password-reset` | 3 | 60m | IP + account | **fail closed** |
| `otp-verify` | 5 | 10m | IP + account | **fail closed** |
| `auth-session` | 30 | 60s | IP | degrade |
| `newsletter` | 5 | 60m | IP | degrade |
| `contact` | 5 | 60m | IP | degrade |
| `coupon-validate` | 10 | 60s | IP | degrade |
| `comment-write` | 5 | 60m | IP | degrade |
| `review-write` | 5 | 60m | user + IP | degrade |
| `user-write` | 30 | 60s | user | degrade |
| `booking-write` | 10 | 60s | user | degrade |
| `profile-write` | 10 | 60s | user | degrade |
| `dashboard-read` | 120 | 60s | user | degrade |
| `admin-write` | 60 | 60s | user | degrade |
| `expensive-ai` | 5 | 60s | user + IP | **fail closed** |
| `upload` | 10 | 60h | user | degrade |
| `sensitive-account` | 10 | 60s | user | **fail closed** |

Notes:

- "account" is a truncated SHA-256 hash of the lower-cased email; the raw
  address never appears in Redis or logs.
- Authenticated dimensions fall back to the IP bucket for anonymous requests, so
  a policy cannot be bypassed by omitting the identifier.
- `global-api` is applied by default in `guardApiRequest` unless
  `skipGlobalLimit` is set (health checks only).

---

## 3. Failure behaviour

| Configuration | Redis available | Redis unavailable |
| --- | --- | --- |
| `RATE_LIMIT_ENABLED=false` | bypassed | bypassed |
| `RATE_LIMIT_REQUIRE_REDIS=true` | distributed limits | **all policies fail closed** |
| `RATE_LIMIT_REQUIRE_REDIS=false` (default in dev) | distributed limits | sensitive policies fail closed; others use an in-process limit at **half** the configured value and emit an alert |

The in-process fallback is bounded to 20,000 keys and is **not** a distributed
guarantee. It exists only to avoid an unbounded outage window. Production
deployments must set `REDIS_URL` and `RATE_LIMIT_REQUIRE_REDIS=true`.

Redis connection handling uses lazy connect, no offline queue, a 1s command
timeout, and a 5s cooldown after failures to avoid reconnect storms.

---

## 4. Adding a policy

1. Add an entry to `POLICIES` in `policies.ts` (type-checked).
2. Call it from the route:
   ```ts
   const guard = await guardApiRequest(request, 'my-policy', {
     allowedMethods: ['POST'],
     account: body.email, // optional, hashed automatically
   });
   if (!guard.ok) return guard.response;
   ```
3. Add a test in `tests/security/rate-limit.test.ts` if behaviour is novel.
4. Document it in the table above.

Do not implement ad-hoc in-memory maps in route files; they are per-instance,
leak memory, and are bypassable.

---

## 5. Tuning guidance

- Start strict for authentication and abuse-prone writes; loosen based on real
  traffic, not guesses.
- Prefer **account + IP** for login/OTP: IP-only limits punish NAT/campus
  networks; account-only limits let one IP spray many accounts.
- Keep windows shorter for burst-prone reads and longer for expensive writes.
- Watch `429` rates and `Retry-After` values in dashboards. A high rate on
  legitimate traffic means the limit or dimension is wrong.
- Edge/CDN limits should be coarser (e.g. 20 r/s per IP) and never looser than
  application limits for authentication.

---

## 6. Key hygiene

- All keys are prefixed with `RATE_LIMIT_KEY_PREFIX` (`zy:rl:` by default).
- Expiry is always set; there is no unbounded key growth.
- To flush limits during an incident:
  ```bash
  redis-cli --scan --pattern 'zy:rl:*' | xargs -r redis-cli DEL
  ```
  Coordinate first: flushing resets active lockouts for attackers too.

---

## 7. Testing

```bash
npm test -- tests/security/rate-limit.test.ts
```

The tests use the in-process fallback (no Redis required) and verify:

- enforcement and `Retry-After` metadata,
- independent buckets per identifier,
- IPv6 `/64` grouping.
