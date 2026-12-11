#!/usr/bin/env bash
# Sets (or changes) the admin dashboard sign-in for ksp-investments.com. Run on the server as root:
#   bash /var/www/ksp-investments/repo/deploy/admin-credentials.sh
# Asks for the email and the password (hidden, typed twice), stores only an scrypt hash in shared/.env.local
# (mode 600, never in Git), then restarts the app. Changing the credentials signs out every open admin session.
set -Eeuo pipefail
BASE="${KSP_BASE:-/var/www/ksp-investments}"
APP_USER="${KSP_USER:-ksp}"
APP_NAME="${KSP_APP_NAME:-ksp-investments}"
ENV_FILE="$BASE/shared/.env.local"
HASHER="$BASE/current/scripts/admin-hash.mjs"
[ -f "$HASHER" ] || HASHER="$BASE/repo/scripts/admin-hash.mjs"

[ "$(id -u)" -eq 0 ] || { echo "Run this script as root." >&2; exit 1; }
[ -f "$ENV_FILE" ] || { echo "Missing $ENV_FILE. Run deploy/server-setup.sh first." >&2; exit 1; }
[ -f "$HASHER" ] || { echo "Missing scripts/admin-hash.mjs. Deploy the site first." >&2; exit 1; }

read -r -p "Admin email: " EMAIL
EMAIL="$(printf '%s' "$EMAIL" | tr -d '[:space:]' | tr '[:upper:]' '[:lower:]')"
[[ "$EMAIL" =~ ^[^@]+@[^@]+\.[^@]+$ ]] || { echo "That is not a valid email address." >&2; exit 1; }
HASH="$(node "$HASHER")"   # prompts for the password twice, without echo
[[ "$HASH" =~ ^scrypt: ]] || { echo "No hash was created; nothing changed." >&2; exit 1; }

TMP="$(mktemp "$ENV_FILE.XXXXXX")"
grep -v -e '^ADMIN_EMAIL=' -e '^ADMIN_PASSWORD_HASH=' "$ENV_FILE" > "$TMP" || true
printf 'ADMIN_EMAIL=%s\nADMIN_PASSWORD_HASH=%s\n' "$EMAIL" "$HASH" >> "$TMP"
chown "$APP_USER:$APP_USER" "$TMP"
chmod 600 "$TMP"
mv -f "$TMP" "$ENV_FILE"
unset HASH

if sudo -u "$APP_USER" -H pm2 describe "$APP_NAME" >/dev/null 2>&1; then
  sudo -u "$APP_USER" -H pm2 restart "$APP_NAME" --update-env >/dev/null
  echo "Admin credentials saved and the app restarted. Sign in at https://ksp-investments.com/admin/login"
else
  echo "Admin credentials saved. They take effect with the first deployment: $BASE/deploy.sh"
fi
