#!/usr/bin/env bash
# THE REGRESSION RUN (site owner, 29 Dec 2026, the regression gate): the owner's reported failures, run as he ran them, on
# https://www.courtsimplified.com with the production test account. Lane B judges every line by eye from the screenshots.
#
# Usage: bash scripts/verification/regression/run.sh <out dir> [desktop|phone] [run file, default ownerRun.ts]
#   The site password is PROD_SITE_ACCESS_PASSWORD in the private account file (default ~/.courtsimplified/.env.test.local,
#   PROD_TEST_ENV overrides), read here and never printed; the account's email and password are read by the spec itself.
#   REGRESSION_DIR_PRIYA is the folder of the owner's 8 Priya test documents (default: Downloads\CS test Priya documents).
#   REGRESSION_SPEND, when given, is written into the report; without it the report says "not measured".
#   A shorter run (1 Jan 2027): REGRESSION_STORIES=T5,S3 runs only those stories; REGRESSION_NO_STRATEGY=T5 leaves out those
#   stories' case-strategy steps (the dearest AI call). The lines left out are reported as NOT RUN with the reason.
# One live run at a time: it takes the same lock as scripts/browser/prodRun.sh and liveRun.sh.
set -u
OUT_DIR="${1:-}"; VIEW="${2:-desktop}"; RUN_FILE="${3:-}"
[ -n "$OUT_DIR" ] && { [ -z "$RUN_FILE" ] || [ -f "$RUN_FILE" ]; } || { echo "usage: run.sh <out dir> [desktop|phone] [run file]"; exit 2; }
ENV_FILE="${PROD_TEST_ENV:-$HOME/.courtsimplified/.env.test.local}"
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
export REGRESSION_DIR_PRIYA="${REGRESSION_DIR_PRIYA:-$HOME/Downloads/CS test Priya documents/CS test Priya documents}"
export PLAYWRIGHT_BASE_URL="https://www.courtsimplified.com"
[ "$VIEW" = "phone" ] && export LIVE_VIEWPORT=phone || unset LIVE_VIEWPORT
mkdir -p "$OUT_DIR"
export REGRESSION_OUT="$(cd "$OUT_DIR" && pwd)"
[ -n "$RUN_FILE" ] && export REGRESSION_RUN="$(cd "$(dirname "$RUN_FILE")" && pwd)/$(basename "$RUN_FILE")" || unset REGRESSION_RUN
# The commit production serves, from GitHub's Production deployment (never guessed from main).
export REGRESSION_COMMIT="$(gh api "repos/kmagrum45-ops/courtsimplified-platform/deployments?environment=Production&per_page=1" --jq '.[0].sha[0:9]' 2>/dev/null || echo unknown)"
echo "regression run: $VIEW, production commit $REGRESSION_COMMIT, run file ${RUN_FILE:-ownerRun.ts}, stories ${REGRESSION_STORIES:-all}, no strategy for ${REGRESSION_NO_STRATEGY:-none}"
START=$(date +%s)
npx playwright test --config scripts/verification/regression/playwright.config.ts > "$REGRESSION_OUT/playwright.log" 2>&1
echo "playwright exit $? in $(( $(date +%s) - START ))s; report: $REGRESSION_OUT/report.md"
unset SITE_ACCESS_PASSWORD
