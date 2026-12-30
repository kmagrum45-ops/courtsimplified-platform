# Places list: the claim's parts, a part named without a figure asked on page 1, the total their sum

## The fact

The amount claimed and its parts. Site owner, 29 Dec 2026, item 1 of the live Chrome test (the worst): "a money part named
without a figure ('what I paid to replace my TV') is asked on page 1 ('How much did you pay to replace your TV?'). The total is
ALWAYS the sum of the parts, computed by code. Editing the total never erases the parts: if parts exist, editing the total asks
which part changed." Seen: Priya's story, "I want back the $640 overcharge, the $420 dresser repair, and what I paid to replace
my TV, plus interest." The reading held the amount as $640. After she corrected it to $1,959.99, the breakdown was replaced by the
total, so Form 7A had no "worked out as follows".

This PR is step 1 of 2: it reads the parts (one of them without a figure), asks the missing figure on page 1, makes the total
their sum, and gives Form 7A its parts. Step 2 (its own PR) makes an edit of the total ask which part changed.

## Every place

Stored:

- The case file's `amount` slot: src/lib/case-system/caseFile/caseFile.ts:99 (Slot), filled by `give()` (caseFile.ts:279-321) from page 1's `sc-amount-claimed` and by flow/storyStated.ts:332-353 from the reading.
- New: the figure for a part named without one is page 1's answer under `sc-amount-part:<the part's words>` in `builder.initialAnswers`. It has no slot, so it lives in `file.answers` (caseFile.ts:562).

Worked out:

- src/lib/case-system/caseFile/amounts.ts `amountBreakdownOf` (:163): the parts. **The one owner of the parts.** New first rule: the story's claim sentence read into parts (`claimPartsOf`), each figureless part's figure from its page-1 answer. Used only when the sentence names a part without a figure and every such part is answered. Otherwise the three existing rules, unchanged.
- New in amounts.ts: `claimPartsOf` (the claim sentence's parts), `amountPartQuestionsOf` (the figureless parts still to ask), `claimPartsTotalOf` (their sum, when every part has a figure).
- src/lib/case-system/caseFile/caseFile.ts `caseFileOf` (after markStoryPending, :719): the held amount's value becomes `claimPartsTotalOf` when it is known. **The one owner of the total.** The slot's own source, confirmation and storyPending are kept. A total the person changed through Change (`changed`) is left as it is (step 2 asks which part changed).
- src/lib/case-system/caseFile/missingFacts.ts `flowQuestions` (:280): page 1's questions gain one per figureless part, for the person bringing the case.

Shown (each reads the slot or amountBreakdownOf; none works the parts out itself):

- app/builder/_flow/CaseQuestions.tsx: page 1 draws each part question as an amount box under the amount question (sorted after `sc-amount-claimed`), saved through the same `type()` as every page-1 answer.
- flow/reviewLines.ts:135 and app/builder/_flow/CaseTogether.tsx:218: page 2's amount line and its parts.
- caseFile/caseFilePanelLines.ts:117: the case page's Case file panel, the amount and its parts.
- caseFile/moneyOnce.ts:47: "What you want" folding into the amount.
- forms/claimReasons.ts:228 and :247: Form 7A's "I claim $X, worked out as follows: ...".
- forms/formContext.ts:26 `heldAmount`: every form's amount box (Form 7A's "Principal amount claimed", forms/maps/form7A.ts:102). It follows the slot.
- results/scResults.ts:391: the parts placed under the evidence (evidenceCovers.ts partsUnderOf).
- amounts.ts `claimsOf` / `amountShownOf`, caseRecord.ts, app/api/generate-form/route.ts:549: read the slot, so they follow the total.

Count: 2 owners changed (amountBreakdownOf, caseFileOf's amount), 1 asker changed (flowQuestions), 1 screen changed (CaseQuestions.tsx), 8 readers unchanged that follow them. Words: 1 new entry in flowCopy.ts (AMOUNT_PART_QUESTION).

## How searched

- `grep -rn "amountBreakdownOf\|amountShownOf\|claimsOf("` over src and app: the readers above.
- `grep -rn "\.amount\b"` on a CaseFile over src and app: formContext.ts, storyLines.ts, caseRecord.ts, catalogueConditions.ts, aiContext/amount.ts, generate-form/route.ts, IntelligenceOverviewPanel.tsx, claimDraftEngine.ts, moneyOnce.ts and missingFacts.ts. All read the one slot, which now holds the sum.
- `grep -rn "sc-amount-claimed"`: missingFacts.ts, pageOneReading.ts, factsOfQuestion.ts, storyAnswers.ts, intakeReview.ts, pageAddress.ts.
- The words on screen: "worked out as follows" appears only in claimReasons.ts. The parts' lines are drawn by CaseTogether.tsx and CaseFilePanel.tsx from amountBreakdownOf.

## Owner

src/lib/case-system/caseFile/amounts.ts (the parts) and caseFile.ts `caseFileOf` (the total, from amounts.ts claimPartsTotalOf).

Not changed here (step 2, its own PR): an edit of the total when parts exist asks which part changed. Until then a total the person changes with Change stands as they typed it.
