# Legal job 2: the Civil lien and Evidence Act wording approved 22 and 23 Nov 2026 (PR #562 rebased onto main; site owner, 1 Jan 2027)

## Every place

- src/lib/case-system/stage-map/civilStages.ts:2472 — new quotes s. 31 (3), (6), (7) (LIEN_CA_31_3, _31_6, _31_7), listed on the lien-claimant and lien-on-title steps.
- src/lib/case-system/stage-map/civilStages.ts:2496 — LIEN_CA_35_1 quote in full (one shared quote, both lien steps).
- src/lib/case-system/stage-map/civilStages.ts:2520 — LIEN_CA_39_1 quote in full, ending "… as follows: …".
- src/lib/case-system/stage-map/civilStages.ts:2538 — new LIEN_CA_45_1; :2550 new LIEN_CA_47_1_1 (lien-on-title step).
- src/lib/case-system/stage-map/civilStages.ts:2616 — new LIEN_REG_5_3; :2622 new LIEN_REG_5_5 (served-with-lien-claim step).
- src/lib/case-system/stage-map/civilStages.ts:3011 — the lien-claimant step's four approved deadline paragraphs (deadlineWords).
- src/lib/case-system/stage-map/civilStages.ts:3793 — the lien defence deadline: regime "legislation-act", Legislation Act computation, the default-consequences sentence (:3798), statuteOrRegulationCounting (:3799), LIEN_REG_5_5 in its exceptions.
- src/lib/case-system/stage-map/civilStages.ts:5410 — civil:both:trial-date-set, the s. 52 (3) sentence.
- src/lib/case-system/stage-map/stageMap.ts:191 and :264 — the two optional fields, statuteOrRegulationCounting (deadline) and deadlineWords (step).
- src/lib/content-library/stageAnswers.ts:240 and :343 — the approved "statute or regulation" counting paragraph, shown only where a deadline asks for it.
- src/lib/content-library/stageRules.ts:43 — shows a step's deadlineWords after its rendered deadlines.
- src/lib/content-library/published/stageAnswers.published.json:11975 — civil:both:trial-date-set re-rendered (run-30); nothing else changed.
- scripts/content/savedQuoteMatch.ts:1 — the stage-map quote check moved out of verifyStageMap.ts (its inline copy deleted) with the two allowances the owner approved 23 Nov.
- scripts/verification/verifyStageMap.ts:50, :79, :133 — uses savedQuoteMatch.ts.
- scripts/verification/verifyCivilLienEvidence20261123.ts:1 — the check (each change in place, old texts gone, quotes word for word, the allowances still refuse wrong words); in package.json and the CI workflow.
- docs/status/needs-review-wording.md — section 59, rows 298 to 309, for the owner.
- docs/SOURCING_NOTES.md, SITE_MAP.md, docs/VERIFICATION_SUITES.md — the written notes and the suite index.

## Owner

The stage map (src/lib/case-system/stage-map/civilStages.ts) owns the Civil step quotes, deadlines and deadline words; stageAnswers.ts owns how a deadline box is rendered; savedQuoteMatch.ts is the one word-for-word check for stage-map quotes.

## How searched

`git grep -n "any person who preserves a claim for lien" -- src scripts` and `git grep -n "require information to be provided within a reasonable time" -- src scripts`: one shared quote each (civilStages.ts; the new check quotes it too), so both lien steps change together; docs/law-map/civil.json keeps its own draft (unverified, never shown). `git grep -n "can get a copy of the report" -- src`: the stage map and its published answer only. `git grep -n "const flat = " -- scripts/verification/verifyStageMap.ts` is empty after the move.
