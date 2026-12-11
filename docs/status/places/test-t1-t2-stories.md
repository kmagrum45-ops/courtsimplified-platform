# test/t1-t2-stories: stories T1 and T2 in the acceptance document, and the person's own "I filed my defence" read from the story

## The fact

The round of 10 Dec 2026 asked for T1 (TEST Alex Moreau v. TEST Jordan Pell, Hamilton used car) and T2 (TEST Dana Ruiz,
sued by TEST Grace Whitfield, London) to be added to `docs/acceptance` with their answer keys. Adding T2 turned
`test:sc-flow-core` check 13 red: T2 says "I filed my defence on December 2, 2026", and the Questions page still asked
whether a defence was filed, on both wordings of the question (`sc-defence-filed`, `sc-defendant-defence-filed`). That is
the round's item 2.1 ("defence filed date ... asked again").

The cause: the one reader of "whether a defence was filed" from the story,
`src/lib/case-system/caseFile/storyReader.ts defenceFiledOf`, only knew the other side's wording ("she filed her
defence", `A_DEFENCE`) and "the defendant did not file a defence" (`NO_DEFENCE`). The person being sued writes about
their own defence ("I filed my defence", "we served our defence", "I haven't filed my defence yet"), and neither pattern
read it.

## Every place

Stored: `defenceFiled` in the case file (`src/lib/case-system/caseFile/caseFile.ts`), given by the situation's stage
choice (`caseFile.ts:707`, `situation/situation.ts:414`), the story (`withStoryStated` through `flow/storyStated.ts`,
which reads `readStoryFacts`), or the answer to `sc-defence-filed` / `sc-defendant-defence-filed`
(`intakeReview.ts:778-779`).

Read from the story (no AI): `src/lib/case-system/caseFile/storyReader.ts:127-146` `NO_DEFENCE`, `A_DEFENCE`,
`defenceFiledOf`, called only from `readStoryFacts` (`storyReader.ts:221`). Changed here: both patterns also read the
person's own defence (`I`/`we`, `my`/`our`). The review of #726 found that this also read the person suing's defence to a
counterclaim ("I filed my defence to the counterclaim") and first-person questions and "if"s ("Should I have filed my
defence earlier?") as the defendant's Defence. Two more reviews narrowed the fix so that every sentence main read still
reads the same: a defence "to" a counterclaim, cross-claim or Defendant's Claim is left unread (a negative lookahead
inside `NO_DEFENCE` and `A_DEFENCE`), and so is the person's own "I filed my defence" in a sentence that opens with
"If" or ends with "?" (`NOT_THE_DEFENCE`, applied only to the person's own wording, so "He never filed a defence, so what
do I do now?" still reads No, as on main).
A Defence filed together with a counterclaim, and "back" meaning earlier, still read. Known limit: "He sued me back, and
I filed my defence to his claim" reads Yes; like every story value it is shown "from your story, not yet confirmed".
`NOT_THE_DEFENCE` holds no role words, because `test:side-one-owner` counts role-word patterns per file (shrink-only) and
this pattern reads no side.

Read with AI: `src/lib/case-system/intake/extractIntakeFacts.ts:45,162` already says the narrator may be the defendant
("I haven't filed my defence yet" is false). Unchanged.

Asked: `src/lib/case-system/intake/questionBank.ts` `sc-defence-filed`, `sc-defendant-defence-filed`, through
`caseFile/missingFacts.ts:214`. Unchanged: they stop being asked because the fact is now given.

Acceptance: `docs/acceptance/small-claims-journeys.md` (T1, T2, and B1, the round's baseball story: the round gives only
its words "my neighbor son … shatter my car window … 400 … july 13 2026", so the full text is ours, built around them),
`docs/acceptance/answer-key.json` (T1, T2 and B1 keys; B1's holds only the $400 and the date), and
`tests/browser/harness/situation.ts` (the start `served:<papers>:<day>[:<step>]`, so T2 starts partway through). The
replay's fourth shard in `.github/workflows/courtsimplified-acceptance-replay.yml` also selects T1 and T2, so every story
is in exactly one shard (`test:replay-every-story` check 5); with no recorded reading yet they fail by name, never call
the AI.

Checked by: `scripts/verification/verifyOneStoryReader.ts` check 6 (the person's own wording, the other side's, and a
defence only being written), and `test:sc-flow-core` check 13 through T2 itself (red before the fix, green after).

## Owner

`storyReader.ts defenceFiledOf` owns "whether a defence was filed, from the story's words". No screen reads the story for
this fact on its own; every place reads the case file.

## How searched

`grep -rn "sc-defence-filed|sc-defendant-defence-filed|defenceFiled" src` (every reader and asker above);
`grep -rn "A_DEFENCE|NO_DEFENCE" src app scripts` (only `storyReader.ts`); `grep -rln "caseFile/storyReader" src app`
(`intakeReview.ts`, `app/builder/_components/storyAnswers.ts`, both through `readStoryFacts`).
