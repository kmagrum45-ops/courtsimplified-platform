# Places: what is missing or unconfirmed in the case, checked by code (BIG TEST 1, item 3)

## The fact

The list of what the case still needs before filing, and what was checked to make it. Site owner, round "BIG TEST 1" of 19
Dec 2026, item 3: ""CHECK MY CASE FILE" AND "MISSING INFORMATION" TELL THE TRUTH: Computed by code, listed by name, each
with a link to fix it: (a) form boxes left blank that the person must fill (not court-office or optional ones), per form;
(b) interest claimed but not on the form; (c) evidence named in the record but no document uploaded; (d) a witness or expert
named in the story but not added; (e) answers stored as a sentence where a date or amount is expected; (f) facts still "not
yet confirmed". It reports what it checked ("Checked: 9 documents, 14 dates, 25 Form 7A boxes…"). The Forms tab's "Missing
information" and "To check before filing" use the same function. One owner. Remove "Nothing missing" text that is not
computed."

Site owner, 21 Dec 2026 (while there is no OpenAI credit, item 1a): ""Check my case file" / "Missing information" / "Things to
sort out" as one function, with Part 2 item 5's document checks." Part 2 item 5 (BIG TEST 1, PART 2, 19 Dec 2026): "a document
whose confirmed type doesn't match what the reading found ...; a document with no type or name; a document dated outside the
events it is linked to; never ask for proof of something already shown by an uploaded document (check linked documents and the
documents' read text first); it reports what it checked: "Checked: 9 documents, 9 exhibits, 14 dates, 25 Form 7A boxes…".
Overview "Things to sort out" uses the same function."

Courts: every court for (c), (e), (f) and the documents; (a) wherever a step's forms are filled from the case (Small Claims,
Civil, Family maps); both sides.

## Every place

Stored: nothing new. The check reads the case file (caseFile.ts), the case's documents (`workspace_documents`, through
evidence/evidenceRecord.ts), and the step's forms (content-library/casePractical.ts casePracticalOf `leadForms`).

Worked out today (4 places, each its own list):
1. `src/lib/case-system/caseReview/caseReview.ts:138` deterministicFindings: names, the other party's address, the amount as
   a figure (r. 7.01 (2)), no evidence, no kind of claim; `:91` reviewCovered (documents and linked items counted).
   Run by `src/lib/case-system/caseReview/runCaseReview.ts:27` with the AI-located findings (caseReviewModel.ts; needs
   credit), from `app/api/case/review/route.ts`.
2. `src/lib/case-system/forms/formBlanks.ts` formBlanksOf: each step form's missing boxes, from the filler (fillForm).
3. `app/forms/FormsWorkspace.tsx:358` risksAndGaps: `masterResult.risksAndGaps`, an old analysis list now always written
   empty (`src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts:697`, "EMPTY, deliberately"). So "To check
   before filing" always says the uncomputed "Nothing about these forms is flagged for you to check yet." (`:1172`).
4. `app/cases/[id]/page.tsx:188` toSortOut ("Things to sort out" on the case page): the timeline's inconsistencies, documents
   with no confirmed date, no documents saved.

Shown (5 places):
- `app/builder/_components/CaseReviewPanel.tsx:67` "Check my case file" (drawn on the case page `app/cases/[id]/page.tsx:375`
  and the builder `app/builder/page.tsx:2346`), with `REVIEW_NOTHING_FOUND` and `reviewCoveredWords`
  (`src/lib/case-system/copy/caseWords.ts:48,38`).
- `app/_components/FormBlanks.tsx:21,33` the Forms tab's "Missing information" (`ALL_BOXES_FILLED`,
  `CHOOSE_STEP_FOR_BLANKS`, `src/lib/case-system/copy/flowCopy.ts:146,152`).
- `app/forms/FormsWorkspace.tsx:1159` "To check before filing".
- `app/cases/[id]/page.tsx:352` "Things to sort out".

## The change

