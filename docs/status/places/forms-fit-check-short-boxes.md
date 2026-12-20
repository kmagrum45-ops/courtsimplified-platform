# Places list: forms/fit-check-short-boxes (owner's live test, 19 Dec 2026, story T3, item 1)

## The fact

Whether a value fits a box of the official form at a readable size. The owner, verbatim: "Form 20D: "Natarajan", "Ottawa",
"K2C 3J7", the phone and the email were left blank as "Too long for this box on the official form". Form 20E: the court
address was left blank for the same reason. These values fit. Find why the fit check fails on these maps (font size, box
width read from the PDF, or a wrong field match), fix it in the shared fit check so it applies to every map, and add a
test that fills every map with T3's values and fails on any "too long" for a value that fits."

Cause (font size): textFit.ts fitBox held every box the court's PDF flags multi-line with a fitted size to 8pt
(MIN_LINES_FONT_SIZE), a floor meant for several lines of the person's own words. A box one line high (20D's party
boxes, 11 to 13pt) draws one line at 6.7 to 7.9pt, and a two-line address box 23pt high (20E's court address) at 7.7pt,
so every value was refused, however short. Courts: Small Claims and Family (every map whose PDF has such boxes). Both
sides.

## Every place

Worked out (the one owner):
- src/lib/case-system/forms/textFit.ts:99 fitBox — the multi-line fitted branch's floor (line 124). Changed.
- src/lib/case-system/forms/textFit.ts:138 fitValue — calls fitBox for each widget of a name. Not changed.
- src/lib/case-system/forms/textFit.ts:165 splitToBoxes — the person's words over a run of boxes, through fitValue (line 170). Not changed; its boxes are tall, so the 8pt floor still holds for them.

Used (1 place):
- src/lib/case-system/forms/formMap.ts:154-155 fillForm — fitValue, then the blank "Too long for this box on the official form … Write it by hand" reason. Not changed.

Shown (1 place):
- app/_components/FilledForm.tsx — each box's state and reason, from fillForm. Not changed. The printed PDF (officialPdf.ts filledFormPdf) puts in only what fillForm fills.

Read by checks (not shown to a person):
- scripts/verification/verifyFormAccentedNames.ts — test:form-accented-names: gains a reading with T3's kinds of values on every map, and a check that every box left "too long" really does not fit, by drawing it.
- scripts/verification/verifyFormMapsMore.ts:390 — its comment on 20D's refused boxes. Updated; its table already holds the property.
- scripts/verification/verifyFormTextFit.ts — test:form-maps: no box drawn under 6pt or cut off. Not changed.
- scripts/verification/verifyFormCharacters.ts:186 — fills through fitValue. Not changed.
- docs/forms/facts-needed.md:623 — the 20D note for textFit's owner. Marked closed.

## How searched

- grep fitBox, fitValue, MIN_LINES_FONT_SIZE, MIN_FONT_SIZE and the words "Too long for this box" over src, app and scripts.
- T3's values (Natarajan, Ottawa, K2C 3J7, a phone, an email, the Ottawa court address) run through fitValue on 20D's and
  20E's boxes (scratch t3fit.ts): the boxes the owner named fail at 6.7 to 7.9pt, nothing else on 20E.
- Every fitted multi-line box on every saved PDF counted by the lines pdf.js starts it at (boxGeometry.json): 132 start
  at one line, 155 at two.

## Owner

src/lib/case-system/forms/textFit.ts fitBox: the one owner of whether a value fits. Lane B (forms).
