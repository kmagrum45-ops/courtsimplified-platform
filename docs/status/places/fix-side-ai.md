# Places list: fix/side-ai (side, the AI's reading of it)

Round 11 (g), site owner, 6 Dec 2026. Branch `fix/side-ai`, from main 9320f875. The fact is the person's SIDE (bringing or
responding) as the AI reads it. The row numbers are those of `fix-side-finish.md` (the 133 places of `fix-side-one-owner.md`).
Rows moved here: 15, 16, 62, 63, 79, 127, 128, 129, 131 (130 was already through the owner). Not touched: the rows of PR 3 (38,
39, 40, 66, 67, 71, 72, 78, 117) and of PR 4 (2, 7-12, 98, 99, 100, 115 and disagreements 7, 8, 9; see "Overlap with PR 4").

Owner's decision: "The AI's side (rows 15, 16, 62, 63, 79, 127 to 131): one function maps the AI's word to bringing or responding
at the single entry; the AI's side is a suggestion with its source until the person's answer or a confirmation, never a separate
token held elsewhere."

## The design

- ONE function, `aiSideOf(word)` in `src/lib/case-system/caseFile/side.ts`: the model's word ("starting", "responding", "unclear",
  "plaintiff", "defendant", "bringing") to "bringing", "responding" or null. Unclear or unknown is null.
- A model's reading is kept as a SUGGESTION, `SideSuggestion = { value, source, quote? }` (side.ts), with its source
  ("story-reading": the home page's reading; "case-reader": the case reader's picture and the person's own words it quoted).
- The case file keeps it in `file.sideSuggestion`, BESIDE the side slot, never in it. `bringsTheCase`, `respondsToTheCase` and
  `knownSideOf` read only the slot, so a suggestion never decides a form, a step, a deadline or a party label. `suggestedSideOf(file)`
  is the one reader and is null once the person's side is known.
- What the AI is told about the person's side comes from the owner only (`retrievalSideOf` over the person's answered side); a
  suggestion is never sent back to the AI as the person's fact.
- A side that is not known is passed on as not known: the retrieval input and the source pack take no side (never "plaintiff"),
  the lien step takes no side, the home page's fixed questions take the ones both sides are asked.

## Every place (file:line at main 9320f875) and what each does

- src/lib/case-system/caseFile/side.ts (end of file): the owner gets `aiSideOf`, `SideSuggestion`, `suggestionFromAi`, `suggestionWords`, `sideToldToAi`, `sideOfStageAndRole`.
- src/lib/case-system/caseFile/caseFile.ts:100 (type), :602 (fill), :1093 (reader): the case file gets `sideSuggestion` and `suggestedSideOf` (rows 15, 16).
- src/lib/case-system/understanding/understandCase.ts:79 (type `side`), :346 (parse), :416 (lien step), :485, :614, :641, :646, :668: the reading's side is the person's only (`side`) and the AI's reading is `suggestedSide`, parsed through `aiSideOf`; the checked answer is told the person's side only (rows 62, 127).
- src/lib/case-system/understanding/understandRequest.ts:43 and src/lib/case-system/understanding/understandInput.ts:53: the request carries the owner's words ("bringing" / "responding"), no third token set (row 63).
- src/lib/case-system/intelligence/fixedRegimes.ts:69 `lienStepFor` takes the owner's `Side | null` (row 62).
- src/lib/case-system/stage-map/resolveCasePosition.ts:201 hands `lienStepFor` the owner's side (row 62).
- src/lib/case-system/caseFile/factQuestions.ts:95 `homeQuestionsFor`: an unknown side no longer gets the starting side's questions (row 62).
- src/lib/case-system/intelligence/courtSimplifiedBrain.ts:2541, :2597: the retrieval input and the source pack take the person's side from the owner (`sideOfParts`) and none when unknown (row 79).
- src/lib/case-system/intelligence/groundedCognition.ts:173, :281 `buildSourcePack` takes an optional side (row 79).
- src/lib/case-system/intake/caseReader.ts:127, :254, :327: the picture's side parsed through `aiSideOf`; it never picks a step (a suggestion with its quote) (row 16).
- src/lib/case-system/intake/extractIntakeFacts.ts:72 `sanitize`: the chat's fact reading's role word goes through `aiSideOf` once (row 129).
- app/_components/CaseUnderstandingCard.tsx: the page shows the suggestion, labelled, with its source, only while the person's side is not known (rows 15, 127).
- src/lib/case-system/orchestration/civilIntakeCanonicalAdapter.ts:189, familyIntakeCanonicalAdapter.ts:68, src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts:329, app/builder/_components/CivilIntake.tsx:250: the "User role:" line says the owner's word for the person's side, never a form's free word (row 131).

