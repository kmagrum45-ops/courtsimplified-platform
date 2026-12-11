# fix/round10-story-dates-one-reader: one function for the story's dates on the step page (narrowed: no date changes)

## The fact

The dates the person's story gives for the step page's date questions: shown beside a date question as "from your story",
and used by the next-step card (`withStoryDates`) and the municipal notice. The site owner's order of 10 Dec 2026: "the
second story-date reader … go through the date owner (storyReadOf); delete the separate reads; test:one-decider's list
shrinks." Plus: test:case-events "the analysis save site writes intakeFacts" fails on main: find out why, fix it.

Courts: Small Claims, Civil and Family. Both sides.

### What the first version did, and why it was narrowed (owner, 11 Dec 2026)

The first version let the case's own reading (`storyReadOf`) set the step page's date for "when it happened" and the
defendant's-claim service day. Its review, and a probe run here, proved that wrong: `storyReadOf`'s rules reader takes
the story's first date as when it happened, so "We married on June 1 2010…" became "the date of the act or omission"
(the day the limitation counts from), and a pothole story's complaint to the city (Dec 1 2024) replaced the injury
(Jan 13 2025). The old reader gave neither. The review also found that Small Claims page 2's step panel
(`app/builder/page.tsx:2005`) gets no story hints at all: its dates come from the AI case picture
(`StageAnswerPanel.tsx:1549` `datesFromPicture`), a third reader. The T1 "September 20" measured before was marked
year-assumed, which never fills a date, so the T1 claim in the first PR text was wrong.

The owner chose (11 Dec 2026): narrow this PR to change no date. Every page and the notice read the story's dates through
one function, and the old reader is called only from it. Which reader's value wins (the per-question reader, storyReadOf,
the Small Claims picture) comes back to the owner as a separate decision with measured examples. Separately (own PR,
after this one): check 21 wins on the card: an unconfirmed story date counts no deadline there.

## Owner

`src/lib/case-system/casePosition.ts` `storyDatesOf(story, now, timeline)`: the one function a page calls for the story's
dates by question. It reads the story with the Timeline (the family chat's `SERVED_LINE`). The per-question reader
(`storyHintsForDates`) and the join (`storyWithTimeline`) are no longer exported: nothing outside casePosition.ts can
call them.

## Every place

Readers (each changed to call `storyDatesOf` with the same words it read before, so no date changes):
- `app/builder/page.tsx:2303` — Civil and Family page 2's step panel (`storyHints`):
  `storyHintsForDates(storyWithTimeline(userStory(caseData), caseData?.timeline))`.
- `app/cases/[id]/page.tsx:308` — the case page's next-step card: `storyHintsForDates(storyWithTimeline(record.story,
  intake?.timeline))`.
- `src/lib/content-library/municipalNoticeFirst.ts:105` — the municipal notice's injury date:
  `storyHintsForDates(words, now)["sc-date-injury"]`.
- `app/builder/_components/guidedFields.ts:16,68` — imported `storyHintsForDates` without using it, and named it in a
  comment. The import is removed; the comment names `storyDatesOf`.
- `app/builder/_components/StageAnswerPanel.tsx:1705-1720` `storyDates` / `withStoryDates` — uses the `storyHints` prop
  only. Not changed here (check 21 on the card is the next PR).

Other story-date readers, not changed here (the owner's pending decision on which value wins):
- `app/builder/_components/StageAnswerPanel.tsx:1549` `datesFromPicture(picture)` (`caseReader.ts:292`): Small Claims page
  2's dates, from the AI case picture.
- `src/lib/case-system/flow/storyStated.ts` `storyReadOf` (`whenHappened`, through `statedInStory` and the checked reading):
  what the Overview, Case file and "If <day> is right" read.

Suites that read these names (updated to call `storyDatesOf`, same behaviour): `verifyUserStory`, `verifyServiceDates`,
`verifyDateEntryPoints`, `verifyGuidedFormChat`, `verifyStoryAnswers`, `verifyCasePosition`, `verifyOneDeadlineSource`
(text), `caseFileGuardPatterns.ts` (the dates pattern also finds `storyDatesOf`), `oneDeciderAllowed.json`
(`storyHintsForDates` and `storyWithTimeline` entries go; `storyDatesOf` is listed in the same file as the same second
copy, still to move once the owner decides which value wins).

Also in this PR (owner, 10 Dec 2026): `scripts/verification/verifyCaseEvents.ts` "the analysis save site writes
intakeFacts" failed on main. Cause: the save site still writes `intakeFacts` (`app/builder/page.tsx:1072`, inside
`master_result: {` at line 1055); comments added above it pushed it past the check's 800-character window. Rewritten to
find the `master_result` object itself and assert `intakeFacts` is one of its own keys. Readers of `intakeFacts`
(unchanged): `app/api/cases/events/route.ts:336,363-364`, `respondingSide.ts:45`, `drafts/page.tsx:229`, `caseFile.ts:376`,
`intakeReview.ts:517`, `storyDataRegistry.ts:49`.

## How searched

- `grep -rn "storyHintsForDates\|storyWithTimeline\|withStoryDates\|storyHints\b" app src` (every caller and prop).
- `grep -rn "storyHintsForDates\|storyWithTimeline" scripts/verification tests` (suites reading them).
- `grep -rn "<MunicipalNoticeFirst\|municipalNoticeFirst(" app src` (the notice's callers).
- `grep -n "<StageAnswerPanel\|storyHints\|datesFromPicture" app/builder/page.tsx app/builder/_components/StageAnswerPanel.tsx`
  (which panel gets which dates: the Small Claims panel at page.tsx:2005 gets none; the picture reader).
- The review's probe, rerun here: `storyReadOf`-overridden dates against `storyHintsForDates` on a marriage story and a
  pothole story (both wrong under the first version; neither changes now).
