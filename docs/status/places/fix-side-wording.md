# Places: each case-file line worded for the person's side (round of 10 Dec 2026, Part 1.7)

## The fact

The label of each line of the case file ("What we have so far", "Your case, together", the review, the Case file tab).
T2, a person being sued, read "Anything filed yet: Yes: Plaintiff's Claim filed", which reads as her own filing: the
Plaintiff's Claim was filed by the other side. The labels were one table for both sides, held twice.

- `filed`: the papers filed in the case. Bringing: "Anything filed yet". Responding: "Papers filed in the case".

The other lines read the same for both sides ("Day you got the papers" is only ever the day the person got papers:
test:question-meanings check 4). Looked at and left: "Amount" (two other pages, the Overview panel and the Case file
page, write it themselves, and the claim against the person already has its own line when it sits beside their own
claim) and "Defence or answer filed" (a person bringing the case can file a defence to a defendant's claim, so "the
other side's defence" could be wrong).

## Every place

### Stored

- The labels: two identical tables, `app/_components/ChangeAnswer.tsx:43` `FACT_LABEL` and
  `app/cases/_components/CaseFilePanel.tsx:35` `LABEL` (the copy, deleted).
- The side: `src/lib/case-system/caseFile/caseFile.ts:1166` `knownSideOf` (the one reader).

### Worked out

- THE OWNER (new): `src/lib/case-system/copy/factLabels.ts` `FACT_LABEL` (the table, moved from ChangeAnswer.tsx) and
  `factLabel(fact, file)` (the label for the person's side).
- `src/lib/case-system/drafts/draftFreshness.ts:72` each change now carries its label, worded for the side.

### Shown (9 places)

- `app/cases/_components/CaseFilePanel.tsx:139` "What we have so far" (the Case page, the Case file tab).
- `app/_components/ChangeAnswer.tsx:93` the Change box's label (the case file read with the saved case, as the page reads it).
- `app/_components/IntakeReviewPanel.tsx:545`, `:547` the review's held facts and "Not answered yet" lines.
- `app/builder/_flow/CaseTogether.tsx:184` page 2 "Your case, together".
- `app/builder/_flow/CaseQuestions.tsx:186` the waits under the questions.
- `app/builder/_components/StageAnswerPanel.tsx:2078` a held rough date ("When it happened: March 2026").
- `app/_components/NotSavedYet.tsx:49` "Not saved yet: ...".
- `app/cases/[id]/drafts/page.tsx:462` "Your case changed after this draft was made".

### Tests

- `scripts/verification/verifySideOneOwner.ts` the label for each side, and no second table of the labels.
- `scripts/verification/verifyNotSureNeverAsked.ts` check 12 reads the rough date's label through `factLabel`.
- `scripts/verification/verifyOtherPartyOneOwner.ts` reads the other party's line name in `copy/factLabels.ts`.

## Owner

`src/lib/case-system/copy/factLabels.ts` `factLabel(fact, file)`.

## How searched

- `grep -rn "Anything filed yet\|Day you got the papers\|Defence or answer filed\|\"Papers you received\"" app src`: the two
  tables only.
- `grep -rn "FACT_LABEL\|LABEL\[" app src`: the places above (the other `*_LABEL[` hits are court, path and kind names).
- `grep -rln "Anything filed yet" tests scripts`: comments only; no test reads the line by its label.
