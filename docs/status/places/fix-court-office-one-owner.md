# Places list: the court office (fix/court-office-one-owner)

Round 20, stream a3b, fact 1 of 2. Written before any site edit, from `main` at 974b5add (7 Dec 2026). Every line below was
re-checked by grep on that commit; the older draft `fact-court-office.md` (4 Dec, 919e1286) was the starting point.

## The fact

Which Small Claims court office the claim is at: the office it was filed at (the Questions page's `sc-court-office`
answer, which the story fills when it says where the claim was filed), and, only on the filed-in-the-wrong-place step,
the office where it belongs (the AI reading's `rightCourtLocation`, kept only as a saved court city written in its quote).

NOT this fact (listed at the end, not counted): where the person lives (the home page's city; owner `heldLocation`), which
picks the filing portal and the civil and Family office lists; the Civil free-text "Court or tribunal location"; the Family
court office; the office to file at before anything is filed (a choice not yet made, Form 7A). Those belong to Job 6 or
to their own fact.

## Owner

`src/lib/case-system/caseFile/courtCity.ts`:
- `courtOfficeOf(file)`: the one reading of the court office the case holds: `{ city, words, notKnown, held }`. `city` is
  a saved Small Claims city named in the answer (or ""); `words` are what every page shows (the city when the answer
  names one, else the person's own words); `notKnown` when the person said they are not sure.
- `courtCityOf(file)`: `courtOfficeOf(file).city` (the office list's key; kept as the owner's accessor so the two callers
  in files held by open PRs read the owner without an edit).
- `stepOfficeOf(file, stepId)`: the office the next-step card shows for a step: where the claim belongs on the
  wrong-place step when the reading stated it, otherwise (and when it did not) where it was filed (disagreement 4 of the
  draft: the wrong-place step dropped the recorded office).
- `rightCourtCityOf`, `courtCityIn`, `COURT_OFFICE_QUESTION`: the owner's own helpers.

## Every place

State of each row: `through the owner` (reads or shows the owner's value), `MOVED` (moved to the owner in this PR),
`STILL OWN-WAY` (reads, works out or shows the office without the owner; the guard `npm run test:court-office-one-owner`
counts these rows and prints `OWN-WAY PLACES: N of 30`; the count may only shrink).

| Row | State | Detail |
|---|---|---|
| 1 | through the owner | [stored] src/lib/case-system/caseFile/courtCity.ts:20 COURT_OFFICE_QUESTION: the key of the answer in the case file's answers / unknownQuestions (caseFile.ts answers; saved in master_result.intakeCheckpoint) |
| 2 | through the owner | [stored] src/lib/case-system/caseFile/readingStated.ts:46 courtLocation: the AI reading's stated filed-at office, kept only as a saved city in its quote (:195, :238 courtCityIn / writesCity) |
| 3 | through the owner | [stored] src/lib/case-system/caseFile/readingStated.ts:47 rightCourtLocation: the stated belongs-in office, read only by rightCourtCityOf (courtCity.ts:48) |
| 4 | MOVED | [stored, PDF] app/api/generate-form/route.ts:637-641 courtLocation: extra.courtLocation, then extra.court, then extra.city (the person's HOME city), then any court/city key -- the PDF could print where the person lives as the court; now the owner's words for Small Claims, and never the home city for any court |
| 5 | STILL OWN-WAY | [stored, AI] src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts:97 and :334 "Court location: ..." from the older Small Claims form input (app/api/small-claims/analyze/route.ts:118). No page calls that route (grep "small-claims/analyze" in app/ and src/: comments only; tests/browser/harness/thisCommitServer.ts:36 imports its input check). Moved to the clean-up job (stream e) |
| 6 | through the owner | [worked out] src/lib/case-system/caseFile/courtCity.ts:37 courtCityIn: a saved Small Claims city in some words |
| 7 | through the owner | [worked out] src/lib/case-system/caseFile/courtCity.ts:48 rightCourtCityOf |
| 8 | through the owner | [worked out] src/lib/case-system/caseFile/courtCity.ts:60 courtCityOf -- now courtOfficeOf(file).city |
| 9 | through the owner | [worked out] src/lib/case-system/flow/storyAnswers.ts:62-64: the story's stated office held as the sc-court-office answer (city only), so page 1 does not ask it (R4) |
| 10 | through the owner | [worked out] src/lib/case-system/intake/questionBank.ts:894-899 appliesWhen claimFiled, src/lib/case-system/caseFile/factRegistry.ts:84 papersExist: the question is asked only once papers exist, and only while the record does not hold it (src/lib/case-system/caseFile/missingFacts.ts:205-206) |
| 11 | through the owner | [worked out] src/lib/case-system/caseFile/factsOfQuestion.ts:115, src/lib/case-system/caseFile/factPlaces.ts:216, src/lib/case-system/caseFile/factMeanings.ts:63, src/lib/case-system/caseFile/factTypes.ts:98, src/lib/case-system/caseFile/factRecord.ts:51, src/lib/case-system/caseFile/factRegistry.ts:108: the question joined to the fact courtLocation |
| 12 | through the owner | [worked out] src/lib/content-library/nextStepPractical.ts:2922-2924 and :3000: the card's office list from timing.courtCity, which every caller fills from the owner |
| 13 | MOVED (22 Dec 2026, fix list item 8: StageAnswerPanel now reads stepOfficeOf) | [worked out] app/builder/_components/StageAnswerPanel.tsx:2030-2031: chooses rightCourtCityOf or courtCityOf by step itself; on the wrong-place step with no stated belongs-in city the card says "not recorded here yet" while the case page shows the recorded office. Moves to stepOfficeOf once PR #682 and #683 (both edit this file) merge |
| 14 | through the owner | [shown] app/_components/NextStepPractical.tsx:226-228 "The claim is filed in {city}" / "The claim belongs in {city}" (words: src/lib/content-library/nextStepPractical.ts:293, :296) -- data-fact="courtOffice" is added once PR #682 (edits this file) merges |
| 15 | through the owner | [shown] app/_components/NextStepPractical.tsx:256-257 "Your court office is the one named at the top of the claim. It is not recorded here yet." (src/lib/content-library/nextStepPractical.ts:302) |
| 16 | through the owner | [shown] app/_components/NextStepPractical.tsx:252 "Ask the court office how to have your claim moved." (src/lib/content-library/nextStepPractical.ts:298) |
| 17 | through the owner | [shown] app/builder/_components/StageAnswerPanel.tsx:877 passes the court city to the card (builder page 2 and the case page) |
| 18 | through the owner | [shown] app/builder/_flow/ResultsBlocks.tsx:69 courtCity={courtCityOf(record)} (the person sued's own-claim card) |
| 19 | MOVED | (fix/filing-by-court-office, round of 10 Dec 2026, Part 3.4: now stepOfficeOf(caseFile, stepId), to the card and its forms list) [shown] app/cases/[id]/forms/page.tsx:88-96 the Forms tab's "Forms for your next step" card is given NO court city, so it says "It is not recorded here yet" while the case page names the office. Moves to stepOfficeOf once PR #682 (edits this file) merges |
| 20 | MOVED | [shown] src/lib/case-system/caseFile/flowAnswers.ts:49-57 the "Court office where the claim is filed" line showed the raw typed answer ("the Ottawa courthouse on Elgin") while the card showed "Ottawa"; now the owner's words |
| 21 | through the owner | [shown] src/lib/case-system/flow/reviewLines.ts:57 page 2's review line, from flowAnswerLines |
| 22 | through the owner | [shown] src/lib/case-system/caseFile/storyLines.ts:141 the case page's line, from flowAnswerLines |
| 23 | through the owner | [shown] app/cases/_components/CaseFilePanel.tsx:162 renders that line (data-fact="sc-court-office", which the agreement check reads as the court office: tests/browser/acceptance/agreement.ts LINE_FACT) |
| 24 | through the owner | [shown] app/builder/_flow/CaseTogether.tsx:135 renders page 2's line (data-fact="sc-court-office") |
| 25 | through the owner | [shown] src/lib/case-system/copy/flowCopy.ts:40 the label; src/lib/case-system/intake/questionBank.ts:899 the question |
| 26 | MOVED | [shown, PDF] src/lib/case-system/forms/maps/form9A.ts:42, :95-97 the Defence's court boxes said "The court office is not held in the case record yet" when the record held it; now the court name box is filled from the owner |
| 27 | MOVED | [shown, PDF] src/lib/case-system/forms/maps/form8A.ts:24, :45 the Affidavit of Service's court boxes, the same |
| 28 | MOVED | [shown, PDF] src/lib/case-system/forms/maps/form10A.ts the Defendant's Claim's court boxes: through the owner's shared boxes (mapHelpers.ts courtOfficeNameBox, courtOfficeDetailBoxes) since round B1; the site owner decided on 15 Dec 2026 that for the person being sued it is the office on the claim served (places list docs/status/places/fix-court-office-every-form.md) |
| 29 | MOVED | [AI] src/lib/case-system/caseFile/aiContext/courtOffice.ts (from PR #677) returned null; now courtOfficeForAi reads courtOfficeOf (CARRIES true; scripts/verification/aiContextCarries.json 2 -> 3) |
| 30 | STILL OWN-WAY | [AI] src/lib/case-system/caseRecord.ts:234 "City: {record.city} (from their intake)" to the law chat (app/api/assistant/law/route.ts) and the strategy step: the home city, labelled only "City"; the court office is never given. Moves when those AI sites read the builder (Job 4b) |

Also corrected, not a place of the fact: src/lib/content-library/nextStepCardInventory.ts:116 said the office list's intro
"names the person's city"; since 2 Dec it names the claim's office city in Small Claims.

## Not this fact (not counted)

- Where the person lives: src/lib/case-system/caseFile/caseFile.ts heldLocation; src/lib/case-system/caseRecord.ts record.city;
  app/builder/page.tsx confirmedLocation; app/_components/HomeLocationGate.tsx; app/builder/_components/CourtAssistantChat.tsx
  knownLocation; the filing portal (src/lib/content-library/nextStepPractical.ts practicalFor). Job 6 / its own fact.
- Civil "Court or tribunal location": app/builder/_components/CivilIntake.tsx:159, :250, :486, :853;
  app/api/civil/analyze/route.ts:34; src/lib/case-system/orchestration/civilIntakeCanonicalAdapter.ts:194;
  src/lib/case-system/intakeReview.ts:77. Moved to Job 6.
- Family court office: src/lib/case-system/forms/maps/familyForm8.ts:31, familyForm10.ts:29, familyForm13.ts:27,
  familyForm13_1.ts:26. Moved to Job 6.
- Before filing (Form 7A): src/lib/case-system/forms/maps/form7A.ts:57-59: no office is chosen before the claim is filed.
- The admin PDF field mapper's key: app/admin/pdf-field-mapper/page.tsx:42 (admin only).
- The courthouse list (app/courthouses/*): every courthouse, the case is not known there.

## How searched

On 974b5add, in app/ and src/ (.ts, .tsx):
- the owner and its callers: `grep -rn -E "courtCityOf|rightCourtCityOf|courtCityIn|COURT_OFFICE_QUESTION|WRONG_PLACE_STEP|courtCityBelongs|courtCity\b"`;
- the stored keys: `grep -rn -E "\"sc-court-office\"|courtLocation|rightCourtLocation"`;
- the WORDS the person sees: `grep -rn -E "officeFiledAt|officeBelongsIn|officeNotKnown|officeAskHowToMove|next-step-court-office|not recorded here|court office is not held|courtOfficeNotHeld|Court office where the claim|Which Small Claims court office|Small Claims Court\"|Court location"`;
- the AI: `grep -rn -E "City: |Court location:|courtOfficeForAi"`.
The older draft's 96 rows were re-read; rows that are not this fact are listed above, not counted.

## Site files this branch changes

- src/lib/case-system/caseFile/courtCity.ts (the owner)
- src/lib/case-system/caseFile/flowAnswers.ts (row 20)
- src/lib/case-system/forms/maps/form9A.ts (row 26)
- src/lib/case-system/forms/maps/form8A.ts (row 27)
- src/lib/case-system/copy/formBoxCopy.ts (the reason beside the address and phone boxes)
- src/lib/case-system/forms/mapHelpers.ts (the court office boxes, read from the owner, for Forms 9A and 8A)
- app/api/generate-form/route.ts (row 4)
- src/lib/content-library/nextStepCardInventory.ts (the stale description)
- src/lib/case-system/caseFile/aiContext/courtOffice.ts (row 29)
