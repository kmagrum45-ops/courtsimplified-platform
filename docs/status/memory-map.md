# The memory map (M0): what the site and the AI remember today

Written 5 Dec 2026 for the owner's job "the case remembers everything". Read-only: no site code changed, no live run made,
nothing spent. Base: `origin/main` at `f1c66c66` plus the clean-up branch (docs only), so the code read is main's. Every
count below was produced by a command shown here; where something was read but not run on a page it says **NOT PROVEN**.

## 1. M0.1 The AI call sites

### How they were found

```
grep -rn -E "createOpenAIClient\(|\.responses\.(create|parse|stream)|chat\.completions\.(create|parse)" app src   (outside openaiClient.ts)
grep -rn -E "embeddings\.create|\.moderations|\.audio\.|\.images\.|openai\.com/v1" app src
grep -rn -E "anthropic|generativelanguage|textract|tesseract" app src
node aigraph.mjs   (a throwaway script: builds the import graph of app/ and src/, so a route is credited with every AI module it can reach)
```

Results: 19 modules call the model; 21 call sites (20 `chat.completions.create` and 1 `embeddings.create`). No `.responses`, `.parse`,
moderation, audio or image call exists in `app/` or `src/`. No other vendor is called: OCR is `tesseract.js` in the browser
(`clientOcr.ts` says "no model is called"). `app/api` has 40 routes; **17 reach an AI module**. A model call is made only from
those routes. Two page entry points (`app/page.tsx`, `app/builder/page.tsx`) reach AI modules only through client components
("use client", for example `CaseUnderstandingCard.tsx` with an `import type`); a read of `app/**/*.tsx` found no non-type import
of an AI function, and a call needs the server-side key. `crisisMessages.ts` makes no model call
(fixed text).

### The sites, and where each gets its case facts

"Builder" means `caseFile/aiCaseContext.ts`. None of the 17 AI routes calls `caseFileOf` (checked by grep over each route file);
where each one gets its facts, route by route, is in section 8 (this was first written as "from the request body" for all 17, which
section 8 corrects: 10 of the 17 already load the owned case).

| # | Call site | What it asks the model | Where its case facts come from | Proposed class |
|---|---|---|---|---|
| 1 | `caseReview/caseReviewModel.ts:155` | locate findings in the person's confirmed case | the case file another way (a `ConfirmedCaseFile` argument), not the builder | convert |
| 2 | `chat/libraryChat.ts:378` (`selectFromLibrary`) | which published block answers a question | the caller's `caseContext` string; **no shipped code calls it** (only `scripts/eval/chatCases.ts`) | DORMANT (allow-list, with a reason) |
| 3 | `intake/caseReaderModel.ts:52` | read the story (kind, side, facts) | caller's arguments (words and transcript from the body; `caseWordsFrom` reads the saved master directly) | convert |
| 4 | `intake/claimTypeAiClassifier.ts:152` | classify the kind of claim | caller's arguments (story text, kinds to exclude). The builder's own function for this call (`claimKindAiContext`, `classifyClaimTypeBody`) has **no shipped caller**; only a test imports it | convert |
| 5 | `intake/extractIntakeFacts.ts:104` | extract facts from the story | story text only, from the caller | convert |
| 6 | `intake/extractIntakeFacts.ts:193` | same, with confidence | story text only, from the caller | convert |
| 7 | `intake/safetyPass.ts:183` | safety screen of the story | story text only | EXEMPT candidate: needs no fact but the story's words |
| 8 | `intake/storyAnswerProposals.ts:256` | propose answers to the offered questions from the story | caller's arguments (story, the questions offered, earlier conversation) from the body | convert |
| 9 | `intake/tidyWording.ts:208` | tidy the person's typed fields | the fields typed, from the body | EXEMPT candidate: wording only |
| 10 | `intelligence/courtPathClassifier.ts:784` | which court area the story belongs in | caller's arguments (story and area) from the body | convert |
| 11 | `intelligence/courtSimplifiedBrain.ts:2107` | the analysis (reading, research) | a `CourtSimplifiedBrainInput` the analyze routes build from the body | convert |
| 12 | `retrieval/checkedAnswer.ts:701` | draft and check an answer from the library | question and the person's words, from the caller | convert |
| 13 | `retrieval/explainProvision.ts:326` | explain a provision in plain words | the provision and the person's words | convert (see 4 below: also unlabelled) |
| 14 | `retrieval/researchQuestion.ts:72` | issues for one question | `QuestionInput` from the caller | convert |
| 15 | `retrieval/researchStory.ts:457` | issues in the story | `RetrievalInput` from the caller; an optional `ResearchCaseContext` | convert |
| 16 | `retrieval/sourcedQuestions.ts:433` | questions that the sources raise | the research result and the story, from the caller | convert |
| 17 | `retrieval/storyRetrieval.ts:280` | search phrases for the corpus | `RetrievalInput` with an optional `researchContext` read through the builder's `researchContextLines`. **The only site on the builder**, and it receives that context from the request body (built in the browser by `CivilIntake.tsx:778` / `FamilyIntake.tsx:704`, parsed by `parseResearchCaseContext`), not loaded on the server | on the builder, partly |
| 18 | `retrieval/storyRetrieval.ts:297` (embeddings) | vectors for AI-written phrases | none: it is sent the AI's own search phrases, not case facts (`openaiClient.ts` comment) | EXEMPT candidate |
| 19 | `stage-map/resolveCasePosition.ts:365` | where the case is in the process | story and a known role, from the caller | convert |
| 20 | `understanding/understandCase.ts:729` | the home page's reading of the story | story (two case-file references in the module) from the caller | convert |
| 21 | `case-workspace/decisionHelp.ts:39` | help with a decision about an uploaded document | story and the decision text, from the body | convert |