One owner, new: `src/lib/case-system/caseReview/caseCheck.ts` caseCheck: from the case file, the documents and the step's
forms, the items (a), (c), (e), (f), the documents with no date and no documents at all, and the existing deterministic
findings (moved here, wording unchanged), each with where to fix it; and what it checked (documents, dates, facts, each
form's boxes). The review route returns it; "Check my case file", "Missing information" and "To check before filing" draw
from it. `risksAndGaps` and its uncomputed line are removed from the Forms tab.

How it runs (found 20 Dec 2026 while wiring): no page holds the case's documents (CaseHomeContext and FormsWorkspace have
none; only `app/api/case/review/route.ts` caseDocuments reads `workspace_documents`), and the route does not know the
person's step (the pages do: `useCaseHome` stepId, casePracticalOf leadForms). So the check runs server-side in a new
deterministic route, `app/api/case/check/route.ts` (same ownership check as the review route: getAuthenticatedOwnedCase,
the two .eq() clauses on the documents read), given the step's form numbers by the page, building the form context from the
case file (forms/formContext.ts formContextOfFile). "Check my case file" shows its items with the AI review's own findings;
"Missing information" shows its form-blank items and "To check before filing" the rest. Written so far:
`src/lib/case-system/caseReview/caseCheck.ts` caseCheckOf and its words (`copy/caseWords.ts` CASE_CHECK_WORDS,
caseCheckedWords).

