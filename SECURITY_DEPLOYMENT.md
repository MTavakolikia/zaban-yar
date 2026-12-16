# Secure Deployment Guide

This guide covers everything that must be done **outside** the application code
to run ZabanYar safely. It assumes a Linux host with Docker or Node.js 22+,
Nginx or Caddy terminating TLS, and Redis for distributed rate limiting.

> **Read this first if the app was ever deployed with the old code:** the
> PostgreSQL credential that was hard-coded in `src/lib/db.ts` is compromised.
> Rotate it immediately (§7) before doing anything else.

---

## 1. Deployment checklist

- [ ] Linux host hardened (updates, non-root deploy user, SSH keys only)
- [ ] TLS 1.2+ via Caddy or Nginx; HTTP redirected to HTTPS
- [ ] `DATABASE_URL` points to a least-privilege database user
- [ ] `SESSION_SECRET` is random, ≥32 chars, stored in a secret manager
- [ ] `REDIS_URL` configured; `RATE_LIMIT_REQUIRE_REDIS=true`
- [ ] `TRUSTED_PROXY_HOPS` matches the real proxy chain
- [ ] `APP_URL` and `ALLOWED_ORIGINS` are correct
- [ ] Firewall allows only 22/80/443 (and Redis only from the app host)
- [ ] fail2ban / WAF enabled
- [ ] Logs shipped to a central, access-controlled store
- [ ] Backups encrypted and restore-tested
- [ ] `npm audit` clean in CI
- [ ] Smoke tests pass (§9)

---

## 2. Required environment variables

See [`.env.example`](./.env.example) for the full list. Production minimum:

```ini
NODE_ENV=production
APP_URL=https://zabanyar.com

DATABASE_URL=postgresql://zy_app:STRONG_PASSWORD@db-host:5432/zabanyar?sslmode=require&connection_limit=10

SESSION_SECRET=<64+ random chars>
# SESSION_SECRET_PREVIOUS=<old secret during rotation>

REDIS_URL=rediss://default:PASSWORD@redis-host:6379
RATE_LIMIT_ENABLED=true
RATE_LIMIT_REQUIRE_REDIS=true

TRUSTED_PROXY_HOPS=1
ALLOWED_ORIGINS=https://zabanyar.com

SECURITY_LOG_LEVEL=info
SECURITY_ALERT_WEBHOOK_URL=https://hooks.example/security
```

Generate secrets:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

**Never** commit `.env`. Prefer your platform's secret manager (Docker secrets,
systemd `LoadCredential`, AWS Secrets Manager, Vault). The app refuses to start
in production when `SESSION_SECRET` is missing, too short, or still the example
value (`src/instrumentation.ts`).

---

## 3. Database

- Use a dedicated, least-privilege role:

```sql
CREATE ROLE zy_app LOGIN PASSWORD 'STRONG_PASSWORD';
GRANT CONNECT ON DATABASE zabanyar TO zy_app;
GRANT USAGE ON SCHEMA public TO zy_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO zy_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO zy_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO zy_app;
-- No CREATE / DROP / TRUNCATE / superuser for the runtime role.
```

- Require TLS (`sslmode=require` or `verify-full` with a CA).
- Restrict network access to the application host.
- Run migrations with a separate migration role, not the runtime role.
- Enable `log_connections`, `log_disconnections`, and slow-query logging.
- Encrypt backups and test restores quarterly.

### 3.1 SQLite (single-host / development only)

The repository defaults to SQLite (`file:./db/custom.db`). Notes:

- The Prisma driver adapter resolves relative SQLite paths against the
  process working directory. `npm start` (`scripts/start.mjs`) rewrites a
  relative `DATABASE_URL` to an absolute `file:` path rooted at the project,
  so the standalone server can find the database.
- systemd starts `node .next/standalone/server.js` directly, bypassing that
  rewrite. **Set an absolute path** there, e.g.
  `DATABASE_URL=file:/srv/zabanyar/db/custom.db`, or deploy PostgreSQL.
- SQLite is not suitable for multiple application instances. Use PostgreSQL
  and the Redis-backed limiter for horizontal scaling.

---

## 4. Redis

Rate limiting requires Redis. Any Redis-compatible TCP endpoint works
(self-hosted, managed, Upstash TCP).

```bash
# docker-compose fragment
services:
  redis:
    image: redis:7-alpine
    command:
      - redis-server
      - --appendonly
      - "yes"
      - --maxmemory
      - 256mb
      - --maxmemory-policy
      - allkeys-lru
      - --requirepass
      - ${REDIS_PASSWORD}
    ports:
      - "127.0.0.1:6379:6379"   # never expose publicly
    volumes:
      - redis-data:/data
volumes:
  redis-data:
```

