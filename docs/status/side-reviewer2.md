# Independent review: person's SIDE, branch fix/side-finish (cs-sidefinish, HEAD dd766c9b)

Read-only. I ran only `SIDE_GUARD_LIST=1 node --import tsx scripts/verification/verifySideOneOwner.ts` (prints, writes nothing): every check PASS, "SITES: 142 in 48 files". One note in that run matters: "origin/main's guard has no declared list of this kind yet; nothing to compare with". So the "list may only shrink" check is not active today; it is a no-op until the file is on main.

Line numbers are from the tree as it stands on this branch.

---------------------------------------------------------------------------------------------------

## A. Places the guard misses (not counted, not declared, not side.ts)

The guard counts six shapes (regex over role words, regex in a const, `new RegExp`, `=== "role word"`, inline `.includes`/`includesAny`/`has`, `plaintiff: "bringing"` tables). It sees only the words in its ROLE list and `ROLE_EXACT`. `ROLE_EXACT` (verifySideOneOwner.ts:151) does not hold "responding", "bringing", "starting-case", "defending-claim". It does not look at arrays kept in a const and tested later, at `{field:"role", value:"plaintiff"}` data tables, at regexes whose words are not in the list ("sued|suing + me", "served me"), or at `x.where === "served"`.

Judgement key: MISS = a real own reading of the person's side. OTHER = not that.

