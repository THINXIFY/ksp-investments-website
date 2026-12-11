#!/usr/bin/env bash
# One-time, idempotent preparation of a Linux VPS (Ubuntu 22.04 / 24.04, e.g. Hostinger) for ksp-investments.com.
# Run as root:   bash deploy/server-setup.sh --install      (fresh server: installs packages too)
#                bash deploy/server-setup.sh                (re-run: only checks and (re)creates missing pieces)
#
# --install adds (only what is missing; safe on a server shared with other projects): git, curl, nginx, certbot,
#                  Node.js 22 LTS if no Node exists, PM2, 2 GB swap on small servers, HTTP/HTTPS rules if ufw is active.
#                  It never replaces another web server or an existing older Node.js, and never enables ufw.
# Always:          dedicated non-root user, directory layout, locked-down shared/.env.local (only if missing),
#                  PM2 start-on-boot for that user, nginx reload after certificate renewal, and the one-command
#                  wrappers $KSP_BASE/deploy.sh and $KSP_BASE/rollback.sh.
# Never:           overwrites an existing .env.local or private documents, touches other nginx sites, changes DNS,
#                  or enables the KSP nginx site (that is deploy/ssl-setup.sh, once DNS points here).
#
# Configuration: KSP_BASE (/var/www/ksp-investments), KSP_USER (ksp), KSP_PORT (4330), KSP_APP_NAME (ksp-investments),
#                KSP_REPO_URL (GitHub repository), KSP_BRANCH (main).
set -Eeuo pipefail

BASE="${KSP_BASE:-/var/www/ksp-investments}"
APP_USER="${KSP_USER:-ksp}"
PORT="${KSP_PORT:-4330}"
APP_NAME="${KSP_APP_NAME:-ksp-investments}"
REPO_URL="${KSP_REPO_URL:-https://github.com/THINXIFY/ksp-investments-website.git}"
BRANCH="${KSP_BRANCH:-main}"
NODE_MAJOR=22
INSTALL=0
for arg in "$@"; do
  case "$arg" in
    --install) INSTALL=1 ;;
    *) echo "unknown option: $arg" >&2; exit 1 ;;
  esac
done

[ "$(id -u)" -eq 0 ] || { echo "Run this script as root." >&2; exit 1; }
log() { printf '\033[1;34m[setup]\033[0m %s\n' "$*"; }

# >= 22.13: the admin dashboard uses SQLite built into Node.js (node:sqlite, available without a flag since 22.13).
node_ok() { command -v node >/dev/null && node -e 'const [a,b]=process.versions.node.split(".").map(Number); process.exit(a>22||(a===22&&b>=13)?0:1)'; }

