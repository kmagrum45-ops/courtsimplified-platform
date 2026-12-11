# Check 21: an unconfirmed story day counts no deadline (next-step card and municipal notice)

Owner, 11 Dec 2026 ("Check 21 wins"): a story date the person has not confirmed counts no deadline on the next-step
card. It shows as "If <day> is right…" with a confirm, like every other page since #727. The 10-day municipal notice
keeps its urgent warning but says "If <day> is right" too.

## The fact

A day read from the story (the rules reader's hints, storyDatesOf; the Small Claims case picture, datesFromPicture) that
the person has not confirmed. It may be shown and offered; it never counts a deadline until "Yes, this is right".

## Owner

`src/lib/case-system/caseFile/stepDeadlines.ts` `ifRightDeadline`: the one count of the deadline such a day WOULD give
("If <day> is right, your deadline is …"). It already does this for days held in the case file waiting for "Yes"
(storyPending). It now also takes the card's story days that are not in the case file (`storyDays`), so the card's
conditional and every other page's come from one function. The count itself stays countedStepDeadlines.

## Every place

Where an unconfirmed story day was counted or kept (worked out):

1. `app/builder/_components/StageAnswerPanel.tsx:1716` `withStoryDates`: merged the story days into the dates sent to
   /api/case/stage-answer, so the card counted from them. Removed: only the person's dates are sent.
2. `app/builder/_components/StageAnswerPanel.tsx:1723-1726` `keptFromStory`, `storyDateIds`: named which sent dates came
   from the story (the route's "Based on the date in your story"). Removed with 1.
3. `app/builder/_components/StageAnswerPanel.tsx:1889-1942` the auto-keep effect (Step 2B, 12 Oct): saved a story day to
   the case's step dates as soon as it was shown (marked datesFromStory) and counted it. Removed: the day stays offered
   until "Yes".
4. `app/builder/_components/StageAnswerPanel.tsx:1803` the load's body (`datesFromStory`). Removed with 1.
5. `src/lib/content-library/municipalNoticeFirst.ts:107-121` counted the 10-day notice from the story's injury day.
   Kept (the warning stays urgent, owner), but marked as from the story, so the line says "If <day> is right".

Where it is shown:

6. `app/builder/_components/StageAnswerPanel.tsx:688-693` the card's "Counted from what you told us: <date>". Now
   "If <day> is right, …" from ifRightDeadline (the same words as every page, flowCopy.ts IF_STORY_DATE_RIGHT), or,
   when the day gives no deadline on this step, nothing.
7. `app/builder/_components/StageAnswerPanel.tsx:2175-2252` the dates box's story day with the shared confirm (UseSuggestion: Yes /
   No, that's not right / I'm not sure). Kept; it now also says "If <day> is right, …", and the day counts only after Yes.
8. `app/builder/_components/MunicipalNoticeFirst.tsx:117-128` the notice's "Counted from the injury date in what you
   told us". Now "If <day> is the day of the injury (you wrote: …), …".
8a. `src/lib/case-system/copy/flowCopy.ts` `IF_STORY_INJURY_DAY_RIGHT`: the notice's new words, by id in the one copy
   file, beside `IF_STORY_DATE_RIGHT` (the card's, unchanged).
9. Callers of the notice: `app/builder/_components/CivilIntake.tsx:1339`, `app/_components/IntakeReviewPanel.tsx:497`
   (same component; no change of their own).
10. Callers of the panel: `app/builder/page.tsx:2005` (Small Claims page 2, picture days), `app/builder/page.tsx:2271`
    (Civil and Family, storyHints), `app/cases/[id]/page.tsx:285` (the case page, storyHints). Same component; no
    change of their own.

Found, not changed here:

11. Days kept by the auto-keep before this change are saved in the case position with `datesFromStory` and still count
    on every page that counts the step's dates (stepDeadlines.ts caseDateAnswers 109, fileStageLine 129,
    caseIfRightDeadline 181, the builder's savedPosition 1486 / initialDateAnswers 2024 and 2288, the case page 296,
    caseRecord.ts 134). Reading them as unconfirmed means changing the position merge (casePosition.ts
    applyPositionPatch 307-318, which keeps the mark when the same day is sent again, and removes a date sent empty), so
    it is its own change. No new ones are made after this change; no real cases exist (A2I).
12. `/api/case/stage-answer` `datesFromStory` (route.ts:91) and the "Based on the date in your story" templates
    (deadlineTemplates.ts:254, 259): no page sends story dates to the route after this change, so the wording is no
    longer reached from the card. Left in place (old saved positions, item 11).

## How searched

- `grep -rn "withStoryDates|storyHints|datesFromStory|keptFromStory|storyDateIds"` in app/ and src/.
- `grep -rn "storyDatesOf("` (the one story-date function, #728): builder 2304, case page 308, municipalNoticeFirst 107.
- `grep -rn "\.dateAnswers"` in app/ and src/ for every reader of the saved step dates (item 11).
- The words the person sees: "Counted from what you told us", "Counted from the injury date", "Based on the date in
  your story", "in what you told us:".
- Callers of the notice (`<MunicipalNoticeFirst`, `municipalNoticeFirst(`) and of the panel (`<StageAnswerPanel`).

## Review of the first commit: what it found and what changed

The separate review found four faults in the first commit. All four are fixed in the second:

13. A story service day's conditional was counted from the day itself, while Yes counts from the day service is
    effective (`countDeadline`: by mail, "If November 20 is right, December 10", then December 15 after Yes).
    `ifRightDeadline` now takes `{ day, countsFrom }`; the card passes the effective day by the same way of service Yes
    uses (`serviceMethod[id] ?? storyMethodFor(id)`), and the sentence still names the story's day.
    `test:if-right-deadline` 12b (every Small Claims way of service) fails on the first commit and passes now.
14. No and "I'm not sure" on a story day were held only on the page (`rejected`), so after a reload the day came back
    with no Yes. They are now read back from the saved offer choice (`date:<id>`, `storyDayChoice`): No asks the
    question with the day never offered again; "I'm not sure" folds it as "Not known yet".
15. "No, change it" recorded nothing, so the editing box offered the same day again. It now records No as the offer's
    choice, and the editing box offers no day that was turned down.
16. A folded question's story day still fed the conditional, so the card could say "If <day> is right" with no Yes
    beside it. One rule now decides what each date question shows (`storyDayOffered`, `foldsHere`), read by the dates
    box, "asked for dates" and the conditional's count.

Also added: the browser spec `worked-out-date-not-an-answer.spec.ts` check 4 (Yes counts the day at once and after a
reload; "When it happened" stays the person's own answer).

## Live runs of the second commit: the card's own story days are no longer counted (story 21)

The desktop (run 48800193344, 361 pages) and phone (357 pages) runs both failed story 21 on rule (D), one deadline on every
page: the step card said "If <day> is right, ... November 17, 2026" for a story day the case file does not hold (the
card's own `storyDays`), while the Case file page and the Timeline's Deadlines said no deadline can be worked out. A
fix that gave every saved-case page the card's days was written and reviewed; the review found four ways the card's
sources and a saved case's differ (a way of serving given elsewhere, the case page's recorded events, Small Claims page 2
having no rules-reader hints, the story text read), so the pages could still disagree. It was dropped (never pushed).

17. The card counts the conditional from the case file alone, as every page does: `StageAnswerPanel.tsx` calls
    `ifRightDeadline(stageId, file, dateAnswers, undefined, notices)` with no days of its own; `cardStoryDays`,
    `ifRightOnCard` and the per-row conditional are deleted. `stepDeadlines.ts` is main's again (no `storyDays`).
    A day only the card offers is offered with its Yes / No / I'm not sure and says no deadline until Yes. Part 2 holds
    each story date in the case file by its moment; then every page says its conditional.
18. `test:if-right-deadline` 12 (PROPERTY: the card's call is the case file's alone; a day the file does not hold gives
    none) replaces 12 and 12b; it fails on the second commit's panel. The browser spec's check 3 now expects the day
    offered with its Yes and no deadline, counted or conditional.

Items 13 and 16 above (the card's service-day count and the conditional's one rule) no longer apply to the card's own days:
none are counted. Item 14 (No and "I'm not sure" held after a reload) and 15 ("No, change it" records No) stand.

## Review of the third commit (separate agent, 11 Dec 2026): checks only, no site code

19. The review found no path by which a card-only story day gives a deadline or an "If <day> is right" line. It found
    check-quality issues, fixed here: an unused import and a stale comment in `verifyIfRightDeadline.ts`; check 12's
    exact-text comparison of the card's call (now: its second argument is the file and none of the card's story-day
    sources is passed) and its `length <= 5` (which could not fail; now: the count's declared inputs number five);
    `verifyCharterRetest.ts` now also checks that the Yes calls `countDeadline`; the browser check 3 now asserts the
    property (the card's conditional for the story day is on the Case file page too) instead of today's markup; a
    missing ")" in `SITE_MAP.md` item 11. G3: both new property checks fail on the second commit's panel and count.
20. The dispatched CI run with the browser specs (48815767537) ran `worked-out-date-not-an-answer.spec.ts`: the rewritten
    check 3 passed; check 4 (added by this PR, never run before) failed in civil: "When it happened" showed March 1, 2026
    after Yes. In civil the review never asks when it happened, so the person had no answer of their own and their Yes on
    the story's day is that answer. The check now asserts the property: an answer the person already gave is never
    replaced by the step page's Yes. No site code changed.
