# Places list: fix/ai-sites-builder-1 (the AI sites the Small Claims stories run read the case from the one builder)

Round 21, stream (b), rule R5 (owner, 7 Dec 2026). Branch `fix/ai-sites-builder-1`, from main 269b8eeb (PR #677 merged).

## The fact

What an AI call is told about the person's case: the story, the person's own answers, and the nine facts (side, dates, step,
other party, court office, amount, kind of claim, form, fee). Rule R5: every AI call takes them from the ONE builder,
`caseContextForAi` (src/lib/case-system/caseFile/aiContext/index.ts), built ON THE SERVER from the saved case row, never from
facts the browser sends. A fact the builder does not carry yet (its module's CARRIES is false) is told to the AI as
"not known yet", never worked out by the site from words of its own.

## Which AI sites the 25 Small Claims stories run (main's full run, 26 stories, saves-*.json)

Routes hit (count over 26 stories): /api/cases/facts 91 (no AI), /api/case/stage-answer 89 (no model call: it reaches the AI client
only through imports), /api/intake/safety-check 30 (safetyPass.ts, exempt: story only), /api/case/understand 30, /api/case/read 2.
So two AI sites that are not on the builder run in the stories, and this branch moves exactly those two:

- `src/lib/case-system/understanding/understandCase.ts:744` (reasonWithModel) via `/api/case/understand`.
- `src/lib/case-system/intake/caseReaderModel.ts:52` (readCase) via `/api/case/read`.

## Every place (file:line at main 269b8eeb)

Stored (where the facts these two calls are told live):
- The saved case row, `cases.master_result.intakeCheckpoint.sections` (story.text, story.location, situation, home.understoodAnswers,
  home.draftAnswers) and `cases.court_path`; read through `src/lib/case-system/caseFile/caseFileOfMaster.ts:38` (caseFileOfMaster).
- The browser's copy, sent today in the request body: `app/_components/HomeLocationGate.tsx:378` (fetch), built by
  `src/lib/case-system/understanding/understandRequest.ts:32` (understandRequestBody: story, city, chosenCourt, answers, situation).

Worked out (where each call's case input is assembled):
- `app/api/case/understand/route.ts:45` checks the BROWSER body (isUnderstandingBody, understandingInputError) and `:50` passes
  body.story, body.city, body.chosenCourt, body.answers, body.situation to understandCase. Facts from the browser: this branch ends it.
- `src/lib/case-system/understanding/understandInput.ts:19` (understandingInputError) and `:56` (isUnderstandingBody): the
  route's check of the browser body.
- `src/lib/case-system/understanding/understandCase.ts:153` (UnderstandInput), `:491` (storyWithAnswers: the text the model reads,
  with "I live in", "I am responding", "I was served on", "Nothing has been filed" lines from the browser's situation), `:596`
  (withSituation: the person's side over the reading), `:638` (understandCase), `:737` (reasonWithModel, the call).
- `app/api/case/read/route.ts:96` reads the story from the saved row itself (storyOfMaster ?? userStory) and `:98`
  `caseWordsFrom(master, story)` (`src/lib/case-system/intake/caseReaderModel.ts:80`); `:43` readCase is the call. Server side
  already, but not through the builder.
- `src/lib/case-system/caseFile/aiContext/index.ts:52` (caseContextForAi): the one builder, called by no site until this branch.
- `src/lib/case-system/caseFile/aiContext/savedCase.ts` (NEW, this branch): the server's way in for a saved row:
  caseFileOfMaster, then caseContextForAi, plus the person's own words the row holds besides the story (their city, their answers
  to the home questions) and the fact lines the AI is shown ("not known yet" for every fact not carried).

Shown (every prompt or fact list given to the AI by these two sites):
- `src/lib/case-system/understanding/understandCase.ts:724` intakeUserPrompt and `:704` reasonUserPrompt: the user message,
  built from storyWithAnswers. This branch adds the builder's fact lines to that text; the system prompt (its rules about law)
  is not changed.
- `src/lib/case-system/intake/caseReaderModel.ts:57` the user message ("What the person has written"): the transcript, from the
  builder's story plus the typed fields and guided answers of the saved row. The system prompt is not changed.
- Names: `src/lib/security/requestNames.ts:113` withRequestNames labels the saved case's names when the body carries `caseId`
  (it does after this branch); `/api/case/read` is under withConfirmedGuidance (`app/api/case/read/route.ts:124`).

Guards and counters this branch moves:
- `scripts/verification/verifyAiCallSites.ts:47` BUILDER_VALUE_IMPORT accepts a value import from the one builder
  (caseFile/aiContext) as well as the older aiCaseContext; `scripts/verification/aiCallSitesCeiling.json:1` notOnBuilder 17 -> 15.
- `scripts/verification/verifyReachability.ts:59` the eleven "deliberately dormant" aiContext entries are removed (owner's order).
- `scripts/verification/verifyUnderstandRequest.ts:107` and `scripts/verification/verifyStoryNamesNeverSent.ts:297`: the page's body
  is now the case id only.

## How searched

- `grep -rn "\.(chat\.completions\.(create|parse)|responses\.(create|parse|stream)|embeddings\.create)\s*\("` over app/ src/: 21 sites
  in 19 files (aiModels.ts and openaiClient.ts are comments).
- An import-graph script (the counter's own resolution) from each app/api route to each call-site file: the route list per site.
- `grep -ao '/api/[a-zA-Z0-9/_-]*'` over main's run JSON files (C:\Users\kmagr\AppData\Local\Temp\tmp.mfGV2F3eQr\run\*\*.json): which
  routes the stories hit (the harness logs /api/case/, /api/intake/, /api/cases/ and /rest/v1/cases).
- `grep -rn "understandRequestBody|isUnderstandingBody|understandingInputError|storyWithAnswers|api/case/understand|createCaseReadPost|caseWordsFrom"`
  over app/ src/ scripts/ tests/ .github/: every caller and stub (22 test files stub the route with page.route and do not read the
  body; verifyUnderstandRequest.ts and verifyStoryNamesNeverSent.ts build it).
- `grep -rn "caseContextForAi|caseFileOfMaster"` for the builder and the saved-row reader; `grep -rn "x-courtsimplified-case-id|getCaseId"`
  for how a page names its saved case.
- On-screen words: "Here is what we understood", "Your update did not finish" (HomeLocationGate.tsx, CaseUnderstandingCard.tsx).

## Owner

`caseContextForAi` (src/lib/case-system/caseFile/aiContext/index.ts), entered on the server through `savedCaseContextForAi`
(src/lib/case-system/caseFile/aiContext/savedCase.ts) from the saved row. Each fact's value comes from its own module's owner;
this branch edits no fact module.

## Files this branch changes

- src/lib/case-system/caseFile/aiContext/savedCase.ts (new)
- src/lib/case-system/understanding/understandCase.ts
- src/lib/case-system/understanding/understandInput.ts
- src/lib/case-system/understanding/understandRequest.ts
- app/api/case/understand/route.ts
- app/_components/HomeLocationGate.tsx
- src/lib/case-system/intake/caseReaderModel.ts
- app/api/case/read/route.ts

## Civil and Family

/api/case/understand is the one front door for all three courts, so Civil and Family move in this branch too (same route, same
body). Their other AI sites (the analyze routes, the assistant, sourced questions, strategy, review, decision help, the court-path
check) are listed in the PR body as later groups (Job 6 for Civil/Family-only ones).
