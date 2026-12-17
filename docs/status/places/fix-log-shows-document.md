# Places list: fix/log-shows-document (round of 15 Dec 2026, G5, first half)

## The fact

The document attached to a Communication log entry. Owner, G5: "Communication log: the attached document shows on the
saved entry". The entry kept the document (`document_id`), but no screen named it: a saved entry showed its headline and
summary, and only an entry with nothing attached said so ("No document recorded for this."). Both sides, every court that
has the Documents tab.

The second half of G5 ("How" allows more than one, e.g. email and registered mail) is NOT in this PR: the method is one
value in the database (`workspace_communications.method`, a CHECK of six values with no registered mail), so it needs a
migration, which is the owner's decision.

## Every place

Stored (unchanged):
- `workspace_communications.document_id` (`supabase/migrations/20260927090000_case_workspace_documents.sql:329`), saved by
  the log's Add form (`app/api/workspace/communications`).

Worked out (one owner):
- `src/lib/case-workspace/communicationLog.ts:125` `toEntry` (type :84, line :102): each entry gets `documentLine`, "Document: <the document's name>",
  beside `noDocumentNote`; the one place the line is written (`ATTACHED_DOCUMENT_LINE`). `CommunicationRow` gains
  `documentName`.
- `app/api/workspace/organisation/route.ts:508-531` (the log's view): reads the attached documents' names (the person's label, or
  the file's name) from `workspace_documents`, the person's own rows only, and hands each row its name.

Shown (three screens, each reads the entry's line):
- `app/cases/_components/CaseWorkspace.tsx:1420` `CommunicationsView` (type :172): the saved entry on the Documents tab's Communication log.
- `app/cases/[id]/case-file/page.tsx:242`: the Case file's "Steps you recorded" list.
- `app/cases/_components/CaseTimeline.tsx:527`: the Timeline's "What you have recorded" list.
- Not a screen of the entry: `app/cases/[id]/drafts/page.tsx` turns entries into timeline rows for the drafts
  (`communicationTimeline`), unchanged.

Check:
- `scripts/verification/verifyCommunicationsRecorded.ts`: an entry with a document gets the line with the document's name,
  one without gets the note and no line, each of the three screens draws `documentLine`, and the route reads names from
  the person's own rows (check 6).
- `tests/browser/acceptance/evidence-live.spec.ts` (G5 block, T1 and T2): a log entry saved with an uploaded document
  names it on the entry and on the Case file.

## Owner

`toEntry` in `src/lib/case-workspace/communicationLog.ts` writes the line; the route supplies the name.

## How searched

- `git grep -n "buildCommunicationLog\|view=communications"` in app and src: the route, and the case file, drafts and
  timeline pages, and CaseWorkspace.
- `git grep -n "noDocumentNote"`: CaseWorkspace and communicationLog.ts only.
- The words: "No document recorded for this." (`NO_DOCUMENT_NOTE`), drawn only by CaseWorkspace.
