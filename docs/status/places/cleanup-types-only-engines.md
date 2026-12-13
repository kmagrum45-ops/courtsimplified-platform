# Cleanup: the types-only engines (12 Dec 2026)

Site owner's approval, 12 Dec 2026: delete the "types-only engines" (cleanup audit, Table B, row B5:
`caseContextEngine.ts (1946), evidenceEngine.ts (1185), legalTheoryEngine.ts (1248)` + nine `types/*` files). Every
importer from outside the deleted set uses `import type`, so none of their code runs. The five types still used move
into `src/lib/case-system/types/civil-case.ts`. Nothing a person sees changes.

## Every place

Files deleted (12 files, 6,293 lines):

- src/lib/case-system/caseContextEngine.ts:1 (1,946 lines)
- src/lib/case-system/evidenceEngine.ts:1 (1,185 lines)
- src/lib/case-system/legalTheoryEngine.ts:1 (1,248 lines; its only importer was caseContextEngine.ts:12. Holds
  `LEGAL_THEORY_RULES`, unsourced theory lists with "commonWeaknesses"; no citation, URL or quote, so not library
  content)
- src/lib/case-system/types/case.ts:1 (366 lines)
- src/lib/case-system/types/document-generation.ts:1 (181 lines)
- src/lib/case-system/types/document-workspace.ts:1 (270 lines)
- src/lib/case-system/types/evidence.ts:1 (310 lines)
- src/lib/case-system/types/index.ts:1 (8 lines; its only importer was caseContextEngine.ts:22)
- src/lib/case-system/types/procedure.ts:1 (257 lines)
- src/lib/case-system/types/proof-map.ts:1 (142 lines)
- src/lib/case-system/types/strategy.ts:1 (221 lines)
- src/lib/case-system/types/timeline.ts:1 (159 lines)

The nine `types/*` files are imported only by each other, by `types/index.ts`, and (through `./types`) by
caseContextEngine.ts:22. `types/index.ts` also re-exported `./family-case`; every family importer reads
`./types/family-case.ts` directly (familyAffidavitNarrativeEngine.ts:8, familyAiIntakeNormalizer.ts:10,
familyCaseFileCatalogEngine.ts:5, familyEvidenceEngine.ts:8, familyFormRoutingEngine.ts:8, familyMasterCaseEngine.ts:2,
familyStrategyEngine.ts:7, familyWorkflowEngine.ts:9), so family-case.ts stays and nothing changes for them.

Importers changed (every one was `import type`):

- src/lib/case-system/types/civil-case.ts:1-8 (imported the five types; now declares them)
- src/lib/case-system/civilEvidenceEngine.ts:1 (`CaseRisk`, `CaseTimelineEvent` from ./caseContextEngine) and :3
  (`EvidenceItem` from ./evidenceEngine)
- src/lib/case-system/civilFormRoutingEngine.ts:1 (`CaseFormNeed`)
- src/lib/case-system/civilMasterCaseEngine.ts:1-6 (`CaseFormNeed`, `CaseReadiness`, `CaseRisk`, `CaseTimelineEvent`)
  and :8 (`EvidenceItem`)
- src/lib/case-system/civilStrategyEngine.ts:1 (`CaseRisk`)
- src/lib/case-system/civilWorkflowEngine.ts:2-6 (`CaseFormNeed`, `CaseRisk`, `CaseTimelineEvent`) and :8
  (`EvidenceItem`)
- src/lib/case-system/civilCaseFileCatalogEngine.ts:1 (`EvidenceItem`)
- src/lib/case-system/orchestration/civilIntakeCanonicalAdapter.ts:5 (`EvidenceItem` from ../evidenceEngine)

Types moved, all to src/lib/case-system/types/civil-case.ts (doc comments kept):

- `CaseTimelineEvent` from caseContextEngine.ts:58-66
- `CaseFormNeed` from caseContextEngine.ts:68-77
- `CaseRisk` from caseContextEngine.ts:79-92
- `CaseReadiness` from caseContextEngine.ts:109-114 (same shape as types/case.ts:196-219, whose doc comment is kept)
- `EvidenceItem` from evidenceEngine.ts:18-43
- and the three small types they need: `CaseStage` (caseContextEngine.ts:26-35, used by `CaseFormNeed.stage`),
  `EvidenceStrength` (types/case.ts:39-44, used by `CaseTimelineEvent.confidence`), `RiskSeverity` (types/case.ts:46,
  used by `CaseRisk.severity`). These are declared in civil-case.ts without export unless a civil engine needs them.

Suites and lists that named the deleted files:

- scripts/verification/verifySideOneOwner.ts:249 (entry for caseContextEngine.ts removed)
- scripts/verification/caseFileGuardAllowed.json:1992, :2000, :3387 (entries for caseContextEngine.ts and
  legalTheoryEngine.ts removed; the list only shrinks)
- scripts/verification/caseFileGuardBaseline.json:2724, :2732, :4280 (same entries removed)
- scripts/diagnosis/buildInventoryDoc.mjs:20, :70, :144: left as is. It is the one-off generator of the 6 Dec
  inventory (docs/status/engine-inventory.md); the three lines are text in that historical record (one is the 6 Dec
  decision to delete these engines), no suite or workflow runs it, and it reads no deleted file.
- docs/VERIFICATION_SUITES.md: regenerated (`npm run docs:suites`), no change committed: its only change, 377 to 378 documented, is drift
  already on origin/main 67c64602 (the same command there gives the same line).

Left as is (historical mentions only): app/builder/page.tsx:824, :837-838 (comment about an earlier change),
src/lib/case-system/intelligence/intelligenceTypes.ts:664 (comment about a past rename), docs/ARCHITECTURE.md,
docs/MASTER_PLAN.md, docs/OUTSTANDING_ISSUES.md, docs/status/engine-inventory.md, docs/status/places/fact-amount.md:570.

## Owner

`src/lib/case-system/types/civil-case.ts` owns the five types the Civil engines still use. The deleted engines had no
run-time job, so nothing replaces them.

## How searched

- `grep -rnE "[\"'/](caseContextEngine|evidenceEngine|legalTheoryEngine)[\"']"` over every .ts/.tsx/.js/.mjs/.cjs/.json
  file outside node_modules and .next: only the importers above, each `import type`, plus caseContextEngine's own
  run-time imports of evidenceEngine (:6) and legalTheoryEngine (:12), both inside the deleted set.
- `grep -rnlE "caseContextEngine|evidenceEngine|legalTheoryEngine"` over the whole repository (not .git): the files
  listed above under suites and historical mentions.
- `grep -rnE "types/(case|document-generation|document-workspace|evidence|index|procedure|proof-map|strategy|timeline|family-case|civil-case)"`
  and `grep -rnE "case-system/types[\"']|[\"']\./types[\"']|[\"']\.\./types[\"']"`: the nine files are imported only
  inside the set and by caseContextEngine.ts:22.
- For each of the 138 names exported by the twelve files, `grep -rlw <name>` over app, src, scripts: every hit outside
  the set is either one of the importers above or a different declaration with the same name (for example `CaseFile`
  in caseFile/caseFile.ts, `CaseStage` in stage-map/); `npx tsc --noEmit -p .` confirms after the deletion.
- `grep -nE "s\. ?[0-9]|r\. ?[0-9]|Form [0-9]+[A-Z]|O\. Reg|https?://|canlii|ontario\.ca"` over the twelve files: only
  the trigger words "s.7" and "s.15" in legalTheoryEngine.ts:712-714. No citation, quote, form or source is deleted.
