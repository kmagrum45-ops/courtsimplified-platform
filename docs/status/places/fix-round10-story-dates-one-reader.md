# fix/round10-story-dates-one-reader: one reader for the dates a story gives

## The fact

The dates the person's story gives for the step page's date questions ("If <day> is right…", the date shown as "from
your story" beside a date question, and the date the next-step card counts from until the person changes it). The site
owner's decision of 10 Dec 2026: "the second story-date reader. storyHintsForDates on page 2, the case page,
guidedFields.ts, municipalNoticeFirst.ts and the next-step card's withStoryDates go through the date owner (storyReadOf);
delete the separate reads; test:one-decider's list shrinks."

Courts: Small Claims, Civil and Family (the same step page and the same reader run for all three). Both sides.

What was wrong, measured before the change (the 29 acceptance stories, the rules reader in both): the step page's
reader and the case's own reader (storyReadOf, which the Overview, Case file and deadline read) disagree on the date of
the events in 19 stories. T1: the case says August 15, 2026 (the purchase); page 2 offered September 20, 2026 (the day of
the demand letter) for "the date of the act or omission". Story 18: July 2025 against September 3, 2025 (the insurer's
letter). Two readers, two answers for the one moment.

## Owner

`src/lib/case-system/flow/storyStated.ts` `storyReadOf` (the one owner of what the story states: the checked AI
reading first, the rules reader second), read by the new `src/lib/case-system/caseFile/storyDates.ts`
`storyDatesOf(file, timeline, now)`: the step page's story dates by question, in the case file module (the case-file
guard's rule: a fact is read through the case file). Where `storyReadOf` holds a date for a moment, that date is the answer for the moment's questions
(the case file's own map, `caseFile.ts` `DATE_QUESTIONS_OF`: whenHappened → case-date-act-or-omission,
claimAgainstYouServedDate → sc-date-defendants-claim-served); a month with no day fills nothing and is asked (owner,
8 Dec 2026, decision 1). Every other date question (the conference, the defence, service, …) is read by the per-question
part, `casePosition.ts` `storyHintsForDates`, now called only by `storyDatesOf` (test:one-decider: "part", and a check
that no page imports it). The story text is the case file's (`storyOfFile`, the same text `storyReadOf` reads), with
the Timeline (the family chat's service line, `SERVED_LINE`).

## Every place

Readers of story dates for the step page (each changed to read `storyDatesOf`, or listed why not):
- `app/builder/page.tsx:2303` — page 2: `storyHintsForDates(storyWithTimeline(userStory(caseData), caseData?.timeline))`.
  Changed: `storyDatesOf(builderCaseFile, caseData?.timeline)`.
- `app/cases/[id]/page.tsx:308` — the case page's next-step card: `storyHintsForDates(storyWithTimeline(record.story,
  intake?.timeline))`. Changed: `storyDatesOf(<the card's file>, intake?.timeline)`.
- `app/builder/_components/guidedFields.ts:16,68` — imports `storyHintsForDates` (unused) and names it in a comment.
  Changed: the import removed, the comment names `storyDatesOf`.
- `src/lib/content-library/municipalNoticeFirst.ts:105` — the municipal notice's injury date:
  `storyHintsForDates(words, now)["sc-date-injury"]`. Changed: `storyDatesOf({ storyText: words }, null, now)`, over the
  same words the notice reads (its callers, `app/_components/IntakeReviewPanel.tsx:497` and
  `app/builder/_components/MunicipalNoticeFirst.tsx:47` (the Civil form while the person is still typing, before any case
  file exists), are unchanged). The injury's date is not one of the moments `storyReadOf` holds, so its value is unchanged.
- `app/builder/_components/StageAnswerPanel.tsx:1705-1720` — `storyDates` / `withStoryDates`: the card's use of the hints
  it is given (`storyHints` prop). Not a reader: it reads only the prop, which now comes from `storyDatesOf`. Not changed.
- `app/api/workspace/organisation/route.ts` — its own `storyHintsForDates` read was deleted in #727. None left.

- `src/lib/case-system/caseFile/caseFile.ts:1538` — `DATE_QUESTIONS_OF`, the case file's map from a dated fact to the step
  page's date questions (already read by `withCaseFileDates` and `unsureDateQuestions`). Changed: exported, so the one
  reader uses the same map; its contents are unchanged.

Not this fact (listed, not changed): `StageAnswerPanel.tsx` `arrivalOnlyDates` / `serviceMethodShown` (how the papers
were served, not a date); `casePosition.ts` `suggestedDatesFromAnswers` (dates from the person's answers, not the story);
`dateInSentence` (a form's date box beside one quoted sentence).

Suites that read these files: `verifyStoryAnswers.ts:404` (pages import `storyWithTimeline`: rewritten to the property,
pages read story dates through `storyDatesOf` with the Timeline), `caseFileGuardPatterns.ts:82,144` +
`caseFileGuardAllowed.json` (stale entries deleted), `verifyOneDeadlineSource.ts:134`, `oneDeciderAllowed.json`
(`storyHintsForDates` "second" → "part", called only by `storyDatesOf`). Unit suites of the part
(`verifyUserStory`, `verifyServiceDates`, `verifyDateEntryPoints`, `verifyGuidedFormChat`, `verifyStoryAnswers`) keep
testing `storyHintsForDates` directly.

Also in this PR (owner, 10 Dec 2026): `scripts/verification/verifyCaseEvents.ts:739` "the analysis save site writes
intakeFacts" failed on main. Cause: the save site still writes `intakeFacts` (`app/builder/page.tsx:1072`, inside
`master_result: {` at line 1055), but comments added above it pushed it past the check's 800-character window. The check
pinned the code's layout; rewritten to find the `master_result` object itself and assert `intakeFacts` is one of its keys.
Readers of `intakeFacts` (unchanged): `app/api/cases/events/route.ts:336,363-364`, `respondingSide.ts:45`,
`drafts/page.tsx:229`, `caseFile.ts:376`, `intakeReview.ts:517`, `storyDataRegistry.ts:49`.

## How searched

- `grep -rn "storyHintsForDates\|storyWithTimeline\|withStoryDates\|storyHints\b" app src` (every caller and prop).
- `grep -rn "storyHintsForDates\|storyWithTimeline" scripts/verification tests` (suites reading them).
- `grep -rn "<MunicipalNoticeFirst\|municipalNoticeFirst(" app src` (the notice's callers).
- `grep -rn "claimAgainstYouServedDate" src/lib/case-system` (no story reader gives it: the per-question part stays the
  source for sc-date-defendants-claim-served until one does).
- The disagreement count: a throwaway script over `docs/acceptance/small-claims-journeys.md` comparing
  `statedInStory(...).whenHappened` with `storyHintsForDates(...)["case-date-act-or-omission"]` (deleted after).
