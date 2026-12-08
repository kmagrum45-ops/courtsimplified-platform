# Places list: fix/amount-one-reader (the amount, PR (i): ONE reader of dollar figures)

Round 20, stream a2, 7 Dec 2026. Branch fix/amount-one-reader, from fix/amount-one-owner (#684, head be311fcc) merged with origin/main; the reader lives beside
src/lib/case-system/caseFile/amounts.ts, which #684 adds, so this PR's base is fix/amount-one-owner. The fact: every place that PARSES a dollar amount of the claim
(a figure written in the story or typed in a box) or reads the dollar figures in a text, on Small Claims pages, forms and the AI context.

## Every place

Readers of dollar figures in text, and parsers of a typed amount (file:line at fix/amount-one-owner be311fcc):

1. src/lib/case-system/utils.ts:38 `extractDollarAmounts`: every number in a text, with or without "$" (the limit checks).
2. src/lib/case-system/intelligence/amountConsistency.ts:44 `statedDollarFigures`: "$" figures only.
3. src/lib/case-system/intelligence/courtPathClassifier.ts:192 `statedDollarAmounts`: "$" figures with k / thousand / million.
4. src/lib/case-system/intelligence/fixedRegimes.ts:169 `toNumber` (the digits of a claimed amount and its unit).
5. src/lib/case-system/intelligence/intakeNormalizationEngine.ts:546 `extractMoneyAmounts`: "$" figures as the analysis's money amounts.
6. src/lib/case-system/results/lawAdvice.ts:57 `dollars`: "$" figures in a library sentence.
7. app/builder/_components/storyAnswers.ts:194 `onlyDollarAmount`: the story's only "$" figure.
8. app/builder/_components/CourtAssistantChat.tsx:1205 the routing amount typed in the chat's box.
9. src/lib/case-system/forms/applicabilitySuggestions.ts:133 the held amount stripped of every non-digit ("$5,000 and $450" read as 5,000,450).
10. src/lib/case-system/caseFile/amounts.ts:40 `digits` (#684): the number in an amount's words.
11. src/lib/case-system/flow/storyStated.ts:71 `amountNumber` (#684): the same.
12. src/lib/case-system/caseFile/storyOffers.ts:60 `cents`, :106 (#684): the same, in cents.
13. src/lib/case-system/caseFile/readingStated.ts:147 `cents`: the same, in cents.
14. src/lib/case-system/intakeReview.ts:904 the stated amount stripped to its digits for the answer.

States after this PR (the guard counts this table):

| Row | State | Detail |
|---|---|---|
| 1 | MOVED (this PR) | utils.ts extractDollarAmounts reads through dollarFiguresIn (bare numbers on) |
| 2 | MOVED (this PR) | statedDollarFigures reads through dollarFiguresIn |
| 3 | MOVED (this PR) | statedDollarAmounts reads through dollarFiguresIn (units on) |
| 4 | MOVED (this PR) | fixedRegimes toNumber is the shared figureValue |
| 5 | MOVED (this PR) | extractMoneyAmounts reads through dollarFiguresIn |
| 6 | MOVED (this PR) | lawAdvice dollars reads through dollarFiguresIn |
| 7 | MOVED (this PR) | onlyDollarAmount reads through dollarFiguresIn |
| 8 | MOVED (this PR) | the chat's routing amount reads through amountNumber |
| 9 | MOVED (this PR) | applicabilitySuggestions reads through amountNumber (a held amount; the digits of "$5,000 and $450" are no longer joined) |
| 10 | MOVED (this PR) | amounts.ts digits is amountNumber |
| 11 | MOVED (this PR) | storyStated amountNumber is the shared one |
| 12 | MOVED (this PR) | storyOffers cents / :106 read the shared reader |
| 13 | MOVED (this PR) | readingStated cents reads the shared reader |
| 14 | MOVED (this PR) | the stated amount's digits come from amountNumber |
| 15 | R6 role reader | claimAmount.ts moneyMentions / claimAmountFromStory read each figure WITH its role (own, against, owed, paid, fee ...) from the story; the one reader of roles, the only place that classifies a figure; its own figure pattern also reads bare numbers and "k" |
| 16 | R6 chat | CourtAssistantChat.tsx:248 extractClaimAmount finds a figure only after claim words in a chat message, for routing; chat-only |
| 17 | R6 text | storyAnswers.ts:219,224 QUOTED_AMOUNT and the quote search, storyStated.ts:126 sentenceOfAmounts, tidyWording.ts:85, explainProvision.ts:120, courtDecision.ts:144, formatting-free token compares: they find the sentence a figure sits in or compare number tokens; none yields an amount of the claim |
| 19 | R6 text | caseFile.ts:696 MONEY_IN_WORDS finds the figures of the person's own sentence to swap in the held amount; each figure is parsed by parseRecordedAmount |
| 20 | R6 role | storyFacts.ts:141-178 the story's labelled figures for other facts (what was paid for something, lost wages, a rate): not the claim's amount |
| 21 | R6 offer | storyReader.ts:96,168 PAID and MONEY_WRITTEN find the sentence the person wrote their claim or payment in, for an offer with its quote |
| 22 | R6 presence | applicabilitySuggestions.ts:164 and understandCase.ts:559 only test that a $ figure is written; none is read |
| 23 | R6 words | forms/maps/form9A.ts:59 NONE_ACCEPTED recognises a "none / nothing" answer (words, not a figure); statedProposals.ts:34 finds the sentence a figure sits in |
| 18 | through the owner | format/recordedAmount.ts parseRecordedAmount, formatAmount, formatAmountForForm: the strict parser and the one formatter (the reader builds on them) |

## How searched

grep (Grep tool, so backslashes are literal) of app/ and src/ for `replace(/[^\d`, `replace(/[$,`, `replace(/,/g`, `matchAll(/\$`, `\$\s?\(?\d`, `Number(` over money text, `parseFloat`, `parseRecordedAmount`, `extractClaimAmount`,
`statedDollar`, `extractDollarAmounts`, `claimedAmounts`, and the words "amount", "dollars" on screen; the 4 Dec draft docs/status/places/fact-amount.md (worked-out places 66) was re-read.

## Owner

src/lib/case-system/format/dollarFigures.ts: `dollarFiguresIn(text, { bare?, units? })` (every dollar figure in a text, once, in order, with its value) and `amountNumber(words)` (a typed or held amount as a number: the strict parseRecordedAmount, else the one figure written in it, else null) and `figureValue(digits, unit)`.
The role of a figure (own, against, paid ...) stays in claimAmount.ts, the one role reader.

## Site files this branch changes

- src/lib/case-system/format/dollarFigures.ts
- src/lib/case-system/utils.ts
- src/lib/case-system/intelligence/amountConsistency.ts
- src/lib/case-system/intelligence/courtPathClassifier.ts
- src/lib/case-system/intelligence/fixedRegimes.ts
- src/lib/case-system/intelligence/intakeNormalizationEngine.ts
- src/lib/case-system/results/lawAdvice.ts
- app/builder/_components/storyAnswers.ts
- app/builder/_components/CourtAssistantChat.tsx
- src/lib/case-system/forms/applicabilitySuggestions.ts
- src/lib/case-system/caseFile/amounts.ts
- src/lib/case-system/flow/storyStated.ts
- src/lib/case-system/caseFile/storyOffers.ts
- src/lib/case-system/caseFile/readingStated.ts
- src/lib/case-system/intakeReview.ts

## Not done in this PR

PR (ii), the one $50,000 limit owner (fixedRegimes.ts:183 vs courtPathClassifier.ts:186; utils.ts:36 ONTARIO_SMALL_CLAIMS_LIMIT; amountNotes.ts:37): next, after this is open; the value is never changed.

## Files inherited from the base branch (#684, fix/amount-one-owner), not changed by this PR's own commits

- app/builder/_components/IntelligenceOverviewPanel.tsx
- app/builder/_flow/CaseTogether.tsx
- app/cases/[id]/case-file/page.tsx
- app/cases/_components/CaseFilePanel.tsx
- src/lib/case-system/caseFile/aiContext/amount.ts
- src/lib/case-system/caseFile/caseFile.ts
- src/lib/case-system/caseFile/factMeanings.ts
- src/lib/case-system/caseFile/factRecord.ts
- src/lib/case-system/caseFile/factRegistry.ts
- src/lib/case-system/caseFile/factTypes.ts
- src/lib/case-system/caseFile/factsOfQuestion.ts
- src/lib/case-system/caseRecord.ts
- src/lib/case-system/claimAmount.ts
- src/lib/case-system/copy/flowCopy.ts