| # | Place (file:line) | What it does | Judgement |
|---|---|---|---|
| 1 | src/lib/case-system/familyAiIntakeNormalizer.ts:255-285 `normalizeRole` | `const respondentPhrases = ["i was served","i got served","served me","took me to court","filed against me",...]` and `applicantPhrases = ["i started the case","i filed an application",...]`, then `includesAny(said, respondentPhrases)` and `return "respondent"` / `"applicant"`. Arrays are in consts, so none of the 16 phrases is counted. The file's declared count of 3 is the stage words (:306-318) and "joint applicant" (:285), not these. Live: /api/family/analyze imports it (app/api/family/analyze/route.ts). | MISS (story phrase reader of side, used only when no explicit role) |
| 2 | src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts:261-290 `userIsResponding` / `userIsPlaintiffStarting` | `if (input.caseStage === "responding") return true; if (input.issues.includes("defending-claim")) return true; ... facts.includes("served with a claim") \|\| facts.includes("defend the claim") \|\| facts.includes("defending a claim")` and for the other side `caseStage === "starting-case"`, `"i am suing"`, `"start a claim"`, `"file a claim"`. The guard counts only `"i was served"` and `"i want to sue"` plus doc ids; the other 7 phrases, the `caseStage` reads and the `issues` read are uncounted. Live: app/api/small-claims/analyze/route.ts. | MISS (the declaration says "two story phrases"; it is about ten signals) |
| 3 | app/api/cases/form-applicability/route.ts:146-155 `procedureStage` and app/forms/FormsWorkspace.tsx:1522-1533 `applicableStage` | `if (confirmed === "starting-case" \|\| confirmed === "responding") return confirmed;` read before the start answer. `=== "responding"` is not in ROLE_EXACT. This is the places list's disagreement 5. | MISS (own reading of side through the confirmed stage, in the opposite order to side.ts) |
| 4 | app/cases/[id]/forms/page.tsx:42-44 | `const sideKnown = sideOf(situationOfCase(caseRecord.master_result)) !== null;` a second meaning of "side known" (start answer only, not the case file), given to `practicalFor(..., {sideKnown})` (nextStepPractical.ts:2900-2952 uses it to keep or drop forms and fees). | MISS (own known/unknown rule) |
| 5 | src/lib/case-system/intake/questionBank.ts:231-738 (25 entries `appliesWhen: { field: "role", op: "equals", value: "plaintiff" \| "defendant" }`) and src/lib/case-system/intake/educationTopics.ts:193-342 (5 `{ field: "role", op: "equals", value: "plaintiff" }`) | Data table: which questions and topics show, by the chat's `facts.role`, compared with exact role words, never normalised. | MISS in kind (own reading of `facts.role`); safe today only because `facts.role` is always the exact words "plaintiff"/"defendant" (set by extractIntakeFacts and by situationAnswers). Not counted and not declared. |
| 6 | src/lib/case-system/intelligence/fixedRegimes.ts:71 `lienStepFor` | `/\bstatement of claim\b\|\b(?:sued\|suing)\s+(?:me\|us)\b\|\bserved\s+(?:me\|us\|with)\b/i.test(story)` picks the "served" lien step. `(?:sued\|suing)\s+(?:me\|us)` does not match the literal "sued me", so the guard does not see it. Only the `=== "starting"` on :70 is counted. | MISS, borderline: a story reading of whether the person was served, within the owner's side; takes the AI's token as side. |
| 7 | src/lib/case-system/understanding/understandCase.ts:668 | `side: understanding.side === "starting" ? "plaintiff" : understanding.side === "responding" ? "defendant" : undefined` is a hand-written map from the AI token to the retrieval token, instead of `retrievalSideOf`. :346 reads `record.side === "starting" \|\| "responding"` (only "starting" is counted). Also src/lib/case-system/understanding/understandRequest.ts:43 `side === "responding" ? "responding" : "starting"` (owner value to the AI's third token set). | MISS, small (own token map; the AI layer's third token set) |
| 8 | app/_components/IntakeRecovery.tsx:749-756 | `handed?.started`; `started === "no"` becomes `where: "starting"`; `"yes"` becomes `"going"` (the court-path finder's yes/no read as a side). | OTHER: it writes the start answer, which is the owner's own input; but it is a separate held copy (sessionStorage) and its own yes/no reading |
| 9 | app/builder/_components/StageAnswerPanel.tsx:190 `orderGroupsForReader` (`responding ? ["defendant","respondent"] : ["before-filing","plaintiff","applicant"]`) and src/lib/case-system/situation/situation.ts:171 (`["plaintiff","applicant"]` / `["defendant","respondent"]`) | A side-to-step-side table, written twice. The values are stage-map step sides. | OTHER (step side), though duplicated |
| 10 | app/builder/_components/storyAnswers.ts:617 `SERVED_WORDS`, :734 `CIVIL_CLAIM_RECEIVED`, :741 `WANT_TO_START` | Story readers with none of the guard's words. They read the person's service date, documents received, and "nothing filed yet". | OTHER (date and document readers), except `WANT_TO_START` ("i want to sue ...") which is a story phrase of bringing used for the filed documents, not offered as a side |
| 11 | src/lib/case-system/caseFile/caseFile.ts:372-374, :673 and app/builder/page.tsx:1339, FamilyIntake.tsx:317, caseStep.ts:162 (`situation.where === "served"` / `"going"`) | Reads the start answer's own values. | OTHER (the owner's own input, used for stage) |
| 12 | caseStep.ts:70, StageAnswerPanel.tsx:1533, applicabilitySuggestions.ts:235 (`confirmedStage === "starting-case"` with `!responding`) | Stage reads beside the owner's side. | OTHER (stage) |
| 13 | app/builder/_components/CivilIntake.tsx:1097-1104, FamilyIntake.tsx:1027, guidedFields.ts:108,:236-237 (option lists "plaintiff/defendant/applicant/respondent") | The questions that ask the side a second time. | OTHER (question options); they are a second asking place, and they write the `yourRole` copy |
| 14 | app/api/civil/analyze/route.ts:31,:69 `allowedRoles`; app/api/family/analyze/route.ts:40-41; src/lib/case-system/caseContextEngine.ts:313-372 | Schema allow-lists and an enum parser. `caseContextEngine` is reachable (civilIntakeCanonicalAdapter.ts:293 calls runCivilMasterCaseEngine), but `partyRole` is never filled from `yourRole` in civilMasterCaseEngine.ts. | OTHER |
| 15 | src/lib/case-system/guided-assistant/conversationMemoryEngine.ts:44,:302,:581 (`userRole` text kept in conversation memory) | A held side-like text from `buildUserRole`. Live via app/api/guided-assistant/route.ts. | OTHER, but a stored copy of side-like text (declared via the other file) |
| 16 | src/lib/case-system/intake/extractIntakeFacts.ts:40,:150; tidyWording.ts:66-69; nameFallback.ts:28; app/claims/[id]/page.tsx:95-97; content files | A model prompt token, skip-word lists, content. | OTHER |
| 17 | src/lib/case-system/caseRecord.ts:188 `yourRole: pick(extra.yourRole, civil.yourRole)`; app/builder/page.tsx:2079 `role = familyScope?.role ?? savedExtra.yourRole` | Read a `yourRole` copy, through `sideWordOf` (:2101). | OTHER (goes through the owner's word function, from a copy) |

Not misses (checked): every `sideWordOf`/`retrievalSideOf` call, the `=== "bringing"/"responding"` comparisons of the owner's own tokens, `case-system/stage-map`, `claim-types`, `moreClaimTypes`, `content-library/published` (skipped by design: step ids and court party labels), the `side: "plaintiff"|"defendant"` typed parameters (aiCaseContext.ts:28, groundedCognition.ts:175, strategy/route.ts:50).

Real misses to act on: rows 1, 2, 3, 4, 5, and in part 6 and 7.

---------------------------------------------------------------------------------------------------

## B. The 15 disagreements today

| # | Status | Evidence |
|---|---|---|
| 1 plaintiff served with a defendant's claim | FIXED | SituationQuestions.tsx:101 offers "I started the case and the other side has made a claim against me"; guard checks 3 pass (side bringing, step `plaintiff:served-with-defendants-claim`, top line "suing", Civil too, Family not offered). |
| 2 slot holds "plaintiff"/"applicant" | FIXED | caseFile.ts:240-244: `if (fact === "side" ...) { const side = sideWordOf(value); if (!side) return; value = side; }`. Guard section 2 (12 sources) passes. |
| 3 exhibit book against forms/drafts | FIXED for a known side | exhibit-book/route.ts:152 `record.side?.value`; caseRecord.ts:94-97 builds `record.side` from `respondsToTheCase`/`bringsTheCase`. Same value everywhere. The unknown-side difference is row 15. |
| 4 builder against case pages | FIXED | page.tsx:1332 `respondsToTheCase(caseFileOf(..., withConfirmedStage(...)))`; layout.tsx:178 `respondsToTheCase(caseFileOfMaster(...))`; scResults.ts:110 `respondsToTheCase(record)`. |
| 5 forms page: confirmed stage first | OPEN | form-applicability/route.ts:152 and FormsWorkspace.tsx:1526, same code as listed. |
| 6 generated PDF ignores side | OPEN | generate-form/route.ts: 16 `.includes("plaintiff ...")` sites, person always the plaintiff boxes. The guard declares it OPEN. |
| 7 lien step from the AI's side first | OPEN | understandCase.ts:415-416 `lienStepFor(story, understanding.side)` inside `withFixedRegime`; :641 `withSituation(withFixedRegime(...), input.situation)` still applies the person's side afterwards. |
| 8 home card shows AI's side | OPEN | understandCase.ts:602 removes only filing rows (`withoutFilingStatus`); `understanding.facts` otherwise kept; CaseUnderstandingCard.tsx:124-126 shows `fact.label`/`fact.value`. |
| 9 two "answers papers" rules | OPEN | StageAnswerPanel.tsx:369 `(responding && /:both:/) \|\| /(?:^\|:)defendant:\|:respondent:\|served-with\|responding-to/`; nextStepPractical.ts:1849-1850 `responding \|\| /:respondent:\|served-with\|responding-to/`; patched at :3000 with `\|\| /^defendant:/`. |
| 10 overview "Your role" reads a copy | FIXED (residual) | IntelligenceOverviewPanel.tsx:203-205 `respondingFromRecord(caseFile, role)` and `sideHeld` from the case file first; the `yourRole` copy (:145) counts only when the file holds no side (caseFile.ts:1083-1085). |
| 11 AI told two sides in one request | FIXED (residual) | The law and strategy routes send the saved case's side: law/route.ts:126 and strategy/route.ts:80 `retrievalSideOf(record.side?.value)`. Residual: the client request side is `sideFromStart ?? sideWordOf(record.yourRole \|\| record.role)` (CourtAssistantChat.tsx:980), a different order from side.ts, and only for an unsaved case. |
| 12 two Family story readers | OPEN | familyStoryReading.ts:58 `respondingInFamilyStory` (used page.tsx:1385, FamilyIntake.tsx:995, FamilyStatusTriage.tsx:179) and storyAnswers.ts:162 `familyRoleFromStory` (used storyReader.ts:199) both exist. |
| 13 five SC story readers | OPEN (reduced) | `sideInAnswer` now goes through the owner (stageFromAnswers.ts:191). Still present: SIDE_CUES (intakeReview.ts:774), `civilRoleFromStory` (storyReader.ts:199), the SC engine `userIsResponding` (:253), narrativePrefill.ts:160-180, plus the three AI readings (extractIntakeFacts.ts:40, caseReaderModel.ts, understandCase.ts:210). |
| 14 Civil gets the Family word | FIXED | narrativePrefill.ts:171 and :177 use `sideWordsOf(args.courtPath).responds/starts`, so Civil gets "defendant"/"plaintiff". The Civil select still lists applicant/respondent (CivilIntake.tsx:1099-1100), but nothing writes them. |
| 15 default when side unknown | OPEN (one part fixed) | Fixed: StrategyPanel.tsx:26-30 no longer sends plaintiff. Open: PartiesStep.tsx:139 `bringsTheCase(file) \|\| !file.side.value`; formContext.ts:40 `bringsTheCase(file) \|\| !file.side.value`; FormsWorkspace.tsx:1419 same; IntelligenceOverviewPanel.tsx:231-235 asks the defence question while side is unknown; courtSimplifiedBrain.ts:2548 `: "plaintiff"`. |

Totals: FIXED 7 (1, 2, 3, 4, 10, 11, 14, with 3, 10 and 11 having a small residual), OPEN 8 (5, 6, 7, 8, 9, 12, 13, 15).

---------------------------------------------------------------------------------------------------

## C. How many of the 133 places still read, hold or show side in their own way

Count: **42 of 133** (derived by me, row by row, on this tree).

How I counted. Criterion: a row counts when, on today's code, the place (a) reads side from words, tokens, a stage or a default of its own and not through side.ts or `bringsTheCase`/`respondsToTheCase`, or (b) still holds its own copy of side, or (c) asks or shows side in words and options of its own. A place that now calls `sideWordOf`/`sideOfParts`/`retrievalSideOf`/`bringsTheCase`/`respondsToTheCase`, or takes a `responding` boolean given from them, does not count. A row with a mix counts if any part of it is still its own. I opened the current code for each row (greps of the owner's functions plus reading the sites).

