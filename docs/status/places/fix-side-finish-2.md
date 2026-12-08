# Places list: fix/side-finish-2 (side: the last 15 own-way rows, and one wording)

Round 20, stream a1, fact 1 (side). Branch `fix/side-finish-2`, from main b96a4fcf. The full 133-place list is
`fix-side-one-owner.md`; the state of every row is the table in `fix-side-finish.md`, which the guard
`scripts/verification/verifySideOneOwner.ts` counts. On main it prints `OWN-WAY PLACES: 15 of 133`. This branch moves each of the
15 STILL OWN-WAY rows to the owner, or keeps it with a one-line reason (R6) in a new state the guard counts apart
("KEPT (R6)"), so the reviewer can check each reason. It also puts the words that name the side on one function.

The fact: the person's SIDE, bringing or responding, and the words every page uses for it.

## Every place

Stored (rows 2, 7 to 12: the person's raw answer held by a form's box; each is read only through the owner, none worked out again):
- app/builder/_components/CivilIntake.tsx:1084 and FamilyIntake.tsx:1010 `yourRole` box (rows 7, 8, 98).
- src/lib/case-system/orchestration/civilIntakeCanonicalAdapter.ts the analysis copy of yourRole (row 12).
- app/api/small-claims/analyze/route.ts `yourRole` of the older Small Claims form (row 9).
- guided.facts.role and the chat's answer to sc-orient-role (rows 10, 11): src/lib/case-system/caseFile/chatTurnFacts.ts.
- app/_components/NotSureCourtGuide.tsx:163 and src/lib/case-system/storage/finderHandoff.ts:54, "Has a case already started?" (row 2).

Worked out:
- app/builder/_components/StageAnswerPanel.tsx:366 `receivesPapersStep` (row 52): a step id read for "answers papers".
- src/lib/content-library/nextStepPractical.ts:1849 `respondingStep` (row 53): a second step-id test.
- src/lib/content-library/nextStepPractical.ts:3000 `/^defendant:/.test(stepId)` (row 55): a third.
- src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts:254-290 `userIsResponding`, `userIsPlaintiffStarting` (row 65): the story read by `facts.includes("i was served")` and six other phrases.
- src/lib/case-system/intakeReview.ts:49, :132, :152 `SMALL_CLAIMS_ROLE_WORDS` (row 100): "Plaintiff / claimant", "Defendant / responding party".
- src/lib/case-system/intelligence/narrativePrefill.ts:174: the same two words written again.

