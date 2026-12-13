# Places: feat/exhibit-number-control

Round of 10 Dec 2026, Part 2.3: "Exhibit numbers: 'Give your documents exhibit numbers' but there is no control. Add one (suggest the order by date; the person can change it). The Exhibit book and Case file use it."

**The fact:** each document's exhibit number (`workspace_documents.exhibit_number`, `exhibit_suffix`), shown as "4" or "4A" (exhibitNumbering.ts `exhibitLabel`).

**What was there:**
- The numbering rules: exhibitNumbering.ts `proposeNumbering` (new documents only, never moving a number) and `proposeRenumberFromOne` (date order from 1, every move reported).
- The one writer: app/api/workspace/exhibit-book/route.ts POST. It applies a proposal, refuses with 409 when the screen's proposal no longer matches (`expect`), and refuses a move of a number in use without `acknowledgeRenumber`.
- No screen calls that POST. The person is told twice to give documents exhibit numbers (CaseWorkspace.tsx:1468; route.ts:143 "Give your documents exhibit numbers first, and they will appear in the book.") and has no way to do it.

## Every place

Stored:
- `workspace_documents.exhibit_number` (integer), `exhibit_suffix` (text). Migration 20260927090000_case_workspace_documents.sql:107. Neither is unique, so writing a new order one row at a time never conflicts. (2)

Worked out:
- src/lib/case-workspace/exhibitNumbering.ts `exhibitLabel`, `documentOrder`, `proposeNumbering`, `proposeRenumberFromOne`: kept as they are.
- NEW: `proposeInYourOrder(documents, order)`, the person's order of the dated documents, numbered from 1. It refuses (null) any order that is not exactly the dated documents, each once. Undated documents stay in `needDates` and are never numbered, as in the date proposal. Each move is reported (`isChange`, `warning`), so the route's acknowledgement rule applies unchanged. (1 new, 4 kept)

Written (the one writer):
- app/api/workspace/exhibit-book/route.ts POST:
  - gains `mode: "your-order"` with `order`;
  - gains `preview: true`, which returns the proposal and writes nothing;
  - the `expect` check and the acknowledgement rule cover the new mode too.
  - No other file writes either column (grep below). (1)

Shown (each reads the stored number; none works one out):
- app/cases/_components/CaseWorkspace.tsx:478 (the documents table's Exhibit column), :1151 (the timeline's "Exhibit 4"), `ExhibitBookView` (the index).
- NEW in `ExhibitBookView`, the control:
  - "Suggest exhibit numbers" shows the date order (the preview);
  - each row can move up or down;
  - a number in use that would change is marked "was 3", and Confirm then needs the person's tick, "I understand numbers already in use will change";
  - Confirm saves through the POST;
  - documents with no confirmed date are listed as needing one.
- app/cases/[id]/case-file/page.tsx:268 (the case file's document list) and app/cases/[id]/drafts/page.tsx:123 (drafts' "Exhibit 4:").
- src/lib/case-workspace/exhibitBook.ts (the exhibit book PDF and its index, through the route's GET).
- app/api/workspace/organisation/route.ts:175, :298, :433 and app/api/workspace/documents/route.ts:69 read the columns for the screens above. (9)

Words: the control's words are held once, by id, as `EXHIBIT_NUMBERING_WORDS` in exhibitNumbering.ts.

Confirm: the control's Confirm saves any open edit first (a document's date still in its box) through `saveOpenEditsBeforeConfirm`, like every other Confirm (verifyConfirmFlushes.ts lists it).

Checks:
- scripts/verification/verifyWorkspaceOrganisation.ts section 5c (`test:workspace-organisation`): the person's order is numbered from 1; an order missing, repeating, adding an undated or an unknown document is refused; a first number is not a move; swapping 1 and 2 reports exactly those moves with the warning; the route answers the preview before writing and refuses a null order with 409; the screen posts the preview, then the order with `expect` and the tick, holds Confirm until the tick, and keeps no copy of the words.
- Sabotage proofs, each failed the section and was restored: the route's null-order refusal removed; the order-length check removed; Confirm not held for the tick; a first number treated as a move.
- SITE_MAP.md: one sentence on the Documents tab row.

Live runs: the journeys never open the Exhibit book view, so a live run shows only that nothing else changed. That is said in the PR, not claimed as proof of the control.

## Owner

exhibitNumbering.ts owns how numbers are proposed (date order, or the person's order). The exhibit-book route's POST is the one writer. Every screen reads the stored columns.

## How searched

- `grep -rn "exhibit_number|exhibit_suffix"` over app/ and src/: the writer (route.ts:335) and the readers listed above.
- `grep -rn "exhibitNumber|exhibitLabel|exhibit numbers"` over app/ and src/: the screens and both "Give your documents exhibit numbers" lines.
- `grep -rn "exhibit"` over supabase/migrations: the two columns and their non-unique index.
- `grep -rn "exhibit-book"` over app/ and src/: no screen called the POST before this change.
