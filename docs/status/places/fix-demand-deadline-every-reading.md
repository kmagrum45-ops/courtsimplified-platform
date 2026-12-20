# Places: the demand's payment deadline is an event in every reading (E5, follow-up to #894)

## The fact

The story's dated events include a day someone was given to do something by. Site owner, round of 18 Dec 2026, E5:
"Events: include the demand's payment deadline (T1 Sep 30: "Deadline in the demand letter passed, not paid")". #894
asked the reading for it. It was an event on page 2 in 3 of the first 5 live runs after #894 (#894's three runs: yes;
PR #896's desktop 50548979554 and phone 50548981602: no, the list ended at "Demand letter sent for $4,500" on
September 20). T1's sentence gives both: "I sent him a demand letter on September 20 asking for $4,500 by September 30
and he never paid." The reading folded the deadline into the letter's event.

Courts: every court (the reading is the same for all three); the story checked is T1 (Small Claims, the person suing).

Second finding (CI 50552242614, the first version of this branch): the stronger instruction alone gave the event in 3
of 10 runs. It had asked for "the words that write that day" as the quote; `checkedEvents` keeps an event only when its
label shares a word with its quote, and a quote of "by September 30" shares none with "Demand letter deadline passed"
(proven free: test:story-events check 7). The quote is now the whole sentence, and the eval records what the reading
returned before the checks, so a miss says "never given" or "given but dropped".

Third finding (CI 50554528690): with the whole sentence as the quote the reading gave the deadline in 10 of 10 runs;
7 were kept and 3 dropped, each labelled "Requested payment date passed without payment": "payment" is not "paid" word
for word. sharesWordWith now compares word families (readingStated.ts wordFamily).

## Every place

Worked out (1 owner):
- `src/lib/case-system/understanding/understandCase.ts:262` the events instruction: one sentence can give two events
  (an example that is not T1's), never leave such a day out or fold it into the letter's event; its quote is the whole
  sentence and its label uses that sentence's words.

Kept (changed): `src/lib/case-system/caseFile/readingStated.ts:480 sharesWordWith`, whose one caller is
`storyEvents.ts:87`: a label shares a word with its quote in another form of the same word (wordFamily: "payment" and
"paid"). The facts' own check (valueInQuote) is not changed.

Kept: `src/lib/case-system/caseFile/storyEvents.ts:75 checkedEvents` keeps a deadline event with the story's
words (test:story-events check 7 already proves T1's September 30 is kept when the reading returns it).

Shown (unchanged): page 2 "What happened, in order" (`app/builder/_flow/StoryEvents.tsx`), the Timeline, the
Chronology and the Affidavit outline, all from the confirmed events.

Measured (the proof, CI's billed check on a reading change):
- `scripts/eval/whenHappenedStability.ts:39` `eventDays` for T1 (2026-09-30): each run's kept events are counted, the
  report says "An event on 2026-09-30 (every run must give it): N of 10 runs", and a run without it fails the check.

Checked free: `scripts/verification/verifyStoryEvents.ts:160` check 7 asserts the instruction keeps the two-events rule.

## Owner

`understandCase.ts`'s events instruction owns what the reading returns as events; `storyEvents.ts checkedEvents` owns
which are kept.

## How searched

- `grep -n "A day someone was given" src` (1: understandCase.ts:262).
- The live runs' screens-T1.json "What happened, in order" text for runs 50541637910, 50541640852 (Sep 30 present) and
  50548979554, 50548981602 (absent); storyEvents.ts checkedEvents read line by line: nothing there drops the event (the
  quote writes September 30; MAX_EVENTS is 20, T1 has 7).
