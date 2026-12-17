# Places list: fix/province-from-ontario-city

## The fact

A party's province, when the story gives their city and that city is in Ontario (owner's round of 15 Dec 2026, E6: "Province isn't asked when the city is in Ontario").

T1: Defendant 1 (Jordan Pell) had "City or town: Hamilton" offered from the story ("he lives at 88 Barton Street East in Hamilton"), and "Province: I'm not sure" was still asked. The person's own province is already filled from the home page (`withStartLocation`, "Province: ON").

Now, wherever a party's city is offered from the story (its sentences, or the checked reading's address) and the city is an Ontario city on the site's list, "Province: ON" is offered with the same quote, "from your story". The person says Yes, No or I'm not sure (s. 4). It is never filled without them.

This applies to both sides and any party the story gives a city for. Small Claims, Civil and Family all draw the one Parties step.

## Every place

### Stored (1)

- The party's `details.province` in the parties record (`withOfferAccepted`, on Yes).

### Worked out (2)

- NEW `isOntarioCity(value)` (src/lib/case-system/caseFile/factTypes.ts:145): the Ontario cities the place list already holds, plus every Ontario courthouse's city (`ocjCourthouses.json`). The place list `PLACES` is now built from it, so the cities are kept once.
- `storyPartyOffers` (src/lib/case-system/parties/parties.ts:517): for each party with a city offer and no province offer, the city an Ontario city, a province offer "ON" with the city's quote. This is the one place changed.

### Shown (2)

- Page 1's Parties step (app/_components/PartiesStep.tsx:307, the province box): "Province: ON, From your story: Yes / No, that's not right / I'm not sure".
- The other party's suggestion on page 2, the case page and the Forms page (OtherPartySuggestion.tsx): it reads the same offers.

Count: 1 stored, 2 worked out, 2 shown (5).

## Owner

`storyPartyOffers` (parties/parties.ts), the one source of story offers for parties. `isOntarioCity` (factTypes.ts) for which places are in Ontario.

## How searched

- `grep -n "province" src/lib/case-system/parties/parties.ts`: the address reader (`provinceCode`), `withStartLocation` (the person's own), `provinceAnsweredForStartCity`, `addressDetails` (a written province), and `storyPartyOffers`.
- `grep -rn "province" app/_components/PartiesStep.tsx`: the province box only (:307).
- `grep -rln "ONTARIO_MUNICIPALITIES\|isOntarioCity\|inOntario("`: none. The place list in factTypes.ts is the only list of Ontario places.
