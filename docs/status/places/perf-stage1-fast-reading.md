# Stage 1, the fast reading: page 1's reading in five calls at once, sentence numbers instead of quotes (site owner, 21 Dec 2026)

The owner's order of 21 Dec 2026 (item 2, "STAGE 1, THE FAST READING"): page 1's reading under 15 s for T4 and T5, the standard
tier at the lowest effort the model accepts, small JSON; "No quotes written by the AI: the AI returns sentence numbers; code
splits the story into numbered sentences first (the one sentence splitter) and puts the exact sentences back"; independent
parts in parallel, merged in code; the existing code checks still apply; the 10-run reading check on T1 to T5 agrees with
today's values (any value that changes is listed).

Measured before (main, local, T4, 20 Dec 2026): one call, gpt-6.1-sol, medium effort, 10,451 tokens in, 5,852 and 6,544 out
(682 and 512 of them reasoning), 90.3 s and 101.0 s; 42% of the output was quotes (stated 6,695 chars, events 2,323).

Measured after (local, five calls at once, standard tier, effort "none", about 10,000 to 10,800 tokens in each; the
slowest call sets the time): T1 12.3 s (slowest call 651 tokens out), T2 10.1 s (580), T3 12.7 s (737), T4 14.0 s (833),
T5 14.2 s (842); three more runs T4 13.3 to 15.7 s, T5 14.1 to 15.6 s. Three parts gave T4 19.5 s and four parts T4 19.2 s,
so five. Input is about five times one call's (each part is sent the whole story and the fact list).

This PR is the speed part of Stage 1. The code-found values shown at once ("Is this yours or theirs?") and Stage 2 in the
background are the next PRs.

## The fact

How page 1's reading (`/api/case/understand`, intakeOnly) is asked of the model: which calls, which tier, what each returns,
and how each entry's quote is made.

## Every place

Stored: nothing new (the reading's shape after the parse is unchanged).

Worked out (5):

- `src/lib/case-system/understanding/understandCase.ts` reasonWithModel (intakeOnly): one deep call -> five standard calls at
  once (INTAKE_PARTS: party facts; other facts; events; summary, side, stage, kinds, step; facts, people, questions, gaps), merged by key (mergedIntakeParts).
- `understandCase.ts` intakeUserPrompt: the story as numbered sentences (`src/lib/case-system/sentences.ts` wholeSentences,
  new: the one splitter `sentences` on the story with its whitespace made single spaces; numberedLines formats them).
- `src/lib/case-system/parties/parties.ts` storySentences: now calls wholeSentences (the same code moved, so the reading
  imports nothing from the parties record: test:parties-never-to-ai).
- `understandCase.ts` the intake suffix of the system prompt: "s" (sentence numbers) in place of every "quote"; each part returns
  only its keys.
- New `understandCase.ts` withSentenceQuotes: each entry's sentence numbers -> its quote, the story's own sentences (a run of
  at most three, else the first), before parseUnderstanding; summary, stated, events and people. The checks after it
  (readingStated.ts quoteInStory, checkedStated, checkedPeople, storyEvents.ts checkedEvents, groundedSummary) unchanged.

Shown: nothing changes on screen (the same parsed reading); the full reasoning (not intakeOnly) unchanged.

Callers of the intake reading (2): `app/api/case/understand/route.ts:79` (page 1; line as on #923), `scripts/eval/whenHappenedStability.ts:88`
(the 10-run check). Its prompt is also read by `scripts/verification/` suites that grep understandCase.ts.

## Owner

`understandCase.ts` (the reading), `sentences.ts` (the sentences; storySentences in parties.ts calls it).

## How searched

`grep -rn "intakeOnly\|intakeUserPrompt\|reasonWithModel\|userMessage("`, `grep -n "quote" understandCase.ts`,
`grep -rn "storySentences\|sentences(" src/lib/case-system`, `grep -rn "storySentences" scripts`.

## The person's own address in "I live at ..." (T4's city question, 21 Dec 2026)

The fact: the person's own street, city, province and postal code when the story gives them in their own sentence ("I live
at 27 TEST Cedar Lane, Barrie, Ontario L4N 2K9."), so page 2 asks which city is right when the start says another one.
Live runs 50844908117 (desktop) and 50844913453 (phone) on this branch, and 50820660314 (desktop) before it: page 2 never
asked, and Form 7A said "Ottawa", because the code read an address only in the "My name is ..." sentence, so the city came
from the AI reading or not at all (probe: the conflict shows only when the reading gives the city).

Every place:
1. `src/lib/case-system/parties/parties.ts` allStoryOffers: the code's reading of the story's party sentences (the
   "My name is" sentence, the intro, "I am suing"). Changed: a first-person address sentence (YOUR_ADDRESS_RE) gives the
   person's address offers, with the same addressIn as the other two.
2. `parties.ts` storyPartyOffers: the reading first, then these code offers for a detail the reading did not give;
   unchanged.
3. `parties.ts` startConflicts and `otherPartySuggestion.ts` partiesToConfirmOf: the city question on page 2, from the
   offers against the record without the start's city; unchanged.
4. Shown: page 2 "Your case, together" (the person's address lines and the city question), the Parties step offers, and
   every form box that reads the parties record (Form 7A "Plaintiff's City/Town"): all through storyPartyOffers.

Owner: `parties.ts` storyPartyOffers (the one source of party offers, test:offers-one-source).

How searched: grep -rn "allStoryOffers\|addressIn(" src app; grep -rn "startConflicts\|withoutStartHeld" src app scripts
(no suite tested the conflict before this).

## Also changed

- `scripts/eval/whenHappenedStability.ts`: T5 added (held day 2026-09-16, the owner's 21 Dec words); the default stories are
  T1, T2, B1, T3, T4, T5, so CI's billed 10-run check reads six stories.
