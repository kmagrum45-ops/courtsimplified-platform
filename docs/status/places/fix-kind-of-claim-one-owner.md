# Places list: the kind of claim (fix/kind-of-claim-one-owner)

Round 20, stream a3b, fact 2 of 2. Written before any site edit, from `main` at 974b5add (7 Dec 2026); every line below
was re-checked by grep on that commit. The older draft `fact-kind-of-claim.md` (4 Dec, 919e1286, 95 places) was the
starting point; its rows about what the kind DECIDES (questions, checklist items, notices, the AI's source pack: 40 rows
that take the kind from claimKindOf / kindForAnalysis) are summarised in one row each by module, not listed one by one.

## The fact

What the case is about: in Small Claims, one kind from the catalogue (an `sc-claim-...` id) or one of the 11 category
words; in Civil and Family, the issues ticked. Its WORDS (the name every page shows), whether the person CONFIRMED it, and
the SOURCE (the person's answer, a ticked suggestion, the issues picked).

## Owner

`src/lib/case-system/caseFile/caseFile.ts:1253` `claimKindOf(file)`: the kind the case file holds, its catalogue id, its
words, its source, and a proposal only while nothing is held. `claimKindLine` (`:1413`) gives its label;
`claimKindOfMaster` (caseFileOfMaster.ts) is the same for a saved case.

## Every place

State of each row: `through the owner`, `MOVED` (moved to the owner, or deleted with an empty search, in this PR),
`STILL OWN-WAY` (works out, names or asks the kind without the owner; the guard `npm run test:kind-of-claim-one-owner`
counts these rows and prints `OWN-WAY PLACES: N of 37`; the count may only shrink).

| Row | State | Detail |
|---|---|---|
| 1 | through the owner | [stored] the case file's slot claimKind (src/lib/case-system/caseFile/slotFacts.ts:4), filled in caseFileOf from page 1's answer sc-orient-dispute-category, the case page's pick (src/lib/case-system/casePosition.ts:87), turnedDown.claimKind and the fact record; read by claimKindOf |
| 2 | through the owner | [stored] claimKindProposal, kindsThatFit, claimKindQuote, claimKindPending, claimKindRemoved (src/lib/case-system/caseFile/caseFile.ts:110-135): read only through claimKindOf / claimKindAiContext |
| 3 | STILL OWN-WAY | [stored, FA] app/builder/page.tsx:2080 and :2313 read the Family issues straight from the form (familyScope.issues) or the analysis copy (extra.issues) for the child-support cards. Family: moved to Job 6 |
| 4 | through the owner | [worked out] src/lib/case-system/caseFile/caseFile.ts:1253 claimKindOf (the owner) |
| 5 | through the owner | [worked out] src/lib/case-system/caseFile/caseFile.ts:1413 claimKindLine |
| 6 | through the owner | [worked out] src/lib/case-system/caseFile/caseFileOfMaster.ts:76-77 claimKindOfMaster |
| 7 | through the owner | [worked out] src/lib/case-system/caseRecord.ts:109 the case record's claimKind / claimTypeId |
| 8 | through the owner | [worked out] src/lib/case-system/caseFile/caseFile.ts:1148 kindForAnalysis (the kind, else the proposal), used by src/lib/case-system/caseStep.ts:55 (the notice step) and app/builder/page.tsx:2302 |
| 9 | STILL OWN-WAY | [worked out] src/lib/case-system/applicability/catalogueConditions.ts:51 confirmedKind: reads slot.state / slot.confirmed / slot.value itself (every checklist item's condition, :77) |
| 10 | STILL OWN-WAY | [worked out] src/lib/case-system/flow/elementMapForKind.ts:18 confirmedKindId: its own copy of the confirmed-kind test |
| 11 | STILL OWN-WAY | [worked out] src/lib/case-system/results/scResults.ts:116 confirmedKindOf (over confirmedKind) for page 2's results; file held by PR #682 |
| 12 | STILL OWN-WAY | [worked out, shown] src/lib/case-system/caseFile/storyLines.ts:102 caseFileKindWords: its own confirmed test (its name lookup is the owner's since 11 Dec 2026, caseFile/kindShown.ts kindShownName), used by the case page (app/cases/_components/CaseFilePanel.tsx:85) |
| 13 | through the owner | (11 Dec 2026: caseFile/kindShown.ts kindShownName) [worked out, shown] src/lib/case-system/flow/reviewLines.ts:47 page 2's own name lookup (CLAIM_TYPES.find, else the raw stored value: a category code such as "debt" was shown as it is stored); file held by PR #683 |
| 14 | MOVED | [worked out] src/lib/case-system/flow/understoodLines.ts:21 understoodKindWords: a third name lookup with no caller (grep in app/, src/, scripts/, tests/: none). Deleted. Its words KIND_NOT_CHOSEN (src/lib/case-system/copy/flowCopy.ts:50) now have no reader; left in place because flowCopy.ts is edited by open PRs #682 and the amount PR (delete after they merge) |
| 15 | STILL OWN-WAY | [worked out] src/lib/case-system/caseFile/factRegistry.ts:192 contextOfFile: its own confirmed-kind test for which questions apply |
| 16 | through the owner | [worked out] src/lib/case-system/caseReview/caseReview.ts:254 the case review's kind check |
| 17 | STILL OWN-WAY | [worked out] src/lib/case-system/intakeReview.ts:842 suggestInitialAnswers builds a stand-in case file to name a category from SMALL_CLAIMS_KIND_CUES; file held by PRs #679 and #683 |
| 18 | MOVED | [worked out, AI] src/lib/case-system/caseFile/aiCaseContext.ts:44 claimKindAiContext (read claimKindOf): moved into src/lib/case-system/caseFile/aiContext/kindOfClaim.ts kindOfClaimForAi, the builder (task 8.6); researchCaseContext and the builder both read it there; the story and the side come from aiContext/story.ts and side.ts |
| 19 | MOVED | [AI] src/lib/case-system/caseFile/aiCaseContext.ts:64 classifyClaimTypeBody: the body of a route deleted earlier; no caller outside its own test (grep: scripts/verification/verifyClaimKindOneValue.ts:221, :223 only). Deleted with those two checks |
| 20 | through the owner | [worked out, AI] src/lib/case-system/caseFile/aiCaseContext.ts:104 researchCaseContext (the analysis research's kind), used by app/builder/_components/CivilIntake.tsx:778 and app/builder/_components/FamilyIntake.tsx:703 |
| 21 | through the owner | [worked out] what the kind decides, each from claimKindOf or kindForAnalysis: questions (src/lib/case-system/intake/questionBank.ts appliesWhen disputeCategory), checklist items (catalogueConditions.ts verdictOf), the notice step (src/lib/case-system/claim-types/noticeStep.ts:41), the overview's content (src/lib/case-system/intake/claimTypeOverviewContent.ts:141), the AI's source pack (src/lib/case-system/intelligence/groundedCognition.ts:193) |
| 22 | through the owner | (11 Dec 2026: caseFile/kindShown.ts kindShownName) [shown] app/builder/_components/IntelligenceOverviewPanel.tsx:190 pickedName: the overview's own name lookup of the case page's pick (case page and builder overview); file held by PRs #679 and #683 |
| 23 | through the owner | [shown] app/builder/_components/IntelligenceOverviewPanel.tsx:194 Civil / Family areaKind via claimKindLine(claimKindOf) |
| 24 | STILL OWN-WAY | [shown] app/builder/_components/IntelligenceOverviewPanel.tsx:409 the overview's "Kind of claim" value carries no data-fact (the agreement check reads it by its label); file held by PRs #679 and #683 |
| 25 | through the owner | [shown] app/builder/_components/IntelligenceOverviewPanel.tsx:637 "Not known yet" (data-fact="claimKind") |
| 26 | STILL OWN-WAY | [shown] src/lib/case-system/caseFile/caseFilePanelLines.ts:61 the case page's line (moved out of the panel unchanged, 28 Dec 2026): caseFileKindWords for a confirmed kind, claimKindOf otherwise (two readers on one line); file held by PRs #679 and #683 |
| 27 | through the owner | [shown] app/builder/_flow/CaseTogether.tsx:135 renders page 2's line (words from row 13) |
| 28 | through the owner | [shown] app/_components/IntakeReviewPanel.tsx:342 heldWords: claimKindOf(file, inWords) |
| 29 | through the owner | [shown] app/builder/_flow/CaseQuestions.tsx:127 page 1's kind drop-down (kindChoices, src/lib/case-system/flow/storyStated.ts:85) |
| 30 | STILL OWN-WAY | [shown, asked] app/_components/ChangeAnswer.tsx:89-92 the "Change" choices for the kind: in Small Claims the 11 category words, not the catalogue kinds page 1 offered, so a change replaces a kind with a category |
| 31 | STILL OWN-WAY | [asked] the Forms tab's "Check which forms apply" panel (app/forms/FormsWorkspace.tsx:404-545, questions from app/api/cases/form-applicability/route.ts:176) asks the kind, the side and the amount again from the database's applicability questions; files held by PRs #682 and #683 |
| 32 | through the owner | [AI] src/lib/case-system/caseRecord.ts:228-229 "Kind of claim: ..." to the law chat and the strategy step, from the record's claimKind |
| 33 | through the owner | [AI] src/lib/case-system/caseFile/aiContext/kindOfClaim.ts kindOfClaimForAi reads claimKindOf (and, since this PR, holds the reading row 18 held) |
| 34 | through the owner | [AI] the AI reading's kinds (src/lib/case-system/understanding/understandCase.ts:443-452) are kept as kindsThatFit and offered, never held |
| 35 | through the owner | [shown] app/builder/page.tsx:1329 heldClaimKind = claimKindOf(builderCaseFile) |
| 36 | through the owner | [shown] app/cases/[id]/page.tsx:409 the case page's overview, given the case file (rows 22-25) |
| 37 | STILL OWN-WAY | [worked out] src/lib/case-system/intake/roleView.ts:37 kindNameForSide: a second name-by-side lookup beside the owner's own (caseFile.ts:1240); its only caller is the dormant guided chat (src/lib/case-system/intake/orchestrateIntakeTurn.ts:472, served by a route no page calls). Moved to the clean-up job (stream e) |

## How searched

On 974b5add, in app/ and src/ (.ts, .tsx), and in scripts/ and tests/ for callers of anything deleted:
- the owner and its callers: `grep -rn -E "claimKindOf\(|claimKindOfMaster\(|kindForAnalysis\(|claimKindLine\("`;
- every other reader of the confirmed kind or its name: `grep -rn -E "confirmedKind\(|confirmedKindOf\(|confirmedKindId|caseFileKindWords|understoodKindWords|claimKind\.confirmed|\.confirmed === true && typeof slots\.claimKind|CLAIM_TYPES\.find\("`;
- the AI context: `grep -rn -E "claimKindAiContext|classifyClaimTypeBody|researchCaseContext|Kind of claim:"`;
- the WORDS the person sees: `grep -rn -E "Kind of claim|What kind of dispute|Kind of claim you chose|Kind of claim this matches|Check which forms apply"`.

## Site files this branch changes

- src/lib/case-system/caseFile/aiCaseContext.ts (rows 18, 19)
- src/lib/case-system/caseFile/aiContext/kindOfClaim.ts (row 18, row 33)
- src/lib/case-system/flow/understoodLines.ts (row 14)
