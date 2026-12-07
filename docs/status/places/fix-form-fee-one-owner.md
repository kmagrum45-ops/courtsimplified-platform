# Places list: fix/form-fee-one-owner (the form and the fee)

Round 20, stream a3, fact 1 (form and fee together, one PR). Branch `fix/form-fee-one-owner`, from main b96a4fcf. The fact is
"which official form(s) the person's step takes, and what filing it costs". The longer drafts are `fact-form.md` (108 places)
and `fact-fee.md` (116 places); this branch re-checked their owner names by grep (below) and moves the places that matter to
the person on screen. No form number, fee amount, library entry or form/fee data is written or changed (hard rules 2 and 4).

## Owner

- Which form(s) a step takes, and which fee(s): `src/lib/content-library/nextStepPractical.ts` `STEP_PRACTICAL` through
  `practicalFor`. Amounts: `FEE_LIST` / `FEES`. Title and links: `forms/officialFormLink.ts` `officialFormFor`.
  Shown by one renderer, `app/_components/NextStepPractical.tsx`, with `data-fact="form"` and `data-fact="fee"` on every
  element that renders a form number or a fee.
- The time-ran-out rule (Form 18B and its $194 fee are only for the time to defend) lives in `practicalFor`
  (`timing.timeRanOut`), not in the screen.
- Which filled form page 2 offers ("Your forms"): the forms of the step page 2 shows that the person's side files and the site
  has a map for (`scResults.ts` `flowFormOfStep`); never the side alone.

## Every place

Each entry is a site file this branch changes and its first site (file:line, main b96a4fcf).

