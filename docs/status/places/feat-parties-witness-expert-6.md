# Places: the witnesses, experts and company contact people a case holds (BIG TEST 1, item 6, part a)

## The fact

The people who are not parties but whom the person names for their case: a witness (someone who saw or heard what
happened), an expert (someone who inspected, estimated or reported, e.g. T3's Alan Ferreira of Ridgeback Contracting), and
a contact person at a company party (T3: Derek Holloway, President of Brightline Renovations Inc.). For each: their name,
organisation and title (expert and contact), address, phone and email.

Site owner, round "BIG TEST 1" of 19 Dec 2026, item 6: "ask once when the story raises them: witness, expert, company contact
person (r. 8.02(c))"; Part 2 item 4: "Form 13A: fill witness lines from witnesses and experts held in the case (T3: Martin
Okafor, Alan Ferreira)"; Part 2 item 1 (approved design, 19 Dec): every name the case holds, witnesses, experts and contacts
included, is replaced before a document's text reaches the AI.

Until now the case held none of them: the only trace was the story line "Witness" (storyLines.ts:45, storyFacts.ts:264
witnessIn), a quote, never a name and address. The Form 13A draft said "Not entered yet" (recordDrafts.ts:205).

Part a (this branch): where they are held, entered and shown, with Change and Remove, and the AI labels. Part b (when
OpenAI credit returns, owner 19 Dec): asking once when the story raises them; it needs new reading facts, a reading change
that cannot be checked with no credit.

Courts: every court (the parties page is shared: Small Claims page 1, the review panel of Civil and Family). Both sides.

## Every place

Stored (1 new field, in the one parties record):
- `src/lib/case-system/parties/parties.ts:53` PartiesRecord gains `people` (optional: a record saved before has none);
  read and checked by `readParties` (`:72`), the one check the browser writer AND the server use.
- Written only by `app/_components/caseWrite.ts:99` writeParties (the one writer), sent to POST /api/cases/facts
  (`src/lib/case-system/caseFile/factSave.ts:58`, checked by readParties in the route) and kept by the server's numbered copy
  (`src/lib/case-system/caseFile/serverFacts.ts:56`, `:89`: the whole record, no field picked).
- Every place that builds a record by hand must carry it, or a save erases it: `app/_components/PartiesStep.tsx:72`
  startingRecord, `src/lib/case-system/parties/otherPartySuggestion.ts:91` partiesRecordOf. Every other change spreads the
  record (`parties.ts` withOffer*: `...record`).

Worked out (1 owner):
- `src/lib/case-system/parties/parties.ts`: the `CasePerson` type, `PERSON_ROLES`, `readParties` reading `people`, and
  `peopleOf(list, roles)` (the people of given roles, in the order entered). How a person is worded is owned here too:
  `personName`, `personAbout` (title and organisation), `personTitleLine` (name with personAbout) and `personAddress` (one line). The Form 13A draft
  (`recordDrafts.ts` personLines) and Lane B's 13A map both call them, so a person is worded once (Lane B's request, 20 Dec).
- `src/lib/case-system/caseFile/caseFile.ts:698` file.parties carries `people` (PartiesHeld), read once there; every page
  reads it from file.parties.

Shown (1 new component, 2 pages, 1 draft):
- `app/_components/CasePeople.tsx` (new): the list with Add a witness / Add an expert / Add a contact person, each entry's
  boxes, Change and Remove. Drawn at the end of `app/_components/PartiesStep.tsx` (the one place party details are asked),
  so it shows wherever PartiesStep does: `app/builder/_flow/CaseQuestions.tsx:280` (Small Claims page 1) and
  `app/_components/IntakeReviewPanel.tsx:610` (the review panel).
- `src/lib/case-system/drafts/recordDrafts.ts:202` witnessListDraftOfRecord: "Your proposed witnesses" lists the witnesses
  and experts held (name, then address, phone, email), else "Not entered yet" as before. A contact person is not a witness:
  not listed.
- Form 13A's boxes (`src/lib/case-system/forms/maps/form13A.ts:49`): Lane B's map (owner's Part 2 item 4b), filled from
  `peopleOf` once this is merged; not changed here.

Given to the AI: never the record (test:parties-never-to-ai). The label layer `src/lib/security/requestNames.ts:125`
partyNameLabels labels each person's name, street, postal code, phone and email as it does a party's, so none reaches
OpenAI. The organisation is kept, as for a document (owner's design of 19 Dec: organisation names kept).

Words: `src/lib/case-system/copy/flowCopy.ts` (CASE_PEOPLE): the section heading, the three add buttons, each role's name,
the box labels (the parties' own where the same: PARTY_DETAIL_LABELS), Remove. Our own words, not legal statements; listed
for the owner.

## Owner

`parties.ts` owns the record and its check; `caseFile.ts` reads it once (file.parties.people); `CasePeople.tsx` is the one
place it is entered; `recordDrafts.ts` and Lane B's 13A map read it through `peopleOf`; `requestNames.ts` labels it.

## How searched

- `grep -rn -i witness app src` (the story line, the 13A map and draft, the question bank's proof wordings: none holds a
  person); `grep -rn -i expert app src` (none in the case file or parties).
- `grep -rn -E "writeParties\(|version: 1(,| as const,) list|PartiesRecord = \{"` app src scripts tests: the one writer,
  its two callers, the three hand-built records in app/src (PartiesStep, otherPartySuggestion, readParties), 12 suites
  that build records for tests (optional field: unchanged).
- `grep -rn -E "readParties\(|\.parties = "` src app/api: caseFile.ts, serverFacts.ts, caseTitle.ts, requestNames.ts.
- `grep -rn "<PartiesStep" app`: CaseQuestions.tsx:280, IntakeReviewPanel.tsx:610.
- The words on screen: "Your proposed witnesses", "Not entered yet" (recordDrafts.ts only).
