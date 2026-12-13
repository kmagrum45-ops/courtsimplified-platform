# Places: feat/evidence-links

Round of 10 Dec 2026, Part 2.4: "Evidence links: a document can be linked to the evidence items it proves ('I have this'); the checklist and the readiness bar (Part 5) count those links."

**The fact:** which of the person's uploaded documents they say show each item on their checklist ("What you will need to show"). It is the person's own statement, made by their click; the site never says what a document proves (documentSuggestions.ts:29).

**Owner:** the case file's element map. `ElementRecord` (src/lib/case-system/intake/depth/elementStateMap.ts:46) already holds what the person recorded for each item ("I have this" / "I don't have this"), written by the one browser writer (`writeAnswer(recovery, "flow", "elementStates", …)`, app/_components/caseWrite.ts:43) and read back through the case file (caseFile.ts:580-587, `file.elementStates`). The link is one more field on that record, `documentIds`, so the fact is stored once, in the case file, with no new table or migration.

## Every place

Stored (1):
- `cases.master_result.intakeCheckpoint.sections.flow.elementStates[elementId]`, one `ElementRecord` per item. NEW: `documentIds?: string[]` (ids of `workspace_documents` rows of this case).
- Not stored anywhere else. No table or column links a document to an item (searched: `element_id`, `issue_id`, `evidence_link`, `workspace_links`, `case_evidence` over app/, src/, supabase/: none). `workspace_documents` (migration 20260927090000:50-171) is not changed.

Worked out (3):
- elementStateMap.ts:
  - NEW `recordLinkedDocuments(map, { elementId, documentIds })` sets the item's documents (each once). Linking a document records "I have this" (`provided`, `providedVia: "document-link"`), because a person who links a document has it.
  - `recordCannotProvide` (:121) now clears `documentIds`: "I don't have this" beside a linked document would contradict itself.
  - `ProvidedVia` (:44) gains "document-link". Nothing outside elementStateMap.ts reads `providedVia` (grep).
- src/lib/case-system/results/scResults.ts:89-102: `ElementLine` gains `documentIds`, read from the saved record by the same `recordedFor` read (:102).
- NEW `linkedCount(elements, documentIds)`, beside `recordedFor`: how many items have at least one linked document that still exists. A deleted document links nothing (`deleted_at` rows are not listed by the documents GET).