# ---------- packages (opt-in)
if [ "$INSTALL" -eq 1 ]; then
  export DEBIAN_FRONTEND=noninteractive
  # Shared server: never replace another web server or an existing Node.js that other projects depend on.
  WEB80="$(ss -ltnp 2>/dev/null | awk '$4 ~ /[:.]80$/' | grep -oE 'users:\(\("[^"]+' | head -1 | cut -d'"' -f2 || true)"
  if [ -n "$WEB80" ] && [ "$WEB80" != "nginx" ]; then
    echo "Port 80 is served by '$WEB80', not nginx. These configs are for nginx; stopping without changes." >&2; exit 1
  fi
  if command -v node >/dev/null && ! node_ok; then
    echo "Node.js $(node -v) is installed but this site needs >= 22.13. Other projects may depend on it, so it is not" >&2
    echo "replaced automatically. Upgrade it deliberately (or use nvm for the ksp user) and re-run. Nothing was changed." >&2
    exit 1
  fi

  log "installing missing system packages (already installed ones are left as they are)"
  apt-get update -q
  apt-get install -y -q --no-upgrade ca-certificates curl gnupg git nginx certbot ufw openssl

  if node_ok; then
    log "Node.js $(node -v) already installed (shared, left unchanged)"
  else
    log "installing Node.js ${NODE_MAJOR} LTS (NodeSource)"
    curl -fsSL "https://deb.nodesource.com/setup_${NODE_MAJOR}.x" | bash -
    apt-get install -y -q nodejs
  fi
  command -v pm2 >/dev/null || { log "installing PM2"; npm install -g pm2@latest --no-fund --no-audit; }

  MEM_MB="$(awk '/^MemTotal:/{print int($2/1024)}' /proc/meminfo)"
  if [ "$(swapon --noheadings | wc -l)" -eq 0 ] && [ "$MEM_MB" -lt 3500 ] && [ ! -e /swapfile ]; then
    log "adding a 2 GB swap file (RAM ${MEM_MB} MB)"
    fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile >/dev/null && swapon /swapfile
    grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
  fi

  if ufw status | grep -q "Status: active"; then
    log "firewall active: making sure HTTP/HTTPS are allowed (existing rules untouched)"
    ufw allow OpenSSH >/dev/null
    ufw allow 'Nginx Full' >/dev/null
  else
    log "firewall (ufw) is inactive: left as is, so other projects' ports are not blocked"
  fi
  systemctl enable --now nginx >/dev/null
fi

# ---------- report
echo
log "server report"
. /etc/os-release 2>/dev/null && echo "OS:        $PRETTY_NAME"
echo "Node:      $(command -v node >/dev/null && node -v || echo 'NOT INSTALLED (run with --install)')"
echo "pm2:       $(command -v pm2 >/dev/null && pm2 -v || echo 'NOT INSTALLED (run with --install)')"
echo "nginx:     $(command -v nginx >/dev/null && nginx -v 2>&1 || echo 'NOT INSTALLED (run with --install)')"
echo "certbot:   $(command -v certbot >/dev/null && certbot --version 2>&1 || echo 'NOT INSTALLED (run with --install)')"
echo "Memory:    $(free -h | awk '/^Mem:/{print $2" total, "$7" available"}')   Swap: $(free -h | awk '/^Swap:/{print $2}')"
echo "Disk (/):  $(df -h / | awk 'NR==2{print $4" free of "$2}')"
echo "Firewall:  $(ufw status 2>/dev/null | head -1 || echo unknown)"
if [ ! -e "$BASE/current" ] && ss -ltn 2>/dev/null | awk '{print $4}' | grep -qE "[:.]${PORT}$"; then
  echo "Port ${PORT} is already used by another program. Choose another with KSP_PORT (nothing else was changed)." >&2
  exit 1
fi
node_ok || { echo "Node.js >= 22.13 is required. Re-run with --install." >&2; exit 1; }
command -v pm2 >/dev/null || { echo "PM2 is required. Re-run with --install." >&2; exit 1; }

# ---------- user and directories
echo
if id "$APP_USER" >/dev/null 2>&1; then
  log "user '$APP_USER' exists"
else
  adduser --disabled-password --gecos "KSP Investments website" "$APP_USER" >/dev/null
  log "created user '$APP_USER' (no password, no sudo)"
fi
install -d -o "$APP_USER" -g "$APP_USER" -m 755 "$BASE" "$BASE/releases"
install -d -o "$APP_USER" -g "$APP_USER" -m 750 "$BASE/shared" "$BASE/shared/data" "$BASE/shared/logs" "$BASE/shared/documents"
install -d -o "$APP_USER" -g "$APP_USER" -m 700 "$BASE/shared/backups"
# Maintenance flag folder: written by the app, only checked for existence by nginx (www-data), hence 755.
install -d -o "$APP_USER" -g "$APP_USER" -m 755 "$BASE/maintenance"
install -d -m 755 /var/www/certbot

# ---------- production environment (created once, never overwritten)
ENV_FILE="$BASE/shared/.env.local"
if [ -e "$ENV_FILE" ]; then
  log "env file exists, left untouched: $ENV_FILE"
else
  SECRET="$(openssl rand -hex 32)"
  ( umask 077; cat > "$ENV_FILE" <<EOF
# Production settings for ksp-investments.com. Never commit. Readable only by '$APP_USER'.
# Until RESEND_API_KEY is set, the contact form and document requests answer "not configured" (nothing is sent).
# After any change run:  $BASE/deploy.sh --force
RESEND_API_KEY=
# Sender on the domain verified in Resend (see README, "DNS records")
CONTACT_FROM_EMAIL=KSP Investments <website@ksp-investments.com>
CONTACT_TO_EMAIL=info@ksp-investments.com
DOCUMENTS_FROM_EMAIL=
OTP_HASH_SECRET=$SECRET
OTP_STORE_PATH=$BASE/shared/data/otp-challenges.json
# Authorised KSP PDFs only. Empty folder = online document requests stay unavailable.
DOCUMENTS_DIR=$BASE/shared/documents
# nginx (deploy/nginx) overwrites X-Forwarded-For with the client address: one trusted proxy.
TRUSTED_PROXY_HOPS=1
# Admin dashboard (/admin). Set both with:  bash $BASE/repo/deploy/admin-credentials.sh   (never paste a plain password)
ADMIN_EMAIL=
ADMIN_PASSWORD_HASH=
ADMIN_DB_PATH=$BASE/shared/data/admin.db
MAINTENANCE_FLAG_PATH=$BASE/maintenance/enabled
# Document request records are deleted automatically after this many days.
DOC_REQUESTS_RETENTION_DAYS=365
# Optional, read at build time:
GOOGLE_SITE_VERIFICATION=
BING_SITE_VERIFICATION=
EOF
  )
  chown "$APP_USER:$APP_USER" "$ENV_FILE"
  chmod 600 "$ENV_FILE"
  log "created $ENV_FILE (mode 600) with a fresh OTP_HASH_SECRET"
fi

# Older env files: add the admin settings that are missing (existing values are never changed).
add_env() { grep -q "^$1=" "$ENV_FILE" || { printf '%s=%s\n' "$1" "$2" >> "$ENV_FILE"; log "added $1 to $ENV_FILE"; }; }
add_env ADMIN_EMAIL ""
add_env ADMIN_PASSWORD_HASH ""
add_env ADMIN_DB_PATH "$BASE/shared/data/admin.db"
add_env MAINTENANCE_FLAG_PATH "$BASE/maintenance/enabled"
add_env DOC_REQUESTS_RETENTION_DAYS 365

# ---------- one-command wrappers: $BASE/deploy.sh and $BASE/rollback.sh (regenerated on every run)
write_wrapper() {
  local file="$1" script="$2"
  cat > "$file" <<EOF
#!/usr/bin/env bash
# Generated by deploy/server-setup.sh. Runs as root or as '$APP_USER'; the work itself always runs as '$APP_USER'.
set -Eeuo pipefail
export KSP_BASE="$BASE" KSP_PORT="$PORT" KSP_APP_NAME="$APP_NAME" KSP_REPO_URL="$REPO_URL" KSP_BRANCH="$BRANCH"
as_app() { if [ "\$(id -un)" = "$APP_USER" ]; then "\$@"; else sudo -u "$APP_USER" -H env KSP_BASE="\$KSP_BASE" KSP_PORT="\$KSP_PORT" KSP_APP_NAME="\$KSP_APP_NAME" KSP_REPO_URL="\$KSP_REPO_URL" KSP_BRANCH="\$KSP_BRANCH" "\$@"; fi; }
cd "$BASE"
EOF
  if [ "$script" = deploy.sh ]; then
    cat >> "$file" <<EOF
# Bring the source clone (and with it this release's deploy scripts) up to date, fast-forward only.
if [ ! -d "$BASE/repo/.git" ]; then as_app git clone --branch "$BRANCH" --single-branch "$REPO_URL" "$BASE/repo"; fi
as_app git -C "$BASE/repo" fetch --prune -q origin "$BRANCH"
as_app git -C "$BASE/repo" merge --ff-only -q "origin/$BRANCH"
EOF
  fi
  echo "as_app bash \"$BASE/repo/deploy/$script\" \"\$@\"" >> "$file"
  chown "$APP_USER:$APP_USER" "$file"
  chmod 755 "$file"
}
write_wrapper "$BASE/deploy.sh" deploy.sh
write_wrapper "$BASE/rollback.sh" rollback.sh
log "one-command wrappers: $BASE/deploy.sh, $BASE/rollback.sh"

# ---------- PM2 start on boot, nginx reload after certificate renewal
env PATH="$PATH:$(dirname "$(command -v node)")" "$(command -v pm2)" startup systemd -u "$APP_USER" --hp "/home/$APP_USER" >/dev/null
log "PM2 starts on boot for '$APP_USER' (service pm2-$APP_USER)"
install -d -m 755 /etc/letsencrypt/renewal-hooks/deploy
printf '#!/bin/sh\n# KSP Investments: reload nginx after a certificate renewal so renewed certificates are served.\nsystemctl reload nginx\n' > /etc/letsencrypt/renewal-hooks/deploy/ksp-reload-nginx.sh
chmod 755 /etc/letsencrypt/renewal-hooks/deploy/ksp-reload-nginx.sh

# ---------- daily admin database backup (03:17, keeps 14), in the app user's own crontab
BACKUP_LINE="17 3 * * * $(command -v node) --no-warnings $BASE/current/scripts/backup-admin-db.mjs $BASE/shared/data/admin.db $BASE/shared/backups 14 >> $BASE/shared/logs/backup.log 2>&1 # ksp-admin-backup"
( crontab -u "$APP_USER" -l 2>/dev/null | grep -v '# ksp-admin-backup$' || true; echo "$BACKUP_LINE" ) | crontab -u "$APP_USER" -
log "daily admin database backup scheduled for '$APP_USER' ($BASE/shared/backups, 14 kept)"

cat <<EOF

== Done. Next steps:
 1. Email (Resend key):   nano $ENV_FILE
 2. Authorised PDFs only: cp <files> $BASE/shared/documents/ && chown $APP_USER:$APP_USER $BASE/shared/documents/* && chmod 640 $BASE/shared/documents/*
 3. First deployment:     $BASE/deploy.sh
 4. Once DNS points here: bash $BASE/repo/deploy/ssl-setup.sh
 5. Admin sign-in:        bash $BASE/repo/deploy/admin-credentials.sh
EOF
