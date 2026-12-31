# Places list: fix/example-heading-never-source (R6; M-1, every checked answer)

## The fact

The heading a guide passage is cited under. The owner's R6 (25 Dec 2026): "guide worked-example blocks ('Example',
'Worksheet') are never offered as sources". The example lines are already cut from every passage handed out
(corpusIndex.ts withoutExamples, examples.json), but a passage that starts on an example's heading line keeps that heading.
M-1's strategy (regression run of 30 Dec 2026) cited "Guide to Procedures in Small Claims Court: Making a claim -- Example
8". The fix: a passage handed out whose heading is one of its guide's example headings (examples.json `first`) is handed out
with no heading, so it is cited by the guide's own title. The text and the index hash are unchanged.

Courts: every checked answer that cites a guide (strategy, answers, cards); all courts.

## Every place

Stored: docs/sources/retrieval/corpus-index.json (the chunks' headings, hashed; unchanged), docs/sources/corpus/examples.json
(the example headings; unchanged).

Worked out:
- src/lib/case-system/retrieval/corpusIndex.ts:364 `readPassage` (changed: the heading), beside :340 `withoutExamples`.

Shown:
- src/lib/case-system/retrieval/storyRetrieval.ts:94 `passageItem` (`where = passage.pinpoint || passage.heading`, the cited
  label), read by every screen that lists a checked answer's sources (CheckedAnswerPanel.tsx ReferencesList).
- src/lib/case-system/retrieval/checkedAnswer.ts:285 (the heading given to the checker with each passage).

Tests:
- scripts/verification/verifyCorpusExamples.ts (new check 7).

Count: 1 function changed; 2 readers of the heading; 0 copies.

## How searched

- grep `withoutExamples(` and `readPassage` over src: corpusIndex.ts.
- grep `\.heading\b` over src/lib/case-system/retrieval: the readers above (decisionChunker.ts is case law, no guide).
- grep the words the person sees, "Example 8": examples.json only.

## Owner

src/lib/case-system/retrieval/corpusIndex.ts `readPassage` (every passage handed out).
