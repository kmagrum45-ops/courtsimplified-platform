# T5's party details and place, refused by the reading's checks (owner's live story T5, 21 Dec 2026)

Live run 50717188929 (desktop, #923 at 34f9fed2c), story T5: page 1 asked the person's street and every one of the other
side's details though the story writes them, and suggested no court office (H2). The reading read them all (run-T5.json):
the checks after it refused them. Run locally over that run's reading (checkedStated, scratch script, not committed):

- otherPartyStreet, otherPartyCity, otherPartyProvince, otherPartyPostalCode, otherPartyPhone, otherPartyEmail: "names no
  one". The story writes "Its address is 1450 TEST Carling Avenue, Ottawa, Ontario K1Z 7L9." and "Its phone is ... and its
  email is ...": "its" was not a word for the other side ("his", "her", "their" were).
- yourStreet "85 TEST Holland Avenue, Apartment 304": "not a street address". The street pattern took a unit before the
  number ("Unit 4, 12 King St"), not after the street (", Apartment 304").
- whereHappened "Ottawa": "a court's place". The quote "I want to file at the Small Claims Court in Ottawa, because the shop
  is in Ottawa, I live in Ottawa, and the work was done in Ottawa." writes Ottawa beside the court once and three times
  elsewhere; one place beside a court refused it.

With whereHappened and otherPartyCity both refused, courtOfficeSuggestions (caseFile/courtOfficeSuggestions.ts) had no city:
no office suggested (T5 H2).

## The fact

Whether a detail the reading read from the story passes the reading's checks (readingStated.ts): whose the other side's
details are (whyNotOtherSide), what is a street address (STREET_ADDRESS), and a city beside a court (besideCourt).

## Every place

Stored: nothing new (the checked reading is what it was; more of it passes).

Worked out (3, one file, the one owner):

- `src/lib/case-system/caseFile/readingStated.ts:645` OTHER_SIDE_WORD: + "its" (the possessive only: "it happened at ..."
  still names no one).
- `readingStated.ts:624` STREET_ADDRESS: + a unit after the street (", Apartment 304", ", Unit 4", ", Suite 200").
  Used at :770 (yourStreet), :813 (a read person's street), :887 (otherPartyStreet).
- `readingStated.ts:634` besideCourt: true only when every place the sentence writes the city is beside a court. Used at
  :893 (otherPartyCity, whereHappened).

Shown (read through storyReadOf / readPartyDetails, unchanged): page 1's party offers and boxes
(`app/_components/PartiesStep.tsx:189` storyPartyOffersOf), page 2's "What we read from your story"
(otherPartySuggestion.ts partiesToConfirmOf), the court office suggestions (`app/builder/_flow/CourtOfficeChoice.tsx:43`),
and every form box that reads the parties record after the person's Yes.

## Owner

`readingStated.ts` (the reading's checks). No story pattern added: the checks read the AI's quote, as before.

## How searched

`grep -rn "besideCourt\|whyNotOtherSide\|STREET_ADDRESS\|OTHER_SIDE_WORD" src app scripts` (one file);
`grep -n "names no one\|not a street address\|a court's place"`; the callers of checkedStated and storyReadOf through
`grep -rn "storyPartyOffersOf\|courtOfficeSuggestions("`.

## Also changed

- `tests/browser/acceptance/small-claims-journeys.spec.ts` (A2), the affidavit outline's "headline runs into its words" rule:
  only "by email" and the like are read in either case, the headline's capital is a capital. The whole pattern was
  case-blind, so `[A-Z]` took any letter and T5's own sentence "by email and by registered mail asking them to pay" failed
  (live run 50717188929). A test fault, not the site's: the outline wrote the story's sentence.
