# Places: the name a person sees for each box of a filled form (round of 15 Dec 2026, B4)

## The fact

The label of one box on a filled form, as the person sees it on the Forms tab and wherever a filled form is shown: the
form's own words for that box, never the PDF's code.

What the owner saw (Chrome test, 15 Dec 2026): Forms 20I and 9B show code as box names
("form1[0].page1[0].body[0]…monthlyInc[0].amt1[0]"). Owner's order (B4): every box shown to a person has a plain label (the
form's own words); a check fails on any label that looks like a field path, across every mapped form. Plan agreed by the
owner (15 Dec): labels from the PDFs' own descriptions; Family 10A's one box from its printed words; a suite that fails on
code-like labels or a stale table.

## Where it is stored

- Each map's box key is the official PDF's own field name (src/lib/case-system/forms/maps/*.ts, `boxes`): the name the
  filler writes to (src/lib/case-system/forms/officialPdf.ts `fillOfficialPdf`). It must stay the PDF's name.
- The PDF's own description of each box (its tooltip, the field's TU entry; pdf.js `alternativeText`), in the official
  PDFs under docs/sources/forms/. Read by nothing before this change.
- NEW: src/lib/case-system/forms/boxLabels.generated.ts, the descriptions for every box named by a field path, generated
  from the PDFs by `npm run forms:box-labels` (scripts/forms/boxLabelsFromPdfs.ts).

Count found (15 Dec 2026): 714 boxes on 20 of the 57 mapped forms are named by a field path or a code-like name: Small
Claims 9B (32 of 32), 11.3A (24), 14A (22), 14B (19), 14C (19), 14D (35), 15A (27 of 108, "deponent's name_1"), 20I (61),
20R (21); Family 6 (33), 8 (2), 10A (24), 13.1 (2), 13B (193), 15 (2), 15B (28), 15C (56), 17A (1), 22A (45), 23C (8), 29E
(31), 30B (30). Every one has a PDF description except Family 10A's "Reply By" choice.

## Where it is worked out

- app/_components/FilledForm.tsx:36, `label(box)`: the box key, with "Paintiff" corrected and "_continued" spelled out.
  MOVED to the one owner, src/lib/case-system/forms/boxLabel.ts `boxLabel(formId, box)`: the table's words for a box
  named by a field path, else that same rule. The local `label` is deleted.

## Every place

Shown (1):
1. app/_components/FilledForm.tsx:97, each row of a filled form ("<label>: <value>" / "Missing: …" / "Left blank: …"),
   used by the Forms tab, the results page, the case overview and every other place a filled form is drawn (they all
   render `FilledForm`). FIXED: `boxLabel(map.id, result.box)`.

Not shown (checked): `result.box` reaches nothing else a person sees. src/lib/case-system/forms/formMap.ts:243 uses it as
the PDF field name to fill (stays the PDF's name). The "Missing", "Left blank" and "Too long for this box" texts carry the
reason and the value, never the box name. The attached pages (`attached`) are titled by the form, not by a box.

## Owner

src/lib/case-system/forms/boxLabel.ts `boxLabel`, reading src/lib/case-system/forms/boxLabels.generated.ts, generated from
the PDFs by scripts/forms/boxLabelsFromPdfs.ts (with src/lib/case-system/forms/officialPdf.ts `pdfBoxes`, now also giving
each box's description, `tip`).

## Checks

- NEW `test:box-labels` (scripts/verification/verifyBoxLabels.ts): every box of every mapped form is labelled in words,
  never a field path; the table equals what the PDFs give today; the owner's 20I and 9B examples; FilledForm labels through
  `boxLabel` only; negative control on the field-path test. Sabotage: FilledForm back to the raw name; a table entry
  removed.
- Live (tests/browser/acceptance/evidence-live.spec.ts): T2 on the Forms tab opens 9A, 13A and, when offered, 10A, 9B, 14A and 20I; no box label holds "[0]", "form1" or "#subform".

## How searched

- grep `result.box`, `.box}`, `label(` in app/ and src/ (every place a box's name is drawn).
- grep `form1[0]` in src/lib/case-system/forms/maps/ (the maps keyed by field paths), and a script over FORM_MAPS testing
  every key against the field-path pattern (714 found).
- Read every such PDF's own description of its boxes with pdf.js (`alternativeText`), and Family 10A's page 1 text for the
  one box with none ("Form 10A: Reply By applicant added respondent").
- grep the words the owner saw, `monthlyInc`, in app/ and src/.
