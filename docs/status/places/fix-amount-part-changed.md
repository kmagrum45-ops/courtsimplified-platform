# Places list: changing the total when the claim has parts asks which part changed

## The fact

The amount claimed and its parts. Site owner, 29 Dec 2026, item 1 of the live Chrome test: "The total is ALWAYS the sum of
the parts, computed by code. Editing the total never erases the parts: if parts exist, editing the total asks which part
changed." Step 2 of 2. Step 1 (fix/amount-part-asked) reads the parts, asks a figureless part on page 1 and holds the total
as their sum. A total changed with Change then stood as typed, and the parts were no longer shown under it.

## Every place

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

## How searched

- `grep -rn "<ChangeAnswer" app`: CaseTogether.tsx (2: the exact-day box and the slot line), NotAnsweredYet.tsx,
  IntakeReviewPanel.tsx (`heldLine`).
- `grep -rln "ChangeAnswer\b" app src`: CaseFilePanel.tsx (a link into the review), caseWrite.ts, openEdits.ts,
  pendingFacts.ts, askCopy.ts, factLabels.ts (comments and the write path).
- `grep -rn "amountClaimed" app`: CivilIntake.tsx (Civil's own form box; Civil has no claim-sentence parts on page 1) and
  the admin PDF field mapper (not a person's screen).
- The words on screen: "Change" on the amount line (REVIEW_CHANGE, ChangeAnswer's "Change").

## Owner

src/lib/case-system/caseFile/amounts.ts (the parts and the change worked out) and app/_components/ChangeAnswer.tsx (the one
Change control).
