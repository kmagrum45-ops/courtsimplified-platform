# The limitation moment: one rule for every story (T4 item 5, site owner, 20 Dec 2026)

Site owner's answer of 20 Dec 2026 (replaces T4 item 5's August 3 and refines Big Test 1 item 2): "the limitation moment is
the day of the act or omission the claim is based on (Limitations Act, 2002, s. 5(2)). The site counts the two years from
that day. A later day the person says they first found out is shown only as a possible later start (s. 4, s. 5(1)) that they
would have to prove; it is never the counting date." By what the claim is based on: a sale, the day of the sale (T1); work
done badly, the day it was done or handed over (T4: May 14, 2026); work not finished, the earliest exact day it was due and
not done or the day the contractor stopped or left (T3: May 29, 2026); damage or injury, the day it happened; money not
paid, the day payment was due. Two dates qualify: the earlier. Interest is separate (T4's stays August 3, 2026).

## The fact

The day the general two-year limit is counted from ("When it happened", the case file's `whenHappened` slot), the event it
is counted from, and a later day the person first found out (shown, never counted).

## Every place

Stored:

- `src/lib/case-system/caseFile/caseFile.ts:160` `readEvents`: the reading's dated events; each gains `act` (what kind of
  act or omission it is, or "found-out"), beside the older `claimBasis` mark that saved cases keep.
- `whenHappened` held in `readStated` by `src/lib/case-system/flow/storyStated.ts:235` (the one place the reading's day is
  set), then the answer and the confirmed slot after "Yes, this is right".

Worked out (1 owner):

- `src/lib/case-system/caseFile/limitationStart.ts:47` earlierClaimEvent, replaced by limitationEventOf (the act events by
  the owner's rule, earlier wins; a case saved before `act` keeps the earlier-only rule on `claimBasis`) and laterStartOf
  (a found-out event after that day). Called only from storyStated.ts:235.
- The events' `act`: read by `src/lib/case-system/understanding/understandCase.ts:270` (the events instruction) and
  :550 eventEntries; kept by `src/lib/case-system/caseFile/storyEvents.ts` eventMarks (only a value from the rule's list,
  `approximate` only when exactly true) in checkedEvents and through the page 2 edits (eventsAsLeft). The event itself is
  checked as before (its quote in the story, its date in the quote). Which act an event is, is the reading's: no new
  hand-written story pattern checks it (standing rule); the billed 10-run reading check (scripts/eval/whenHappenedStability.ts,
  now with T3 and T4) measures it, and the rule never takes a found-out day, a demand, a filing or a service.
- The reading's own `whenHappened` instruction: `src/lib/case-system/caseFile/readingStated.ts:46`.
- The event a deadline names: `src/lib/case-system/caseFile/countedFrom.ts:27` countedFromOf (the event on the counted day:
  its act event first), now also the later start; the deadline's last day added by
  `src/lib/case-system/caseFile/stepDeadlines.ts:74` withCountedFrom and :88, :249, :291.

Shown (each through the one line, `app/_components/CountedFrom.tsx`, words `src/lib/case-system/copy/flowCopy.ts:117`
COUNTED_FROM):

- `app/builder/_components/StageAnswerPanel.tsx:671` (the next-step card), `app/cases/[id]/case-file/page.tsx:197` (Case
  file), `app/cases/_components/CaseWorkspace.tsx:1316` (Overview and "Your next step"), `app/dashboard/page.tsx:136`
  (dashboard), `app/_components/IfRightDeadline.tsx:26` (the "If … is right" sentence): 5 files, 1 component.
- The later start: `app/_components/CountedFrom.tsx` (the same one line, `data-testid="later-start"`), words flowCopy.ts
  LATER_START.
- The deadline's explanation: `src/lib/case-system/deadlines/deadlineTemplates.ts:284` "presumed-discovery-from-injury",
  filled by `src/lib/content-library/computedDeadline.ts:297`; read at stepDeadlines.ts:62 and deadlineEvents.ts:343.
- Not changed: interest's start (Form 7A, the person's own words, T4 August 3, 2026).
- The last day on the Counted from line: the deadline engine's date (the T4 anniversary, Sunday, May 14, 2028, is counted by
  the engine to Monday, May 15, 2028: Legislation Act s. 88 (2), s. 89 (1), deadlineEngine.ts), its weekday from dates.ts.

## Owner

limitationStart.ts limitationEventOf / laterStartOf (which day and which event); countedFrom.ts countedFromOf (which event a
deadline names); flowCopy.ts COUNTED_FROM and deadlineTemplates.ts (the words).

## How searched

- `grep -rn "earlierClaimEvent\|claimBasis"` (5 site files, 1 eval), `grep -rn "countedFromOf\|caseCountedFromOf\|COUNTED_FROM"`
  (stepDeadlines.ts, flowCopy.ts, CountedFrom.tsx), `grep -rn "<CountedFrom\|CountedFromLine"` (5 pages),
  `grep -rn "presumed-discovery-from-injury"` (5 files), and the words on screen: `grep -rn "Counted from"`.
