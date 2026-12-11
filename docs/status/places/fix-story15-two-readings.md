# Places: a story date written in numbers with two possible readings (story 15, second half)

## The fact

A day the person's story writes in numbers where either part can be the month ("03/04/2026": March 4 or April 3) is two
possible days. Site owner, 11 Dec 2026: "A date with two possible readings (03/04/2026) is shown 'from your story, not
yet confirmed' with both readings offered." The first half (one possible reading, "03/15/2026") merged in #738.

Today: the AI reading may hold one of the two days for a moment (its grounding, `readingStated.ts isoDaysIn`, accepts
either reading of the quote). Page 2 then shows ONE day "from your story, not yet confirmed", "Yes, this is right"
confirms that day for the person, and the conditional deadline line ("If March 4, 2026 is right, your deadline is ...")
counts from it. The other reading is never offered. The rules backup never reads a two-reading date (#738), so when the
AI reading misses it the date is asked, as now.

Courts: the held mark and `slotText` are shared by Small Claims, Civil and Family; page 2 ("Your case, together") is the
Small Claims review page. Both sides.

## Every place

Worked out, 1 new owner: `src/lib/case-system/caseFile/readingStated.ts` `otherReadingOf(value, quote)`, beside
`dateWrittenIn` (:244) and `dateWorkedOut` (:250): the other day a two-reading date in the quote can be, when the value is
one of its two readings; otherwise null.

Stored, 2 places (the mark gains `otherReading`, an ISO day):
1. `src/lib/case-system/flow/storyAnswers.ts:79` `StoryHeldMark`, set in `storyHeldOf` (:98), written to
   `builder.storyHeld` by `app/builder/_flow/CaseQuestions.tsx:97`.
2. `src/lib/case-system/caseFile/caseFile.ts:89` `StoryPending`, copied from `builder.storyHeld` at :512 onto
   `storyPendingAnswers` and the slots (`markStoryPending`, :998).
Unchanged: `src/lib/case-system/flow/storyNotes.ts:16` `StoryNoteMark` (the note's words stay "from your story, not yet
confirmed"; the two days come from `slotText`).

Checked: `scripts/verification/verifyIfRightDeadline.ts` part 15 (the owner function, the slot's mark, both days in
`slotText`, no conditional and no real deadline while held, the choice counts, "Yes" keeps the mark); live:
`tests/browser/acceptance/reading-fails-live.spec.ts`, "a story date with two readings".

Shown, through one owner of a slot's words, `caseFile.ts:1518 slotText`: a held two-reading day reads "March 4, 2026 or
April 3, 2026". Its 22 callers (grep `slotText(`) all show it the same way, among them the step page's dates box
(`StageAnswerPanel.tsx:2055`), page 2's lines (`flow/reviewLines.ts:55`), the case file panel (`CaseFilePanel.tsx:94`),
the case-file page (`app/cases/[id]/case-file/page.tsx:98`), the AI's fact words (`caseFile.ts:859, 935, 950`), the
asker (`intake/asker.ts:31`) and the drafts (`drafts/recordDrafts.ts:88`, `claimDraftEngine.ts:16`).

Offered, 1 place: page 2's line for the date (`app/builder/_flow/CaseTogether.tsx:133-150`) shows both days as two
buttons; choosing one makes it the person's answer (the one writer, `caseWrite.ts writeAnswer`, `builder.initialAnswers`
and that id's `builder.storyHeld` mark taken off). "Yes, this is right" (`CaseTogether.tsx:102 confirmStory`) confirms
every other held fact and keeps the two-reading mark, so it never picks a reading for the person (CLAUDE.md s. 4).

Not counted, through one rule, `caseFile.ts outrightStoryDay(mark)` (a day the story writes outright: not worked out,
not two readings), read at 4 places that today read `workedOut` alone:
1. `caseFile.ts:1633` `withOutrightStoryDays` (the conditional deadline's file).
2. `src/lib/case-system/caseFile/stepDeadlines.ts:148` and 3. `:153` (`ifRightDeadline`'s day).
4. `app/builder/_components/StageAnswerPanel.tsx:2050` (`saysIfRight`).
So a two-reading day says no "If <day> is right" deadline until the person chooses; a form box was already never filled
from a held value (`caseFile.ts confirmedOnly`).

Texts, by id in `src/lib/case-system/copy/flowCopy.ts`: the line under the two buttons. Not legal wording.

## Owner

`readingStated.ts otherReadingOf` decides the other reading (and `twoReadingsOf` gives a mark's two days, read by page 2's
buttons from the mark alone: the case file's answers are cleared by page 1's change record, review of 22798a77); the mark carries it; `slotText` words it; `outrightStoryDay`
decides whether a held day may say a conditional deadline.

## How searched

- `grep -rn "workedOut" app src`: 11 hits, every one listed above or a comment.
- `grep -rn "slotText(" app src`: 22 callers.
- `grep -rn "storyHeld" app src`: writers `CaseQuestions.tsx:97`, `CaseTogether.tsx:104`; reader `caseFile.ts:507, 663, 998`.
- `grep -rln "storyPending" app src`: 21 files; the ones that read the mark's fields are listed above, the rest test
  only whether a value is held.
- `grep -rn "ifRightDeadline\|withOutrightStoryDays" app src`.
- Words on screen: "not yet confirmed", "is right, your deadline is".

## Not in this change

When the AI reading misses a two-reading date, the rules backup still does not read it (#738), so the date is asked once.
Offering both readings there means the rules reader naming the date's moment, which the owner's 11 Dec decision gives to
Part 2 ("the rules reader never turns 'the first date in the story' into when it happened").
