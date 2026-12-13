# Places: the other party's address from the story (round of 10 Dec 2026, Part 2.1, first item)

## The fact

The other side's street address and city, as the story writes them. T1: "he lives at 88 Barton Street East in
Hamilton", and Defendant 1's address boxes stayed empty. The one parties reader (parties.ts `allStoryOffers`) reads an
address only in "I am suing X, 100 Sample Road, Ottawa, ON" or "My name is ..." sentences, with a province; T1's has none.
Owner design (10 Dec 2026): story facts come from the AI reading through `storyReadOf`, checked by code; no new
story-reader patterns.

## Every place

Read (the AI reading's fact list and its checker):
- src/lib/case-system/caseFile/readingStated.ts:35 `READ_FACTS`: two new facts, `otherPartyStreet` and `otherPartyCity`
  (the model is told what each means; readFactsCatalogue gives them to understandCase.ts:776 and :792). (1)
- src/lib/case-system/caseFile/readingStated.ts:428 `checkedStated`: each kept only when its quote is in the story, its
  words are in the quote, a street is a number and a street, a city is a place's name, and the quote gives it of the other
  side, not the person ("I live at ..."). (1)

The one owner of what the story states:
- src/lib/case-system/flow/storyStated.ts:61 `READING_ONLY_FACTS`: both added (no rules reader under them). (1)
- src/lib/case-system/flow/storyStated.ts:70 `storyReadOf`: passes them through (merges record.readStated). (1)

Worked out (the offer):
- src/lib/case-system/parties/otherPartySuggestion.ts:31 beside `namedOtherParty`: a new `readOtherPartyAddress` reads
  them through storyReadOf over withStoryStated, signed in only, like the name. (1)
- src/lib/case-system/parties/parties.ts:301 `GivenElsewhere`: a new `readAddress`. (1)
- src/lib/case-system/parties/parties.ts:511 `storyPartyOffers`: offers the street and city for the first other party
  when the parties reader gave none, each with its quote; never one turned down or held (the existing filter). (1)

Shown (where the person confirms, s. 4):
- app/_components/PartiesStep.tsx:165, the Parties step on page 1: passes the read address to storyPartyOffers. (1)

Filled only after the person says Yes (check 21: an unconfirmed story value fills no form box): the parties record's
street and city boxes, read by src/lib/case-system/forms/partyBoxes.ts and familyPartyBoxes.ts, and the form maps under
src/lib/case-system/forms/maps/. Unchanged. (Not counted.)

Not changed: src/lib/case-system/parties/otherPartySuggestion.ts:56 `otherPartySuggestionOf` offers the name only on
page 2, the case page and the Forms page (NAME_DETAILS). The address stays on the Parties step with the other details.

Privacy: a held street is sent to the model only as "[street address N]" (src/lib/security/requestNames.ts:138). A
street not yet held is in the story the reading already reads; reading it adds no new text sent.

Checks:
- scripts/verification/verifyReadingStated.ts: T1's sentence kept for both facts; "I live at ..." refused; a city that is
  not a place refused; a value not in the quote refused. (1)
- A parties check: storyPartyOffers offers the read street and city for other:1, and not when the record holds them or
  they were turned down. (1)

Total: 11 places changed or checked; owner of the read: readingStated.ts `checkedStated`; owner of the offer:
parties.ts `storyPartyOffers`.

## Owner

The reading's checked facts: readingStated.ts `READ_FACTS` / `checkedStated`. What the story states: storyStated.ts
`storyReadOf`. The Parties step's offers: parties.ts `storyPartyOffers`.

## How searched

- `grep -rn "storyPartyOffers(" app src`: PartiesStep.tsx:165 and otherPartySuggestion.ts:61.
- `grep -n "street\|ADDRESS" src/lib/case-system/parties/parties.ts`: the one address reader (ADDRESS_RE, addressIn).
- `grep -rn "READ_FACTS\|readFactsCatalogue"`: understandCase.ts and verifyReadingStated.ts.
- `grep -rniE "\"[a-z0-9-]*address[a-z0-9-]*\""` in the question bank: no question asks the other side's address, so
  nothing else asks it twice.
- `grep -rn "whole: true" src`: requestNames.ts labels a held street.
- The words a person sees: "Street address", the Parties step's offer line.

## What code checks, and what it leaves to the reading (review of 13 Dec 2026)

Code keeps a read street or city only when:
- it is word for word in the quote;
- a street has a number and a street word, and a city is a known place (factTypes.ts `isPlaceName`), never a province
  and never written beside a court;
- in the value's own sentence, the nearest word naming someone before it is the other side (a pronoun or "my landlord"),
  not the person, and the person is not named after it.

It is offered only when one other party is held. Left to the reading's instruction, because code cannot tell:
- a story told in the third person ("The plaintiff, Jane Doe, lives at ...");
- a sentence that names the other side only by name ("Jordan Pell lives at ..."), which code refuses (fails closed).

Either way, nothing is filled until the person says Yes.

Second review (13 Dec 2026), also checked by code: contractions ("he knows I'm at ..."), "my company/store/business"
(the person's own), and a home the person shares ("I live with my brother at ...", "we rent from him at ..."). Also left
to the reading, because code reads only the quote:
- a place named without a court word ("His hearing is in Brampton next month");
- the next sentence saying whose it is ("He came to 12 King Street. That is where I live.").

Code refuses more than it should, by design: "He lives at 40 Main St and owes me $500" and "My landlord, at 12 King St,
kept my deposit" are refused (the person named after the value), so such stories get no offer and the box is asked as
before.
