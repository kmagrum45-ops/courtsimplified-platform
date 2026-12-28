# Places list: the owner's night bundle of 27 Dec 2026 (items 1 to 4)

Site owner, 27 Dec 2026, night: "as ONE bundle (not one PR at a time)": (1) Form 7A reasons follow the 20 Dec frames, an "I
claim $X, worked out as follows:" paragraph with the code's calculation lines, "the defendants" when there is more than one;
(2) the limitation sentence once on the case page, on the next-step card, not also in "Work out your dates"; (3) the case
title names every defendant, everywhere it appears; (4) the live check opens and screenshots the Form 9A (S3) and Form 7A
(L-1) PDFs, "Check my case file" and case strategy.

## The fact

1. Form 7A's last reasons paragraph: the claim, always first, with the code's calculation lines when the person's sentence
   gives the amount's parts; several defendants read "the defendants" in a drafted paragraph.
2. A deadline counted from the day it happened (the two-year limit): its "Counted from" line, once on the case page.
3. The case's title: who the case is with, every other party.
4. Live proof of retest B items 2, 5 and 6, and of items 1 to 3, on the PDFs and panels themselves.

## Every place

| # | Fact | Place (file:line) | Stored, worked out or shown | Change |
|---|---|---|---|---|
| 1 | 1 | src/lib/case-system/forms/claimReasons.ts claimParagraphsOf (one owner of Form 7A's reasons) | worked out | the head is always the claim; `codeCalculationOf` gives calculation lines with no draft; `forSeveral` for a draft with several defendants |
| 1b | 1 | src/lib/case-system/forms/claimReasons.ts amountParagraph (decision 1, later the same night) | worked out | change e retired; the person's asking and interest sentences left out when they only repeat the amount, interest or costs and the interest box carries the interest |
| 1c | 1 | src/lib/case-system/forms/mapHelpers.ts interestBoxes (Form 7A's interest boxes, from answers.interestFrom / interestUnder / interestRate) | shown | none: read only; L-1's boxes stay blank (its story names no Act, rate or day), so its interest sentence stays |
| 2 | 1 | src/lib/case-system/forms/claimReasons.ts defenceParagraphsOf | worked out | a drafted 9A's "the plaintiff" reads "the plaintiffs" with several (the same `forSeveral`) |
| 3 | 1 | Form 7A reasons boxes, attached pages, Drafts page, Forms tab, the PDF (all print claimReasonsOf: forms/maps/form7A.ts, attachedPages.ts, drafts/recordDrafts.ts) | shown | none: they read the one owner |
| 4 | 1 | src/lib/case-system/caseFile/amounts.ts amountBreakdownOf | worked out | none: read, as the calculation's parts |
| 5 | 2 | src/lib/case-system/caseFile/stepDeadlines.ts stepCountWorking | worked out | leaves out a deadline counted from the day it happened (the card shows it) |
| 6 | 2 | app/builder/_components/StageAnswerPanel.tsx:637 (the card's Counted from line) | shown | none: the one place it shows |
| 7 | 2 | app/builder/_components/StageAnswerPanel.tsx:2424 (the working under "Count my deadline") | shown | none in the file: reads stepCountWorking |
| 8 | 2 | app/cases/_components/CaseWorkspace.tsx:1311 (the Timeline tab's deadline list), app/cases/[id]/case-file/page.tsx:206, app/dashboard/page.tsx:136, app/_components/IfRightDeadline.tsx | shown | none: other pages, one line each |
| 9 | 3 | src/lib/case-system/caseTitle.ts titleNamesOf, caseTitleFromIntake, partiesTitle (one owner) | worked out | none |
| 10 | 3 | app/cases/_components/CaseHomeContext.tsx caseTitle (case page heading, case file page heading, dashboard) | worked out | read the first other party (otherPartyOfMaster); now titleNamesOf(otherPartyHeldOfMaster) |
| 11 | 3 | src/lib/case-system/caseFile/factRecord.ts (master.caseTitle, saved with the other party, the dashboard's slim read) | stored | took names[0]; now titleNamesOf |
| 12 | 3 | app/builder/page.tsx:1057, src/lib/case-system/caseFile/factSave.ts:94, src/lib/case-system/intakeCheckpoint.ts:180 | worked out / stored | none: already every name (partiesTitle, titleNamesOf) |
| 13 | 3 | app/cases/[id]/layout.tsx:334, app/cases/[id]/case-file/page.tsx:165, app/dashboard/page.tsx:126 | shown | none: each calls caseTitle |
| 14 | 4 | tests/browser/acceptance/small-claims-journeys.spec.ts, tests/browser/acceptance/journeyRows.ts, tests/browser/harness/pdfPages.ts | live check | the PDFs downloaded, drawn and read; "Check my case file" and "Build my case strategy" pressed for S3 and L-1; the Counted from line counted once |

Count: 16 places; 6 changed (1, 1b, 2, 5, 10, 11), plus the live check (14).

## How searched

- Item 1: `grep -rn "worked out as follows\|I also claim interest" src`, then every importer of claimReasons.ts
  (`claimReasonsOf`, `claimParagraphsOf`, `chosenDraftOf`), and `grep -rn "the defendant" src/lib/case-system/forms`.
- Item 2: `grep -rn "Counted from" src app` (the words), then every user of `COUNTED_FROM`, `CountedFromLine`,
  `stepCountedFrom`, `stepCountWorking`.
- Item 3: `grep -rn "Your case with" src app` (the words), every importer of caseTitle.ts, every caller of `caseTitle(` and
  every reader of `master.caseTitle`; `otherPartyOfMaster` names the first party only and is left for single boxes.
- Item 4: `grep -rn "filled-form-download\|case-review\|strategy-panel\|checked-answer-references" app` for the controls.

## Owner

1. src/lib/case-system/forms/claimReasons.ts (Form 7A's and 9A's reasons).
2. src/lib/case-system/caseFile/stepDeadlines.ts (stepCountedFrom for the card, stepCountWorking for the button's working).
3. src/lib/case-system/caseTitle.ts titleNamesOf.
