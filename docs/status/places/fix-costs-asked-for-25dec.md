# Places list: the owner's fix 2 of 25 Dec 2026 (after the live Chrome test of T5)

The owner approved rows 171-180 of needs-review-wording.md on 25 Dec 2026, and asked for two fixes, free checks only, then
merge. Fix 1 ("that day" takes the day of the event told just before it) changes storyEvents.ts, which is in the key of CI's
paid ten-run "when it happened" check; the owner chose (25 Dec 2026) to merge fix 2 now and hold fix 1 on its own branch
until they say that check may run. This list is fix 2 only. A rule for every story, never a T5 patch.

## The fact

Page 2's Money group (and the Overview, which uses the same money rule): "Court costs: asked for", and the interest line,
when the story asks for them. Before: "What you want" folds into the amount's line (fix list of 24 Dec 2026, item 4), so its
words "plus pre-judgment and post-judgment interest and court costs" were drawn nowhere.

## Every place

- Stored: nothing new. Read from the held "What you want" words (the `wants` slot) and the held interest facts
  (interestFrom, interestUnder, interestRate).
- Worked out (THE ONE OWNER): src/lib/case-system/caseFile/moneyOnce.ts:69 askedBesidesMoneyOf, beside moneyFoldsOf (the
  rule that folds "What you want" into the amount). 1 place.
- Shown (2 places, both call it): page 2, src/lib/case-system/flow/reviewLines.ts:108 withMoneyOnce (`asked` on the amount's
  line), drawn by app/builder/_flow/CaseTogether.tsx:209 under the claim's parts; the Overview and the printable case file,
  app/cases/_components/CaseFilePanel.tsx:105 (amountAsked, under the parts).
- Words by id: src/lib/case-system/copy/flowCopy.ts:430 MONEY_ASKED_FOR.
- The AI is given nothing new.

## How searched

`moneyFoldsOf(` (4 callers: moneyOnce.ts, storyLines.ts:133, reviewLines.ts, CaseFilePanel.tsx:101),
  `parts?.length` and `amountParts` in app (3 lines, 2 files), the words "court costs" in app and the copy files (none before
  this change). storyLines.ts heldExtraLines folds only extras into extras; "What you want" is a slot, drawn by
  CaseFilePanel.tsx, so it needed no change.

## Owner

moneyOnce.ts askedBesidesMoneyOf.

## Built

- src/lib/case-system/caseFile/moneyOnce.ts: askedBesidesMoneyOf.
- src/lib/case-system/flow/reviewLines.ts, app/builder/_flow/CaseTogether.tsx, app/cases/_components/CaseFilePanel.tsx.
- src/lib/case-system/copy/flowCopy.ts: MONEY_ASKED_FOR.
- Checks: scripts/verification/savedReadings/expected.ts (T5 fix 2 rows) and pages.ts (draws the asked lines as the
  screens do).
- docs/status/needs-review-wording.md: rows 171-180 approved by the owner, 25 Dec 2026; row 181 (the new lines).

## Found, not fixed

- Fix 1 (an event's "that day") is built and checked on the free checks but held, by the owner's choice, until the paid
  ten-run check may run.
