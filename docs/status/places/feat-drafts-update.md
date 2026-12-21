# Places: drafts that update (BIG TEST 1, Part 2, item 6)

## The fact

Site owner, "BIG TEST 1, PART 2" of 19 Dec 2026, item 6: "DRAFTS AFTER CHANGES: Drafts made from the record show "Your
case has changed since this draft was made (new documents, dates or answers)." with "Update this draft". Updating keeps the
person's own edits and checked parts, adds new items, and shows what changed. One Chronology per case, not a new one per
update. The Chronology lists each exhibit once, under its name and date, merged with its event (e.g. "July 2, 2026: Demand
letter sent by registered mail (Exhibit 8)"), not as a separate generic line."

Site owner, 21 Dec 2026 (no-credit build order, item 1c): "Part 2 items 2, 3 and 6 ... drafts that update."

In one line: whether a draft made from the case still matches the case, and what updating it does to the person's words.
Courts: all three (every draft made from the record); both sides.

This branch: the notice, the update that keeps edits and checked parts and adds new items with a list of what changed, and
one Chronology per case. The last sentence (an exhibit merged into its event's line) needs documents linked to events,
which comes with PR #927 and its code (feat/one-events-record); it is a later PR.

## Every place

Stored:
- `master_result.drafts` (the case row), each draft's `sections` (`src/lib/case-system/drafts/caseDrafts.ts:57` DraftSection:
  id, heading, text, reviewed), `madeFrom` (`:73`, the facts in words when made) and `edited` (`:78`). Written only by
  `app/api/cases/drafts/route.ts:70-75` through `validateDraft` (`caseDrafts.ts:102`), read by `readCaseDrafts` (`:136`).

Worked out:
1. `src/lib/case-system/drafts/draftFreshness.ts`: `madeFromOf` (the facts when made), `draftChanges` (a fact whose words
   changed; documents, events and dates are not compared, so a new document or event never calls a draft out of date),
   `draftToShow` (an unedited draft shown rebuilt from the case).
2. `app/cases/[id]/drafts/page.tsx:199-207` create (a new draft every press: a second Chronology is a second draft),
   `:269-281` freshOf (the builder for each kind), `:287-293` updateFromCase (replaces every section: "Your changes to this
   draft will be replaced", the checked marks lost), `:375` the Chronology's start button.
3. The builders (`src/lib/case-system/drafts/recordDrafts.ts` chronologyOfRecord `:376`, affidavitOutlineOfRecord `:358`,
   yourStoryOfRecord, claimDraftOfRecord, witnessListDraftOfRecord, ownClaimDraftOfRecord; `caseDrafts.ts` chronologyDraft
   `:236`, affidavitOutlineDraft `:251`, the `section` helper `:160`; startingDocumentDraft, respondingDocumentDraft):
   unchanged; the update compares their output.

Shown:
- `app/cases/[id]/drafts/page.tsx:486` DraftOutOfDate: "Your case changed after this draft was made." with the changed
  facts and "Update this draft from your case" (`:501`); compact on the list (`:445`); in the editor (`:551`).
- Readers that only count drafts: `app/cases/[id]/case-file/page.tsx:86`, `app/cases/[id]/page.tsx:170`,
  `app/dashboard/page.tsx:112` (unchanged).

## The change

- `draftFreshness.ts` is the one owner: each section made from the case keeps a short fingerprint of what it was made with
  (`made`), and of each of its lines (`madeLines`); `draftUpdateOf(draft, fresh)` says what an update would do (sections and
  lines added, sections updated, removed, and sections where the person's words are kept), and `mergeDraft` applies it:
  a section the person did not change takes the case's words, one they changed keeps their words with the case's new
  lines added at its end, checked marks stay, their own parts stay where they were, a part whose item is gone goes only if
  they never changed it.
- The notice: the owner's words, shown when the update would change anything (new documents, dates or answers), or a fact
  changed; "Update this draft" merges and then shows what changed.
- One Chronology per case: starting a Chronology when one exists opens it.
- `caseDrafts.ts` validateDraft keeps `made`/`madeLines` (short fingerprints only, never the case's words).

## Not covered yet

- The exhibit merged into its event's Chronology line: needs documents linked to events (PR #927, then the 1b code).
- Live run: owed when credit is back.

## Owner

`src/lib/case-system/drafts/draftFreshness.ts` (what changed since a draft was made, and the merge); the drafts page calls it.

## How searched

grep -rn "readCaseDrafts|validateDraft|draftChanges|draftToShow|madeFromOf|DraftOutOfDate|changed after this draft|Update
this draft|updateFromCase|chronologyOfRecord|\"chronology\"" app src (the list above; generate-form and the old engines'
"chronology" are words in prompts and searches, not drafts); grep -n "create(" app/cases/[id]/drafts/page.tsx (9 start
buttons, all through create).
