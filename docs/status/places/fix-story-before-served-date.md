# Places list: fix/story-before-served-date (the story comes first; the served day is asked after it, only when the story did not give it)

Owner's live Chrome test, 29 Dec 2026, item 9: "Daniel was asked the day he got the papers BEFORE telling his story; the
story comes first, and a fact the story gives is never asked." Regression line R56: "The story box comes before any question
about the day the papers arrived. No question asks a fact the story already gave."

## The fact

The day the papers that started the case reached the person responding to it (`servedDate`, label "Day you got the papers");
for a Defendant's Claim (Form 10A) the day THAT claim was served on them (`claimAgainstYouServedDate`). Until this change the
start questions asked it ("What day did you get the papers?", situation.receivedOn) right after the papers picture, above
the story box on Small Claims page 1, so it came before the story and was asked even when the story said it.

## Every place

Stored:
- src/lib/case-system/situation/situation.ts:46 `Situation.receivedOn` (the start answer; kept readable for old saved cases, situationOf line 74).
- src/lib/case-system/caseFile/caseFile.ts:451 the case file's slot `servedDate` (or `claimAgainstYouServedDate` for 10A) given from situation.receivedOn, source "situation:received" (kept for old cases).
- src/lib/case-system/caseFile/caseFile.ts:511 Family's own form (family.servedDate, the timeline line, app/builder/_components/guidedFields.ts:78).
- src/lib/case-system/caseFile/caseFile.ts:609 a step-page date answer (sc-date-claim-served etc., factsOfQuestion.ts:124-128), never for the person who brings the case.
- builder.initialAnswers["sc-date-claim-served"]: page 1's answer by question id, and the story's day held there "from your story, not yet confirmed" (src/lib/case-system/flow/storyAnswers.ts:121 readingQuestionsAsked + src/lib/case-system/caseFile/pageOneReading.ts:72).

Worked out:
- src/lib/case-system/caseFile/situationHeld.ts:62 fills situation.receivedOn from a servedDate held elsewhere (known or "not sure"), so the top line and old start answers read it.
- src/lib/case-system/situation/situation.ts:419 situationAnswers.servedOn (the start's day, placed on the papers' date question by withSituationDates / withoutSituationDates).
- src/lib/case-system/caseFile/caseFile.ts:1788-1798 withCaseFileDates places a held served day on the court's own served-date question (sc-date-claim-served for Small Claims and Civil, case-date-served-with-application for Family).
- src/lib/case-system/caseFile/factRegistry.ts:85 the rule: servedDate applies when papers exist and the person was not served with a defendant's claim; factRegistry.ts:86 and :237 `servedWithDefendantsClaim`. CHANGED: also when the papers the person picked are a Defendant's Claim (Form 10A), the same split caseFile.ts:451 already makes.
- src/lib/case-system/flow/storyStated.ts:335 the story's served day goes to `claimAgainstYouServedDate` only when the step counts from it. CHANGED: whenever the registry says that fact is this person's (the step, or the 10A papers), so a 10A story day is held, not asked.
- The story's day itself: the rules reader (storyReadOf servedDate, pageOneReading.ts:37 RULES_READER_FACTS).

