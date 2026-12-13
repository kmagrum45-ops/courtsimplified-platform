# Places: feat/story-defence-conference-dates

Round of 10 Dec 2026, Part 2.1: "the defence filed date and the settlement conference date and time (T2 is asked again)". Owner's design for Part 2: story facts come from the AI reading via storyReadOf, checked by code; no new storyReader.ts patterns; code checks the reading and never replaces it. Check 21: an unconfirmed story value fills no form box and counts no deadline.

**The facts:** the day a defence was filed (`defenceFiledDate`, the answer `sc-date-defence-filed`) and the day and time of the settlement conference (`conferenceDate`, a slot; its question `sc-date-settlement-conference`).

**What T2 showed (desktop run 49112763141 and every run before it):** the story says "I filed my defence on December 2." and "Now I got a notice of settlement conference for February 9 2027 at 1:30." The reading kept only `defenceFiled: Yes` (it had no fact for either day). Page 1 then asked "If a defence has been filed, what date was it filed?" and "If a settlement conference has been scheduled, what date is it?" (the harness answers "I'm not sure"). Page 2 ("Your case, together") showed neither day. The case page showed "Settlement conference: Not known yet. Add it" under "Where the case is: Settlement conference scheduled", which the harness's rule (n) reads as one fact shown two ways (4 TT2 lines).

## Every place

- src/lib/case-system/caseFile/readingStated.ts `READ_FACTS`: the reading's list gains `defenceFiledDate` and `conferenceDate` (type "date", a full day). Both go into the model's prompt through `readFactsCatalogue()`.
- src/lib/case-system/caseFile/readingStated.ts `checkedStated`: a defence day is kept only as a full day whose quote names a defence; a conference day only as a full day written in its quote (with its year) whose quote names a settlement conference. A conference is a day the court set, so the date type's "within a month of a story day" never keeps one. New rejection reason "the quote names another moment". `DEFENCE_WORD` and `SETTLEMENT_CONFERENCE_WORD` check the reading's quote; they read nothing from the story on their own.
- src/lib/case-system/caseFile/readingStated.ts `heldValueOf`: a conference day is held with the time its quote writes beside it, through the one time reader (dates.ts `timeBesideDay`): "February 9, 2027 at 1:30". The time is as written; a.m. or p.m. is never guessed.
- src/lib/case-system/flow/storyStated.ts: `conferenceDate` joins `STATED_FACTS` and the slot loop in `withStoryStated` (held with `confirmed: false`, source "story"). `defenceFiledDate` joins `STATED_EXTRAS`, and `extraAnswerId` gives it `sc-date-defence-filed`. Both join `READING_ONLY_FACTS`, so the rules reader never fills them. `DAY_EXTRAS` keeps a day out of `sentenceHeldElsewhere` (a day is not a sentence).
- src/lib/case-system/caseFile/caseFile.ts:109: the `storyStated` type gains `defenceFiledDate`.
- src/lib/case-system/flow/storyAnswers.ts `storyAnswerKey`: page 1 holds an extra under its own answer id, and the conference under `sc-date-settlement-conference` (`DATE_QUESTION_OF`, Small Claims only, the only court page 1 serves: HomeLocationGate.tsx:222 `twoPages = path === "small-claims"`). Held there, `remainingEssentialQuestions` does not ask either question. The marks (`storyHeldOf`) make both "from your story, not yet confirmed". The defence day is marked `workedOut` because its quote writes no year.
- src/lib/case-system/flow/reviewLines.ts `REVIEWED_FACTS`: page 2 lists `conferenceDate` when held, as it lists `servedDate` (page 1 asks both from the step, not the Questions list). The defence day is listed through `STATED_EXTRAS` with no change there.
- src/lib/case-system/copy/flowCopy.ts `UNDERSTOOD_EXTRA_LABELS.defenceFiledDate`: "Day the defence was filed", the label on page 2 and the case page.
- Reached with no change (each reads the case file):
  - the case page's facts list: the conference slot ("Settlement conference", caseFile.ts `conferenceKind`) and the defence day (storyLines.ts `heldExtraLines`);
  - the step page's dates and times (caseFile.ts `withCaseFileDates`, `caseFileTimes`): read through `confirmedOnly`, so nothing is counted before the person confirms;
  - "If <date> is right, your deadline is …" (stepDeadlines.ts:149): only for a day the story writes outright, so the conference is used and the defence day (worked out) is not;
  - every form box (forms/formContext.ts, `confirmedOnly`).