Sites 2, 7, 9 and 18 are the **proposed** exemptions. None is silently left out: each needs a line in an explicit allow-list file
the guard reads, with its reason, and the reviewer agent in M1.4 checks the four.

### The three counters, as read today (the known-bad build is current main)

| Counter | Reads | How counted |
|---|---|---|
| AI call sites not on the builder | **20 of 21** (16 after the four proposed exemptions; site 17 is on the builder but gets its context from the body) | table above |
| AI call sites not inside `withNameLabelsFor` | **1 shipped** (`explainProvision.ts:326`, reached by `app/api/law/explain/route.ts`, whose export is a bare `export async function POST`), plus 1 dormant (site 2, no wrapper if it were wired) | see section 4 below |
| Places reading a fact their own way, by fact | dates 20, side 15, step 16, other party 10, court office 14, amount 18, kind 13, form 18, fee 12 (**136**) | the "Disagreements" column of `docs/status/places/README.md`; each was found by reading code and is **NOT PROVEN on screen**. The README's separate "places" column (1,052) counts every place a fact is stored, worked out or shown, not those that disagree |

Caution on counter 3: it is the places lists' own count of disagreements, not a pattern search. It becomes a command (and is
checked for under-counting by the reviewer agent) in M3, one fact at a time.

## 2. M0.2 The facts table

`CaseFile` is `Record<SlotFact, Slot> & {...}` in `caseFile/caseFile.ts`. A `Slot` is `{state: "not-asked" | "answered" | "unsure",
value, source: {kind: "answer", question} | {kind: "story", quote}, confirmed, ...}`. `SLOT_FACTS` (`caseFile/slotFacts.ts`) has 24
slots: side, court, stage, filed, papers, servedDate, amount, otherParty, children, married, marriedWhere, claimKind, wants,
whenHappened, conferenceDate, defenceFiled, outcome, defendantsClaim, urgent, courtDate, safety, serviceMethod, evidence,
agreementTerms, story.

Against the owner's design: the slot has a state, value and source already. It has **no "stated" state** (a fact the story
states is held beside the slot, in `readStated` and `storyStated`, until the person confirms) and **no "document" source**.

