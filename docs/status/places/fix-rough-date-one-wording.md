# Places list: fix/rough-date-one-wording (a date known only to the month reads "March 2026 (day not given yet)" on every page; the exact day is asked once, on page 2)

## The fact

A date fact the case holds as a rough time from the person's own words ("March 2026"): `whenHappened`, and any step-page date
fact (servedDate, claimAgainstYouServedDate, conferenceDate, courtDate) held `unsure` with a month. Site owner's decision,
8 Dec 2026 (1): one wording on every page, "March 2026 (day not given yet)"; the exact day is asked once, on page 2 (the step
page, where it feeds the deadline); no other page asks for it; once given or declined, not asked again.

Full live run on main 0e09a72d (#700, run 48041306459): 8 of the 11 date cells are this. Stories 1, 2, 4, 8b, 8b
stop-and-review, 18, 20, 22. Page 2 and the case page tag "March 2026" (`stage-answer-date-rough`), while the case-file
line and the Forms page tag "March 2026 (day not given yet)". The other 3 date cells (stories 5, 17, 24, Page 2: the served day
not shown) are a different fact. They are listed under "Not changed" below.

## Every place

Stored: the case file's date slot, `state: "unsure"` with the month as value (src/lib/case-system/caseFile/caseFile.ts). The
decline, new: the offer-choice record (`caseFile.offerChoices`, src/lib/case-system/caseFile/offerChoice.ts), key
`exact-day:<question id>`, choice "unsure", fact null (the slot keeps its month). It is written through the one handler,
app/_components/offerChoiceSave.ts useOfferChoices (intake: caseWrite.ts writeOfferChoice; case page: POST /api/cases/facts).

Worked out: caseFile.ts:1473 `slotText` gives "Month YYYY (day not given yet)" (the one owner of the words, 1 place).

Shown (grep `day not given yet`, `slotText(`, `HELD_ROUGH_DATE`, `stage-answer-date-rough`, `Add it with your next step`;
6 places show the rough date):
- app/builder/_components/StageAnswerPanel.tsx:2053-2061, the "Work out your dates" box. It is the same component on page 2
  (app/builder/page.tsx:2000, :2263) and on the case page (app/cases/[id]/page.tsx:281). It stripped "(day not given yet)" and
  tagged "March 2026" (the 8 cells). It asked "We have the month: March 2026. Can you give the exact date?" on BOTH pages.
  CHANGED: it shows the fact label (ChangeAnswer.tsx FACT_LABEL) and slotText's words whole. It asks "Can you give the exact
  date?" with "Add the date" and "I don't know the day" only where the page passes `asksExactDay` (the builder's two call
  sites, page 2) and only until the person gives or declines it. The case page, and page 2 after a decline, show the line
  with "Add the date" only, which is not a question (the same fold as "Not answered yet ... Add it", site owner, 31 Oct).
- app/cases/_components/CaseFilePanel.tsx:161 (case page and Forms page "What we have so far"): shownValue -> slotText; unchanged.
- app/builder/_flow/CaseTogether.tsx (page 2's review lines, flow-review-line): slotText; unchanged.
- src/lib/case-system/flow/reviewLines.ts:51: slotText; unchanged.
- app/forms/FormsWorkspace.tsx (the case-file panel above): unchanged.
- src/lib/case-system/copy/askCopy.ts:53 HELD_ROUGH_DATE: CHANGED to "{label}: {held}. Can you give the exact date?" ({held} is now
  slotText's words whole), plus DONT_KNOW_EXACT_DAY "I don't know the day" (new) and HELD_ROUGH_DATE_LINE "{label}: {held}." for
  the line with no question.

## How searched

grep over app/, src/, tests/ for `day not given yet`, `HELD_ROUGH_DATE`, `ADD_EXACT_DATE`, `stage-answer-date-rough`,
`stage-answer-date-held`, `Add it with your next step`, `laterDates=`, `unsureDateQuestions`, `offerChoices`; and the run's
screens-1.json `facts` for every element tagged with a 2026 date on each screen. Only `stage-answer-date-rough` held the bare month.

## Owner

The words: caseFile.ts `slotText`. The question and its controls: askCopy.ts. Where it is asked: the builder's StageAnswerPanel
(`asksExactDay`). The decline: offerChoice.ts (`exact-day:` key).

## Not changed, noted

- Stories 5, 17 and 24, Page 2 (3 cells): "served not shown". The person sued gave the served day. Page 2's dates show
  "happened: Not known yet; issued: Not known yet" and the deadline counted from the served day, but never the served day
  itself. That is the served date, a different fact. It is the next PR.
- tests/browser/deadlines-one-place.spec.ts:106 opens the case page's date box by "Add it" or "Add the date". "Add the date"
  stays on the case page, so it is unchanged.

Guard: verifyNeverAskTwice / a new check in the existing guard (see the PR). The bare month is never tagged. The question is
asked only where `asksExactDay` is passed (the builder). A decline is kept under `exact-day:`.