## How searched (the function names and the on-screen words searched)

`grep -rn "understanding.side|\.side === \"(starting|responding)\"|User role|casePicture|understood"` over app/ and src/;
`grep -rn "lienStepFor|homeQuestionsFor|buildSourcePack|retrievalInputOf"` for callers; the words the person sees ("Your side",
"Here is what we understood") in app/_components. Counts are in the suite `test:side-ai-suggestion`.

## Overlap with PR 4

Disagreement 7 (the lien step chosen from the AI's side) and 8 (the home card's "Your side" fact row) are PR 4's. This branch
changes the line that applies the person's side before the lien step is chosen (understandCase.ts:641) because row 62 names it;
the fact row of disagreement 8 is not touched. If PR 4 changed the same lines, its version of those lines wins on merge.

## Before and after (own-way rows, reviewer 2's criterion)

Nine rows moved: 15, 16, 62, 63, 79, 127, 128, 129, 131 (130 was already through the owner). Own-way before: 42 of 133 (held copies 9, own
reading logic 20, shown or asked 9, given to the AI in own tokens 4). After: 33 (held copies 7, own reading logic 17, shown or asked
9, given to the AI 0). The guard's declared list shrank: factQuestions.ts, understandInput.ts and understandRequest.ts left it;
courtSimplifiedBrain.ts 10 to 3, fixedRegimes.ts 2 to 1, understandCase.ts 7 to 2; whole guard 288 sites before.

## Empty-search proofs (after the change; each prints nothing)

- A comparison of a side with the model's own tokens, or "starting" mapped to "plaintiff", outside side.ts:
  `grep -rnE "side\s*[!=]==\s*\"(starting|unclear)\"|\"starting\"\s*\?\s*\"plaintiff\"|\"unclear\"\s*\?\s*\"" app src` (side.ts excluded): empty.
- The brain's default to the plaintiff: `grep -nE ': "plaintiff"' src/lib/case-system/intelligence/courtSimplifiedBrain.ts`: empty.
- A "User role:" line written from the form's word as typed: `grep -rnE "User role: \$\{(input\.yourRole|clean\(input\.role\))" app src`: empty.
- `understanding.side ===`, `record.side === "starting"`, `side: "starting" as const` in app and src: empty.

## What remains, and why

- Held copies that PR 4 owns (rows 2, 7 to 12): in particular the chat's `guided.facts.role` (row 10) is still filled by the chat's
  fact reading (its role word now goes through aiSideOf, and an unclear word is dropped), and the case file still reads it as the
  chat's role (side.ts step 3, source "guided") when the person gave no start answer. The start answer is required before the
  reading, so in practice the person's answer wins; whether the chat's reading may ever stand as the person's side is PR 4's
  decision with row 10.
- The home card's "Your side" fact row (disagreement 8, PR 4) is the model's own fact row; it is still shown. The suggestion line added
  here is the labelled one.
- One-click confirmation of the suggestion: the start question has no "I am bringing it" answer that does not also say something
  about the stage (where=starting says nothing is filed; where=going asks for the stage). So the card names the suggestion and
  points the person to "Where are you with this?", the one writer of the side, instead of writing a side itself. Owner decision
  needed if a one-click confirm is wanted: which start answer it should write.
- Older saved readings (side: "starting") show no suggestion. Browser specs that mock a reading with `side: "starting"` still run
  (the card ignores it); they were not changed or run here.
- Four suites fail the same way on main in this worktree (test:case-events, test:case-load-restore, test:mount-conditions,
  test:no-filenames); not caused by this branch.

## Owner

`src/lib/case-system/caseFile/side.ts` is the one owner of the person's side: `aiSideOf` maps the model's word at its single entry; `SideSuggestion` / `suggestionFromAi` / `suggestedSideOf` hold the model's guess as a suggestion beside the side slot (never in it); `bringsTheCase`, `respondsToTheCase` and `knownSideOf` never read it.

Also changed (named so the list is complete): `src/lib/case-system/orchestration/familyIntakeCanonicalAdapter.ts:68` (the Family adapter's side word now goes through the owner, row 131, like `civilIntakeCanonicalAdapter.ts:189`).
