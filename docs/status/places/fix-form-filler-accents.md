# Places: accented names in the filled official forms (site owner, 12 Dec 2026)

## The fact

The text a filled official form prints in each box: an accented name or address (é è ê ë à â ç î ï ô û ù ü ÿ œ æ and capitals)
prints exactly, or the box is left blank with the whole value to write by hand. It never prints blank while the screen says it
is filled, and is never cut.

Two causes, both in the shared filler (every form):

Line numbers in this section are main's (12558ae9).

1. **Blank (Lane B, Family Form 14, 10 of 14 boxes with "Élève" in each).** `src/lib/case-system/forms/officialPdf.ts:92` `fillReadable` adds the
   form's character map (`fontMaps.ts withCharacterMaps`) only when `fontMaps.ts:64 leftBoxesToViewers` sees pdf.js set
   `NeedAppearances`. On Form 14, pdf.js saves an EMPTY drawing for a box whose font has no map and sets nothing, so the
   map is never added (docs/SOURCING_NOTES.md, "Family Form 14 ... French is drawn blank").
2. **Cut ("œuvre" read back "œuvr"; Forms 15A, 18A, 20C, 20D, 20E, 20H, 20L).** For a one-line box with an automatic size,
   pdf.js picks the size from `font.charsToGlyphs(text)` on the raw text (pdfjs-dist 6.3.289, pdf.worker.mjs:60808-60821,
   `_getTextWidth` / `_computeFontSize` with lineCount -1): each character's Unicode number is taken as the font's code,
   so œ Œ Ÿ € ’ “ ” – — measure about zero and æ Æ as other glyphs (measured on Form 15A "Year (yy)", 12 Dec 2026). It then
   draws at that size with the right glyphs, past the box. `src/lib/case-system/forms/textFit.ts:89` (the size line in `fitBox`, :82) sized the
   box by the true widths, so it said the value fits.

## Every place

### Stored

Nothing is stored: the values come from the form map (formMap.ts pdfValues) each time a form is downloaded.
- `src/lib/case-system/forms/fontMaps.json` (the character map per official PDF, by sha256); `boxGeometry.json` (box sizes);
  `helveticaWidths.json` (the true letter widths). Read, not changed.

### Worked out

- `src/lib/case-system/forms/officialPdf.ts:88-95` `fillReadable`: THE ONE FILLER of every official form (cause 1).
- `src/lib/case-system/forms/fontMaps.ts:63-65` `leftBoxesToViewers` (the trigger that misses) and `withCharacterMaps`.
- `src/lib/case-system/forms/textFit.ts:82-115` `fitBox` (cause 2), read through `fitValue` (`formMap.ts:131`, every box of
  every map) and `splitToBoxes` (`maps/form7A.ts:27`, `maps/form9A.ts:26`, `maps/form10A.ts:61`: the reasons boxes, several
  lines, not affected by cause 2: pdf.js encodes the text first for several lines).

### Shown

- The download: `app/api/cases/forms/filled/route.ts:63` `filledFormPdf` -> `fillReadable` (the only caller; grep below).
- The box left blank with the whole value to write by hand: `formMap.ts:131` (fitValue's "fits: false"), shown on the form's
  card as "Too long for this box on the official form … Write it by hand" (unchanged wording).
- Every mapped form: `src/lib/case-system/forms/maps/index.ts:46` `FORM_MAPS` (29 Small Claims, 13 Family after #754). Family Form
  14 is not mapped on main (Lane B holds it back until this merges).

## Owner

`officialPdf.ts fillReadable` for what is drawn; `textFit.ts fitBox` for what fits. Both are fixed there, never per form.

## How searched

- `grep -rn "fillReadable\|fillOfficialPdf\|filledFormPdf\|leftBoxesToViewers\|withCharacterMaps" app src`: one route
  (`app/api/cases/forms/filled/route.ts:63`), the rest comments.
- `grep -rn "fitValue\|fitBox\|splitToBoxes" app src`: formMap.ts:131 and the three reasons maps.
- The words on screen: "Write it by hand" (formMap.ts), unchanged.
- Measured: `test:form-maps` check 3 (verifyFormCharacters.ts) with MuPDF on main 12558ae9: 7 forms fail (15A, 18A, 20C,
  20D, 20E, 20H, 20L), each "œuvre" read as "œuvr".

## The fix and its proof

Changed site files (2): `src/lib/case-system/forms/officialPdf.ts` (`needsCharacterMap`; `fillReadable` fills on the mapped
file whenever a value is beyond printable ASCII) and `src/lib/case-system/forms/textFit.ts` (`sizingWidth`; `fitBox`'s
one-line automatic branch predicts pdf.js's size and checks the true width at it). No map, wording or form changed.

New check: `scripts/verification/verifyFormAccentedNames.ts` (`npm run test:form-accented-names`, in CI after
`test:form-maps`, with MuPDF installed outside the project; the same step's `MUPDF_MODULE` also turns on the MuPDF half of
verifyFormCharacters.ts in `test:form-maps`, which CI ran with pdf.js only before).

- The fix: every mapped form (29 Small Claims, 13 Family after #754) passes, two accented TEST cases x two roles (the person starting
  the case; the person sued by two parties with a co-defendant and an own claim against a named person, so Form 1A and
  Form 10A's own-claim boxes fill), read back by pdf.js and MuPDF. verifyFormCharacters.ts with MuPDF: 47 PASS.
- Main's code (12558ae9): fails on 20H, Family 8, Family 13 ("G0L 1A0" after "Œ" read back "G0L 1A", MuPDF);
  verifyFormCharacters.ts with MuPDF: 7 FAIL (15A, 18A, 20C, 20D, 20E, 20H, 20L, "œuvre" read "œuvr").
- Family Form 14 (not mapped; scratch test on `form_14_2018.pdf`, its 14 text boxes): main's code 8 of 14 blank (with this test's four values in turn; Lane B's "Élève" in every box: 10 of 14), the fix
  14 of 14 exact.
- Family Forms 15B and 15C (held by Lane B in #754 for the same missed trigger as Form 14): not mapped on main, so not
  in the check; Lane B reruns `test:form-maps` check 3 on them after this merges.
