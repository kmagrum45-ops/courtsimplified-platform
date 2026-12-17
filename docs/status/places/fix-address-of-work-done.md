# Places list: fix/address-of-work-done

## The fact

The other side's street and city, when the story gives them as the place where the person did work for the other side (owner's round of 15 Dec 2026, E6: "Grace's city isn't asked when the story gives her address ('17 Oakridge Crescent in London')").

T2: "Grace Whitfield is suing me for $12,000 saying the patio I built at 17 Oakridge Crescent in London in July cracked by the end of September." Plaintiff 1 (Grace) had City, Street and Province all asked. There were two causes:

1. The reading's instruction for the other side's address (`readingStated.ts` READ_FACTS `otherPartyStreet` / `otherPartyCity`) says "never where something happened". The patio's address is where the work was done.
2. The code check `whyNotOtherSide` refuses an address whose nearest person word is the person's own ("the patio **I** built at ..."), as the person's own address.

Now the address of work the person did for the other side ("the patio I built at ...", "we renovated the kitchen at ...") is read and kept as the other side's address. It is offered "from your story", Yes / No / I'm not sure (s. 4), with Ontario offered beside an Ontario city (E6b). It is still refused when the person's own word is between ("I built my shed at ...") or after it ("..., my cottage").

This applies to both sides and every court that reads the story through the reading (Small Claims's Parties step and the other party's suggestion).

## Every place

### Stored (1)

- The parties record, the other party's `details.street` / `details.city`, on Yes (parties.ts `withOfferAccepted`).

### Worked out (3)

- `src/lib/case-system/caseFile/readingStated.ts:91` READ_FACTS `otherPartyStreet` and `:92` `otherPartyCity`: the reading's instructions now include the address of work done for the other side.
- `src/lib/case-system/caseFile/readingStated.ts:543` `whyNotOtherSide`: "I" or "we", then a work verb, then "at" or "on", is the work site, not the person's own address.
- `readOtherPartyAddress` (src/lib/case-system/parties/otherPartySuggestion.ts) hands the kept address to `storyPartyOffers` (`given.readAddress`). Unchanged.

### Shown (2)

- Page 1's Parties step, the other party's street, city (and province, E6b) offered "From your story" (app/_components/PartiesStep.tsx).
- Page 2, the case page and the Forms page: the other party's address suggestion (app/_components/OtherPartySuggestion.tsx, `otherPartyAddressSuggestionOf`).

Count: 1 stored, 3 worked out, 2 shown (6).

## Owner

The reading's instruction and `whyNotOtherSide` (readingStated.ts) decide what is kept. `storyPartyOffers` offers it.

## How searched

- `grep -n "otherPartyStreet\|otherPartyCity\|whyNotOtherSide" src/lib/case-system/caseFile/readingStated.ts`
- `grep -rn "readOtherPartyAddress\|readAddress" src app`: otherPartySuggestion.ts and parties.ts only.
