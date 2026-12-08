# Places: fix/b1-step-words (Round 22 B1: "Where you are", one wording on every page)

## The fact

The step the case is at, in words. The owner's Chrome run on #705 (comment 7530260014, 8 Dec 2026) saw three wordings in
every story: page 2 "Where you are: Starting your claim, not filed yet", the case and Forms pages "Where the case is:
Starting a case" and "Stage recorded: I have not filed anything yet" (stories 1, Civil, Family); "the 20 days ... have
passed" against "Served and responding" / "I was served and need to respond" (5, 17, 24, 14); "Stage recorded: They are
suing me back ..." against the counted line (26). This branch also carries the step's OWN-WAY counter (its places table is
docs/status/places/test-step-own-way-counter.md, all 150 places; this list names the ones this PR changes).

## Every place

From the screen to the line (git grep of each quoted wording on origin/main 629aa4eb):

| Words on screen (Chrome) | Page | Produced by |
|---|---|---|
| "Starting your claim, not filed yet" | page 2 | app/builder/_components/StageAnswerPanel.tsx:681 `summary.title` (stageMap.ts:894) |
| "the 20 days to serve and file a defence have passed ..." | page 2 | app/builder/_components/StageAnswerPanel.tsx:675 `timeRanOutLine` (lower case) |
| "Served with a claim, time to defend still running" (14, no served date) | page 2 | app/builder/_components/StageAnswerPanel.tsx:681 `summary.title` (stageMap.ts:1702) |
| "Where the case is: Starting a case" / "Served and responding" | case page, Forms tab | app/cases/_components/CaseFilePanel.tsx:85 `BROAD` (:67), the saved stage slot in its own words |
| "Where the case is: <step> (suggested ...)" | case page, Forms tab | app/cases/_components/CaseFilePanel.tsx:158 (stageLine ?? stepWordsWithoutDates ?? title) |
| "Stage recorded: I have not filed anything yet" / "I was served and need to respond" / "They are suing me back ..." | case page, page 2 | app/builder/_components/StageConfirmation.tsx:117, :133 (`STAGE_OPTIONS` labels :35-43, the start answer's words) |
| "now: <step>" | case header | app/cases/[id]/layout.tsx:297 (caseStageLine ?? situationLineParts.step) |
| "now: <step>" | Forms page top line | app/forms/FormsWorkspace.tsx:905 |
| "Current stage" | case page overview | app/builder/_components/IntelligenceOverviewPanel.tsx:80, :148 (stageWords from app/cases/[id]/page.tsx:406) |
| "Court stage" | dashboard | app/dashboard/page.tsx:89-96 |
| "Where the case is" | printable case file | app/cases/[id]/case-file/page.tsx:189-192 |

Labels for the one fact: "Where you are" (StageAnswerPanel.tsx:675, :681), "Where the case is" (CaseFilePanel.tsx:38,
case-file/page.tsx:189, IntelligenceOverviewPanel.tsx:80, dashboard/page.tsx:96, ChangeAnswer.tsx:41, CaseFactsPanel.tsx:29-31),
"Stage recorded" (StageConfirmation.tsx:117, :133), "Current stage", "Court stage", "now:".

## Owner

src/lib/case-system/caseStep.ts: `stepWords(stepId, countedLine)` (the wording of a step) and `caseStageWords(master,
courtPath)` (the step every page stands on, stepOfCase, in those words); `STEP_LABEL` ("Where you are"). Rendered only by
app/_components/StepWords.tsx.

## How searched

git grep -F of each wording Chrome quoted ("Starting your claim, not filed yet", "Starting a case", "I have not filed
anything yet", "Served and responding", "I was served and need to respond", "Where the case is", "Stage recorded",
"Where you are", "Starting your claim, not issued yet", "Deciding whether and where to sue", "Served with a claim, time to
defend still running") over app/ and src/; grep `data-fact="step"`; grep `caseStageWords(`, `caseStageLine(`,
`stepWordsWithoutDates(`, `situationLineParts(`; the step's places table (150 rows) for every display row.

## Found, not fixed here (and why)

- app/builder/_components/StageAnswerPanel.tsx:1931-1937 (places table row 60): the card heading "Your step: <the step's
  question>" / "Suggested step:", a second naming of the step on page 2 (Chrome, story C: "Your step: I have a trial date ..."
  beside "Where you are: Trial scheduled"). It is the card's heading and step chooser, not a "Where you are" line; listed for the
  owner rather than changed here.
- src/lib/case-system/caseStep.ts caseStepFor: a served defendant whose stage is not yet saved (page 2 saves it) gets no
  step from stepOfCase (suggestedStageFor with no confirmed stage returns none), so before page 2 the case page says the
  broad stage ("Responding to a case") while page 2 names the step. Run: stepOfCase on a served start answer with no
  position = "", with position.confirmedStage "responding" = "defendant:served-defence-period-running". Next PR of this fact.
- app/dashboard/page.tsx:52 (places table row 135): which cases get a deadline reminder still reads the raw settled stage.
  Not a wording of the step; listed for the step's next PR.
- app/builder/_components/StageAnswerPanel.tsx:1530-1539 (places table row 28): page 2's card still orders its own
  suggestion when nothing is chosen, a copy of suggestedStepForCase. Its WORDS now come from StepWords; which step it
  stands on is the same rule only while the copy agrees. Next PR of this fact.
- app/_components/SituationQuestions.tsx:228 (row 91): the page 1 / page 2 top line stands on the start answer's step,
  not the saved case's (story C's stale "Settlement conference scheduled" after the switch): B4.
