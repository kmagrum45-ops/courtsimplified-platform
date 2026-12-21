# Page 1 waits for the story reading, and never shows a form without it (site owner, 20 and 21 Dec 2026)

20 Dec: page 1 waits 150 s, then "This is taking longer than usual. We're still working on it." and on to 240 s; the owner's
waiting line and a progress line that moves along.

21 Dec (URGENT, the owner's live test, production case c0fcf711): page 1 gave up at its old 90 s with "Reading your story is
taking longer than expected, so these questions come from what you wrote." and an empty form. Production's log: the reading
ended valid after 102.5 s, 20 s after the page had given up, and its result was thrown away. The owner's order:

- Delete the empty fallback, its banner and the code path behind it. Page 1 never shows the form without the reading while the
  reading can still finish.
- The reading goes on on the server even if the page stops waiting; the page checks for the result and fills itself in when it
  arrives (no reload needed).
- Only if the reading fails (an error, or 240 s passed): "We couldn't finish reading your story. Your story is saved." and
  "Try again". When the AI service is unavailable or out of credit: "Our reading service isn't available right now. Your
  story is saved; please try again later."
- Live rule: a run fails if page 1 ever shows a fallback or a "taking longer than expected" form.

## The fact

What page 1 does between "Read my story" and the reading's card: how long it waits, what it says, how it gets a reading the
server finished after the page's request dropped, and what it shows when there is no reading.

## Every place

Stored (3):

- `home.readingFallback` ("slow" | "failed"): `app/_components/HomeLocationGate.tsx:209-212`, `src/lib/case-system/caseFile/fieldFacts.ts:63`.
  DELETED; replaced by `home.readingStopped` ("unfinished" | "service"), page state, same two places.
- `home.continuedWith` (`HomeLocationGate.tsx:227`): set by the deleted fallback path (:516 -> goToIntake -> :339) to open the
  questions without a reading. That path is deleted; continuedWith is now set only by the reading card's Continue, as before.
- NEW `master_result.intakeReading` `{ readingId, at, understanding, answer }` or `{ readingId, at, stopped }`: written by
  `app/api/case/understand/route.ts` through `src/lib/case-system/updateCaseRecord.ts` updateMasterResult (one key, atomic,
  as /api/case/read writes casePicture); read only by that route's GET. A hand-over, never read by any screen: the page copies
  the reading into `home.understood` as before, and the page's next save (the whole master_result from the browser,
  `app/api/cases/route.ts:91`) drops it.
  Listed in `src/lib/case-system/storage/storyDataRegistry.ts` as "analysis-gate" (handed over only for the reading id the page made
  for the story in its box; test:story-data-registry).

Worked out (6):

- `HomeLocationGate.tsx:59` READING_LIMIT_MS (90 s) -> `app/_components/usualWait.ts` READING_SLOW_AFTER_MS (150 s), READING_LAST_WAIT_MS (240 s).
- `HomeLocationGate.tsx:392-452` understandStory: sends a reading id; when its request drops it checks the route's GET until
  240 s; sets readingStopped instead of the fallback (4 places: no case id :410, "unavailable" :429, the catch :450, and the
  stale clear :435).
- `HomeLocationGate.tsx:510-517` continueToIntake: the `readingFailedRef` branch that saved and opened the questions without a
  reading (goToIntake) is DELETED, with `readingFailedRef` (:207).
- `src/lib/case-system/understanding/understandCase.ts:207` INTAKE_READING_TIME_MS (250 s) for page 1's one call; the
  unavailable result says `cause: "service"` when the model call failed for the service (credit, key, rate limit, outage):
  `src/lib/case-system/openaiClient.ts` isServiceUnavailableError, beside isRateLimitError (:328).
- `app/api/case/understand/route.ts`: no `request.signal` to the reading (the reading goes on when the page drops); keeps the
  result (above); new GET; `skipped: "unavailable"` carries the cause.
- `src/lib/case-system/understanding/understandInput.ts:23` isUnderstandingBody and `src/lib/case-system/understanding/understandRequest.ts` understandRequestBody:
  the body may carry the reading id (a UUID), nothing else new.

Shown (4):

- `src/lib/case-system/copy/flowCopy.ts:439` READING_FALLBACK: DELETED. New READING_STOPPED (the owner's two messages),
  READING_PROGRESS.reading (the owner's waiting line), READING_STEPS, READING_STILL_WORKING, READING_TRY_AGAIN.
- `HomeLocationGate.tsx:907` the waiting line (`read-progress`, now `app/_components/ReadingProgress.tsx`); :909 the fallback box
  (`reading-fallback`) DELETED, replaced by `reading-stopped` with "Try again" (`reading-try-again`); the "Read my story" button
  is not drawn beside it.
- `app/builder/_components/StageAnswerPanel.tsx:1931` (`stage-reading-story`): the same waiting line, through ReadingProgress.
- Comments with the old times: `app/builder/page.tsx:1355`.

Tests (6): `tests/browser/acceptance/small-claims-journeys.spec.ts:766` (page 1's wait; new rows W1 waiting line, W2 the
reading finishes inside the wait and never a fallback), `journeyRows.ts`, `reading-fails-live.spec.ts` (rewritten: the
message and "Try again", never questions; story 15 now read with the reading on), `story-change-live.spec.ts:71, 87`,
`scripts/verification/verifyUsualWaitAgrees.ts` check 4, `scripts/verification/verifyUnderstandRequest.ts` (the body).

Also changed with it (6):

- `src/lib/supabase/serverAuth.ts` authenticatedCaseClient: the one per-request client the route writes with (six routes still
  carry their own copy, `app/api/case/read`, `cases/drafts`, `event-candidates`, `events`, `facts`, `form-applicability`:
  found, not changed here).
- `scripts/verification/oneWriterAllowed.json` and `verifyOneWriter.ts` OWNER_APPROVED_GROWTH: the route's one write, with the
  owner's words of 21 Dec 2026 ("The reading runs on the server and keeps going even if the page waits a long time; the page
  checks for the result and fills itself in when it arrives").
- `scripts/verification/verifyStoryAcknowledgement.ts` check 8 (every reading page 1 takes passes keptAcknowledgement, through
  takeReading; E8: continueToIntake never opens the questions, a failed reading included) and `verifyUiFaults.ts` (f).
- New live story T5 (the owner's story, exactly): `docs/acceptance/small-claims-journeys.md` (Story T5, with the owner's expected
  values) and `docs/acceptance/answer-key.json` (T5: plaintiff group, $8,895, interest from September 30, 2026).

## Owner

Times: `app/_components/usualWait.ts`. Words: `flowCopy.ts`. The waiting line: `ReadingProgress.tsx`. The hand-over of a
finished reading: `app/api/case/understand/route.ts` (one writer, one reader).

## How searched

`grep -rn "READING_PROGRESS\|READING_FALLBACK\|READING_LIMIT_MS\|readingFallback\|readingFailedRef\|continuedWith"`,
`grep -rn "UNDERSTAND_TIME_MS\|understandMs\|isUnderstandingBody\|understandRequestBody"`, the words on screen
`grep -rn "longer than expected\|come from what you wrote\|40 to 50\|minute and a half"` over app, src and tests, and the
live specs' waits `grep -rn "read-progress\|reading-fallback\|read-story"` over tests/browser.
