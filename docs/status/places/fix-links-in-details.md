# Places list: fix/links-in-details (round of 15 Dec 2026, G4, second half)

## The fact

Which checklist items a document shows (its "evidence links"). Owner, G4: "Exhibit number and evidence links can be set in
each document's own details (today only under Exhibit book and on the results page)." The links are set today only on the
results page (each checklist item's "Which documents show this?"); a document's own details panel on the Documents tab
neither shows nor sets them. Small Claims (the checklist is `scResults`, Small Claims kinds only); both sides.

## Every place

Stored (one place, unchanged):
- `cases.master_result.intakeCheckpoint.sections.flow.elementStates[elementId].documentIds` (the case file's element map,
  `caseFile.ts:602` reads it as `file.elementStates`).

Worked out (one owner, unchanged):
- `src/lib/case-system/intake/depth/elementStateMap.ts`: `withElements` (:107), `recordLinkedDocuments` (:171), the one
  writer of a link.
- `src/lib/case-system/results/scResults.ts`: `scResults` (:276, the checklist lines), `linkedNow` (:153, the links
  still pointing at a document the case holds), `linkedCount`, `recordedNow`.

Written (the one writer, two ways in):
- `app/builder/_flow/ResultsBlocks.tsx:86` `saveLinks`: the results page, inside the intake, `writeAnswer(recovery,
  "flow", "elementStates", recordLinkedDocuments(...))`.
- NEW: a case page has no intake recovery (`IntakeRecoveryBoundary` is mounted only by the builder and the home page), so,
  as the Parties record and offer choices already do on a case page (`OtherPartySuggestion.tsx`, `offerChoiceSave.ts`),
  the details panel sends the links to `POST /api/cases/facts` (`app/api/cases/facts/route.ts`), and
  `src/lib/case-system/caseFile/factSave.ts` `saveFactWrites` applies them with the same `withElements` +
  `recordLinkedDocuments` to the same `flow.elementStates`. The route accepts only documents the person holds in that case.

Shown:
- `app/builder/_flow/ResultsBlocks.tsx` (:106 each item's documents, :144 the count), unchanged.
- `src/lib/case-system/evidence/evidenceRecord.ts:82-106` (each document's `linkedTo`: Check my case file, the drafts),
  unchanged: it reads the same map.
- NEW: `app/cases/_components/CaseWorkspace.tsx` `DetailPanel`: the items this document shows, each a tick, Save/Cancel.

Words:
- `src/lib/case-system/copy/flowCopy.ts:259-262` `RESULTS_ELEMENT_LINK*` (Save, Cancel reused); one new line for the
  details panel's question, beside them.

Check:
- `scripts/verification/verifyDocumentLinks.ts` (`test:document-links`, new): the request's links read only when well
  formed; `flowWithDocumentLinks` gives the same element map as the results page's save; only changed items sent; through
  `saveFactWrites` the link is saved and the evidence record sees it; the route checks every document is the person's own
  in the case and not a court decision before saving; the panel lists through `scResults`, reads through `linkedNow`, writes
  no link itself.
- `tests/browser/acceptance/evidence-live.spec.ts` (G4 links block, T1, T2): a link set in a document's details shows there.

New: `src/lib/case-system/evidence/documentLinks.ts` (read, apply, and the changed-items list), used by the route, the
save and the panel.

## Owner

`recordLinkedDocuments` (`elementStateMap.ts`) writes a link; `scResults` lists the items; `linkedNow` reads a link.

## How searched

- `git grep -n "documentIds\|linkedNow\|recordLinkedDocuments\|linkedCount\|recordedNow"` in app and src.
- `git grep -n "IntakeRecoveryBoundary\|useIntakeRecovery"` in app: the recovery is on the builder and home only.
- `git grep -n "/api/cases/facts"`: the case-page saves (OtherPartySuggestion, offerChoiceSave).
- The words: "Which documents show this?", "Your documents for this:".
