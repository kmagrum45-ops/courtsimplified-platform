# Places: what a read document suggests about itself (G1, first half)

## The fact

What a read document suggests about itself, from its own text: its type from its own title, the people it names (both
parties), its date or date range, and its amount. Round of 15 Dec 2026, G1: "suggest the type from the document's own
title (A2 "Advertisement", A5 "Demand letter" -> Letter, C1 and C6 -> Court form); suggest BOTH parties named in it (the
person's own name was never suggested); suggest a date range when the text runs across dates (C3 June 20-21); ... for
several amounts, offer each to pick (A4)." The claim number (B2) and the time in a notice (C7) are the second half
(their own PR: each is saved through another owner).

Small Claims, Civil and Family alike (the Documents tab is the same for every court); the person suing and the person sued.

## Every place

Worked out (the one owner):
- `src/lib/case-workspace/documentSuggestions.ts:76` SELF_NAMES (type from the document's own words), `:94` typeOf, `:107` dateOf, `:127` peopleIn, `:153` suggestFromText, `:175` SUGGESTION_WORDS (the panel's words).
- `src/lib/case-system/caseFile/claimNumber.ts:59` claimNumberIn: a court paper with a claim number (read, not changed: it tells a court paper by its claim number without any side's word).

Fed and served:
- `app/api/workspace/organisation/route.ts:144` suggestionFor, `:163` caseNamesFor (the names matched: the other party's only, now the person's own too, from `src/lib/case-system/caseFile/storyLines.ts:148` ownPartyLines), `:314` its call.

Shown and confirmed:
- `app/cases/_components/CaseWorkspace.tsx:735` SuggestionBox (each suggestion; several amounts, now each a choice), `:213` hasSuggestion (whether Confirm shows), `:1127` Confirm (saves through the one documents PATCH), `:861` the Edit form's amount.

Stored: `workspace_documents` user_type, user_date, user_date_end, parties, amount, notes, written only by the documents PATCH on the person's Confirm or Edit (unchanged).

Checks: `scripts/verification/verifyDocumentSuggestions.ts` (test:document-suggestions), extended.

## Owner

`documentSuggestions.ts` suggestFromText, the one reader of what a document suggests; the panel only shows it and saves on Confirm.

## How searched

- grep `suggestFromText`, `SuggestionBox`, `amountsSeen`, `SUGGESTION_WORDS`, `caseNamesFor` in app/ and src/.
- grep the words on screen: "From the document, not yet confirmed", "choose one with Edit".
- grep the person's own name readers: `ownPartyLines`, `party.you`.
- Read the owner's test documents A2, A4, A5, C1, C3, C6 and C7 (pdftotext) to see what each one's text gives.
