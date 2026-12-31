# Places list: fix/one-box-count

## The fact

A filled form's boxes: how many the case fills and how many the person fills by hand, and which boxes the opened form
lists. Two FAILs of Lane B's 96-line regression of 30 Dec 2026 (production 53f99672c):

- R16 (T5, M-1; Small Claims, the person suing): a company party's "under 18" box was listed on the opened Form 7A as
  "Defendant under 18 years of age: Left blank: Not used for a company." The owner's line: "No 'under 18' note appears for
  a company party."
- Found 3 (L-1, M-1, T5): the Forms list said "21 boxes filled, 15 to fill by hand" and the opened form said "1 box still
  needs something from you": two counts of one form.

Every mapped form (Small Claims, Civil, Family); both sides.

## Every place

Stored: nothing. Both are worked out from the saved case on each draw, by the one filler.

Worked out:

- `src/lib/case-system/forms/formMap.ts:157` fillForm: every box's state (filled, missing, not-given, blank with its reason).
  The one filler; unchanged.
- `src/lib/case-system/forms/boxCounts.ts:18` boxCounts: the two counts. It already left out a court office box and a box
  "Not used for a company". It now reads `listedBoxes` (new, same file), the boxes a person is shown, so the count and the
  list leave out the same boxes.
- `src/lib/case-system/caseReview/caseCheck.ts:313` barBoxesOf: the preparation bar's boxes; skips a `blankWhen` box
  already (a "Not used for a company" box is one). Unchanged.
- `src/lib/case-system/forms/formBlanks.ts:29` formBlanksOf: "missing" boxes only. Unchanged.
- `src/lib/case-system/forms/officialPdf.ts:143`: the PDF's values, filled boxes only (a blank box stays empty). Unchanged.
- `src/lib/case-system/forms/maps/form1A.ts:42`: reads one tick. Unchanged.

Shown:

- `app/_components/FilledForm.tsx:111` the opened form: its rows (line 147) now come from `listedBoxes`, so a box "Not used
  for a company" is not listed; its count sentence (line 132) is now the Forms list's own words from boxCounts, replacing
  "N box(es) still need(s) something from you (listed below)" and its `missing` count (line 113).
- `app/cases/_components/CaseFormLines.tsx:50` the Forms list line, `FORMS_STEPS.line` with boxCounts. Unchanged.
- `src/lib/case-system/copy/flowCopy.ts:759` FORMS_STEPS.line: the owner's words of 22 Dec 2026 ("25 boxes filled, 3 to fill
  by hand"). Its counts part becomes `FORMS_STEPS.counts`, which the opened form also reads. Same words.
- `app/_components/FormBlanks.tsx:49` ALL_BOXES_FILLED on the Forms tab's "Missing information": unchanged (still used there).

Count: 1 filler, 1 counter, 3 other readers unchanged, 2 places shown (1 changed), 1 words owner.

## How searched

- `grep -rn "fillForm(" src app`: 6 callers (caseCheck, boxCounts, formBlanks, form1A, officialPdf, FilledForm).
- `grep -rn "notForCompany\|NOT_FOR_COMPANY" src app`: 12, all box definitions or the count.
- `grep -rn "Left blank" src app`: one place draws a box row (FilledForm.tsx:122).
- The words on screen: `grep -rn "to fill by hand\|still need\|something from you\|ALL_BOXES_FILLED"`: the line is
  FORMS_STEPS.line only; "something from you" only FilledForm.tsx:132.

## Owner

`src/lib/case-system/forms/boxCounts.ts`: `listedBoxes` (which boxes a person is shown) and `boxCounts` (their two
counts), read by the opened form and the Forms list alike. Words: `FORMS_STEPS.counts` in flowCopy.ts.
