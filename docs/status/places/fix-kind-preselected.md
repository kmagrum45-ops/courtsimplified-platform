# Places list: fix/kind-preselected

## The fact

The kind of claim, read from the story (owner's round of 15 Dec 2026, E6): "when the reading holds a kind, it is preselected 'from your story, not yet confirmed'". In both tests the right kind was listed, but the person had to click it.

Cause: `onlyKindRead` (flow/storyAnswers.ts) holds a kind only when the reading names exactly one. T1's reading named two ("A used car bought privately", then "Breach of contract — goods"), and so did T2's ("A contractor did poor or unfinished work", then "Breach of contract — services"). So nothing was held, and page 1 asked.

Now the reading's first kind on the site's list is held, its best fit (the reading lists them best first: `kindChoices`). It is shown "from your story, not yet confirmed", with the other kinds still offered, and the person changes it or confirms it (s. 4).

Known risk, reported to the owner: a reading of story 13 put the wrong kind first (run 48231823936 on #713). That is why the rule held only a single kind. Now a wrong first kind is a suggestion on screen, not a confirmed answer.

Small Claims only: this page's kind question is the Small Claims list. Civil and Family take their kinds from their own pages, unchanged. The rule applies to both sides.

## Every place

### Stored (2)

- `answers["sc-orient-dispute-category"]`, written once from the story by `storyAnswers` (CaseQuestions.tsx:97-107), only while nothing is held.
- `builder.storyHeld["sc-orient-dispute-category"]`, the mark that makes it "from your story, not yet confirmed" (`storyHeldOf`, its quote `claimKindQuote`).

### Worked out (2)

- `onlyKindRead` → `kindRead` (src/lib/case-system/flow/storyAnswers.ts:45): the reading's first kind on the list, not only a single one. This is the one place changed.
- `kindChoices` (src/lib/case-system/flow/storyStated.ts:122): the kinds offered, the reading's first. Unchanged.

### Shown (3)

- Page 1's kind question (app/builder/_flow/CaseQuestions.tsx:291): the held kind is shown chosen, "from your story, not yet confirmed".
- Page 2 "Kind of claim" (reviewLines, through the claimKind slot): the same value, not yet confirmed.
- The case page and the Case file (CaseFilePanel): the same slot.

Count: 2 stored, 2 worked out, 3 shown (7).

## Owner

`kindRead` (flow/storyAnswers.ts), through `storyAnswers`, the one writer of answers from the story.

## How searched

- `grep -rn "KIND_QUESTION\|onlyKindRead\|kindChoices(" app src`
- `grep -rn "kindsThatFit" src`: storyAnswers.ts:47, storyStated.ts:125 and :297 (set from the reading), caseFile.ts:153 (type).
- Checks: verifyReadingStated.ts check 14 and verifyScFlowCore.ts (Jason's story), both rewritten as the rule's property.
