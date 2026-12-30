# Places list: fix/other-side-address-of

## The fact

The other side's address read from the story (otherPartyStreet, otherPartyCity, otherPartyProvince, otherPartyPostalCode, and their phone and email). Lane B's 96-line regression of 30 Dec 2026, production 53f99672c, DEF (R86: "a detail the story gives is never asked again on any page"). The story says "my former friend TEST Carla Benoit, of 234 TEST Uplands Drive, Ottawa, Ontario K1V 2A1, sent messages ...". Page 1's Parties step drew Carla's address as empty boxes.

Cause, proven with the gate on the same words: the reading's gate (`checkedStated`) refused all four of her address facts as "the person's own address". whyNotOtherSide reads back from "234" to her name and on to "my" in "my former friend". "my" passes only right before the name ("my landlord"). The rule that every detail in an address block set off by commas after the other side's name is theirs (M-1, item 37) did not apply: the block opens with "of", and the rule is read only after the clause check that found "my". S3's "my neighbour, TEST Paula Grant, of 11 TEST Oak Crescent" passed only because a comma after "neighbour" ends the clause before "my".

## Every place

Worked out (the one owner):
- `src/lib/case-system/caseFile/readingStated.ts:873` -- NEW: in whyNotOtherSide, "<their name>, of <address>" is theirs, read before the clause check (the comma block without "of", readingStated.ts:890, is unchanged).
- `src/lib/case-system/caseFile/readingStated.ts:843` -- whyNotOtherSide, the one rule of whose detail a value is. Called at :953 (the person's own details), :954 (the other side's details) and :1133 (street and city).
- `src/lib/case-system/caseFile/readingStated.ts:1045` -- checkedStated, the gate every reading value passes. Unchanged.

Read (unchanged; they get the kept facts):
- `src/lib/case-system/caseFile/partyReadFacts.ts` -- the reading's party facts, by party.
- `src/lib/case-system/caseFile/otherPartiesRead.ts` -- each other party's details.
- `src/lib/case-system/flow/storyStated.ts:93` -- storyReadOf.
- `src/lib/case-system/parties/otherPartySuggestion.ts:186` -- otherPartyAddressSuggestionOf (the Parties step's "from your story" lines).
- `src/lib/case-system/parties/parties.ts`, `src/lib/case-system/parties/ownClaimParty.ts`.

Shown (unchanged):
- `app/builder/_flow/CaseQuestions.tsx` -- page 1's Parties step (the address lines, or the empty boxes when nothing is held).
- `app/_components/OtherPartySuggestion.tsx` -- the story's suggestion lines.

Count: 1 rule added (readingStated.ts:873); 0 copies. No other code decides whose address a value is.

## How searched

- `grep -rn "whyNotOtherSide\|otherPartyAddressSuggestionOf\|readPartyDetails" src app`
- `grep -rn "otherPartyStreet\|otherPartyAddress" src/lib`
- The words on screen: the Parties step's "Street address (number, street, apartment or unit)" boxes (CaseQuestions.tsx, through parties.ts).
- A probe: checkedStated on the DEF story with Carla's four address facts quoting her sentence. Before the change, all four were refused as "the person's own address". After it, all four are kept.

## Owner

`src/lib/case-system/caseFile/readingStated.ts` whyNotOtherSide (through checkedStated).