| Fact | In the case file? | Owner function today | In the AI's context (builder)? | Places reading it their own way | Courts affected |
|---|---|---|---|---|---|
| Side | yes: slot `side` (+ `sideWords`) | none single on main: `sideFromParts` and the slot disagree; `caseFile/side.ts` is in #653, unmerged | only inside `claimKindAiContext.side`, which no shipped code calls | 15 | all three |
| Dates and deadlines | partly: slots `servedDate`, `filed`, `conferenceDate`, `courtDate`, `whenHappened`, `unsureDates`; the counted deadlines are computed | counting: `computedDeadlinesFor`; "today" and "has passed": #654, unmerged | no | 20 | all three |
| Step | yes: slot `stage` | stage map; words `stageLineWords`; which step: #655, unmerged | no (`resolveCasePosition` is given the story and a role) | 16 | all three |
| Other party | yes: slot `otherParty` and the `parties` record | none single (parties record recommended) | no (names are deliberately labelled, never sent) | 10 | all three |
| Court office | partly: slot `court` is the court, not the office; the office is `courtCity.ts` (computed) | filed-at `courtCityOf`; belongs-in `rightCourtCityOf`; home city `heldLocation` | no | 14 | all three; Civil and Family have none |
| Amount | yes: slot `amount` | none (five rules pick which amount wins) | no | 18 | all three |
| Kind of claim | yes: slot `claimKind`, plus `claimKindProposal`, `claimKindPending`, `claimKindRemoved` | `claimKindOf` for words | the builder's `claimKindAiContext` exists for it, but **has no shipped caller** | 13 | all three |
| Form | no: derived | `STEP_PRACTICAL` via `practicalFor`; links `officialFormFor`; filling `FORM_MAPS` | no | 18 | all three |
| Fee | no: derived | `FEE_LIST` and `STEP_PRACTICAL` | no | 12 | all three |
| Story | yes: slot `story`, words in `storyText` | `storyOfFile` | passed by argument to every site that takes it | n/a | all three |
| Questions asked | **in five stores**: slot `state`, `unknownQuestions`, `answeredInReview`, `unsureDates`, `answers` (by question id) | one gate: `nextQuestion` and `factStatus.chatMayAsk` | no AI call is told which questions were already asked, except site 8, which is given the questions offered | n/a | all three |
| Timeline | **no**: it is the `case_events` table, read by `events/*`, `app/cases/[id]/timeline`, `CaseTimeline.tsx`; nothing under `caseFile/` reads it | `events/caseEventAdapter.ts` | no | n/a | all three |
| Documents | **two lists, neither in the case file as a record**: `documents` (the papers the person said are filed, as strings) and the uploads (`case_workspace_documents`, read only by `case-workspace/documentTypes.ts`) | none | no (decision help gets the document text and story by argument) | n/a | all three |

## 3. M0.3 Questions asked

### What decides that a question is still needed

`caseFile.ts nextQuestion` (the one gate, first question whose facts are all `not-asked`) and `factStatus.ts chatMayAsk`. A table
of 20 places that can ask, offer or confirm a fact lives in `caseFile/factPlaces.ts` (138 rows), checked by `test:fact-places`.

Run today (`node --import tsx scripts/verification/verifyFactPlaces.ts`, output pasted):

```
Fact places: 20 places, 138 rows. Asked or offered again: 0 (small-claims 0, civil 0, family 0); 0 on the known list
pass  self-test: a planted place asking the amount with no gate is a new violation
```

**This 0 is not evidence that nothing is asked twice.** The table is hand-written data about the code: it cannot see what a
page shows, and it only knows places someone listed. Its rows' gates are `case-file` for most, but `own-copy` (the place keeps a
record of its own that does not know what another place was told) on `chat-civil-family` (1 row) and `sc-questions` (9 rows),
and `answers` (the same question id only) on `sc-questions` (2) and `step` (2).

### Every place a question is chosen or shown (from the table; file only)

`HomeLocationGate.tsx`, `CaseUnderstandingCard.tsx`, `SituationQuestions.tsx`, `IntakeRecovery.tsx`, `GuidedFormChat.tsx` (Civil and
Family chat, and the story offer), `_flow/CaseQuestions.tsx` (Small Claims questions), `FamilyIntake.tsx`, `FamilyStatusTriage.tsx`,
`IntakeReviewPanel.tsx`, `PartiesStep.tsx`, `IntelligenceOverviewPanel.tsx`, `builder/page.tsx` (stage confirmation),
`StageAnswerPanel.tsx`, `CaseFilePanel.tsx`, `conversationIntelligenceEngine.ts` (the court chat), `ChildSupportIntake.tsx`,
`FormsWorkspace.tsx`. The AI also chooses questions: `storyAnswerProposals`, `sourcedQuestions`, `researchQuestion`.

