# Places list: fix/need-to-show-not-sure

## The fact

Each item of "What you will need to show" offers "I'm not sure" beside "I have this" and "I don't have this" (owner's round of 15 Dec 2026, E10: "T1 had only I have this / I don't have this"). The points the person being sued may raise have had the third button since A4 (round of 15 Dec 2026). The items of what the person must show had two.

This applies in Small Claims page 2's checklist, to both sides: the person suing's "What you will need to show" and the person sued's own list.

## Every place

### Stored (1)

- The case's element answers, `flow.elementStates` (`elementStateMap.ts`): "I'm not sure" is `cannot-provide` marked `unsure: true` (`recordUnsure`, `elementStateMap.ts:158`), the same as A4's.

### Worked out (3)

- `src/lib/case-system/results/scResults.ts:125-126`: the button shown as pressed, "unsure" for a `cannot-provide` marked unsure. One reader, for the elements and the points alike.
- `src/lib/case-system/evidence/evidenceRecord.ts:84`: the evidence record's answer, "not-sure". It is read by Check my case file, the 7A draft, Things to sort out, the Exhibit book and the Case file (A1).
- `src/lib/case-system/caseFile/missingFacts.ts:151`: an element answered (`provided` or `cannot-provide`, unsure included) is not asked again on page 1.

### Shown (1)

- `app/builder/_flow/ResultsBlocks.tsx:26-27`: the buttons. `ELEMENT_BUTTONS` (two) is drawn on the elements (`:149`) and `RAISE_BUTTONS` (three) on the points (`:154`). This becomes one list of three, `CHECKLIST_BUTTONS`, for both.

Count: 1 stored, 3 worked out, 1 shown (5).

## Owner

`ResultsBlocks.tsx` `checklistItem`, the one checklist line, with one buttons list. The words are `flowCopy.ts` `RESULTS_ELEMENT_HAVE`, `RESULTS_ELEMENT_DONT` and `RESULTS_ELEMENT_UNSURE` (the owner's own words of A4).

## How searched

- `grep -rn "I have this\|I don't have this"` across src and app: the words are only in `flowCopy.ts:232-235`, and only ResultsBlocks.tsx draws them.
- `grep -rn "RESULTS_ELEMENT_UNSURE\|ELEMENT_BUTTONS\|RAISE_BUTTONS"`: ResultsBlocks.tsx and `test:sc-results` check 13.
- `grep -rln "elementStates\|cannot-provide"`: the readers above. The intelligence engine's and analyze route's `elementStates` are the old intake's own field, not this map.
