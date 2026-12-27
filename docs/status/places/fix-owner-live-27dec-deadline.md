# Places list: the owner's live tests of 27 Dec 2026, part 3 (item 4: deadlines, one owner; item 6: the count's working, the intake's top)

## The fact

- Once a step's own counted time has ended (the map's `whenTimeRunsOut`; today the Small Claims defence, r. 9.01), every place says it ended, on the deadline engine's day, and nothing says it is still running:
  - the next-step card says first "The 20 days to serve and file a defence ended on Monday, November 23, 2026." (the map's count and words, the engine's day), then what can still be done, in the official words with their sources: the Small Claims guide's "You can try to file your defence after the 20-day period expires. The court office will accept your defence for filing as long as you have not been noted in default." and r. 11.05 (1);
  - the full answer's "Where things stand" of the running step ("... the 20 days to deliver a defence have not run out") is not shown once that day has passed;
  - after "Open this step" (the case moves to the missed-defence step, which has no deadline of its own), the ended deadline still shows on the Overview, the Timeline and the Case file;
  - the AI answer (the law assistant and the strategy route) is given the counted deadline and whether its day has passed, not only the step line.
- Applies to every story at a step with `whenTimeRunsOut`, and to the step it leads to: four links, all for the person being sued or answering. Small Claims defence ([src/lib/case-system/stage-map/stageMap.ts:1687](src/lib/case-system/stage-map/stageMap.ts#L1687)), Civil defence and lien defence ([src/lib/case-system/stage-map/civilStages.ts:3749](src/lib/case-system/stage-map/civilStages.ts#L3749), [src/lib/case-system/stage-map/civilStages.ts:3692](src/lib/case-system/stage-map/civilStages.ts#L3692)), Family answer ([src/lib/case-system/stage-map/familyStages.ts:2477](src/lib/case-system/stage-map/familyStages.ts#L2477)). Each gets the ended sentence and keeps its deadline after "Open this step"; only the Small Claims link has quoted rules for what can still be done. Civil and Family quotes are not drafted: said, not filled (the card shows the ended sentence alone there).

- Item 6 (a): "Count my deadline" shows its working open for every counted deadline, not only one counted from the day it happened: "Counted from Monday, November 2, 2026 (the day of being served with the claim): your last day is Monday, November 23, 2026." (the approved "Counted from" shape; the day counted from named in the map's own countFrom words).
- Item 6 (b): page 1 of the intake opens with its top in view and stays there while the page fills in, until the person scrolls.

## Every place

Stored:
- [src/lib/case-system/stage-map/stageMap.ts:242](src/lib/case-system/stage-map/stageMap.ts#L242) `whenTimeRunsOut` (the link, its count and words); a new `stillPossible` list of quoted rules on it.
- [src/lib/case-system/stage-map/citations.ts:286](src/lib/case-system/stage-map/citations.ts#L286) the quoted rules (new: the guide's late-defence sentences, r. 11.05 (1)); [src/lib/case-system/stage-map/citations.ts:115](src/lib/case-system/stage-map/citations.ts#L115) the guide's official page and name (new source id `guide-replying-to-a-claim`, the corpus file already saved).
- [src/lib/content-library/nextStepPractical.ts:115](src/lib/content-library/nextStepPractical.ts#L115) SOURCE_SAVED_ON: the guide's checked date.
- The served day: the case's `dateAnswers` (casePosition), read through caseDateAnswers. Unchanged.

Worked out:
- [src/lib/case-system/stage-map/timeRanOut.ts:63](src/lib/case-system/stage-map/timeRanOut.ts#L63) timeRanOutFacts (gains `stillPossible`); [src/lib/case-system/stage-map/timeRanOut.ts:90](src/lib/case-system/stage-map/timeRanOut.ts#L90) beside timeRanOutLine, a new timeEndedLine (the card's first sentence).
- [src/lib/case-system/copy/flowCopy.ts:717](src/lib/case-system/copy/flowCopy.ts#L717) beside TIME_RAN_OUT_DATES, the new TIME_ENDED words.
- [src/lib/case-system/caseFile/stepDeadlines.ts:43](src/lib/case-system/caseFile/stepDeadlines.ts#L43) stepLimits: the one list of a step's deadlines every page counts; at the step a running time leads to, it also holds that running step's own deadline.
- [src/lib/case-system/caseRecord.ts:276](src/lib/case-system/caseRecord.ts#L276) caseFactsText: the counted deadlines, for the AI.

Shown:
- [app/builder/_components/StageAnswerPanel.tsx:656](app/builder/_components/StageAnswerPanel.tsx#L656) the next-step card (the ended line and the quotes first); [app/builder/_components/StageAnswerPanel.tsx:967](app/builder/_components/StageAnswerPanel.tsx#L967) AnswerView, called at [app/builder/_components/StageAnswerPanel.tsx:2439](app/builder/_components/StageAnswerPanel.tsx#L2439) (the full answer under the card: "Where things stand" left out once the day has passed).
- Through stepLimits, unchanged files: [app/cases/_components/CaseFactsPanel.tsx:28](app/cases/_components/CaseFactsPanel.tsx#L28) (the Overview), [app/cases/[id]/case-file/page.tsx:105](app/cases/[id]/case-file/page.tsx#L105) (the Case file), [app/api/workspace/organisation/route.ts:470](app/api/workspace/organisation/route.ts#L470) (the Timeline), [app/_components/UpcomingDeadlines.tsx:21](app/_components/UpcomingDeadlines.tsx#L21) (upcoming only: a passed day is left out there, as before), [app/cases/_components/casePractical.ts:57](app/cases/_components/casePractical.ts#L57) (stageAfterTimeRanOut: the step reached has no link of its own, so it is not moved again).
- Given to the AI: [app/api/assistant/law/route.ts:127](app/api/assistant/law/route.ts#L127) and [app/api/case/strategy/route.ts:80](app/api/case/strategy/route.ts#L80) (caseFactsText).

Count: 10 changed places (the nine files above and the suite, test:time-ran-out); 5 unchanged places that read stepLimits; 3 unchanged map links (Civil, Family) that gain the ended sentence through timeEndedLine.

Item 6:
- [src/lib/case-system/caseFile/stepDeadlines.ts:112](src/lib/case-system/caseFile/stepDeadlines.ts#L112) stepCountWorking (new): the presumed deadline's story event (stepCountedFrom, unchanged), else the first counted deadline's day and last day; shown at [app/builder/_components/StageAnswerPanel.tsx:2424](app/builder/_components/StageAnswerPanel.tsx#L2424) (computed at [app/builder/_components/StageAnswerPanel.tsx:1779](app/builder/_components/StageAnswerPanel.tsx#L1779)). The card's own "Counted from" under a presumed deadline keeps stepCountedFrom. Words: [app/_components/CountedFrom.tsx](app/_components/CountedFrom.tsx) and flowCopy.ts COUNTED_FROM, unchanged.
- [app/builder/_flow/CaseQuestions.tsx:120](app/builder/_flow/CaseQuestions.tsx#L120): page 1's top kept in view for SETTLE_MS, the same keeping an addressed box (#q-...) already had; the person's own scroll, touch, click or key ends it. [app/builder/page.tsx:476](app/builder/page.tsx#L476) (the window's top when the Small Claims mode changes) is unchanged; the keeping brings page 1 back after it.

## Owner

- Item 6: the count's working, caseFile/stepDeadlines.ts stepCountWorking; page 1's opening, CaseQuestions.tsx.
- The count and what it is for: the stage map (`whenTimeRunsOut`, the deadline). The day: the deadline engine (computedDeadlinesFor). Whether it has passed: limitPassedState / passedOn. The words: copy/flowCopy.ts. The deadlines a page lists: caseFile/stepDeadlines.ts stepLimits.

## How searched

- `grep -rn "Count my deadline\|stage-answer-dates-working-shown\|CountedFromLine" app src`: the dates box is the one place the count's working shows after the button.
- `grep -rn "scrollIntoView\|scrollTo(" app/builder`: CaseQuestions.tsx (page 1) and builder/page.tsx (the window's top).

- `grep -rn "have not run out" app src`: the map's description of the running step and the published answer's "Where things stand" (stageAnswers.published.json); the saved live case B holds neither.
- `grep -rn "stageAfterTimeRanOut\|TIME_RAN_OUT_DATES\|timeRanOutLine" app src`: the card, casePractical.ts, timeRanOut.ts.
- `grep -rn "caseDeadlinesShown(\|caseTimelineDeadlines(\|caseDeadlines(\|countedStepDeadlines(\|upcomingCaseDeadlines(\|stepLimits(" app src`: every page's deadlines come through stepLimits.
- `grep -rn "caseStageLine\|caseFactsText" app src`: the two AI routes.
- `grep -rn "whatsHappening\|Where things stand" app src`: AnswerView is the one screen showing it (VerifiedServingPanel shows another block).
- Live case B rebuilt (S/live27): at the running step the Overview lists November 23, 2026 (passed); at the missed-defence step it listed nothing.
