# Places: one main button; the preparation bar's buttons are secondary (BIG TEST 1, item 9, Part 5)

## The fact

Site owner, 19 Dec 2026, BIG TEST 1 item 9: "Each step shows one main button (the next thing to do). Everything else is a
secondary link." Site owner, 21 Dec 2026, decision 3: "the shared suggestion "Yes" and "Update the analysis" become outlined. Each
screen has exactly one filled button: the next thing to do (Overview: "Go to your next step"; "Your case, together": "Yes, this is
right"). Add a check that fails if a screen shows more than one filled button."

In one line: a filled (solid) button is only ever the screen's next thing to do; every other button is outlined, and a pressed
choice is tinted. All courts; both sides.

## Every place

Inventory: every filled control (a solid #2f7d67, #10231f or #16302b fill with white words) in app/, by file and line, with what
it says (scratchpad inv.cjs over the Overview, the case tabs, page 2 and the shared controls they draw). 34 found on these screens;
the ones shown together with another were changed, the ones alone on their screen (a gate, an error, a form's own submit, a
tab's one action) stay.

Changed to outlined (16 files):
- `app/cases/[id]/page.tsx:215` "Update the analysis" (Overview); `app/cases/_components/CaseTimeline.tsx:300` the Timeline's.
- `app/builder/_components/StageAnswerPanel.tsx:2220` the suggestion's Yes on a date (UseSuggestion), `:2410` "Count my deadline",
  `:2483` "Show the steps for that place" (the next-step card, on the Overview and page 2).
- `app/_components/PreparationBar.tsx:59` the "Still to do" buttons (first commit).
- `app/_components/StrategyPanel.tsx:63` "Build my case strategy".
- `app/builder/_components/IntelligenceOverviewPanel.tsx:658` the claim kind's "Use this".
- `app/forms/FormsWorkspace.tsx:1043, 1059` the applicability saves; `:1386` "Current official PDF", `:1411` "Open PDF" (on every card);
  `:1471` "Go to Ontario Court Forms".
- `app/builder/_flow/ResultsBlocks.tsx:274` the link editor's save.
- `app/builder/page.tsx:2430, 2435, 2440` the three "Create … draft" buttons beside "Open your case page" (Civil and Family results).
- `app/builder/_components/FamilyStatusTriage.tsx:243, 300` the suggestion's Yes, where the caller made it filled.

Changed to tinted (a chosen state, never filled):
- `app/builder/_flow/ResultsBlocks.tsx:109` the chosen answer; `app/cases/_components/CaseWorkspace.tsx:427` the chosen tab.
- Every pressed choice (aria-pressed): `app/_components/UseSuggestion.tsx` (the shared control, every suggestion),
  `app/_components/IntakeReviewPanel.tsx` (4), `app/_components/SituationQuestions.tsx` (5), `app/builder/_components/GuidedFormChat.tsx`,
  `app/builder/_flow/CaseQuestions.tsx` (2), `app/builder/_flow/OwnClaimPartyBoxes.tsx`.

Added: `app/cases/[id]/page.tsx` "Go to your next step" (go-to-next-step, to "Your next step"), the Overview's one filled button,
once the step is confirmed; words `src/lib/case-system/copy/caseWords.ts` GO_TO_NEXT_STEP.

Kept filled, alone on their screen: `app/builder/_flow/CaseTogether.tsx:349` "Yes, this is right" (page 2); `ResultsBlocks.tsx:218` and
`app/builder/page.tsx:2450` "Open your case page" (after it); `app/builder/_components/StageConfirmation.tsx` (the Overview before the
step is confirmed); `app/cases/[id]/layout.tsx:243, 262, 283, 289` (gates and errors, each the whole screen); the Timeline's "Add
something that happened" and its form's save (one or the other); the Drafts tab's old-draft save and "Download for Word" (different
views); the Case file's print; the Documents tab's two saves (each in its own open form).

Not reached here: the intake screens' own filled buttons (SituationQuestions, IntakeReviewPanel, HomeLocationGate,
CaseUnderstandingCard, ChildSupportIntake, FamilyIntake, CivilIntake, GuidedFormChat, CourtAssistantChat, the court pages): the live
rule "(main) one filled button" reads every screen the run visits and fails any with two; what it finds is fixed next.

From the branches this one is stacked on (#934, #933, #932, #930, #926; their own places lists), changed there and not again
here: `.github/workflows/courtsimplified-ci.yml`, `SITE_MAP.md`, `app/_components/CaseCheckList.tsx`, `app/_components/CaseStrategySection.tsx`, `app/_components/FillFromCase.tsx`, `app/_components/FormBlanks.tsx`, `app/_components/ReadMore.tsx`, `app/_components/StrategyPanel.tsx`, `app/_components/useCaseCheck.ts`, `app/api/case/review/route.ts`, `app/builder/_components/CaseReviewPanel.tsx`, `app/builder/_components/IntelligenceOverviewPanel.tsx`, `app/builder/_components/StageAnswerPanel.tsx`, `app/builder/_flow/ResultsBlocks.tsx`, `app/builder/page.tsx`, `app/cases/[id]/layout.tsx`, `app/cases/[id]/page.tsx`, `app/cases/_components/CaseHomeContext.tsx`, `app/forms/FormsWorkspace.tsx`, `package.json`, `scripts/verification/noticeGateList.ts`, `scripts/verification/runMutationTests.ts`, `scripts/verification/verifyCaseReview.ts`, `scripts/verification/verifyCaseWords.ts`, `scripts/verification/verifyEvidenceRecord.ts`, `scripts/verification/verifyFilledFormReachable.ts`, `scripts/verification/verifyStrategy.ts`, `scripts/verification/verifyTermsExplained.ts`, `scripts/verification/verifyUiFaults.ts`, `src/lib/case-system/caseFile/stepDeadlines.ts`, `src/lib/case-system/caseReview/caseCheck.ts`, `src/lib/case-system/caseReview/caseCheckOfCase.ts`, `src/lib/case-system/caseReview/caseReview.ts`, `src/lib/case-system/caseReview/runCaseReview.ts`, `src/lib/case-system/copy/caseWords.ts`, `src/lib/case-system/evidence/evidenceRecord.ts`, `src/lib/case-system/policy/switches.ts`.


## The change

- The files above.
- `tests/browser/acceptance/rules.ts` "(main) one filled button" on every screen the live run reads (screenRows), measured as drawn
  (small-claims-journeys.spec.ts: visible, solid dark or green fill, white words); and two named rows: the Overview's one filled button
  is "Go to your next step", page 2's "Yes, this is right" (journeyRows.ts plans all three).
- `scripts/verification/verifyUiFaults.ts` (j): no pressed choice filled in app/; the Overview's one filled control; the card, the bar,
  the strategy section, the Forms cards and the shared suggestion draw none; page 2's results one. `verifyAcceptanceRules.ts`: the rule.
- `scripts/verification/verifyCaseCheck.ts` (bar): no filled button in the bar (first commit).

## Found by the batch live run (21 Dec 2026, 50881388642 desktop, 50881392920 phone)

The first live run with every Part 5 PR together counted 2 or 3 filled buttons on the Overview and page 2 of every story. The
list of files the check named missed these, each now outlined (`border border-[#2f7d67] bg-white`, green words):

1. `app/builder/_components/CaseReviewPanel.tsx:90` "Check my case file" (Overview), and `:138` its "Done".
2. `app/_components/CaseCheckList.tsx:54` "Done" (Overview).
3. `app/builder/_flow/ResultsBlocks.tsx:218` and `app/builder/page.tsx:2450` "Open your case page" (page 2's "What you
   can do next"; this PR had made it the one filled button of the results, wrongly: page 2's one is "Yes, this is right").
4. `app/builder/_components/StageConfirmation.tsx:176` the step suggestion's Yes and `:240` "Use this" (Overview).
5. `app/_components/FilledForm.tsx:115` the filled form's download (Overview and page 2).

The check (`scripts/verification/verifyUiFaults.ts` (j)) now follows each screen through the components it draws ("<Name"),
from `app/cases/[id]/page.tsx` (the Overview) and from page 2's `CaseTogether.tsx`, `StageAnswerPanel.tsx` and
`ResultsBlocks.tsx`: every filled control found must be the screen's one. Proven failing on the code before (it lists 1-5).
The live run names a filled button with no words by its test id or its opening tag (it saw one only as "BUTTON").

## Not covered yet

- Live rows: "(main) one filled button" on every screen of T1-T5, and the two named rows, owed when credit is back.

## Owner

The live rule (`tests/browser/acceptance/rules.ts` oneFilledButton) for what a screen shows; each screen's file for its one button.

## How searched

grep -rnE "bg-\[#(2f7d67|10231f|16302b)\][^\"]*text-white|text-white[^\"]*bg-\[#(2f7d67|10231f|16302b)\]" app (every filled control,
counted per file: about 100 in 45 files); grep -rn "aria-pressed:bg-\[#2f7d67\]" app (12 in 6 files); grep -rn "<UseSuggestion" app
(each caller's className); grep -rn "<header|<nav|<footer" app (no filled button in the site's header, nav or footer); the case tabs'
active style (underline, not a fill).
