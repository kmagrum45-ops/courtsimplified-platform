# Places: a story date written in numbers, with only one possible reading (story 15)

## The fact

A day the person's story writes in numbers, where only one part can be the month ("03/15/2026": 15 cannot be a month),
is a day the story states. Site owner, 11 Dec 2026: "A date with only one possible reading (month 03, day 15) is read by
the rules backup when the AI reading misses it, so it is never asked again. A date with two possible readings
(03/04/2026) is shown 'from your story, not yet confirmed' with both readings offered. Add story 15's case to the live
check."

Story 15 (docs/acceptance/small-claims-journeys.md, "I sent Test Brightline Media Ltd. an invoice for $3,450 on
03/15/2026 ..."): in desktop run 48708431269 the AI reading missed the date once, and the step card asked "On what day did
the thing your claim is about happen: Not known yet. Add it" on page 2, the case page, after Back and after a reload
(live-report/agreement.md rows 251-255; ASKED TWICE 15:1). In the other runs the reading held it ("March 15, 2026").

Cause: the shared date reader (`src/lib/case-system/dates.ts findDates`) already tells a one-reading numeric date from a
two-reading one (`ambiguous` is set only on the second). But every story reader filters through `countable`
(dates.ts:596), which drops EVERY all-numbers date, one reading or two. So when the AI reading misses it, the rules backup
has nothing, and the date is asked.

Courts: the readers below are shared by Small Claims, Civil and Family (the rules reader `statedInStory` takes the court;
`storyDatesOf` serves every court's step card). Both sides.

## Every place

Stored (unchanged in shape): the `whenHappened` slot (`caseFile.ts`, source "story", confirmed false) and the AI reading's
`readStated` (`flow/storyStated.ts withStoryStated`); the case picture's `dates` (`intake/caseReader.ts`, master_result
casePicture). A one-reading numeric day is held as its ISO day, like any other story day; it counts no deadline until the
person confirms it (check 21, `caseFile.ts confirmedOnly`).

Worked out (the readers that drop a numeric story date today), 9 places:

1. `src/lib/case-system/dates.ts:596` `countable`: the rule that drops every all-numbers date. Kept for typed answers.
   The ONE OWNER of the new rule sits beside it: `oneReadingDay` (a day, not two readings) and `firstStoryDay` (the first
   such day a story text writes).
2. `src/lib/case-system/dates.ts:719` `dateMentionsIn` (and `dateSpans` built on it, :706): the story's dates in order.
   Callers, all story text: `caseFile/storyFacts.ts:335`, `guided-assistant/answeredInStory.ts:34`,
   `intake/caseReader.ts:160` (the case picture's grounding: the model's date must be one the person wrote),
   `intelligence/narrativePrefill.ts:93`, `app/builder/_components/storyAnswers.ts:653`, and `casePosition.ts:702, 712,
   799, 801, 832` (dateSpans).
3. `src/lib/case-system/caseFile/storyReader.ts:53-57` `whenItHappened`: the rules reader's "when it happened" (countable
   and `.numeric`). Read by `readStoryFacts` -> `intakeReview.ts statedInStory` -> `flow/storyStated.ts storyReadOf`
   (page 1, page 2, the case page) and `intakeReview.ts:878` (page 1's "Roughly when" answer).
4. `src/lib/case-system/casePosition.ts:785` `storyHintsForDates` (the step card's story day per date question,
   `storyDatesOf`): `firstWordedDate(dateText)` then `parseUserDate`, both refusing numbers.
5. `casePosition.ts:802` the same, for "This happened <date>".
6. `casePosition.ts:833` the same, for the family served line.
7. `casePosition.ts:855-859` `dateInSentence` (a story sentence's date for a form box and the event candidates,
   `app/builder/_components/EventCandidateSurface.tsx:75`).
8. `src/lib/case-system/caseFile/readingStated.ts:242` `isoDaysIn`: the AI reading's date check. It already accepts a
   numeric date, both readings of a two-reading one included (see "Found, not fixed here").
9. `src/lib/case-system/intake/caseReader.ts:156-160`: its comment says an all-numbers date is never settled by the model; it now accepts a
   one-reading one through `dateMentionsIn`.

Not story readers, left as they are (typed answers keep asking for the month in words, `readAnswerDate` MONTH_IN_WORDS):
`firstWordedDate` in `caseFile/factStatus.ts:138` (readFullDay of an answer), `caseFile/factTypes.ts:208`,
`app/builder/_components/proposalCard.ts:90`, `casePosition.ts:495` (answers), `casePosition.ts:875 fullDayIn` (an
answer's or a slot's words), `deadlines/deadlineEvents.ts parseUserDate`.

Shown (each reads the readers above; none builds a date of its own):
- page 1's top line and questions (`IntakeRecovery.tsx`, `missingFacts.ts` through storyReadOf);
- page 2 "Your case, together": the step card's dates box (`StageAnswerPanel.tsx`, storyDates/storyHints), the case file
  lines ("When it happened", `CaseFilePanel.tsx:51, 65`);
- the case page's next-step card (same panel), the case file page, the Timeline (`CaseWorkspace.tsx`);
- the AI prompt: none (no date list is given to the model from these readers).

Words the person sees, searched: "Not known yet" (`NOT_KNOWN_YET`), "On what day did the thing your claim is about
happen", "from your story, not yet confirmed".

## Owner

`dates.ts` owns what a written date means: `oneReadingDay` / `firstStoryDay` beside `countable`. Every story reader above
calls them; none keeps its own numeric rule (the `.numeric` filter in `storyReader.ts` stays only for a day and month
with no year, "10/06", whose year would be a guess).

## How searched

- `grep -rn "countable(\|dateMentionsIn(\|dateSpans(\|firstWordedDate(\|dateInSentence(\|\.numeric"` over src and app
  (counts above: countable 1 outside dates.ts, dateMentionsIn 5, dateSpans 5, firstWordedDate 9, dateInSentence 2,
  .numeric 2).
- `grep -rn "ambiguous"` over src and app: the document timeline (`app/api/workspace/organisation/route.ts:146`) keeps its
  own two-reading handling for uploaded documents; the rest are unrelated words.
- The live record of run 48708431269 (agreement.md, asked-twice.md) for the screen words; story 15's text in
  docs/acceptance/small-claims-journeys.md:282.

## Found, not fixed here (next PR, the two-readings half of the owner's rule)

- A two-reading date ("03/04/2026") in a story: the rules readers skip it (now as before), and `whenItHappened` then takes
  the NEXT date in the story as when it happened. The AI reading's check (`readingStated.ts isoDaysIn`) accepts either
  reading, so the model can settle it to one. The owner's rule is to show it "from your story, not yet confirmed" with
  both readings offered; that needs a two-choice offer on the step card and page 2, and is the next PR. Part 2 (dates
  held by their moment) rewrites `whenItHappened`'s "first date" rule.

## The separate review (11 Dec 2026): what it found, and what was done

A separate agent checked 22 story readers. Fixed here:

10. `app/builder/_components/storyAnswers.ts:823` `courtDateFromStory` read month words only: "We have a trial on
    01/14/2027" was asked. It now reads a day in numbers through `firstStoryDay` (one reading only) and says it with the
    month in words ("Trial on January 14, 2027"); "03/04/2027" is not read.
11. `src/lib/case-system/caseFile/storyFacts.ts:229` `complaintIn` (its date and its outcome's date) and `:292`
    `lastPaymentIn`: a day in numbers is kept only when `firstStoryDay` reads it; a year alone ("in 2019") as before.
12. `src/lib/case-system/caseFile/storyReader.ts:53` `whenItHappened`: a two-reading first date ("paid the deposit on
    03/04/2026 ... walked off on 03/20/2026") was skipped and the later day taken as when it happened. Now it stops
    there and nothing is held: the date is asked.
13. The live check: page 1 holds the story's date without showing it, so "March 15, 2026" is checked on page 2's step
    card (with page 2's AI case picture, `/api/case/read`, forced to fail too), and page 1 must show questions.

Found, not fixed here:

- A story day counted before the person confirms it, on the step card (`StageAnswerPanel.tsx`, the auto-keep for a date
  question with no case-file slot) and the municipal notice (`content-library/municipalNoticeFirst.ts:107`): both are
  removed by #733 (check 21), which merges first; this branch is rebased on it and they are checked again then.
- `firstStoryDay` also reads dotted numbers and two-digit years ("1.15.25" as 2025-01-15), as the shared reader always
  has; such a day is offered, not counted, until confirmed.
- The AI reading's check (`readingStated.ts:242 isoDaysIn`) accepts either reading of a two-reading date: the next PR.
