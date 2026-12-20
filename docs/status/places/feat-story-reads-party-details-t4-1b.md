# Places: every party detail the story gives, read by the one reading (T4 round, item 1b)

## The fact

Site owner's live test of 20 Dec 2026 ("fence" story T4), item 1: "READ EVERY PARTY DETAIL THE STORY GIVES (the AI
reading, one owner, storyReadOf). For each party (plaintiff(s), defendant(s)): person or company (and "carrying on
business as" name), first and last name or legal name, street, city, province, postal code, phone, email, over/under 18,
representative (or "none"). Also witnesses, experts and contact people (name, address, phone, what they did). Code checks
each value appears in the story text (names and postal codes exactly; phone digits; emails exactly) or drops it. Names,
addresses, phones and emails are hidden from the AI as now; code puts the real values back." (The hiding of the story's
addresses, phones and emails is item 1a, the branch this one is built on.)

What the owner saw on T4: page 1 read the person's name only, left their street, postal code, phone and email empty and
asked "a person or a company?"; for the other side the postal code, phone, email and business name were not filled.

Courts: every court the reading runs for (Small Claims, Civil, Family); both sides.

## Every place

Stored: the checked reading, `CaseFile.readStated` (`src/lib/case-system/caseFile/caseFile.ts:155`), kept by
`src/lib/case-system/flow/storyStated.ts:231` withStoryStated from `sections.home.understood`. The parties record
(`src/lib/case-system/parties/parties.ts` PartiesRecord) is written only by the person's choice on an offer (unchanged).

Worked out:
- The reading: `src/lib/case-system/understanding/understandCase.ts:207` UNDERSTAND_SYSTEM_PROMPT (its schema and the
  fact list from READ_FACTS), `:336` parseUnderstanding, `:482` statedEntries (at most 30 entries today).
- What it reads: `src/lib/case-system/caseFile/readingStated.ts:34` READ_FACTS. Today, of the party details, only the
  other side's name (`otherParty`), kind (`otherPartyKind`), street and city (`otherPartyStreet`, `otherPartyCity`). None of
  the person's own details; no province, postal code, phone, email, business name, age or representative for anyone; no
  witness, expert or contact person.
- The check: `src/lib/case-system/caseFile/readingStated.ts:664` checkedStated (`:409` valueInQuote).
- The merged reader: `src/lib/case-system/flow/storyStated.ts:81` storyReadOf, `:72` READING_ONLY_FACTS.
- The person's own details and the other side's postal code, phone and email today come only from the parties reader's
  patterns (`src/lib/case-system/parties/parties.ts` allStoryOffers: "My name is ...", "I am suing X, street, City, ON"),
  which missed T4's wording.
- Offered: `src/lib/case-system/parties/parties.ts:615` storyPartyOffers, given the reading's address by
  `src/lib/case-system/parties/otherPartySuggestion.ts:58` readOtherPartyAddress (`parties.ts:409` GivenElsewhere.readAddress),
  through `otherPartySuggestion.ts:79` storyPartyOffersOf.

Shown: the Parties step's offers (`app/_components/PartiesStep.tsx`, page 1 and the review panel); a form box or draft
line holding an offered value says it waits for confirmation (`src/lib/case-system/forms/formContext.ts` storyWaits, which
reads storyPartyOffersOf). Witnesses, experts and contact people read here are held for item 3 (page 2's "Witnesses and
others"); nothing shows them before item 3.

Given to the AI: the story with every name, street address, postal code, phone number and email as a label (item 1a);
the reply's values are put back by the one AI client before the check reads them.

## The change

- READ_FACTS gains the party details, each read only when the story writes it: the person's own name, kind, street, city,
  province, postal code, phone, email, over 18 and representative; for the other side, the business name it carries on
  business under, province, postal code, phone, email, over 18 and representative. The reply gains `people`: each witness,
  expert and contact person with what the story gives (name, organisation, title, address, phone, email, what they did).
- checkedStated checks each: a name in the quote word for word; a postal code exactly; a phone number by its digits; an
  email exactly; the person's own address only in a first-person sentence; the people's values the same way.
- READING_ONLY_FACTS gains them (never a pattern reader's).
- statedEntries keeps up to 60 entries (T4's story gives about 40 facts).
- storyPartyOffers takes the reading's details for the person and the first other party (replacing readAddress), the
  reading first; a pattern offer is kept only for a detail the reading did not give.
- Check: `test:reading-stated` (the new facts' checks), `test:parties` cases for the offers.

## Owner

The reading: `src/lib/case-system/caseFile/readingStated.ts` READ_FACTS and checkedStated, read through
`src/lib/case-system/flow/storyStated.ts` storyReadOf. The offers: `src/lib/case-system/parties/parties.ts` storyPartyOffers.

## How searched

- A read-only map of the reading, page 1 and page 2 (20 Dec 2026), then:
- `grep -n "READ_FACTS\|checkedStated\|READING_ONLY_FACTS\|storyReadOf\|statedEntries\|readAddress\|readOtherPartyAddress\|storyPartyOffersOf"`
  across `src/` and `app/`.
- The words on screen: `grep -rn "a person or a company\|Add a phone number\|From your story"`.

## Files changed beyond the places above

- `src/lib/case-system/caseFile/partyReadFacts.ts`: the party facts the reading reads (PARTY_READ_FACTS), and READ_FACT_DETAILS,
  the map from each reading fact to the party detail it fills, kept in the case file module (test:case-file-guard).
- `app/builder/_flow/CaseQuestions.tsx` and `src/lib/case-system/parties/ownClaimParty.ts`: comments only, naming
  readPartyDetails (otherPartySuggestion.ts), which replaced readOtherPartyAddress.
- `src/lib/security/intakeGuidanceGate.ts` and `src/lib/security/requestNames.ts`: item 1a's (fix/story-contact-details-hidden-t4-1a),
  this branch stacked on it; listed in docs/status/places/fix-story-contact-details-hidden-t4-1a.md.
