# Places: fix/other-party-address-shown (owner, 14 Dec 2026, item 2 after #794)

## The fact

The other party's address (street and city) as page 2, "Your case, together", and the case page show it: the address the
case holds, or the story's, not yet confirmed, as a suggestion with its source and Yes / No / I'm not sure.

Owner, 14 Dec 2026: "T1's other-party address on 'Your case, together': it's built (#779) but still fails. Find the cause
and fix it before anything else in Part 3."

Cause (live run 49201553087, T1, row TT1-06, key /88 Barton Street East/ on "Next step: Your case, together"):
- #779 offers the address on page 1's Parties step only ("Street address …: 88 Barton Street East, From your story: Yes /
  No / I'm not sure"; seen in T1's "Page 1: questions" capture).
- Page 2's other party line (app/builder/_flow/CaseTogether.tsx:169-180) shows the name only: the held name, or the
  story's name as a suggestion (OtherPartySuggestion). It never shows an address, held or suggested. A person who goes
  on without answering the address offer (as the live script does: it says Yes to the name only) never sees it again, and
  a held address is not shown either.
- The case page's line (app/cases/_components/CaseFilePanel.tsx:114-127) is the same: the name's suggestion only.

Courts: the Parties step's offers run in every court; the address offer is the checked reading's (signed in). Sides: the
other side's address, for the person bringing the case and the person sued alike.

## Owner

- What the story offers for the other party's address: `src/lib/case-system/parties/otherPartySuggestion.ts`, a new
  `otherPartyAddressSuggestionOf(file, sections, signedIn, court)`, read from `storyPartyOffersOf` (the one owner of the
  Parties step's offers since #795), the story's street, city, province and postal code offers for the other party.
- The held address: `src/lib/case-system/forms/formContext.ts` `addressLine` of the other party the one owner holds
  (`otherPartyOf(file).list[0]`), the same line the drafts print.
- The control: `app/_components/OtherPartySuggestion.tsx`, the name's control, also draws the address (one Yes accepts
  each of its offers through `withOfferAccepted`, one No declines each), with the same words (`OTHER_PARTY_SUGGESTED_ASK`,
  `FROM_YOUR_STORY`, `PARTY_DETAIL_LABELS`). No new wording.

## Every place

Stored (unchanged): a Yes writes the parties record (`parties.ts withOfferAccepted`), a No its `declined` list, as on
the Parties step.

Worked out:
1. `src/lib/case-system/parties/otherPartySuggestion.ts`: new `otherPartyAddressSuggestionOf` (1).
2. `src/lib/case-system/forms/formContext.ts:16` `addressLine` (unchanged, read).

Shown:
3. `app/builder/_flow/CaseTogether.tsx:169-180`: page 2's other party line: the held address under the held name, or
   the story's address as a suggestion.
4. `app/cases/_components/CaseFilePanel.tsx:76, 114-127`: the case page's other party line: the same.
5. `app/_components/OtherPartySuggestion.tsx`: the hook `useOtherPartyAddressSuggestion` and the control's address form.

Not changed: page 1's Parties step (`app/_components/PartiesStep.tsx`), which already offers the address; the form boxes
(#795: a story address not yet confirmed waits there in the amount box's words).

## How searched

- `grep -rn "useOtherPartySuggestion\|<OtherPartySuggestion" app`: CaseTogether.tsx:26/140/177, CaseFilePanel.tsx:31/76/119.
- `grep -rn "OTHER_PARTY_LABEL\|THE OTHER PARTY" app src`: the two lines above (page 2, the case page).
- `grep -rn "otherPartyStreet\|readOtherPartyAddress" src app`: readingStated.ts (the reading), otherPartySuggestion.ts
  (the reader), PartiesStep through storyPartyOffersOf.
- `grep -rn "addressLine(" src app`: formContext.ts (owner), recordDrafts.ts.
- T1's captures of run 49201553087: "88 Barton" appears on page 1's Parties step, and on no later screen except in the
  story's own words.
