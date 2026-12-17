# Places list: fix/saved-stays-in-view (round of 15 Dec 2026, G3)

## The fact

What the person sees right after a save in the case's Documents and Communication log. Owner, G3: "After saving,
'Confirm' disappears and the page stays where it was (it jumped to the footer, also after a log save)." All courts, both
sides (the workspace is the same for every case).

Two behaviours:
1. Confirm is drawn on every document, always (CaseWorkspace.tsx:1073), though every detail the panel shows is the
   person's own (`user_*` columns) and Confirm only saves a suggestion. It shows now only while a suggestion is offered
   (the route offers one only for a read document none of whose details are set: documentSuggestions.ts:56
   `suggestionsWanted`); once confirmed the route offers none, so Confirm is gone.
2. Each save reloads the lists (`load`), and what was just saved shrinks (the suggestion box goes; the log's form closes),
   so a page scrolled down is held at its new bottom: the footer. The cause is read from the code, NOT PROVEN on screen
   before the fix; the live check below proves the result.

## Every place

Stored: nothing new (the documents and log rows as before).

Worked out (one owner):
- `app/cases/_components/CaseWorkspace.tsx:226` `load(view, keep)`: the one reload after every save in the workspace now
  takes the block the person acted in, and once the lists are drawn shows it again (`scrollIntoView`, nearest).
- `app/cases/_components/CaseWorkspace.tsx:304` `save`: the document saves pass their block.

The saves (every one that reloads a list after the person's action):
- `app/cases/_components/CaseWorkspace.tsx:1073` Confirm (the document's panel).
- `app/cases/_components/CaseWorkspace.tsx:939` Edit's Save (the document's panel).
- `app/cases/_components/CaseWorkspace.tsx:410` the documents table's date choice (the document's row, :477).
- `app/cases/_components/CaseWorkspace.tsx:424` the Communication log's save (`onAdded`; the log, :1292).
- `app/cases/_components/CaseWorkspace.tsx:428` the exhibit numbering's Confirm (`onNumbered`; the exhibit book).
- Not a save the person stays on: upload (:292, the new document is selected) and remove (:360, the document is gone).

Shown:
- `app/cases/_components/CaseWorkspace.tsx:1073` Confirm, only with a suggestion offered.

Check:
- `scripts/verification/verifyDocumentSuggestions.ts`: Confirm is drawn only with a suggestion; every save that reloads
  names its block, and the reload shows it.
- `tests/browser/acceptance/evidence-live.spec.ts`: on T1, a read document with its suggestions, scrolled down, Confirm
  clicked as a person does: Confirm is gone after the save and the panel is still on screen (not the footer).

## Owner

`load` in CaseWorkspace.tsx (the one reload after a save) keeps the block in view; `suggestionsWanted` decides whether a
document has anything to confirm.

## How searched

- `grep -n "load(\"\|void load(\|await load("` in CaseWorkspace.tsx: 6 callers (save, upload, remove, the log, the
  exhibit book, the first load).
- `grep -n "Confirm"` in app/cases: the document's Confirm (:1092), the exhibit numbering's Confirm (ExhibitNumbering).
- `grep -rn "scrollIntoView\|scrollTo"` in app/cases: none before this change.
