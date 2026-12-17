# Places list: fix/conditional-topics-fit (round of 15 Dec 2026, F3)

## The fact

Which of the kind's conditional items ("topics": the considerations, such as T1's "The 'private' seller was in the
business of selling vehicles") show for a person. Owner, F3: "a conditional item, so story fit drops it unless the story
or documents say it." Until now the one AI call kept every item the story did not plainly rule out ("When you are not
sure, the item fits"), so a topic the story never mentions showed. Small Claims only (the story fit is Small Claims only);
both sides (the person suing sees what the other side may raise; the person sued sees points she may raise).

Documents: the fit reads only the story (`storyOfFit`: `storyText` or `savedStory`). The case file's `documents` list
is the court papers said to be filed, not evidence, and evidence content reaches the AI only through the document-analysis
switch. Reading documents in the fit is a new data flow: NOT DONE in this PR, reported to the owner.

## Every place

Stored (one):
- `app/builder/_flow/useStoryFit.ts:47` builds the list and `writeAnswer(recovery, "flow", "storyFit", ...)` stores the
  fit in the case file's checkpoint (`flow.storyFit`), once per case, story and kind.

Worked out (four, one owner):
- `src/lib/case-system/results/storyFitModel.ts:22` `STORY_FIT_SYSTEM_PROMPT`: THE ONE OWNER of what fits. The rule for
  evidence and examples stays (fits unless the story rules it out). A `[topic]` depends on the person's side (`:32`,
  `:34`): for the person bringing the claim it is a point the other side may raise and fits only when the story says it;
  for the person being sued it is a point they may raise themselves and fits unless the story rules it out (the first
  live runs, 50080065246 and 50080088158, applied the strict rule to both sides and T2, Grace, lost every point to raise,
  against round A4). `storyFitUserPrompt` (`:44`) tells the call the side ("THE PERSON: ...").
- `src/lib/case-system/results/storyFit.ts:91` `storyFitList` offers each consideration as `[topic] <name>: <when it comes
  up>` (unchanged; the mark the prompt's topic rule reads), and now carries the person's side: `responding` on the list
  type (`:43`), from `viewForSide` (`:97`), the one reader of the side for this list (kindView.ts, `respondsToTheCase`).
- `src/lib/case-system/results/storyFit.ts:125` `fitsStory`: an offered item not chosen is hidden (unchanged).
- `app/api/case/story-fit/route.ts:63` asks the call (unchanged).

Shown (one list, two screens):
- `src/lib/case-system/results/scResults.ts:315` `sideConsiderations` (and the leading item, same filter at line 319):
  page 2's "what the other side may raise" / "points you may raise" and the case page's "Your case, together".
- Not filtered, by design: `app/claims/[id]/page.tsx:89` (the general library page for a kind: no story);
  `src/lib/case-system/intelligence/groundedCognition.ts:159` (the AI's own context, not a screen);
  `src/lib/content-library/contentInventory.ts:173` (the content inventory, not a screen).
- `src/lib/case-system/intake/claimTypeOverviewContent.ts:198` filters only evidence (F4's item: the overview's full
  answer; not this PR).

Check:
- `scripts/verification/verifyStoryFit.ts`: every consideration is offered marked `[topic]`, every evidence item and
  example is not; the prompt's two topic rules, by side; the list carries the side and the call is told it.
- `scripts/verification/verifyKindShortNames.ts:90`: its test list gets `responding: false` (the type's new field).

## Owner

`STORY_FIT_SYSTEM_PROMPT` in `src/lib/case-system/results/storyFitModel.ts` decides what fits; `fitsStory` hides what
was not chosen. No other place decides it.

## How searched

- `git grep -n "fitsStory(\|considerationKey(\|storyFitList("` in app and src: 6 hits (route, hook, overview, scResults
  x3).
- `git grep -n "considerationsForSide(\|\.defendantConsiderations"` outside the library files: 8 hits (claims page x2,
  groundedCognition x2, kindView x3, scResults, storyFit, contentInventory).
- `grep -rln "storyFitModel\|STORY_FIT_SYSTEM_PROMPT"`: the route, storyFit.ts, verifyOutputGuard.ts,
  aiCallSitesExempt.json.
- The words: "in the business of selling vehicles" in live run 50063306163's screens-T1.json: "Next step: Your case,
  together" and "Next step after a reload" only (both drawn by scResults). The run's saves show `/api/case/story-fit`
  answered (200, 17.5 s), so the fit was made and kept the item: the prompt, not a missing fit.
- A count of plaintiffElements with `whenThisComesUp` across CLAIM_TYPES: 0, so the conditional items are all
  considerations (the elements are core and always show, rule 1).
