# Places: one sentence for the two-year deadline (owner's fix list of 22 Dec 2026, item 4)

## The fact

Site owner, 22 Dec 2026, item 4: "One deadline sentence everywhere. Delete "2 years after the day the claim was
discovered"; every place shows the counted date from the one owner or links to it." Seen on T5's run 50957001914 (task A
item 14): page 2's Deadlines box said "The general deadline to start a court case. 2 years after the day the claim was
discovered.", with no date, while the Overview said "Saturday, September 16, 2028" counted from the day it happened (the
owner's rule of 20 Dec 2026: count from the act or omission, s. 5 (2); discovery only a later-start line).

The fact: the general two-year limitation deadline (the stage map's `basic-limitation` deadlines: Small Claims
`deadline:basic-limitation`, `deadline:basic-limitation-claim-drafted`; Civil `deadline:civil:basic-limitation*`; Family
steps have none), as words, when it is counted and when it is not.

Counted, it already has one sentence: the owner's of 20 Dec 2026 (`deadlineTemplates.ts:286`
presumed-discovery-from-injury) and the engine's date statement, from `computedDeadlinesFor`. Not counted, three places
worded it themselves from the stage map's period ("2 years after the day the claim was discovered"). That is what is
fixed: not counted, every place says the owner's sentence of 21 Dec 2026, "Your two-year deadline isn't counted yet.
Confirm the date on Your case, together." (already the preparation bar's, `copy/caseWords.ts:62`), which points to where
the date is confirmed and counted.

A rule for every court: Small Claims and Civil carry the deadline; the person bringing the case only (the person sued is
not shown it: `scResults.ts:390`; no responding view rewrites it, `nextStepPractical.ts:3318`).

## Every place

Where the uncounted limitation was worded (3 before, 0 after; each now calls the one owner):
- `src/lib/case-system/results/scResults.ts:228 limitationLine`: page 2's Deadlines box (Small Claims), through
  `periodLine`. **Now `periodLine`, whose limitation words are the owner's sentence.**
- `app/builder/_components/StageAnswerPanel.tsx:645 periodItem`: the next-step card's own copy of the period words, drawn
  at :669, :821, :836, :855 (Civil and Family; the Small Claims flow takes the limitation off the card, :2018
  `withoutLimitation`). **Copy deleted: `periodRest` from periodWords.ts; no "Give the date below" after the limitation.**
- `src/lib/content-library/stageAnswerView.ts:301` (published answers) and `:413` (rules-only steps, the text from
  `stageRules.ts:43 renderDeadlineSection`): the full answer's "Your deadline" section opens the limitation with "You have
  2 years after the day the claim was discovered. The last day is the anniversary of that day ..." (Civil and Family: the
  Small Claims flow drops the full answer, StageAnswerPanel.tsx:2406). **Now `withOneLimitationSentence`: that opening
  becomes the deadline's name and, not counted, the owner's sentence; counted, the engine's sentence follows in "How that
  was counted". The verified exceptions after it are kept word for word.** The published JSON is not edited (its promotion
  gate pins it to `renderDeadlineSection`); the opening is built by `periodOpening`, which `renderDeadlineSection` itself
  uses, so the two cannot drift.

Already one sentence (looked at, not changed): counted, page 2 (`scResults.ts:228`), the card (`StageAnswerPanel.tsx`
deadlineItem, with `presumption`), the Overview and case file deadline lines (`caseFile/stepDeadlines.ts caseDeadlines`,
"…: <date> See your next step"), the preparation bar and "Still to do" (`caseCheck.ts:154`, the owner's sentence).

Not changed, and why: the claim kinds' law notes quote Limitations Act s. 4 itself ("cannot be started after the second
anniversary of the day the claim was discovered", `intake/claimTypes.ts`, `civilClaimTypes.ts`, `moreClaimTypes/*`):
they are the statute's words in "The law for this kind of claim", not a deadline line. Listed for the owner.

Given to the AI: none (the reading is not given the deadline words).

## Owner

`src/lib/content-library/periodWords.ts`: `periodRest` / `periodLine` (a period with no date counted) and
`isLimitationDeadline` (moved here from `caseFile/stepDeadlines.ts`, which re-exports it). The sentence:
`copy/caseWords.ts LIMITATION_NOT_COUNTED` (the case check's `limitationNotCounted` is it).

## How searched

- `git grep -n "claim was discovered"` over app/ and src/: 46 lines; each read (stage map `countFrom` fields, the
  published blocks' `yourDeadline`, the statute quotes in the claim kinds, comments).
- `git grep -n "periodLine\|periodUnit\|countFrom}"`: the two places that word a period (scResults, StageAnswerPanel).
- `git grep -n "yourDeadline\|renderDeadlineSection("`: the full answer's two paths (stageAnswerView.ts :301, :413).
- The words on screen: T5's 18 screens (run 50957001914) searched for "claim was discovered", "2 years", "two years",
  "Your deadline", "2028": the discovery words on screen 6 only (page 2, before confirming).
