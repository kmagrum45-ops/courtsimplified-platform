# Places: a document's more precise value for a fact the case holds, offered where the fact is shown (D3)

## The fact

The settlement conference's day and time (`conferenceDate`, Small Claims page 1 question `sc-date-settlement-conference`).
Site owner, round of 18 Dec 2026, D3: "When a document gives a more precise value for a fact the case already holds (C7
"1:30 p.m." vs the story's "1:30"), offer it where that fact is shown (Your case, together and the case page) with Yes /
No, saved once. Then the conference shows "1:30 p.m." everywhere."

T2's story says "February 9 2027 at 1:30" (the time reader keeps "1:30" as written, never guessing a.m. or p.m.:
dates.ts clockOf); her Notice of Settlement Conference (C7) says "on Tuesday, February 9, 2027, at 1:30 p.m.". Page 1
already offers the notice's value under its question (G1b, CourtPaperSuggestions.tsx); page 2 and the case page did not.

Courts: Small Claims (the conference question and the notice reader are Small Claims'; both sides). The only fact a court
paper's reader gives a more precise value for today is this one (conferenceNotice.ts); the claim number has no precision.

## Every place

Stored: the case file's `conferenceDate` slot. Yes writes it as an answer through the one write path: in the intake
(page 2) caseWrite.ts `writeChange`, on a case page POST /api/cases/facts (as offerChoiceSave.ts and
OtherPartySuggestion.tsx do). No and Not sure: the one offer handler (offerChoiceSave.ts), under the SAME key page 1 uses
(`sc-date-settlement-conference:<value>`), so one No anywhere is never asked again.

Worked out (1 owner):
- `src/lib/case-system/caseFile/conferenceNotice.ts:67` new `morePreciseOffer(held, found)`: the notice's day and time for
  the day the case holds, when it adds the time (none held, or "1:30" held and "1:30 p.m." read). Reuses `answerHolds` and
  dates.ts `timeBesideDay`.

Shown (1 new component, 2 places):
- `app/_components/DocumentGivesMore.tsx:27` (new; Yes at :51 writeChange and :59 POST /api/cases/facts, the offer key at :72): reads the notices as page 1 does (GET
  /api/workspace/organisation?view=conference-date), offers with UseSuggestion.
- `app/builder/_flow/CaseTogether.tsx:239` page 2's conference line, under its Change.
- `app/cases/_components/CaseFilePanel.tsx:189` the case page's conference line, under its Change (not on a printed page).

Unchanged: page 1's offer (CourtPaperSuggestions.tsx); every screen that shows the conference reads the case file, so a
Yes shows "1:30 p.m." everywhere.

## Owner

`conferenceNotice.ts` owns what a notice gives and when it is more precise; `DocumentGivesMore.tsx` is the one control
that offers it on page 2 and the case page.

## How searched

- `git grep "conferenceDayIn\|answerHolds\|SETTLEMENT_CONFERENCE_QUESTION"` over app and src: the route (view
  conference-date), CourtPaperSuggestions.tsx, CaseQuestions.tsx.
- `git grep "conferenceDate"` over app: CaseQuestions.tsx:360, CaseFilePanel.tsx:40/160, ChangeAnswer.tsx:46; page 2's
  slot lines come from CaseTogether.tsx (ChangeAnswer per slot line).
- `git grep "api/cases/facts"` over app: the client writers (offerChoiceSave.ts, OtherPartySuggestion.tsx,
  positionSave.ts, IntakeRecovery.tsx, CaseWorkspace.tsx document links).
