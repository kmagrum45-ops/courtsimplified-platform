# Places list: one date format a person reads (fix/one-date-format, C2)

Round of 15 Dec 2026, C2: "One date format everywhere a person reads it ('Tuesday, December 22, 2026'); never
'2026-12-22' (Timeline)." Owner, 16 Dec 2026: "Screens: 'Tuesday, December 22, 2026'. Court documents (Chronology,
Affidavit outline, every form and draft): 'December 22, 2026', no weekday."

Written after the first edits, not before (the hook did not stop edits in this new worktree); every place below was
found by the searches under "How searched" before the change was committed.

## The fact

How a date is written for the person who reads it: on a screen, `formatForPerson` ("Tuesday, December 22, 2026"; a
month "December 2026"; a year "2026"); in a document for a court, `formatForCourt` ("December 22, 2026").

## Every place

### Worked out (the owners)

| Place | file:line | Change |
|---|---|---|
| `formatForPerson` (THE OWNER, screens) | src/lib/case-system/dates.ts (after formatForCourt) | NEW |
| `formatMomentForPerson` (a saved moment: its Ontario day) | src/lib/case-system/dates.ts | NEW |
| `formatForCourt` (court documents) | src/lib/case-system/dates.ts:339 | unchanged |
| `formatLongDate` (the deadline engine's weekday copy) | src/lib/case-system/deadlines/holidays.ts:386 | DELETED; its 27 calls in 13 files call formatForPerson |
| `formatDate` (toLocaleDateString, the case pages' copy) | app/cases/_components/CaseHomeContext.tsx:108 | DELETED; its 7 calls call formatMomentForPerson |
| `formatIso` (the step panel's wrapper of the owner) | app/builder/_components/StageAnswerPanel.tsx:1396 | DELETED; its 8 calls call formatForPerson |
| `documentDateWords` | src/lib/case-workspace/documentDate.ts:14 | takes the format; the court's by default |
| `evidenceRecordOf` | src/lib/case-system/evidence/evidenceRecord.ts:90 | takes the format; the court's by default |

### Shown on a screen: now formatForPerson (31 places)

| Place | file:line |
|---|---|
| Deadline words (every deadline statement, notice, municipal notice, practical card) | src/lib/case-system/deadlines/deadlineEngine.ts, src/lib/case-system/deadlines/courtServiceNotices.ts, src/lib/content-library/computedDeadline.ts, src/lib/content-library/municipalNoticeFirst.ts, src/lib/content-library/nextStepPractical.ts (formatLongDate before; same words) |
| Next-step card | app/builder/_components/StageAnswerPanel.tsx (5) |
| Timeline key dates, entered on | app/cases/[id]/timeline/page.tsx:41, :62 |
| Timeline steps recorded ("2026-12-22" before) | app/cases/_components/CaseTimeline.tsx whenText |
| Timeline items and deadlines from documents | src/lib/case-workspace/timeline.ts:235, :274 |
| Communication log | src/lib/case-workspace/communicationLog.ts:113 |
| Documents table, detail, suggested date, two readings of a date | app/api/workspace/organisation/route.ts:150, :209-210, :340 |
| Claim-number suggestion's document | route.ts:282 (evidenceRecordOf with formatForPerson) |
| Page 2's document picker | app/builder/_flow/ResultsBlocks.tsx:76 |
| Page 2's dates | app/builder/_flow/CaseTogether.tsx:91 |
| Page 2's review lines | src/lib/case-system/flow/reviewLines.ts:57 |
| Page 1's answered boxes and following words | app/_components/AskedField.tsx:51, :108 |
| The review's held words | app/_components/IntakeReviewPanel.tsx:346 |
| A question's held words | src/lib/case-system/intake/asker.ts:31 |
| A stated value offered | src/lib/case-system/intake/statedProposals.ts:46 |
| Page 2's extras ("Amount paid", own claim) | src/lib/case-system/caseFile/flowAnswers.ts:29 |
| The situation line (header) | src/lib/case-system/situation/situation.ts:296 |
| The stage line when time ran out | src/lib/case-system/stage-map/timeRanOut.ts:94-95 |
| "If ... is right" deadline | app/_components/IfRightDeadline.tsx:14 |
| "Your deadlines, soonest first" | app/_components/UpcomingDeadlines.tsx:21 |
| Fees "as of" | app/_components/NextStepPractical.tsx:197 |
| Overview snapshot's when | app/builder/_components/IntelligenceOverviewPanel.tsx:397 |
| Case file tab (printed, deadlines, events, drafts, wants) | app/cases/[id]/case-file/page.tsx:81, :99, :173, :189, :310 |
| What we have so far | app/cases/_components/CaseFilePanel.tsx:68, :210 |
| Documents number table | app/cases/_components/CaseWorkspace.tsx:1465 |
| Drafts list "Updated" | app/cases/[id]/drafts/page.tsx:422 |
| Case header "Last updated" | app/cases/[id]/layout.tsx:314 |
| "You confirmed this on" | app/cases/[id]/page.tsx:258 |
| Dashboard "Updated" | app/dashboard/page.tsx:145 |

### Written for a court: formatForCourt, unchanged (no weekday)

| Place | file:line |
|---|---|
| The drafts (Chronology, Affidavit outline, Your story, Form 7A draft) | src/lib/case-system/drafts/recordDrafts.ts:96, :108, :111, :124, :251; src/lib/case-system/drafts/caseDrafts.ts formatEntryDate (its toLocaleDateString replaced by formatForCourt) |
| The exhibit book | src/lib/case-workspace/exhibitBook.ts:274, and documentDateWords' default |
| Every form box | forms/*.ts (map helpers; no change) |
| Claim draft engine | src/lib/case-system/claimDraftEngine.ts:16 |

### Values, not words a person reads as a date line (unchanged, said here so none is missed)

| Place | file:line | Why |
|---|---|---|
| Typed box values and placeholders | app/_components/SituationQuestions.tsx:69, :135; app/builder/_components/FamilyIntake.tsx:895; src/lib/case-system/intakeReview.ts:193, :754 | the person's own answer, read back by the date reader |
| A box's value read from the story | src/lib/case-system/caseFile/missingFacts.ts:52 | a box value |
| The conference day held with its time | src/lib/case-system/caseFile/readingStated.ts:452 | stored, read back by slotTime (C3) |
| A story answer's value | app/builder/_components/storyAnswers.ts:834 | stored answer words |
| The AI case review's input | src/lib/case-system/caseReview/caseReviewModel.ts:162 | sent to the model, not shown |

## Owner

`dates.ts formatForPerson` for every screen; `dates.ts formatForCourt` for every court document. Three copies deleted (formatLongDate, formatDate, formatIso).

## How searched

- `grep -rn "formatForCourt(\|formatLongDate(\|formatDate(\|toLocaleDateString\|formatDay\|dayWithTime" app src`: 36 +
  27 + 7 + 2 + 2 + 2 calls, each placed in a table above.
- Callers of the shared ones: `documentDateWords` (route, evidenceRecord, exhibitBook, timeline), `documentLine` (route,
  ResultsBlocks, drafts), `buildTimeline` / `buildCommunicationLog` (route only), `caseStageLine` (screens, two AI routes).
- The words on screen: the Timeline's "2026-12-22" came from CaseTimeline.tsx whenText (the stored raw day).

## Check

`test:ui-faults` (g) extended: formatForPerson is the one screen format (weekday for a day, month and year as they are);
no screen file calls formatForCourt, formatLongDate or toLocaleDateString for a date; the court documents keep
formatForCourt. `test:time-ran-out`, `test:reading-stated`, `test:sc-results`, `test:offer-choices` now expect the screen format. The live rules (`tests/browser/acceptance/rules.ts`) read a day with or without its weekday (`test:acceptance-rules`, sabotaged: fails without it). Live: dates-live checks the Timeline's Key dates show "Friday, November 6, 2026", "Wednesday, December 2, 2026" and "Tuesday, February 9, 2027" (from formatForPerson).

## Not covered

- The drafts tab's saved-at time (`app/cases/[id]/drafts/page.tsx`, `toLocaleTimeString`): a time, not a day; C3 is the time item.
- The AI's fact list (`caseRecord.ts caseFactsText`) sends ISO days: read by the model, not shown.

- Dates inside the stage map's own sentences and the library's legal quotes are the source's words, unchanged.
