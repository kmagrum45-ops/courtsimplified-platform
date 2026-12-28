#!/usr/bin/env bash
# THE LIVE CHECK ON PRODUCTION (site owner, 27 Dec 2026, retest B item 0): "After every merge and production confirmation, run
# the affected story on courtsimplified.com in a real browser with that account, save screenshots, look at them, and only then
# report 'fixed (seen live)'. Anything not seen live is reported 'not seen live'."
#
# Usage: bash scripts/browser/prodRun.sh <out dir> <stories, e.g. S3> [the private account file, default ~/.courtsimplified/.env.test.local]
#   The site password is that file's PROD_SITE_ACCESS_PASSWORD (owner, 27 Dec 2026): production's, which neither .env.local nor
#   Vercel's listed value matches.
#   LIVE_VIEWPORT=phone runs it as a real phone, as liveRun.sh does.
# It runs the Small Claims journeys spec against https://courtsimplified.com with LIVE_PROD=1: the owner's own test account
# (harness/prodTestAccount.ts, read from ~/.courtsimplified/.env.test.local) signs in on the site's sign-in page. It creates no
# account, deletes nothing, reads no database and uses no service key. Each run makes one new case on that account, with the
# real AI. The site password is read from the env file inside this script and never printed; the account's values are read by
# the spec itself and never pass through here. One run at a time: it takes liveRun.sh's lock.
set -u
OUT_DIR="$1"; STORIES_ARG="$2"; ENV_FILE="${3:-${PROD_TEST_ENV:-$HOME/.courtsimplified/.env.test.local}}"
[ -n "$STORIES_ARG" ] || { echo "name the stories to run (e.g. S3)"; exit 2; }
LOCK="${LIVE_RUN_LOCK:-${TEMP:-${TMPDIR:-/tmp}}/courtsimplified-live-run.lock}"
if ! mkdir "$LOCK" 2>/dev/null; then
  HOLDER="$(cat "$LOCK/pid" 2>/dev/null || true)"
  if [ -n "$HOLDER" ] && kill -0 "$HOLDER" 2>/dev/null; then echo "refusing: another live run holds the lock ($LOCK, pid $HOLDER)" >&2; exit 3; fi
  rm -rf "$LOCK"; mkdir "$LOCK" 2>/dev/null || { echo "refusing: cannot take the live-run lock ($LOCK)" >&2; exit 3; }
fi
echo $$ > "$LOCK/pid"; date -u +%Y-%m-%dT%H:%M:%SZ > "$LOCK/started"
trap 'rm -rf "$LOCK"' EXIT
trap 'exit 130' INT TERM
envval() { grep -E "^$1=" "$ENV_FILE" | head -1 | cut -d= -f2- | tr -d '\r' | sed -E 's/^"(.*)"$/\1/'; }
export SITE_ACCESS_PASSWORD="$(envval PROD_SITE_ACCESS_PASSWORD)"
[ -n "$SITE_ACCESS_PASSWORD" ] || { echo "missing: PROD_SITE_ACCESS_PASSWORD in $ENV_FILE"; exit 2; }
export PROD_TEST_ENV="$ENV_FILE"
# The two pages, as production runs them (liveRun.sh sets the same; without it the spec drove the old intake, 27 Dec 2026).
export PLAYWRIGHT_BASE_URL="https://courtsimplified.com" LIVE_PROD=1 STORIES="$STORIES_ARG" NEXT_PUBLIC_SC_FLOW_V2=on
RUN_DIR="$(mktemp -d)/run"
START=$(date +%s)
npx playwright test tests/browser/acceptance/small-claims-journeys.spec.ts --workers=1 --output "$RUN_DIR" > "$RUN_DIR.log" 2>&1
echo "playwright exit $? in $(( $(date +%s) - START ))s"
unset SITE_ACCESS_PASSWORD
grep -E "passed|failed|flaky" "$RUN_DIR.log" | tail -3
COMMIT="$(git ls-remote origin refs/heads/main | cut -c1-9)"
npx tsx tests/browser/acceptance/liveTable.ts "$RUN_DIR" "$OUT_DIR" --preview "$PLAYWRIGHT_BASE_URL" --commit "main $COMMIT"
cp "$RUN_DIR.log" "$OUT_DIR/playwright.log" 2>/dev/null || true
