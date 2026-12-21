# Places: long law text, one plain sentence first, then "Read more" (BIG TEST 1, item 9, Part 5)

## The fact

Site owner, 19 Dec 2026, BIG TEST 1 item 9: "Long law text: one plain sentence first, then "Read more" folds with the rule's
own words and source. Applies to the checklist items, "The law for this kind of claim", next-step cards, deadlines." Site
owner, 21 Dec 2026, no-credit order 1d: Part 5 for every court.

In one line: a law line shows its first sentence; its other sentences and its titled source fold under "Read more". Nothing is
reworded or removed (the line's own reviewed words, split at a sentence end by the one splitter, sentences.ts).

## Every place

Worked out:
1. `src/lib/case-system/format/previewText.ts:16` splitLead: the one lead-and-rest split (sentence-bounded, sentences.ts);
   today used with a 260-character lead.
2. `src/lib/content-library/sourceLinkLabel.ts:59` sourceLinkLabel: a source link's words.

Shown, long law text in full today:
- `app/builder/_flow/ResultsBlocks.tsx:104` page 2's checklist items (`checklistItem`: elements and, for the person being
  sued, the points they may raise), the whole text; no source beside it.
- `app/builder/_flow/ResultsBlocks.tsx:208` page 2's "The law for this kind of claim" (notes), the whole text.
- `app/builder/_flow/ResultsBlocks.tsx:144` page 2's deadlines, the line's name (or text).
- `app/builder/_flow/ResultsBlocks.tsx:135` page 2's leading item (a child did it), the whole text.
- `app/builder/_components/IntelligenceOverviewPanel.tsx:112` LongText (a private "Read more" with a 260-character lead),
  `:133` the analysis card's checklist lists, `:567` the court route's reason.
- `app/builder/_components/StageAnswerPanel.tsx` the next-step card (the stage map's step text and its rules), and
  `app/_components/UpcomingDeadlines.tsx` the Overview's deadlines: NOT changed here (see Not covered yet).

From the branches this one is stacked on (#932, #930, #926; their own places lists), changed there and not again here:
`app/_components/CaseCheckList.tsx`, `app/_components/CaseStrategySection.tsx`, `app/_components/FillFromCase.tsx`, `app/_components/FormBlanks.tsx`, `app/_components/PreparationBar.tsx`, `app/_components/StrategyPanel.tsx`, `app/_components/useCaseCheck.ts`, `app/api/case/review/route.ts`, `app/builder/_components/CaseReviewPanel.tsx`, `app/builder/page.tsx`, `app/cases/[id]/layout.tsx`, `app/cases/[id]/page.tsx`, `app/cases/_components/CaseHomeContext.tsx`, `app/forms/FormsWorkspace.tsx`, `src/lib/case-system/caseFile/stepDeadlines.ts`, `src/lib/case-system/caseReview/caseCheck.ts`, `src/lib/case-system/caseReview/caseCheckOfCase.ts`, `src/lib/case-system/caseReview/caseReview.ts`, `src/lib/case-system/caseReview/runCaseReview.ts`, `src/lib/case-system/evidence/evidenceRecord.ts`, `src/lib/case-system/policy/switches.ts`.

## The change

- `app/_components/ReadMore.tsx` (new): the one fold: the first sentence (splitLead with no extra lead), then "Read more" with
  the rest and the titled source (SourceLink, sourceLinkLabel). Words by id (copy/caseWords.ts READ_MORE).
- `app/builder/_flow/ResultsBlocks.tsx`: checklist items, points to raise, the leading item, the law's notes and deadlines read through it (a
  deadline leads with its name, its text and source under "Read more").
- `app/builder/_components/IntelligenceOverviewPanel.tsx`: LongText deleted; its two places use ReadMore.
- `src/lib/case-system/copy/caseWords.ts`: READ_MORE.
- `scripts/verification/runMutationTests.ts`: the reachability mutation cuts the fold's import of splitLead (its one importer now).
- test:terms-explained: page 2's lines and the fold draw through TermsExplained.
- test:ui-faults: the fold's rule (first sentence, rest, source) and that page 2 and the overview draw it, never their own.

## Not covered yet

- The next-step card (StageAnswerPanel.tsx) and the Overview's deadlines (UpcomingDeadlines.tsx): a later PR of Part 5.
- Live rows: page 2's checklist, law and deadlines folded on T1-T5, owed when credit is back.

## Owner

`app/_components/ReadMore.tsx` (the fold); `src/lib/case-system/format/previewText.ts` splitLead (the split).

## How searched

grep -rn "Read more|READ_MORE" app src/lib/case-system/copy (the existing folds: IntelligenceOverviewPanel LongText, the AI
and legal notices' links, ResearchPanel's provision text); grep -rn "splitLead|LongText" app src; grep -n "TermsExplained
text=" app/builder/_flow/ResultsBlocks.tsx (each law line page 2 draws); grep -rnE "export function sentences" src/lib.
