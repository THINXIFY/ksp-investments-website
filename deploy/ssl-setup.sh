#!/usr/bin/env bash
# Enable the KSP nginx site with HTTPS (Let's Encrypt) for ksp-investments.com and www. Run as root, AFTER the DNS
# A records point to this server and after the first ./deploy.sh. Idempotent: safe to run again.
#
#   1. checks that ksp-investments.com and www resolve to this server (skip with --skip-dns-check)
#   2. installs the HTTP-only site and obtains the certificate (webroot challenge, no downtime)
#   3. installs the HTTPS site: www and http redirect to https://ksp-investments.com
#   4. tests automatic renewal (certbot's systemd timer; nginx reloads via the hook from server-setup.sh)
#
# Configuration: KSP_PORT (4330), KSP_SSL_EMAIL (info@ksp-investments.com, Let's Encrypt expiry notices).
set -Eeuo pipefail

DOMAIN="ksp-investments.com"
PORT="${KSP_PORT:-4330}"
EMAIL="${KSP_SSL_EMAIL:-info@ksp-investments.com}"
SRC="$(cd "$(dirname "$0")" && pwd)/nginx"
SITE="/etc/nginx/sites-available/ksp-investments.conf"
LINK="/etc/nginx/sites-enabled/ksp-investments.conf"
CERT="/etc/letsencrypt/live/$DOMAIN/fullchain.pem"
SKIP_DNS=0
for arg in "$@"; do
  case "$arg" in
    --skip-dns-check) SKIP_DNS=1 ;;
    *) echo "unknown option: $arg" >&2; exit 1 ;;
  esac
done

[ "$(id -u)" -eq 0 ] || { echo "Run as root." >&2; exit 1; }
log() { printf '\033[1;34m[ssl]\033[0m %s\n' "$*"; }
install_site() { sed "s#127\.0\.0\.1:4330#127.0.0.1:${PORT}#g" "$1" > "$SITE"; ln -sfn "$SITE" "$LINK"; nginx -t; systemctl reload nginx; }

# ---------- 1. DNS
if [ "$SKIP_DNS" -eq 0 ]; then
  MY_IPS=" $(hostname -I) "
  for host in "$DOMAIN" "www.$DOMAIN"; do
    ip="$(getent ahostsv4 "$host" | awk 'NR==1{print $1}')"
    [ -n "$ip" ] || { echo "$host does not resolve yet. Add the DNS A record, wait, then re-run." >&2; exit 1; }
    case "$MY_IPS" in *" $ip "*) log "$host -> $ip (this server)" ;; *) echo "$host resolves to $ip, not to this server ($(hostname -I)). Fix DNS or wait for propagation." >&2; exit 1 ;; esac
  done
fi

curl -fsS -m 5 -o /dev/null "http://127.0.0.1:${PORT}/" || echo "Note: the app is not answering on port ${PORT} yet (run the first deploy). Continuing with the certificate."

# ---------- 2. certificate
if [ -f "$CERT" ]; then
  log "certificate already present"
else
  log "installing the HTTP site for the ACME challenge"
  install_site "$SRC/ksp-investments.http.conf"
  log "requesting the certificate for $DOMAIN and www.$DOMAIN"
  certbot certonly --webroot -w /var/www/certbot -d "$DOMAIN" -d "www.$DOMAIN" \
    --email "$EMAIL" --agree-tos --no-eff-email --non-interactive
fi

# ---------- 3. HTTPS site
log "installing the HTTPS site"
install_site "$SRC/ksp-investments.https.conf"

# ---------- 4. renewal
log "testing automatic renewal (dry run)"
certbot renew --dry-run --quiet && log "renewal OK"
systemctl list-timers certbot.timer --no-pager 2>/dev/null | sed -n '1,2p' || true
log "done: https://$DOMAIN"
