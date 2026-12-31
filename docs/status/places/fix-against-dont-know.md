# Places list: fix/against-dont-know

## The fact

Whom the claim is against, when the story names a person "of" a business with no company word ("TEST Mike Doyle of TEST Brightline Renovations"). Lane B's L-1 rerun of 30 Dec 2026 on production b89b24738, line R84. The owner's words (29 Dec): "\"Who are you making the claim against?\" (person / business / both) asked once for \"X of Y\"; \"I don't know\" accepted with the r. 5.06(1) quote." Page 1 offered only the person, the business and both: no "I don't know".

What "I don't know" does was decided by the owner on 27 Dec 2026 (night): "Brightline on Mike's entry: DECIDED, keep it (\"I don't know\" answer; r. 5.06(1)). Do not ask again." So it ends in the same rows as "the person": Mike's entry, with the business name as the other name he uses. It is not asked again.

## Every place

Worked out (the one owner):
- `src/lib/case-system/parties/parties.ts:758` -- AgainstChoice gains "unknown".
- `src/lib/case-system/parties/parties.ts:776` -- withAgainstChosen: "unknown" makes the person's row, with the business name as the other name used, exactly as "person".

Shown:
- `app/_components/PartiesStep.tsx:446` -- the fourth button, `parties-against-unknown`, in the words already used for "Is it incorporated?" (flowCopy.ts AGAINST_WORDS.unknown, "I don't know"). The r. 5.06 (1) quote below the buttons is unchanged.

Read (unchanged):
- `scripts/verification/savedReadings/savedCase.ts:204` -- replays a saved "against" answer through withAgainstChosen (any AgainstChoice).
- `scripts/verification/regression/ownerRun.ts:207` -- presses "both" when shown.

Count: 1 rule (withAgainstChosen), 1 button row; no copy elsewhere.

## How searched

- `grep -rn "AgainstChoice\|withAgainstChosen\|parties-against-\|chooseAgainst" app src scripts`
- The words on screen: `grep -rn "Who are you making the claim against" src app` (flowCopy.ts:377 only).
- The owner's earlier decision: memory, owner decisions of 27 Dec 2026 night.

## Owner

`src/lib/case-system/parties/parties.ts` withAgainstChosen; the button row in `app/_components/PartiesStep.tsx`.
