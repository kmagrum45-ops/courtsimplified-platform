# Places: the amount claimed against the person sued, kept in the record

## The fact

The amount the other side claims from the person being sued in Small Claims (T2: "Grace Whitfield is suing me for
$12,000"; S3: "She claims $3,200"). It is not asked of them (factRegistry.ts `amount` rule; site owner, 30 Nov 2026,
decision 2). Before this change it was shown on every page from the story and never held, so after page 2's "Yes, this
is right" the record the forms, deadlines and drafts read held no amount (storyFactsMisses.json: 5 misses, T2 r1/r2,
S3 r1/r2/live-B). Site owner, 29 Dec 2026, memory fix 1: kept in the record.

## Every place

Stored:
- the amount slot of the case file, `file.amount` (src/lib/case-system/caseFile/caseFile.ts), read from page 1's answer
  under the amount question (storyAnswers.ts storyAnswerKey("amount"), the question `sc-amount-claimed`), marked
  `builder.storyHeld` until page 2's Yes (app/builder/_flow/CaseTogether.tsx:191 confirmStory clears the mark).
- `answers.claimAgainst` (the claim against the person beside their own claim; amounts.ts claimsOf): unchanged, not
  this fact's store for the person being sued (claimsOf returns no `against` when it equals the amount slot).

Worked out:
- src/lib/case-system/flow/storyAnswers.ts:75 storyAnswers: which story facts page 1 holds. THE CHANGE: a fact not asked
  of the person (`shownOnly`) is now held when it is the amount (`keptThoughNotAsked`); `wants` stays unheld (A5).
- src/lib/case-system/caseFile/missingFacts.ts:188 understoodOffers: marks the amount `shownOnly` for the person being
  sued (unchanged: still never offered with Yes/No or asked).
- src/lib/case-system/caseFile/amounts.ts:40 amountShownOf, :91 claimsOf: read the slot (unchanged).

Shown (all read the slot through the owners above; none changed):
- app/builder/_flow/CaseQuestions.tsx:157 (page 1 holds what storyAnswers returns; 1 call).
- app/builder/_flow/CaseTogether.tsx:185, :404, :408 (page 2: the amount line, the claim-against line).
- app/builder/_components/IntelligenceOverviewPanel.tsx:365, :376 (the Overview's Amount row).
- src/lib/case-system/caseFile/caseFilePanelLines.ts:126, :154 (the case file panel).
- src/lib/case-system/caseFile/formsHeader.ts:41 (the Forms page header, amountShownOf).
- src/lib/case-system/caseRecord.ts:157-158 (amountAgainst in the saved record summary).
- src/lib/case-system/caseFile/aiContext/amount.ts:15 (the case facts given to the model).
- src/lib/case-system/caseFile/storyLines.ts:82, :87 ("The claim against you" story line).
- Form boxes: no Small Claims box for the person being sued reads the claim's amount (form9A.ts reads only an admitted
  part's amount, form10A.ts the person's own claim's answers). Not changed.

Count: 1 function changed (storyAnswers), 1 call site (CaseQuestions.tsx:157), 13 readers unchanged.

## How searched

- grep `storyAnswers(` (2: the definition and CaseQuestions.tsx:157); `amountShownOf(` (2); `claimsOf(` (8);
  `AMOUNT_AGAINST_LABEL` (9); the words "The claim against you" (5); `shownOnly` (missingFacts.ts:42, :188,
  storyAnswers.ts).
- The saved readings (scripts/verification/savedReadings/savedCase.ts buildSavedCase, which runs page 1's storyAnswers
  and page 2's Yes): T2 and S3, every reading, before and after: the record's amount slot was `not-asked`, now
  `answered` 12000 / 3200 after the Yes.
- The form maps (src/lib/case-system/forms/maps): every Small Claims map naming `amount`.

## Owner

src/lib/case-system/flow/storyAnswers.ts storyAnswers (what page 1 holds from the story), with its one rule
`keptThoughNotAsked`. The slot is read through amounts.ts (amountShownOf, claimsOf) everywhere.
