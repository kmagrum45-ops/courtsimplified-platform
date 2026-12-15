# Places list: fix/child-parent-name (round of 10 Dec 2026, Part 3.6, second part)

## The fact

When the story says the person who did it is under 18, the person suing is asked for the parent's name on the Parties
step: "The person who did it is under 18. Enter their parent's name." (wording A, no law in it; waits for the owner's
approval, G7). Small Claims only, the person bringing the case only, and only when page 2 shows the child item (the
Parental Responsibility Act, 2000, s. 2 route against the parent: `LEADING_ITEMS`).

Why it is not read from `partyIsMinor` alone: the reading's `partyIsMinor` means "the person who did it, or the person
hurt" (readingStated.ts:99), and three of the kinds gated on it are about a child who was hurt (injury at school or
daycare, a school board). The hint follows page 2's leading child item instead, which shows only in the two kinds where
the child is the one who did it, and only when the story fit keeps it.

## Owner

`src/lib/case-system/results/scResults.ts` `parentIsAsked` (new, beside `LEADING_ITEMS`): `scResults(record).leading` for
the person bringing the case (`bringsTheCase`). One reader of "the child did it": the same `leading` list page 2 draws
first (part 1, #790). The words: `src/lib/case-system/copy/flowCopy.ts` `CHILD_PARENT_NAME_HINT`.

## Every place

Stored: nothing new. The fact is worked out from what the case already holds: the reading's checked `partyIsMinor`
(`readStated`, through `storyReadOf` and `readingAnswersOf`, readingStated.ts:117), the confirmed kind and the story fit.

Worked out (2):
1. `src/lib/case-system/caseFile/readingStated.ts:117` `readingAnswersOf`: the applicability answer (unchanged).
2. `src/lib/case-system/results/scResults.ts:241` `scResults`, its `leading` list (unchanged), read by the new
   `parentIsAsked` in the same file.

Shown (2):
3. `app/_components/PartiesStep.tsx:255` (the Parties step, page 1 for Small Claims, `app/builder/_flow/CaseQuestions.tsx`;
   also inside `app/_components/IntakeReviewPanel.tsx`): the first other party's entry shows the hint under its heading.
4. `app/builder/_flow/ResultsBlocks.tsx:35` (page 2): already draws the child item first (part 1); unchanged.

Asked anywhere else (0): the other party's name is asked only on the Parties step (one asker, `caseFile/heldAnswer.ts`);
`missingFacts.ts:83` never asks `otherParty` as a question; no form box or chat question asks it.

Not changed, with the reason: Form 7A's defendant boxes take whatever name the person enters (`forms/formContext.ts`);
nothing is filled from the story (check 21). Civil and Family: `scResults` is Small Claims only, so no hint there.

Count: 4 places; 3 files changed (scResults.ts, flowCopy.ts, PartiesStep.tsx), plus the check in
`scripts/verification/verifyReadingStated.ts` (26) and the live row for B1 in
`tests/browser/acceptance/small-claims-journeys.spec.ts`.

## How searched

- `grep -rn partyIsMinor src app`: catalogueConditions.ts, readingStated.ts, scResults.ts; the generated conditions list
  the 11 gated items (kinds: vandalism, drone and ball, injury at school or daycare, school board, elder financial abuse,
  sued as parent, overhanging branches).
- `grep -rn storyPartyOffers app src` and `grep -rn PartiesStep app`: the Parties step and its two hosts.
- `grep -rni "other party's name|name of the other|who are you suing"` over copy/, missingFacts.ts, heldAnswer.ts and the
  question bank: no other asker.
- B1's screens from live run 49444661988: "Defendant 1 · A person · From your story", no name and no parent shown today.
