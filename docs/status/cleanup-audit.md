# Cleanup audit: dead code and second copies (report only, 12 Dec 2026)

> **Owner's order, 12 Dec 2026:** "CLEANUP AUDIT, start the REPORT now ... Post the table (file, lines, used by, duplicate
> of, delete / move to owner / keep and why), and the total lines that would go." Report only: nothing below is deleted yet.
> Deleting happens in tested PRs, each listing what it deletes, with full desktop and phone runs.
>
> Checked by hand after the audit agent wrote it (12 Dec 2026): caseContextEngine, evidenceEngine and legalTheoryEngine are
> imported only with `import type` (civilMasterCaseEngine.ts:1-8, civilWorkflowEngine.ts, types/civil-case.ts:1-8); no
> screen calls /api/small-claims/analyze (one comment in guided-turn/route.ts:33); /api/generate-form is called only from
> FormsWorkspace.tsx:838.
>
> **Since this report:** `src/lib/case-workspace/clientOcr.ts` (Table A, "owner decides") is called from this PR
> (fix/read-photos-and-scans, the owner's 12 Dec order to read photos and scans), so it leaves the dead list.


Worktree: a clean copy, detached at origin/main `5f09d328` (#766). Nothing was deleted, committed or pushed.
Library content (laws, rules, claim kinds, stage map, forms, `docs/sources`, anything holding statutes, rules or quotes) is
never marked "delete" below; at most "keep" or "move to owner".

## 1. Method

Commands (all free; no OpenAI, no build, no dev server):

- `npx --yes knip@5` (5.88.1), two configs, kept outside the repository, `"next": false`
  with the Next entry points written out by hand: `app/**/{page,layout,route,error,not-found,loading,template,default,global-error}.tsx`,
  `middleware.ts`, `instrumentation.ts`, `next.config.ts`; project = `app/**`, `src/**`.
  - **all**: those entries plus `scripts/**` and `tests/**`. Result: **0 unused files**, 477 unused value exports, 518 unused types.
  - **prod** (`--production`, entries marked `!`): only what the site serves. Result: **10 files the site never reaches**, 940 value
    exports and 557 types the site never uses. (Without `--production` knip silently adds every `package.json` script as an
    entry, which made the first "prod" run report 0 files; caught and rerun.)
- `audit/analyze.cjs` (TypeScript compiler API): for each export knip reports, the declaration's span (with its doc comment) and
  whether the file uses the name itself. **148 exports are fully dead** (never used anywhere, not even in their own file); the
  other **847 are used inside their own file** (drop only the word `export`; 0 lines go).
- `audit/graph.cjs`: my own import graph (static imports, `export from`, `import()`, `require`, `import("x")` types) over app/,
  src/, scripts/, tests/. Used for "used by", for **types-only** reachability (a file the site reaches only through `import type`,
  so its code never runs), and for "what else falls if X goes" (`rdrop`: files reachable at run time only through X).
- `npm run test:one-decider` and `npm run test:reachability` run as they are: one-decider "Second copies: 59 -> **44**" (not 43:
  the list holds 44 entries with status "second" today; unsure where 43 came from, probably an earlier count); reachability
  "7 unreachable, 7 declared dormant".
- Line counts: `wc -l`.

Caveats (say so):

- knip misses an import whose module is loaded with `await import()` into a variable: five exports it calls dead are used by suites
  that way (`aiSpendLimit.ts` `set*ForTests`, `safetyNoticeOnce.ts`). They are marked "keep" in Table A.
- Several suites read source **text** (grep a file for a name), not imports: `test:fact-places` (`factPlaces.ts` names readers),
  `test:usual-wait-agrees`, `test:a2i-guard`, the shrink-only lists `oneDeciderAllowed.json`, `oneWriterAllowed.json`,
  `caseFileGuardAllowed.json`/`Baseline.json`, `verifySideOneOwner.ts`. A deletion lowers or removes entries there; each group
  below lists the suites it touches. Run the text-reading suites too (memory rule), not only importers.
- "Fully dead" counts a name mentioned in a comment in its own file as a use, so it under-reports (safe direction).
- Types-only detection counts only `import type` / all-`type` specifiers; a plain `import { SomeType }` counts as run time. So the
  types-only list is a lower bound.
- The old form filler depends on database rows (`pdf_overlay_fields`). I could not and did not query production. The seed snapshot
  (`supabase/snapshots/20260822_catalogue_data_snapshot.sql`) holds **2 rows, one form** (Civil Form 18B, `rcp-18b-e.pdf`, fields
  `plaintiffName`, `plaintiffAddress`, both at the same x/y). Production may hold more: **unsure**; count before deleting.
- "Which page a person sees change" is from reading the code, not from a run.

## 2. Table A: dead code

### A1. Files the site never reaches (knip prod; 0 files are unused by everything)

| file | lines | used by | recommendation + why |
|---|---|---|---|
| src/lib/case-workspace/clientOcr.ts | 325 | tests only: `verifyWorkspaceOcr.ts` | **owner decides (delete unless Part 2.2 wires it)**: in-browser OCR of photographed uploads, never mounted; not in case-system, so `test:reachability` does not see it. Part 2.2 (uploads read, #766) is the place that would use it. If not wired there: delete with `verifyWorkspaceOcr.ts`. |
| src/lib/case-system/chat/libraryChat.ts | 415 | `assembleChatAnswer.ts`; tests: `verifyLibraryChat.ts`, `scripts/eval/chatCases.ts` | **owner decides**: declared dormant (`verifyReachability.ts` DELIBERATELY_DORMANT) "until the assistant is consolidated onto one chat (MASTER_PLAN build order 6B), when it is either wired to the page or deleted". `docs/PLAN.md` (5 Dec reset) calls MASTER_PLAN history, so that decision has no current owner. |
| src/lib/case-system/chat/assembleChatAnswer.ts | 173 | tests: `verifyLibraryChat.ts`, `scripts/eval/chatCases.ts` | **owner decides**, with libraryChat (same dormant reason). |
| src/lib/case-system/flow/understoodLines.ts | 17 | tests: `verifyUnderstoodStable.ts` | **keep for now**: its dormant reason says "delete both once page 2 has its own stability check". |
| src/lib/case-system/caseFile/factPlaces.ts | 367 | tests: `verifyFactPlaces.ts` | **keep**: build-time declaration by design (dormant reason). |
| src/lib/case-system/caseFile/factMeanings.ts | 108 | tests: `verifyFactMeanings.ts` | **keep**: build-time declaration by design. |
| src/lib/case-system/storage/storyDataRegistry.ts | 79 | tests: `verifyStoryDataRegistry.ts` | **keep**: registry by design. |
| src/lib/case-system/sources/statutoryProvisions.ts | 559 | tests: `verifyCitedProvisions.ts` | **keep (library)**: vendored provisions governance. |
| src/lib/content-library/smallClaimsForms.ts | 98 | tests: `verifyRulesCorpus.ts` | **keep (library)**: forms parsed from `docs/sources/corpus/small-claims-forms-table.txt`. |
| src/lib/content-library/smallClaimsStartingSteps.ts | 80 | tests: `verifyOverviewRelevance.ts` | **keep (library)**: rule text paraphrases of O. Reg. 258/98 with pinpoints. |
| src/lib/case-system/intake/moreClaimTypes/plan.json | 1316 | read with fs by `scripts/content/fingerprintBatch.ts`, `verifyCatalogueVerification.ts`, `runCaseSimulationFactory.ts` | **keep (library: claim kinds plan)**. |
| src/lib/case-system/storage/directStorageAllowlist.json | 16 | read by `verifyStoryDataRegistry.ts` | **keep**: suite data. |
| src/lib/content-library/courts/ministryCourthouses.json | 7101 | read by `scripts/sources/buildMinistryCourthouses.ts`, `verifyMinistryCourthouses.ts` | **keep (library: courthouses)**. |

### A2. Unused exports inside used files

148 exports are used nowhere (not in app, src, scripts, tests, nor inside their own file). Full list with line spans is at the end
of this section. Of them: **64 delete (458 lines)**; 42 keep (290 lines: library files, or used by a suite in a way knip misses);
the rest sit in files Table B removes whole (687 lines, counted in B), in the analysis chain (74 lines, go with it), or in
`clientOcr.ts` (133 lines, go with its file row).

The largest firm "delete" items: the `createEmpty*` factories nobody calls in `types/*` (counted in B, whole files),
`builderTypes.ts` `normalize`/`includesAny`/`hasMeaningfulText`/`normalizeBuilderStage` (31 lines), `copy/flowCopy.ts` 13 unused
texts (30), `utils.ts` five helpers (41), `explainProvision.ts` `numbersInWords` (24),
`AskedField.tsx` the unused `AskedField` component (22), `storyAnswerProposals.ts` `proposeDepthAnswersFromStory` (20),
`proceduralStateArchitecture.ts` two types (43).

Also (appendices at the end, not counted as lines that go):
- **847 exports used only inside their own file** (drop the word `export`, 0 lines): Appendix 1, by file.
- **523 exports only scripts/tests use** (the site never calls them; deleting means changing those suites): listed in
  a local file (testsOnlyExports.md, outside the repository)
  (185 files). Not recommended for deletion as a block; many are pure functions exported for their suite.

| file:lines | lines | name | used by | recommendation + why |
|---|---|---|---|---|
| app/_components/AskedField.tsx:72-93 | 22 | `AskedField` | nothing (knip, all entries) | **delete**: CivilIntake/FamilyIntake import only useBoxesFollow from this file; the AskedField component has no importer. oneWriterAllowed.json:788 lists the file (lower its count if it counts the component) |
| app/_components/usualWait.ts:1-6 | 6 | `USUAL_WAIT_WORDS` | nothing (knip, all entries) | **keep**: test:usual-wait-agrees reads it (usualWait.ts:4) |
| app/builder/_components/builderTypes.ts:226-233 | 8 | `normalize` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| app/builder/_components/builderTypes.ts:235-237 | 3 | `includesAny` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| app/builder/_components/builderTypes.ts:239-241 | 3 | `hasMeaningfulText` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| app/builder/_components/builderTypes.ts:265-281 | 17 | `normalizeBuilderStage` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| app/builder/_components/motionToChange.ts:217-220 | 4 | `asksToChangeOrder` | nothing (knip, all entries) | **delete**: unused decider; also delete its oneDeciderAllowed.json entry (the suite fails on a stale entry) |
| app/builder/_components/motionToChange.ts:227-230 | 4 | `servedWithMotionToChange` | nothing (knip, all entries) | **delete**: unused decider; also delete its oneDeciderAllowed.json entry (the suite fails on a stale entry) |
| app/builder/_components/proposalCard.ts:59-67 | 9 | `answerWords` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/components/case-workspace/VerifiedServingPanel.tsx:142-142 | 1 | `default` | nothing (knip, all entries) | **remove the default export only**: CaseWorkspace.tsx:47 imports the named VerifiedServingPanel; the duplicate default export is unused (1 line) |
| src/lib/audit/aiCallLog.ts:288-315 | 28 | `recordOutputGuardBlock` | nothing (knip, all entries) | **keep**: verifyA2iGuard.ts:416 reads the source and wants a caller; aiQuarterlyReport.ts:258 says it has none: a finding, not a delete (unsure which is right) |
| src/lib/case-system/applicability/catalogueConditions.generated.ts:1837-1841 | 5 | `HELD_FOR_OWNER` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/case-system/authority-intelligence/authorityRegistryArchitecture.ts:277-278 | 2 | `AUTHORITY_REGISTRY_ARCHITECTURE_VERSION` | nothing (knip, all entries) | **goes with the analysis chain (Table B)**: file is in the chain Table B moves to the owner |
| src/lib/case-system/authority-intelligence/authorityRetrievalEngine.ts:623-641 | 19 | `retrieveTopVerifiedAuthorities` | nothing (knip, all entries) | **goes with the analysis chain (Table B)**: file is in the chain Table B moves to the owner |
| src/lib/case-system/authority-intelligence/authorityRetrievalEngine.ts:643-646 | 4 | `getAuthorityById` | nothing (knip, all entries) | **goes with the analysis chain (Table B)**: file is in the chain Table B moves to the owner |
| src/lib/case-system/authority-intelligence/authorityRetrievalEngine.ts:648-650 | 3 | `getAuthorityTopicGroups` | nothing (knip, all entries) | **goes with the analysis chain (Table B)**: file is in the chain Table B moves to the owner |
| src/lib/case-system/authority-intelligence/verifiedAuthoritySeedRegistry.ts:1321-1323 | 3 | `getVerifiedAuthoritySeedEntries` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/case-system/authority/authoritySourceSchema.ts:173-183 | 11 | type `AuthorityCollection` | nothing (knip, all entries) | **goes with the analysis chain (Table B)**: file is in the chain Table B moves to the owner |
| src/lib/case-system/builderDraftStorage.ts:23-23 | 1 | `GUEST_INTAKE_SESSION_STORAGE_KEY` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/builderDraftStorage.ts:108-119 | 12 | `clearCompactBuilderDraft` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/caseContextEngine.ts:1783-1799 | 17 | `updateCaseContextEvidence` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/caseContextEngine.ts:1801-1814 | 14 | `addCaseFact` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/caseContextEngine.ts:1816-1832 | 17 | `addCaseFormNeed` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/caseContextEngine.ts:1834-1863 | 30 | `buildCaseContextStoragePayload` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/caseContextEngine.ts:1865-1947 | 83 | `restoreCaseContextFromPayload` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/caseFile/amounts.ts:19-19 | 1 | `AMOUNT_OWN_LABEL` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/caseFile/amounts.ts:22-23 | 2 | `amountAttrs` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/caseFile/caseFile.ts:991-995 | 5 | `withTurnedDown` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/caseFile/caseFile.ts:1376-1379 | 4 | `heldDocuments` | nothing (knip, all entries) | **keep**: factPlaces.ts:40 names it and test:fact-places checks the reader exists; delete only with that entry |
| src/lib/case-system/caseFile/storyOffers.ts:30-35 | 6 | `FROM_YOUR_STORY_WE_FOUND` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/claim-types/catalogue.ts:19-21 | 3 | `profileById` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/case-system/copy/askCopy.ts:78-79 | 2 | `FORM7A_FOUND_QUESTION` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/copy/askCopy.ts:80-80 | 1 | `FORM7A_FOUND_YES` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/copy/askCopy.ts:81-81 | 1 | `FORM7A_FOUND_NOT_RIGHT` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/copy/askCopy.ts:82-83 | 2 | `FORM7A_HELD_HEADING` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/copy/flowCopy.ts:9-14 | 6 | `FLOW_STEP_HEADINGS` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/copy/flowCopy.ts:16-17 | 2 | `UNDERSTOOD_INTRO` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/copy/flowCopy.ts:18-18 | 1 | `UNDERSTOOD_YES_ALL` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/copy/flowCopy.ts:19-19 | 1 | `UNDERSTOOD_NOTHING` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/copy/flowCopy.ts:49-50 | 2 | `KIND_NOT_CHOSEN` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/copy/flowCopy.ts:51-51 | 1 | `FLOW_CONTINUE` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/copy/flowCopy.ts:121-122 | 2 | `QUESTIONS_LEFT` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/copy/flowCopy.ts:123-123 | 1 | `QUESTIONS_NONE_LEFT` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/copy/flowCopy.ts:124-124 | 1 | `QUESTIONS_SAVE` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/copy/flowCopy.ts:130-131 | 2 | `REVIEW_INTRO` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/copy/flowCopy.ts:132-132 | 1 | `REVIEW_CONFIRM` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/copy/flowCopy.ts:158-159 | 2 | `FLOW_SEE_NEXT_STEP` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/copy/flowCopy.ts:226-233 | 8 | `asSentences` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/copy/formBoxCopy.ts:80-80 | 1 | type `FormBoxWhyId` | nothing (knip, all entries) | **delete**: unused type |
| src/lib/case-system/copy/storyGuidance.ts:50-53 | 4 | `storyTooLong` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/dates.ts:534-537 | 4 | `monthNumber` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/dates.ts:757-760 | 4 | `yearChoicesFor` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/deadlines/serviceEffectiveDate.ts:367-372 | 6 | `FAMILY_POSTCARD_WAY` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/case-system/events/caseEventTypes.ts:24-24 | 1 | `SMALL_CLAIMS_RULES_CITATION` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/case-system/events/caseEventTypes.ts:25-25 | 1 | `SMALL_CLAIMS_RULES_CONSOLIDATION` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/case-system/evidence/evidenceReference.ts:130-141 | 12 | `formatFileSize` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/evidenceEngine.ts:3-3 | 1 | type `EvidenceStrength` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/family/childSupportDraftEngine.ts:462-463 | 2 | `DRAFT_ELEMENT_IDS` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/family/childSupportFlaPath.ts:37-37 | 1 | `FLR_URL` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/case-system/family/childSupportFlaPath.ts:244-281 | 38 | `SCHEDULE_III_ITA_REFERENCES` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/case-system/family/childSupportFlaPath.ts:283-317 | 35 | `SCHEDULE_III_SHAPE` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/case-system/family/familyFormsRegistry.ts:35-35 | 1 | `FAMILY_LAW_RULES_CITATION` | nothing (knip, all entries) | **goes with the analysis chain (Table B)**: file is in the chain Table B moves to the owner |
| src/lib/case-system/family/marriedOnly.ts:106-109 | 4 | `leavesOutMarriedOnly` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/familyStrategyEngine.ts:88-103 | 16 | `CLRA_BEST_INTERESTS_SOURCE_URL` | nothing (knip, all entries) | **goes with the analysis chain (Table B)**: file is in the chain Table B moves to the owner |
| src/lib/case-system/familyStrategyEngine.ts:104-105 | 2 | `CLRA_BEST_INTERESTS_CITATION` | nothing (knip, all entries) | **goes with the analysis chain (Table B)**: file is in the chain Table B moves to the owner |
| src/lib/case-system/familyStrategyEngine.ts:106-106 | 1 | `CLRA_BEST_INTERESTS_VERIFIED_AT` | nothing (knip, all entries) | **goes with the analysis chain (Table B)**: file is in the chain Table B moves to the owner |
| src/lib/case-system/familyStrategyEngine.ts:108-122 | 15 | `CLRA_BEST_INTERESTS_FACTORS` | nothing (knip, all entries) | **goes with the analysis chain (Table B)**: file is in the chain Table B moves to the owner |
| src/lib/case-system/forms/maps/index.ts:66-69 | 4 | `neededFacts` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/case-system/forms/maps/index.ts:71-74 | 4 | `neededWording` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/case-system/forms/partyBoxes.ts:62-67 | 6 | `wholeNameNote` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/intake/defaultProceedings.ts:27-27 | 1 | `RULE_11_VERIFIED_AT` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/case-system/intake/defaultProceedings.ts:28-28 | 1 | `RULE_11_CONSOLIDATION` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/case-system/intake/safetyNoticeOnce.ts:33-43 | 11 | `safetyNoticeToShow` | nothing (knip, all entries) | **keep**: used by verifySafetyFooter through a dynamic import (:128) |
| src/lib/case-system/intake/safetyNoticeOnce.ts:66-69 | 4 | `startNewPageLoad` | nothing (knip, all entries) | **keep**: used by verifySafetyFooter through a dynamic import |
| src/lib/case-system/intake/storyAnswerProposals.ts:338-357 | 20 | `proposeDepthAnswersFromStory` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/intakeReview.ts:524-526 | 3 | `invalidateReview` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/intelligence/intelligenceTypes.ts:938-950 | 13 | type `IntelligenceTestScenario` | nothing (knip, all entries) | **delete**: unused type |
| src/lib/case-system/knowledge/legalAuthorityRegistry.ts:423-425 | 3 | `getAuthorityRegistry` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/case-system/knowledge/legalAuthorityRegistry.ts:459-467 | 9 | `mayUseAuthorityForCitation` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/case-system/knowledge/legalReasoningProfiles.ts:324-326 | 3 | `getLegalReasoningProfiles` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/case-system/parties/parties.ts:126-127 | 2 | `kindToAsk` | nothing (knip, all entries) | **delete**: unused decider; also delete its oneDeciderAllowed.json entry (the suite fails on a stale entry) |
| src/lib/case-system/procedure/proceduralStateArchitecture.ts:381-419 | 39 | type `ProceduralStateBuildInput` | nothing (knip, all entries) | **delete**: unused type |
| src/lib/case-system/procedure/proceduralStateArchitecture.ts:421-424 | 4 | type `ProceduralStateBuildOutput` | nothing (knip, all entries) | **delete**: unused type |
| src/lib/case-system/retrieval/checkedAnswer.ts:661-662 | 2 | `needsSource` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/retrieval/corpusIndex.ts:72-72 | 1 | `INDEX_DIR` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/retrieval/corpusIndex.ts:73-73 | 1 | `CORPUS_DIR` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/retrieval/corpusIndex.ts:132-136 | 5 | `setCorpusIndexForTesting` | nothing (knip, all entries) | **delete**: test hook no suite calls |
| src/lib/case-system/retrieval/explainProvision.ts:130-153 | 24 | `numbersInWords` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/sources/statutoryProvisions.ts:544-546 | 3 | `provisionsWithPendingReplacement` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/case-system/stage-map/citations.ts:1108-1112 | 5 | `S_CSPA_49_1_BOARD_SUED` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/case-system/stage-map/stageMap.ts:206-206 | 1 | type `StageId` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/case-system/stage-map/stageMap.ts:2711-2713 | 3 | `stagesForSide` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/case-system/stage-map/stageMap.ts:2715-2718 | 4 | `wentWrongStages` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/case-system/storage/intakeStorageKeys.ts:436-437 | 2 | `TAB_STORAGE_KEYS` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/storage/intakeStorageKeys.ts:439-439 | 1 | `USER_STORAGE_KEYS` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/types/case.ts:362-367 | 6 | `updateCaseFileTimestamp` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/types/document-generation.ts:113-127 | 15 | `createEmptyGenerationConcern` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/types/document-generation.ts:129-153 | 25 | `createEmptyGeneratedLitigationSection` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/types/document-generation.ts:155-182 | 28 | `createEmptyLitigationDocumentGeneration` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/types/document-workspace.ts:177-190 | 14 | `createEmptyDraftingConcern` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/types/document-workspace.ts:192-223 | 32 | `createEmptyDraftingSection` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/types/document-workspace.ts:237-271 | 35 | `createEmptyLitigationDraftingWorkspace` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/types/evidence.ts:235-292 | 58 | `createEmptyLitigationEvidenceItem` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/types/evidence.ts:294-311 | 18 | `createEmptyEvidenceBundleSummary` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/types/family-case.ts:375-388 | 14 | `createEmptyChild` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/types/family-case.ts:390-401 | 12 | `createEmptyFamilyCaseDocument` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/types/family-case.ts:403-413 | 11 | `createEmptyFamilyEvidenceItem` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/types/family-case.ts:415-502 | 88 | `createEmptyOntarioFamilyCase` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/types/procedure.ts:152-167 | 16 | `createEmptyProceduralForum` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/types/procedure.ts:169-186 | 18 | `createEmptyProceduralDeadline` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/types/procedure.ts:188-204 | 17 | `createEmptyServiceRecord` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/types/procedure.ts:206-224 | 19 | `createEmptyProceduralStep` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/types/procedure.ts:226-238 | 13 | `createEmptyForumPathwayWarning` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/types/procedure.ts:240-258 | 19 | `createEmptyProceduralIntelligenceProfile` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/types/proof-map.ts:85-106 | 22 | `createEmptyProofElement` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/types/proof-map.ts:108-128 | 21 | `createEmptyIssueProofMap` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/types/proof-map.ts:130-143 | 14 | `createEmptyCaseProofMap` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/types/strategy.ts:123-139 | 17 | `createEmptyStrategyPoint` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/types/strategy.ts:141-155 | 15 | `createEmptyDefenceOrResponseAttack` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/types/strategy.ts:157-169 | 13 | `createEmptyJudgeConcern` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/types/strategy.ts:185-196 | 12 | `createEmptyWordingImprovement` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/types/strategy.ts:198-222 | 25 | `createEmptyLitigationStrategyProfile` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/types/timeline.ts:107-144 | 38 | `createEmptyTimelineEvent` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/types/timeline.ts:146-160 | 15 | `createEmptyTimelineSummary` | nothing (knip, all entries) | **delete with file (Table B)**: the whole file goes in Table B |
| src/lib/case-system/utils.ts:26-28 | 3 | `hasText` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/utils.ts:71-73 | 3 | `hasLimitationRisk` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/utils.ts:75-89 | 15 | `detectUrgency` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/utils.ts:145-152 | 8 | `isSameFormNumber` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-system/utils.ts:154-165 | 12 | `labelHasFormNumber` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/case-workspace/clientOcr.ts:193-325 | 133 | `runClientOcr` | nothing (knip, all entries) | **goes with the file (Table A file row)**: the whole file is unreachable; see the file row |
| src/lib/case-workspace/communicationLog.ts:47-48 | 2 | `COMMUNICATION_DIRECTIONS` | nothing (knip, all entries) | **delete**: no importer anywhere (app, src, scripts, tests) and not used inside its file |
| src/lib/content-library/genericAnswers.ts:265-267 | 3 | `genericTopicById` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/content-library/nextSteps.ts:382-390 | 9 | `nextStepBlockById` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/content-library/outputGuard.ts:135-138 | 4 | `resetOutputGuardCache` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/content-library/pathwayDescriptions.ts:175-178 | 4 | `isPlaceholderDescription` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/content-library/phaseScope.ts:134-139 | 6 | type `AvailablePathway` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/content-library/presentationHelp.ts:209-228 | 20 | type `GapFlag` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/content-library/publishedGenericLibrary.ts:57-57 | 1 | `PUBLISHED_GENERIC_RELEASE` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/content-library/readability.ts:157-160 | 4 | `isPlainEnough` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/content-library/smallClaimsForms.ts:95-98 | 4 | `resetFormsCache` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/content-library/smallClaimsStartingSteps.ts:1-23 | 23 | `SMALL_CLAIMS_RULES_SOURCE` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/content-library/smallClaimsStartingSteps.ts:70-78 | 9 | `PLAINTIFFS_CLAIM_CONTENTS` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/content-library/smallClaimsStartingSteps.ts:80-80 | 1 | `PLAINTIFFS_CLAIM_CONTENTS_PINPOINT` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/content-library/stageAnswers.ts:432-434 | 3 | `isRenderable` | nothing (knip, all entries) | **keep (library file)**: library content is never on the delete list; an unused helper or citation constant, the owner may allow removing it |
| src/lib/security/aiSpendLimit.ts:88-91 | 4 | `setPriceErrorSinkForTests` | nothing (knip, all entries) | **keep**: used by verifyAiPriceTable through a dynamic import (knip misses it) |
| src/lib/security/aiSpendLimit.ts:248-251 | 4 | `setSpendStoreForTests` | nothing (knip, all entries) | **keep**: used by verifyAiSpendLimit / verifyAiLimitBanner through a dynamic import |
| src/lib/security/aiSpendLimit.ts:332-335 | 4 | `setLimitCookieJarForTests` | nothing (knip, all entries) | **keep**: used by verifyAiLimitBanner through a dynamic import |
| src/lib/security/limitWords.ts:37-38 | 2 | type `LimitKind` | nothing (knip, all entries) | **delete**: unused type |

TOTALS: A-delete 458 lines in 64 exports; in B-whole files 687; in chain 74; keep 290 lines in 42


## 3. Table B: places doing a job its one owner now does

### B1. test:one-decider's second copies (44 today; the suite prints "59 -> 44")

Each entry's own `moveTo` in `scripts/verification/oneDeciderAllowed.json` names the owner; the suite checks the owner exists. These
are snippets inside live files, so the recommendation is **move to owner** (the copy is replaced by a call or a text id; net lines
that go are about the copy's own lines). Deleting an entry's code also deletes its line in `oneDeciderAllowed.json`.

**Question words written beside their owner (19)** — job: a fixed question's text. Owner: `src/lib/case-system/intake/questionBank.ts`
(Small Claims ids) or `app/builder/_components/guidedFields.ts` (`civil:` / `family:` ids). Move: read the text by id (one copy).
1 line each.

| file:line | id | used by (what shows it) | recommendation |
|---|---|---|---|
| app/_components/ChangeAnswer.tsx:14 | sc-orient-dispute-category | "Change" on the review | move to owner |
| app/builder/_components/storyAnswers.ts:684 | family:filedDocuments | Family story offers | move to owner |
| app/builder/_components/storyAnswers.ts:846 | sc-orient-dispute-category | story offers | move to owner |
| app/builder/page.tsx:1893 | family:married | builder, Family | move to owner |
| src/lib/case-system/caseFile/caseFile.ts:716 | sc-defendant-defence-filed | case file asker | move to owner |
| src/lib/case-system/caseFile/caseFile.ts:308,1221,1244 | sc-orient-dispute-category | case file asker | move to owner |
| src/lib/case-system/deadlines/deadlineEvents.ts:274 | sc-date-claim-served | deadline events (step card dates) | move to owner |
| src/lib/case-system/deadlines/deadlineEvents.ts:280,326 | sc-date-claim-issued | same | move to owner |
| src/lib/case-system/deadlines/deadlineEvents.ts:286 | sc-date-defence-filed | same | move to owner |
| src/lib/case-system/deadlines/deadlineEvents.ts:292 | sc-date-defendants-claim-served | same | move to owner |
| src/lib/case-system/deadlines/deadlineEvents.ts:298 | sc-date-settlement-conference | same | move to owner |
| src/lib/case-system/deadlines/deadlineEvents.ts:304 | sc-date-learned-of-default | same | move to owner |
| src/lib/case-system/deadlines/deadlineEvents.ts:310 | sc-date-learned-of-judgment | same | move to owner |
| src/lib/case-system/deadlines/deadlineEvents.ts:368 | sc-date-injury | same | move to owner |
| src/lib/case-system/family/marriedOnly.ts:21 | family:married | Family married-only filter | move to owner |
| src/lib/case-system/family/statusTriage.ts:149 | family:married | Family status triage | move to owner |
| src/lib/case-system/intakeReview.ts:92 | civil:legalRemedy | review list (Civil) | move to owner |
| src/lib/case-system/intakeReview.ts:588,826,828 | sc-orient-dispute-category | review list | move to owner |
| src/lib/content-library/nextStepPractical.ts:3016 | family:married | next-step card (library file) | move to owner (text id only; the library entry itself stays) |

**"From your story" labels (12 files, 20 labels)** — job: the label saying where a value came from. Owner:
`src/lib/case-system/caseFile/storyOffers.ts` `StoryOffer` (the one home of the label). Move: show the owner's label.

| file:lines | count | used by | recommendation |
|---|---|---|---|
| app/builder/_components/CivilIntake.tsx:1042,1090 | 2 | builder, Civil | move to owner |
| app/builder/_components/FamilyIntake.tsx:1045,1067 | 2 | builder, Family | move to owner |
| app/builder/_components/FamilyStatusTriage.tsx:298,557 | 2 | builder, Family triage | move to owner |
| app/builder/_components/GuidedFormChat.tsx:449,469 | 2 | builder chat (Civil/Family) | move to owner |
| app/builder/_components/IntelligenceOverviewPanel.tsx:433 | 1 | builder overview | move to owner |
| app/builder/_components/MotionToChangeRoute.tsx:76 | 1 | Family motion to change | move to owner |
| app/builder/_components/StageAnswerPanel.tsx:389,2208 | 3 | step panel | move to owner |
| app/builder/_components/StageConfirmation.tsx:134 | 1 | stage confirmation | move to owner |
| app/cases/_components/CaseFilePanel.tsx:198,201 | 2 | case page, Case file tab | move to owner |
| app/cases/[id]/drafts/page.tsx:367,378 | 2 | drafts page | move to owner |
| src/lib/case-system/forms/maps/familyForm10.ts:97 | 1 | Family Form 10 (library file) | move label only; the map stays |
| src/lib/content-library/assistantBlocks.ts:372 | 1 | assistant blocks (library file) | move label only |

**Story readers (6)** — job: reading a fact out of the story with hand-written patterns.

| file:lines | what job | used by | one owner | recommendation |
|---|---|---|---|---|
| app/builder/_components/storyAnswers.ts:478-494 `otherPartyFromStory` (17) | the other party's name (Civil) | `caseFile/storyReader.ts:236`, `caseFile/storyLines.ts`, **`src/lib/security/requestNames.ts`** (names kept from OpenAI, #558) | `caseFile/storyOffers.ts` `offeredOtherParty` (for Small Claims the AI reading already wins: `otherParty` is in `READING_ONLY_FACTS`, `flow/storyStated.ts:61`) | **move to owner** in item F (Civil/Family). Keep a name finder for `requestNames.ts`: that is a different job (privacy), and must not be lost. |
| app/builder/_components/storyAnswers.ts:614-627 `otherPartyNameFromStory` (14) | the other party's name (Family) | `storyReader.ts:236`, `storyLines.ts`, `requestNames.ts` | same | **move to owner** in item F; same `requestNames.ts` caution |
| src/lib/case-system/caseFile/storyFacts.ts:66-85 `businessOtherSideIn` (20) | a business named as the other side | `storyReader.ts:236`, `storyOffers.ts`, `guidedFields.ts`, `requestNames.ts` | same | **move to owner** in item F |
| src/lib/case-system/caseFile/storyFacts.ts:60-64 `otherSideIn` (5) | the other side's description | `storyLines.ts`, `understoodOtherParty.ts` | same | **move to owner** |
| src/lib/case-system/casePosition.ts:746-763 `storyDatesOf` (18) | the story's dates for the step page | `app/builder/page.tsx`, `app/cases/[id]/page.tsx`, `guidedFields.ts`, `municipalNoticeFirst.ts`, 10 suites | `intakeReview.ts statedInStory` (per its entry) | **keep until the owner decides** which wins against `storyReadOf` and the Small Claims case picture (the entry's own `why`). |
| src/lib/case-system/retrieval/passagesForStory.ts:103-113 `storyShowsNoOrder` (11) | "the story shows no Family order" | its own file only (`:119`) | `familyStoryReading.ts existingFamilyOrder` | **move to owner** (Family retrieval filter) |

**Direct source reads (7)** — job: reading the rules' reader (`statedInStory`) directly instead of through the one merge
`flow/storyStated.ts storyReadOf` (reading first, rules second; owner, 8 Dec 2026). All seven are the Civil/Family path; Small
Claims already goes through `storyReadOf`. **Move to owner in item F** (PLAN.md step 3: "the four Civil and Family readers left on
the one-decider guard's allowed list by #715 go in that PR"). 1 line each.

| file:line | used by |
|---|---|
| app/_components/IntakeRecovery.tsx:869 | start's side cross-check (Civil/Family branch) |
| app/builder/_components/FamilyStatusTriage.tsx:138 | Family triage |
| app/builder/_components/IntelligenceOverviewPanel.tsx:270 | overview (Civil/Family branch) |
| app/builder/_components/guidedFields.ts:27 | Civil/Family guided fields |
| src/lib/case-system/caseFile/factQuestions.ts:89 | home card questions (Civil/Family only) |
| src/lib/case-system/intake/statedProposals.ts:57 | proposals |
| src/lib/case-system/intakeReview.ts:877 | older review list (Civil/Family; one-click amount) |

### B2. The three "served" readers (#762, `docs/status/places/fix-when-happened-not-served.md:100-110`)

Owner (same file, "## Owner"): `src/lib/case-system/servedWords.ts` `SERVED_WORDS` (:11) / `servedDateAt` (:14), and
`caseFile/readingStated.ts checkedStated` for the reading.

| file:lines | what job | used by | one owner | recommendation |
|---|---|---|---|---|
| app/builder/_components/storyAnswers.ts:629-633 `SERVED_WORDS` (5 lines; used at :649, :722) | "a sentence says the person was served" (stricter: the person must be the one served) | `servedDateFromStory` (:640-679) -> `caseFile/storyReader.ts:210` (the one story reader's `servedDate`) | `servedWords.ts SERVED_WORDS` | **move to owner** in Part 2 (dates by moment): the two regexes differ (the owner's also accepts "service of the claim", "got the papers"; this one requires the person served), so merging changes which day is read. One regex, one owner, with the "person is the one served" rule kept. |
| src/lib/case-system/casePosition.ts:442 `STORY_CUES["sc-date-claim-served"]` (1 line) | same sentence, for the step page's date hints | `casePosition.ts:638` (`cueFor`, :637), `:820` | same | **move to owner** in Part 2 |
| src/lib/case-system/events/stepEvent.ts:76-80 `"claim-served"` (5 lines) | same sentence, for the served step offered on the Timeline | stepEvent's own table | same | **move to owner** in Part 2 |

### B3. Hand-written story patterns in `caseFile/storyReader.ts` (249 lines) that the AI reading covers

How it is wired: `storyReader.ts readStoryFacts` (:197-249) is called only by `intakeReview.ts statedInStory` (:935). For Small
Claims every page reads `flow/storyStated.ts storyReadOf` (:70-91): the checked AI reading (`record.readStated`, written at
`storyStated.ts:203`) **wins**, and the patterns fill only what it did not keep, except the facts in `READING_ONLY_FACTS`
(`storyStated.ts:61`: otherParty, paymentHistory, settlementEfforts, responseFacts, contractPrice, amountPaid,
otherPartyDescribed), whose pattern values are thrown away. That "reading first, rules second" order is the owner's decision
(8 Dec 2026, answer 1), and the comment at `storyStated.ts:52-59` records why some patterns stay (they read the amount, dates,
wants, evidence, a defence not filed, telling a contractor, what was agreed right where the reading gives nothing). For Civil and
Family the AI reading is **not** used yet: the patterns are the only reader (item F).

| pattern (file:lines) | fact | read by | AI reading covers it? | recommendation |
|---|---|---|---|---|
| `paymentHistoryOf` + `PAID` :92-103, call :230-231 | paymentHistory | nobody: Small Claims drops it (`READING_ONLY_FACTS`); the court-less callers never read it (`STORY_STATED_FACTS`, `intakeReview.ts:932`, does not hold it); no suite names the function | yes (STATED_EXTRAS, `storyStated.ts:47`) | **delete** (about 14 lines). Nothing a person sees changes. |
| `settlementEffortsOf` + `SETTLE` :104-112, call :232-233 | settlementEfforts | nobody (same as above) | yes | **delete** (about 11 lines). |
| `whenItHappened` :52-66 | whenHappened | SC fallback (`storyReadOf`), Civil/Family directly | yes (STATED_FACTS) | **keep** (owner's 8 Dec rule; Civil/Family need it until item F) |
| `offeredAmount` call :204-205 | amount | same | yes | **keep** (same) |
| `goalFromStory`, `childrenFromStory`, `childrenPartialFromStory`, `courtDateFromStory`, `sideFromStory` :206-220 | wants, children, courtDate, side | SC fallback, Civil/Family, the side's one reader | wants yes; children, courtDate, side no (side is code-read by design: "a suggestion, never written to the side slot") | **keep** |
| `servedDateFromStory` :210-211 | servedDate | SC (`claimAgainstYouServedDate`), Civil/Family | yes (`claimAgainstYouServedDate`) | **keep**; its regex moves per B2 |
| `civilIssuesFromStory`/`familyIssuesFromStory`, `civil/familyFiledFromStory`, `otherPartyFromStory`/`otherPartyNameFromStory`/`businessOtherSideIn` :221-228 | claimKind, filedDocuments, otherParty (Civil/Family only) | Civil/Family only | the reading reads claimKind and otherParty for Small Claims; not used for Civil/Family yet | **move to owner** in item F (`storyReadOf` by court) |
| `agreementTermsOf` + `AGREED`/`HIRED_TO` :69-89 | agreementTerms | SC fallback ("What to confirm next" words-only), court-less callers | yes | **keep** (owner kept it: "what was agreed (6 of 7) right") |
| `evidenceIn` call :237-238 | evidence (SC) | SC fallback | yes | **keep** (same rule) |
| `publicationAudienceOf` + `AUDIENCE` :114-127 | publicationAudience (SC) | `caseFile/missingFacts.ts:247` | no (not in STATED_FACTS/EXTRAS) | **keep**: only reader of that fact |
| `defenceFiledOf` + `NO_DEFENCE`/`A_DEFENCE`/`NOT_THE_DEFENCE`/`OWN_WORDS` :129-174 | defenceFiled (SC) | SC fallback | yes | **keep** (owner kept it: "a defence not filed" right) |
| `noticeToContractorOf` + `ASKED_CONTRACTOR` :143-151 | noticeToContractor (SC) | `flow/storyAnswers.ts:92` | no (not in STATED_FACTS/EXTRAS) | **keep**: only reader |
| `completionDateOf` + `FINISH_BY` :176-185 | completionDate (SC) | `storyReadOf` (passes; not in READING_ONLY) | yes (STATED_EXTRAS) | **keep** (fallback; unsure whether any page shows the pattern value when the reading kept none) |
| `ownClaimSentenceOf` + `OWN_MONEY`/`MONEY_WRITTEN` :187-200 | ownClaimAmount, ownClaimFor (SC) | read by key through the flow questions (`FLOW_QUESTIONS`, `app/builder/_flow/CaseQuestions.tsx:57`); **unsure** of the exact reader | no | **keep** |

Related second story reader, not in storyReader.ts:

| file:lines | what job | used by | one owner | recommendation |
|---|---|---|---|---|
| src/lib/case-system/intelligence/narrativePrefill.ts (189) `extractNarrativePrefill` | reads evidence, settlement efforts, email, own name out of the story ("the older reader for the boxes the one reader does not read", `caseFile/missingFacts.ts:54-57`) | `caseFile/missingFacts.ts:55` ("Found in your description", page 1); types in CivilIntake/FamilyIntake; suites `verifyNarrativePrefill`, `verifyClaimAmount`, `verifyCourtAssistantChatHydration`, `verifyDateEntryPoints` | `flow/storyStated.ts storyReadOf` (the reading covers evidence and settlementEfforts); email and own name: unsure (`caseFile.ts heldYourName` holds the name) | **move to owner**, then delete. The one-decider header names it as a known miss (`verifyOneDecider.ts:30`). |

### B4. The old form filler (`generateFilledForm`)

| file:lines | what job | used by | one owner | recommendation |
|---|---|---|---|---|
| app/forms/FormsWorkspace.tsx:810-882 `generateFilledForm` (73) plus its wiring: 98-100, 399-401, 410, 458, 630-653 (loads `pdf_overlay_fields`), 667-669, 1075-1078, 1107-1117, 1299-1300, 1401-1407 ("experimental auto-filled version" note), 1465-1489 (button), 1500 — about 160 lines | fills an official PDF by x/y overlay rows from the database | the "Try auto-filled version" button on `/forms` (`app/forms/page.tsx`) and the case's Forms page (`app/cases/[id]/forms/page.tsx`), only for a form with `pdf_overlay_fields` rows | `app/api/cases/forms/filled/route.ts` + `src/lib/case-system/forms/officialPdf.ts filledFormPdf` (:140) + the form maps (`forms/maps/*`, 57 form maps) via `app/_components/FilledForm.tsx`, shown on the same card (`FormsWorkspace.tsx:1436-1454`) | **delete** (owner confirms production's `pdf_overlay_fields` count first). Seed data has one form (Civil 18B) with 2 overlay fields at the same position. The new filler covers only mapped forms of the person's own step; 18B is not mapped (`forms/maps/` has no form18B), so that one button goes. |
| app/api/generate-form/route.ts (1306) | the old filler's server route (behind the `formCompletion` switch, :1082-1085) | only `FormsWorkspace.tsx:838`; suites listed below | same | **delete** with the button |
| src/lib/case-system/forms/pdfPartyBoxes.ts (71) | party boxes for the old route | only the route (run time) | `forms/partyBoxes.ts` / the maps | **delete** |

Suites to change or delete with B4 (grep `generate-form|generateFilledForm|pdfPartyBoxes|pdf_overlay_fields`):
`verifyGenerateFormSelectedCaseAuthorization`, `verifyFormCompletionPaused`, `verifyFormsFromCaseFile`, `verifyCourtOfficeOneOwner`,
`verifyFactCoexistence` (+ `tests/browser/fact-coexistence.spec.ts`), `verifyNoNamesToModel`, `verifyOneCaseRecord`,
`verifyPrintableEverywhere`, `verifyReadingStated`, `verifySideForms`, `verifyA2iGuard`, `verifyAnonGrants`,
`verifyAskersUseFactStatus`, `verifyDocumentLink`, `verifyFormsSelectedCaseIsolation`, `verifyIntakeGuidanceGate`,
`verifyNoModelProseInDocuments`, `verifyPublicDataNoSession`, `verifyRlsMatrixCatches.mjs`, `rls/rlsManifest.mjs`,
`verifyScenarioMatrix`, `knownProblems29octForms.ts`, `noticeGateList.ts`, `caseFileGuardAllowed/Baseline.json`,
`scripts/forms/probeOfficialForms.ts`, `scripts/diagnosis/buildInventoryDoc.mjs`. The table `pdf_overlay_fields` itself stays
(no migration without the owner).

### B5. Older engines

Run-time chains (from `audit/graph.cjs rdrop`):

| file (lines) | what job | used by | one owner that already does it | recommendation |
|---|---|---|---|---|
| **app/api/small-claims/analyze/route.ts (437)** + **intelligence/smallClaimsIntelligenceEngine.ts (806)** = 1,243 | the old Small Claims analysis | **no screen calls the route** (grep `small-claims/analyze` in app/ src/: comments only; also recorded at `docs/status/places/fix-other-party-part-3.md:291`, `fix-side-finish.md:109`). Nothing else falls with them. Suites: 24 import the engine, 9 the route (list below) | the Small Claims two pages: story reading `/api/case/understand` (`understanding/understandCase.ts`) and `storyReadOf`; procedure from the stage map | **delete**. Caution: the fixture harness (`fixtures/pipelineRunner.ts`, `npm run test:fixtures`, CLAUDE.md s. 7) runs this engine, which the site no longer runs; it must be re-pointed at the real pipeline or retired. Owner decision. |
| **caseContextEngine.ts (1946), evidenceEngine.ts (1185), legalTheoryEngine.ts (1248)** + types/{case, document-generation, document-workspace, evidence, index, procedure, proof-map, strategy, timeline}.ts = **6,293** | old case context / evidence / legal theory model | **types only**: every importer uses `import type` (civil engines, `types/civil-case.ts`, `civilIntakeCanonicalAdapter.ts`); none of their code runs. Needed types: `CaseFormNeed` (:68-77), `CaseRisk` (:79-92), `CaseReadiness` (:109-114), `CaseTimelineEvent` (:58-66) from caseContextEngine, `EvidenceItem` (evidenceEngine.ts:18-43), about 65 lines | nothing to replace: no run-time job | **delete** after moving the 5 types (into `types/civil-case.ts`, which already imports them as types): about **6,228 lines** go. Nothing a person sees changes. Suites: `verifySideOneOwner.ts:249` entry, `caseFileGuardAllowed/Baseline.json` entries, `buildInventoryDoc.mjs`. |
| **Civil analysis**: app/api/civil/analyze/route.ts, orchestration/civilIntakeCanonicalAdapter.ts, civilMasterCaseEngine, **civilWorkflowEngine (1258)**, civilFormRoutingEngine, civilNarrativeEngine, civilEvidenceEngine, civilStrategyEngine, civilCaseFileCatalogEngine = **4,225** | Civil analysis after the form: next forms, workflow, risks, narrative | `CivilIntake.tsx:764` (`fetch("/api/civil/analyze")`), mounted at `app/builder/page.tsx:2044` | next forms and steps: the stage map (`stage-map/stageMap.ts`, `content-library/nextStepPractical.ts` `STEP_PRACTICAL`); this is SITE_MAP "Screens and forms" Bypass 4 (`CivilIntake.tsx:358-362` `requiredNextForms` from `formNeeds` + `formRouting`, shown as "Required next forms" at `FormsWorkspace.tsx:1141`), a second store of procedure against CLAUDE.md s. 2a; questions: the one asker; story: `storyReadOf` | **move to owner** (item F). First cut: stop calling the master/workflow engines from the adapter (keeps the brain's analysis), which drops the 8 civil engine files. "risks" (`CivilIntake.tsx:364`) should be checked against s. 3 (unsure what they say). |
| **Family analysis**: app/api/family/analyze/route.ts, familyIntakeCanonicalAdapter, familyMasterCaseEngine, **familyWorkflowEngine (620)**, familyFormRoutingEngine, familyAffidavitNarrativeEngine, familyEvidenceEngine, familyStrategyEngine, familyCaseFileCatalogEngine, familyAiIntakeNormalizer, family/familyFormsRegistry = **5,683** | same for Family | `FamilyIntake.tsx:757`, mounted at `app/builder/page.tsx:1981` | same owners | **move to owner** (item F). Library inside: `family/familyFormsRegistry.ts` (161, forms cited to O. Reg. 114/99) and `familyStrategyEngine.ts:88-122` (CLRA best-interests factors, statute text): **move to owner (library), never delete**. Net about 5,488. |
| **The shared brain**: intelligence/courtSimplifiedBrain.ts (2968), intakeNormalizationEngine (1207), intelligenceTypes (950), elementProofEngine (293), amountConsistency (94), contracts/masterCaseBridge (1363), authority/* (authorityVerificationEngine, authorityWeightEngine, citationSafetyEngine, jurisdictionAuthorityEngine, verifiedAuthorityRegistry, authoritySourceSchema), authority-intelligence/{authorityRetrievalEngine, authorityRegistryArchitecture, verifiedAuthoritySeedRegistry}, contradictions/* (detection, schema, credibilityRiskEngine), evidence/evidenceIntelligence{Engine,Types}, facts/factPatternTypes, intake/depth/slots = **12,279** | the Civil/Family analysis core: normalises the intake, research, element proof, master case | only the two adapters above at run time (and the SC engine) | research: `retrieval/researchStory.ts`, `retrieval/checkedAnswer.ts`, `intelligence/groundedCognition.ts` (the brain already calls these owners); story reading: `understandCase.ts` / `storyReadOf` | **move to owner**, goes when both Civil and Family stop calling it. Library inside, **keep / move**: `verifiedAuthoritySeedRegistry.ts` (1312), `authority/verifiedAuthorityRegistry.ts` (367), `authority/authoritySourceSchema.ts` (183). `intelligenceTypes.ts` partly stays (7 panels import its types). Net about 10,417 (less the part of intelligenceTypes kept). **Flag (s. 3):** `contradictions/credibilityRiskEngine.ts:11-16` grades "credibility risk" minimal to critical, called from `courtSimplifiedBrain.ts:72`; unsure whether any screen shows it. |
| **Guided assistant**: app/api/guided-assistant/route.ts, guided-assistant/{guidedAssistantOrchestrator (1461), caseInvestigationEngine (727), conversationMemoryEngine (624), guidedAssistantGateway (141)}, knowledge/legalReasoningCoordinator (161), content-library/renderAssistantBlock (176) = **3,495**; plus conversationIntelligenceEngine (2387), shared with the classifier | the builder chat's rule-built reply ("not written by an AI", SITE_MAP "Assistant" item 3) | `CourtAssistantChat.tsx:1029`, mounted in `app/builder/page.tsx` | the checked law answer `/api/assistant/law` (`retrieval/checkedAnswer.ts`); the dormant ids-only `chat/libraryChat.ts` | **keep, owner decides** (one chat; the same open decision as libraryChat). Not counted as lines that go. |
| intelligence/courtPathClassifier.ts (826) | court path from keywords + model | `/api/classify-court-path` (`HomeLocationGate.tsx:518`), `stage-map/resolveCasePosition.ts` | `understandCase.ts` at the front door | **keep**: the fallback when the reading is off or down (`app/api/case/understand/route.ts:19-21`), and it holds the tribunal keyword rules (SITE_MAP "Court and process" 1). |
| intelligence/fixedRegimes.ts (260), tribunalSignals.ts (217), outOfScopeForums.ts (256), tenancyWords.ts (68) | code rules fixed by law (CLAUDE.md s. 2a) | classifier, `understandCase.ts`, `resolveCasePosition.ts`, `TribunalNotice.tsx` | they are the owner | **keep** |
| intelligence/caseStrengthLanguageValidator.ts (343), quoteMatch.ts (26), groundedCognition.ts (668), serverAiConfiguration.ts (8), answeredQuestions.ts (212), issueSignals.ts (35) | no-grading gate, quote check, grounding, AI config, answered questions, "unknown" issue filter | 8, 3, 4, 13, 7, 1 live importers | they are the owner | **keep** |
| claimDraftEngine.ts (256), deadlines/deadlineEngine.ts (480), family/childSupportDraftEngine.ts (463) | drafting, the deadline engine, child support draft | live (`drafts/startingDocumentDraft.ts`, `computedDeadline.ts`, `ChildSupportIntake.tsx`) | they are the owner | **keep** |
| knowledge/knowledgeRetrievalEngine.ts (290) | knowledge retrieval for the brain and the guided assistant | `courtSimplifiedBrain.ts`, `legalReasoningCoordinator.ts` | — | goes when both the brain and the guided assistant go; **keep** now |

Suites to change or delete with the SC route + engine: `verifySmallClaimsEngine`, `verifyAmountConsistency`,
`verifyDescribedEvidenceIsCounted`, `verifyFormsFromCaseFile`, `verifyGroundedAnalysis`, `verifyNoFilenamesToModel`,
`verifyNoModelProseInDocuments`, `verifyNoModelTextToUsers`, `verifyNoNamesToModel`, `verifyServerAiReasoningContract`,
`verifySharedProceduralStageConflict`, `verifySideWording`, `verifyThreeAreaContract`, `verifyUserFacingScenarioLibrary`,
`verifyAnalysisSafetyGate`, `verifyCaseOutcomeMatrix`, `verifyGuidedAssistantContext.mjs`, `verifyIntakeGuidanceGate`,
`verifyResearchCaseContext`, `checkConfiguredAiReasoning.integration`, `runOneStory`, `runMutationTests`, `journeyInvariants`,
`chatRouteHarness`, `verifyAskersUseFactStatus`, `verifyCaseEvents`, `verifyCaseLoadRestore`, `verifyCorpusRetrieval`,
`verifyRetrievalBundled`, `verifySideAiSuggestion`, `verifySideOneOwner`, `verifyStoryNamesNeverSent`, `verifyUnderstandRequest`,
`fixtures/pipelineRunner.ts` + `fixtures/guidedIntakeToSmallClaimsInput.ts` + three `*.expected.md`, `caseFileGuardAllowed/Baseline.json`,
`buildInventoryDoc.mjs`, and browser `chat-follow-up`, `intake-guidance-gate`, `story-change-every-flow`, `harness/thisCommitServer.ts`
(grep `smallClaimsIntelligenceEngine|small-claims/analyze`: 45 files). Several are billed (run*, eval*): do not loop them.

## 4. Totals (lines that go if every "delete" is done; no double counting)

| | lines |
|---|---|
| **Table A, firm delete** (64 unused exports in otherwise-used files) | **458** |
| Table A, owner decides (clientOcr.ts 325; libraryChat.ts + assembleChatAnswer.ts 588) | 913 |
| **Table B, delete now** | **about 9,030** |
| — SC analyze route + engine | 1,243 |
| — types-only engines and types/* (6,293 less about 65 lines of types moved) | about 6,228 |
| — old form filler (route 1,306 + pdfPartyBoxes 71 + about 160 in FormsWorkspace.tsx) | about 1,537 |
| — storyReader.ts paymentHistoryOf / settlementEffortsOf | about 25 |
| **Firm total (A + B delete now)** | **about 9,490** |
| Table B, move to owner (go after the move; not in the total): Civil chain 4,225; Family chain about 5,488 (library kept); shared brain about 10,417 (library kept, part of intelligenceTypes may stay); narrativePrefill 189; B1 story readers 85 (+ about 46 one-line copies replaced by a reference); B2 served regexes 11 | about 20,460 |
| Kept, owner decides: guided assistant 3,495 | — |

Table A rows that sit in files Table B removes whole (687 lines) are counted only in B; rows in the analysis chain (74) only with
the chain.

## 5. Suggested order of deletion PRs

One PR in CI at a time (memory rule). Each lists what it deletes; each runs `tsc --noEmit`, `test:one-decider`,
`test:reachability`, `docs:site-map` + `test:site-map`, `docs:suites`, and the text-reading suites named above.

1. **Types-only engines** (caseContextEngine, evidenceEngine, legalTheoryEngine, 9 `types/*` files; move 5 types to
   `types/civil-case.ts`). About 6,228 lines. **Pages that change: none** (no code of theirs runs). Desktop/phone: a short Civil
   builder run that reaches the analysis, to prove nothing broke at build.
2. **SC analyze route + smallClaimsIntelligenceEngine**, with the suites that only test them; owner first decides the fixture
   harness (re-point or retire). 1,243 lines. **Pages that change: none** (no screen calls it).
3. **Table A firm deletes** (458 lines), with their entries in `oneDeciderAllowed.json` (`motionToChange.ts`
   `asksToChangeOrder`/`servedWithMotionToChange`, `parties.ts` `kindToAsk`) and `oneWriterAllowed.json` (AskedField) lowered.
   **Pages that change: none.**
4. **storyReader.ts `paymentHistoryOf` / `settlementEffortsOf`** (about 25 lines). **Pages that change: none** (the values were
   thrown away). Can ride with PR 3.
5. **Old form filler** (route, pdfPartyBoxes, FormsWorkspace button and overlay loading), after the owner counts production's
   `pdf_overlay_fields`. About 1,537 lines. **Pages that change: `/forms` and `/cases/[id]/forms`**: the "Try auto-filled version"
   button and the "experimental auto-filled version" note go on forms with overlay rows (seed: Civil Form 18B). Desktop and phone
   on both pages, Small Claims (no change expected: 7A and the mapped forms use `FilledForm`) and Civil (18B card).
6. **B2 served readers into `servedWords.ts`** (Part 2, dates by moment). **Pages that change:** the served date offered from the
   story (page 1, page 2 "Your case, together", the step page's date hints, the Timeline's offered served step). Full desktop and
   phone runs with served-date stories, including "he was served" (must stay not the person's own date).
7. **B1 question words and labels** (Small Claims parts first, then Civil/Family): text by id from the owners. **Pages that
   change:** none in words if the texts are identical (the suite proves the copy matched); runs on the review, "Change", the
   deadline cards, the case page, drafts.
8. **Item F (Civil and Family to the Small Claims standard)**, in this order, each its own PR: (a) the 7 direct source reads and
   the Civil/Family story readers to `storyReadOf` by court, `narrativePrefill` folded in; (b) Civil adapter stops calling the
   master/workflow engines (drops the 8 civil engine files; the "Required next forms" from the engines go, the stage map's forms
   stay): **pages: builder Civil, `/forms` "Required next forms"**; (c) the same for Family (keep `familyFormsRegistry` and the
   CLRA factors as library, moved to their owner): **pages: builder Family, `/forms`**; (d) once neither calls it, the shared
   brain chain, keeping the authority registries as library: **pages: builder Civil and Family analysis, research and applied-law
   panels**. Full desktop and phone runs on Civil and Family stories for each.
9. **Owner decisions, then act**: libraryChat + assembleChatAnswer and the guided assistant (one chat); clientOcr (Part 2.2
   uploads); `storyDatesOf` (which date wins); the s. 3 flag on `credibilityRiskEngine.ts`.

The knip configs, raw output and classifier scripts were kept outside the repository (a local scratch folder); rerun knip 5.88.1 with the Next entry points to reproduce.


## Appendix 1. Exports used only inside their own file (drop the word `export`; 0 lines go)

| file | exported but used only inside the file (remove the word export; 0 lines go) |
|---|---|
| app/_components/AiUseNotice.tsx | type AiUseNoticeProps:40 |
| app/_components/AskedField.tsx | OfferedFields:45, useHeldFill:131 |
| app/_components/CanliiCaseInfo.tsx | CITED_IS_NOT_UPHELD:33 |
| app/_components/FilledForm.tsx | filledButtonLabel:42, useFilledFormDownload:45 |
| app/_components/FirstUseAcknowledgement.tsx | NOTICE_GIVEN_EVENT:35, ACKNOWLEDGEMENT_RECORDED_GUEST:38, ACKNOWLEDGEMENT_RECORDED_SIGNED_IN:39 |
| app/_components/IfRightDeadline.tsx | ifRightWords:13 |
| app/_components/IntakeRecovery.tsx | type ContinueKey:52, type ReviewView:53, SIGNED_IN_SAVE_FAILED:215, signInOffer:223, SAVED_NOTICE:237, shownNotice:238 |
| app/_components/NarrowFold.tsx | useNarrowScreen:25 |
| app/_components/ResearchPanel.tsx | tidyExcerpt:21 |
| app/_components/SafetyFooterLine.tsx | SUPPORT_LINES_HREF:12 |
| app/_components/SafetyNotice.tsx | VICTIM_SERVICES_URL:28, VICTIM_SUPPORT_VERIFIED:29 |
| app/_components/StrategyPanel.tsx | STRATEGY_INTRO:22 |
| app/_components/UseSuggestion.tsx | type OfferChoice:39 |
| app/_components/WhatComesNext.tsx | groupBySource:26, moverLabel:33 |
| app/_components/caseWrite.ts | type WriteOptions:40 |
| app/_components/leaveAfterSave.ts | type LeaveClick:16, type LeaveLink:26 |
| app/_components/offerChoiceSave.ts | type OfferChoices:24 |
| app/_components/openEdits.ts | type OpenEdit:14, type FlushResult:31 |
| app/_components/reviewNeeded.ts | type ReviewNeeded:9 |
| app/builder/_components/CourtAssistantChat.tsx | type ChatHydrationSnapshot:157 |
| app/builder/_components/EventCandidateSurface.tsx | type ConfirmedStep:66, emptyDraft:68 |
| app/builder/_components/MunicipalNoticeFirst.tsx | noticeAnswerKey:30, showsFullNotice:30, type NoticeAnswer:31 |
| app/builder/_components/SourcedQuestions.tsx | type ClientSourcedQuestion:23, type SourcedQuestionsState:31, MAX_SOURCED_ANSWER_LENGTH:33, sourcedAnswersText:36, withSourcedAnswers:47, sourcedAnswerListText:52, MAX_KEPT_ANSWERS:52, AI_WRITTEN_QUESTIONS:70 |
| app/builder/_components/StageAnswerPanel.tsx | withoutLimitation:140, type ArrivalDate:320, type ArrivalNote:322, type MotionSide:392, NOT_COVERED_LINE:483, cardLeadOf:957, thresholdNear:1122, LEAVE_SENTENCES:1343, withoutLeaveSentencesForAmount:1359 |
| app/builder/_components/StageConfirmation.tsx | type StageConfirmationProps:62 |
| app/builder/_components/TidyWordingReview.tsx | type TidyableField:19 |
| app/builder/_components/builderTypes.ts | type BuilderConfidence:17, type BuilderSeverity:24, type BuilderIntelligenceItem:31, type BuilderClaimClassification:74, type BuilderProceduralPosture:84 |
| app/builder/_components/childSupportPrefill.ts | type FamilyRecordedForPrefill:31 |
| app/builder/_components/guidedFields.ts | SERVED_LINE:74 |
| app/builder/_components/motionToChange.ts | MOTION_TO_CHANGE_STEP:55, SERVED_WITH_MOTION_TO_CHANGE_STEP:56, RESPOND_TO_MOTION_TO_CHANGE_LINE:80, IF_SERVED_LINE:84, othersMotion:205, myMotion:213, otherSideAsksToChange:223, type ChatClosing:337, CHAT_CLOSING_LEAD:339, CHAT_CLOSING_NEXT:340, type TemporaryMotionCardMode:379, type SavedMotionAnswer:410 |
| app/builder/_components/positionSave.ts | CASE_ROUTE_TIMEOUT_MS:67, type DirectSaveOutcome:184, unsavedPositionPatch:421, withoutStage:784 |
| app/builder/_components/storyAnswers.ts | type SideCourt:162, type StorySide:163, type NameRole:567, isStoryName:610, FAMILY_KIND_CUES:873, CIVIL_KIND_CUES:894 |
| app/cases/_components/CaseWorkspace.tsx | type SectionId:74 |
| src/components/case-workspace/VerifiedServingPanel.tsx | type VerifiedServingPanelProps:45 |
| src/lib/audit/aiCallLog.ts | type AiCallType:64, type AiValidationResult:118, type AiCallContext:120, promptVersionOf:326, type AiCallLogSink:466, WRITE_FAILED_PREFIX:539 |
| src/lib/canlii/canliiCore.ts | CANLII_API_ORIGIN:41, TIMEOUT_MS:51, MAX_LEASE_WAIT_MS:53, MAX_WAITING:55, MAX_RESPONSE_BYTES:57, CACHE_MS:59, type CaseRef:105, type LimiterDeps:135, type CaseMetadata:223, type CitingCase:235, type CitingCases:236, type LookupOptions:247 |
| src/lib/canlii/canliiServer.ts | PER_PERSON_DAILY_LOOKUPS:60 |
| src/lib/case-system/aiModels.ts | type AiTier:56, supportsNoReasoning:95, type ModelParamOptions:130, type ChatModelParams:147, DROPPABLE_PARAMS:200 |
| src/lib/case-system/amountNotes.ts | type AmountNote:29 |
| src/lib/case-system/applicability/catalogueConditions.ts | type ItemKey:42 |
| src/lib/case-system/architecture/masterCaseSchema.ts | type CaseDocumentStatus:165, type CaseDocumentType:175 |
| src/lib/case-system/authority-intelligence/authorityRetrievalEngine.ts | type ProductionAuthorityReadinessResult:48, retrieveVerifiedAuthorities:332 |
| src/lib/case-system/authority-intelligence/betaProcedureAuthority.ts | type BetaProcedureReviewStatus:3, type BetaProcedureDisplayState:9, type ResolvedWorkflowGuidance:45, type ResolvedBetaProcedureAuthority:61, type ResolvedExactFormMapping:86, FORM_STAGE_VALUES_WITH_COVERAGE:277, type FormStageSupport:285 |
| src/lib/case-system/authority-intelligence/caseLawBatch1.ts | type CaseLawDisplay:105 |
| src/lib/case-system/authority-intelligence/verifiedAuthoritySeedRegistry.ts | VERIFIED_AUTHORITY_TOPIC_GROUPS:1241, VERIFIED_AUTHORITY_SEED_REGISTRY:1306 |
| src/lib/case-system/authority/authoritySourceSchema.ts | type AuthoritySchemaVersion:1 |
| src/lib/case-system/authority/authorityVerificationEngine.ts | type AuthorityVerificationEngineOutput:25 |
| src/lib/case-system/authority/authorityWeightEngine.ts | type AuthorityWeightEngineInput:41, type AuthorityWeightEngineOutput:46 |
| src/lib/case-system/authority/citationSafetyEngine.ts | type CitationSafetyEngineInput:52, type CitationSafetyEngineOutput:57 |
| src/lib/case-system/authority/jurisdictionAuthorityEngine.ts | type JurisdictionAuthorityFit:16, type JurisdictionAuthorityResult:23, type JurisdictionAuthorityEngineInput:37, type JurisdictionAuthorityEngineOutput:42 |
| src/lib/case-system/authority/verifiedAuthorityRegistry.ts | VERIFIED_AUTHORITY_REGISTRY:30 |
| src/lib/case-system/builderDraftStorage.ts | type BuilderDraftInput:3, ACTIVE_CASE_ID_STORAGE_KEY:22, buildCompactBuilderDraft:45 |
| src/lib/case-system/caseContextEngine.ts | type CasePath:24, type CasePartyRole:37, type CaseIssue:46, type CaseProceduralIntelligence:99, type CaseContext:116, type BuildCaseContextInput:166, buildCaseContext:1627 |
| src/lib/case-system/caseFile/aiContext/savedCase.ts | type HomeAnswerForAi:23, type SavedCaseContextForAi:25 |
| src/lib/case-system/caseFile/amounts.ts | type StoryClaims:25, type HeldClaims:44 |
| src/lib/case-system/caseFile/boxView.ts | type BoxView:26 |
| src/lib/case-system/caseFile/caseFile.ts | wordsFollowHeldAmount:735, FACT_RECORD_QUESTION:1043, whenGivenElsewhere:1180, CLAIM_KIND_TICKED:1199, type CoverageCourt:1262, type Form7ADraftFields:1470, slotDay:1647 |
| src/lib/case-system/caseFile/caseFileOfMaster.ts | type HeldWords:53 |
| src/lib/case-system/caseFile/chatTurnFacts.ts | factsWithRecord:48, analysisFactsOf:76, FORM_COMPUTED:90 |
| src/lib/case-system/caseFile/courtCity.ts | SMALL_CLAIMS_CITIES:24, COURT_CITY_WORDS:34, type CourtOfficeHeld:70 |
| src/lib/case-system/caseFile/dateSlots.ts | type DateSlot:7 |
| src/lib/case-system/caseFile/factMeanings.ts | DUPLICATES_UNDER_REVIEW:86 |
| src/lib/case-system/caseFile/factQuestions.ts | type QuestionCourt:29, type QuestionSide:30, type FactQuestion:31 |
| src/lib/case-system/caseFile/factRecord.ts | MAX_WRITES_PER_REQUEST:94 |
| src/lib/case-system/caseFile/factRegistry.ts | type FactHome:54, type FactEntry:55, OWN_CLAIM_AGAINST_OTHER:67 |
| src/lib/case-system/caseFile/factSave.ts | type FactSaveOutcome:26 |
| src/lib/case-system/caseFile/factStatus.ts | type FactStatus:22, factsOfAQuestion:43, ASKED_BY_THE_INTAKE:102 |
| src/lib/case-system/caseFile/factTypes.ts | type FactType:20, PLAIN_YES_NO:129, type Fits:165 |
| src/lib/case-system/caseFile/factsOfQuestion.ts | type ChatQuestion:293 |
| src/lib/case-system/caseFile/fieldFacts.ts | type FieldRow:33, type FieldFact:148 |
| src/lib/case-system/caseFile/flowAnswers.ts | type FlowAnswerLine:32, NOT_KNOWN_WORDS:35, type Payer:79, amountPaidLabel:156 |
| src/lib/case-system/caseFile/heldAnswer.ts | type Held:49, type WordsContext:116 |
| src/lib/case-system/caseFile/kindPart.ts | type KindPartRead:16, KIND_PART_QUOTE_WORDS:37 |
| src/lib/case-system/caseFile/missingFacts.ts | type OwnClaimOffer:32, askedFacts:34, heldAnswer:34, type Held:34, type MissingFact:37, STORY_FORM_FIELDS:40, storyFormValues:43, type ClaimElement:93, type ElementRecordLike:95 |
| src/lib/case-system/caseFile/offerChoice.ts | answeredIn:63 |
| src/lib/case-system/caseFile/oldParties.ts | type OldPartyShapes:13 |
| src/lib/case-system/caseFile/otherParty.ts | OTHER_PARTY_NO_NAME:22 |
| src/lib/case-system/caseFile/readingStated.ts | type ReadFact:81, type StatedEntry:83, type StatedRejection:84, type StatedCheck:88 |
| src/lib/case-system/caseFile/serverFacts.ts | RECORD_SECTION:18, recordSeq:29, factsAhead:96 |
| src/lib/case-system/caseFile/side.ts | sideWordsOf:31, stepIdAnswersPapers:32, stepIsAnsweringPapers:32, stepIsRespondingStep:32, type SideAnswer:55, type SideParts:57 |
| src/lib/case-system/caseFile/sideOfStep.ts | stepIdAnswersPapers:17 |
| src/lib/case-system/caseFile/stepDeadlines.ts | type NoticeWords:32, caseNoticeWords:67, type TimelineDeadlines:81 |
| src/lib/case-system/caseFile/storyFacts.ts | yours:20 |
| src/lib/case-system/caseFile/storyLines.ts | type StoryLine:27, type HeldExtraLine:116 |
| src/lib/case-system/caseFile/storyOffers.ts | type StoryOffer:28 |
| src/lib/case-system/caseFile/storyReader.ts | type StoryReadInput:40 |
| src/lib/case-system/caseFile/tabWrite.ts | type AnswerWrite:39, CASE_FILE_SECTION:127 |
| src/lib/case-system/casePosition.ts | MOTION_ANSWERS:101, MOTION_READING_KINDS:102, readMotionAnswer:107, isStepForCourt:152, type PositionPatchResult:234 |
| src/lib/case-system/caseRecord.ts | type Provenance:37, courtPathOf:83 |
| src/lib/case-system/caseReview/caseReview.ts | CASE_REVIEW_RULES_SOURCE:37 |
| src/lib/case-system/caseReview/runCaseReview.ts | MAX_REVIEW_TEXT_CHARS:12, type CaseReviewResult:14 |
| src/lib/case-system/caseStep.ts | suggestedStepForCase:62, chosenStepFor:119 |
| src/lib/case-system/chat/assembleChatAnswer.ts | type ChatAnswer:39 |
| src/lib/case-system/chat/libraryChat.ts | CHAT_INTENTS:62, type ClarifyingQuestionEntry:99, type BlockCatalogueEntry:157, LIBRARY_CHAT_SYSTEM:186, isProceduralAsking:286 |
| src/lib/case-system/civilCaseFileCatalogEngine.ts | type CivilCatalogDocument:21, type CivilCaseFileCatalogInput:32, type CivilCaseFileCatalogResult:37 |
| src/lib/case-system/civilEvidenceEngine.ts | type CivilEvidenceIssue:10 |
| src/lib/case-system/civilFormRoutingEngine.ts | type CivilFormPriority:10, type CivilFormReason:17, type CivilFormRoutingInput:48 |
| src/lib/case-system/civilMasterCaseEngine.ts | type CivilMasterCaseInput:46 |
| src/lib/case-system/civilStrategyEngine.ts | type CivilStrategyInput:12 |
| src/lib/case-system/claim-types/catalogue.ts | type FamilyCoverage:34 |
| src/lib/case-system/claimDraftEngine.ts | type ClaimDraftResult:44 |
| src/lib/case-system/contradictions/contradictionDetectionEngine.ts | type ContradictionDetectionInput:19, type ContradictionDetectionOutput:23 |
| src/lib/case-system/contradictions/credibilityRiskEngine.ts | type CredibilityRiskLevel:11, type CredibilityRiskCategory:18, type CredibilityRiskFinding:27, type CredibilityRiskResult:38, type CredibilityRiskEngineInput:59 |
| src/lib/case-system/dates.ts | type ParsedDate:34, deaccent:106, TWO_DIGIT_YEAR_PIVOT:168, type RelativeResolution:402, type Datable:463, type DayMonth:540, type DateMention:850 |
| src/lib/case-system/deadlines/courtServiceNotices.ts | type ClosureWarning:98 |
| src/lib/case-system/deadlines/deadlineEngine.ts | type DeadlineInput:119 |
| src/lib/case-system/deadlines/deadlineEvents.ts | type DeadlineEvent:142 |
| src/lib/case-system/deadlines/deadlineTemplates.ts | type DeadlineTemplate:75 |
| src/lib/case-system/deadlines/holidays.ts | type HolidayBasis:57, type Holiday:61 |
| src/lib/case-system/deadlines/serviceEffectiveDate.ts | type ServiceRule:48, type EffectiveService:268, type OriginatingRule:332, MOTION_TO_CHANGE_RULE:356 |
| src/lib/case-system/drafts/caseDrafts.ts | MAX_DRAFTS:25, MAX_SECTIONS:26, MAX_TITLE_LENGTH:27, MAX_HEADING_LENGTH:28, type DraftValidation:92 |
| src/lib/case-system/drafts/draftFreshness.ts | DRAFT_FACTS:40 |
| src/lib/case-system/drafts/recordDrafts.ts | partiesText:69, type DraftGiven:93 |
| src/lib/case-system/events/caseAnalysisFreshness.ts | type AnalysisDerivedFrom:22, type AnalysisFreshness:37, readDerivedFrom:59 |
| src/lib/case-system/events/caseEventAdapter.ts | toProceduralEvent:160 |
| src/lib/case-system/events/caseEventCandidates.ts | type EventCandidate:63, type CandidateState:80, type ResolvedCandidate:82, normalizeForFingerprint:103, liveDismissals:134 |
| src/lib/case-system/events/caseEventConsistency.ts | type CaseEventInconsistency:36 |
| src/lib/case-system/events/caseEventTypes.ts | type CaseEventCardinality:53, type CaseEventTypeDefinition:55 |
| src/lib/case-system/events/caseStageFromEvents.ts | type StageFactsFromEvents:31, mergeStageFacts:99 |
| src/lib/case-system/events/stepEvent.ts | type StepEventSuggestion:107 |
| src/lib/case-system/evidence/evidenceReference.ts | type SelectedFileFacts:43, type ReferencedFile:51 |
| src/lib/case-system/evidenceEngine.ts | type EvidenceStrengthLevel:1, type EvidenceRelationshipType:5, analyzeEvidenceItem:657 |
| src/lib/case-system/facts/factPatternTypes.ts | type FactPatternCategory:6 |
| src/lib/case-system/family/childSupportDraftEngine.ts | type ChildSupportDraft:133 |
| src/lib/case-system/family/childSupportFlaPath.ts | type SupportElement:53 |
| src/lib/case-system/family/childSupportScope.ts | type ScopeNoticeId:37, type ScopeNotice:44 |
| src/lib/case-system/family/familyFormsRegistry.ts | FAMILY_LAW_RULES_VERIFIED_AT:36, type FamilyForm:38, familyForm:138 |
| src/lib/case-system/family/marriedOnly.ts | type NotMarried:40, saidMarried:43, MARRIED_ONLY_QUESTION:162 |
| src/lib/case-system/family/statusTriage.ts | type TriageCitation:49, type RecordedState:60, TRIAGE_NON_CONCLUSIONS:114, FAMILY_COURT_MUNICIPALITIES_CITATION:347, type MunicipalityRow:353, municipalityRows:364, type CourtInformationStatement:381, courtInformation:391, type SurfacedTopic:431, type RecordedFact:585, type TriageOutcome:592 |
| src/lib/case-system/familyAffidavitNarrativeEngine.ts | type FamilyNarrativeInput:23, type FamilyNarrativeSectionType:36, type FamilyNarrativeSource:54, type FamilyNarrativeIssueLink:62 |
| src/lib/case-system/familyCaseFileCatalogEngine.ts | type FamilyCaseFileDocumentKind:18, type FamilyCaseFileStatus:42, type FamilyCaseFileImportance:51, type FamilyCaseFileCatalogInput:117 |
| src/lib/case-system/familyEvidenceEngine.ts | type FamilyEvidenceIssueLink:29, type FamilyRuleRequirement:82, type FamilyEvidenceEngineInput:110 |
| src/lib/case-system/familyFormRoutingEngine.ts | type FamilyFormRoutingInput:14 |
| src/lib/case-system/familyWorkflowEngine.ts | type FamilyWorkflowInput:14 |
| src/lib/case-system/flow/elementMapForKind.ts | confirmedKindId:18 |
| src/lib/case-system/flow/pageAddress.ts | type CaseAddress:10 |
| src/lib/case-system/flow/reviewLines.ts | REVIEWED_FACTS:32 |
| src/lib/case-system/flow/storyAnswers.ts | onlyKindRead:36, type StoryHeldMark:79 |
| src/lib/case-system/flow/storyNotes.ts | type StoryNoteMark:16, type StoryNotes:32 |
| src/lib/case-system/flow/storyStated.ts | extraAnswerOf:52, sentenceHeldElsewhere:171 |
| src/lib/case-system/format/dollarFigures.ts | type DollarFigure:21 |
| src/lib/case-system/forms/applicabilitySuggestions.ts | type ApplicabilitySuggestion:33 |
| src/lib/case-system/forms/attachedPages.ts | PAGE:16 |
| src/lib/case-system/forms/familyPartyBoxes.ts | type FamilySideBoxNames:16 |
| src/lib/case-system/forms/formContext.ts | heldAmount:24, reasonsOf:30 |
| src/lib/case-system/forms/formMap.ts | saidNotSure:150 |
| src/lib/case-system/forms/maps/familyPartyBlock.ts | type PartyBlockNames:34 |
| src/lib/case-system/forms/maps/form10A.ts | type OwnClaimAgainst:71, againstOf:74, ownClaimPartyOf:87 |
| src/lib/case-system/forms/maps/form1A.ts | ENTRIES_PER_1A:12 |
| src/lib/case-system/forms/maps/form7A.ts | splitReasons:26 |
| src/lib/case-system/forms/maps/form9A.ts | ADMISSION_QUESTION:58 |
| src/lib/case-system/forms/officialPdf.ts | type PdfBox:40, needsCharacterMap:82, FILL_STAGES:110, type FillStage:111 |
| src/lib/case-system/forms/pdfPartyBoxes.ts | type BoxParty:24 |
| src/lib/case-system/forms/textFit.ts | type BoxSize:22, MIN_LINES_FONT_SIZE:28, sizingWidth:60, type Fit:96, fitBox:99 |
| src/lib/case-system/formsSelectedCase.ts | type FormsSelectedCaseRecord:24 |
| src/lib/case-system/guided-assistant/caseInvestigationEngine.ts | type CaseInvestigationVersion:17, type InvestigationSeverity:19, type InvestigationPriority:26, type InvestigationConfidence:32, type InvestigationCategory:34, type CaseInvestigationInput:49, type InvestigationFinding:57, type InvestigatedIssue:71, type InvestigationTimelineItem:82, type InvestigationParty:91, type InvestigationEvidenceNeed:99, type CaseInvestigationResult:107 |
| src/lib/case-system/guided-assistant/conversationIntelligenceEngine.ts | type CasePartnerQuestionPriority:67, type CasePartnerInput:74 |
| src/lib/case-system/guided-assistant/conversationMemoryEngine.ts | type MemoryConfidence:14, type MemorySource:16, type ConversationMemoryInput:62 |
| src/lib/case-system/guided-assistant/guidedAssistantGateway.ts | type GuidedAssistantGatewayVersion:7, type GuidedAssistantGatewayInput:9, type GuidedAssistantGatewayResult:14 |
| src/lib/case-system/guided-assistant/guidedAssistantOrchestrator.ts | type GuidedAssistantDiagnosticStage:71, type GuidedAssistantStageDiagnostic:79 |
| src/lib/case-system/intake/analysisSafetyGate.ts | type AnalysisSafetyStatus:38, type AnalysisSafetyFailure:39, type AnalysisSafetyReply:55, storyHash:84, HALTED_REPLY:140 |
| src/lib/case-system/intake/asker.ts | heldWords:28, FILLABLE_FACTS:48, fillable:50, heldForEngine:107 |
| src/lib/case-system/intake/claimTypeOverviewContent.ts | type ClaimTypeOverviewContent:60 |
| src/lib/case-system/intake/clientSafetyCheck.ts | type EnsuredSafetyResult:115 |
| src/lib/case-system/intake/dangerWords.ts | HALTED_REPLY:96 |
| src/lib/case-system/intake/defaultProceedings.ts | type DefaultProceedingRoute:30 |
| src/lib/case-system/intake/depth/elementQuestionRegistry.ts | type DepthQuestion:41, type NoQuestionNeeded:69 |
| src/lib/case-system/intake/depth/elementStateMap.ts | type ElementRecordState:31, type ProvidedVia:45 |
| src/lib/case-system/intake/depth/slots.ts | type SlotFillResult:71 |
| src/lib/case-system/intake/extractIntakeFacts.ts | categoryForStory:59, type ExtractedFactsWithConfidence:131 |
| src/lib/case-system/intake/familySafetyResources.ts | type FamilyResourceTopic:54 |
| src/lib/case-system/intake/jurisdictionRouteRelevance.ts | type RouteLike:24, MONETARY_LIMIT_ROUTE_ID:38 |
| src/lib/case-system/intake/jurisdictionRoutes.ts | type JurisdictionRoute:75 |
| src/lib/case-system/intake/orchestrateIntakeTurn.ts | EARLIER_CHECK_LOOKAHEAD:543 |
| src/lib/case-system/intake/safetyNoticeOnce.ts | SAFETY_NOTICE_SHOWN_KEY:22, safetyNoticeFingerprint:25, SAFETY_NOTICE_SCREENS:52, safetyNoticeShowsOn:54, readShownKeys:87, recordShownKey:97 |
| src/lib/case-system/intake/safetyPass.ts | DISTRESS_ACKNOWLEDGMENT:98 |
| src/lib/case-system/intake/selectQuestions.ts | initialQuestion:127 |
| src/lib/case-system/intake/statedProposals.ts | type StatedOffer:27 |
| src/lib/case-system/intake/tidyWording.ts | type TidySuggestion:40 |
| src/lib/case-system/intake/voiceLayer.ts | type ComposeVoiceTurnOptions:75 |
| src/lib/case-system/intakeCheckpoint.ts | MAX_CHECKPOINT_BYTES:39, transitionLanded:220 |
| src/lib/case-system/intakeReview.ts | RESPONDING_LABELS:89, type NotAnsweredYetLine:679, smallClaimsInitialAnswers:801, PLAINTIFF_WORDED_KINDS:832, SMALL_CLAIMS_KIND_CUES:837, type StoryReading:933 |
| src/lib/case-system/intelligence/amountConsistency.ts | type AmountMismatch:46 |
| src/lib/case-system/intelligence/answeredQuestions.ts | EMPTY_FILING_FACTS:28, ORDER_ON_RECORD_TOKENS:99 |
| src/lib/case-system/intelligence/courtPathClassifier.ts | type CourtPathClassifierInput:105, type ModelPayload:425 |
| src/lib/case-system/intelligence/courtSimplifiedBrain.ts | FIXED_VERIFY_WARNING:2533 |
| src/lib/case-system/intelligence/elementProofEngine.ts | type ElementProofStatus:13, type ElementProofFinding:20, type ElementsByRecordStatus:48, type ClaimProofMap:55, type ElementProofEngineResult:66 |
| src/lib/case-system/intelligence/groundedCognition.ts | type GroundedItem:376, checkCitation:387, periodsIn:419 |
| src/lib/case-system/intelligence/intelligenceTypes.ts | type BurdenOfProofStandard:210, type ElementProofStatus:675, normalizeElementProofStatus:694, type ElementProofFinding:714, type ElementsByRecordStatus:732 |
| src/lib/case-system/intelligence/narrativePrefill.ts | type NarrativePrefill:16 |
| src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts | type SmallClaimsAnalysisOptions:137 |
| src/lib/case-system/intelligence/tribunalSignals.ts | isCommercialTenancyOnly:176 |
| src/lib/case-system/knowledge/knowledgeRetrievalEngine.ts | type KnowledgeRetrievalDecision:29 |
| src/lib/case-system/knowledge/legalAuthorityRegistry.ts | LEGAL_AUTHORITY_REGISTRY:64 |
| src/lib/case-system/knowledge/legalKnowledgeObjects.ts | type KnowledgeObjectVersion:16, type KnowledgeApplicability:65, type BaseKnowledgeObject:102 |
| src/lib/case-system/knowledge/legalReasoningCoordinator.ts | type LegalReasoningCoordinatorInput:28 |
| src/lib/case-system/legalTheoryEngine.ts | type LegalTheoryRule:5 |
| src/lib/case-system/openCase.ts | type AddressParams:31, type OpenCase:34, CASE_CHOOSER:45, START_PAGE:46, namesACase:63, addressWithSavedCourt:108 |
| src/lib/case-system/orchestration/familyIntakeCanonicalAdapter.ts | type FamilyCanonicalIntakeOptions:13 |
| src/lib/case-system/parties/parties.ts | MAX_PARTIES:60, storySentences:160, type GivenElsewhere:301 |
| src/lib/case-system/parties/partyLabels.ts | type PartyLabels:16 |
| src/lib/case-system/policy/a2iScope.ts | type ScopeTier:34, type ScopeApproval:36, type ScopeCapability:45 |
| src/lib/case-system/privacy/modelPayloadNames.ts | NAME_RECORDED:21, NAME_NOT_ENTERED:22 |
| src/lib/case-system/privacy/nameFallback.ts | allowedWord:82 |
| src/lib/case-system/privacy/nameLabels.ts | childNamesIn:41 |
| src/lib/case-system/procedure/proceduralStateArchitecture.ts | type ProceduralStateVersion:9, type ProceduralAuthorityLevel:11, type ProceduralVerificationStatus:20, type ProceduralAuthorityReference:27, type ProceduralDependencyType:120, type ProceduralRiskType:146, type ProceduralActionKind:170, type ProceduralDeadline:203, type ProceduralRequirement:255, type ProceduralCourtPower:272, type ProceduralDependency:285, type ProceduralRisk:303, type ProceduralNextAction:316, type ProceduralAreaReadinessState:327, type ProceduralReadinessState:335, type ProceduralStateModel:354 |
| src/lib/case-system/results/deadlineLines.ts | type DeadlineDecision:13 |
| src/lib/case-system/results/lawAdvice.ts | type AdviceLine:47, type AdviceRejection:48, type AdviceCheck:49 |
| src/lib/case-system/results/ownClaimStep.ts | type OwnClaimView:37 |
| src/lib/case-system/results/scResults.ts | otherSideShownToPersonSuing:85, confirmedKindOf:121 |
| src/lib/case-system/retrieval/checkedAnswer.ts | type AnswerSource:57, MAX_STATEMENTS:76, THOROUGH_FROM_MS:89, ANSWER_BOUNDARY:106, OUTSIDE_SCOPE:106, DRAFT_SYSTEM_PROMPT:110, CHECK_SYSTEM_PROMPT:131, type Draft:153, type CheckResult:179, overlap:297, checkUserPrompt:678, draftWithModel:713, REVIEW_SYSTEM_PROMPT:717, reviewWithModel:728, checkWithModel:738 |
| src/lib/case-system/retrieval/citationCheck.ts | subsectionStarts:37 |
| src/lib/case-system/retrieval/corpusChunker.ts | dropNotInForce:102 |
| src/lib/case-system/retrieval/corpusIndex.ts | type SearchOptions:140, isSupersededPassage:252, withoutSupersededSentences:257 |
| src/lib/case-system/retrieval/explainProvision.ts | MAX_EXPLANATION_LENGTH:57, type ExplainResult:73, type ExplainDeps:77 |
| src/lib/case-system/retrieval/lawBehind.ts | type LawLine:16 |
| src/lib/case-system/retrieval/libraryOwned.ts | actWords:64 |
| src/lib/case-system/retrieval/passagesForStory.ts | storyShowsNoOrder:109, rightMunicipalPassages:135 |
| src/lib/case-system/retrieval/researchQuestion.ts | MAX_QUESTION_ISSUES:25, QUESTION_ISSUES_SYSTEM_PROMPT:36 |
| src/lib/case-system/retrieval/researchStory.ts | MAX_ISSUES:59, type VerifiedQuote:79, ISSUES_SYSTEM_PROMPT:115, READ_SYSTEM_PROMPT:134, spotIssuesWithModel:469, readPassagesWithModel:492 |
| src/lib/case-system/retrieval/sourcedQuestions.ts | MAX_SOURCED_QUESTIONS:52, type SourcedQuestion:69, type SourcedQuestionsResult:81, type CheckVerdict:98, type SourcedQuestionDeps:100, WRITE_SYSTEM_PROMPT:109, parseDrafts:184, parseVerdicts:207, type ResearchForQuestions:266, checkerSituation:467, writeWithModel:483, checkWithModel:487 |
| src/lib/case-system/retrieval/strategy.ts | type StrategySeat:26, type StrategyInput:28, type StrategySection:30, type StrategyDeps:77 |
| src/lib/case-system/savedStep.ts | type SavedStep:15 |
| src/lib/case-system/sentences.ts | type SentenceSpan:51 |
| src/lib/case-system/sideChange.ts | SIDE_FACTS:33, aboutOneSide:37, sideIn:72 |
| src/lib/case-system/situation/situation.ts | receivedPapers:104, type SituationAnswers:326 |
| src/lib/case-system/stage-map/civilStages.ts | LIEN_CA_14_1:2439, LIEN_CA_31_1:2445, LIEN_CA_31_2:2451, LIEN_CA_34_1:2457, LIEN_CA_35_1:2463, LIEN_CA_36_2:2469, LIEN_CA_37_1:2481, LIEN_CA_39_1:2487, LIEN_CA_44_1:2493, LIEN_CA_44_2:2499, LIEN_CA_47_1:2505, LIEN_CA_50_2:2517, LIEN_REG_1_1:2523, LIEN_REG_2_2:2541, LIEN_REG_2_3:2547, LIEN_REG_2_5:2553, LIEN_REG_5_1:2559, LIEN_REG_5_2:2565 |
| src/lib/case-system/stage-map/resolveCasePosition.ts | type PositionOptions:113, resolveStageWithModel:334, caseRecordPreamble:348 |
| src/lib/case-system/stage-map/stageMap.ts | SPECIAL_STAGE_IDS:2683 |
| src/lib/case-system/stage-map/stageSequence.ts | type Mover:105, type StageMove:107, type FinalStep:116, SEQUENCED_PATHWAYS:556, MOVER_WORDS:563 |
| src/lib/case-system/storage/finderHandoff.ts | type FinderHandoffOpening:14 |
| src/lib/case-system/storage/intakeStorageKeys.ts | BUILDER_DRAFT_KEY:448, ACTIVE_CASE_ID_KEY:449, LOADED_CASE_CONTEXT_KEY:452, EVIDENCE_PACKAGE_LEGACY_KEY:453, WORKSPACE_DOCUMENT_KEY:454, PARSED_MESSAGES_KEY:455, BUILDER_LAST_CASE_KEY:456 |
| src/lib/case-system/storage/pendingPositionSaves.ts | type PendingPositionSave:24, type PendingKind:27 |
| src/lib/case-system/storage/resetIntake.ts | type ResetIntakeArgs:48, type ResetIntakeResult:89 |
| src/lib/case-system/storage/storyDataRegistry.ts | type StoryDataEntry:18 |
| src/lib/case-system/types/document-generation.ts | type GenerationReadiness:10, type GenerationConcernType:17, type GenerationConcern:34, type GeneratedEvidenceReference:46, type GeneratedLitigationSection:62, type LitigationDocumentGeneration:84 |
| src/lib/case-system/types/document-workspace.ts | type DraftingStatus:45, type DraftingSource:54, type DraftingConcernType:61, type DraftingRevisionAction:75, type DraftingConcern:88, type DraftingEvidenceReference:99, type DraftingSection:114, type DraftingRevision:141, type LitigationDraftingWorkspace:149, createEmptyDraftingRevision:225 |
| src/lib/case-system/types/evidence.ts | type EvidenceType:3, type EvidencePurpose:27, type EvidenceUseStage:43, type EvidenceRelationshipKind:56, type EvidenceAuthenticationStatus:73, type EvidenceAdmissibilityConcern:81, type EvidenceFileMetadata:97, type EvidenceIssueLink:109, type EvidenceTimelineLink:118, type EvidenceProofTarget:126, type EvidenceRelationship:137, type EvidenceRisk:149, type EvidenceCourtPackageInfo:158, type EvidenceAiNotes:168, type LitigationEvidenceItem:177, type EvidenceBundleSummary:216 |
| src/lib/case-system/types/family-case.ts | type OntarioFamilyCourtLevel:18, type EvidenceReadiness:115, type PersonName:153, type AddressInfo:159, type ContactInfo:168, type PartyInfo:173, type ChildInfo:182, type FamilyCaseFacts:196, type FamilyProceduralHistory:214, type FamilyEvidenceItem:236, type FamilyFinancialSnapshot:251, type FamilySafetySnapshot:264, type FamilyParentingSnapshot:275, type FamilyPropertySnapshot:285, type FamilyAnalysisResult:294, type OntarioFamilyCaseData:321 |
| src/lib/case-system/types/procedure.ts | type ForumType:7, type ProceduralStatus:14, type DeadlineUrgency:24, type ServiceMethod:32, type ProceduralStepType:44, type ProceduralForum:64, type ProceduralDeadline:77, type ServiceRecord:92, type ProceduralStep:106, type ForumPathwayWarning:122, type ProceduralIntelligenceProfile:132 |
| src/lib/case-system/types/proof-map.ts | type ProofBurden:3, type ProofStatus:11, type ProofRiskSource:20, type ProofElement:33, type IssueProofMap:52, type CaseProofMap:70 |
| src/lib/case-system/types/strategy.ts | type StrategyCategory:8, type StrategicPosition:22, type ArgumentSide:29, type StrategyPoint:35, type DefenceOrResponseAttack:49, type JudgeConcern:61, type SettlementStrategy:71, type WordingImprovement:81, type LitigationStrategyProfile:97, createEmptySettlementStrategy:171 |
| src/lib/case-system/types/timeline.ts | type TimelineEventType:3, type TimelineEventImportance:22, type TimelineConfidence:29, type TimelineIssue:36, type TimelineEvidenceLink:44, type LitigationTimelineEvent:58, type LitigationTimelineSummary:91 |
| src/lib/case-system/understanding/acknowledgement.ts | type PhraseRefusal:69 |
| src/lib/case-system/understanding/understandCase.ts | tribunalNoticeView:47, MAX_KINDS:188, UNDERSTAND_TIME_MS:194, CHECK_TIME_MS:196, type ParsedUnderstanding:314, statedEntries:471, kindCatalogue:493, validKinds:498, type UnderstandDeps:568 |
| src/lib/case-system/understanding/understandInput.ts | MAX_UNDERSTAND_TEXT:3 |
| src/lib/case-system/updateCaseRecord.ts | type UpdateOptions:57 |
| src/lib/case-system/userStory.ts | isIntakeRecord:93 |
| src/lib/case-system/utils.ts | detectLimitationRisk:43, extractLabelledFormNumbers:115, parseFormLabel:130 |
| src/lib/case-workspace/aiAnalysis.ts | type AnalysisPayload:112, type PayloadRefusal:119, type PayloadAccepted:120, type ForbiddenField:137, type PayloadInput:159, type ValidationOutcome:390 |
| src/lib/case-workspace/caseFileCleanup.ts | type RowSource:25 |
| src/lib/case-workspace/clientOcr.ts | type OcrProgress:63, type ClientOcrResult:70, type ClientOcrFailure:84, type ClientOcrOutcome:95 |
| src/lib/case-workspace/communicationLog.ts | COMMUNICATION_METHODS:50, type CommunicationEntry:70, methodLabel:80, toEntry:94, type CommunicationLog:119 |
| src/lib/case-workspace/courtDecision.ts | predictsTheirOutcome:89, judgesTheCase:93, unverifiedQuotesIn:128, numbersIn:143, checkedExplanation:154 |
| src/lib/case-workspace/courtDecisionStore.ts | type DecisionColumnsQuery:25 |
| src/lib/case-workspace/decisionHelp.ts | MAX_DECISION_CHARS:22, MAX_STORY_CHARS:23 |
| src/lib/case-workspace/documentTypes.ts | type DocumentTypeId:26, type DocumentType:42, type TimelineEventType:163 |
| src/lib/case-workspace/exhibitBook.ts | type ExhibitBookCase:67, type ExhibitIndexEntry:78, type ExhibitBook:89 |
| src/lib/case-workspace/exhibitNumbering.ts | type ProposedNumber:59, type NumberingProposal:74 |
| src/lib/case-workspace/fileLink.ts | fileNameForPath:27 |
| src/lib/case-workspace/fileValidation.ts | type DetectedType:44, type ValidationInput:203, type ValidationResult:211 |
| src/lib/case-workspace/personalDataScan.ts | type PersonalDataFinding:54, type PersonalDataScanResult:234 |
| src/lib/case-workspace/readStatus.ts | type ReadStatus:9, fileWasRead:12 |
| src/lib/case-workspace/readUpload.ts | EXTRACT_ROUTE:13 |
| src/lib/case-workspace/storagePaths.ts | type ObjectPathParts:43 |
| src/lib/case-workspace/timeline.ts | type TimelineEventInput:136, type TimelineBuildInput:144, type Timeline:173 |
| src/lib/content-library/acknowledgement.ts | type Acknowledgement:34, NOTICE_VERSION:46 |
| src/lib/content-library/contentInventory.ts | versionOf:78 |
| src/lib/content-library/courts/courtLocations.ts | type OcjCourthouse:47 |
| src/lib/content-library/decisionSaves.ts | type DecisionSave:17 |
| src/lib/content-library/forms/caseFormOrder.ts | type StageSupportNote:46 |
| src/lib/content-library/forms/formGuide.ts | normalizeFormNumber:37, type FormRuleQuote:51, shownRules:59, type FormGuideEntry:63, readableTitle:114 |
| src/lib/content-library/forms/formSummaries.ts | type SummaryCourt:15 |
| src/lib/content-library/forms/officialFormLink.ts | officialFormKey:33 |
| src/lib/content-library/glossary/glossary.ts | type GlossaryDefinition:30, type CourtKey:38, COURT_LABELS:40, type GlossarySource:46, type AuthoredEntry:57, type GlossaryEntry:69, type GlossaryFile:81, glossaryId:90 |
| src/lib/content-library/guides/topicGuides.ts | type TopicGuideSource:51, type TopicGuide:59 |
| src/lib/content-library/leaveRuleWords.ts | LEAVE_SENTENCES:25 |
| src/lib/content-library/licenseeReview.ts | isApproved:149 |
| src/lib/content-library/municipalNoticeFirst.ts | JUDGE_DECIDES:51, type MunicipalNoticeFirst:54 |
| src/lib/content-library/nextStepCardInventory.ts | type NextStepCardKind:52 |
| src/lib/content-library/nextSteps.ts | type NextStepBlock:37 |
| src/lib/content-library/outputGuard.ts | type GuardResult:74 |
| src/lib/content-library/pathwayDescriptions.ts | type PathwayDescription:29 |
| src/lib/content-library/presentationHelp.ts | type PresentationItem:48, type PresentationChecklist:59, SETTLEMENT_CONFERENCE_CHECKLIST:77, TRIAL_CHECKLIST:127 |
| src/lib/content-library/publishedLibrary.ts | type PublishedRelease:38 |
| src/lib/content-library/questionExplanations.ts | type QuestionExplanation:35 |
| src/lib/content-library/readability.ts | type ReadabilityScore:45, stripCitations:80, withoutQuotedRules:173 |
| src/lib/content-library/readabilityExceptions.ts | type ReadabilityAssessment:159 |
| src/lib/content-library/renderAssistantBlock.ts | type KnowledgeVerification:54, RENDERABLE_VERIFICATION:56, type RenderAssistantBlockArgs:65, type AssistantBlockRender:76 |
| src/lib/content-library/sentenceRules.ts | type SentenceRules:21 |
| src/lib/content-library/smallClaimsForms.ts | type SmallClaimsForm:28, parseFormsTable:62 |
| src/lib/content-library/smallClaimsStartingSteps.ts | type RuleStep:25 |
| src/lib/content-library/sourceCourt.ts | type SourceCourt:10 |
| src/lib/content-library/sourceDisplay.ts | type SourceDisplay:19 |
| src/lib/content-library/sourceLinkLabel.ts | pinpointIn:48 |
| src/lib/content-library/stageAnswerView.ts | type RenderRefusal:121, type RenderOutcome:133 |
| src/lib/content-library/stageAnswers.ts | type AnswerProse:368 |
| src/lib/content-library/stageRules.ts | type StageRulesText:27 |
| src/lib/content-library/supportLines.ts | type SupportLineSource:19 |
| src/lib/monitoring/serverErrorLog.ts | type ServerErrorRow:33 |
| src/lib/security/aiPrices.ts | type ModelPrice:23, type TokenCounts:93 |
| src/lib/security/aiRateLimit.ts | GLOBAL_COST:50, DEFAULT_DAILY_CEILING:53, dailyCeiling:58, takeLocal:81, type AllowanceResult:148, type AllowanceDeps:150 |
| src/lib/security/aiSpendLimit.ts | AI_LIMIT_WORDS:50, AI_LIMIT_COOKIE:50, type SpendLimitKind:55, type SpendLimits:56, spendLimits:67, AiModelNotPriced:122, unpricedReason:132, type AiAsker:140, currentAiAsker:185, spendExempt:207, bucketsFor:221, type SpendStore:234, type SpendDecision:291, checkAiSpend:294, recordAiSpend:310, AiLimitReached:320 |
| src/lib/security/limitWords.ts | dailyResetWords:13, type SpendKind:64, limitEndsAt:76 |
| src/lib/security/requestNames.ts | allText:51, distinctLines:67, fallbackLabels:82, partyNameLabels:125 |