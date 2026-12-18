# Places list: fix/round18-e-small

## The fact

Six small fixes from the owner's round of 18 Dec 2026, group E:

- **E6.** The Timeline writes every date in one form. Its counted deadlines showed "2026-12-22" and "2028-08-15"; they
  must read "Tuesday, December 22, 2026". The line "Nothing recorded yet says where the case is" goes when the step is
  shown.
- **E10.** Explained legal terms keep their normal letter case. The kind pages showed "SET-OFF" and "COUNTERCLAIM": the
  library text writes them as headings in capitals.
- **E12.** Walkerton's postal code: both official pages write "N0G 2VO" (the letter O). The site shows "N0G 2V0", with a
  recorded correction beside the source text. The court-locations check allows only recorded corrections.
- **E8.** "Check my case file" says what it read ("Checked: 5 documents, linked to 4 checklist items; 3 key dates."), not
  only "Nothing to check right now".
- **E3.** The business name the person gives on the Parties step ("Ruiz Landscaping", T2) shows on "Your case, together",
  the case page and the Case file. It was held and shown on none of them.
- **E11.** The reading note matches the measured time. It said "This usually takes 20 to 40 seconds, sometimes longer";
  the last 20 readings in the live runs (T1 11, T2 9, 17 and 18 Dec) took 41.2 s at the fastest, 46.6 s at the median, 18 of
  20 within 48.8 s, the slowest 87.4 s. It now says "This usually takes 40 to 50 seconds, sometimes up to a minute and a
  half." (page 1's own 90-second limit).

## Every place

### Stored (4)

- `src/lib/content-library/courts/courtLocations.json:5173` and `:5247`: "N0G 2VO", kept exactly as the page writes it.
- The business name: the person's party `details.alsoKnownAs` in the parties record (`src/lib/case-system/parties/parties.ts:25`),
  typed on the Parties step (`app/_components/PartiesStep.tsx:319`). Unchanged.
- `src/lib/case-system/copy/flowCopy.ts:379` `READING_PROGRESS.reading`: the reading note, the one copy.
- `src/lib/content-library/courts/recordedCorrections.ts:18` `RECORDED_CORRECTIONS` (new): the page's text, the shown
  text, the pages and why.

### Worked out (7)

- `src/lib/content-library/courts/courtLocations.ts:42` `COURT_LOCATIONS`: address lines read through `corrected`. Every
  screen and form that names a courthouse address reads this export.
- `src/lib/case-workspace/timeline.ts:301` `buildTimeline`: a counted deadline's `displayDate` is `formatForPerson(date)`.
  It was the engine's ISO date.
- `src/lib/content-library/glossary/termExplanations.ts:53` `phraseShown` (new): a term written in capitals shows in normal
  case, capitalised at a sentence start.
- `app/cases/_components/CaseTimeline.tsx:337`: the no-position line shows only while no step is shown.
- `src/lib/case-system/caseReview/caseReview.ts:91` `reviewCovered` (new): the documents and the checklist items they are
  linked to, counted from the check's own case file. `src/lib/case-system/caseReview/runCaseReview.ts:28`: every answer
  carries it (`covered`), returned by `app/api/case/review/route.ts:76`.
- `src/lib/case-system/caseFile/storyLines.ts:149` `ownPartyLines`: the business name line ("you:alsoKnownAs"), right under the
  name, with the Parties step's own label (`flowCopy.ts:152` `ALSO_KNOWN_AS_LABEL.you`).
- The key dates: `keyDatesOf` in `src/lib/case-system/caseRecord.ts`, the count the Overview's Timeline card already shows
  (`app/cases/[id]/page.tsx:387`), passed to the panel at `app/cases/[id]/page.tsx:375`. Not worked out again in the check:
  `test:case-file-guard` refuses a second `readCaseRecord` reader there.

### Shown (9)

- Every explained term: `app/_components/TermsExplained.tsx:31` (the kind pages, page 2 and every TermsExplained screen).
- The Timeline tab's counted deadlines: the organisation route's timeline view, drawn by the workspace.
- The Timeline's "Your step" panel: `app/cases/_components/CaseTimeline.tsx`.
- Page 2, "What we have": `app/builder/_flow/CaseTogether.tsx:197` draws `ownPartyLines(record, { nameAlways: true })`.
- The case page: `app/cases/_components/CaseFilePanel.tsx:98` reads `heldExtraLines`, which lists `ownPartyLines`.
- The Case file tab: `app/cases/[id]/case-file/page.tsx:167` draws `CaseFactsPanel printed`, the same panel.
- The reading note on page 1 (`app/_components/HomeLocationGate.tsx:903`, the read-progress line) and in the step panel while
  the story is read (`app/builder/_components/StageAnswerPanel.tsx:1927`). Its limit: `HomeLocationGate.tsx:58`
  `READING_LIMIT_MS` (90 s, unchanged).
