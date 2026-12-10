# Places list: chore/acceptance-server-log (see why the acceptance runs stall at the home page's reading)

## The fact

Where the home page's reading request spends its time. On 10 Dec 2026 four acceptance runs (target=build) stalled at the
home page's reading for 20 to 40 minutes at a time ("page 1's questions never showed under the story"). Staging's
ai_call_log shows, in every stall window, no reading row and one safety row per story: the request stops before this route's
own safety check. The built site's log was never kept, and the route logs nothing.

## Every place

Count: 1 route timed, 1 workflow step.
- Worked out: app/api/case/understand/route.ts:34-44 (`timer`), and a mark after each step in postUnlabelled: names-read,
  signed-in, limit, body, user, case, safety, reading-<status>; POST (the end of the file) logs received and answered
  around withRequestNames. Each line is a step name and milliseconds only, never a word of the request
  (test:no-words-in-logs).
- Shown: nowhere on the site. .github/workflows/courtsimplified-acceptance.yml "The site's log (target=build)" prints the
  matching lines of server.log into the job log (never uploaded: the job log hides every secret).
- Stored: nothing.

## How searched

grep `aiLimitResponse`, `getAuthenticatedOwnedCase`, `checkStoryBeforeAnalysis`, `withRequestNames` in the route; ai_call_log
on staging (call_type, latency_ms, created_at only) for 04:30 to 08:15 UTC on 10 Dec 2026.

## Owner

app/api/case/understand/route.ts (the one reading route).