- app/builder/_components/IntelligenceOverviewPanel.tsx:394 (row 85): with no step at all, the AI analysis's stage words
  (displayStage). Rare (no step means no start answers); listed.

## Files changed

- src/lib/case-system/caseStep.ts (stepWords, savedStageWords, STEP_LABEL; caseStageWords stands on stepOfCase)
- src/lib/case-system/stage-map/timeRanOut.ts (countedStepLine: the counted line in one form, page 2 and the case pages)
- app/_components/StepWords.tsx (new: the one display piece)
- app/builder/_components/StageAnswerPanel.tsx (page 2's "Where you are")
- app/cases/_components/CaseFilePanel.tsx (case page and Forms tab list; its BROAD table deleted)
- app/builder/_components/StageConfirmation.tsx ("Stage recorded:" gone; the step line in StepWords)
- app/cases/[id]/layout.tsx (case header "now:")
- app/forms/FormsWorkspace.tsx (Forms page top line)
- app/_components/SituationQuestions.tsx (page 1 / page 2 top line's step words)
- app/builder/_components/IntelligenceOverviewPanel.tsx ("Current stage" row: STEP_LABEL, StepWords)
- app/cases/[id]/case-file/page.tsx (printable)
- app/cases/[id]/page.tsx (passes the step to StageConfirmation and the overview)
- app/builder/page.tsx (Civil/Family: the card's shown step to the stage line and overview)
- app/_components/ChangeAnswer.tsx (the review's label for the step)
- app/cases/_components/CaseTimeline.tsx, app/cases/[id]/timeline/page.tsx (Timeline: "Your step" was its own title + counted line; now
  StepWords under STEP_LABEL. Found by test:time-ran-out's wiring list, not by the first search: row 87)
- scripts/verification/verifyTimeRanOut.ts, verifySideOneOwner.ts (pinned code rewritten as the property; side counts lowered: 5 -> 3, 2 -> 0)
- app/dashboard/page.tsx (correction 2 of 8 Dec 2026: the card's "Court stage" is StepWords on the saved case; its read adds
  the step's parts as the owner declares them, caseStep.ts STEP_READ_SELECT / stepReadOf: the whole intake checkpoint and the
  case picture, in place of six checkpoint field paths. JSON paths read: 13 -> 6 on the dashboard (+1 in caseStep.ts). Not
  measured on production data: none exists before A2I.) NOT EXACT YET (everywhere review of #710): stepOfCase also reads
  intakeData (the story and the notice step, caseRecord.ts:154) and intakeFacts (the side, caseFile.ts:370), which
  STEP_READ_KEYS does not hold, so a suggested step on the dashboard can still differ from the case page's. Next on this branch.
- scripts/verification/screensReadRecordAllowed.json, caseFileGuardAllowed.json (3 stale entries deleted: copies removed)
- scripts/verification/verifyStepOneOwner.ts (section 5: the guard; ceiling 71 -> 68)
- docs/status/places/test-step-own-way-counter.md (rows 72, 78, 80 now CALLS)

File count of src/lib/case-system: unchanged (the new component is in app/; no file under src/lib/case-system is added).
