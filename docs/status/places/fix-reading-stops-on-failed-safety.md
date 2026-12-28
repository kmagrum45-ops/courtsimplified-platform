# Places: page 1 stops plainly when the safety check fails, and every failed AI call on page 1 logs what kind of failure it was

## The fact

Two things, one decision (site owner, 28 Dec 2026, item 2): "Add the error-kind logging now (error class, HTTP status,
which call: safety check or reading; never the story, never keys) ... and if the safety check fails, the page must say so
plainly and offer 'Try again', not hang."

What happened (Lane B's phone runs on production, 28 Dec 2026, 03:34Z and 03:45Z): both tries of the page's safety check
(`/api/intake/safety-check`) answered 500 and both tries of the reading's own safety gate failed within about two seconds;
the reading (`/api/case/understand`) then ran to page 1's 240 s wait, so "Reading your story..." stayed on screen for four
minutes before "We couldn't finish reading your story". Every log line said only "failed": the cause could not be found.

This replaces page 1's "carry on after a failed check" (clientSafetyCheck.ts "FAILS OPEN"): on page 1, a check that could
not run twice now stops before the reading, with the fixed safety resources still shown (SafetyCheckUnavailable) and
"Try again". The Civil and Family intakes and the tribunal notice are unchanged (no reading follows them on page 1).

Courts: every court's page 1 (HomeLocationGate.tsx). Sides: both.

## Every place

Stored (1):
- `home.readingStopped` (`src/lib/case-system/caseFile/fieldFacts.ts:63`, page state): gains the value "safety" (CHANGED).

Worked out (6):
- `src/lib/logging/aiFailureLog.ts` (NEW) `logAiFailure`: THE ONE OWNER of the log line for a failed AI call: which call,
  the error's class, its HTTP status and code, never its message, the story or a key.
- `app/api/intake/safety-check/route.ts:116-118` (CHANGED): its catch logs through logAiFailure ("safety check (page)").
- `src/lib/case-system/intake/analysisSafetyGate.ts:189-192` (CHANGED): each failed try logs through logAiFailure ("safety
  check (before reading)"); its summary line stays.
- `app/api/case/understand/route.ts:79` (CHANGED): passes understandCase the same reasoner it uses by default
  (reasonWithModel, with INTAKE_READING_TIME_MS and intakeOnly), wrapped only to keep the error, and logs a reading that
  gave no answer through logAiFailure ("reading"). understandCase.ts is a paid-run key file and is not changed.
- `src/lib/case-system/intake/clientSafetyCheck.ts` ensureSafetyChecked (not changed: still tries twice and says "failed").
- `app/_components/HomeLocationGate.tsx:411-421` checkSafetyFirst and `:436-438` understandStory (CHANGED): "failed" stops
  page 1's reading with readingStopped "safety"; the tribunal path (`:560`) reads only "halt" (no reading follows it).

Shown (3):
- Page 1's stopped message (`app/_components/HomeLocationGate.tsx:976-980`) with READING_STOPPED.safety
  (`src/lib/case-system/copy/flowCopy.ts:608`, NEW words) and its "Try again" (CHANGED).
- Page 1's "Our safety check could not run just now" (`app/builder/_components/SafetyCheckUnavailable.tsx`, not changed).
- The live check `tests/browser/acceptance/reading-fails-live.spec.ts` (CHANGED: a "safety" mode, the safety check forced to
  fail: the message and "Try again" at once, and no reading sent).

Count: 1 stored, 6 worked out (1 new, 4 changed), 3 shown (2 changed). 10 places, 7 changed or new.

## How searched

- `grep -rn "ensureSafetyChecked" app src`: HomeLocationGate.tsx, CivilIntake.tsx, FamilyIntake.tsx.
- `grep -rn "READING_STOPPED\|reading-stopped\|readingStopped" app src tests scripts`.
- `grep -n "console.error" app/api/intake/safety-check/route.ts`; `grep -rn "Safety check before analysis failed" src app`.
- `vercel logs -p courtsimplified-platform --environment production --query "api"` over 03:25Z-04:05Z, 28 Dec 2026.

## Owner

`src/lib/logging/aiFailureLog.ts` logAiFailure (the log line); `app/_components/HomeLocationGate.tsx` checkSafetyFirst
(page 1's stop).
