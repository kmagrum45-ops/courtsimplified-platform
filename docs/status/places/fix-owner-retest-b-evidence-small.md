# Places list: one "Still to do" line per piece of evidence for the person sued; four small items (owner's retest of test B, 27 Dec 2026, items 8 and 10)

## The fact

- Item 8: "one 'Still to do' line per piece of evidence (the arborist report and wind warning were asked twice)".
- Item 10: "no doubled quotation marks around official quotes; button 'Upload the Plaintiff's Claim you were served with';
  filing fees not under 'Your evidence' in the Case file; after confirming, show 'Confirmed' and the next button, not the
  footer".

Courts and sides: item 8, the person being sued in Small Claims (every defendant view with evidence examples; the tree view
of #959 today); item 10 (a) Small Claims defence once its time ran out, (b) Small Claims person sued, (c) every case's Case
file, (d) page 2 (Small Claims).

**Causes (read in the code, item 8 run on the live-B reading, free):**
- Item 8: `scResults` worked out which item each piece of evidence proves for both sides, then returned no links for the
  person being sued (`evidenceLinks: responding ? []`), so the case check counted every piece as proving nothing and listed
  both each checklist item's own example ("Upload your arborist's inspection report …") and each piece ("Upload your
  arborist's written assessment …").
- Item 10 (a): StageAnswerPanel.tsx writes “ ” around a `TermsExplained ... quoted`, which writes its own.
- Item 10 (b): the preparation bar's upload line is "Upload your " + the item's first example ("Upload your Plaintiff's
  Claim (Form 7A) and every attached page").
- Item 10 (c): the Case file prints the fees right after the fact lines, with no heading of their own, so they sit under
  the last group printed, "Your evidence".
- Item 10 (d): "Confirmed" and the next button show only once the list folds; before it folds, "Confirmed" alone; and the
  smooth, centred scroll runs while the long list collapses, leaving the page at its bottom (the footer).

**The fix:**
- Item 8: `scResults` returns the links it worked out for both sides (`evidenceLinksOf`, the one owner); the case check then
  lists one line per piece.
- Item 10 (a): the outer marks go.
- Item 10 (b): the upload line's own words for the served claim (`PREPARATION_WORDS.upload`, the one place it is worded): the
  owner's "Upload the Plaintiff's Claim you were served with".
- Item 10 (c): the fees print under their own heading, "What it costs" (the next-step card's own heading, now one text
  `COSTS_HEADING` read by both).
- Item 10 (d): one "Confirmed" block (`ConfirmedNext`) with the next button, shown folded or not; scrolled to its top at once
  after the fold.

## Every place

(Line numbers are before the edit.)

**Item 8**
- [src/lib/case-system/results/scResults.ts:455](src/lib/case-system/results/scResults.ts#L455): `evidenceLinks` and `linkTargets` for both sides; worked out at :384.
- [src/lib/case-system/caseReview/caseCheckOfCase.ts:77](src/lib/case-system/caseReview/caseCheckOfCase.ts#L77): reads the links (unchanged).
- [app/cases/[id]/documents/page.tsx:28](app/cases/[id]/documents/page.tsx#L28): the Documents page's "Shows" line reads the links (now for the person sued too).

**Item 10 (a)**
- [app/builder/_components/StageAnswerPanel.tsx:668](app/builder/_components/StageAnswerPanel.tsx#L668): the doubled marks; every other `quoted` caller (StageAnswerPanel.tsx:252, :731, :762, :774; FormGuideList.tsx:73; NextStepPractical.tsx:33, :349) writes none.

**Item 10 (b)**
- [src/lib/case-system/copy/caseWords.ts:115](src/lib/case-system/copy/caseWords.ts#L115): `PREPARATION_WORDS.upload`.
- [src/lib/case-system/caseReview/caseCheck.ts:293](src/lib/case-system/caseReview/caseCheck.ts#L293): its one caller.

**Item 10 (c)**
- [app/cases/[id]/case-file/page.tsx:169](app/cases/[id]/case-file/page.tsx#L169): the fee list, into a section of its own.
- [app/_components/NextStepPractical.tsx:191](app/_components/NextStepPractical.tsx#L191): "What it costs", now `COSTS_HEADING`.
- [src/lib/content-library/nextStepPractical.ts:325](src/lib/content-library/nextStepPractical.ts#L325): `CARD_TEXT.costs`, the one copy of the heading both read.

**Item 10 (d)**
- [app/builder/_flow/CaseTogether.tsx:241](app/builder/_flow/CaseTogether.tsx#L241): the scroll; the folded block at :247; the unfolded "Confirmed" at :393.

**Checks**
- `test:case-check`: the person sued gets one line per piece of evidence (live S3); the served claim's upload words.
- `test:saved-readings`: the documents view's links for the person sued.
- Text checks in `test:case-check` for 10 (a), (c) and (d) where a page's source is the only place to read it.

## How searched

- Item 8: `grep -rn "\.evidenceLinks\|\.linkTargets"` (caseCheckOfCase.ts, the Documents page).
- Item 10 (a): `grep -rn "quoted"` with TermsExplained over app (8 callers, one writes marks).
- Item 10 (b): `grep -rn "PREPARATION_WORDS.upload\|\.upload("` (one caller); the words "Upload your".
- Item 10 (c): the words "Your evidence" (flowCopy.ts TOGETHER_GROUPS) and `data-testid="case-file-fees"` (one list).
- Item 10 (d): `grep -n "STORY_CONFIRMED\|confirmedRef"` in CaseTogether.tsx (two places, now one block).

## Owner

Item 8: `evidenceLinksOf` through `scResults`. 10 (b): `PREPARATION_WORDS.upload`. 10 (c): `COSTS_HEADING`. 10 (d):
`ConfirmedNext`.