Wired (20 Dec 2026):
- `src/lib/case-system/caseReview/caseCheckOfCase.ts` (new): caseDocuments (moved from the review route, unchanged) and
  caseCheckOfCase (the saved case's file, documents, form context and deterministic findings, into caseCheckOf).
- `app/api/case/review/route.ts`: returns the check beside the AI review (`{ ok, result, check }`); with `checkOnly: true` the
  check alone, answered before any model call (the Forms tab). The record's own findings come from the route's confirmed record
  (deterministicFindings(file)). A separate check route was written first and dropped: it read the court and built the record
  a second time, which test:case-file-guard refuses (its allowed list may only shrink).
- `app/_components/useCaseCheck.ts` (new): the review route's check alone, for a page; caseCheckHref (where an item is fixed) and
  caseCheckFixWords (the link's words), the one place for both.
- `app/_components/FillFromCase.tsx`: addPlaceHref (a box's place on the builder), used by useCaseFill and the builder.
- `app/builder/_components/CaseReviewPanel.tsx`: the check's items by name with links, "Checked: ..." (caseCheckedWords),
  and only the AI's own findings beside them; the nothing-found line only when the check and the AI found nothing.
- `app/cases/[id]/page.tsx`: the panel gets the step's forms (casePracticalOf) and caseCheckHref.
- `app/builder/page.tsx`: the panel gets caseCheckHref (no step forms on the builder: the case page and Forms tab check them).
- `app/_components/FormBlanks.tsx`: "Missing information" draws the check's form-blank items (no own formBlanksOf call).
- `app/forms/FormsWorkspace.tsx`: one useCaseCheck call; "To check before filing" is the check's other items with links and
  "Checked: ..."; risksAndGaps and "Nothing about these forms is flagged for you to check yet." deleted.
- Deleted: caseReview.ts reviewCovered, runCaseReview's `covered`, caseWords.ts reviewCoveredWords (no reader left).
- (d): a witness the story names (storyFacts.ts witnessIn, the reader "What we have so far" uses) while no witness or expert
  is added (parties.ts peopleOf, #906), fixed where the parties are.
- Check: `scripts/verification/verifyCaseCheck.ts` (test:case-check, in CI); verifyCaseWords, verifyCaseReview and
  verifyFilledFormReachable updated to the one owner.

Added 21 Dec 2026 (item 1a, Part 2 item 5):
- `src/lib/case-system/caseReview/caseCheck.ts` caseCheckOf: a document with no type or no name the person gave it
  ("document-without-type-or-name"); a document dated outside the recorded events linked to it (case_events
  related_document_id; both days exact, as caseEventConsistency.ts compares only exact days: "document-outside-events"); each
  oddity between the recorded events (events/caseEventConsistency.ts findCaseEventInconsistencies, the Timeline's own notices,
  worded and sourced as there: "timeline", fixed on the Timeline); the exhibits counted in what was checked.
- `src/lib/case-system/evidence/evidenceRecord.ts` EvidenceDocument: `named` (the person gave a label or description) and
  `precision` (the date's), so the check can tell a name from a type's and a day from a month.
- `app/api/case/review/route.ts` reads the case's events with the documents, through `src/lib/supabase/serverAuth.ts`
  getAuthenticatedOwnedCaseEvents (the one owned read of case_events: ownership checked, then the person's own token under RLS;
  test:case-file-guard refuses a new read); `caseCheckOfCase.ts` passes them to caseCheckOf.
- `app/_components/CaseCheckList.tsx` (new): the one way the check's items are drawn (what was checked, each item with its fix
  link and source, the computed nothing-found line, optional Done / Not relevant). Used by `app/cases/[id]/page.tsx:344`
  ("Things to sort out"), `app/forms/FormsWorkspace.tsx:1167` ("To check before filing") and
  `app/builder/_components/CaseReviewPanel.tsx:109` ("Check my case file"), each with its own markup deleted.
- `app/cases/[id]/page.tsx:94` "Things to sort out" is the one check (useCaseCheck with the step's forms, no model call): its own
  list (toSortOut: the timeline's inconsistencies, "One of your documents has no confirmed date ...", "No documents are saved to
  this case yet ...") and the uncomputed "Nothing in your records needs sorting out right now." are deleted. The panel under it
  gets `checkShown`, so it adds only what the AI review located and the same item is never listed twice on the page.
- `src/lib/case-system/copy/caseWords.ts`: CASE_CHECK_WORDS documentWithoutTypeOrName, documentOutsideEvents, fixTimeline
  ("Review your timeline", the words the case page always used); caseCheckedWords counts exhibits.
- `app/_components/useCaseCheck.ts`: the Timeline as a place to fix.

Not covered yet (said, not hidden):
- Part 2 item 5 "a document whose confirmed type doesn't match what the reading found": the document reading (Part 2 item 1) is
  not built (the analyse route answers 501) and needs OpenAI credit. Listed once that reading exists.
- Part 2 item 5 "a document dated outside the events it is linked to": written and tested, but nothing links an event to an
  uploaded document yet. case_events.related_document_id references the older case_documents table, not workspace_documents
  (supabase/migrations/20260913120000_add_case_events.sql, case_events_related_document_id_fkey), and no code writes it
  (grep related_document_id: only the select list and the adapter read it). The check starts listing once BIG TEST 1 item 4's
  migration links events to the person's documents.
- Part 2 item 5 "never ask for proof of something already shown by an uploaded document (check linked documents and the
  documents' read text first)": the linked part holds ((c) lists evidence only when no document is linked to it); the read text
  needs the same document reading.
- (b) interest claimed but not on the form: the case file has no "claiming interest" fact yet (BIG TEST 1 item 1 adds the
  question). The check lists it once that fact exists.
- (d) for an expert: no story reader names an expert yet (#906 part b adds the reading); no new hand-written reader is added
  here (test:one-decider). A witness the story names is covered.

## Owner

`src/lib/case-system/caseReview/caseCheck.ts` caseCheck. The words: `src/lib/case-system/copy/caseWords.ts`.

## How searched

- The words on screen: `grep -rn "Check my case file\|Missing information\|To check before filing\|Nothing missing\|Things to sort out\|Nothing about these forms\|needs sorting out\|no confirmed date, so"`.
- The events: `grep -rn "inconsistencies\|findCaseEventInconsistencies\|related_document_id"`.
- The functions: `grep -rn "deterministicFindings\|reviewCovered\|runCaseReview\|formBlanksOf\|risksAndGaps\|toSortOut"` and
  their callers.
- The inputs: `grep -rn "evidenceRecordOf(\|casePracticalOf(\|storyPendingFacts("`.
