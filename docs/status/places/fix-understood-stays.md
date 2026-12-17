# Places list: fix/understood-stays

## The fact

"Here is what we understood" stays on screen until the person moves on with Continue (owner's round of 15 Dec 2026, E8: "flashed for about one second: keep it on screen until the person moves on (Continue)").

Cause: page 1 (`app/_components/HomeLocationGate.tsx` `continueToIntake`, line 505) drew the reading's card (`setUnderstood`, :436) and then, when the reading agreed with Small Claims (no tribunal, no regime of its own), opened the questions at once (`goToIntake(path, answers, false)`). The card showed for about as long as the save took.

This applies in Small Claims (the two pages), to both sides. A reading that points elsewhere already stayed until the person chose.

## Every place

### Stored (1)

- The reading, held on page 1 as `understood` (`HomeLocationGate.tsx:436`) and saved with the case (`home.understood`).

### Worked out (1)

- `app/_components/HomeLocationGate.tsx:505`: the opening at once when the reading agrees with Small Claims. Removed: the card's own Continue opens the questions, by the same path (`openIntake` → `goToIntake(path, answers, false)`, :304-313; `accepted` is false for Small Claims there too).

### Shown (1)

- `app/_components/CaseUnderstandingCard.tsx:241-253`: "Continue with Small Claims Court" (`case-understanding-continue-suggested`), drawn when the reading agrees with the court chosen at the start. Unchanged.

Not changed: when the reading failed or was skipped (`readingFailedRef`, :503), there is no card to show, and the questions open from the story as before.

Count: 1 stored, 1 worked out, 1 shown (3).

## Owner

`HomeLocationGate.tsx` `continueToIntake`, the one place page 1 moves on after a reading.

## How searched

- `grep -n "openIntake(\|goToIntake(\|setQuestionsOpen(true\|setUnderstood("` in HomeLocationGate.tsx: every way page 1 moves on. Only :505 moved on without a click.
- `grep -rn "case-understanding-continue"` in tests: `small-claims-journeys.spec.ts:429` and `:616`, `back-forward-live.spec.ts:108`, `court-office-live.spec.ts:119` and `other-courts-live.spec.ts:87` already press the card's Continue whenever the card shows, so every run goes on through it.
- `grep -rln "HomeLocationGate" scripts/verification`: 23 suites. None asserts the opening at once.
