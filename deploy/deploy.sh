#!/usr/bin/env bash
# Rollback-safe, release-based deployment of the KSP Investments website (ksp-investments.com).
# Normally started through the one-command wrapper created by server-setup.sh:   /var/www/ksp-investments/deploy.sh
# (it fast-forwards repo/ first, so this script is always the latest version). Runs as the app user, never root.
#
# Downtime: the new release is installed and built next to the live one; only the final PM2 reload (a few seconds)
# interrupts requests. A failed build changes nothing; a failed health check switches back automatically.
#
# Configuration (environment variables; all optional except KSP_REPO_URL on the first run):
#   KSP_REPO_URL   git URL of the KSP Investments repository (required to clone; no default)
#   KSP_BRANCH     branch to deploy                       (default: main)
#   KSP_BASE       installation directory                 (default: /var/www/ksp-investments)
#   KSP_PORT       local port of the Next.js server       (default: 4330, must match ecosystem.config.cjs and nginx)
#   KSP_APP_NAME   PM2 process name                       (default: ksp-investments)
#   KEEP_RELEASES  releases to keep, 0 = never prune      (default: 3)
#
# Layout (all under $KSP_BASE):
#   repo/        git clone used only as a source (never edited, never hard-reset; the wrapper fast-forwards it)
#   releases/    one folder per deployment: <timestamp>-<short-commit>
#   current      symlink to the live release (switched atomically)
#   shared/      persistent across deployments: .env.local (secrets), data/ (OTP store), documents/ (authorised PDFs), logs/, cache/images/ (optimised images)
#
# Flags:  --force   redeploy even if the branch head is already deployed
#         --status  show the deployed commit, releases and PM2 state, then exit
#
# Safe by design: a failed build or failed health check leaves the previous release serving traffic
# (or switches back to it automatically). Nothing in shared/ is ever touched.
set -Eeuo pipefail

BASE="${KSP_BASE:-/var/www/ksp-investments}"
REPO_URL="${KSP_REPO_URL:-}"
BRANCH="${KSP_BRANCH:-main}"
PORT="${KSP_PORT:-4330}"
APP_NAME="${KSP_APP_NAME:-ksp-investments}"
KEEP_RELEASES="${KEEP_RELEASES:-3}"
HEALTH_URL="http://127.0.0.1:${PORT}"

REPO="$BASE/repo"
REL_DIR="$BASE/releases"
SHARED="$BASE/shared"
FORCE=0

log()  { printf '\033[1;34m[deploy]\033[0m %s\n' "$*"; }
fail() { printf '\033[1;31m[deploy] ERROR:\033[0m %s\n' "$*" >&2; exit 1; }

current_commit() { [ -f "$BASE/current/.release-commit" ] && cat "$BASE/current/.release-commit" || echo "none"; }

status() {
  echo "Deployed commit : $(current_commit)"
  echo "Current release : $(readlink "$BASE/current" 2>/dev/null || echo none)"
  echo "Releases        :"; ls -1t "$REL_DIR" 2>/dev/null | sed 's/^/  /' || true
  if command -v pm2 >/dev/null && pm2 describe "$APP_NAME" >/dev/null 2>&1; then pm2 describe "$APP_NAME" | grep -E "status|uptime|restarts|script path|exec cwd" || true; else echo "PM2 process '$APP_NAME' not found"; fi
  echo "Local response  : $(curl -s -o /dev/null -w '%{http_code}' -m 5 "$HEALTH_URL/" || echo unreachable)"
}

for arg in "$@"; do
  case "$arg" in
    --force)  FORCE=1 ;;
    --status) status; exit 0 ;;
    *) fail "unknown option: $arg" ;;
  esac
done

# Healthy = the home page renders the KSP Investments site and the sitemap answers.
health_ok() {
  local i tmp
  tmp="$(mktemp)"
  for i in $(seq 1 40); do
    if curl -fsS -m 5 -o "$tmp" "$HEALTH_URL/" 2>/dev/null \
       && grep -q "KSP Investments" "$tmp" \
       && [ "$(curl -s -o /dev/null -w '%{http_code}' -m 5 "$HEALTH_URL/sitemap.xml")" = "200" ]; then
      rm -f "$tmp"; return 0
    fi
    sleep 1
  done
  rm -f "$tmp"; return 1
}

start_pm2() {
  KSP_BASE="$BASE" KSP_PORT="$PORT" KSP_APP_NAME="$APP_NAME" pm2 startOrReload "$BASE/current/deploy/ecosystem.config.cjs" --update-env
  pm2 save >/dev/null
}

