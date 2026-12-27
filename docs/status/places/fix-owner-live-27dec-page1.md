# Places list: the owner's live tests of 27 Dec 2026, part 4 (item 5 (e): another name on page 1)

## The fact

- Item 5 (e), third part: page 1 shows another name a party uses as an "Add other name" link, not an empty box. The box opens on the link, and it shows at once when the party already holds another name (typed, held, or offered from the story). Every party on page 1 and the Parties step (the person's own entry and each other party's), and the own claim's someone else on page 1. Both sides, every court that draws the Parties step.
- Not in this part (reported to the owner with their causes): the claim number as a "from your story" line on page 1 (the saved live record holds it as an answer and the free page-1 model does not ask it, so what the live screen drew needs the screen itself); "a person or a company?" asked for the person being sued's own entry (the checked reading kept no kind for "you" in live B; the reading's check is in the paid ten-run key, and a story pattern needs the owner's yes).

## Every place

- [app/_components/PartiesStep.tsx:445](app/_components/PartiesStep.tsx#L445): another name's box for every party once its kind is known (page 1 through CaseQuestions.tsx's Parties step, and the Parties step itself); the link opens it (the step's existing showOptional state, [app/_components/PartiesStep.tsx:131](app/_components/PartiesStep.tsx#L131)).
- [app/builder/_flow/OwnClaimPartyBoxes.tsx:76](app/builder/_flow/OwnClaimPartyBoxes.tsx#L76): the own claim's someone else, once its kind is chosen.
- [src/lib/case-system/copy/flowCopy.ts:286](src/lib/case-system/copy/flowCopy.ts#L286) ALSO_KNOWN_AS_LABEL: the link's words, beside the box's label.
- Unchanged: where the value is held (the parties record's `alsoKnownAs`, the own claim's `ownClaimPartyId("alsoKnownAs")` answer), page 2's and the Case file's lines ([src/lib/case-system/caseFile/storyLines.ts:183](src/lib/case-system/caseFile/storyLines.ts#L183), [src/lib/case-system/caseFile/storyLines.ts:268](src/lib/case-system/caseFile/storyLines.ts#L268): a held name only), and the forms' "Also known as" boxes.

Count: 3 changed places; 4 unchanged places that read the value.

## Owner

- The value: the parties record (parties.ts) and the own claim's answers. Whether the box is open: each screen's own state, as the optional phone/email and representative groups already are. The words: copy/flowCopy.ts ALSO_KNOWN_AS_LABEL.

## How searched

- `grep -rn "alsoKnownAs\|ALSO_KNOWN_AS_LABEL" app src`: the two screens that draw the box (PartiesStep.tsx, OwnClaimPartyBoxes.tsx), the line readers (storyLines.ts) and the forms; no other screen draws an empty box for it.
- `grep -rn "Also known as\|other name" app src/lib/case-system/copy`: the labels in flowCopy.ts only.