- "Check my case file": `app/builder/_components/CaseReviewPanel.tsx:96` (what it read) and `:98` (nothing found), words from
  `src/lib/case-system/copy/caseWords.ts:38` `reviewCoveredWords` and `:48` `REVIEW_NOTHING_FOUND`. Drawn on the Overview
  (`app/cases/[id]/page.tsx:375`, with the key dates) and on the builder (`app/builder/page.tsx:2346`, which holds no record:
  the line names no key dates there).

**Count: 4 stored, 7 worked out, 9 shown.**

## Owner

- Dates: `formatForPerson` in `src/lib/case-system/dates.ts`. The Timeline now calls it.
- Term display: `phraseShown` in `termExplanations.ts`.
- Corrections to official text: `recordedCorrections.ts`.
- The person's own lines, the business name included: `ownPartyLines` in `storyLines.ts`.
- What the check read: `reviewCovered` (documents, links); key dates: `keyDatesOf`; the words: `reviewCoveredWords`.

## How searched

- `grep -rn "N0G 2V"` over `src scripts docs/sources`: the two data files and the two saved pages. The ministry file is a
  record read only by its check, never shown.
- `grep -rn "Nothing recorded yet says where the case is"`: one line, plus a comment.
- `grep -n "displayDate"` in `timeline.ts`: three. Documents and events already used `formatForPerson`; the counted
  deadline did not.
- `grep -rn "alsoKnownAs"` over `app src`: the Parties step, the own-claim boxes, the form box map (`partyBoxes.ts`), the
  name screen (`requestNames.ts`) and no screen line. `grep -rn "ownPartyLines(\|heldExtraLines("`: page 2, the case page
  panel (which the Case file tab draws), and the organisation route (the name only).
- `grep -rn "Nothing to check right now"`: one place, `CaseReviewPanel.tsx:88`, now the shared words. `grep -rn
  "<CaseReviewPanel"`: two pages (the Overview and the builder). `grep -rn "keyDatesOf("`: the Overview's Timeline card and
  `keyDateLines.ts`, the one count.
- `grep -rn "20 to 40\|usually takes\|READING_PROGRESS"` over `app src scripts tests`: the one copy, its two screens and
  three comments (all changed); no suite pinned the old words.
- `grep -rn "SET-OFF\|COUNTERCLAIM"`: one library text (`claimTypes.ts:422`, unchanged: library wording is the owner's).

## Checks

- `test:court-locations`: a value off its page only through a recorded correction; every correction is on its pages;
  Walkerton shows "N0G 2V0".
- `test:terms-explained`: E10, the capitals heading term in normal case; the button draws `phraseShown`.
- `test:sc-flow-core` 24c: E3, the business name right under the name with the Parties step's label; the case page's lines
  too; none given, no line. Live: the journeys spec types a made-up business name with the person's own details
  (`rules.ts` `OWN_TEST_DETAILS`) and its "(E3)" row reads it on page 2, the case page and the Case file.
- `test:usual-wait-agrees`: E11, the note's longest time is page 1's own limit, and its usual range ends before it.
- `test:case-review`: E8, the counts (a checklist item linked twice counts once; none counts as none) and every runner answer
  carries them. `test:case-words`: the words, singular and plural, none as none, no key dates where the page has none; the
  panel draws the shared words. Live: the evidence spec's "(E8)" rows (the documents saved; the Timeline card's key dates).
- `test:workspace-organisation`: a counted deadline is written by `formatForPerson`.

- `test:live-rows-never-skip` (owner, 18 Dec 2026: "a live-run row that cannot run is a FAIL, never a skip"): no live spec
  skips a test; every row the journeys spec adds is on its plan (`tests/browser/acceptance/journeyRows.ts`) and every
  check the evidence spec makes is on its own (`tests/browser/acceptance/evidenceChecks.ts`); each spec's end-of-story
  check (`tests/browser/acceptance/rowLedger.ts`) fails a planned row that applies and never ran; the "does not apply"
  lists say to which stories and why. Test files only: no site file changes for it.

## Merged from #873 and #874

This branch merges `fix/round18-b-fit` (#873) and `fix/round18-d-exhibits` (#874), so the live specs' row plans hold their
rows too (the B1/B3 page 2 rows, the D4/D5/D6 evidence rows). Their site files are listed in their own places lists
(`docs/status/places/fix-round18-b-fit.md`, `docs/status/places/fix-round18-d-exhibits.md`); they leave this PR's diff once
those two merge, which is the merge order (#873, #874, then this one):

- app/api/workspace/exhibit-book/route.ts
- app/api/workspace/organisation/route.ts
- app/cases/_components/CaseWorkspace.tsx
- src/lib/case-system/drafts/recordDrafts.ts
- src/lib/case-system/evidence/evidenceRecord.ts
- src/lib/case-system/results/storyFit.ts
- src/lib/case-system/results/storyFitModel.ts
- src/lib/case-workspace/exhibitBook.ts
- src/lib/case-workspace/exhibitNumbering.ts
- src/lib/content-library/nextStepPractical.ts

## Not fixed here

- The rest of group E (E1-E5, E7-E9, E11) is in later PRs.
