#!/usr/bin/env bash
# THE LIVE RUN (site owner, 2 Dec 2026: "the only test that counts is the live run"). Every story of
# docs/acceptance/small-claims-journeys.md, in parallel, in a real browser, against a Ready Vercel preview with the real AI;
# every page screenshotted; then tests/browser/acceptance/liveTable.ts writes one row per story and page (the words seen,
# the answer-key words, PASS or FAIL) and copies the screenshots, into OUT_DIR. Prints the AI spend of the run when
# .tmp-src/aiSpend.mts is present (staging's ai_call_log, token counts only).
#
# Usage: bash scripts/browser/liveRun.sh <preview URL> <out dir> [stories, default all] [env file, default .env.local]
#   LIVE_VIEWPORT=phone runs every page at a phone's size (390 x 844) and adds rule (phone): nothing cut off.
#   PREVIEW_COMMIT=<sha> names the preview's commit in summary.md.
#   LIVE_SPEC=<name> runs tests/browser/acceptance/<name>-live.spec.ts instead (other-courts, reading-fails).
# Secrets: the preview's gate password (PREVIEW_SITE_ACCESS_PASSWORD) and the staging keys are read from the env file
# inside this script, never printed, never written anywhere. It refuses any database but staging.
set -u
URL="$1"; OUT_DIR="$2"; STORIES_ARG="${3:-}"; ENV_FILE="${4:-.env.local}"
envval() { grep -E "^$1=" "$ENV_FILE" | head -1 | cut -d= -f2- | tr -d '\r' | sed -E 's/^"(.*)"$/\1/'; }
export NEXT_PUBLIC_SUPABASE_URL="$(envval NEXT_PUBLIC_SUPABASE_URL)" NEXT_PUBLIC_SUPABASE_ANON_KEY="$(envval NEXT_PUBLIC_SUPABASE_ANON_KEY)" SUPABASE_SERVICE_ROLE_KEY="$(envval SUPABASE_SERVICE_ROLE_KEY)"
case "$NEXT_PUBLIC_SUPABASE_URL" in *icpvzwxyjsdgyqfkwycw*) ;; *) echo "refusing: the env file does not point at staging"; exit 2;; esac
export SITE_ACCESS_PASSWORD="$(envval PREVIEW_SITE_ACCESS_PASSWORD)"
[ -n "$SITE_ACCESS_PASSWORD" ] || { echo "missing: PREVIEW_SITE_ACCESS_PASSWORD in $ENV_FILE"; exit 2; }
export PLAYWRIGHT_BASE_URL="$URL" NEXT_PUBLIC_SC_FLOW_V2=on
[ -n "$STORIES_ARG" ] && export STORIES="$STORIES_ARG"
RUN_DIR="$(mktemp -d)/run"
SINCE=$(date -u +%Y-%m-%dT%H:%M:%SZ)
START=$(date +%s)
if [ -n "${LIVE_SPEC:-}" ]; then
  # Another live spec beside the Small Claims stories (owner, 2 Dec 2026): other-courts (item 6), reading-fails (item 2). Its
  # own tables (one row per page, PASS or FAIL) and screenshots, no Small Claims answer key.
  npx playwright test "tests/browser/acceptance/${LIVE_SPEC}-live.spec.ts" --workers=3 --output "$RUN_DIR" > "$RUN_DIR.log" 2>&1
  echo "playwright exit $? in $(( $(date +%s) - START ))s"
  unset SITE_ACCESS_PASSWORD SUPABASE_SERVICE_ROLE_KEY
  mkdir -p "$OUT_DIR"
  find "$RUN_DIR" -name "*.jpg" -exec cp {} "$OUT_DIR/" \;
  { echo "# ${LIVE_SPEC}, live: $URL (${PREVIEW_COMMIT:-$(git rev-parse --short HEAD)})"; echo; echo "| Case | Page | Words seen | PASS/FAIL | Why |"; echo "|---|---|---|---|---|"; cat $(find "$RUN_DIR" -name "*.md" ! -name "error-context.md" | sort) 2>/dev/null; } > "$OUT_DIR/${LIVE_SPEC}.md"
  grep -cE "\| FAIL \|" "$OUT_DIR/${LIVE_SPEC}.md" | sed 's/^/failing pages: /'
  exit 0
fi
npx playwright test tests/browser/acceptance/small-claims-journeys.spec.ts --workers=8 --output "$RUN_DIR" > "$RUN_DIR.log" 2>&1
echo "playwright exit $? in $(( $(date +%s) - START ))s"
unset SITE_ACCESS_PASSWORD SUPABASE_SERVICE_ROLE_KEY
grep -E "passed|failed|flaky" "$RUN_DIR.log" | tail -3
# The preview's own commit when given (PREVIEW_COMMIT); else this checkout's (the script's, which may differ).
COMMIT="${PREVIEW_COMMIT:-$(git rev-parse --short HEAD)}"
npx tsx tests/browser/acceptance/liveTable.ts "$RUN_DIR" "$OUT_DIR" --preview "$URL" --commit "$COMMIT"
[ -f .tmp-src/aiSpend.mts ] && npx tsx .tmp-src/aiSpend.mts "$SINCE" 2>&1 | tail -1
