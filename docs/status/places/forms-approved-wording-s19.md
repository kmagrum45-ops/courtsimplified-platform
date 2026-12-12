# Places list: approved form explanations of 12 Dec 2026, Family 14, 14A and 35.1 (Lane B)

## The fact

What Family Forms 14 (Notice of Motion), 14A (Affidavit (General)) and 35.1 (Affidavit (decision-making
responsibility, parenting time, contact)) are for and when they are used: each form's summary and details. The site
owner approved the drafts in `docs/forms/wording-needed.md` s. 19 "word for word" on 12 Dec 2026 (reviewing Lane B
report 10; every quote checked against `family-law-rules.txt`). Each entry's `summary` becomes that draft and a
`details` is added, word for word. Family 14C does not change (its revised details wait for approval). No other form
changes.

## Every place

**Stored (1).** `src/lib/content-library/forms/formSummaries.json` `family` (src/lib/content-library/forms/formSummaries.json:162),
each `{ summary, details }`: 14 (src/lib/content-library/forms/formSummaries.json:181), 14A
(src/lib/content-library/forms/formSummaries.json:305), 35.1 (src/lib/content-library/forms/formSummaries.json:561). No
second store.

**Worked out (3, unchanged).**

- src/lib/content-library/forms/formSummaries.ts:31 `FORM_SUMMARIES`, src/lib/content-library/forms/formSummaries.ts:33
  `FORM_DETAILS`, src/lib/content-library/forms/formSummaries.ts:50 `formSummaryFor`.
- src/lib/content-library/forms/formGuide.ts:108 (summaries) and src/lib/content-library/forms/formGuide.ts:142
  (details): the guide entry's `summary` and `details`.
- src/lib/content-library/contentInventory.ts:287 (summaries) and src/lib/content-library/contentInventory.ts:304
  (details): each is an inventory item, so the output guard does not blank it.

**Shown (3 places read the summary; none shows details yet).**

- app/forms/guide/page.tsx:10 passes the entries to app/forms/guide/FormGuideList.tsx:58, which shows each summary.
- app/forms/FormsWorkspace.tsx:1349 (`formSummaryFor`): the case's Forms tab links each form to its guide entry.
- Details: shown nowhere yet (a Lane A change to `app/forms/guide/`, already listed for Lane A).

**Checked (1).** scripts/verification/verifyFormExplanations.ts:94 (`textProblem`): each summary at most 50 words and
each details at most 150, every number in the form's rule quotes, no "you" or advice word, inventoried.

**Given to the AI.** None.

**Count:** 1 store (3 entries), 3 worked out (unchanged), 3 shown (summary), 1 suite, 0 given to the AI.

## How searched

- `git grep -n "formSummaries\|FORM_SUMMARIES\|FORM_DETAILS\|formSummaryFor" -- app src scripts components`: the readers
  above, as in `docs/status/places/forms-approved-wording-s16-s17.md`.
- The words on screen: the old texts of the three forms (`git grep -n "The notice used to bring a motion"`, `"The general
  affidavit form. The rules say"`, `"An affidavit a party claiming decision-making responsibility"`): only
  `src/lib/content-library/forms/formSummaries.json`.

## Owner

`src/lib/content-library/forms/formSummaries.json`, read only through `formSummaries.ts`.