Shown (the words that name the side; the owner's table found four: "Person bringing the claim", "Prospective plaintiff",
"Plaintiff / claimant", "Bringing the case"):
- app/cases/_components/CaseFilePanel.tsx:61, :75 `SIDE` ("Bringing the case") and `file.sideWords` (the start answer's "I started this case (applicant)").
- src/lib/case-system/caseFile/caseFile.ts:108, :602, :1016 `sideWords` held beside the side slot.
- src/lib/case-system/situation/situation.ts:331, :386 `roleWords`.
- src/lib/case-system/copy/caseWords.ts:28 `roleInWords` ("Plaintiff — you are bringing the claim") for the overview's "Your role".
- app/builder/_components/IntelligenceOverviewPanel.tsx:81, :389 (roleWords prop) and its three callers app/builder/page.tsx:2322, app/cases/[id]/page.tsx:409.
- app/builder/_components/CivilIntake.tsx:1082 and FamilyIntake.tsx:1010 `role-from-start` line.
- app/cases/[id]/layout.tsx:283 the case header's side line ("You are bringing this case (plaintiff)").
- src/lib/case-system/understanding/understandCase.ts:210, :315 the home reading's own fact rows ("Your side": "Bringing the claim") (row 115).
- app/builder/_components/guidedFields.ts:93-115, :241 and src/lib/case-system/intake/questionBank.ts:175 the chat's "Your side" choices (rows 11, 99).

Given to the AI: `aiContext/side.ts` carries the side already (it is not changed here: PR #677 is not merged).

## How searched

`grep -rnE "Person bringing the claim|Prospective plaintiff|Plaintiff / claimant|Bringing the case|Responding to the case|You are bringing|Defendant / responding party"`
over app and src; `grep -rn "sideWords\b|roleWords|roleInWords"`; `grep -rn "receivesPapersStep|respondingStep|/\^defendant:/|:respondent:|served-with"`;
`grep -rn yourRole`; `SIDE_GUARD_LIST=1 npx tsx scripts/verification/verifySideOneOwner.ts`; the owner names (`sideWordOf`, `sideOfParts`,
`retrievalSideOf`, `bringsTheCase`, `respondsToTheCase`, `sideWordsOf`). "Person bringing the claim" and "Prospective plaintiff" have no
copy in app or src today (the AI's own rows, or an older build): the home reading's rows are the only place such words can come from, and row 115 removes them.

## Owner

`src/lib/case-system/caseFile/side.ts`. New in this branch: `sideLabelOf(side, court)` (in sideWords.ts, exported from side.ts), the one
function for the side's words on any page ("Bringing the case (plaintiff)", "Responding to the case (defendant)"; Family: applicant,
respondent); `sideOfStep.ts` (`stepIdAnswersPapers`), the one test of a step id's side.

## Site files this branch changes

src/lib/case-system/caseFile/sideOfStep.ts (new), src/lib/case-system/caseFile/sideWords.ts, src/lib/case-system/caseFile/side.ts,
src/lib/case-system/caseFile/caseFile.ts, src/lib/case-system/situation/situation.ts, src/lib/case-system/copy/caseWords.ts,
src/lib/case-system/intakeReview.ts, src/lib/case-system/intelligence/narrativePrefill.ts,
src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts, src/lib/case-system/understanding/understandCase.ts,
src/lib/content-library/nextStepPractical.ts, src/lib/case-system/intake/questionBank.ts,
app/builder/_components/StageAnswerPanel.tsx, app/builder/_components/IntelligenceOverviewPanel.tsx,
app/builder/_components/CivilIntake.tsx, app/builder/_components/FamilyIntake.tsx, app/builder/page.tsx,
app/cases/[id]/page.tsx, app/cases/[id]/layout.tsx, app/cases/_components/CaseFilePanel.tsx.

Also changed (found while moving the words): src/lib/case-system/flow/reviewLines.ts (page 2's side line said "Bringing"), app/_components/IntakeReviewPanel.tsx
(page 1's held line), app/_components/AskedField.tsx (a box's held side), and the suites that pinned the old words: scripts/verification/verifyCaseWords.ts,
verifyStoryFacts.ts, verifySituation.ts. app/builder/_components/proposalCard.ts was looked at and left alone: no page imports it.

Lead's decision (7 Dec): the top line "You're suing / being sued in Small Claims Court" is the "Where you are" line, so it carries data-fact="step" and is not reworded here;
the side is shown beside it through sideLabelOf with data-fact="side". Files: app/_components/SituationQuestions.tsx (SituationLine, page 1 and 2 top line),
app/forms/FormsWorkspace.tsx:898 (forms page top line), app/cases/[id]/layout.tsx:295 (case header).

Reviewer round (7 Dec): also changed app/builder/_components/GuidedFormChat.tsx (a held side shown through sideLabelOf, row 99), app/builder/_flow/CaseTogether.tsx
(data-fact="side" on page 2's side words), app/builder/_components/stageFromAnswers.ts and src/lib/case-system/caseFile/caseFile.ts (row 12: the owner reads
personAnswers.side), src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts (heldSide first, row 65), src/lib/case-system/guided-assistant/conversationIntelligenceEngine.ts
(buildUserRole through readSideOfStory and sideWordOf), src/lib/case-system/understanding/understandCase.ts (SIDE_LABEL narrowed to a label that is only "side"/"role").

Correction after the GitHub full run on 8f86a1ce (7 Dec): the top line's remainder ("... now: <the step's question>") was tagged data-fact="step"; the agreement check then
compared it with the step's title ("Served with a defendant's claim") and counted 58 "Where you are" cells. The tag is removed (the side span beside it stays data-fact="side"); the step's
one wording on every page is the step job's (PR #688).
