#!/usr/bin/env bash
# THE LIVE RUN (site owner, 2 Dec 2026: "the only test that counts is the live run"). Every story of
# docs/acceptance/small-claims-journeys.md, in parallel, in a real browser, against a Ready Vercel preview with the real AI;
# every page screenshotted; then tests/browser/acceptance/liveTable.ts writes one row per story and page (the words seen,
# the answer-key words, PASS or FAIL) and copies the screenshots, into OUT_DIR. Prints the AI spend of the run when
# .tmp-src/aiSpend.mts is present (staging's ai_call_log, token counts only).
#
# Usage: bash scripts/browser/liveRun.sh <preview URL> <out dir> [stories, default all] [env file, default .env.local]
#   LIVE_VIEWPORT=phone runs every spec as a real phone (Playwright's Pixel 7, 412 x 839; tests/browser/acceptance/phone.ts)
#   and adds rule (phone): nothing cut off. Check its width: npx tsx scripts/browser/phoneWidths.ts <out dir>.
#   PREVIEW_COMMIT=<sha> names the preview's commit in summary.md.
#   LIVE_SPEC=<name> runs tests/browser/acceptance/<name>-live.spec.ts instead (other-courts, reading-fails).
# Secrets: the preview's gate password (PREVIEW_SITE_ACCESS_PASSWORD) and the staging keys are read from the env file
# inside this script, never printed, never written anywhere. It refuses any database but staging.
set -u
URL="$1"; OUT_DIR="$2"; STORIES_ARG="${3:-}"; ENV_FILE="${4:-.env.local}"

# ONE LIVE RUN AT A TIME, ENFORCED (owner, 6 Dec 2026: overlapping runs gave false timeouts and a contaminated result on 5 Dec).
# The lock is a directory taken with an atomic mkdir (LIVE_RUN_LOCK, default $TEMP/courtsimplified-live-run.lock) holding the
# holder's pid. A second run refuses (exit 3) while that pid is alive; a lock whose pid is gone is stale and is removed; the lock is
# released on any exit, failure or interrupt. test:live-run-lock checks all three.
LOCK="${LIVE_RUN_LOCK:-${TEMP:-${TMPDIR:-/tmp}}/courtsimplified-live-run.lock}"
if ! mkdir "$LOCK" 2>/dev/null; then
  HOLDER="$(cat "$LOCK/pid" 2>/dev/null || true)"
  if [ -n "$HOLDER" ] && kill -0 "$HOLDER" 2>/dev/null; then
    echo "refusing: another live run holds the lock ($LOCK, pid $HOLDER, started $(cat "$LOCK/started" 2>/dev/null || echo unknown)). One live run at a time." >&2
    exit 3
  fi
  echo "note: removing a stale live-run lock (pid ${HOLDER:-unknown} is gone)" >&2
  rm -rf "$LOCK"
  mkdir "$LOCK" 2>/dev/null || { echo "refusing: cannot take the live-run lock ($LOCK)" >&2; exit 3; }
fi
echo $$ > "$LOCK/pid"
date -u +%Y-%m-%dT%H:%M:%SZ > "$LOCK/started"
trap 'rm -rf "$LOCK"' EXIT
trap 'exit 130' INT TERM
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
  # Every link a page showed: each host but CanLII must answer 200; a CanLII address is never fetched (round 4, 6 Dec 2026).
  if [ -n "$(find "$RUN_DIR" -name links-pages.json)" ]; then
    find "$RUN_DIR" -name links-pages.json -exec cp {} "$OUT_DIR/" \;
    node --import tsx scripts/verification/checkSourceLinks.ts --from-run "$RUN_DIR" > "$OUT_DIR/links.md" 2>&1; tail -1 "$OUT_DIR/links.md"
  fi
  exit 0
fi
# WORKERS (owner, 6 Dec 2026: "measure the highest worker count that gives no false timeouts, make it the default"). Measured, each a
# clean solo phone run of all 25 stories on one preview (main's tree, 8ea0cd40): 8 workers 286 s, 268 pages, 1 failing (a 15 s "continue"
# press, story 8b); 6 workers 309 s, 2 failing (the same press, stories 16 and 21); 4 workers 394 s, 266 pages, 0 failing. The failing
# story changes between runs, so one run each is noisy; 4 is the highest count seen with none. LIVE_WORKERS overrides it.
npx playwright test tests/browser/acceptance/small-claims-journeys.spec.ts --workers="${LIVE_WORKERS:-4}" --output "$RUN_DIR" > "$RUN_DIR.log" 2>&1
echo "playwright exit $? in $(( $(date +%s) - START ))s"
unset SITE_ACCESS_PASSWORD SUPABASE_SERVICE_ROLE_KEY
grep -E "passed|failed|flaky" "$RUN_DIR.log" | tail -3
node scripts/browser/readingTimes.mjs "$RUN_DIR" 2>/dev/null || true
grep -h SLOW-PRESS "$RUN_DIR.log" 2>/dev/null | sort | uniq -c | head -8
# The preview's own commit when given (PREVIEW_COMMIT); else this checkout's (the script's, which may differ).
COMMIT="${PREVIEW_COMMIT:-$(git rev-parse --short HEAD)}"
# The link check is NOT part of this run (owner, 6 Dec 2026): it runs only with LIVE_SPEC=source-links, on a PR that changes how a
# source address becomes a link, or when asked.
npx tsx tests/browser/acceptance/liveTable.ts "$RUN_DIR" "$OUT_DIR" --preview "$URL" --commit "$COMMIT"
[ -f .tmp-src/aiSpend.mts ] && npx tsx .tmp-src/aiSpend.mts "$SINCE" 2>&1 | tail -1
