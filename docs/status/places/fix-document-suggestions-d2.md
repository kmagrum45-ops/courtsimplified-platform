# Places: what a read document suggests about itself (D2)

## The fact

What the Documents panel suggests from a read document's own text: the parties it names, its type, the time it gives
beside its day, and whether it says it comes with proof of service. Site owner, round of 18 Dec 2026, D2: "Suggestions:
both parties' names whenever the text names them (C3, C4, C6 missed them); a type from the text (C3 → Email, C5 →
Photo); the time in a notice (C7 1:30 p.m.); "proof of service" when the text says so (C6)."

Courts: every court (the Documents panel is the same for Small Claims, Civil and Family, both sides).

Causes, proven by running the site's own reader (extractText.ts extractDocumentText, then suggestFromText) over the owner's
files C1 to C7 (Downloads, 19 Dec 2026):
- The PDF reader joins a page's text with spaces (extractText.ts:177-179), so a pattern that needs a line start never
  matches a PDF: C3's "Emails between Grace Whitfield and Dana Ruiz" gave no type, and no PDF gets a description.
- C3 and C6 write "Grace Whitfield" and "Dana Ruiz"; the case can hold "TEST Grace Whitfield" and "TEST Dana Ruiz"
  (C1's own words), and a name matched only whole.
- C4 names "TEST Stoneline Concrete Ltd." and "TEST Ruiz Landscaping": the route passed only the person's name and the
  other side's, never the business name (you:alsoKnownAs) or the party of the person's own claim (Stoneline).
- No type was read for photos (C5 "Photos taken by Dana Ruiz on October 2, 2026"), and no time or proof of service at all.

## Every place

Stored: workspace_documents `user_type`, `parties`, `notes` (Confirm writes them through the one documents PATCH). No new
column: the time and proof of service go into the description (`notes`) on Confirm, through one function.

Worked out (1 owner):
- `src/lib/case-workspace/documentSuggestions.ts` `suggestFromText` (type, people, time, proof of service) and the new
  `suggestedNotes` (the description Confirm saves). The one time reader is `src/lib/case-system/dates.ts timeBesideDay`
  (reused, as conferenceNotice.ts does).

The names the reader is given (1 place):
- `app/api/workspace/organisation/route.ts` `caseNamesFor`: the person's name and business name (storyLines.ts
  ownPartyLines `you:name`, `you:alsoKnownAs`), the other side's (otherParty.ts otherPartyOf), and the party of the
  person's own claim (ownClaimParty.ts heldOwnClaimPartyName).
- `app/api/workspace/organisation/route.ts` `suggestionFor`: passes the time and proof of service, only while the document
  has no description.

Shown (1 component):
- `app/cases/_components/CaseWorkspace.tsx` `SuggestionBox` (the "From the document, not yet confirmed" box): new lines
  `suggested-time` and `suggested-proof-of-service`; `hasSuggestion`; the Edit form's description prefill and Confirm's
  `notes` both read `suggestedNotes`.

Not this fact: conferenceNotice.ts (page 1's settlement conference offer, its own reader of the conference day and time,
unchanged); the PDF reader's joining of lines (extractText.ts:179), listed as a finding: changing the stored text reaches
every reader of a document's text (quotes check, dates, AI reading) and is its own change.

## Owner

`documentSuggestions.ts` owns what a document suggests and the description Confirm saves; the route owns which names the
case holds for it; the panel only shows and confirms.

## How searched

- `git grep "suggestFromText\|DocumentSuggestion\b\|SUGGESTION_WORDS"` over app, src, scripts: 1 caller (the
  organisation route), 1 panel (CaseWorkspace.tsx), 1 suite (verifyDocumentSuggestions.ts); triageStoryQuote.ts has its
  own unrelated `SUGGESTION_WORDS`.
- `git grep "suggested-description\|suggested-date\|suggestion\.description\|suggested?\.description\|document-suggestion"`
  over app, src, tests, scripts: route.ts:160, CaseWorkspace.tsx:216/751/755/778/897/1191. No live spec reads the box.
- The words on screen ("From the document, not yet confirmed", "People named"): only SUGGESTION_WORDS.
- `git grep "timeBesideDay"`: the one time reader, used by conferenceNotice.ts and caseFile.ts.
