# Places: fix/safety-halt-no-continue

## The fact

When the safety check finds immediate danger, the page says "this intake cannot continue right now"
(IMMEDIATE_DANGER_MESSAGE, src/lib/content-library/crisisMessages.ts:58-61). The page must then offer no way on.
Owner's note of 8 Dec 2026, item 2: the Continue under that message contradicts it. The 10 Oct direction cited by
#269 (dd7fedc0) covers only when the safety question is asked; it says nothing about continuing, so the way on is
removed. contentInventory.ts:495 already records the intended behaviour: "The intake HALTS."

## Every place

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

Not fixed here, each a decision for the owner (the halt lives only in page memory today):
1. Refresh or Back loses the halt (HomeLocationGate.tsx:188, CivilIntake.tsx:572 are useState); on Small Claims the saved
   questions come back and their "Show my case" (CaseQuestions.tsx:178-192) goes on. Holding it needs the halt saved with
   the case: storing a safety finding about a person is sensitive data.
2. The tribunal rule answers before the safety pass (HomeLocationGate.tsx:452-457): a tribunal story is never checked.
3. A check that fails twice carries on (fails open by design, clientSafetyCheck.ts), and the Small Claims two pages reach
   no analyze route: /api/case/understand and /api/case/read run no safety pass, so there is no server backstop.
4. The server records a danger result and never stops the analysis (analysisSafetyGate.ts:15-18; civil/analyze 135-150).
5. Family: page 1 halts it (HomeLocationGate.tsx:373), the builder never does (FamilyIntake.tsx:930-943) under words that
   say it cannot continue.
6. Guests: the safety route refuses them (route.ts:60) and the page goes on; guests were removed (sign-in first), so this
   is reachable only if a guest path returns.
7. Editing the story never clears the halt: the person stays stopped until they reload.

## Files changed

- app/_components/HomeLocationGate.tsx
- app/builder/_components/CivilIntake.tsx
- scripts/verification/verifySafetyPassCoverage.ts (guard: no way on is drawn while the halt shows)

File count of src/lib/case-system: unchanged (no file there is touched).
