# Places: page 2 is the facts to confirm and one button; the rest lives on the Overview (fix list of 22 Dec 2026, items 2 and 3)

## The fact

What "Your case, together" (page 2 of the Small Claims flow) shows. Site owner, item 3: "Page 2 too long: move the
next-step card to the Overview now (#924/#925 are merged). Page 2 = facts to confirm + one button." Item 2: "page 1 shows
'from your story' lines, page 2 confirms, then ONLY the Overview holds them."

Owner's answers of 22 Dec 2026 (all four recommended options):
1. Page 2's checklist ("What you will need to show", with "I have this" / "I don't have this" / "I'm not sure"), "The law
   for your case" and "Evidence people often gather" go to the Overview under the next-step card; the checklist answers
   save through the case page's save route (`/api/cases/facts`). Filled forms: the Forms tab only.
2. After "Yes, this is right" the facts list folds away once nothing waits; page 2 says it is confirmed, with one filled
   button, "Go to your next step", to the Overview. The list comes back only when something new waits.
3. (Forms tab lines: its own branch.)
4. The printed Case file page keeps the facts list (the print of the Overview, nothing asked, no Change).

The exact day of a date held to the month stays on page 2, inside the fact's line (owner, 21 Dec 2026, decision 1); it was
asked in the next-step card's "Work out your dates" (`asksExactDay`).

## Every place

### Page 2 today (shown), `app/builder/page.tsx` the `scV2Results` section (1 place, 6 blocks)

- `app/builder/page.tsx:2005-2050`: `TogetherHeading`, `WhatWeHave`, the "next" heading (`TOGETHER_HEADINGS.next`),
  `UpcomingDeadlines`, `StageAnswerPanel` (with `asksExactDay`, `onStepShown`, `onSaved` -> `positionThisVisit`),
  `TogetherForms`, `ResultsBlocks`.
- `app/builder/_flow/CaseTogether.tsx:156 WhatWeHave` (facts and the one "Yes, this is right", `story-confirm-yes`),
  `:361 TogetherForms` (filled 7A/9A/10A and "Evidence people often gather", `evidence-guidance`).
- `app/builder/_flow/ResultsBlocks.tsx:38 ResultsBlocks`: kind line, deadlines rows, the checklist (`results-checklist`,
  writes `flow.elementStates` through `writeAnswer`), "The law for your case" (`results-advice`, `checkedAdvice`), the
  law notes, the actions (`results-actions`: Open your case, Documents, Forms, Change answers), sources.

### The exact-day ask (shown and stored)

- `app/builder/_components/StageAnswerPanel.tsx:2084-2101`: asked only with `asksExactDay`; words `askCopy.ts:69
  HELD_ROUGH_DATE`, `:73 ADD_EXACT_DATE`, `:75 DONT_KNOW_EXACT_DAY`; the decline stored once, `offerChoice.ts:70
  exactDayKey(questionId)` through `useOfferChoices`.
- `app/builder/page.tsx:2032` (Small Claims page 2) and `:2297` (Civil and Family builder) pass `asksExactDay`.
- The fact's line on page 2: `CaseTogether.tsx reviewLineView` (slot lines, `ChangeAnswer`), value from
  `caseFile.ts:1569 slotText` ("March 2026 (day not given yet)" when `state === "unsure"` with words).

### The Overview (the one home after this change), `app/cases/[id]/page.tsx`

- `:233 CaseFactsPanel` (the facts, `CASE_DETAILS_ANCHOR`), `:285-347` "Your next step": `UpcomingDeadlines`,
  `StageAnswerPanel`, `OwnClaimCard`; `:364 CaseStrategySection` (the other side's points, strategy switch).
- Save route: `app/api/cases/facts/route.ts` (facts, offers, parties, document links; no element states before this
  change), writer `caseFile/factSave.ts saveFactWrites`, element map `intake/depth/elementStateMap.ts`.
- Element lines also read on a case page: `app/cases/_components/CaseWorkspace.tsx:1541 DocumentLinks` (scResults).

### Printed page (kept, owner answer 4)

- `app/cases/[id]/case-file/page.tsx:167` "What we have so far" (`CaseFactsPanel printed`).

### Tests that read the moved blocks on page 2 (changed to read them on the Overview)

- `tests/browser/acceptance/small-claims-journeys.spec.ts`: the story fit (page 2 `together-have` reading/settled; the case
  page `evidence-guidance` fitted/full), (3.5) made and full list, (B3), (F2), (h), (A4), "I have this" pressed and kept after
  the case page's reload, "Count my deadline", the Forms tab (F) rows and the (fee) row compared with the case page.
- `tests/browser/acceptance/journeyRows.ts` (the rows' screens), `agreement.ts feeLinesProblems` (its base page named).
- `tests/browser/two-pages-one-tab.spec.ts` (Yes, then "Go to your next step"; the edit kept, read on the case page),
  `walkthrough.spec.ts visitCaseHome`, `acceptance/evidence-live.spec.ts` (A4 on the case page),
  `deadlines-one-place.spec.ts` (only an asking held date has "Add the date").
- Suites that read the moved code: `verifyUiFaults` (j), `verifyCaseReader`, `verifyCatalogueConditions` 8j,
  `verifyFormOneOwner`, `verifyReadingStated` 26, `verifyDocumentLinks`.

## How searched

- `git grep` for `scV2Results`, `<ResultsBlocks`, `<TogetherForms`, `<StageAnswerPanel`, `<UpcomingDeadlines`,
  `asksExactDay`, `exactDayKey`, `HELD_ROUGH_DATE`, `ADD_EXACT_DATE`, `DONT_KNOW_EXACT_DAY`, `elementStates`,
  `scResults(`, `checkedAdvice`, `evidenceForRecord`, `EVIDENCE_HEADING`, `CASE_DETAILS_ANCHOR`, `<CaseFilePanel`.
- The words on screen: "What we have so far", "What you will need to show", "Evidence people often gather", "Work out
  your dates", "day not given yet", "Can you give the exact date?".
- `git grep` in tests/ and scripts/ for `together-forms`, `results-`, `open-case-home`, `evidence-guidance`,
  `stage-answer-date-held`, `pageTwoF`, `pressedKey`, and every suite reading `ResultsBlocks.tsx`, `CaseTogether.tsx` or
  `builder/page.tsx` (`findsuites.cjs`).
- The last paid T5 run (50957001914, e1120ebb2, before #935): which screens show each block.

## Owner

- Page 2's content: `app/builder/page.tsx` `scV2Results` section (layout) and `CaseTogether.tsx WhatWeHave`.
- The moved blocks: one component each, drawn on the Overview only.
- The exact-day ask: the fact's line (`WhatWeHave`), its words `askCopy.ts`, its decline `offerChoice.ts exactDayKey`.

## Not changed here, and why

- Civil and Family builder results (`app/builder/page.tsx:2279-2320`): those courts have no "Your case, together" page
  yet (their two pages are the Civil/Family plan); their step card stays until then.