### What they do not check (read from the code; NOT PROVEN live)

- **Uploaded documents:** no place checks them. The case file does not read the uploads (section 2).
- **A fact the AI stated in a story the person has not confirmed** is held in `readStated`, not in the slot, so a gate that reads
  only slots sees it as not asked. `readingStated.ts` and `storyOffers.ts` offer it once; whether every place honours that is
  NOT PROVEN.
- The five stores for "already asked" (section 2) mean a place that reads only one store can ask again.

### Ways a question can be asked twice today

I did not reproduce any on the preview: that is a live run, and a live run needs the preview address and the owner's word that no
other live run is going (one at a time). **NOT DONE: the three live reproductions the brief asks for.** What I can state from the
code alone are the candidates, each a place whose gate is not the case file:
1. `sc-questions` rows gated `own-copy` (9 rows, `app/builder/_flow/CaseQuestions.tsx`).
2. `chat-civil-family` `own-copy` (1 row, `GuidedFormChat.tsx`).
3. `sc-questions` and `step` rows gated `answers` (4 rows): same question id only, so a fact asked by a different id, in another
   place, is not seen.
These are **candidates found by reading, NOT PROVEN**.

## 4. M0.4 Pages

54 files under `app/` and `src/` mention `caseFileOf` (recounted: `grep -rl caseFileOf app src | wc -l` gives 54; 23 under `app/`
outside `app/api`, 4 under `app/api`: `cases/facts`, `cases/position`, `generate-form`, `workspace/exhibit-book`; the rest in `src/`).
Of the 20 places in the table, 13 have only case-file gates (`HomeLocationGate`'s other-party and court-suggestion rows, the home
card, the side check, the story offer, the Family form, the review, the Parties step, the stage confirmation, the case page, the
court chat, child support, the Forms tab); 7 have a gate that is not the case file on at least one row (`home-start`, `situation`,
`family-triage` and `results-overview` use `first`; `step` uses `answers`; `chat-civil-family` and `sc-questions` use `own-copy`). The case page, forms, drafts, exhibit book, timeline and chat each read the case file, but the places lists
(`docs/status/places/`) found 136 disagreements between how they work a fact out: that is the page-level finding, and it is the
facts' counter (section 1). Which pages keep their own copy of a fact beyond that is, for each fact, in its places list.

## 5. Name labels (the second counter)

The one model client labels names on every method it wraps (completions, `parse`, `responses`, embeddings: `openaiClient.ts`
`labelled()` and `namesBack()`), for every call made inside `withNameLabelsFor`. Two wrappers apply it:
`withConfirmedGuidance` (`security/intakeGuidanceGate.ts:55`) and `withRequestNames` (`security/requestNames.ts:113`).
Result of reading each of the 17 AI routes' export line: 16 wrapped (10 by `withConfirmedGuidance`, 6 by `withRequestNames`), 1 not:

```
app/api/law/explain/route.ts:29   export async function POST(request: NextRequest) {      (reaches explainProvision.ts:326)
```

I read the wrapper's code; I did not send a request to confirm labels are applied. **NOT PROVEN live.** Two caveats found while
reading: labels come from the request body and from the saved case, never from the case file; and `libraryChat.selectFromLibrary`
has no wrapper, harmless while no shipped code calls it.

## 6. Live-run stories by court

