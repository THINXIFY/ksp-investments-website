#!/usr/bin/env bash
# One-time, idempotent preparation of a Linux server (Ubuntu/Debian) for the KSP Investments website. Run as root.
#
# What it does:  creates a dedicated non-root user, the directory layout, a locked-down server-side environment
#                file (only if missing), and prints a read-only report of the server.
# What it never does: stop/replace anything, touch other sites, touch nginx, DNS, firewall or PM2, install packages,
#                or overwrite an existing file.
#
# Configuration: KSP_BASE (default /var/www/ksp-investments), KSP_USER (default ksp), KSP_PORT (default 3700).
set -Eeuo pipefail

BASE="${KSP_BASE:-/var/www/ksp-investments}"
APP_USER="${KSP_USER:-ksp}"
PORT="${KSP_PORT:-3700}"

[ "$(id -u)" -eq 0 ] || { echo "Run this script as root (sudo bash deploy/server-setup.sh)." >&2; exit 1; }

echo "== Server report (read-only)"
. /etc/os-release 2>/dev/null && echo "OS:        $PRETTY_NAME"
echo "Node:      $(command -v node >/dev/null && node -v || echo 'NOT INSTALLED (need >= 20.9; Node 22 LTS recommended)')"
echo "npm:       $(command -v npm >/dev/null && npm -v || echo 'not installed')"
echo "git:       $(command -v git >/dev/null && git --version || echo 'NOT INSTALLED')"
echo "pm2:       $(command -v pm2 >/dev/null && pm2 -v || echo 'not installed')"
echo "nginx:     $(command -v nginx >/dev/null && nginx -v 2>&1 || echo 'NOT INSTALLED')"
echo "certbot:   $(command -v certbot >/dev/null && certbot --version 2>&1 || echo 'not installed')"
echo "Memory:    $(free -h | awk '/^Mem:/{print $2" total, "$7" available"}')   Swap: $(free -h | awk '/^Swap:/{print $2}')"
echo "Disk (/):  $(df -h / | awk 'NR==2{print $4" free of "$2}')"
if ss -ltn 2>/dev/null | awk '{print $4}' | grep -qE "[:.]${PORT}$"; then
  echo "PORT ${PORT}: ALREADY IN USE - stop here and choose another port via KSP_PORT (nothing was changed)." >&2
  exit 1
else
  echo "Port ${PORT}: free"
fi
echo "Listening: $(ss -ltn 2>/dev/null | awk 'NR>1{print $4}' | sed 's/.*://' | sort -un | tr '\n' ' ')"
[ -d /etc/nginx/sites-enabled ] && echo "nginx sites enabled: $(ls /etc/nginx/sites-enabled | tr '\n' ' ')"
echo

echo "== Preparing user and directories"
if id "$APP_USER" >/dev/null 2>&1; then
  echo "user '$APP_USER' already exists"
else
  adduser --disabled-password --gecos "KSP Investments website" "$APP_USER"
  echo "created user '$APP_USER' (no password, no sudo)"
fi

install -d -o "$APP_USER" -g "$APP_USER" -m 755 "$BASE" "$BASE/releases"
install -d -o "$APP_USER" -g "$APP_USER" -m 750 "$BASE/shared" "$BASE/shared/data" "$BASE/shared/logs" "$BASE/shared/documents"
install -d -m 755 /var/www/certbot

ENV_FILE="$BASE/shared/.env.local"
if [ -e "$ENV_FILE" ]; then
  echo "env file exists, left untouched: $ENV_FILE"
else
  SECRET="$(openssl rand -hex 32)"
  umask 077
  cat > "$ENV_FILE" <<EOF
# Server-side settings for the KSP Investments website. Never commit. Readable only by the '$APP_USER' user.
# Until RESEND_API_KEY and both addresses are set, the contact form and document requests answer "not configured"
# honestly (nothing pretends to send). See .env.example in the repository for every option.
RESEND_API_KEY=
# Sender on a domain verified with Resend, e.g. "KSP Investments <website@ksp-investments.com>"
CONTACT_FROM_EMAIL=
# Inbox that receives enquiries (no default recipient)
CONTACT_TO_EMAIL=
OTP_HASH_SECRET=$SECRET
OTP_STORE_PATH=$BASE/shared/data/otp-challenges.json
# Authorised KSP PDFs only. Empty folder = online document requests stay unavailable.
DOCUMENTS_DIR=$BASE/shared/documents
# nginx (deploy/nginx) overwrites X-Forwarded-For with the client address: one trusted proxy.
TRUSTED_PROXY_HOPS=1
# Optional, read at build time:
GOOGLE_SITE_VERIFICATION=
BING_SITE_VERIFICATION=
EOF
  chown "$APP_USER:$APP_USER" "$ENV_FILE"
  chmod 600 "$ENV_FILE"
  echo "created $ENV_FILE (mode 600). Generated a fresh OTP_HASH_SECRET."
fi

cat <<EOF

== Done. Next steps (as '$APP_USER' unless stated):
 1. Fill in the email settings:      sudo -u $APP_USER nano $ENV_FILE
 2. Authorised KSP PDFs (only):      copy them into $BASE/shared/documents (owner $APP_USER, mode 640)
 3. First deploy:                    sudo -u $APP_USER env KSP_REPO_URL=<repository URL> bash -c 'cd $BASE && git clone "\$KSP_REPO_URL" repo && bash repo/deploy/deploy.sh'
 4. PM2 on boot (as root, once):     sudo env PATH=\$PATH:\$(dirname \$(command -v node)) \$(command -v pm2) startup systemd -u $APP_USER --hp /home/$APP_USER
 5. nginx + TLS: follow "Deployment" in README.md (deploy/nginx/ksp-investments.*.conf)
EOF
