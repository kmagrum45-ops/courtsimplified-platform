# Places: a person or a company, from the story's own words when the reading kept no kind (owner's decision 2, 27 Dec 2026)

## The fact

Whether a party is a person or a company, when the checked reading kept no kind for them. The owner's live test of S3
(case 5cd2d7a9, Daniel Wong, being sued by his neighbour) asked "a person or a company?" for Daniel himself, although the
story says "My name is TEST Daniel Wong" and "I am over 18". The reading kept no `yourKind`, and the check that drops it
is in the paid ten-run key (readingStated.ts), so the owner approved a free story rule (27 Dec 2026, decision 2): "the
person telling the story is a person when they give their own first and last name, or say "I am over 18" or "I am an
individual"; another named party is a person when the name has no company word (Inc., Ltd., Corp., LLP, Limited,
Incorporated, Company) and the story calls them a neighbour, friend, relative, landlord or similar."

Courts: every court whose Parties step asks it (Family never asks: every party there is a person), the person
suing and the person sued. Measured on the saved stories: S1, S3 and S4 offered the person's own name with no kind (S1 says
"We are TEST James Porter and TEST Linda Porter ... We are over 18": the rule is read for two people telling it together,
"We are", the same as "I am"). Every other party in the set already had a kind.

## Every place

Stored (1, unchanged): `src/lib/case-system/parties/parties.ts:33 Party.kind` with `kindFrom: "story"`, set when the person
says Yes to a name offer that brings a kind (`withOfferAccepted`, parties.ts) or page 2's one Yes (`withAllConfirmed`).

Worked out (1 owner, changed):
- `src/lib/case-system/parties/parties.ts storyPartyOffers` (the one place every story party offer gets its kind): after the
  reading's kind, the name's own company word and the reading's other-party kind, an offer still without a kind takes it
  from the owner's rule, two private helpers beside it in the same file (`yourKindFromStory` for the person,
  `otherKindFromStory` for another named party). It only fills a gap, and only ever says "a person". The helpers are not
  exported: a separate exported story reader would be a second place reading the story (test:one-decider found it).

Shown (every reader of the offers; none changed, all read `storyPartyOffers` through `storyPartyOffersOf`):
- `app/_components/PartiesStep.tsx:436` the "a person or a company?" question (`parties-kind`): hidden once the party's
  own name offer brings a kind. This is what S3 showed.
- `app/_components/PartiesStep.tsx:207` the offers on page 1; page 2's "Yes, this is right"
  (`otherPartySuggestion.ts:192 partiesToConfirmOf`), which sets the kind with the name.
- `src/lib/case-system/forms/formContext.ts:70` the form boxes' "waits for confirmation" (reads the offers; the kind only
  rides with the name).
- `app/builder/_flow/OwnClaimPartyBoxes.tsx:73` asks it for the party of the person's own claim; not this fact (its kind
  comes from `ownClaimParty.ts:110`, the name's look), unchanged.

Not changed: `readingStated.ts` (paid ten-run key); the existing rule that a name without a company word is offered as a
person in `allStoryOffers` and for the reading's named others (parties.ts, earlier owner decisions) stays as it is.

## Owner

`parties.ts storyPartyOffers`, the one place a story party offer gets its kind; the rule itself in its two private helpers in the same file.
Check: `npm run test:saved-readings` checks 7 and 7a (every saved story and reading giving the person's own name or "I am
over 18" offers them as a person; the rule's edges, through storyPartyOffers). Negative control run: with main's parties.ts, check 7 fails on S1, S3
and S4.

## How searched

- `grep -rn "person or a company\|PERSON_OR_COMPANY\|kindToAsk\|parties-kind\"" app src`: PartiesStep.tsx:437/438,
  OwnClaimPartyBoxes.tsx:73, flowCopy.ts:240, parties.ts:209.
- `grep -rn "storyPartyOffersOf(" app src`: PartiesStep.tsx:207, formContext.ts:70, otherPartySuggestion.ts:116/192.
- `grep -rn "yourKind" app src`: readingStated.ts (paid key, not changed), otherPartySuggestion.ts:73-105 (reads it),
  parties.ts (storyPartyOffers, allStoryOffers).
- `grep -rn "isCompanyName(" src app`: 12 uses, each a name's own look; unchanged.
- The saved stories' offers measured before and after with a scratch script (each story and reading's name offers and
  their kinds).
