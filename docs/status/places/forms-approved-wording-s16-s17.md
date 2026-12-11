# Places list: approved form explanations of 11 Dec 2026, third round (Lane B)

## The fact

What Small Claims Forms 20C, 20D, 20E, 20P, 20H, 20I, 20L, 20M and 20R are for and when they are used: each form's
summary and details. The site owner approved the drafts in `docs/forms/wording-needed.md` s. 16 and s. 17 "word for
word" on 11 Dec 2026 (reviewing Lane B report 6; 20L with "(Form 13B)"). Each entry's `summary` and `details` become
those drafts, word for word. No other form changes.

## Every place

**Stored (1).** `src/lib/content-library/forms/formSummaries.json` `small-claims`, each `{ summary, details }`: 20C (src/lib/content-library/forms/formSummaries.json:101), 20D (src/lib/content-library/forms/formSummaries.json:105), 20E (src/lib/content-library/forms/formSummaries.json:109),
20H (src/lib/content-library/forms/formSummaries.json:122), 20I (src/lib/content-library/forms/formSummaries.json:126), 20L (src/lib/content-library/forms/formSummaries.json:136), 20M (src/lib/content-library/forms/formSummaries.json:140), 20P (src/lib/content-library/forms/formSummaries.json:150), 20R (src/lib/content-library/forms/formSummaries.json:157). No second store.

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

**Checked (1).** scripts/verification/verifyFormExplanations.ts:76 (`textProblem`): each summary at most 50 words and
each details at most 150, every number in the form's rule quotes (20L's "13" and "15" are in r. 20.02 (4), linked to
20L by its title since #740), no "you" or advice word, inventoried.

**Given to the AI.** None.

**Count:** 1 store (9 entries), 3 worked out (unchanged), 3 shown (summary), 1 suite, 0 given to the AI.

## How searched

- `git grep -n "formSummaries\|FORM_SUMMARIES\|FORM_DETAILS\|formSummaryFor" -- app src scripts components`: the readers
  above, as in `docs/status/places/forms-approved-wording-s15.md`.
- The words on screen: the old texts of the nine forms (`git grep -n "Issued by the clerk to a bailiff at the creditor's
  request"`, `"Served by a creditor on the garnishee and the clerk once"`, `"A sworn statement filed when payments were
  not made"`): only `src/lib/content-library/forms/formSummaries.json`.

## Owner

`src/lib/content-library/forms/formSummaries.json`, read only through `formSummaries.ts`.
