# Places list: approved form explanations of 11 Dec 2026, second round (Lane B)

## The fact

What Small Claims Forms 1B, 1C, 11.2A and 11.3A are for and when they are used: each form's summary and details. The
site owner approved the drafts in `docs/forms/wording-needed.md` s. 15 "as drafted" on 11 Dec 2026 (11.2A: the full
version). Each entry's `summary` and `details` become those drafts, word for word. No other form changes.

## Every place

**Stored (1).** `src/lib/content-library/forms/formSummaries.json` `small-claims`: `1B` (src/lib/content-library/forms/formSummaries.json:9),
`1C` (src/lib/content-library/forms/formSummaries.json:13), `11.2A` (src/lib/content-library/forms/formSummaries.json:51), `11.3A`
(src/lib/content-library/forms/formSummaries.json:55): each `{ summary, details }`. No second store.

**Worked out (3, unchanged).**

- src/lib/content-library/forms/formSummaries.ts:31 `FORM_SUMMARIES`, src/lib/content-library/forms/formSummaries.ts:33
  `FORM_DETAILS`, src/lib/content-library/forms/formSummaries.ts:50 `formSummaryFor`.
- src/lib/content-library/forms/formGuide.ts:127 and src/lib/content-library/forms/formGuide.ts:128: the guide entry's
  `summary` and `details`.
- src/lib/content-library/contentInventory.ts:287 (summaries) and src/lib/content-library/contentInventory.ts:304
  (details): each is an inventory item, so the output guard does not blank it.

**Shown (3 places read the summary; none shows details yet).**

- app/forms/guide/page.tsx:48 passes the entry to app/forms/guide/FormGuideList.tsx:58, which shows each summary.
- app/forms/FormsWorkspace.tsx:1349 (`formSummaryFor`): the case's Forms tab links each form to its guide entry.
- Details: shown nowhere yet (a Lane A change to `app/forms/guide/`, already listed for Lane A).

**Checked (1).** scripts/verification/verifyFormExplanations.ts:76 (`textProblem`): each summary at most 50 words and each details at most
150, every number in the form's rule quotes (11.2A's "30" and "11.1" are in the whole r. 11.2.01 (1)), no "you" or
advice word, inventoried.

**Given to the AI.** None.

**Count:** 1 store, 3 worked out (unchanged), 3 shown (summary), 1 suite, 0 given to the AI.

## How searched

- `git grep -n "formSummaries\|FORM_SUMMARIES\|FORM_DETAILS\|formSummaryFor" -- app src scripts components`: the readers
  above, as in `docs/status/places/forms-approved-wording-11dec.md`.
- The words on screen: the old 1B, 1C, 11.2A and 11.3A texts (`git grep -n "Used by a party to ask to change how the
  party"`, `"Asks the clerk for an order on consent"`, `"discontinue (drop)"`): only `formSummaries.json`.

## Owner

`src/lib/content-library/forms/formSummaries.json`, read only through `formSummaries.ts`.
