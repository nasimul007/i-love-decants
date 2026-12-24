#!/usr/bin/env bash
# Update the production site from your computer. Run on YOUR computer:
#
#   ./deploy/push.sh              back up the database, then deploy this folder
#   DRY_RUN=1 ./deploy/push.sh    list the files that differ from the live site, change nothing
#
# The new version is built in a separate folder while the live site keeps
# running. It goes live only if install, migrations and build all succeed, and
# the previous version is put back if the new one does not respond.
#
# Settings (environment variables, defaults in brackets):
#   SSH_KEY  [~/Downloads/ssh-key-2026-11-07.key]
#   HOST     [ubuntu@130.210.4.177]
#   KEEP     pre-deploy database backups to keep on the server [5]

set -euo pipefail

SSH_KEY="${SSH_KEY:-$HOME/Downloads/ssh-key-2026-11-07.key}"
HOST="${HOST:-ubuntu@130.210.4.177}"
KEEP="${KEEP:-5}"
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
LIVE=/srv/ilovedecants

log() { printf '\n==> %s\n' "$*"; }
fail() { echo "ERROR: $*" >&2; exit 1; }
remote() { ssh -i "$SSH_KEY" "$HOST" "$@"; }

[[ -f "$SSH_KEY" ]] || fail "SSH key not found: $SSH_KEY"
[[ "$KEEP" =~ ^[1-9][0-9]*$ ]] || fail "KEEP must be a number, 1 or more"
# --delete is used below, so make sure this really is the project.
grep -q '"name": "i-love-decants"' "$PROJECT_DIR/package.json" || fail "$PROJECT_DIR is not the i-love-decants project"

# Server files that are never copied, overwritten or deleted by rsync.
EXCLUDES=(--exclude node_modules --exclude .next --exclude .git --exclude '.env*'
  --exclude /lib/generated --exclude tsconfig.tsbuildinfo)
sync_to() { rsync -az --delete "${EXCLUDES[@]}" -e "ssh -i $SSH_KEY" "$@"; }

if [[ -n "${DRY_RUN:-}" ]]; then
  log "Dry run: differences from the live site (nothing is changed)"
  sync_to --dry-run --checksum --itemize-changes "$PROJECT_DIR/" "$HOST:$LIVE/"
  exit 0
fi

log "Backing up the database"
remote "bash -s -- $LIVE $KEEP" <<'REMOTE'
set -euo pipefail
live="$1" keep="$2" dir=/var/backups/ilovedecants
sudo install -d -o "$(id -un)" -g "$(id -gn)" -m 700 "$dir"
url="$(grep '^DATABASE_URL=' "$live/.env" | cut -d= -f2-)"
file="$dir/predeploy-$(date +%Y-%m-%d_%H%M%S).dump"
umask 077
pg_dump --format=custom --file "$file.partial" "$url"
pg_restore --list "$file.partial" >/dev/null
mv "$file.partial" "$file"
echo "Saved $file ($(du -h "$file" | cut -f1))"
ls -1 "$dir"/predeploy-*.dump | sort -r | tail -n +"$((keep + 1))" | xargs -r rm -f --
REMOTE

log "Copying the new code"
remote "sudo install -d -o \$(id -un) -g \$(id -gn) $LIVE.next"
sync_to "$PROJECT_DIR/" "$HOST:$LIVE.next/"

log "Installing, migrating and building (the live site keeps running)"
remote "bash -s -- $LIVE" <<'REMOTE'
set -euo pipefail
main() {
  local live="$1" next="$1.next" prev="$1.prev"
  cp -p "$live/.env" "$next/.env"
  cd "$next"
  npm ci
  npx prisma migrate deploy
  NODE_OPTIONS=--max-old-space-size=2048 nice -n 10 npm run build

  echo "==> Switching to the new version"
  cd /
  sudo rm -rf "$prev"
  sudo mv "$live" "$prev"
  sudo mv "$next" "$live"
  sudo systemctl restart ilovedecants

  for _ in $(seq 1 30); do
    if curl -fsS -o /dev/null --max-time 5 http://127.0.0.1:3001/; then
      echo "The new version is live. The previous one is in $prev"
      return 0
    fi
    sleep 2
  done

  echo "ERROR: the new version does not respond; restoring the previous one" >&2
  sudo journalctl -u ilovedecants -n 20 --no-pager >&2 || true
  sudo mv "$live" "$next"
  sudo mv "$prev" "$live"
  sudo systemctl restart ilovedecants
  return 1
}
# npm and friends must not read the rest of this script from stdin.
main "$@" </dev/null
REMOTE

log "Done: https://ilovedecants.com"