`docs/acceptance/small-claims-journeys.md` has 25 stories on `main` (the owner's 26th is in #653). Other courts:
`tests/browser/acceptance/other-courts-live.spec.ts` has **one story each for Civil, Family and tenancy** (`LIVE_SPEC=other-courts`).
So for any fact, Civil, Family and tenancy each have one story; where a fact needs a second (for example the person sued in
Civil), a story must be added before the fact is called done for that court.

## 8. Correction to section 1 and M1.0 (6 Dec 2026; supersedes the sentence "none of the 17 AI routes ... facts from the request body")

That sentence was too strong. Read route by route (`getAuthenticatedOwnedCase` / `readCaseRecord` / the export wrapper in each `route.ts`):

| Group | Routes | Where the case id and the facts come from |
|---|---|---|
| Builds the case file on the server | `case/review` | `caseFileFromMasterResult(owned.master_result, ...)`: the only route that does |
| Behind `withConfirmedGuidance` (a case id, an owned case, a confirmed revision are required) and then reads the saved case through `caseRecord` or `storyOfMaster`, not the case file | `assistant/law`, `case/strategy`, `case/read` | `readCaseRecord(...)`, `userStory(...)`, `storyOfMaster(...)` |
| Behind `withConfirmedGuidance`, but the facts the model gets are a client-built `body.input` | `small-claims/analyze`, `civil/analyze`, `family/analyze` | the browser's intake object; the saved case is used for the revision gate and events |
| Behind `withConfirmedGuidance`, body only | `case/resolve-stage`, `case/stage-answer`, `intake/sourced-questions` | story and side sent in the body |
| `withRequestNames`, **no case id at all** (first reading and page 1) | `case/understand`, `classify-court-path`, `intake/guided-turn`, `intake/safety-check`, `intake/tidy-wording` | the story and fields typed in that request |
| `withRequestNames`, finds its case from a document | `workspace/documents/decision-help` | `doc.case_id`, then `readCaseRecord(...).story` |
| Unwrapped, needs no case | `law/explain` | a passage id |

So 10 of 17 routes already require a case id and load the owned case; 6 run with none; 1 needs none. What is still true: of the 17,
only `case/review` builds its context from the case file, none uses `aiCaseContext`'s builder on the server, and the three analyze
routes and 5 first-reading routes take the facts the browser sends.

### M1.0 How every call gets a case id (design 8.4)

Today:
- Every AI route requires a signed-in user (`getAuthenticatedUser`, or `withConfirmedGuidance` which calls it). There are no guest cases.
- The home page reads the story (`app/_components/HomeLocationGate.tsx:377`, `POST /api/case/understand`) while its saved state still says
  `caseId: null` (`HomeLocationGate.tsx:334`). Page 1's calls (`classify-court-path`, `guided-turn`, `safety-check`, `tidy-wording`) run in
  the same state. The case row is first created later, by the builder's save (`POST /api/cases`, `app/api/cases/route.ts:285`, which
  takes `body.id` or makes one at `:147`).
- `withConfirmedGuidance` already refuses a request with no case id, so the calls after confirmation have one.

Smallest change so that no route reads facts the browser sends: create the (empty) case row for the signed-in person when they submit the
story on the home page, before the first reading, through the one existing save path; send its id with every later call (the gate already
reads `x-courtsimplified-case-id`); make the five first-reading routes load the owned case with `loadOwnedCase` and build their context
with the builder, taking from the request only the new text typed in that request; and write the first reading's checked results into the
case file before any later call. The first reading itself receives only the story and city typed in that request.

Not decided here, to be settled in M1 with a places list: what the draft row holds if the person abandons the page (a row with a story
and no analysis), and the name of the one save function. NOT BUILT.

## 9. M0.4 Page by page (6 Dec 2026)

Every `.tsx` file under `app/` outside `app/api` (125 files) was scanned by a script (a heuristic, NOT PROVEN to catch every way a page reads a fact):
for each file that mentions two or more case-fact words (37 files), the first `file:line` where it (a) reads through the case file or its owner functions, (b) reads the case record or the situation, (c) keeps its own React state, (d) reads browser storage, (e) fetches `/api/...`, (f) reads the saved case. A dash means none found. 20 of the 37 read through the case file; 17 do not. A file with both a case-file hit and its own state (most big forms) still keeps copies: the places lists name which.

Search: `node pagesources.mjs .` (patterns: `caseFileOf(`, imports of `caseFile/*`, the `held*` readers, `caseRecordOf`, `sideFromParts`, `situationOf`, `useState`, `sessionStorage|localStorage|useIntakeState`, `fetch("/api/`, `loadCase|master_result`).