# ---------- pre-flight
[ "$(id -u)" -ne 0 ] || fail "do not run as root; use the dedicated app user (see README)."
for c in git node npm curl tar pm2; do command -v "$c" >/dev/null || fail "'$c' is not installed."; done
node -e 'const [a,b]=process.versions.node.split(".").map(Number); process.exit(a>20||(a===20&&b>=9)?0:1)' \
  || fail "Node $(node -v) is too old; Next.js 16 needs >= 20.9 (Node 22 LTS recommended)."
[ -f "$SHARED/.env.local" ] || fail "missing $SHARED/.env.local - run deploy/server-setup.sh first."
[ "$(stat -c '%a' "$SHARED/.env.local")" = "600" ] || fail "$SHARED/.env.local must have mode 600."
mkdir -p "$REL_DIR" "$SHARED/logs" "$SHARED/backups" "$BASE/maintenance"   # maintenance/: flag folder read by nginx (ADMIN-01)

# ---------- source
if [ ! -d "$REPO/.git" ]; then
  [ -n "$REPO_URL" ] || fail "set KSP_REPO_URL to the KSP Investments repository URL for the first clone."
  log "cloning $REPO_URL"
  git clone --branch "$BRANCH" --single-branch "$REPO_URL" "$REPO"
fi
if [ -n "$REPO_URL" ]; then
  [ "$(git -C "$REPO" remote get-url origin)" = "$REPO_URL" ] || fail "repo remote is not $REPO_URL; refusing to continue."
fi
[ -z "$(git -C "$REPO" status --porcelain)" ] || fail "the source clone at $REPO has local changes; it must stay pristine (no reset will be attempted)."

log "fetching origin/$BRANCH"
git -C "$REPO" fetch --prune origin "$BRANCH"
COMMIT="$(git -C "$REPO" rev-parse "origin/$BRANCH")"
SHORT="${COMMIT:0:7}"
if [ "$FORCE" -eq 0 ] && [ "$(current_commit)" = "$COMMIT" ] && pm2 describe "$APP_NAME" >/dev/null 2>&1; then
  log "already running $COMMIT - nothing to do (use --force to redeploy)"
  exit 0
fi

# ---------- build a new release next to the live one
ID="$(date +%Y%m%d-%H%M%S)-$SHORT"
NEW="$REL_DIR/$ID"
PREV_TARGET="$(readlink "$BASE/current" 2>/dev/null || true)"

cleanup_failed() { [ -n "${NEW:-}" ] && [ -d "$NEW" ] && [ "${SWITCHED:-0}" -eq 0 ] && { log "removing the incomplete release $ID"; rm -rf -- "$NEW"; }; }
trap cleanup_failed ERR

log "exporting $SHORT -> $NEW"
mkdir -p "$NEW"
git -C "$REPO" archive --format=tar "$COMMIT" | tar -x -C "$NEW"
echo "$COMMIT" > "$NEW/.release-commit"
ln -s "$SHARED/.env.local" "$NEW/.env.local"
# Optimised images survive deployments: without this every release starts with an empty cache and the first visitors
# wait while each photo is resized and re-encoded again.
mkdir -p "$SHARED/cache/images" "$NEW/.next/cache"
ln -s "$SHARED/cache/images" "$NEW/.next/cache/images"

log "installing dependencies (npm ci)"
( cd "$NEW" && npm ci --no-audit --no-fund )
log "building (next build)"
( cd "$NEW" && NODE_ENV=production npm run build )

# ---------- switch
log "switching 'current' to $ID"
SWITCHED=1
ln -sfn "$NEW" "$BASE/current.new"
mv -Tf "$BASE/current.new" "$BASE/current"
start_pm2

log "waiting for the application on $HEALTH_URL"
if health_ok; then
  log "healthy"
else
  log "HEALTH CHECK FAILED - rolling back"
  if [ -n "$PREV_TARGET" ] && [ -d "$PREV_TARGET" ]; then
    ln -sfn "$PREV_TARGET" "$BASE/current.new"; mv -Tf "$BASE/current.new" "$BASE/current"
    start_pm2 || true
    health_ok && log "rolled back to $(basename "$PREV_TARGET")" || log "rollback restarted but did not respond: check 'pm2 logs $APP_NAME'"
  else
    log "no previous release to roll back to; check 'pm2 logs $APP_NAME'"
  fi
  fail "deployment of $SHORT failed (the failed release is kept in $NEW for inspection)."
fi
trap - ERR

# ---------- housekeeping (only ever removes old folders inside $REL_DIR)
if [ "$KEEP_RELEASES" -gt 0 ]; then
  ls -1dt "$REL_DIR"/*/ 2>/dev/null | tail -n +"$((KEEP_RELEASES + 1))" | while read -r old; do
    old="${old%/}"
    case "$old" in "$REL_DIR"/*) [ "$old" != "$(readlink -f "$BASE/current")" ] && { log "pruning old release $(basename "$old")"; rm -rf -- "$old"; } ;; esac
  done
fi

log "deployed commit $COMMIT"
status