- Bind to localhost or a private network; firewall port 6379.
- Use TLS (`rediss://`) and a password for remote Redis.
- Monitor memory, evictions, and `connected_clients`.
- If Redis is unavailable, sensitive policies **fail closed** (login returns
  503/429-class errors) by design. Configure alerting on
  `redis_rate_limit_unavailable`.

---

## 5. TLS reverse proxy

### Caddy (recommended, automatic TLS)

```caddyfile
zabanyar.com {
    encode zstd gzip

    header {
        Strict-Transport-Security "max-age=63072000; includeSubDomains; preload"
        X-Content-Type-Options "nosniff"
        Referrer-Policy "strict-origin-when-cross-origin"
        -Server
    }

    # Trust only the real client address appended by Caddy.
    reverse_proxy 127.0.0.1:3000 {
        header_up X-Real-IP {remote_host}
        header_up X-Forwarded-For {remote_host}
    }
}
```

### Nginx

```nginx
limit_req_zone $binary_remote_addr zone=api:10m rate=20r/s;
limit_conn_zone $binary_remote_addr zone=conn:10m;

server {
    listen 443 ssl http2;
    server_name zabanyar.com;

    ssl_certificate     /etc/letsencrypt/live/zabanyar.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/zabanyar.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
    add_header X-Content-Type-Options nosniff always;
    add_header Referrer-Policy strict-origin-when-cross-origin always;
    server_tokens off;
    client_max_body_size 6m;

    location /api/ {
        limit_req zone=api burst=40 nodelay;
        limit_conn conn 20;
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        # Overwrite, never append client-supplied values:
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 30s;
    }

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

server {
    listen 80;
    server_name zabanyar.com;
    return 301 https://$host$request_uri;
}
```

> **Critical:** the proxy must **overwrite** `X-Forwarded-For` with the real
> peer address. The app trusts only the right-most `TRUSTED_PROXY_HOPS` entries.
> If you run behind a CDN, set `TRUSTED_PROXY_HOPS=2` and ensure the CDN appends
> (not replaces) the header.

Ready-to-copy files are in [`deploy/`](./deploy):

- `deploy/Caddyfile`
- `deploy/nginx.conf`
- `deploy/zabanyar.service`
- `deploy/ufw.sh`
- `deploy/fail2ban-jail.local`
- `deploy/fail2ban-filter.conf`
- `deploy/README.md`

---

## 6. Process supervision (systemd)

```ini
# /etc/systemd/system/zabanyar.service
[Unit]
Description=ZabanYar Next.js
After=network.target redis.service

[Service]
Type=simple
User=zabanyar
Group=zabanyar
WorkingDirectory=/srv/zabanyar
EnvironmentFile=/etc/zabanyar/zabanyar.env
ExecStart=/usr/bin/node .next/standalone/server.js
Restart=always
RestartSec=5
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/srv/zabanyar/.next/cache /srv/zabanyar/db
AmbientCapabilities=
CapabilityBoundingSet=
LimitNOFILE=65535

[Install]
WantedBy=multi-user.target
```

Build and run:

```bash
npm ci
npx prisma generate
npx prisma migrate deploy
npm run build
sudo systemctl enable --now zabanyar
```

`npm run build` compiles Next.js and then runs `scripts/postbuild.mjs`, which
copies `.next/static`, `public/` and the generated Prisma client into the
standalone bundle. It is implemented in Node so builds behave identically on
Linux, macOS and Windows (no shell `cp`). `npm start` runs the same standalone
server through `scripts/start.mjs` with `NODE_ENV=production`.

CI (`.github/workflows/security.yml`) runs type-check, the security test
suite, `npm audit --audit-level=high`, a production build and a gitleaks scan
on every push and pull request.

---

## 7. Rotating the leaked database credential (do now)

The old `src/lib/db.ts` contained a full PostgreSQL URL. Assume it is public.

1. **Create a new password** for the database role (or a new role).
2. Update `DATABASE_URL` in the production secret store.
3. Deploy the app and verify connectivity.
4. Revoke the old password immediately.
5. Audit database logs for unexpected connections/queries from the leak window.
6. Rotate any other secret that appeared in the same file/history.
7. Purge the value from VCS history:
   ```bash
   # Example with git-filter-repo (rewrites history — coordinate with the team)
   git filter-repo --replace-text replacements.txt
   git push --force-with-lease --all
   ```
8. Invalidate CI caches, forks, and any artifact that embedded the URL.
9. Document the incident and notify affected parties per your policy.

---

## 8. Firewall, fail2ban, WAF

- **UFW:** allow only SSH (rate-limited), HTTP, HTTPS. Redis and the database
  must not be publicly reachable.
  See `deploy/ufw.sh`.