- app/_components/NextStepPractical.tsx:41 (and :43, :99) `ONLY_WHILE_TIME_RUNS` / `FEES_ONLY_WHILE_TIME_RUNS`: form and fee logic in the screen; `data-fact` on the form and fee elements (:107, :144, :173, :194, :204).
- src/lib/content-library/nextStepPractical.ts:2906 `practicalFor`: the owner; takes `timeRanOut` (forms, fees and lead forms).
- app/builder/_components/StageAnswerPanel.tsx:606 (its own `practicalFor` call), :878 and :1032 `FormsNamedHere` (a second way of choosing forms, read out of the published words), :884 `officialFormsNamedIn`.
- app/cases/[id]/forms/page.tsx:45 (its own `practicalFor` call, with no time-ran-out), :101 and :111 (`FormsNamedHere`, "Named in your next step").
- app/_components/FormsNamedHere.tsx:24 (the second choice itself; its last mount is the older blocks card, not reached).
- app/builder/_flow/CaseTogether.tsx:162 `flowForm(record)`: the filled form page 2 offers, by side only.
- src/lib/case-system/results/scResults.ts:136 `flowForm`.
- app/builder/page.tsx:2029 `<TogetherForms />`: given the step page 2 shows (`scV2ShownStep`).
- app/forms/FormsWorkspace.tsx:1297 each catalogue card (data-fact="form").
- app/builder/_flow/ResultsBlocks.tsx:62 the own-claim box's fee line (`data-fact="fee"`).
- app/builder/_components/NextStepsCard.tsx:45 and app/cases/[id]/page.tsx:327 (the older blocks card and its unreachable else branch): deleted.
- src/lib/case-system/caseFile/stepDeadlines.ts:23 `CountedDeadline`: carries `statutory` so the Forms tab counts time-ran-out the way the card does.
- app/cases/[id]/layout.tsx:248 the case layout's gate (`guidanceIsCurrent`): every Small Claims case tab, the Forms tab included, showed "Your information is confirmed ... Show my next step" after page 2 had been shown, because the two pages never write guidanceInputRevision. Now `caseGuidanceReady` (src/lib/case-system/intakeReview.ts:439): Small Claims needs only the confirmed information.
- app/api/cases/events/route.ts:382, app/api/cases/form-applicability/route.ts:230 and :232, app/api/workspace/organisation/route.ts:545: the same gate on the API side (`withConfirmedGuidance` asked a Small Claims case for saved analysis the two pages never write; 409 on the case page); now `noAnalysisFor: stepFromRecordOnly`, the rule the stage-answer route already used.
- app/forms/FormsWorkspace.tsx:518 and :879, app/dashboard/page.tsx:105-125: `guidanceIsCurrent` -> `caseGuidanceReady`.
- app/builder/_components/StageAnswerPanel.tsx:634 and :1335-1380: the time-ran-out sentence list and the 14B clause moved to `leadFormWords` (nextStepPractical.ts).
- src/lib/case-system/results/ownClaimStep.ts:86, src/lib/case-system/copy/flowCopy.ts:91, app/builder/_flow/ResultsBlocks.tsx:62: the answer fee and its form from the plaintiff's step.
- app/cases/_components/CaseFactsPanel.tsx (new), app/cases/[id]/page.tsx:212 and app/cases/[id]/forms/page.tsx: "What we have so far" is one component drawn by the case page and the Forms tab (the Forms tab showed neither amount nor other party once its gate opened).
- app/forms/FormsWorkspace.tsx:1297: catalogue cards carry data-catalogue-form, not data-fact="form" (data-fact marks only the person's own step forms).
- src/lib/case-system/caseFile/stepPractical.ts (new), src/lib/case-system/caseFile/src/lib/case-system/caseFile/aiContext/form.ts:11 and src/lib/case-system/caseFile/aiContext/fee.ts:11: the AI context builder carries the form and the fee, READ from practicalFor for the case file's step, court and side (CARRIES true; aiContextCarries.json 2 to 4).
- scripts/verification/verifyFormOneOwner.ts (new), tests/browser/acceptance/small-claims-journeys.spec.ts (rule F).

## How searched

- Owner names and callers in `app/` and `src/` (`.ts`, `.tsx`), main b96a4fcf: `practicalFor(` (7 callers outside the owner:
  StageAnswerPanel:606, forms/page:45, NextStepPractical:93, lawAdvice:77, ownClaimStep:68 and :88, nextStepCardInventory:241),
  `flowForm` (3), `FormsNamedHere` (6 mounts and imports), `officialFormsNamedIn` (4), `formNumbersNamedIn` (2), `FILED_BY` and
  `filledFormFor` (3), `FEES_ONLY_WHILE_TIME_RUNS` / `ONLY_WHILE_TIME_RUNS` (2 files), `respondingDocumentTitle` /
  `startingDocumentTitle` (4), `officialFormFor(` (9).
- The words the person sees: "The form", "What it costs", "Forms for your next step", "Forms for this step", "Forms named in
  this step", "Named in your next step", "Your forms", "Form 7A", "Form 9A", "filled from your case", "Needs review", "Saved to
  your case".
- The owner's Chrome reports (issues 671, 673) for the Forms page rows: every Small Claims story reads "no forms list and no
  fee" there while page 2 shows them.

## Rows (the guard counts the rows whose state is STILL OWN-WAY)

| Row | State | Detail |
|---|---|---|
| 1 | MOVED (form/fee part 1) | StageAnswerPanel's "Forms for this step" fallback read out of the step's words (`FormsNamedHere`): the card's forms are the owner's or "not covered yet" |
| 2 | MOVED (form/fee part 1) | StageAnswerPanel's "Forms named in this step" over every answer section (listed the other side's Defence to the person suing) |
| 3 | MOVED (form/fee part 1) | StageAnswerPanel's "doesn't list the form" test read forms out of the words |
| 4 | MOVED (form/fee part 1) | The Forms tab's "Named in your next step" fallback from every answer section |
| 5 | MOVED (form/fee part 1) | The Forms tab's own `practicalFor` call without the time-ran-out the card has |
| 6 | MOVED (form/fee part 1) | Form 18B and the $194 notice fee dropped in the screen (`NextStepPractical`) instead of the owner; the lead forms and the Forms tab now agree |
| 7 | MOVED (form/fee part 1) | Page 2's filled form chosen by side only (`flowForm`): now the step's forms that the side files and the site has a map for |
| 8 | MOVED (form/fee part 1) | `NextStepsCard` -> `FormsNamedHere` (older blocks, reached only for a court that is none of the three, which cannot exist: StagePathway has three values): both components and the dead branch deleted; the content file nextSteps.ts is kept |
| 9 | MOVED (form/fee part 1) | The Forms tab's filled form offered by side only (`FILED_BY`, `filledFormFor` at `FormsWorkspace.tsx:1428`): now only for a form of the step's own forms (`leadForms`, from practicalFor); the side only decides whether the site fills it for this person |
| 10 | STILL OWN-WAY | The Forms tab's "Check which forms apply" (database rows by the coarse stage; asks again; `form-applicability` route): no longer drawn for Small Claims (the step's forms are the map's; the questions it re-asked and lost on reload are gone there); Civil and Family keep it, moved to Job 6 |
| 11 | STILL OWN-WAY | Draft titles by court and side (`startingDocumentTitle`, `respondingDocumentTitle`; testing preview only) |
| 12 | STILL OWN-WAY | Older engines that choose forms (`civilFormRoutingEngine`, `familyFormRoutingEngine`, `smallClaimsIntelligenceEngine.buildAuthoritativeRequiredForms`) |
| 13 | STILL OWN-WAY | The Family financial statement chosen a second time (`childSupportDraftEngine`, `ChildSupportIntake`) |
| 14 | STILL OWN-WAY | The published answers' own words naming forms and fees (the card's lead paragraph; 52 steps in `stepFormsNamedPending.json`; `stageAnswers.published.json`) |
| 15 | STILL OWN-WAY | `/legal-principles`, claim pages, guides and glossary wording forms and fees for steps in their own words |
| 16 | STILL OWN-WAY | The law chat's checked answer can name a form or fee outside the map |
| 17 | STILL OWN-WAY | `lawAdvice.ts` keeps a law-map fee entry by amount only, not by step and side |
| 18 | STILL OWN-WAY | The fee-sentence pattern copied three times (`sideOwnSentences.ts`, `verifyNextStepCard.ts`, `rules.ts`) |
| 19 | STILL OWN-WAY | `court-fees.json` and `proceduralStages.ts` hold the fee list again as prose |
| 22 | MOVED (form/fee part 1) | The case layout's gate asked Small Claims for AI-style "current guidance" that its rule-built pages never write: every case tab, the Forms tab included, was the gate (`caseGuidanceReady`) |
| 23 | STILL OWN-WAY | Family motion to change: Forms 15, 15B, 15C, 15D written in `app/builder/_components/motionToChange.ts:59-85` and shown by MotionToChangeRoute: moved to Job 6 (Family; the lines are legal wording and need the owner's review, so not changed here) |
| 24 | MOVED (form/fee part 1) | The second copy of the time-ran-out rule in StageAnswerPanel (`SENTENCES_ONLY_WHILE_TIME_RUNS`) and its "Form 14B for a mortgage action" edit of the lead: now `leadFormWords` in nextStepPractical.ts |
| 25 | MOVED (form/fee part 1) | The own-claim box's answer fee picked by id (`FEES["sc-defence"]`) and "(Form 9A)" typed in the copy: now the plaintiff's step's own form and fee through practicalFor (no value changed) |
| 26 | MOVED (form/fee part 1) | The Forms tab's catalogue gate (`FormsWorkspace.tsx` forms-intake-gate and the applicability load) and the dashboard's: now `caseGuidanceReady` |
| 20 | THROUGH THE OWNER | The next-step card on page 2, the case page and the Forms tab (one renderer, `NextStepPractical`) |
| 21 | THROUGH THE OWNER | Page 2's own-claim box (`ownClaimStep.ts` -> `practicalFor`) |