- Left alone: casePosition.ts `storyDatesOf`/`STORY_CUES`, the older story-date reader for the step panel's quotes. Which reader wins there is the site owner's pending decision (11 Dec 2026, comment at casePosition.ts:746), so nothing here changes it.
- Civil and Family: not reached. `withStoryStated` and page 1's questions are Small Claims only.

## Owner

The checked reading (readingStated.ts `checkedStated`) reads both days. storyStated.ts `storyReadOf` is the one owner of what the story states. Page 1's held answers (`builder.initialAnswers`, marked in `builder.storyHeld`) and `confirmedOnly` decide that nothing is counted until the person confirms on page 2.

Simulated on T2 through the real functions (scratch script, 13 Dec 2026):
- page 1 holds `sc-date-settlement-conference: "February 9, 2027 at 1:30"` and `sc-date-defence-filed: "2026-12-02"`;
- page 2 lists "February 9, 2027 at 1:30" and "December 2, 2026", both pending;
- `withCaseFileDates` holds neither before the Yes;
- after the Yes it holds both days, and the time "1:30" is on `sc-date-settlement-conference`.

## How searched

- `grep -rn "STATED_EXTRAS|extraAnswerId|UNDERSTOOD_EXTRA_LABELS"` over app/, src/, scripts/, tests/: every reader of the extras (CaseTogether.tsx, flowAnswers.ts, missingFacts.ts, storyLines.ts, reviewLines.ts and the suites). Each reads the list generically, so the new extra reaches page 1, page 2 and the case page without its own code.
- `grep -rn "sc-date-defence-filed|sc-date-settlement-conference|conferenceDate|defenceFiledDate"` over src/: factPlaces.ts, factsOfQuestion.ts, casePosition.ts, deadlineEvents.ts, caseFile.ts (`CONFERENCE_QUESTIONS`, `TIMED`), factRegistry.ts (both apply once papers exist), factTypes.ts (both "date").
- `grep -rn "storyPendingAnswers|storyPending"`: every reader of the "not yet confirmed" mark (confirmedOnly, withOutrightStoryDays, stepDeadlines, formContext, storyLines, reviewLines, storyNotes).
- The T2 artifacts of desktop run 49112763141 (screens-T2.json, run-T2.json `seen.reading.stated`) for what each page showed and what the reading kept.

## Review of 13 Dec 2026 (separate agent)

- **Fixed:** a defence day whose quote is about being served or about a deadline ("I was served on November 13 and my defence is due December 3") was kept. It is now refused, with the reason "the quote names another moment". Checked in section 24 and proven by sabotage.
- **Left as is, with the reason:**
  - Page 2 now lists any held conference day, including one typed on the step page. Page 2 is Small Claims only (CaseTogether, the two-page flow), and the fact is held, so listing it is right.
  - A conference quote that names two events ("the settlement conference was moved; the trial is March 3, 2027") could keep the trial's day. Such a value is held only as the story's, not yet confirmed, with its quote shown, and it counts nothing until the person says Yes.

## Live runs at f64688b0 (staging), read by eye

- **Desktop 49124427707:** 27/2 (T1, T2). Asked twice 0, agreement cells 3. Six TT2 lines are gone: the case page's and forms tab's "Settlement conference: Not answered yet" (4 lines), and the together page's defence and conference keys (2). No new line. T2 still fails on the three "a stage already past" lines in the baseline.
- **Phone 49124438912:** 28/1. T2 now passes. The one line left is T1's address key: the harness never presses Yes.
- **T2, desktop, on screen:**
  - Page 1 no longer asks either date. "Still needed" went from four items to two. It shows "If February 9, 2027 is right, your deadline is January 26, 2027 (44 days). Confirm it on Your case, together."
  - Page 2: "CONFERENCE DATE February 9, 2027 at 1:30 (from your story, not yet confirmed: …)" and "DAY THE DEFENCE WAS FILED December 2, 2026 (worked out from your story, not yet confirmed)".
  - The case page, the forms page and After Back: "Settlement conference: February 9, 2027 at 1:30 (from your story, not yet confirmed: …)", "Day the defence was filed: December 2, 2026 (worked out …)", and the step's "Settlement conference has been scheduled: February 9, 2027 at 1:30 (from your story, not yet confirmed)".
- **Found, not fixed here:** the conference slot's label is "Conference date" on page 2 (copy/factLabels.ts `conferenceDate`) and "Settlement conference" on the case page (caseFile.ts `conferenceKind`). These are two label owners for one fact, and making them one is a separate change.
