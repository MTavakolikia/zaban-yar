# Deployment assets

Copy-paste starting points for a single-host Linux deployment behind Nginx or
Caddy. Adapt paths, domains, users and ports to your environment.

| File | Purpose |
| --- | --- |
| `Caddyfile` | Caddy site config with automatic TLS, headers and scanner blocking |
| `nginx.conf` | Nginx server block with TLS, edge rate limiting and proxy fixes |
| `zabanyar.service` | systemd unit running the standalone Next.js server |
| `ufw.sh` | Baseline host firewall (SSH, HTTP, HTTPS only) |
| `fail2ban-jail.local` | Jails for auth failures, 429 floods and scanner probes |
| `fail2ban-filter.conf` | Matching filters for the Nginx/Caddy log format |

## Deployment outline

```bash
# 1. Build on the host (or in CI) as the deploy user
npm ci
npx prisma generate
npx prisma migrate deploy      # use a dedicated migration role
npm run build

# 2. Secrets live outside the repository
sudo install -d -m 0750 -o root -g zabanyar /etc/zabanyar
sudo install -m 0640 -o root -g zabanyar .env.production /etc/zabanyar/zabanyar.env

# 3. Service
sudo cp deploy/zabanyar.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now zabanyar
sudo systemctl status zabanyar

# 4. TLS proxy
sudo cp deploy/nginx.conf /etc/nginx/sites-available/zabanyar.conf
sudo ln -sf /etc/nginx/sites-available/zabanyar.conf /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# 5. Firewall and brute-force protection
sudo bash deploy/ufw.sh
sudo cp deploy/fail2ban-filter.conf /etc/fail2ban/filter.d/zabanyar.conf
sudo cp deploy/fail2ban-jail.local /etc/fail2ban/jail.d/zabanyar.local
sudo systemctl restart fail2ban
```

## Redis

The application needs Redis for distributed rate limiting. Minimal compose
service:

```yaml
services:
  redis:
    image: redis:7-alpine
    command: ["redis-server", "--appendonly", "yes", "--maxmemory", "256mb", "--maxmemory-policy", "allkeys-lru", "--requirepass", "${REDIS_PASSWORD}"]
    ports:
      - "127.0.0.1:6379:6379"
    volumes:
      - redis-data:/data
    restart: unless-stopped
volumes:
  redis-data:
```

Set `REDIS_URL=redis://:PASSWORD@127.0.0.1:6379` and
`RATE_LIMIT_REQUIRE_REDIS=true` in the production environment file.

## Verify after deploying

Run the checks in [`../SECURITY_DEPLOYMENT.md`](../SECURITY_DEPLOYMENT.md) §9
(headers, forged-cookie rejection, CSRF rejection, rate limiting, audit).

## Notes

- The proxy must **overwrite** `X-Forwarded-For` with the real peer address.
  The app trusts only the last `TRUSTED_PROXY_HOPS` entries.
- Keep Redis and PostgreSQL off the public interface.
- Extend `fail2ban` filters if you change the log format.
- These files are examples, not a substitute for a hardened base image,
  patch management, backups and monitoring.
