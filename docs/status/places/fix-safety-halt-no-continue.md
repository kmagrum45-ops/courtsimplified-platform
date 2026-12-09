# Places: fix/safety-halt-no-continue

## The fact

When the safety check finds immediate danger, the page says "this intake cannot continue right now"
(IMMEDIATE_DANGER_MESSAGE, src/lib/content-library/crisisMessages.ts:58-61). The page must then offer no way on.
Owner's note of 8 Dec 2026, item 2: the Continue under that message contradicts it. The 10 Oct direction cited by
#269 (dd7fedc0) covers only when the safety question is asked; it says nothing about continuing, so the way on is
removed. contentInventory.ts:495 already records the intended behaviour: "The intake HALTS."

THE OWNER'S DECISIONS ON THE SAFETY HALT (8 Dec 2026), added to this PR: (1) persist the halt as a marker with the case
(no words, no category, no story text) so a refresh, Back or return shows the safety page first; (2) the safety check runs
before the tribunal rule, for every story; (3) the server enforces the halt, and a check that fails twice shows the 911
and support lines prominently and the check runs again at the next step; (4) Family halts too.

The 10 Oct direction, as recorded (commit dd7fedc0, #269): "Owner direction (2026-10-10/11): the safety question was asked
of everyone, including a defendant in a deck dispute. Now asked only when the person's words suggest a threat, violence,
harassment or fear, or the safety check flags distress. The safety check still reads every turn." It says nothing about
continuing after a halt, so under decision 1 a halted case does not continue: the marker is never cleared.

## Every place

- Stored: `master_result.safetyHalt = { at }` (new, the time only), written by the server only:
  src/lib/case-system/intake/analysisSafetyGate.ts recordInCase (with `safetyCheck`, on an immediate-danger result) and
  recordSafetyHalt (the safety-check route, page 1's check, app/api/intake/safety-check/route.ts). Also read: the saved
  check `master_result.safetyCheck.classification` (analysisSafetyGate.ts, existing). Kept on the builder's re-save
  (app/builder/page.tsx:1065, beside safetyCheck).
- Worked out: src/lib/case-system/intake/dangerWords.ts `caseHalted` (the one rule), `SAFETY_HALT_KEY`, `haltedResponse` (no network, so a page reading it sends no work request).
- Enforced on the server: src/lib/security/intakeGuidanceGate.ts (every route behind withConfirmedGuidance: the three
  analyze routes, /api/case/read, review, stage-answer, strategy, chat, events, form-applicability, generate-form,
  guided-assistant, law, sourced-questions, rules/procedures and the workspace routes); app/api/case/understand/route.ts
  (refuses a halted case, then checks the story again before reading it); app/api/{small-claims,civil,family}/analyze
  (no analysis on their own immediate-danger result). Refusal: analysisSafetyGate.ts haltedResponse (423, the fixed
  message).
- Shown: app/_components/SafetyHalt.tsx (new, the halt's one display piece: the fixed message); app/_components/
  IntakeRecovery.tsx (a halted case shows only the safety page on every intake screen: page 1, page 2, Civil, Family, the
  review panel); app/cases/[id]/layout.tsx (every case page and tab); app/_components/HomeLocationGate.tsx,
  app/builder/_components/CivilIntake.tsx and FamilyIntake.tsx (the halt now, in SafetyHalt).
- A check that fails twice: page 1 shows SafetyCheckUnavailable (existing words, Family's of 2026-10-18: the 911 line and
  the support lines) and goes on; the next step's server checks again (/api/case/understand, the analyze routes).
- Order: page 1 checks before the tribunal rule (checkSafetyFirst, HomeLocationGate.tsx continueToIntake).
- Family: FamilyIntake.tsx halts on immediate danger (its own check, the route's late check, the server's 423); its old
  panel ("this intake cannot continue right now" beside "you can carry on") now shows for distress only.

## The halt's way on (this PR's first part)

### Where the halt is decided (3)

- app/_components/HomeLocationGate.tsx:373-374 (page 1, every court's first page: ensureSafetyChecked)
- app/builder/_components/CivilIntake.tsx:734 and :794 (Civil builder intake; :794 is the route's late check)
- src/lib/case-system/intake/orchestrateIntakeTurn.ts:363 (the older question engine; returns halted with no next
  question, so there is no way on to remove; the fixture harness drives it)

### Where it is shown, and the ways on beside it

HomeLocationGate.tsx (page 1), halt box at :619. Ways on drawn while it shows, before this change:
- :857 the read-story button ("Continue" / "Read my story again" / "Continue to ... intake") -- the one the owner saw
- :628 the reading card (CaseUnderstandingCard, its own Continue)
- :645 the switch-path suggestion card (its continue choices)
- :729 the several-matters card (its continue choices)
- :861 the questions (CaseQuestions, its own next-step button)

CivilIntake.tsx, halt box at :956. Ways on drawn while it shows, before this change:
- :1357 "Continue without them" (sourced questions loading)
- :1364 civil-intake-continue ("Continue to your next steps")

Not changed, for the owner (a decision, not a fix):
- app/builder/_components/FamilyIntake.tsx:930-941: Family never halts (owner's decision of 2026-09-17, recorded at
  FamilyIntake.tsx:652-670, flagged there for the clinical reviewer). It shows the same IMMEDIATE_DANGER_MESSAGE,
  whose words say "this intake cannot continue right now", followed by "Your intake below is saved and you can carry
  on with it whenever you are ready." The words contradict the decision; which one changes is the owner's call.
- HomeLocationGate.tsx:373 halts on page 1 for every court, Family included, which differs from the 17 Sep Family
  decision. Since 2 Dec (the two pages). Owner's call.

## How searched

- grep "IMMEDIATE_DANGER_MESSAGE|immediate-danger|cannot continue right now" over app/ and src/ (24 lines, 11 files).
- grep "safetyHalt" in each file that sets it (HomeLocationGate 4 lines, CivilIntake 5 lines).
- Every top-level block rendered after the halt box in HomeLocationGate.tsx:621-862 read for a button that moves on.
- grep "handleAnalyze" in CivilIntake.tsx for every button that runs it.

## Owner

The halt is one state per page (safetyHalt). Each page hides every way on while it is set, and every way-on handler
(continueToIntake, openIntake, handleAnalyze) returns while it is set, so a control the page does not draw itself (the
review panel's "Show my next step", which reaches handleAnalyze through runContinue("civil"), IntakeRecovery.tsx:485) or
a retry cannot get through. No new copy of the message; no new wording.

## The everywhere review (separate agent, 8 Dec 2026), and what is NOT fixed here

Fixed in this PR after the review: the three handlers return on the halt (review items 7, 8); the guard checks it.

The review's open items, and what the owner's decisions of 8 Dec 2026 made of them (all fixed in this PR except 6 and 7):
1. Refresh or Back lost the halt: FIXED (decision 1), the marker with the case and the safety page first
   (IntakeRecovery.tsx, cases/[id]/layout.tsx).
2. The tribunal rule answered before the safety pass: FIXED (decision 2), checkSafetyFirst runs first.
3. A check that failed twice carried on with no server backstop: FIXED (decision 3), the support lines show and
   /api/case/understand checks the story again before reading it; the analyze routes check too.
4. The server recorded a danger result and never stopped: FIXED (decision 3), the gate and the routes refuse (423).
5. Family never halted in the builder: FIXED (decision 4).
6. Guests: the safety route refuses them (route.ts:60); guests were removed (sign-in first). Not changed.
7. Editing the story does not clear the halt. Under decision 1 a halted case does not continue; whether a changed story
   may be checked again and the halt lifted is a question for the owner.

## Files changed

- app/_components/HomeLocationGate.tsx
- app/builder/_components/CivilIntake.tsx
- app/builder/_components/FamilyIntake.tsx
- app/_components/SafetyHalt.tsx (new)
- app/_components/IntakeRecovery.tsx
- app/cases/[id]/layout.tsx
- app/builder/page.tsx (keeps the marker on the re-save, beside safetyCheck, :1065)
- app/api/intake/safety-check/route.ts
- app/api/case/understand/route.ts
- app/api/small-claims/analyze/route.ts, app/api/civil/analyze/route.ts, app/api/family/analyze/route.ts
- src/lib/case-system/intake/clientSafetyCheck.ts (the case id with the check)
- src/lib/case-system/intake/dangerWords.ts (caseHalted, SAFETY_HALT_KEY, HALTED_REPLY, haltedResponse)
- src/lib/case-system/intake/analysisSafetyGate.ts (the marker with a danger result; recordSafetyHalt; haltedResponse)
- src/lib/security/intakeGuidanceGate.ts
- scripts/verification/verifySafetyPassCoverage.ts (guards: no way on while the halt shows; the handlers; the halt kept
  and enforced)

File count of src/lib/case-system: unchanged (no file added there; the new component is in app/).