| file | lines | client | facts shown (heuristic) | case file | record | situation | own state | browser storage | fetch /api | saved case |
|---|---|---|---|---|---|---|---|---|---|---|
| `app/builder/page.tsx` | 2517 | yes | side, otherParty, step, dates, form | 3 | 26 | 11 | 260 | 116 | 1443 | 674 |
| `app/builder/_components/ChildSupportIntake.tsx` | 701 | yes | amount, otherParty | - | - | - | 133 | - | - | - |
| `app/builder/_components/ChildSupportTableCard.tsx` | 239 | no | amount | - | - | - | - | - | - | - |
| `app/builder/_components/CivilIntake.tsx` | 1383 | yes | side, otherParty, dates | 6 | - | 5 | 555 | - | 760 | - |
| `app/builder/_components/CourtAssistantChat.tsx` | 1597 | yes | side, amount | 5 | - | 6 | 800 | 168 | 986 | 763 |
| `app/builder/_components/FamilyIntake.tsx` | 1406 | yes | side, otherParty, dates | 8 | - | 7 | 286 | 322 | 741 | - |
| `app/builder/_components/IntelligenceOverviewPanel.tsx` | 649 | no | side, amount, otherParty, kind | 37 | - | - | 589 | - | - | - |
| `app/builder/_components/SourcedQuestions.tsx` | 297 | yes | side, amount | 5 | - | - | - | 78 | 118 | - |
| `app/builder/_components/StageAnswerPanel.tsx` | 2399 | yes | side, amount, otherParty, court, step, dates, fee | 6 | - | - | 1561 | - | 1760 | - |
| `app/builder/_flow/CaseTogether.tsx` | 196 | yes | otherParty | 24 | - | - | 109 | - | - | - |
| `app/builder/_flow/ResultsBlocks.tsx` | 179 | yes | side, court, step, dates, fee | - | - | - | - | - | - | - |
| `app/cases/[id]/case-file/page.tsx` | 327 | yes | side, amount, otherParty, step, dates | 26 | 20 | - | - | - | 115 | 83 |
| `app/cases/[id]/drafts/page.tsx` | 630 | yes | side, amount, step | 183 | 69 | - | 77 | 91 | 105 | 71 |
| `app/cases/[id]/forms/page.tsx` | 120 | yes | side, step | 39 | 24 | 3 | - | - | 62 | 26 |
| `app/cases/[id]/layout.tsx` | 359 | yes | side, step | - | 39 | 40 | 88 | - | - | 106 |
| `app/cases/[id]/page.tsx` | 415 | yes | side, step | 16 | 81 | 43 | 88 | 320 | 94 | 84 |
| `app/cases/[id]/timeline/page.tsx` | 117 | yes | step | - | 9 | 15 | 80 | - | - | 77 |
| `app/cases/_components/CaseFilePanel.tsx` | 194 | yes | side, amount, otherParty, kind, step, dates | 13 | - | - | - | - | - | - |
| `app/cases/_components/CaseWorkspace.tsx` | 1168 | yes | amount | - | - | - | 181 | - | 256 | - |
| `app/claims/page.tsx` | 48 | no | side | - | - | - | - | - | - | - |
| `app/claims/[id]/page.tsx` | 163 | no | side, otherParty | - | - | - | - | - | - | - |
| `app/courthouses/page.tsx` | 94 | no | court, fee | - | - | - | - | - | - | - |
| `app/forms/FormsWorkspace.tsx` | 1534 | yes | side, amount, step | 55 | - | 42 | 209 | - | 824 | 96 |
| `app/guides/[id]/page.tsx` | 87 | no | amount | - | - | - | - | - | - | - |
| `app/legal-principles/page.tsx` | 260 | yes | dates | - | - | - | - | - | - | - |
| `app/small-claims/page.tsx` | 219 | no | amount | - | - | - | - | - | - | - |
| `app/_components/ChangeAnswer.tsx` | 175 | yes | side, kind, dates | 27 | - | - | 101 | - | - | - |
| `app/_components/FilledForm.tsx` | 125 | yes | amount | - | - | - | 45 | - | 57 | 57 |
| `app/_components/HomeLocationGate.tsx` | 857 | yes | otherParty | 8 | - | 5 | 137 | 209 | 377 | - |
| `app/_components/IntakeRecovery.tsx` | 1012 | yes | side | 31 | - | 20 | 220 | 15 | 356 | 262 |
| `app/_components/IntakeReviewPanel.tsx` | 632 | yes | side, otherParty, kind, dates | 3 | - | 22 | 89 | - | - | - |
| `app/_components/NextStepPractical.tsx` | 343 | no | side, amount, court, step, dates, fee | - | - | - | - | - | - | - |
| `app/_components/NotSureCourtGuide.tsx` | 213 | yes | amount | - | - | - | 14 | 7 | - | - |
| `app/_components/PartiesStep.tsx` | 315 | yes | side, otherParty | 25 | - | - | 78 | - | - | 89 |
| `app/_components/SituationQuestions.tsx` | 257 | yes | side | 16 | - | 33 | 62 | - | - | - |
| `app/_components/StrategyPanel.tsx` | 68 | yes | side | - | - | - | - | - | 34 | - |
| `app/_components/WhatComesNext.tsx` | 155 | no | side, step | - | - | - | - | - | - | - |


