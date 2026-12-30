# Places list: the claim's parts, a part named without a figure asked on page 1, the total their sum

## The fact

The amount claimed and its parts. Site owner, 29 Dec 2026, item 1 of the live Chrome test (the worst): "a money part named
without a figure ('what I paid to replace my TV') is asked on page 1 ('How much did you pay to replace your TV?'). The total is
ALWAYS the sum of the parts, computed by code. Editing the total never erases the parts: if parts exist, editing the total asks
which part changed." Seen: Priya's story, "I want back the $640 overcharge, the $420 dresser repair, and what I paid to replace
my TV, plus interest." The reading held the amount as $640. After she corrected it to $1,959.99, the breakdown was replaced by the
total, so Form 7A had no "worked out as follows".

This PR has both steps. Step 1 reads the parts (one of them without a figure), asks the missing figure on page 1, makes the
total their sum, and gives Form 7A its parts. Step 2 makes Change on the total ask which part changed (its places below).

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

## Step 2: Change on the total asks which part changed

### The fact

The amount claimed and its parts. Site owner, 29 Dec 2026, item 1 of the live Chrome test: "The total is ALWAYS the sum of
the parts, computed by code. Editing the total never erases the parts: if parts exist, editing the total asks which part
changed." Step 2 of 2. Step 1 (fix/amount-part-asked) reads the parts, asks a figureless part on page 1 and holds the total
as their sum. A total changed with Change then stood as typed, and the parts were no longer shown under it.

### Every place

Stored:

- Each part's figure: page 1's answer under `sc-amount-part:<the part's words>` in `builder.initialAnswers`, read into
  `file.answers` (caseFile.ts). New: a part the story gives a figure for ("$640 overcharge") can be changed the same way,
  under its own id, and that answer beats the story's figure (amounts.ts `answeredClaimPartsOf`).
- The total: the case file's `amount` slot. Saved here through the one change path (caseWrite.ts `writeChange`) as the
  parts' sum, so a confirmed amount asks to be confirmed again (intakeReview.ts materialFacts) and the sum is held.

Worked out:

- src/lib/case-system/caseFile/amounts.ts: new `heldClaimPartsOf(file)`, the parts with their ids, only while they add up
  to the held total, and `claimPartsChangeOf(parts, typed)`, the answers and the new total from what was typed, or the
  words to say when a figure cannot be read. **The one owner of the parts** (with `amountBreakdownOf`).
- caseFile.ts `caseFileOf`: unchanged. The total is the sum (step 1). With the change saved as the sum, the two agree.

Shown:

- app/_components/ChangeAnswer.tsx: "Change" for the amount. With parts held it asks "Which part changed?" with one box per
  part, opened with its figure, instead of one box for the total. This is the one control every screen uses for the
  amount's Change:
  - page 2, "Your case, together": app/builder/_flow/CaseTogether.tsx:256 (`<ChangeAnswer fact={line.fact}`);
  - the case page's review: app/_components/IntakeReviewPanel.tsx:384 (`heldLine`);
  - the Case file panel opens the review's `?change=<fact>` (app/cases/_components/CaseFilePanel.tsx:106), so it lands in
    the same control;
  - NotAnsweredYet.tsx:28 adds a fact not answered: no parts are held then, so it is unchanged.
- Words: new entries in src/lib/case-system/copy/flowCopy.ts (`AMOUNT_PART_CHANGE_ASK`, `AMOUNT_PART_CHANGE_TOTAL`).

Count: 1 owner extended (amounts.ts), 1 control changed (ChangeAnswer.tsx), reached from 3 screens.

### How searched

- `grep -rn "<ChangeAnswer" app`: CaseTogether.tsx (2: the exact-day box and the slot line), NotAnsweredYet.tsx,
  IntakeReviewPanel.tsx (`heldLine`).
- `grep -rln "ChangeAnswer\b" app src`: CaseFilePanel.tsx (a link into the review), caseWrite.ts, openEdits.ts,
  pendingFacts.ts, askCopy.ts, factLabels.ts (comments and the write path).
- `grep -rn "amountClaimed" app`: CivilIntake.tsx (Civil's own form box; Civil has no claim-sentence parts on page 1) and
  the admin PDF field mapper (not a person's screen).
- The words on screen: "Change" on the amount line (REVIEW_CHANGE, ChangeAnswer's "Change").

### Owner

src/lib/case-system/caseFile/amounts.ts (the parts and the change worked out) and app/_components/ChangeAnswer.tsx (the one
Change control).
