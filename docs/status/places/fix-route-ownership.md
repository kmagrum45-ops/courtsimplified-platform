# Places: every API route that takes an id is limited to the signed-in person's own case

## The fact

A route under `app/api/` that takes a case id, document id, log entry id, draft id or message id from the request acts
only on the signed-in person's own case and rows. Owner's follow-up of 17 Dec 2026, after G4b's facts route was found
reading documents without `.eq("user_id", ...)`.

## Every place

Where ownership is checked (the owners):

- `src/lib/supabase/serverAuth.ts:91` `getAuthenticatedOwnedCase`: the case row by id AND `user_id` (1).
- `src/lib/security/intakeGuidanceGate.ts:50` `withConfirmedGuidance`: every case id in the request must agree, then `getAuthenticatedOwnedCase` (22 route handlers).
- `src/lib/case-system/updateCaseRecord.ts:10` `updateMasterResult`: read and write by case id AND `user_id` (drafts, safety record).
- The database's row rules: `auth.uid() = user_id` on cases, case_events, case_event_candidate_dismissals, case_chat_messages, workspace_documents, workspace_document_text, workspace_timeline_events (migrations 20260823020500:1119-1166, 20260913120000:202, 20260913140000:115, 20261009090000:72, 20260927090000:374-401). These apply to the person's own token, never to the service-role key.

Routes that take an id (42 route files; 31 take an id), each read:

- `app/api/assistant/law/route.ts` caseId: gate.
- `app/api/case/read/route.ts`, `case/review/route.ts`, `case/story-fit/route.ts`, `case/strategy/route.ts`, `case/understand/route.ts` caseId: owned case.
- `app/api/cases/chat/route.ts` caseId, message id: GET/POST/PATCH gate; **DELETE had no owned-case check** (fixed here).
- `app/api/cases/drafts/route.ts:49` caseId, draftId: owned case; the draft lives inside that case's record.
- `app/api/cases/events/route.ts:219,336`, `cases/event-candidates/route.ts:95` caseId, dismissal id: owned case, then `.eq("case_id")`.
- `app/api/cases/facts/route.ts:92` caseId, document ids: owned case; documents `.eq("user_id")` (G4b, #863).
- `app/api/cases/form-applicability`, `cases/forms/filled`, `cases/position`, `generate-form`, `guided-assistant`, `civil/analyze`, `small-claims/analyze` caseId: owned case or gate.
- `app/api/cases/route.ts:214,249,337,426` case id: `.eq("user_id")`; POST refuses a case id owned by another, then upserts. **Not closed:** a case another person creates with the same random id between that check and the upsert would be written over. Replacing the upsert with an owned update or an insert adds a save point, which `test:one-writer` (shrink-only list) refuses without the owner's approval. Declared in the check's EXCEPTIONS with this reason.
- `app/api/family/analyze/route.ts:280`, `intake/safety-check/route.ts:100` caseId: only through `updateMasterResult` with the user's id.
- `app/api/workspace/communications/route.ts:64,71` caseId, document id: owned case; document `.eq("case_id").eq("user_id")`.
- `app/api/workspace/documents/route.ts`, `analyse`, `extract`, `decision-help`, `upload-url`, `exhibit-book`, `organisation`, `export` caseId, document ids: owned case and/or `.eq("user_id")` on every query (service-role key).
- `app/api/workspace/documents/link/route.ts:48` document id: `.eq("user_id")`.
- `app/api/workspace/documents/file/[id]/[name]/route.ts:70` document id: a signed link (`fileLinkValid`) naming the owner.

The check: `scripts/verification/verifyRouteOwnership.ts` (new, `test:route-ownership`, in CI).

## Owner

`getAuthenticatedOwnedCase` (serverAuth.ts) for a case id; `.eq("user_id", user.id)` on every query on a person's table.

## How searched

- `git ls-files app/api | grep route.ts`: 42 route files.
- Per file grep: `caseId|case_id|documentId|documentIds|draftId|entryId|params.id`, `getAuthenticatedUser`, `getAuthenticatedOwnedCase`, `.eq("user_id"`, `SERVICE_ROLE`.
- grep the wrappers used in `export const X = ...(`: `withConfirmedGuidance`, `withRequestNames` (names only, not a check), `createDocumentFileGet`, `createDocumentLinkGet`.
- grep `CREATE POLICY` in `supabase/migrations/` for the row rules.
- Read every handler that takes an id and has no owned-case call: cases/chat, family/analyze, intake/safety-check (recordSafetyHalt), cases/drafts, workspace/documents PATCH and DELETE, link, file.
