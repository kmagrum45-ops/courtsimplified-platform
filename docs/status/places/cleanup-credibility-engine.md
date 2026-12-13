# Places: cleanup/credibility-engine

The owner's decision of 12 Dec 2026: delete credibilityRiskEngine.ts and anything only it uses (CLAUDE.md s. 3: the site never grades a case).

## Every place

| Place | What it held | Change |
|---|---|---|
| src/lib/case-system/contradictions/credibilityRiskEngine.ts:1 | a risk level (minimal to critical) and score of the person's own credibility | deleted |
| src/lib/case-system/contracts/masterCaseBridge.ts:1017 | buildCredibilityAnalysis, emptyCredibilityAnalysis, the credibility level in the stored outstanding count, its warnings and next actions in the stored readiness and workflow lists, the snapshot's credibilityRiskLevel, the contradiction analysis's credibilityRiskScore and overallRisk | removed |
| src/lib/case-system/architecture/masterCaseSchema.ts:635 | CaseCredibilityRiskLevel, CaseCredibilityRiskFinding, CaseCredibilityAnalysis, MasterCaseSchema.credibilityAnalysis, CaseMemorySnapshot.credibilityRiskLevel, CaseContradictionAnalysis.credibilityRiskScore and overallRisk | removed |
| src/lib/case-system/contradictions/contradictionDetectionEngine.ts:534 | scoreCredibilityRisk and overallRisk, used only for the two credibility fields | removed; the contradiction findings stay |
| src/lib/case-system/contradictions/contradictionSchema.ts:89 | ContradictionSummary.credibilityRiskScore and overallRisk | removed |
| scripts/verification/journeyInvariants.ts:204 | the engine in the static scan list | replaced by a comment |
| docs/status/engine-inventory.md:57 and scripts/diagnosis/buildInventoryDoc.mjs:63 | the engine's KEEP row | the deletion noted |

Kept on purpose: the journeyBattery fixture records (scripts/verification/fixtures is never deleted; they hold past runs' output) and caseReviewFixtures.ts's comment about the fixture built to test it.

Left behind, removed after the separate review (13 Dec 2026): the "credibility-conflict" category, produced only by the
deleted engine (src/lib/case-system/architecture/masterCaseSchema.ts:259, src/lib/case-system/contradictions/contradictionSchema.ts:38); the inventory verdict now DELETED (docs/status/engine-inventory.md:57, scripts/diagnosis/buildInventoryDoc.mjs:63) and the stale caller at :56; the fixture comment (scripts/verification/fixtures/caseReviews/caseReviewFixtures.ts:498; the fixture itself is kept). (6)

## Owner

The saved case record built by masterCaseBridge.ts. Its readiness and workflow lists have no reader on any screen: the readers of `readiness.blockers` and `readiness.reasons` in app/ and src/ read the Civil engine's own master case (civilMasterCaseEngine.ts), not this one, and nothing reads `outstandingCount`.

## How searched

- `grep -rn "credibilityRiskEngine|assessCredibilityRisk|credibilityAnalysis|credibilityRiskScore|credibilityRiskLevel|CaseCredibility"` over the whole repository (after the change: only the fixture records, OUTSTANDING_ISSUES.md history and an audit JSON under docs/reference remain).
- `grep -rn "outstandingCount"` and `readiness\.(blockers|reasons)` over app/ and src/ for readers.
- `grep -rn "overallRisk"` over src/: types/proof-map.ts has its own unrelated field.
