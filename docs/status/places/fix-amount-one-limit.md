# Places list: fix/amount-one-limit (the amount, PR (ii): ONE owner of the Small Claims $50,000 limit)

Round 20, stream a2, 7 Dec 2026. Branch fix/amount-one-limit, from fix/amount-one-reader (#693, head 602b6995) because it edits files #693 edits (utils.ts, courtPathClassifier.ts, fixedRegimes.ts,
applicabilitySuggestions.ts); its PR base is fix/amount-one-reader. The VALUE is never changed and no legal wording is written: the limit is $50,000 under O. Reg. 626/00, s. 1 (1)
(saved at docs/sources/corpus/oreg-626-00-monetary-jurisdiction.txt, which test:small-claims-limit reads: "The maximum amount of a claim in the Small Claims Court is $50,000."). Every sentence
that already states the limit keeps its words (G7).

## The fact

The Small Claims monetary limit, as a NUMBER that code compares an amount with, and as WORDS the code builds ("$50,000") for the person.

## Every place

Constants and literals that hold the number (file:line at 602b6995):

1. src/lib/case-system/utils.ts:36 `ONTARIO_SMALL_CLAIMS_LIMIT = 50000`: the leaf module's "single source of truth" (the owner; imported by 6 callers).
2. src/lib/case-system/amountNotes.ts:37 `SMALL_CLAIMS_LIMIT = 50_000`.
3. src/lib/case-system/intake/jurisdictionRouteRelevance.ts:39 `SMALL_CLAIMS_LIMIT = 50_000`.
4. src/lib/case-system/intelligence/courtPathClassifier.ts:187 `SMALL_CLAIMS_LIMIT = 50_000` (exported).
5. src/lib/case-system/intelligence/fixedRegimes.ts:180 `SMALL_CLAIMS_MAXIMUM = 50_000` (exported).
6. src/lib/content-library/crossForumNotes.ts:267 `SMALL_CLAIMS_LIMIT = 50_000`.
7. app/builder/_components/StageAnswerPanel.tsx:1369 `amount <= 50_000` (the leave sentences).
8. src/lib/case-system/forms/applicabilitySuggestions.ts:135 `amount > 50_000`.
9. scripts/content/generateCatalogueConditions.ts:93 `dollars: 50_000` (writes src/lib/case-system/applicability/catalogueConditions.generated.ts, 30 entries "dollars": 50000).

Words that state the number, written by code (file:line):

10. src/lib/case-system/amountNotes.ts:59, 73, 88 three sentences with "$50,000".
11. src/lib/case-system/copy/flowCopy.ts:86-89 `OWN_CLAIM_CHECK_WITH_COURT`.

