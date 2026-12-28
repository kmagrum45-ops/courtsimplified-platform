# Places: "Your side of what happened" on page 2 without what page 2 already lists (B4b, option B)

## The fact

What page 2 ("Your case, together") shows for the person being sued's own side of what happened (fact `responseFacts`,
page 1's question `sc-defendant-response-facts`). The owner's retest of test B, 27 Dec 2026, item 4: "Each fact once on
'Your case, together' (the arborist and windstorm appeared several times)". Decision 3 (27 Dec 2026, late night), option B:
trim "Your side" of anything already listed as an event or as evidence.

Courts: Small Claims (the only court with page 2's events list and the side question). Side: the person being sued only
(factRegistry.ts `responseFacts`: respondingOnly).

## Every place

Stored (2), not changed:
- The answer `sc-defendant-response-facts` on the case (`src/lib/case-system/caseFile/pageOneReading.ts:62`), held from the
  story by `src/lib/case-system/flow/storyStated.ts:63` STATED_EXTRAS until "Yes, this is right".
- The reading's `responseFacts` value (`src/lib/case-system/caseFile/readingStated.ts:96`; a paid-run key file, not changed).

Worked out (3):
- `src/lib/case-system/flow/sideOnce.ts` (NEW) `sideNotListed`: THE ONE OWNER of which sentences page 2 leaves out.
- `src/lib/case-system/flow/reviewLines.ts:91` `reviewLines`: the side's line with the whole answer (not changed).
- `src/lib/case-system/caseReview/caseCheck.ts:206`: reads the same lines for the case check (not changed; not a display).

Shown (5):
- Page 2, `app/builder/_flow/CaseTogether.tsx:203-209` `shownWordsOf` (CHANGED): the side's line shows `sideNotListed`'s
  sentences, or `SIDE_ALL_LISTED` (`src/lib/case-system/copy/flowCopy.ts`, NEW) when every sentence is listed. Its Change box
  (`WordsChange current={line.words}`) and its story note (`notes.pending(mark, line.words)`) keep the whole answer.
- Page 1's summary (`UNDERSTOOD_EXTRA_LABELS`, `src/lib/case-system/caseFile/flowAnswers.ts`): before the events and evidence
  are listed; not changed.
- The case page's facts (`app/cases/_components/CaseFilePanel.tsx`): one line per fact, no events beside it; not changed.
- Form 9A's reasons (`src/lib/case-system/forms/maps/form9A.ts:47`) and the Drafts page (`src/lib/case-system/drafts/recordDrafts.ts:213`):
  the person's whole answer, as a court document needs it; not changed.
- The live check: `tests/browser/acceptance/small-claims-journeys.spec.ts` and `tests/browser/acceptance/journeyRows.ts`
  (CHANGED: S3's page 2 side keeps the windstorm and leaves out the June 2 arborist sentence).

Count: 2 stored, 3 worked out (1 new), 5 shown (2 changed). 10 places, 3 changed or new.

## How searched

- `grep -rn "responseFacts\|Your side of what happened\|sc-defendant-response-facts" app src`.
- `grep -rln "UNDERSTOOD_EXTRA_LABELS\|LABELS_TOGETHER" app src` (screens that label the side).
- `grep -rn "reviewLines(" app src` (every reader of page 2's lines).
- Every saved story's side, events and evidence (scripts/verification/savedReadings): only S3 has a side in its saved reading.

## Owner

`src/lib/case-system/flow/sideOnce.ts` `sideNotListed` decides what page 2 leaves out. The answer itself stays whole
everywhere; only page 2's display is trimmed.
