#!/usr/bin/env bash
# Switch the live KSP Investments site back to an earlier release (instant, no rebuild). Run as the app user.
#   bash "$KSP_BASE/repo/deploy/rollback.sh"                  # previous release
#   bash "$KSP_BASE/repo/deploy/rollback.sh" 20261211-...     # a specific release folder name
# Releases are listed newest first with:  ls -1t "$KSP_BASE/releases"
# Uses the same KSP_BASE / KSP_PORT / KSP_APP_NAME settings as deploy.sh.
set -Eeuo pipefail

BASE="${KSP_BASE:-/var/www/ksp-investments}"
PORT="${KSP_PORT:-4330}"
APP_NAME="${KSP_APP_NAME:-ksp-investments}"
REL_DIR="$BASE/releases"
HEALTH_URL="http://127.0.0.1:${PORT}"

[ "$(id -u)" -ne 0 ] || { echo "Do not run as root; use the app user." >&2; exit 1; }
CUR="$(readlink -f "$BASE/current" 2>/dev/null || true)"

if [ "${1:-}" != "" ]; then
  TARGET="$REL_DIR/$1"
  [ -d "$TARGET" ] || { echo "No such release: $1" >&2; exit 1; }
else
  TARGET="$(ls -1dt "$REL_DIR"/*/ | sed 's#/$##' | grep -vxF "$CUR" | head -n 1 || true)"
  [ -n "$TARGET" ] || { echo "There is no earlier release to roll back to." >&2; exit 1; }
fi

echo "Rolling back: $(basename "$CUR") -> $(basename "$TARGET")"
ln -sfn "$TARGET" "$BASE/current.new"
mv -Tf "$BASE/current.new" "$BASE/current"
KSP_BASE="$BASE" KSP_PORT="$PORT" KSP_APP_NAME="$APP_NAME" pm2 startOrReload "$BASE/current/deploy/ecosystem.config.cjs" --update-env
pm2 save >/dev/null

for i in $(seq 1 40); do
  if curl -fsS -m 5 -o /dev/null "$HEALTH_URL/"; then
    echo "Healthy. Now serving commit: $(cat "$BASE/current/.release-commit" 2>/dev/null || echo unknown)"
    exit 0
  fi
  sleep 1
done
echo "The rolled-back release did not respond. Check: pm2 logs $APP_NAME" >&2
exit 1