Asked:
- app/_components/SituationQuestions.tsx:45 RECEIVED_QUESTION "What day did you get the papers?" and its box (lines 121-140), shown when src/lib/case-system/situation/situation.ts:150 nextSituationQuestion returns "received" (after "papers", before "court" and "stage"); the Change review's order at SituationQuestions.tsx:158 and situationQuestionApplies at situation.ts:139. Shown above the story on Small Claims page 1 (app/_components/HomeLocationGate.tsx:658 SituationInline, 325 situationOpen blocks Continue) and as the builder gate for Civil and Family (app/_components/IntakeRecovery.tsx:751 incomplete, 814/836). REMOVED from all of these: no start question asks the day.
- src/lib/case-system/caseFile/missingFacts.ts:204 FLOW_QUESTIONS (line numbers in this list are origin/main's unless marked new; the new row is missingFacts.ts:222) (page 1's questions, under the story; app/builder/_flow/CaseQuestions.tsx:205). ADDED: servedDate, asked of the person responding (the person who got the papers) as "What day did you get the papers?" under the Small Claims question id sc-date-claim-served; not asked when the story holds the day (storyAnswers holds it, page 2 confirms it) or the case file holds it from anywhere. The Defendant's Claim day is the existing claimAgainstYouServedDate row (missingFacts.ts:224 after the change).
- Civil and Family: their own chat asks it after the story, with the story's day offered (app/builder/_components/guidedFields.ts:173 Family servedDate, :289 Civil serviceDetails; app/builder/_components/FamilyIntake.tsx:796/883 skip it when the start answers held it). Unchanged; with the start question gone, they now ask it in every new case.
- The step page's date questions (app/builder/_components/StageAnswerPanel.tsx, factPlaces.ts "step" row: sc-date-claim-served). Unchanged.
- Page 1's essentials sc-defendant-service-method ("How and when was the Plaintiff's Claim delivered to you", questionBank.ts:505) and sc-defendant-claim-received (questionBank.ts:417). Unchanged. Found, not fixed: the "when" half of sc-defendant-service-method still shows on page 1 when the story gave the day (it was so on origin/main too, after the start question).
- The start question refused a day after today and a day without its year (SituationQuestions.tsx:128-131, item 12). Page 1's date box (app/builder/_flow/CaseQuestions.tsx, `bank.answerType === "date"`) refuses neither; a month-only day follows the owner's 8 Dec rule ("day not given yet", the day asked on page 2). FIXED in this branch: page 1 refuses a served day after today with the start question's own words (src/lib/case-system/situation/situation.ts servedDayNote, the words in src/lib/case-system/copy/flowCopy.ts SERVED_DAY_AFTER_TODAY; app/builder/_flow/CaseQuestions.tsx save keeps nothing and shows the note). Checked by test:situation (item 12, negative control). tests/browser/items-8-12.spec.ts test 12 (the removed start question) is replaced by a comment pointing at that check.

Shown:
- src/lib/case-system/situation/situation.ts:296 the top line's "served <day>" (from receivedOn, which situationHeld fills once the day is held).
- src/lib/case-system/flow/reviewLines.ts:36-41 page 2's lines (REVIEWED_FACTS). CHANGED: the comment (the day is now page 1's question); servedDate is listed once.
- app/cases/_components/CaseFilePanel.tsx:31 and app/_components/ChangeAnswer.tsx:46 (the case page, a day with Change); src/lib/case-system/copy/factLabels.ts:24 the label. Unchanged.
- src/lib/case-system/caseFile/factPlaces.ts:130 the situation row's servedDate ask. CHANGED: removed (the start no longer asks it); :190 the Small Claims questions row already lists sc-date-claim-served.

Copy:
- src/lib/case-system/copy/flowCopy.ts: SERVED_DAY_QUESTION, the owner's words "What day did you get the papers?", moved here from SituationQuestions.tsx:45 so page 1 asks it in the same words (text by id).

## How searched

- grep -rn over app/ src/ scripts/ tests/ for `receivedOn`, `"received"`, `RECEIVED_QUESTION`, `servedDate`, `claimAgainstYouServedDate`, `sc-date-claim-served`, `case-date-served-with-application`, `SERVED_DATE_QUESTION`, `nextSituationQuestion`, `situationQuestionApplies`, `situationWithHeld`, `FLOW_QUESTIONS`, `missingFacts(`, `REVIEWED_FACTS`, `servedWithDefendantsClaim`.
- grep -rn for the on-screen words "What day did you get the papers", "Day you got the papers", "Save the date", "I don't know the date", "situation-date-input".
- A probe on origin/main (scratch script, deleted): a served Small Claims defendant whose story says "I was served on November 2, 2026" had nextSituationQuestion = "received" before the story, and page 1's list never held or asked the day.

## Owner

- Which start questions are asked, in order: src/lib/case-system/situation/situation.ts nextSituationQuestion / situationQuestionApplies.
- Which page-1 questions are asked: src/lib/case-system/caseFile/missingFacts.ts FLOW_QUESTIONS / flowQuestions, gated by src/lib/case-system/caseFile/factRegistry.ts factApplies.
- What the story holds for a page-1 question: src/lib/case-system/caseFile/pageOneReading.ts and src/lib/case-system/flow/storyAnswers.ts.
- Files this branch changes: src/lib/case-system/situation/situation.ts, app/_components/SituationQuestions.tsx, src/lib/case-system/caseFile/missingFacts.ts, src/lib/case-system/caseFile/factRegistry.ts, src/lib/case-system/flow/storyStated.ts, src/lib/case-system/flow/reviewLines.ts, src/lib/case-system/caseFile/factPlaces.ts, src/lib/case-system/copy/flowCopy.ts.
