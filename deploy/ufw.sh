#!/usr/bin/env bash
# Baseline host firewall for a single ZabanYar application host.
#
#   sudo bash deploy/ufw.sh
#
# Assumes Nginx/Caddy terminates TLS on the same host and Redis/PostgreSQL run
# either on localhost or on a private network that is reached through the
# provider firewall. Never expose 6379 (Redis) or 5432 (PostgreSQL) publicly.

set -euo pipefail

ufw --force reset
ufw default deny incoming
ufw default allow outgoing

# SSH — rate limited to slow down brute force. Adjust the port if you use one.
ufw limit 22/tcp comment 'SSH (rate limited)'

# Web
ufw allow 80/tcp  comment 'HTTP (redirects to HTTPS)'
ufw allow 443/tcp comment 'HTTPS'

# Enable logging for fail2ban / forensics.
ufw logging on
ufw --force enable

ufw status verbose
