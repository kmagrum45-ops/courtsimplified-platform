# Places list: fix/only-serving-what-fits

## The fact

How to serve papers on the other side, shown only for whom the person serves (owner's round of 15 Dec 2026, F1: "T2's
results and Overview showed how to serve a city or town, someone outside Ontario, and a person under disability, though
she serves Grace (a person in London). 3.3 should already hide these: find why they show for her step (Form 13A service)
and fix it everywhere.").

Found, by reading the live runs' screens for T2 (the person sued by Grace Whitfield, a person in London, ON):

1. Before #848 (E7), run 50032676345: the own-claim card (OwnClaimCard.tsx) drew its step's service lines with no "who
   is served", so every line showed on nine screens: a city or town (r. 8.02 (b)), a person under disability, someone
   outside Ontario (r. 8.05) and a business corporation (r. 8.02 (c)). #848 passes `served` from the one reader
   (ownClaimParty.ts ownClaimAgainstOf), and run 50055960500 shows none of them there.
2. Still on main (run 50055960500, case page, "Next step after a reload", "After Back"): the step's mail-timing lines
   (`mailTimingLines`, Form 13A served "the ordinary way") end with `SC_SOONER_WAYS`, whose two in-person lines carry no
   `servedIs`. They never pass through the filter (`linesAbout`), so "For a corporation, you leave a copy with an
   officer..." shows to a person who serves Grace.

The fix: the two lines get their `servedIs` ("person", "company"), and the mail-timing lines pass through `linesAbout`
with the same `served` as the step's other service lines. No new filter and no new copy of the rule.

## Every place

### Stored (1)

- The other party's kind and province in the parties record, read by `src/lib/case-system/caseFile/otherParty.ts:122`
  `servedPartiesOf`. Unchanged.

### Worked out (4)

- `src/lib/content-library/nextStepPractical.ts:611` `SC_SOONER_WAYS`: the lines at `:620` (in person, an individual)
  and `:627` (a corporation). They get `servedIs`.
- `src/lib/content-library/nextStepPractical.ts:937` `mailTimingLines`: returns the mail line, the courier line and
  `SC_SOONER_WAYS`. Unchanged.
- `src/lib/content-library/nextStepPractical.ts:2937` `linesAbout`: the one filter by who is served. Unchanged.
- `src/lib/content-library/nextStepPractical.ts:3156` `practicalFor`: the mail-timing lines now pass through
  `linesAbout` with `timing.served`, like the step's service lines at `:3119`.

### Shown (5)

Every screen draws the step's service lines through `practicalFor`'s `serving`, so all of them change together:

- `app/_components/NextStepPractical.tsx:132` (page 2, the Overview's step card, the own-claim card).
- `app/builder/_components/StageAnswerPanel.tsx:625` (the step card on the Overview), with `served` at `:2044`.
- `app/cases/_components/casePractical.ts:66` (the case page), with `served` at `:64`.
- `app/cases/[id]/forms/page.tsx:39` (the Forms tab).
- `app/_components/OwnClaimCard.tsx:48` (the own-claim card; already passes `served` since #848).

Count: 1 stored, 4 worked out, 5 shown (10).

## Owner

`linesAbout` (nextStepPractical.ts) decides which service lines fit whom is served, from `servedPartiesOf`
(otherParty.ts). Every service line now goes through it.

## How searched

- `git grep "servedPartiesOf\|linesAbout"` in app/ and src/: every caller (listed above).
- `git grep "practicalFor("`: every caller; those with no `served` (stepPractical.ts, recordDrafts.ts, lawAdvice.ts,
  ownClaimStep.ts, scResults.ts, nextStepCardInventory.ts) read only `forms`, never `serving`.
- `git grep "SC_SOONER_WAYS\|mailTimingLines("`: the one list and its one caller.
- Every `say:` naming a corporation, an individual, a municipality, someone outside Ontario or disability in
  nextStepPractical.ts: only `:620` and `:627` lacked `servedIs`; the rest are tagged or are about notice to a
  municipality (pre-suit notice, its own step) or the person's own representation.
- The WORDS on T2's screens in the live runs (run 50032676345 before #848, run 50055960500 after): "To serve a city or
  town", "under disability, such as a minor", "outside Ontario, the court can add", "For a corporation, you leave",
  "To serve a business that is a corporation".
