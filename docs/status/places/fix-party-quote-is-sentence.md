# Places: a party detail from the story quotes its sentence, never only its value (R27, reg7 of 1 Jan 2027)

## The fact

R27 (site owner, 24 Dec 2026: "a read fact never shows without its quote"). Regression run reg7 (1 Jan 2027, production
93e8c8f02), T4 page 2 (104-T4-p2-page-part1.jpg): "THE OTHER PARTY TEST Daniel Kovac (from your story, not yet confirmed)"
with no words of the story, while the business-name line below quoted "I am suing TEST Daniel Kovac, who runs a fencing
business under the name TEST Kovac Fencing." Page 2's note (flow/storyNotes.ts `pending`) counts the value the line shows as
quoted, so a quote that holds nothing beyond that value is no quote at all. Several paths give an offer only its own value as
its quote: the reading's name when the checked name is not kept (caseFile/storyOffers.ts:148 `offeredOtherParty`, a reading
fact holding the name, else the name), and the names, phones and emails the story's own sentences give (parties.ts:465,
:467-468, :484-485, :511, :513-514). Which path reg7's T4 took is NOT PROVEN (the recorded T4 reading quotes the whole
sentence); every path ends in the one owner below, so the rule is set there.

## Every place

Where the story's party offers are made (1): `src/lib/case-system/parties/parties.ts:857` `storyPartyOffers`, the one owner of
the story's party details (page 1's Parties step, page 2's "What we have", the form boxes and the case page all read it,
through `parties/otherPartySuggestion.ts storyPartyOffersOf` and `partiesToConfirmOf`). **Changed**: each offer it returns
goes through `withSentenceQuote` (`:844`, applied at `:954`): an offer from the story whose quote holds nothing beyond its own
value quotes the story's sentence that holds it. An offer from the start or an answer (`from`) keeps its own words. The key
is not made from the quote, so a turned-down offer stays turned down.

Where the quote is shown (unchanged): `app/builder/_flow/CaseTogether.tsx:322` `waitNote` through `storyNotes.ts pending`
(a sentence quoted above shows only the piece holding the fact, `pieceHolding`). The paths that set a bare quote are left as
they are: they feed the one owner, which fixes the quote for all of them.

## Owner

`src/lib/case-system/parties/parties.ts withSentenceQuote` inside `storyPartyOffers`. Guard: `npm run test:parties-record`
check 10 (no offer from the Chrome story quotes only its value; the reading's name quoted as the name gets T4's sentence; a
sentence quote and an answer's words are kept).

## How searched

- `grep -rnE "quote: [^,}]*\?\? ?(name|value|held)\b|quote: (name|held|value)\b" src`: storyOffers.ts:139 and :148,
  storyFacts.ts:72, parties.ts:465 and :511, otherPartySuggestion.ts:37 (a held name: not an offer on page 2), amounts.ts:98
  (a held claim: confirmed, shows no story note). The phone and email quotes at parties.ts:467-468, :484-485 and :513-514
  found by reading those blocks.
- storyOffers.ts:139 and storyFacts.ts:72 already take the sentence holding the name; unchanged.