Shown (1 screen, and why only one):
- app/builder/_flow/ResultsBlocks.tsx:83-101, the checklist, the only screen that shows the items (the search found no other: not the Overview, Case file, Documents, Timeline, Forms, dashboard, export or exhibit book).
  - Each item: "I have this" / "I don't have this" (kept), then the documents linked to it by name, and "Which documents show this?". That opens the case's uploaded documents as checkboxes; Save writes through the one writer.
  - The block's top line: "A document is linked to N of M items."
  - With no documents uploaded: "No documents uploaded yet." and a link to the Documents section (the existing `onCaseSection("documents")`).
  - Court decisions a person uploaded are never offered (CLAUDE.md: a decision stays out of the timeline and exhibit book; it is not evidence of the person's facts).
- The documents come from the existing list route, `GET /api/workspace/documents?caseId=` (app/api/workspace/documents/route.ts:270), owned-case and user checked. No new route.
- The readiness bar (Part 5) does not exist yet (no ReadinessBar, no percent on any screen). Part 5 reads `linkedCount` when it is built. Nothing is built for it here.

Not changed, and why:
- The Documents tab's cards (CaseWorkspace.tsx) do not show which items a document is linked to. That screen does not load the case file's element list. Listed as a follow-up for the owner, not done here.
- The old engines (`courtSimplifiedBrain.ts:2266-2285`, `civilMasterCaseEngine.ts`, `masterCaseBridge.ts`) read `elementStates` states only; a new optional field changes nothing for them. `masterCaseBridge.ts:1088-1093` adds litigation-risk counts to `outstandingCount`, which CLAUDE.md s. 3 forbids for readiness; no screen shows it. Found, reported, not changed here (cleanup audit).

Words (held once, by id, in src/lib/case-system/copy/flowCopy.ts beside RESULTS_ELEMENT_HAVE :185): `RESULTS_ELEMENT_LINK`, `RESULTS_ELEMENT_LINKED`, `RESULTS_ELEMENT_LINK_SAVE`, `RESULTS_ELEMENT_NO_DOCUMENTS`, `RESULTS_ELEMENT_LINK_COUNT`. UI copy, no legal statement; it never says a document proves anything, only that the person linked it.

Courts: the checklist is the Small Claims results step (both sides, site owner 30 Nov 2026). Civil and Family have no element checklist on their pages (`elementMapForKind` is called only by app/builder/_flow/CaseQuestions.tsx:103-106).

Checks:
- scripts/verification/verifyScResults.ts section 12 (`test:sc-results`):
  - a link saves each document once and records "I have this" (via "document-link");
  - it keeps what the person wrote; unlinking every document keeps "I have this";
  - "I don't have this" clears the links; pressing "I have this" again keeps them;
  - the links are on their line after a reload;
  - the count is the items with a document that still exists, and 0 with no documents;
  - the screen saves through the one writer with `recordLinkedDocuments`, lists the case's own documents without court decisions, shows the count from `linkedCount` in the shared words, and keeps no copy of them.
- Check 5 still passes: the results step's import closure, now including CaseHomeContext's `authHeaders` and courtDecision's `COURT_DECISION_TYPE`, reaches no AI client.
- Sabotage proofs, each failed section 12 and was restored: unlinking moves the item back to not-yet; "I don't have this" keeps the links; the count includes a deleted document; court decisions are offered; a document is saved twice.
- SITE_MAP.md: one sentence on the results step's row.

Review (second agent, no blocker), fixed in this PR:
- An "I have this" that came only from a link, with every linked document since deleted, showed as pressed though the person never pressed it. `ElementLine.haveByLink` and `recordedNow` (scResults.ts) show it as not recorded once the documents are known. One the person pressed stays.
- A link after "I don't have this" kept that answer's words; `recordLinkedDocuments` now drops them when it flips the state.
- `documentIds` is the saved list, which may hold a deleted (or re-typed as court decision) id until the item is saved again. `linkedNow` is its one filtered read: `linkedCount`, the screen and Part 5 read it, and section 12 fails if the screen reads `line.documentIds` directly.
- A failed session read no longer throws inside the documents fetch.
- Three more sabotage proofs, each failed section 12 and was restored.

Left as they are (nits): the documents list loads once per visit to the results (coming back from "Add documents" reloads it); a case holding only court decisions shows "No documents uploaded yet."; a document with neither label nor file name shows a blank name.

Live runs: the journeys press "I have this" (acceptance rule (h)) but upload no document, so the run shows the checklist's "No documents uploaded yet." line and no link control. The linking itself is not reached by the live run; its proof is section 12.

## Owner

elementStateMap.ts owns each item's record, now including its linked documents; the browser's one writer saves it; scResults.ts reads it for the checklist and counts the links.

## How searched

- `grep -rn "I have this|I don't have this|RESULTS_ELEMENT_HAVE|RESULTS_ELEMENT_DONT"` over app/ and src/: one screen (ResultsBlocks.tsx:92); the rest are comments.
- `grep -rn "elementStates|elementStateMap|ElementRecord|recordDepthAnswer|recordCannotProvide|withElements|providedVia"` over app/ and src/: the writer, the case file read, scResults, the analyze route's validation and the old engines.
- `grep -rn "readiness|Readiness|ReadinessBar|percent"` over app/ and src/: no readiness bar on any screen.
- `grep -rn "workspace_documents|document_id|element_id|issue_id|evidence_link"` over app/, src/, supabase/migrations: no link table or column.
- `grep -rn "api/workspace/documents"` over app/: the list GET and its callers.
