# Places: the person being sued's "What you may be able to raise" points, on the checklist (round of 15 Dec 2026, A4)

## The fact

What a person being sued may be able to raise, for the kind of claim against them: the kind's own catalogue
considerations ("What the other side may raise" when the person suing reads the same kind) that fit the story, each one
an item on page 2's checklist with "I have this" / "I don't have this" / "I'm not sure" and the person's own document
links. It organises their evidence for each point; it never grades the case (CLAUDE.md s. 3) and records only what the
person pressed (s. 4).

T2 (sued over a patio): the kind ("The contractor's work was poor or not finished") has no view written for the person
being sued, so page 2 drew the generic served view only: one checklist item ("What the papers are and what they say"),
no point to raise, nowhere to link the contract, warranty letter, invoices or photos (live run 49634725253, T2 page 2).

## Where it is stored

- The case file's element map (`elementStates`, the checkpoint's `flow.elementStates`): one record per item, keyed by
  its element id. A raise point's id is `raise:<consideration id>`, so it can never collide with an element's id.
  "I'm not sure" is the `cannot-provide` state (a recorded absence, elementStateMap.ts property 4) with `unsure: true`.
- The saved story fit (`flow.storyFit`): the offered and chosen keys, `consideration:<id>` for each point.

## Owner

`considerationsForSide` in `src/lib/case-system/results/kindView.ts`: the considerations for the person's side. It is
the view's own, plus, for a person being sued whose kind has no view of its own (the generic served view), the kind's
own non-deadline, non-leading considerations. Page 2 (scResults) and the story-fit list (storyFit) both read it, so the
list the fit chooses from and the list page 2 draws are the same list.

## Every place

1. `src/lib/case-system/results/kindView.ts:20` (viewForSide), new `considerationsForSide` beside it: the owner.
2. `src/lib/case-system/results/storyFit.ts:86`: the numbered list offered to the story-fit call reads the owner
   (was `shown.defendantConsiderations` only).
3. `src/lib/case-system/results/scResults.ts:300`: the considerations read the owner; for the person being sued each
   one that is not a deadline becomes a checklist line in `raise` (not in `considerations`, so it shows once).
4. `src/lib/case-system/results/scResults.ts:90` and `:115`: `recorded` gains "unsure", read from the element map.
5. `src/lib/case-system/intake/depth/elementStateMap.ts:111`, `:130`, `:152`: new `recordUnsure` writer; the three
   existing writers clear `unsure`.
6. `src/lib/case-system/copy/flowCopy.ts:211`: `RESULTS_ELEMENT_UNSURE = "I'm not sure"` (the owner's own words).
7. `app/builder/_flow/ResultsBlocks.tsx:116`: the checklist draws the raise lines under the heading
   "What you may be able to raise", each with the three buttons and the document links; the link count counts them;
   `:170` the law fold no longer draws them for the person being sued (they are on the checklist).
8. `app/builder/_flow/ResultsBlocks.tsx:66`: the document picker names each document by the evidence record's label
   (evidenceRecord.ts, never the file name), as the drafts do since A2.
9. `src/lib/case-system/evidence/evidenceRecord.ts:84`: an item's answer can be "not-sure"; readers (`hasRecordedEvidence`,
   `evidenceLines`) read only "have", so nothing else changes.
10. `src/lib/case-system/copy/raisePointWording.ts:18` (new, text by id): the point-of-view words of the 30 kind points
    written from the person suing's side ("you", "the other side / person / party / neighbour / owner / co-owner /
    roommate"), approved by the site owner on 15 Dec 2026; `kindView.ts` `needsPointOfView` and `forPersonBeingSued` apply
    them (a point that needs them and has none is not shown). Listed in `docs/status/needs-review-wording.md` section 15,
    rows 86 to 115.
11. `tests/browser/acceptance/evidence-live.spec.ts`: T2's case holds her kind; page 2's picker on a point names each
    document "Exhibit N: <label>", one is linked through the page's own control and shown after a reload.

Read and left as they are (checked):

- `src/lib/case-system/caseFile/caseFile.ts:306`: maps element records to case facts by the kind's own element ids; a
  `raise:` id maps to none.
- `src/lib/case-system/caseFile/missingFacts.ts:151`: iterates the kind's plaintiff elements only.
- `app/api/small-claims/analyze/route.ts:164`: validates element states sent to it; no page sends them (grep of
  `small-claims/analyze` outside app/api: none).
- `src/lib/case-system/flow/elementMapForKind.ts:33`: builds the kind's element records; raise records are added by the
  page's writer (withElements), as every checklist line is.

## Checks

- `test:sc-results` (scripts/verification/verifyScResults.ts), check 13 (17 lines): T2's kind's points on the
  checklist in the kind's own words; over every kind, never also in the law, never a deadline line, never an element's id,
  never the person suing's, never a point that says "you" to the person suing; the story-fit list offers the same points;
  "I'm not sure" saved, read back and replaced; the evidence record's "not-sure"; the screen's buttons, heading and
  document names. Sabotage: `considerationsForSide` returning the view's own only fails two lines; dropping the "you"
  filter fails one, naming the two points (sc-claim-group-prize-dispute, sc-claim-minor-assault-or-battery).
- `test:sc-results-every-kind` and `test:catalogue-conditions`: read `raise` where they read the person being sued's
  considerations.
- Live: `small-claims-journeys.spec.ts`, T2's page 2 shows at least one point under "What you may be able to raise"
  with the three buttons.

## How searched

- grep `What you may be able to raise`, `RESULTS_HEADINGS_RESPONDING`, `considerations` in src/ and app/.
- grep `scResults(` (every caller), `considerationKey`, `storyFitList`.
- grep `elementStates`, `cannot-provide`, `do-not-have`, `.answer` (evidence item readers), `small-claims/analyze`.
- grep `user_label || row.original_name` for the picker's document names.
- Every one of the 300 kind points added for the person being sued, scanned for `you`, `your`, `yours`, `yourself`,
  `the other person`, `the other side`, `the other party` (26 found, each read and given its point-of-view words); then
  every `the other <word>` in the 300 (4 more: "the other neighbour", "owner", "roommate", "co-owner"; "the other
  property", "the other elements", "the other way" and a symmetric "each roommate says the other owes them" read right to
  either side and stay); and the 65 sentences with `they` (each names a role in the third person, "The neighbour says they
  acted reasonably", which reads right to either side).
- Read T2's page 2 text in live run 49634725253 (no "What you may be able to raise" section at all).
