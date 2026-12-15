# Places list: fix/fee-own-claim-every-page (site owner, 15 Dec 2026, T2's fee)

## The fact

The fee of the person being sued's own claim, after their yes: "Filing a defendant's claim: $108" (and, on the same card,
what the plaintiff pays to answer it). One of the nine facts with one owner. Page 2 showed it; T2's case page and Forms
page did not (live run 49475213256 on main fa956034, and 49350887038 on a19c928e before it: two fee cells MISSING in the
agreement table, counted but not failing the run).

## Owner

`src/lib/case-system/results/ownClaimStep.ts` `ownClaimStep` (the step, its deadline and fees, from the stage map and
`src/lib/content-library/nextStepPractical.ts` through `practicalFor`). Unchanged.

Why two pages did not read it: the own claim's card was written inline in page 2's results blocks
(`app/builder/_flow/ResultsBlocks.tsx`, the only caller of `ownClaimStep` among the pages). The case page
(`app/cases/[id]/page.tsx`) draws the step's card (StageAnswerPanel) and no results blocks; the Forms page
(`app/cases/[id]/forms/page.tsx`) draws the step's practical card and the catalogue, where Form 10A has no fee. Neither
drew the own claim's card, so neither read its fee.

The fix: the card is one component, `app/_components/OwnClaimCard.tsx` (layout only, reads `ownClaimStep`), drawn by all
three pages: page 2 and the case page from the case file as page 2 reads it (`flowCaseFileOf`, through
`shownCaseFileOfMaster` on the case page); the Forms page from the confirmed case file every form there reads
(`caseFileOfMaster`, as `stepDeadlines.ts` gives `ownClaimStep`), because `test:one-case-record` check 4 keeps the shown
file out of every form file (a story value not yet confirmed fills no box and counts no deadline, check 21).

## Every place

Shown (3 pages, 1 card):
- page 2: `app/builder/_flow/ResultsBlocks.tsx:93` `<OwnClaimCard>` (was the inline card, lines 97-115 on main).
- the case page: `app/cases/[id]/page.tsx`, after the step's card (`StageAnswerPanel`, whose `onStepShown` now gives the
  shown step, as page 2 passes it), Small Claims only.
- the Forms page: `app/cases/[id]/forms/page.tsx`, after the step-by-step forms, before the catalogue, Small Claims only.

Counted from the same owner, not changed: the own claim's deadline on the Overview and the Timeline,
`src/lib/case-system/caseFile/stepDeadlines.ts:76` (`ownClaimStep`).

Read the own-claim answer, not the fee (unchanged): `app/builder/_flow/CaseQuestions.tsx:122`,
`app/builder/_flow/CaseTogether.tsx:271`, `src/lib/case-system/forms/fillable.ts:21` (`ownClaimOf`).

Every other fee: drawn by `app/_components/NextStepPractical.tsx:186,206` (`data-fee`), from `practicalFor`; the
own-claim answer fee by the card (`data-fee="sc-defence"`). No other renderer of a fee in `app/`.

Checks:
- `scripts/verification/verifyFormOneOwner.ts` 4b: the three pages draw the one card, and no page file but the card calls
  `ownClaimStep` (sabotage: the card taken off the case page, red).
- `tests/browser/acceptance/agreement.ts` `feeLinesProblems`, a PASS/FAIL row in the live run
  (`small-claims-journeys.spec.ts`, "(fee) page 2's fees, the same on the case page and the Forms page"): every fee line
  page 2 shows (`[data-fee]`) is on the case page and the Forms page with the same amount. Checked on synthetic pages in
  `scripts/verification/verifyAgreementTable.ts`.
- `scripts/verification/verifyOneCaseRecord.ts` 4 (unchanged): the Forms page reads no shown file.
- Updated to read the card's file: `verifyNextStepPractical.ts` (every card passes courtCity), `verifyReadingStated.ts` 26
  (leading items before the own claim).

Count: 3 pages, 1 component, 1 owner; 5 files changed in app/, 5 checks.

## How searched

- `grep -rn "ownClaimStep\|ownClaimOf" app src`: ResultsBlocks.tsx:44, stepDeadlines.ts:76, CaseQuestions.tsx:122,
  CaseTogether.tsx:271, fillable.ts:21.
- `grep -rn "data-fee" app`: NextStepPractical.tsx:186, :206, and the own-claim answer fee.
- `grep -rn "results-own-claim\|OWN_CLAIM_CARD_HEADING" app src tests scripts`: ResultsBlocks, flowCopy, the journeys spec,
  verifyReadingStated.
- `grep -rn "ResultsBlocks" scripts tests`: the suites reading its source (verifyFormOneOwner, verifyNextStepPractical,
  verifyReadingStated, verifyScResults, verifyCatalogueConditions, verifyBothSidesEveryKind).
- The live run's agreement.json (49475213256): T2's fee cells by page.
