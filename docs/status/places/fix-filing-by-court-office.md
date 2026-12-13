# Places: fix/filing-by-court-office

Round of 10 Dec 2026, Part 3.4: "City: the Overview and Forms tab showed 'In the Toronto region, file online through the Ontario Courts Public Portal.' for Hamilton and London. nextStepPractical holds toronto/elsewhere: one owner picks by the case's court office."

**The fact:** which online filing portal line a Small Claims step shows: the Toronto region's (Ontario Courts Public Portal) or the one for elsewhere (Small Claims Court Submissions Online). It depends on where the claim is filed, the court office (caseFile/courtCity.ts `courtCityOf`), never on where the person lives (finding 5, 1 Dec 2026). The lines and their quotes are unchanged (src/lib/content-library/nextStepPractical.ts:395-427 `FILING`); no wording changes.

## Every place

Worked out (before: 2 places, both from the person's city; after: 1 owner):
- src/lib/content-library/nextStepPractical.ts:3046 `practicalFor`: `inTorontoRegion(city)`, the person's city. Its court offices already use the court office for Small Claims (:3121), so the card could list Hamilton's offices under the Toronto portal line, or show both portal lines when the person's city was not held.
- src/lib/content-library/nextStepPractical.ts:1490 `claimAfterNotice`: the same, for the filing lines after a notice step. (Its `city` also picks which notice law applies, the place of the municipality: that use is right and stays.)
- After: NEW `portalInToronto(court, city, courtCity)` in nextStepPractical.ts, the one decider: Small Claims by the court office's city only (not known: both lines, each naming its region, as before); Civil and Family by the city as before (no court office owner for them yet; their rebuild follows Small Claims).

Shown (3 places draw the practical lines):
- app/builder/_components/StageAnswerPanel.tsx:614, :879 (the step card on page 2 and the case Overview): passes `courtCity` (:2025 `courtCityOf(file)`, or the right court's city on the wrong-place step).
- app/builder/_flow/ResultsBlocks.tsx:101 (the own claim's card): passes `courtCityOf(record)`.
- app/cases/[id]/forms/page.tsx:51, :69 (the Forms tab's "Forms for your next step"): passed NO court city. After: `stepOfficeOf(caseFile, stepId)` (caseFile/courtCity.ts, the owner the case page's card is meant to use; places row 19 of fix-court-office-one-owner.md) to both `practicalFor` and `NextStepPractical`, with `courtCityBelongs` on the wrong-place step. Its entry leaves test:court-office-one-owner's shrink-only list.
- app/_components/NextStepPractical.tsx:93: draws what `practicalFor` gives; unchanged.

Not shown to a person: src/lib/case-system/caseFile/stepPractical.ts:15, results/lawAdvice.ts:78, results/ownClaimStep.ts:73-96, results/scResults.ts:198 and content-library/nextStepCardInventory.ts:241 call `practicalFor` with no city for its forms only. Given to the AI: none (no prompt reads the filing lines).

Courts: Small Claims changes. Civil and Family unchanged (still by the city).

## Owner

- The court office: caseFile/courtCity.ts `courtCityOf`.
- Toronto region or not: nextStepPractical.ts `portalInToronto` (over `inTorontoRegion`).

## How searched

- `grep -rn "Toronto region" src app`
- `grep -rn "inTorontoRegion\|\.toronto\b\|\.elsewhere\b" src app`
- `grep -rn "practicalFor(\|<NextStepPractical\b" app src`
- `grep -rn "portalLines\|filingLinesFor(" src app`
- `grep -rn "courtCity=" app`
- Read: nextStepPractical.ts:380-475, :930-950, :1470-1500, :2600-2660, :3030-3170; forms/page.tsx:30-90; StageAnswerPanel.tsx:570-615.
