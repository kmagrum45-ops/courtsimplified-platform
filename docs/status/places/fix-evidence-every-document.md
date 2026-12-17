# Places list: fix/evidence-every-document

## The fact

"Evidence you have" lists every document the story names (owner's round of 15 Dec 2026, E2: "T1 left out the invoice, tow receipt and demand letter; T2 listed only the email").

Cause: the reading's instruction for the fact (`readingStated.ts:50` READ_FACTS `evidence`) is "the evidence the person says they have (documents, photos, messages, witnesses)". The reading kept to what the story says the person HAS. It left out the documents the story names by what they were for: the repair Bayview Auto did (its invoice), the $150 tow (its receipt), and the demand letter sent on September 20 (T1); the written warning and the subcontractor's warranty (T2).

This applies in every court, to both sides. The reading (understandCase.ts) is the one source of the story's evidence. The pattern reader (`storyFacts.ts:282` `evidenceIn`, through `storyReader.ts:235`) fills it only where the reading kept nothing (`storyReadOf`, the reading first).

## Every place

### Stored (1)

- The `evidence` slot of the case file, from the story (`withStoryStated`, storyStated.ts:249), not yet confirmed until "Yes, this is right".

### Worked out (3)

- `src/lib/case-system/caseFile/readingStated.ts:50` READ_FACTS `evidence.means`: the instruction the reading is given for the fact (through `readFactsCatalogue`, :151, in the reading's prompt). This is the one place changed.
- `src/lib/case-system/caseFile/readingStated.ts` `checkedStated`: keeps the value when its quote is the story's and the value shares a word with it. Unchanged: a list in the reading's own words is held as written (heldValueOf).
- `src/lib/case-system/caseFile/storyFacts.ts:282` `evidenceIn`: the pattern reader, second. Unchanged.

### Shown (4)

- Page 2 "Your case, together", "Evidence you have": `reviewLines` (flow/reviewLines.ts).
- The case page's "What we have so far": `CaseFilePanel.tsx`.
- The Case file page: through `CaseFilePanel`.
- The evidence record's "what you told us you have" (`evidence/evidenceRecord.ts:114` `told`), read by Check my case file, the Form 7A draft, Things to sort out, the Exhibit book and the Case file (A1).

Count: 1 stored, 3 worked out, 4 shown (8).

## Owner

The reading's instruction, READ_FACTS `evidence` (readingStated.ts). Every screen reads the one slot it fills.

## How searched

- `grep -n "evidence" src/lib/case-system/caseFile/readingStated.ts`: the instruction (:50) and E1's line check (:579).
- `grep -rn "evidenceIn("`: storyReader.ts:235 only.
- `grep -rn "file?.evidence\|readStated?.evidence"`: evidenceRecord.ts:114.
- The words on screen, "Evidence you have": `factLabels.ts`, drawn by page 2 and the case page through the slot.
