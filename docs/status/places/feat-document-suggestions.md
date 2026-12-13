# Places: what a read document suggests about itself (round of 10 Dec 2026, Part 2.2)

## The fact

Once a document's text is read, its type, date or date range, people, amount and description are offered as
suggestions the person confirms ("From the document, not yet confirmed"), never saved on their own (CLAUDE.md s. 4). Read
by code from the stored text (no model, no network: a document's names never reach OpenAI, #558).

## Every place

Worked out:
- src/lib/case-workspace/documentSuggestions.ts `suggestFromText`: the one reader of suggestions. (1)
- app/api/workspace/organisation/route.ts `ambiguityPrompt` (a date with two readings, asked): kept, and the suggestion
  reader skips such dates so the two never disagree. (1)

Read (the text):
- app/api/workspace/organisation/route.ts:236 `workspace_document_text`: was read for undated documents only (for the
  ambiguity prompt); now for every read document whose details are not all set. (1)
- The names the case holds: the case file (caseFileOfMaster, otherPartyOf, the person's own name), read only when a
  document needs suggestions. (1)

Stored: nothing new. A confirmed suggestion is written to the document's own columns (user_type, user_date,
user_date_end, parties, amount, notes) through the documents PATCH, the one writer (app/api/workspace/documents/route.ts).
(1)

Shown / confirmed:
- app/cases/_components/CaseWorkspace.tsx detail panel: each suggestion with the words it was read from; Confirm writes
  the shown values; Edit gains the people, amount and description fields so a suggestion can be changed first. (1)
- The list row's date stays empty until confirmed (a suggestion is not a date in the chronology). (1)

Total: 7 places; one reader (`suggestFromText`), one writer (the documents PATCH).

## Owner

documentSuggestions.ts `suggestFromText` (what is suggested); the documents PATCH (what is saved).

## How searched

- `grep -rn "workspace_document_text"`, `grep -rn "ambiguityPrompt\|suggestedDate\|SUGGESTION_BOUNDARY"`,
  `grep -rn "userDate\|parties\|amount\|notes"` in CaseWorkspace.tsx and the workspace routes.
- The words a person sees: "Suggested from the document", "please confirm", "Not set yet", "None recorded".

## Review of 13 Dec 2026, fixed

- Amounts are read by the one reader of dollar figures (format/dollarFigures.ts `dollarFiguresIn`), one per value;
  the edit form reads a typed amount with `amountNumber` and says so when it cannot read one (test:amount-one-reader).
- Suggestions are offered only for a read document the person has saved none of its type, people, amount or
  description for (`suggestionsWanted`; a date answered alone or a rename does not hide them), so a
  cleared suggestion never comes back, and a list reads far fewer texts.
- Only the first 20,000 characters of a text are read for suggestions, dates included.
- The parties are read from the record's `intakeCheckpoint` and `intakeData` only, never the whole record.
- An open Edit is not refilled or closed by a list reload.
- Names match as whole words; "Defence" names a court form only as its own title line.

Not changed: Edit still separates people with commas (its label says so), so "Smith, John" is two names.
- A refused Edit save keeps the form open with what was typed, and shows why (second review).
