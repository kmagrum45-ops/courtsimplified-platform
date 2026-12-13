# Places: feat/communication-log-add

Round of 10 Dec 2026, Part 2.5: "Communication log: add an 'Add' button (it has none)."

**The fact:** an entry in the communication log (when, sent or received, who, how, what was said, which document backs it). Today there is no way to write one: nothing in app/ or src/ inserts into `workspace_communications`.

## Every place

Stored:
- supabase/migrations/20260927090000_case_workspace_documents.sql:315 `workspace_communications` (occurred_on, occurred_at_time, direction, other_party, method, summary, document_id); RLS insert policy :406. No migration needed.

Worked out:
- src/lib/case-workspace/communicationLog.ts:94 `toEntry` and `buildCommunicationLog`: the one owner of the entry's shape and words. Gains `parseNewCommunication` (the one check of a new entry) and `COMMUNICATION_ADD_WORDS` (the form's words, by id).
- app/api/workspace/communications/route.ts:41 (new): POST, signed in, owned case, `parseNewCommunication`, a backing document only if it belongs to the case; inserts one row.

Shown:
- app/cases/_components/CaseWorkspace.tsx:1085 `CommunicationsView`: gains the Add button and form; after a save the list is read again from the organisation route.
- app/api/workspace/organisation/route.ts:406: the log read (unchanged).
- app/api/workspace/export/route.ts:59: the export lists the table (unchanged).
- The exhibit book and timeline do not read the log today (grep below), so no change there.

Checked:
- scripts/verification/verifyIntakeGuidanceGate.ts:191: the new route listed with the independent routes (no guidance, no model), with an anonymous request refused.
- scripts/verification/verifyWorkspaceOrganisation.ts section 5b: the entry check, the route and the Add control.
- src/lib/case-system/storage/storyDataRegistry.ts:73: workspace_communications listed as a table the site writes, not story data (test:story-data-registry).

## Owner

`src/lib/case-workspace/communicationLog.ts`: the entry's fields, checks and words. The route and the screen call it; neither keeps its own list of methods or directions.

## How searched

- `grep -rn "workspace_communications"` over app/, src/ and supabase/migrations (3 places: the export list, the organisation read, the migration).
- `grep -rln -i "communication log|communicationLog|communication-log"` over app/ and src/ (5 files: export, organisation, CaseWorkspace, communicationLog.ts, extractText.ts's comment).
- `grep -rn "COMMUNICATION_METHODS|COMMUNICATION_DIRECTIONS"` for every list of the choices.
