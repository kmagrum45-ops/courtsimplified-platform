# Places list: form

Read-only search of the code on branch `docs/places-lists` (main at 919e1286), 4 Dec 2026. Nothing on the site was
changed. Nothing here was looked at on a live screen: every "shown" place is from the code, and every disagreement is
NOT PROVEN on screen until a live run shows it.

## The fact

Which official court form the person's next step takes, for their court (Small Claims, Civil, Family) and their side
(the person suing or the person sued), for example Small Claims Form 7A (Plaintiff's Claim), 9A (Defence), 10A
(Defendant's Claim), 15A (Notice of Motion); civil Form 18A (Statement of Defence); Family Form 10 (Answer). The fact
has four parts, and this list covers all four:

- which form numbers a step takes (the choice);
- the form's title, and its PDF and Word links (from the official Ontario Court Forms site);
- the form filled in from the case (the filled PDF);
- whether a form is marked "needs review".

CLAUDE.md s. 2a: the form comes only from the stage map and `nextStepPractical.ts`; no other store of procedure may be
shown.

## Every place

**108 places in all: 39 stored, 26 worked out, 37 shown, 6 given to the AI.**
Court: SC = Small Claims, CV = Civil, FA = Family. Side: S = person suing, R = person sued, both = either.

### Stored

The one owner:

1. `src/lib/content-library/nextStepPractical.ts:1486` `STEP_PRACTICAL`: every step's form numbers, 148 steps (SC
   `:1488`-`:1553`, CV `:1558`-`:1621`, FA `:1624`-`:1682`). All courts, both sides. **The one owner of the choice.**
2. `nextStepPractical.ts:75` `onlyFor`: on an either-side step, a form only one side files (e.g. `:1539`
   `both:filed-in-wrong-place` keeps 9A for the person sued). SC/CV/FA.
3. `nextStepPractical.ts:1431` `CLAIM_AFTER_NOTICE`: the form that starts the case after a notice (CV 14A, SC 7A). S.
4. `nextStepPractical.ts:1840` `FAMILY_FORM_NEEDS`: FA Forms 13, 13.1, 35.1 and the claim each needs (folded when the
   story names no such claim).
5. `nextStepPractical.ts:2831` `MARRIED_ONLY_FAMILY_FORMS`: FA 8A, 13B, 13C, 25A, 36, 36A, 36B, hidden for someone
   recorded as never married.
6. `nextStepPractical.ts:2484` `MOVING_PARTY_FORMS`: SC 15A, CV 37A, FA 14, put last for the person responding on a
   "both" step.
7. `nextStepPractical.ts:3020`: SC Form 10A added to the catalogue's leads as "Optional: your own claim" on any step
   whose fees include `sc-defendants-claim-if`. R.
8. `nextStepPractical.ts:287`-`:288` `CARD_TEXT.formsIfClaimed` and `formsSource` ("From the official Ontario Court
   Forms site. Check the version date there before you file.").

Form titles and links:

9. `src/lib/content-library/forms/officialFormLinks.json` (430 forms: title, version date, PDF and Word link, fetched
   2026-10-04), read at `forms/officialFormLink.ts:28`. **The one owner of titles and links.**
10. `src/lib/content-library/forms/formRuleIndex.json` (the regulations' tables of forms, 430 forms, with rule quotes),
    read at `forms/formGuide.ts:31` and `:89`.
11. `src/lib/content-library/forms/formSummaries.json` (one plain sentence per form), read at `forms/formSummaries.ts:11`.
12. `docs/sources/corpus/small-claims-forms-table.txt`, read at `src/lib/content-library/smallClaimsForms.ts:43`: a
    third SC list of numbers and titles. Read only by scripts (`verifyRulesCorpus.ts`), no page.

Other words that name forms for a step (not the owner):

13. `src/lib/content-library/published/stageAnswers.published.json`: the published answers, 126 steps, 1,501 form
    mentions, read at `publishedLibrary.ts:67`. SC/CV/FA. Shown as the step's words, and read by FormsNamedHere (#47).
14. Stage map step words: `src/lib/case-system/stage-map/stageMap.ts` 17 lines (`:1441`, `:1484`, `:1597`, `:1881`,
    `:1936`, `:1984`, `:2044`, `:2115`, `:2345`, `:2387`, `:2388`, `:2396`, `:2455`, `:2490`, `:2519`, `:2548`,
    `:2629`); `civilStages.ts` 91 mentions; `familyStages.ts` 140 mentions (mostly rule quotes and deadline lines).
15. `src/lib/case-system/stage-map/stageSequence.ts`: 51 mentions in "what comes next" sentences (SC `:124`-`:226`, CV
    `:278`-`:347`, FA `:377`-`:476`, `:504`).
16. `src/lib/case-system/stage-map/citations.ts`: 30 mentions in rule quotes (e.g. `:462` `R_15_01_MOTION_FORM`).
17. `scripts/verification/stepFormsNamedPending.json`: 52 steps whose card lead names a form its forms list leaves out,
    waiting for the owner's legal review.
18. `docs/law-map/small-claims.json`: the draft law map, 59 of 274 entries carry a `form` field. SC.
19. `src/lib/content-library/nextSteps.ts:56` `NEXT_STEP_BLOCKS`: the older coarse blocks, 37 mentions. SC/CV/FA.
20. `src/lib/content-library/proceduralStages.ts:224` `PRINCIPLES` (exported `:704`): the /legal-principles cards, 38
    mentions (e.g. `:423` CV start "Form 14A ... 14B for mortgage actions ... 14C ... 14D").
21. Claim kinds' "Procedure notes": `src/lib/case-system/intake/claimTypes.ts` 35 mentions (e.g. `:690` "This kind of
    claim is started with a Plaintiff's Claim (Form 7A)"), `intake/moreClaimTypes/*` (about 200), `civilClaimTypes.ts`
    12, `familyMatterTypes.ts` 26.
22. Topic guides `src/lib/content-library/guides/*.json` (91 mentions in 15 files) and
    `src/lib/content-library/glossary/glossaryEntries.json` (161).

Filled forms:

23. `src/lib/case-system/forms/maps/index.ts:16` `FORM_MAPS` (9 forms: SC 7A, 1A, 9A, 10A, 8A; FA 8, 10, 13, 13.1) and
    `:33` `FILED_BY` (which side files each filled form). No civil map.
24. `docs/sources/forms/*.pdf` (9 official PDFs), read at `src/lib/case-system/forms/officialPdf.ts:28`. Their versions
    match `officialFormLinks.json` today.

Database (catalogue, from `supabase/snapshots/20260822_catalogue_data_snapshot.sql`; production rows not read):

25. `court_form_library` (seed `:220`; corrected by migration `20261004130000_correct_court_form_library.sql`) and its
    views `court_form_master_view` / `court_form_clean_view` (`supabase/migrations/20260823020500_add_case_evidence_storage_bucket.sql:221`, `:255`):
    form number, title, stored PDF and Word paths, `procedure_stage`, `purpose`.
26. `court_forms` (seed `:961`), `forms` (`:1136`), `form_rules` (`:1080`), `small_claims_form_lookup` (`:1499`),
    `civil_form_lookup` (`:64`), `court_form_fields` (`:78`), `court_form_sources` (`:949`), view `family_form_lookup`
    (baseline `:377`): no reader in `app/` or `src/` (only `scripts/forms/scanFormFields.ts` writes `court_form_fields`).
27. `legal_form_mapping_rules` (seed `:1273`): coarse stage ("starting-case", "responding", "already-started",
    "conference", "motion") to a form, read by the Forms tab's "Check which forms apply".
28. `legal_procedure_rules.required_forms` (seed `:1344`; migration `20261014200000_correct_small_claims_procedure_forms.sql`
    fixed SC 1B to 7A and 7A to 9A). Not shown (see #64).
29. `pdf_overlay_fields` (seed `:1491`), the `court-forms` storage bucket (stored blank PDF and Word files), and
    `pdf_form_inventory` (seed `:1435`, admin page only).

Saved with the case:

30. `master_result.formApplicability`: the Forms tab's answers that pick database forms, written at
    `app/api/cases/form-applicability/route.ts:237`.
31. Older engines' form lists saved in `master_result`: `civilFormRouting`, `civilMasterResult`, `civilMasterCase`
    (`src/lib/case-system/orchestration/civilIntakeCanonicalAdapter.ts:321`-`:327`); `familyFormRouting`,
    `familyMasterResult` (`orchestration/familyIntakeCanonicalAdapter.ts:209`-`:214`). CV/FA.
32. `master_result.intakeAnalysis.requiredNextForms` / `notNeededNow` (`app/builder/page.tsx:874`), built at
    `app/builder/_components/CivilIntake.tsx:356`, `familyAnalysis.ts:52`, `builderTypes.ts:332` (SC, from
    `formRecommendations`, now always empty) and `src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts:643`.
33. Saved drafts whose title names a form: `src/lib/case-system/drafts/startingDocumentDraft.ts:27`-`:29` (SC 7A, CV
    14A, FA 8), `respondingDocumentDraft.ts:37`-`:39` (SC 9A, CV 18A, FA 10), `recordDrafts.ts:86` (SC 7A).

Browser copy:

34. The Forms tab's unsaved choices kept in the tab: `app/builder/_components/positionSave.ts:690`
    `saveFormApplicabilityQueued` and `:712` `replayPendingFormApplicability` (pending-save store). No browser copy of
    the step's forms was found.

Hard-coded words naming a form:

35. `src/lib/case-system/copy/flowCopy.ts:91` `OWN_CLAIM_ANSWER_FEE` ("... a defence (Form 9A)"); `:99`
    `FORM_NEEDS_REVIEW`; `:212` `FORM_SUMMARY`.
36. `app/builder/_components/motionToChange.ts:59`-`:60`, `:67`-`:68`, `:80`-`:81`, `:84`-`:85`: FA Forms 15, 15C, 15D,
    15B in the motion-to-change sentences.
37. `src/lib/case-system/family/familyFormsRegistry.ts` (12 mentions, labels for the older family engines) and
    `smallClaimsIntelligenceEngine.ts:238`-`:241` (SC labels).
38. `src/lib/case-system/family/childSupportDraftEngine.ts:253`, `:275`, `:290`, `:453`: FA Form 13 / 13.1 / Form 8 for
    the child support draft.
39. Related, not the next step's form: the papers the person holds, `src/lib/case-system/situation/firstPageForms.ts:10`
    `FIRST_PAGE_FORMS` and `situation.ts:305` `DOCUMENT_OF_PAPERS`.

### Worked out

40. `nextStepPractical.ts:2906` `practicalFor`: the step's forms for this person (other side's left out `:2952`, order
    `:2963`, forms `:2985`, folded forms `:2994`, catalogue leads `:3003`). **The one owner of the choice, worked out.**
41. `nextStepPractical.ts:1455` `claimAfterNotice`: the claim form after a notice step.
42. `nextStepPractical.ts:2838` `withoutDivorceApplication` and `:2821` `isDivorceApplication`, on
    `src/lib/case-system/family/marriedOnly.ts:63` `hidesMarriedOnly`.
43. `nextStepPractical.ts:2875` `practicalKeys` and `:2883` `withoutLines`: a second card leaves out forms the first shows.
44. `forms/officialFormLink.ts:39` `officialFormFor`: title, PDF and Word link for a number.
45. `forms/formGuide.ts:110` `build` / `:137` `FORM_GUIDE`; `:139` `formGuideEntry` (scripts only).
46. `forms/formSummaries.ts:28` `formSummaryFor`; `:20` `normalizeFormNumber`.
47. `forms/formsInText.ts:20` `formNumbersNamedIn`, `:32` `officialFormsNamedIn`, `:63` `relevantToFamilyCase` (`:52`
    `SPECIAL_FAMILY_PROCEEDINGS`): reads form numbers out of any text. **A second way of choosing forms** (see
    Disagreements 1, 2, 4, 6).
48. `forms/caseFormOrder.ts:15` `formKey`, `:20` `leadFormsFirst`, `:47` `formsStageNote`.
49. `forms/formCount.ts:17` `officialFormCount`, `:28` `oneRowPerForm` (the database holds 20F and 20R twice).
50. `app/_components/NextStepPractical.tsx:41` and `:99`: civil Form 18B left off the card once the time to defend has
    run out (only where `timeRanOut` is passed).
51. `app/builder/_components/StageAnswerPanel.tsx:1376` `forThisPerson` (removes "Form 14B for a mortgage action" from
    the lead); `:1334` / `:629` (removes the Form 18B sentence once time ran out).
52. `StageAnswerPanel.tsx:880`: decides the card "doesn't list the form".
53. `app/api/cases/form-applicability/route.ts:146` `procedureStage`, `:190` (`betaProcedureAuthority.ts:293`
    `resolveFormStageSupport`), `:85`/`:191` `questionsForMappings`, `:199` recommendations
    (`betaProcedureAuthority.ts:409` `resolveExactFormMapping`); `src/lib/case-system/forms/applicabilitySuggestions.ts:268`
    `suggestApplicability`. Database choice by coarse stage.
54. `app/forms/FormsWorkspace.tsx:282` `getFormStatus` ("Checked against your case"), `:333`
    `extractUnifiedFormSignals`, `:1522` `applicableStage`.
55. `src/lib/case-system/forms/maps/index.ts:46` `filledFormFor` (by side), `forms/formMap.ts:109` `fillForm`,
    `forms/officialPdf.ts:132` `filledFormPdf`, `forms/formContext.ts:34` `formContextOf`.
56. `src/lib/case-system/results/scResults.ts:136` `flowForm` (SC 7A or 9A by side only) and `:144` `ownClaimOf`.
57. `src/lib/case-system/results/ownClaimStep.ts:68` (forms `:76`, leave-out `:88`): SC own-claim card, through
    `practicalFor`.
58. `src/lib/case-system/results/lawAdvice.ts:77` and `:86`: a law-map entry naming a form is kept only if the step
    lists it.
59. `app/api/generate-form/route.ts:540` `findFormFromCleanView`, `:996` `loadOverlayFields`, `:1217` `postGuidance`:
    the older auto-fill, from the database catalogue.
60. `drafts/respondingDocumentDraft.ts:42` `respondingDocumentTitle`, `drafts/startingDocumentDraft.ts:32`
    `startingDocumentTitle`, `app/builder/_components/respondingSide.ts:104` `respondingDocumentStillDue`, `:62`
    `originatingDocumentRecorded`.
61. Older engines: `src/lib/case-system/civilFormRoutingEngine.ts:166` (run from `civilMasterCaseEngine.ts:634`,
    `civilIntakeCanonicalAdapter.ts:293`); `familyFormRoutingEngine.ts:128` (`familyMasterCaseEngine.ts:371`);
    `familyWorkflowEngine.ts:151`-`:521` `requiredForms`; `smallClaimsIntelligenceEngine.ts:401`
    `buildAuthoritativeRequiredForms` (route `/api/small-claims/analyze`, which no page calls).
62. `src/lib/case-system/intelligence/courtSimplifiedBrain.ts:1196` `buildForms` and `:1251` (a "7A for a responder"
    check), both on a list that is now always empty (#103).
63. `src/lib/case-system/procedureOwnership.ts:27` `FORM_NUMBER`, `:62` `isMapOwnedInstruction`, `:68`
    `isMapOwnedProcedure`: drops model sentences naming a form, used at `groundedCognition.ts:623`, `:648`,
    `understandCase.ts:374`, `:680`, `retrieval/strategy.ts:98`.
64. `app/builder/_components/ProcedureAuthorityDisplay.tsx:25` `getProcedureAuthorityDisplayItems`: reads
    `legal_procedure_rules` through `app/api/rules/procedures/route.ts:63`; carries the guidance only, never
    `required_forms`.
65. Inventories: `src/lib/content-library/nextStepCardInventory.ts:170` `formText` and `:256`-`:263` (the card's form
    lines, for the output guard); `contentInventory.ts:287` (form-guide entries).

### Shown

The next-step card (the owner's words):

66. `app/_components/NextStepPractical.tsx:102`-`:133` "The form(s)": number, official title, PDF and Word links
    (`:107`-`:121`); folded "Only if the case has that kind of claim" `:134`-`:161`; source line `:162`.
67. ...on the Overview and the builder: `app/builder/_components/StageAnswerPanel.tsx:873` (with `timeRanOut`).
68. ...on the Forms tab: `app/cases/[id]/forms/page.tsx:87`-`:96` (no `timeRanOut`, no dates).
69. ...on SC page 2, the own-claim card: `app/builder/_flow/ResultsBlocks.tsx:69`.

The step's own words and the forms read out of them:

70. `StageAnswerPanel.tsx:629` the card's lead paragraph (published words, can name forms).
71. `StageAnswerPanel.tsx:874` "Forms for this step" from "What to do next" when the card has no forms.
72. `StageAnswerPanel.tsx:880`-`:893` "This card doesn't list the form ... for this step yet".
73. `StageAnswerPanel.tsx:998` the full answer's sections (published words) and `:1028` "Forms named in this step" for
    every section.
74. `app/_components/FormsNamedHere.tsx:24`-`:52`: the list itself, "Form N — title", "Official PDF", "Word", and `:51`
    "From the official Ontario Court Forms site...".
75. `app/cases/[id]/forms/page.tsx:98`-`:112` Forms tab "Forms for your next step" / "Named in your next step", from all
    answer sections, when the card has no forms.
76. `app/cases/[id]/page.tsx:327` `NextStepsCard` with `app/builder/_components/NextStepsCard.tsx:45`: the older blocks
    and their forms. In the `else` of `:283`, which covers all three courts, so not reached today.

The Forms tab (`app/forms/FormsWorkspace.tsx`, given the leads at `app/cases/[id]/forms/page.tsx:116`):

77. `:670` catalogue order (step's forms first) and `:1304`-`:1308` the "For your step" / "After the notice" /
    "Optional: your own claim" tag.
78. `:676` and `:936`-`:938` the note about matching forms to the step.
79. `:1059`-`:1101` "Check which forms apply" cards: database form, "Official source verified", "Open PDF" (`:1086`),
    "Try auto-filled version" (`:1099`).
80. `:1318` card title (official site's, else the database's), `:1331`-`:1340` summary and "What the rules say about
    this form", `:1353` "PDF + Word", `:290` status label "Checked against your case".
81. `:1396`-`:1413` "Current official PDF" / "Current official Word file", version and checked date.
82. `:1418`-`:1430` "Form N filled from your case" (`filledFormFor`).
83. `:1434`-`:1438` "Open PDF" (stored copy), `:1440`-`:1460` "Try auto-filled version", `:1463`-`:1467` "Download Word
    Form".
84. `:1121`-`:1143` "Required next forms" and `:1188`-`:1207` "Recommended forms needing review" (from the saved
    analysis fields, #32).
85. `:681` the count of official forms and `:1248` "Showing X of Y forms".
86. `:889`-`:890` the situation line (papers held, related).

SC page 2 (`app/builder/page.tsx:2028`-`:2029`):

87. `app/builder/_flow/CaseTogether.tsx:162`-`:167` "Your forms": filled 7A or 9A (`flowForm`), and `:170`-`:176` filled
    10A with "Needs review" (`:174`).
88. `app/builder/_flow/ResultsBlocks.tsx:62` "... a defence (Form 9A)" fee line on the own-claim card.
89. `ResultsBlocks.tsx:106`-`:110` the law-list lines (only those whose form the step lists).

Drafts and other builder boxes:

90. `app/builder/page.tsx:2403`-`:2416` "Create Statement of Claim draft (Form 14A)", "Create Family Application draft
    (Form 8)", "Create {Defence (Form 9A) | Statement of Defence (Form 18A) | Answer (Form 10)} draft" (testing preview
    only: `formCompletion` is off for real users).
91. `app/cases/[id]/drafts/page.tsx:215`-`:235` the same titles on the Drafts tab.
92. `app/builder/_components/MotionToChangeRoute.tsx:87` and `app/builder/page.tsx:2380`: FA motion-to-change words (#36).
93. `app/builder/_components/ChildSupportIntake.tsx:583` and `:653`-`:655`: FA application form and "Financial
    statement: Form 13 / 13.1".
94. `app/builder/page.tsx:2343`, `:2351` `ProcedureAuthorityDisplay` (database guidance, no form list).
95. Situation line (papers held, related): `src/lib/case-system/situation/situation.ts:266`, shown at
    `app/cases/[id]/layout.tsx:250`, `:302`, `app/_components/SituationQuestions.tsx:216`.

General pages (not the person's case):

96. `app/forms/guide/page.tsx:40` and `app/forms/guide/FormGuideList.tsx:73`-`:85`: every form, summary, rules, PDF/Word.
97. `app/forms/page.tsx:13`: the catalogue without a case.
98. `app/_components/CourtResourcesPanel.tsx:15`, `:27` (count) and the court pages' "Browse ... Forms" links
    (`app/small-claims/page.tsx:68`, `app/civil/page.tsx:96`, `app/family/page.tsx:88`).
99. `app/legal-principles/page.tsx:17`, `:88` (cards from #20); `app/claims/[id]/page.tsx:134`-`:141` "Procedure notes"
    (#21); `app/guides/[id]/page.tsx:41`, `:52` and `app/glossary/GlossaryList.tsx` (#22).

Chat:

100. `app/api/assistant/law/route.ts:163`-`:165` the law chat's checked answer, and `:178` research findings: their
     statements and quotes can name a form. No map-owned filter on this route.
101. Dormant: `src/lib/case-system/chat/libraryChat.ts:43` and `chat/assembleChatAnswer.ts:86` (published blocks),
     listed dormant in `scripts/verification/verifyReachability.ts:86`, `:99`.
102. Checked, no form: the chat's case facts (`app/api/assistant/law/route.ts:125`-`:128`, `caseFactsText`) give the
     step title, never a form.

### Given to the AI

103. `src/lib/case-system/intelligence/courtSimplifiedBrain.ts:1945` and `:2028`: the analysis prompt still asks for
     `formRecommendations`; `groundedCognition.ts:635`-`:638` drops every one ("forms come from the stage map"), and
     the code-written path sets none (`courtSimplifiedBrain.ts:2221`, `:2341`).
104. `src/lib/case-system/intelligence/groundedCognition.ts:167`, `:231`: the source pack includes claim kinds'
     procedure notes, which name forms (#21).
105. `src/lib/case-system/understanding/understandCase.ts:698`, `:711`: the law-map list (`lawAdvice.ts`
     `adviceCatalogue`), id and title only; picked forms checked at #58.
106. `src/lib/case-system/retrieval/checkedAnswer.ts:110`, `:128`, `:719`-`:721`: the checked-answer prompts tell the
     model to say "which court, process, form, rule and time limit applies".
107. `src/lib/case-system/chat/libraryChat.ts:225` `catalogueForPrompt` (dormant): block questions only.
108. `src/lib/case-system/orchestration/civilIntakeCanonicalAdapter.ts:293` / `familyIntakeCanonicalAdapter.ts:214`:
     the older engines' form lists are saved beside the analysis (#31). No prompt reads them (searched
     `familyFormRouting`, `civilFormRouting`).

## Disagreements found

18 found. Each can name a different form for the same step and side. None was seen on screen (NOT PROVEN).

1. **The other side's form is listed under the full answer.** `StageAnswerPanel.tsx:1028` (FormsNamedHere over every
   answer section) lists Form 9A Defence for the SC person suing at `plaintiff:served-awaiting-defence`, and Form 18A
   Statement of Defence (with 18B) for the CV person suing at `civil:plaintiff:served-awaiting-defence`,
   `claim-issued-not-served` and `service-attempted-failed`, with official links. The card above
   (`nextStepPractical.ts:1503`, `:1565`, `:1568`, `:1569`) leaves them out. `test:forms-by-side`
   (`scripts/verification/verifyFormsBySide.ts`) checks only `practicalFor`, so this path is not guarded. When: every
   time those steps' full answer is drawn (Overview, builder).
2. **The Forms tab and the Overview list different forms for a step with none recorded.** 15 steps have no forms in
   `STEP_PRACTICAL` but their answer names some. The Overview's box (`StageAnswerPanel.tsx:874`) reads only "What to do
   next" (e.g. CV `civil:plaintiff:served-awaiting-defence`: 16A, 16B). The Forms tab's "Forms for your next step"
   (`app/cases/[id]/forms/page.tsx:98`-`:112`) reads every section: 18A, 18B, 16A, 16B, 27C. So the person suing gets the
   Statement of Defence listed as "Named in your next step". When: any of those 15 steps.
3. **"Checked against your case" (database) beside "For your step" (map).** The Forms tab marks database forms checked
   (`FormsWorkspace.tsx:282`, `:290`, cards `:1059`-`:1101`; choice at `form-applicability/route.ts:199` from
   `legal_form_mapping_rules`, #27) by the coarse stage only (5 values), not the step. The tag "For your step" (`:1305`)
   comes from `practicalFor`. Example: a person sued whose confirmed stage is "responding" but whose step is
   `defendant:noted-in-default` (card: 15A, 11.2A, `nextStepPractical.ts:1520`). The database "respond" row (9A) can be
   marked checked on the same page. When: the coarse stage and the step differ.
4. **Form 18B after the time to defend ran out.** The Overview card drops it (`NextStepPractical.tsx:41`, `:99`, given
   `timeRanOut` at `StageAnswerPanel.tsx:873`), and so does its lead (`:629`, `:1334`). Still listed in three places:
   the full answer's list (`:1028`, not given `ranOut`), the Forms tab card (`app/cases/[id]/forms/page.tsx:87`-`:96`,
   no `timeRanOut`), and the catalogue tag "For your step" (`nextStepPractical.ts:3003`, not filtered). CV, person sued.
5. **Card lead vs card list, 52 steps.** The card's lead paragraph (published words, `StageAnswerPanel.tsx:629`) names a
   form that "The forms" (`NextStepPractical.tsx:102`) leaves out on 52 steps. Known and listed in
   `scripts/verification/stepFormsNamedPending.json` for the owner's review. Examples: `plaintiff:defence-filed` names
   9B; `civil:defendant:served-defence-period-running` names 27A; `family:applicant:no-answer-filed` names 25A, 35.1, 36.
6. **CV Form 14B (mortgage action).** The lead removes "or Form 14B for a mortgage action" when the story has no mortgage
   (`StageAnswerPanel.tsx:1376`). The full answer's list (`:1028`) still links Form 14B, and `STEP_PRACTICAL` does not
   list it (`nextStepPractical.ts:1564`). Two more say other things: `stageSequence.ts:278` says "Form 14A or 14B", and
   the step's forms are 14A, 14C (`:1558`).
7. **SC page 2 "Your forms" picks by side, not step.** `CaseTogether.tsx:162`-`:167` with `scResults.ts:136` `flowForm`:
   filled 7A for the person suing, 9A for the person sued, whatever the step. A person suing who was served with a
   defendant's claim (card: 9A, `nextStepPractical.ts:1511`) is offered a filled 7A. A person sued who was noted in
   default (card: 15A, 11.2A, `:1520`) is offered a filled 9A Defence.
8. **The filled form follows side, not step.** `forms/maps/index.ts:33` `FILED_BY` makes 9A "responds" only, so the
   person suing at `plaintiff:served-with-defendants-claim`, whose card lists 9A, gets no filled 9A on the Forms tab
   (`FormsWorkspace.tsx:1419`). Also: a side not yet known is treated as the person suing (`:1419`
   `|| !filledCtx.file.side.value`), so a person sued with no side recorded is offered a filled 7A.
9. **"Needs review" on one page, not the other.** SC page 2 marks filled Form 10A "Needs review: how the site fills Form
   10A has not been reviewed yet" (`CaseTogether.tsx:174`, `flowCopy.ts:99`). The Forms tab offers the same filled 10A
   (`FormsWorkspace.tsx:1418`-`:1430`) with no such line.
10. **SC appeal forms named in the deadline, not in the forms list.** At `defendant:judgment-against-me` the stage map's
    deadline says "serve a notice of appeal (Form 61A.3) with a certificate respecting evidence (Form 61C)"
    (`stageMap.ts:2115`). The card's forms are 15A, 11.2A, 20I (`nextStepPractical.ts:1530`), so neither the card nor
    the catalogue's "For your step" names 61A.3 or 61C.
11. **Draft titles pick the form by court and side only.** `startingDocumentDraft.ts:27`-`:29` (FA always "Form 8"),
    `respondingDocumentDraft.ts:37`-`:39`, shown at `app/builder/page.tsx:2403`-`:2416` and
    `app/cases/[id]/drafts/page.tsx:215`-`:235`. The step's forms are elsewhere: FA starting `["8", "8A", ...]`
    (`nextStepPractical.ts:1624`), FA motion to change 15 (`:1658`). Testing preview only.
12. **Three copies of the blank PDF.**
    - Stored copy (Supabase `court-forms` bucket): the Forms tab's "Open PDF" and "Download Word Form" open it
      (`FormsWorkspace.tsx:229`-`:231`, `:1434`, `:1463`), and the older auto-fill uses it
      (`generate-form/route.ts:549`, `:1293`).
    - The official site's current file: "Current official PDF" (`FormsWorkspace.tsx:1396`-`:1411`), the card
      (`NextStepPractical.tsx:112`-`:121`) and FormsNamedHere (`:36`-`:45`) link it.
    - `docs/sources/forms/`: the new filler uses it (`officialPdf.ts:28`). It matches the official site for its 9 forms.

    Migration `20261004130000` records 3 stored files older than the official version (CV 53, FA 26B, FA 32.1).
13. **Two fillers on one card.** For SC 7A, 9A and the other mapped forms, the Forms tab card can show both buttons: the
    older "Try auto-filled version" (`FormsWorkspace.tsx:1440`-`:1460`, `/api/generate-form`, database overlay fields)
    and the new "Form N filled from your case" (`:1418`-`:1430`, `/api/cases/forms/filled`, `FORM_MAPS`). They fill
    from different readers.
14. **Titles from two lists.** The card and catalogue use the official site's title (`officialFormLinks.json`). The forms
    guide (`/forms/guide`) uses the regulation's title (`formRuleIndex.json`). 3 differ: CV 16C ("Sheriff's Certificate
    of Service" vs "Certificate of Service by Sheriff"), CV 75.8, FA 20.2. CV 75.2 is on the official list only. Where
    the official list lacks a form, the catalogue falls back to the database title (`FormsWorkspace.tsx:1318`-`:1319`).
15. **Older engines' own form lists.** `civilFormRoutingEngine.ts:166`, `familyFormRoutingEngine.ts:128` (e.g. FA "8",
    "10", "35.1") and `smallClaimsIntelligenceEngine.ts:401` still choose forms. The civil and family results are saved
    in `master_result` (#31) and in `intakeAnalysis.requiredNextForms` (#32). The Forms tab's "Required next forms" and
    "Recommended forms needing review" (`FormsWorkspace.tsx:1121`, `:1192`) read `requiredNextForms`, `requiredForms`
    and `recommendedForms` at the top of `master_result` (`:337`-`:342`). Whether they show today is NOT PROVEN: the
    current save puts the analysis under `intakeAnalysis`; older rows may hold them. Also,
    `app/builder/page.tsx:833`-`:835` says `civilFormRoutingEngine.ts` and the other engine files were deleted. They
    exist, and `civilIntakeCanonicalAdapter.ts:293` runs them.
16. **General pages word forms for steps in their own words.** `/legal-principles` (`proceduralStages.ts:423`: CV start
    14A, 14B, 14C, 14D) vs `STEP_PRACTICAL` CV start 14A, 14C (`:1558`). Others: claim pages' "Procedure notes"
    (`claimTypes.ts:690`), guides, glossary, and the older blocks (`nextSteps.ts`, not reached). These are not the
    person's case page, but they are a second wording of "which form for which step".
17. **The law chat can name a form outside the map.** The checked-answer prompt (`checkedAnswer.ts:110`, `:128`) asks for
    the form. The answer is returned at `app/api/assistant/law/route.ts:163`-`:165` with no `isMapOwnedInstruction`
    filter. The strategy route filters at `strategy.ts:98`, and the case reading at `understandCase.ts:680`. Applies only
    where `CHECKED_ANSWERS` and the AI-text switches are on (production setting not read).
18. **FA financial statement chosen twice.** `ChildSupportIntake.tsx:653`-`:655` shows Form 13 or 13.1 from
    `childSupportDraftEngine.ts:253`/`:275`/`:290`, which uses the recorded property claim. The card folds 13 and 13.1 by
    the story's words (`nextStepPractical.ts:1840` `FAMILY_FORM_NEEDS`). Both use r. 13 (1.1)/(1.2) but different
    inputs, so they can name different forms for the same applicant.

## Copies (not reading the one owner)

These choose, word or link a form without going through `practicalFor` (the choice) or `officialFormFor` (titles and
links):

- FormsNamedHere / `officialFormsNamedIn` (#47, #71, #73-#75): a second choice of forms, read out of the published words.
  4 mount points: `StageAnswerPanel.tsx:874`, `:1028`, `app/cases/[id]/forms/page.tsx:110`, `NextStepsCard.tsx:45`.
- The database catalogue and its "Check which forms apply" (#25, #27, #30, #53, #79, #80): a second choice by coarse
  stage; plus stored PDF/Word files (#29, #83) beside the official links.
- `legal_procedure_rules.required_forms` (#28), `court_forms`, `forms`, `form_rules` and lookup tables (#26): stored, not
  shown, no reader.
- `flowForm` (#56, #87) and `FILED_BY` / `filledFormFor` (#23, #55, #82): which form to fill, by side only.
- Draft titles (#33, #60, #90, #91): form by court and side.
- `childSupportDraftEngine` (#38, #93).
- The older engines (#31, #32, #37, #61, #62, #84) and `/api/small-claims/analyze`.
- Second wordings of procedure: published answers (#13), `stageSequence.ts` (#15), `nextSteps.ts` (#19),
  `proceduralStages.ts` (#20), claim kinds (#21), guides and glossary (#22), `motionToChange.ts` (#36), `flowCopy.ts:91` (#35).
- Repeated words: `FormsNamedHere.tsx:51` repeats `CARD_TEXT.formsSource` (`nextStepPractical.ts:288`) as its own
  string; `nextStepCardInventory.ts:170` `formText` rebuilds the card's "Form N — title" line.
- A third SC form list, `smallClaimsForms.ts` (#12), and a second title list, `formRuleIndex.json` (#10).

## How searched

- Owner names and callers in `app/` and `src/` (`.ts`, `.tsx`): `practicalFor(`, `STEP_PRACTICAL`, `withoutDivorceApplication`,
  `CLAIM_AFTER_NOTICE`, `leadForms`, `practical?.forms`, `view.forms`, `officialFormFor`, `FORM_GUIDE`, `formGuideEntry`,
  `formSummaryFor`, `officialFormsNamedIn`, `formNumbersNamedIn`, `leadFormsFirst`, `formsStageNote`,
  `officialFormCount`, `oneRowPerForm`, `smallClaimsForms`, `formTitle`, `FormsNamedHere`, `<NextStepPractical`.
- Filling: `FORM_MAPS`, `filledFormFor`, `FILED_BY`, `fillForm`, `filledFormPdf`, `flowForm`, `generate-form`,
  `pdf_overlay_fields`, `court-forms`, `getPublicUrl`, `FilledForm`.
- Database: `court_form_library`, `court_form_master_view`, `court_form_clean_view`, `court_forms`, `from("forms")`,
  `form_rules`, `*_form_lookup`, `legal_form_mapping_rules`, `legal_procedure_rules`, `required_forms`; the seed
  snapshot's `INSERT INTO` list; the views in the baseline migration.
- Second stores: `requiredNextForms`, `requiredForms`, `recommendedForms`, `formRecommendations`, `formRouting`,
  `familyFormRouting`, `civilFormRouting`, `respondingDocumentTitle`, `startingDocumentTitle`, `proceduralNotes`,
  `PROCEDURAL_STAGES`, `NEXT_STEP_BLOCKS`, `isMapOwned*`.
- Words on screen: "The form", "Forms for your next step", "Forms for this step", "Forms named in this step", "Named in
  your next step", "For your step", "Checked against your case", "Official source verified", "Current official PDF",
  "Open PDF", "Download Word Form", "Try auto-filled", "filled from your case", "Needs review", "From the official
  Ontario Court Forms site", "Required next forms", "Recommended forms needing review".
- The pattern `Forms? [0-9]{1,2}(\.[0-9])?[A-Z]?` over every file in `app/` and `src/`, counted per file (about 130
  files). Each file was read or classified; the per-line lists are given above where a form is chosen or shown.
- Three read-only scripts, run from the scratchpad (no build, no billed suite), to measure disagreements:
  - each step's `STEP_PRACTICAL` forms against the forms its published answer, stage map entry and sequence moves name
    (100 steps differ; 78 name extra forms in the answer; 51 in "What to do next"; 15 have no forms but their answer
    names some);
  - the other side's Defence or Claim named in published answers (4 steps, plus 1 allowed keep);
  - guide titles against official titles (3 differ).
- Guards read: `scripts/verification/caseFileGuardPatterns.ts` and `caseFileGuardAllowed.json` (no pattern for the form
  fact; `mn.engineCopies` covers `familyFormRouting`), `verifyFormsBySide.ts` (reads only `practicalFor`),
  `verifyStepFormsAndText.ts` and `stepFormsNamedPending.json`, `verifyNextStepPractical.ts:241`.

## Owner

- **Which form a step takes:** `src/lib/content-library/nextStepPractical.ts` `STEP_PRACTICAL` (`:1486`), worked out by
  `practicalFor` (`:2906`) with `withoutDivorceApplication` (`:2838`). Shown by `app/_components/NextStepPractical.tsx`.
- **Title, PDF and Word link:** `src/lib/content-library/forms/officialFormLinks.json` through `officialFormFor`
  (`forms/officialFormLink.ts:39`).
- **Filling:** `src/lib/case-system/forms/maps/index.ts` `FORM_MAPS` with `/api/cases/forms/filled`. Which form to offer
  filled has no owner yet. It should be `practicalFor`'s forms that have a map: today `flowForm` and `FILED_BY` decide by
  side only.
- **"Needs review" for a form:** no owner yet. It is decided in `CaseTogether.tsx:174` alone. It should be one flag per
  map (beside `FILED_BY`), read by every place a filled form is offered.
- Should read the owner and do not: FormsNamedHere (all four mounts), the Forms tab's database recommendations and
  stored files, `flowForm`, the draft titles, `childSupportDraftEngine`, the older engines.

## Not checked

- No page was opened. No live run, no build, no billed suite. Every disagreement is NOT PROVEN on screen.
- Production and staging database rows. Only the seed snapshot and migrations were read. Production may differ, e.g. on
  `legal_form_mapping_rules`, `court_form_library` titles and stored files.
- Production values of the switches: `CHECKED_ANSWERS`, the AI-text switch, the A2I testing preview (drafts), and
  `FORM_COMPLETION_PAUSED` (false in code, `phaseScope.ts:61`).
- Whether any saved case holds `requiredNextForms` at the top of `master_result` (Disagreement 15).
- The 231 form mentions inside `civilStages.ts` and `familyStages.ts`, and the mentions inside guides, glossary and
  claim kinds, were counted, not read one by one.
- `scripts/`, `tests/browser/`, emails, PDFs printed by the exhibit book, and the admin PDF field mapper
  (`app/admin/pdf-field-mapper/page.tsx:121`) beyond noting they exist.