Reviewed library and stage-map text that states the limit (G7: wording not changed here; a check keeps each saying the owner's figure): intake/claimTypes.ts, intake/civilClaimTypes.ts, intake/educationTopics.ts,
stage-map/stageSequence.ts:130, 141, content-library (assistantBlocks.ts, published/*.json), StageAnswerPanel.tsx:1354 (a pattern matching a reviewed sentence).

## States after this PR (the guard counts this table)

| Row | State | Detail |
|---|---|---|
| 1 | through the owner | utils.ts ONTARIO_SMALL_CLAIMS_LIMIT is the owner; its source is the saved O. Reg. 626/00 s. 1 (1); it gains SMALL_CLAIMS_LIMIT_WORDS ("$50,000") built from it |
| 2 | MOVED (this PR) | amountNotes.ts compares with the owner; its three sentences are built with the owner's words (same text) |
| 3 | MOVED (this PR) | jurisdictionRouteRelevance.ts compares with the owner |
| 4 | MOVED (this PR) | courtPathClassifier.ts compares with the owner; its own constant is deleted |
| 5 | MOVED (this PR) | fixedRegimes.ts compares with the owner; its own constant is deleted |
| 6 | MOVED (this PR) | crossForumNotes.ts compares with the owner |
| 7 | MOVED (this PR) | StageAnswerPanel.tsx compares with the owner |
| 8 | MOVED (this PR) | applicabilitySuggestions.ts compares with the owner |
| 9 | MOVED (this PR) | the catalogue-conditions generator reads the owner; the generated file's "dollars" is written from it and checked equal to it |
| 10 | MOVED (this PR) | amountNotes.ts sentences read the owner's words; identical text |
| 11 | MOVED (this PR) | flowCopy.ts OWN_CLAIM_CHECK_WITH_COURT reads the owner's words; identical text |
| 12 | R6 reviewed text | the library, stage-map and educational sentences that state "$50,000" are reviewed legal wording with their sources (G7); the guard asserts each limit sentence states the owner's figure, so a changed limit fails the build until each is re-reviewed |
| 13 | through the owner | the pages and chat that print the limit already import ONTARIO_SMALL_CLAIMS_LIMIT (app/page.tsx, app/small-claims/page.tsx, app/civil/page.tsx, CourtAssistantChat.tsx, conversationIntelligenceEngine.ts, courtSimplifiedBrain.ts) |

## How searched

Grep (Grep tool: backslashes literal) of app/, src/, scripts/ for `50_000`, `50000`, `50,000`, `$50,000`, `SMALL_CLAIMS_LIMIT`, `SMALL_CLAIMS_MAXIMUM`, `ONTARIO_SMALL_CLAIMS_LIMIT`, `MONETARY_LIMIT`; the 4 Dec draft docs/status/places/fact-amount.md (the 4 constants and 2 literals the inventory found); the existing suite verifySmallClaimsLimit.ts (it reads the saved regulation).

## Owner

src/lib/case-system/utils.ts `ONTARIO_SMALL_CLAIMS_LIMIT` (the number) and `SMALL_CLAIMS_LIMIT_WORDS` (the number as the site writes it): one constant, its source the saved regulation (O. Reg. 626/00, s. 1 (1)), read by test:small-claims-limit.

## Site files this branch changes

- src/lib/case-system/utils.ts
- src/lib/case-system/amountNotes.ts
- src/lib/case-system/intake/jurisdictionRouteRelevance.ts
- src/lib/case-system/intelligence/courtPathClassifier.ts
- src/lib/case-system/intelligence/fixedRegimes.ts
- src/lib/content-library/crossForumNotes.ts
- app/builder/_components/StageAnswerPanel.tsx
- src/lib/case-system/forms/applicabilitySuggestions.ts
- src/lib/case-system/copy/flowCopy.ts

## Inherited from the base branch

#693 and #684 files (the base branch fix/amount-one-reader carries them); named so the places-list check, which compares with origin/main, passes:

- app/builder/_components/CourtAssistantChat.tsx
- app/builder/_components/IntelligenceOverviewPanel.tsx
- app/builder/_components/storyAnswers.ts
- app/builder/_flow/CaseTogether.tsx
- app/cases/[id]/case-file/page.tsx
- app/cases/_components/CaseFilePanel.tsx
- src/lib/case-system/caseFile/aiContext/amount.ts
- src/lib/case-system/caseFile/amounts.ts
- src/lib/case-system/caseFile/caseFile.ts
- src/lib/case-system/caseFile/factMeanings.ts
- src/lib/case-system/caseFile/factRecord.ts
- src/lib/case-system/caseFile/factRegistry.ts
- src/lib/case-system/caseFile/factTypes.ts
- src/lib/case-system/caseFile/factsOfQuestion.ts
- src/lib/case-system/caseFile/readingStated.ts
- src/lib/case-system/caseFile/storyOffers.ts
- src/lib/case-system/caseRecord.ts
- src/lib/case-system/claimAmount.ts
- src/lib/case-system/flow/storyStated.ts
- src/lib/case-system/format/dollarFigures.ts
- src/lib/case-system/intakeReview.ts
- src/lib/case-system/intelligence/amountConsistency.ts
- src/lib/case-system/intelligence/intakeNormalizationEngine.ts
- src/lib/case-system/results/lawAdvice.ts