## 10. M0.3 result of the live reading (6 Dec 2026): three repeated questions were NOT reproduced

- **What was run:** one full desktop live run, 25 stories, on the preview of main's tree (branch `preview/live-main`, commit `8ea0cd40`
  on `origin/main` `5fff53ac`). **That run overlapped a second one by my mistake** (a backgrounded copy I believed had died), so its
  pass and fail count (263 pages, 2 failing, both story 9's `T9-next`) is NOT evidence. Story 9 alone, run clean: 9 pages, 0 failing.
  The page texts it saved are real pages of the site and were used below.
- **Search:** for every story, the question lines of Page 1, Page 2 ("Next step") and the Case page, and every line ending in "?" in
  each page's text, matched across the three page families (reload copies ignored). Result: **0 questions shown in two page families.**
  Those pages show the held answer with a Change button, not a second question.
- **The independent reader** (given only story 9's pages, with five defects planted, and no answer key because my input builder failed
  to find it) caught all five planted ones, including a question repeated on the case page and one whose answer is in the story
  (`docs/status/live-run/reader-calibration.md` on branch `status/lane-a`). On the real, unplanted text it also listed 70-odd items.
  Candidates it raised that bear on "asked twice" and are NOT PROVEN, to be checked by eye with the screenshots: page 2 shows
  "On what day did the thing your claim is about happen" with the date already held and "Saved to your case" (T9-06, T9-09);
  page 1 says "Still needed: Kind of claim; amount." while the kind is shown (T9-04); "Amount: Not known yet" on pages 2 and 3 while
  the price and the amount paid are shown.
- **So:** the three live reproductions the brief asked for are NOT DONE. The static candidates in section 3 stay candidates. M4
  replaces `test:fact-places` (hand-written data that reads 0) with a check computed from real page text.

- **Recorded as (owner, 6 Dec 2026):** "not found in the 25 saved stories; NOT PROVEN that nothing repeats". The check is carried into M4 and runs across Back, refresh and Change, on real page text.

## 11. M1 ledgers: keepers and every user to move (8.7)

Searches over `app/` and `src/` (`.ts`, `.tsx`), counted by `grep -rn`. A "user" is a line that reads or writes the store. NOT PROVEN: that
every user is listed (a store can be reached through a helper); the reviewer agent in M1.4 re-checks.

### 1. Questions already asked (five stores today, one keeper)

**Keeper: the slot's `state` in the case file (`not-asked` / `answered` / `unsure`), with `answers` (by question id) kept only for a question
whose fact has no slot.** `unsure` is a state, never a Yes. The other three stores are folded into the slot or into `answers` and deleted.

| Store | Users to move (file:line) |
|---|---|
| `unknownQuestions` (questions answered "I'm not sure") | `caseFile.ts:78,464`; `courtCity.ts:60,61`; `flowAnswers.ts:38,52`; `missingFacts.ts:261`; `flow/storyStated.ts:165`; `forms/maps/form9A.ts:63` |
| `answeredInReview` (questions answered in the review) | `app/_components/IntakeReviewPanel.tsx:156`; `caseFile.ts:143,583,584,1400`; `fieldFacts.ts:128`; `intakeReview.ts:520` |
| `unsureDates` (date questions answered "I don't know yet") | `caseFile.ts:89,553,554,966,1463`; `factStatus.ts:57` |
| `initialUnknowns` (a builder-side copy of the unknowns) | `app/builder/_flow/CaseQuestions.tsx:126,138,139,155,156`; `app/_components/IntakeReviewPanel.tsx:283,285,287`; `caseFile.ts:463,464,552`; `fieldFacts.ts:111,121,122`; `intakeReview.ts:637,687`; `sideChange.ts:131,134,135` |
| `answers` (an answer by question id; the word is common, so only the case-file ones are listed) | `caseFile.ts:555,965,1538`; `factStatus.ts:63`; `courtCity.ts:62`; `flowAnswers.ts:37,51`; `missingFacts.ts:261`; `readingStated.ts:74`; `storyLines.ts:142`; `flow/reviewLines.ts:58`; `flow/storyStated.ts:43`; and outside the case file: `app/api/case/understand/route.ts:43,52`, `app/api/intake/guided-turn/route.ts:179-181`, `CivilIntake.tsx:1338`, `FamilyIntake.tsx:1361`, `IntelligenceOverviewPanel.tsx:461`, `StageAnswerPanel.tsx:1687`, `stageFromAnswers.ts:167`, `HomeLocationGate.tsx:425,628` |

Most users are inside `caseFile/`, so the consolidation is mostly one module; the outside users (the last row) are the ones that can ask twice.
Done in M1 to M4, with `test:fact-places` replaced by a check computed from real page text (8.8).

### 2. The timeline

**Keeper: the `case_events` table, read through the one loader into a read-only `CaseFile.timeline`.** Users to move (files; line numbers in M1):
`app/api/cases/events/route.ts`, `app/api/cases/event-candidates/route.ts`, `app/api/small-claims/analyze/route.ts`, `app/builder/page.tsx`,
`app/builder/_components/EventCandidateSurface.tsx`, `app/cases/[id]/timeline/page.tsx`, `app/cases/_components/CaseTimeline.tsx`,
`src/lib/case-system/events/` (`caseAnalysisFreshness.ts`, `caseEventAdapter.ts`, `caseEventCandidates.ts`, `caseEventConsistency.ts`,
`caseEventRequest.ts`, `caseStageFromEvents.ts`), `intelligence/intelligenceTypes.ts`, `intelligence/smallClaimsIntelligenceEngine.ts`,
`storage/storyDataRegistry.ts`, `supabase/serverAuth.ts`.
**A second timeline exists:** `src/lib/case-workspace/timeline.ts` (built from uploaded documents). It is a second job under one name:
decide in M1 whether it is a view of the same events (then it is deleted and reads `CaseFile.timeline`) or a different thing (then it is renamed).

### 3. The documents

Two lists under one name. Keepers, named now:
- **Papers the person says are filed** (strings): the case file's `documents`, read through `heldDocuments` (`caseFile.ts:561,564,565,968,1256,1257`;
  `factPlaces.ts:40`; `factStatus.ts:58,60`). Keeper: `documents` in the case file. To be renamed `filedPapers` so it is not mistaken for uploads.
- **Uploaded files:** the `case_workspace_documents` table. Keeper: that table, read only through `src/lib/case-workspace/documentTypes.ts`. Users:
  `app/api/workspace/documents/` (`route.ts`, `upload-url`, `link`, `file/[id]/[name]`, `decision-help`), `app/api/workspace/organisation/route.ts`,
  `EvidenceUploadCard.tsx`, `CaseWorkspace.tsx`, `CourtDecisionPanel.tsx`, `case-workspace/aiAnalysis.ts`, `decisionHelp.ts`, `exhibitBook.ts`, `fileLink.ts`, `timeline.ts`.
  Left to its own complete job (documents read into facts is a later phase); the case file's `source` must be able to say "document" without
  blocking it.