- **fail2ban:** ban repeated 401/403/429 from Nginx access logs.
  See `deploy/fail2ban-jail.local`.
- **WAF/CDN:** enable managed rules (OWASP CRS), bot management, and rate
  limiting at the edge for `/api/auth/*`, `/api/newsletter`, and `/api/blog/*`.
  Edge limits complement, never replace, application limits.

---

## 9. Post-deployment verification

```bash
# 1. Security headers + CSP
curl -sI https://zabanyar.com | grep -Ei 'content-security|strict-transport|x-frame|x-content|referrer|permissions|cross-origin'

# 2. Unsigned/forged session is rejected
curl -s -o /dev/null -w '%{http_code}\n' \
  -H 'Cookie: __session=eyJpZCI6ImFkbWluIn0=' https://zabanyar.com/api/auth/session
# expect 200 with {"user":null} (and a cleared cookie)

# 3. Dashboard redirects without a valid session
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' https://zabanyar.com/dashboard

# 4. CSRF: cross-origin write is rejected
curl -s -o /dev/null -w '%{http_code}\n' -X POST \
  -H 'Origin: https://evil.example' -H 'Content-Type: application/json' \
  -d '{"email":"a@b.co"}' https://zabanyar.com/api/newsletter
# expect 403

# 5. Rate limiting
for i in $(seq 1 10); do
  curl -s -o /dev/null -w '%{http_code} ' -X POST \
    -H 'Content-Type: application/json' -H 'Origin: https://zabanyar.com' \
    -d '{"email":"a@b.co","password":"x"}' https://zabanyar.com/api/auth/login
done; echo
# expect a mix of 401 then 429 with Retry-After

# 5b. Distributed limiter is really using Redis (not the fallback)
redis-cli --scan --pattern 'zy:rl:*' | head
# expect keys for auth-login / newsletter after the requests above, and no
# "redis_rate_limit_unavailable" / degraded=true entries in the app logs.
# Optional failure drill in staging: stop Redis and confirm /api/auth/login
# returns 503/429 (fail-closed) while public reads keep working.

# 6. Dependency audit (CI)
npm audit --omit=dev
```

Also confirm:

- `Set-Cookie` includes `HttpOnly`, `Secure`, `SameSite=Lax`.
- No `Server`/`X-Powered-By` headers leak version information.
- `/api/auth/session` returns `Cache-Control: no-store`.
- Security logs arrive in your aggregator with `type: "security"`.

---

## 10. Monitoring & alerting

Ship stdout/stderr (JSON lines) to Loki/ELK/CloudWatch. Alert on:

| Event | Meaning | Suggested action |
| --- | --- | --- |
| `login_failed` spike | Credential stuffing | Block IP/ASN at edge, force password resets |
| `rate_limit_exceeded` | Abuse or mis-tuned limit | Inspect policy/dimension, adjust if legitimate |
| `rate_limit_fail_closed` | Redis unavailable for sensitive policy | Page on-call; restore Redis |
| `redis_rate_limit_unavailable` | Distributed limiting degraded | Page on-call |
| `csrf_rejected` | Possible CSRF attack or broken client | Investigate origin, check deploys |
| `audit_log_write_failed` | Audit trail gap | Fix DB permissions immediately |
| `unhandled_api_error` | Application fault | Triage stack trace server-side |

Do **not** log passwords, tokens, cookies, full request bodies, or raw email
addresses. The built-in logger redacts sensitive keys, but custom logs must
follow the same rule.

---

## 11. Backups, retention, and privacy

- Encrypted daily database backups, 30-day retention, off-site copy.
- Test restore monthly; document RPO/RTO.
- Minimise PII: newsletter IPs are hashed; logs mask IPs.
- Define retention for `AuditLog` (e.g. 12 months) and purge on schedule.
- Honour data-subject deletion requests across user data, logs, and backups.

---

## 12. Incident response (summary)

1. **Contain:** revoke sessions (`SESSION_SECRET` rotation), disable affected
   accounts, block attacking IPs at the edge.
2. **Assess:** use `AuditLog` + security logs + proxy logs; determine scope and
   data accessed.
3. **Eradicate:** patch the root cause, rotate all potentially exposed secrets.
4. **Recover:** restore from a known-good backup if integrity is in doubt.
5. **Notify:** follow legal/regulatory timelines; contact `security@zabanyar.com`
   for coordination.
6. **Learn:** blameless post-mortem, add regression tests and monitoring.

---

## 13. Upgrades

- Pin Node.js LTS (22+), keep the base image patched.
- Run `npm audit` and Dependabot in CI; block merges on critical advisories.
- Review CSP/report-only data before tightening directives.
- Test session-secret rotation with `SESSION_SECRET_PREVIOUS` in staging first.
