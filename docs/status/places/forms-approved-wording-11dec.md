# Places list: approved form explanations of 11 Dec 2026, and the "details" field (Lane B)

## The fact

What each official form is for and when it is used: its plain-language explanation. Until now one sentence per form
(the "summary", at most 50 words). Owner, 11 Dec 2026: keep the summary and add a second field to each form's entry in
the same store, "details", the full "why and when" text (at most 150 words), checked like the summary. For the seven
approved texts (Small Claims 13A, 15A, 11B, 18A, 14A, 14B, 14C): details = the approved text word for word, summary =
its first sentence.

## Every place

**Stored (1).** `src/lib/content-library/forms/formSummaries.json`: each form's entry becomes `{ "summary", "details"? }`
(was a bare string). No second store.

**Worked out (3).**

- `src/lib/content-library/forms/formSummaries.ts:11` `FORM_SUMMARIES` (the summary strings, the same type as before, so
  its readers do not change) and the new `FORM_DETAILS`; `:28` `formSummaryFor`.
- `src/lib/content-library/forms/formGuide.ts:115` the guide entry: `summary` as before, and `details`.
- `src/lib/content-library/contentInventory.ts:287`: each summary is an approved inventory item; each details text
  becomes one too (`form-guide-details:<court>:<number>`), so the output guard does not blank it.

**Shown (3 places read the summary; none shows details yet).**

- `app/forms/guide/page.tsx:47` and `app/forms/guide/FormGuideList.tsx:58`: the forms guide shows each summary.
- `app/forms/FormsWorkspace.tsx:1349` (`formSummaryFor`): the case's Forms tab links each form to its guide entry.
- **Not shown anywhere yet: details.** Putting it on the guide page is a change to `app/forms/guide/`, outside Lane B's
  area; listed for Lane A in the report.

**Read raw by a suite (1).** `scripts/verification/verifyRespondingDraft.ts:40` parses the JSON itself: changed to read
`.summary`.

**Given to the AI.** None. `src/lib/case-system/drafts/respondingDocumentDraft.ts:10` names the file in a comment only.

**Count:** 1 store, 3 worked out, 3 shown (summary), 1 suite reading the file raw, 0 given to the AI.

## How searched

- `git grep -n "formSummaries\|FORM_SUMMARIES\|formSummaryFor" -- app src scripts components`: every reader above, plus
  `verifyFormCount.ts` and `formCount.ts` (comments only), `verifyFormExplanations.ts` and
  `verifyWordingLeftovers20261122.ts` (read `FORM_SUMMARIES`, unchanged type).
- `git grep -n "FORM_GUIDE\|formGuideEntry" -- app src components`: the guide page.
- The words on screen: the guide's summary paragraph (`FormGuideList.tsx:58`).

## Owner

`src/lib/content-library/forms/formSummaries.json`, read only through `formSummaries.ts`.
