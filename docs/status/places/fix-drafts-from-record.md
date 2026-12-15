# Places list: fix/drafts-from-record (site owner, round of 15 Dec 2026, A2)

## The fact

What the Drafts tab's Chronology, Affidavit outline and "Your story" are made from: the things that happened (the
person's timeline entries, which include the story events they confirmed, and their documents, each by its confirmed
label, date or range and exhibit number), what they want, and every party. Owner's Chrome tests of 15 Dec 2026:
the drafts named documents by file name ("Exhibit 1: A2-online-ad.pdf"); showed empty "When it happened:" / "Served on:"
lines; the button's count was not what the draft showed (T1 said 6, showed 5; T2 said 10, showed 9); "Your story" left
"What you want" empty and did not list Stoneline (T2's own claim is against it).

Courts: the drafts are built the same way for Small Claims, Civil and Family (`recordDrafts.ts`); "Your story" lists the
own-claim party only for Small Claims (Form 10A). Both sides.

## Where it is stored (unchanged)

- Timeline entries, with the story events the person confirmed: table `case_events` (`source` "confirmed-from-narrative"
  for a confirmed story event), read by `GET /api/cases/events` (`app/api/cases/events/route.ts`).
- Documents: `workspace_documents`, read through the one evidence record (`evidence/evidenceRecord.ts`, A1, #805).
- What they want: the `wants` fact of the case file; a value read from the story and not yet confirmed carries
  `storyPending` (`caseFile.ts:93`), dropped by `confirmedOnly` from `FormContext.file` (`formContext.ts:66`).
- The own claim's other party: answers under `OWN_CLAIM_PARTY_ID` (`forms/maps/form10A.ts:88`, read by `ownClaimPartyOf`);
  the name the story gives, not yet confirmed: `parties/ownClaimParty.ts ownClaimPartyFromStory`.

## Owner

`src/lib/case-system/drafts/recordDrafts.ts` `draftEntries(ctx, given)` (new): the one list of what happened that the
Chronology and the button's count both read: the timeline entries as given, each document of the evidence record whose
date the person confirmed (`evidenceRecordOf`: label, `documentDateWords`, exhibit), and each date the record holds on a
day no other entry has, with the story's sentence it was read from. A date with no words is no line, and each date is
named by its label on every screen (`copy/factLabels.ts factLabel`; the drafts' own "Served on" is deleted). The
Affidavit outline numbers the timeline entries (else the person's own words, as before) and lists the documents under
"Documents you refer to". The parties and what they want: `FormContext`
(`formContext.ts`), which now also carries the case file as held (`held`), so a value from the story shows with
"(from your story, not yet confirmed)" (`copy/flowCopy.ts STORY_NOT_CONFIRMED`), never fills a form.

## Every place (before -> after)

1. `app/cases/[id]/drafts/page.tsx:124-136`: the page built its own document entries, named by `doc.label ||
   doc.originalName` (the file name), day-precision only -> deleted; the documents reach the drafts only through the
   evidence record (`given.documents`).
2. `app/cases/[id]/drafts/page.tsx:221, 354`: the count was `timeline.length + recordDates(...).length`, while the
   chronology dropped record dates sharing a day with an entry -> the count is `draftEntries(...).length`, the list the
   draft is made from.
3. `src/lib/case-system/drafts/recordDrafts.ts:153` `chronologyOfRecord`: timeline + record dates (label-only entries)
   -> `draftEntries`.
4. `src/lib/case-system/drafts/recordDrafts.ts:138` `affidavitOutlineOfRecord`: the page's timeline, which held the
   documents by file name; "Documents you refer to" empty (`caseDrafts.ts:237`) -> the timeline entries only (the story
   events confirmed there), else the person's words; "Documents you refer to" lists the evidence record's documents
   (`documentLine`: exhibit, label, type, date or range).
5. `src/lib/case-system/drafts/recordDrafts.ts:88` `DATE_FACTS`: its own copy of the fact labels -> the labels from
   `copy/factLabels.ts` (`FACT_LABELS`); a date with no words is no line.
6. `src/lib/case-system/drafts/recordDrafts.ts:133` "What you want": the confirmed `wants` only -> also the held value
   from the story, with "(from your story, not yet confirmed)".
7. `src/lib/case-system/drafts/recordDrafts.ts:125-129` "Who is involved": the two sides only -> also the party the
   person's own claim is against (Small Claims, the person being sued), saved (`ownClaimPartyOf`) or from the story, not
   yet confirmed (`ownClaimPartyFromStory`), under the owner's heading `OWN_CLAIM_PARTY_HEADING`.
8. `src/lib/case-system/forms/formContext.ts:63-77` `formContextOfFile` and its type in
   `src/lib/case-system/forms/formMap.ts` (`FormContext`): adds `held` (the file as held) and `story` (the sections the
   story is read from). No form box reads them.
9. `app/cases/[id]/drafts/page.tsx:127`: the documents handed to the record carry a date only once the person confirmed
   it (`dateConfirmedByUser`, the organisation route's); the page's old document entries skipped those too. The record
   (`evidenceRecord.ts`) is unchanged.
10. The marks "(from your story, not yet confirmed)": through the one note-maker (`flow/storyNotes.ts
   storyNoteWithoutQuote`; test:reading-stated check 21).
11. `scripts/verification/verifyWorkspaceDates.ts`: its range check read the Drafts page's own `displayDate` entry ->
   reads that the drafts show a document's date in the record's words (`shown: doc.dateWords`).

Not changed, with why:
- The Plaintiff's Claim draft (`claimDraftOfRecord`): its evidence was fixed in A1; its parties and wants stay the
  confirmed record's (a court form is filled only from the person's own facts).
- `startingDocumentDraft.ts`, `respondingDocumentDraft.ts` (Civil, Family): not the drafts named in A2.
- Whether confirming a story event on the Timeline saves it (C4, its own item): the drafts read the same
  `GET /api/cases/events` the Timeline reads, so a confirmed event is in both or in neither. The live check confirms
  story events on the Timeline and then opens the drafts.

## Checks

- `npm run test:drafts-from-record` (already in CI; checks 8 to 13 added): the entries, the count, no file name, no
  record date without words, the held wants marked, the own-claim party listed; and the sources (the drafts page builds
  no entry of its own; the count is `draftEntries`). Its check 6 (Chrome forms test on #550: the Chronology shows a
  confirmed date with an empty Timeline tab) still holds: a record date stays on a day no other entry has, with the
  story's sentence it was read from.
- `tests/browser/acceptance/evidence-live.spec.ts` (live, `live_spec=evidence`), extended: T1 and T2 open the
  Chronology, "Your story" and the Affidavit outline after uploading and numbering their documents.

## How searched

- `grep -rn "originalName" app src` (16 lines; the drafts page's line 132 is the only draft one; the Documents tab and
  the Case file show a file name as the file's own name under its label, not as the document's name in a draft).
- `grep -rn "chronologyOfRecord\|affidavitOutlineOfRecord\|yourStoryOfRecord\|draftsOfRecord\|chronologyDraft(\|affidavitOutlineDraft(\|recordDates("`
  (the drafts page only, 7 lines).
- The words: `"When it happened"`, `"Served on"` (`recordDrafts.ts:88`, `factLabels.ts:32`), `"What happened, in date
  order"` (drafts page:353-354), `"Who is involved"`, `"What you want"` (recordDrafts.ts only).
- `OWN_CLAIM_PARTY_ID`, `ownClaimPartyOf`, `ownClaimPartyFromStory` (form10A.ts, ownClaimParty.ts, OwnClaimPartyBoxes.tsx).
