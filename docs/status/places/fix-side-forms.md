# Places list: fix/side-forms (side, the forms and the Parties step)

Round 11 (site owner, 6 Dec 2026). Branch `fix/side-forms`, stacked on `fix/side-finish`. The fact is the person's SIDE
(bringing or responding). The row numbers are those of `fix-side-finish.md` (the 133 places of `fix-side-one-owner.md`).
Nine rows are moved here: 69, 86, 88, 89, 90, 104, 109, 111, 114. The one owner is
`src/lib/case-system/caseFile/side.ts` (read through the case file: `bringsTheCase` / `respondsToTheCase`).

Owner's decisions (round 11):
(a) the generated PDF and the filled forms use the case file's side; with the side unknown they do NOT fill with the
plaintiff: they say the side must be answered first, with a link to the start question. A known side puts the person's
own details in the box of their own side.
(b) the forms page reads the owner's order (side.ts), never its own stage-first rule or a start-answer-only "side known".
(c) the Parties step with the side unknown shows side-neutral labels ("Party 1 (you)") and the prompt.

## Every place

Each entry is a site file this branch changes and its first site (file:line, at 3a627e6a).

- app/api/generate-form/route.ts:565 (and :577-592, :604-611, :189-250, :797-880, :1334) the person always the plaintiff: `getCaseValues`, `FIELD_ALIASES`, `pickValueForField` (rows 86, 114).
- app/api/cases/forms/filled/route.ts:46 the filled-form route reads `formContextOf`, which defaulted to the plaintiff (row 111).
- app/forms/FormsWorkspace.tsx:1420 `filledFormFor(..., bringsTheCase(file) || !file.side.value)` (row 88, 111); :1523 `applicableStage` confirmed stage before the start answer (row 69); :826 the generate call and its error (row 114).
- app/api/cases/form-applicability/route.ts:146 `procedureStage` confirmed stage first (row 69).
- app/cases/[id]/forms/page.tsx:42-44 `sideKnown = sideOf(situationOfCase(...)) !== null` (rows 90, 104).
- app/_components/PartiesStep.tsx:139 `personSues = bringsTheCase(file) || !file.side.value` (rows 89, 109).
- src/lib/case-system/forms/formContext.ts:40 `partiesByRole(list, bringsTheCase(file) || !file.side.value)` (rows 89, 109, 111).
- src/lib/case-system/forms/formMap.ts:25 the `FormContext` type (gets `sideKnown`, `yours`, `others`).
- src/lib/case-system/drafts/recordDrafts.ts:56 (and :99, :115) the drafts read `ctx.plaintiffs` / `ctx.defendants`: with an unknown side they take the neutral lists.
- src/lib/case-system/caseFile/side.ts:98 the owner gets `stageOfSide` (the broad stage a side gives).
- src/lib/case-system/caseFile/caseFile.ts:1077 the case file gets `knownSideOf(file)` (one reader of the answered side).
- src/lib/case-system/copy/flowCopy.ts:22 the prompt's words, by id (UI words, state no law).
- app/_components/SideNeeded.tsx (new) the one prompt, used by the filled forms, the Forms page and the Parties step.
- app/_components/FilledForm.tsx:1 and app/_components/FilledForm7A.tsx:1 show the prompt in place of a filled form when the side is unknown.

## How searched

- Functions: `getCaseValues(`, `pickValueForField(`, `getValueByKey(`, `filledFormFor(`, `formContextOf(`, `formContextOfFile(`,
  `partiesByRole(`, `procedureStage(`, `applicableStage(`, `sideKnown`, `personSues`, `.plaintiffs`, `.defendants` in `app/`,
  `src/`, `scripts/` (.ts and .tsx).
- Callers of `FormContext`: filled route, Forms tab, CaseTogether, the drafts page, recordDrafts, 12 form maps, FilledForm7A.
- Words on screen: "Plaintiff 1 (you)", "Applicant 1 (you)", "Add another defendant", "Download filled Form".
- Courts: Small Claims, Civil, Family (the Family Court branch uses the same `family` path and `sideWordsOf("family")`).

## Owner

`src/lib/case-system/caseFile/side.ts` (the order; `stageOfSide`) read through `caseFile.ts` (`knownSideOf`,
`bringsTheCase`, `respondsToTheCase`). The words for a side come only from `sideWordsOf`, only once the side is known.

## Count of own-way places, rows moved (reviewer 2's criterion)

Before: 9 of the 133 (rows 69, 86, 88, 89, 90, 104, 109, 111, 114). After: see the report of the end of this branch
(filled in below once each row is moved).
