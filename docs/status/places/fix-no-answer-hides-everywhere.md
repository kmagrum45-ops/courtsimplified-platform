# B6: an answer of "No" hides everything it rules out, everywhere (owner, 1 Jan 2027, item B6; reg7 R71, R88)

"An answer of 'No' hides everything it rules out, everywhere (checklist, preparation bar, drafts, the new feature): L-1's
cancellation and refund points after 'No'."

## Every place

- src/lib/case-system/caseFile/cpaQuestions.ts:127 — the one owner: `answersRuleOut(file, words)` (the test), `ruledOutByAnswers` (now also a procedural note, by its text: it returned false for every note) and `kindAsAnswered(type, file)` (the kind as the answers leave it).
- src/lib/case-system/applicability/itemApplies.ts:29 — reads ruledOutByAnswers: the checklist, the preparation bar, the Documents page and the strategy list (all through scResults). Notes now follow too. No change of its own.
- src/lib/case-system/intake/claimTypeOverviewContent.ts:193 `overviewContentOf` — the case page's "What you told us" panel (IntelligenceOverviewPanel): "Points the court may need clarified" and "Evidence to organize or confirm" from kindAsAnswered (were every item).
- src/lib/case-system/results/storyFit.ts:81 — the story-fit AI list: no evidence or topic of a ruled-out item is offered.
- src/lib/case-system/flow/elementMapForKind.ts:32 — a ruled-out item is not added to the element map.
- src/lib/case-system/evidence/evidenceRecord.ts:140 `itemsOf` — a ruled-out item already in the element map (pressed "I have this" before the "No") is left out of the evidence record: "Still to do" (caseReview/caseCheck.ts:189), every draft's "you said you have this" lines (drafts/recordDrafts.ts via evidenceLines), the Check-my-case-file AI prompt (caseReview/caseReviewModel.ts) and the Case file's "Linked to" column.
- scripts/verification/verifyEvidenceLinks.ts check 13 — each place above, on L-1 with "No", fails on the old code.

Not changed, found: the Small Claims analyze route (app/api/small-claims/analyze/route.ts, intelligence/courtSimplifiedBrain.ts, groundedCognition.ts buildSourcePack) has no caller on the site; the strategy (off) gets no answers. The 7A/9A reasons draft sends no kind items (forms/reasonsDraftCase.ts).

## Owner

cpaQuestions.ts answersRuleOut: every reader of a kind's items asks it, directly or through itemApplies / kindAsAnswered.

## How searched

`grep -rln plaintiffElements src app` (15 files) and `grep -rn defendantConsiderations src app`, each reader traced to its screen or AI call; readers of the element map through evidence/evidenceRecord.ts.