Rows that still count (42):
- Stored copies still held (9): 2 (finder sessionStorage), 7 (Civil `yourRole`), 8 (Family `yourRole`), 9 (SC form `yourRole`), 10 (`guided.facts.role`), 11 (`sc-orient-role` answer), 12 (`personAnswers.side`, FamilyIntake.tsx:814 and CivilIntake.tsx:843 still write it), 15 (`home.understood.side`), 16 (`casePicture.side`). The slot itself (rows 3, 4, 5) is now one owner.
- Own reading logic, worked out (20): 38, 39, 40 (three story readers), 52, 53 (two "answers papers" rules), 55 (`/^defendant:/`, nextStepPractical.ts:3000), 62, 63 (the AI's third token set, `understandRequest`), 65 (SC engine), 66 (Family normalizer), 67 (narrativePrefill), 69 (forms-page stage order), 71 (FamilyStatusTriage fallback to a story reader), 72 (page.tsx:1385 fallback), 78 (questionBank/educationTopics `appliesWhen`), 79 (groundedCognition fed by the brain's `"plaintiff"` default), 86 (generate-form), 88 and 89 (default plaintiff when unknown: FormsWorkspace.tsx:1419, PartiesStep.tsx:139), 90 (forms/page.tsx `sideKnown`).
- Shown or asked in own words or options (9): 98 (Civil and Family role boxes), 99 (guidedFields option labels), 100 (review panel: SMALL_CLAIMS_ROLE_WORDS and the stored copy's value), 104 (Forms page card, shares row 90), 109 (Parties labels, shares row 89), 111 (filled forms, shares row 88), 114 (generated PDF), 115 (home card AI fact rows), 117 (Family served-date box, story-reader fallback).
- Given to the AI in its own tokens (4): 127, 128, 129, 131 (`User role:` lines from the `yourRole` copy: CivilIntake.tsx:250, civilIntakeCanonicalAdapter.ts:189, familyIntakeCanonicalAdapter.ts:68, smallClaimsIntelligenceEngine.ts:329).

If only places that read side by logic of their own count (leave out held copies, asked/shown words and AI tokens): the 20 worked-out rows plus 114, 115, 117 and 127-129 = **26**.

Rows I judged "through the owner" (91 of 133): the rest, including 1, 3-6, 13, 14, 17-37, 41-51, 54, 56-61, 64, 68, 70, 73-77, 80-85, 87, 91, 92, 93-97, 101-103, 105-108, 110, 112, 113, 116, 118-126, 130, 132, 133. Judgement calls here that could move the count by a few: 48 (caseReader picture side, treated as through), 54 (`feeSideOf` classifies fees by quote regex; `sideKnown` is counted under 90), 84 (the chat's side goes through the owner's functions but in its own order, `sideFromStart ?? yourRole ?? role`), 68/70/116/133 (through `sideWordOf` but from a `yourRole` copy, not the case file).

On the other reviewer's 38: I cannot reproduce their list, so I do not say it was wrong. 42 today is not a regression from 38; the difference is the criterion. Mine includes held copies (9), second asking places and AI tokens. The branch's own account (fix-side-finish.md: 14 moved, 2 in part, 22 not moved) leaves 22 + 2 = 24 outstanding; my 42 includes 18 more that it does not list as outstanding. Items the branch counts as moved but I still find holding a copy: 8, 9, 12 (the copies are still written, now read through `sideWordOf`). Items it did not mention and I still count: 2, 52, 53, 55, 63, 72, 79, 88, 89, 90, 104, 109, 111, 117, 127.

---------------------------------------------------------------------------------------------------

## D. Declared entries: is the one-line reason true?

True, or true enough: SituationQuestions.tsx; IntelligenceOverviewPanel.tsx (`documents.includes("plaintiffs-claim")`, :152); StageAnswerPanel.tsx (step id regex :369; content filters :1134-1136 take the `responding` boolean); childSupportPrefill.ts; storyAnswers.ts; caseFile.ts; situationHeld.ts; situation.ts; factsOfQuestion.ts; heldAnswer.ts; storyFacts.ts; storyReader.ts; understoodOtherParty.ts; casePosition.ts; caseReview.ts (`filedDocuments.includes("plaintiffs-claim")`); civilWorkflowEngine.ts; rawKeys.ts; serviceEffectiveDate.ts; stepEvent.ts; familyCaseFileCatalogEngine.ts; familyStoryReading.ts; applicabilitySuggestions.ts; formMap.ts; familyForm13_1.ts; form1A.ts; answeredInStory.ts; guidedAssistantOrchestrator.ts; intakeReview.ts; answeredQuestions.ts; fixedRegimes.ts; intakeNormalizationEngine.ts; parties.ts; the five retrieval/* files (they compare the retrieval token that `retrievalSideOf` gave); understandCase.ts; understandInput.ts; nextStepPractical.ts; sideOwnSentences.ts.

Wrong or understated:
1. **src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts** ("a doc id ... and two story phrases ... the role box itself goes through sideWordOf"). Understated. `userIsResponding` and `userIsPlaintiffStarting` (:253-292) also read `caseStage === "responding"`, `issues.includes("defending-claim")`, `filedDocuments.includes("defence")` and about eight story phrases ("served with a claim", "defend the claim", "i am suing", "start a claim", "file a claim", ...). It is a real own reading of the person's side, on a live route (app/api/small-claims/analyze/route.ts). Row 65 is only half moved.
2. **src/lib/case-system/intelligence/courtSimplifiedBrain.ts** ("older engine"). It is live: civilIntakeCanonicalAdapter.ts calls it and /api/civil/analyze uses that. `retrievalInputOf` (:2541-2550) reads `input.stage === "responding" || /user role:\s*(defendant|responding)/i.test(input.rawUserText)` and otherwise says `"plaintiff"`. That is an own reading with an own default, not just "older". The reason does admit the default is OPEN.
3. **src/lib/case-system/familyAiIntakeNormalizer.ts** ("Family normalizeRole and stage words"). The counted sites are the stage words and "joint applicant"; the 16 phrases in `normalizeRole` (:255-285) are not counted (A, row 1). The file feeds Family engines used by /api/family/analyze.
4. **app/api/generate-form/route.ts** ("PDF field names; NOT a reading of side"). The sites are field names, true. But the file as a whole assumes the person is the plaintiff side (the places list's disagreement 6), which is an own default of side. The text goes on to say OPEN, so it is honest about that; the word "NOT" is too strong.
5. **src/lib/case-system/caseContextEngine.ts** ("no caller in app/"). Imprecise: civilIntakeCanonicalAdapter.ts:293 reaches it through `runCivilMasterCaseEngine`. The conclusion (not a reading of the person's side in practice) holds, because `partyRole` is never filled from `yourRole` there.
6. **src/lib/case-system/guided-assistant/conversationIntelligenceEngine.ts** ("older guided assistant, never the side the case holds"). It is live (app/api/guided-assistant/route.ts). True that it is not the case file's side, but `buildUserRole` is a further own reading of the person's side from message words, kept in conversation memory.

I found no declared entry that is an own reading of the person's side declared as something with no connection to side, other than the understatements above.

---------------------------------------------------------------------------------------------------

## E. Places that show side to the person without taking it from the one owner

Taking the value from the owner and putting words round it counts as "from the owner". These do not take it from the owner:
1. **The review panel's side line** (intakeReview.ts:131-152; shown in IntakeReviewPanel.tsx): `roleKey = key === "yourRole" || (area === "guided" && key === "role")` shows the stored copy's own word (translated by `SMALL_CLAIMS_ROLE_WORDS`, :48) unless there is a start answer. A copy that disagrees with the case file (for example a confirmed "responding" stage) is shown as is.
2. **The home page's reading card** (CaseUnderstandingCard.tsx:124-126): the AI's fact rows, which may read "Your side: ..." (disagreement 8, OPEN). Hidden for Small Claims (`chosenPath !== "small-claims"`), shown for Civil and Family.
3. **The role boxes** (CivilIntake.tsx:1085-1103, FamilyIntake.tsx:1012-1027): when there is no start answer the select shows `input.yourRole` / `yourRole`, the form's own copy.
4. **The chat's confirm card** (proposalCard.ts:26 and CARD_LABELS "Your side"): shows the person's own chat answer as typed.
5. **Parties step labels** ("Plaintiff 1 (you)", PartiesStep.tsx:139, :143): value from the owner, but with an unknown side it shows the plaintiff labels, by an own default.
6. **Filled official forms and drafts** (FormsWorkspace.tsx:1419, formContext.ts:40): same default, plaintiff when the side is unknown. The generated PDF (generate-form/route.ts) always shows the plaintiff boxes.
7. **The Forms page card** (app/cases/[id]/forms/page.tsx:42-44): chooses the forms and fees by a `sideKnown` taken from the start answer alone.
8. **The forms-page stage** (form-applicability/route.ts:146-155, FormsWorkspace.tsx:1522-1533): decides starting or responding forms from the confirmed stage first.

Shown from the owner (checked): the case header line (layout.tsx:276-290, words from `sideWordsOf`), CaseFilePanel.tsx "Your side" (from `file.side`; note it prefers the stored string `file.sideWords`, built in situation.ts:386 from `sideWordsOf`), the overview's "Your role" (IntelligenceOverviewPanel.tsx:389, `roleInWords(sideHeld, ...)`, with a `yourRole` fallback only when the file holds no side), the top line (situation.ts:274, keyed by `sideOf`), the exhibit book cover (exhibit-book/route.ts:168-169, `record.side`), the step list groups, the next-step card.

---------------------------------------------------------------------------------------------------

## Limits of this review

- C is my own row-by-row judgement of 133 rows. The borderline rows are named; moving each by one changes the total by a few, not by a dozen.
- I did not run the browser or the full suite; I ran only the guard listing.
- For A, I searched every `.ts`/`.tsx` in app/ and src/ for role words in quotes, `yourRole|userRole|partyRole|isPlaintiff`..., `.role`, `.side`, `where`, `started`, `=== "responding"|"bringing"|"starting-case"`, run-time regexes (`new RegExp`, `.join("|")`), story phrases ("served me", "took me to court", "against me", "i am the ..."). I did not read every `appliesWhen` line (questionBank.ts:231-738; counted by pattern, 25 + 5), nor every claim-type file (skipped by the guard and by me).
