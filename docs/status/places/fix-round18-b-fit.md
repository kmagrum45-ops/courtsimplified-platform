# Places list: fix/round18-b-fit

## The fact

Only what fits the person's story is shown (owner's round of 18 Dec 2026, group B):

- **B1.** A point the story's own words raise is never filtered out. T1's seller "says sold as is", and "The seller says a
  private sale carries no promise about condition" disappeared after confirming.
- **B2.** T2 serves Grace, a person, and still saw "To serve a city or town (a municipal corporation)...".
- **B3.** T2 saw "The contractor says more money is owed than the estimate" (CPA s. 10), though nothing in her story is
  about an estimate.

## Why (read from the code)

- **B2.** The two "serve a city or town" lines (`SERVICE`, `about`) were shown when (a) the screen passed no words (the
  own-claim card, `app/_components/OwnClaimCard.tsx:48`, passes none: `linesAbout` kept every `about` line with empty
  words), and who is served includes a company or a party of unknown kind (`servedIs: "company"`). They were also shown
  when (b) the words held "street", "road" or "city" anywhere (`MUNICIPAL_PARTY`): T1's "88 Barton Street East" fitted.
- **B1 and B3.** One AI call chooses which topics show (`storyFitModel.ts`). For the person being sued, its rule was
  "fits unless the story plainly rules it out" (T2's estimate stayed). For the person suing, a topic the call left out
  was gone, whatever the story said (T1's "sold as is").

## Every place

### Stored (1)

- The saved fit, `flow.storyFit` (offered and chosen keys), read by `src/lib/case-system/results/storyFit.ts`
  `readStoryFit` and `storyFitFor`. Its shape is unchanged: topics kept are in `chosen`.

### Worked out (5)

- `src/lib/content-library/nextStepPractical.ts:1026`: `MUNICIPAL_SERVED` replaces `MUNICIPAL_PARTY`. It holds words that
  make a municipality a party, and no longer public-way words alone.
- `src/lib/content-library/nextStepPractical.ts:1067, :1188`: the two lines' `about` (Small Claims r. 8.02 (b), Civil
  r. 16.02 (1) (b)).
- `src/lib/content-library/nextStepPractical.ts:1567`: the municipal-notice step keeps those lines (identity check, now
  on `MUNICIPAL_SERVED`).
- `src/lib/content-library/nextStepPractical.ts:2978` `linesAbout`, the one filter: an `about` line needs words that fit
  it, or a municipal notice. With no words it does not show.
- `src/lib/case-system/results/storyFit.ts:158` `checkedStoryFit`, the one checker: each topic is answered with the
  story's words, or "". A topic answered "" is left out; one answered with words, or not answered, shows. An answer with
  no topics list is read from "fit" as before.

### Given to the AI (1)

- `src/lib/case-system/results/storyFitModel.ts:22` `STORY_FIT_SYSTEM_PROMPT`: every topic is answered with the story's
  words that raise it, or "", with one rule for both sides.

### Shown (every screen reads the two owners above; none changed)

- The service lines: `NextStepPractical` on page 2 (`app/builder/_components/StageAnswerPanel.tsx:902`), the Forms tab
  (`app/cases/[id]/forms/page.tsx:89`) and the own-claim card (`app/_components/OwnClaimCard.tsx:48`). That card is on
  the case page, the Overview and page 2.
- The topics: page 2's results blocks and the checklist (`scResults.ts`, via `fitsStory`), and the case page's
  overview (`claimTypeOverviewContent.ts`). All read `storyFitOf`.

**Count: 1 stored, 5 worked out, 1 given to the AI, 5 shown (all through the owners). One owner each:
`linesAbout` for the service lines, `checkedStoryFit` for the topics.**

## Owner

- The service lines: `linesAbout` in `src/lib/content-library/nextStepPractical.ts`, with `MUNICIPAL_SERVED`.
- The topics: `checkedStoryFit` in `src/lib/case-system/results/storyFit.ts`.

## How searched

- `grep -rn "MUNICIPAL_PARTY"` over `src app scripts tests`: only `nextStepPractical.ts`.
- `grep -rn "about: "` in `nextStepPractical.ts`: two lines, both municipal.
- `grep -rn "<NextStepPractical"`: three screens.
- `grep -rn "To serve a city or town"`: the two `SERVICE` lines only.
- `grep -rln "checkedStoryFit\|STORY_FIT_SYSTEM_PROMPT\|storyFitModel"`: the route, the two modules, `verifyStoryFit`,
  `verifyKindShortNames` and `verifyOutputGuard`.
- `grep -rn "more money is owed than the estimate\|private sale carries no promise"`: the library entries only.

## Checks

- `test:story-fit`: a topic answered "" is left out; one answered with words, or not answered, shows; one rule for both
  sides in the prompt; an answer with topics but no evidence number is no fit.
- `test:next-step-practical`: no municipal line with no words, nor for T1's address; still shown for "suing the town"
  and a named municipality.
- Live: the journeys spec's rows "(B1)" on T1 and "(B3)" on T2 (page 2). T2's never-shown words gain "To serve a city or
  town" and the estimate point, which every page of the run checks.

## Not fixed here

- A party's kind that is not known still counts as both a person and a company (`servedPartiesOf`). E1 (the defendant
  shows "A person (from your story)") is the fix for that, in group E.
