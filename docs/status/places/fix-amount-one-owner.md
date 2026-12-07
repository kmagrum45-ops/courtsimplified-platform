# Places list: fix/amount-one-owner (the amount: two labelled values, own claim and claim against)

Round 20, stream a2, fact 2, PR (iii) first (lead's order): the amount holds the person's OWN claim and the CLAIM AGAINST the
person as two labelled values, both shown wherever the amount is shown. The full 4 Dec draft is docs/status/places/fact-amount.md
(110 places, 18 disagreements); this PR moves the places listed below, and the other places stay declared there for PRs (i) the one
reader of dollar figures and (ii) the one owner of the Small Claims limit.

## The fact

Story 26 (the plaintiff served with the defendant's claim): "I sued my contractor ... for $3,000 ... I was served with his Defendant's
Claim saying I owe him $1,800". The answer key holds $3,000 (own) and $1,800 (against). Every page showed only $1,800 (agreement check on
main, PR #680: amount:5 cells, all story 26). Cause: storyOffers.ts offeredAmount returns the amount claimed against the person first,
whatever the person's side; claimAmount.ts claimAmountFromStory counted the against amount as a second amount, so the own amount read as unclear.

## Every place

Stored / worked out:
- src/lib/case-system/claimAmount.ts:83 moneyMentions (each amount by its role); :132 claimAmountFromStory (own claim: now ignores against mentions).
- src/lib/case-system/caseFile/storyOffers.ts:86 offeredAmount (the against amount first, for any side).
- src/lib/case-system/caseFile/storyReader.ts:184 readStoryFacts (calls offeredAmount).
- src/lib/case-system/caseFile/storyLines.ts:64,73-79 the Civil/Family story lines "Amount" and "The claim against you".
- src/lib/case-system/flow/storyStated.ts:65,147-156 storyReadOf / the reading's total (merges the reading's amount over the pattern reader).
- src/lib/case-system/caseFile/caseFile.ts:250 the amount slot.
- NEW src/lib/case-system/caseFile/amounts.ts claimsOfStory / claimsOf: the owner of the two labelled values.

Shown (every place that shows the amount line):
- app/builder/_flow/CaseTogether.tsx:136 SC page 2's lines (reviewLines.ts:44 the amount slot line).
- app/cases/_components/CaseFilePanel.tsx:37,126 the case page's "Amount".
- app/cases/[id]/case-file/page.tsx:231 the printable file's "Amount:".
- app/builder/_components/IntelligenceOverviewPanel.tsx:387 the snapshot's "Amount".
- src/lib/case-system/caseRecord.ts:224 the AI's facts text "Amount:".
- src/lib/case-system/forms/applicabilitySuggestions.ts:160 the forms page's "You recorded an amount" (reads the person's own amount only; unchanged, declared).

## How searched

grep for `moneyMentions`, `claimAmountFromStory`, `amountOfferFromStory`, `offeredAmount`, `amountAgainst`, `againstThemIn` in app/ and src/; the words
"Amount", "The claim against you", "You recorded an amount", "claim against" on screen; agreement check output of main (PR #680) for story 26.

## Owner

src/lib/case-system/caseFile/amounts.ts: `claimsOfStory(story)` reads the person's own claim and the claim against them from the story (one reader of
which dollar figure is which, built on claimAmount.ts moneyMentions); `claimsOf(file)` returns { own, against } for a case file: own is the amount slot, against is
the story's claim against the person when it differs from the own amount. Each screen that shows the amount shows both, with data-fact="amount" data-claim="own"
and data-claim="against". The Small Claims limit and the shared dollar reader are PRs (ii) and (i).

## Site files this branch changes

- src/lib/case-system/claimAmount.ts
- src/lib/case-system/caseFile/storyOffers.ts
- src/lib/case-system/flow/storyStated.ts (the claim against the person is a stated extra: offered once, then held)
- src/lib/case-system/caseFile/factRegistry.ts
- src/lib/case-system/caseFile/factRecord.ts
- src/lib/case-system/caseFile/factsOfQuestion.ts
- src/lib/case-system/caseFile/factTypes.ts
- src/lib/case-system/caseFile/factMeanings.ts
- src/lib/case-system/copy/flowCopy.ts
- src/lib/case-system/caseFile/caseFile.ts (the storyStated type)
- src/lib/case-system/caseFile/amounts.ts
- app/builder/_flow/CaseTogether.tsx
- app/cases/_components/CaseFilePanel.tsx
- app/cases/[id]/case-file/page.tsx
- app/builder/_components/IntelligenceOverviewPanel.tsx
- src/lib/case-system/caseRecord.ts
- src/lib/case-system/caseFile/aiContext/amount.ts:12 (the AI context builder's amount, read from claimsOf in amounts.ts as two labelled values; CARRIES true)

## Not done in this PR

PR (i) (one dollar reader) and PR (ii) (one Small Claims limit owner).

## Own-way places (the guard counts this table)

States after this PR. OWN-WAY: the place still reads or shows the amount its own way (declared, shrink-only; PRs (i) and (ii), or Job 6 for Civil and Family).

| Row | State | Detail |
|---|---|---|
| 1 | through the owner | claimAmount.ts moneyMentions: each figure with its role (the owner builds on it) |
| 2 | MOVED (this PR) | claimAmountFromStory: the own claim, never counting an amount claimed against the person |
| 3 | MOVED (this PR) | offeredAmount: the own claim first when the story states one; the claim against them otherwise |
| 4 | through the owner | readStoryFacts calls offeredAmount |
| 5 | OWN-WAY | storyLines.ts: the Civil and Family story lines work out "The claim against you" themselves (Job 6) |
| 6 | MOVED (this PR) | storyStated.ts storyReadOf: the reading's amount that is the claim against the person is replaced by the own claim |
| 7 | through the owner | caseFile.ts amount slot: the own claim |
| 8 | MOVED (this PR) | CaseTogether: page 2 shows both, data-fact amount data-claim own / against |
| 9 | MOVED (this PR) | CaseFilePanel: the case page shows both |
| 10 | MOVED (this PR) | case-file page: the printable file shows both |
| 11 | MOVED (this PR) | IntelligenceOverviewPanel: the snapshot shows both |
| 12 | MOVED (this PR) | caseRecord.ts: the AI's facts text carries both, labelled |
| 13 | OWN-WAY | applicabilitySuggestions.ts:160 the forms page's "You recorded an amount" reads the own amount only (PR (i)) |
