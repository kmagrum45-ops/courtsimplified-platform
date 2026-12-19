# Places: a party's kind read from the story shows as "A person (from your story)" with Change (E1)

## The fact

Whether a party is a person or a company, and where that came from. Site owner, round of 18 Dec 2026, E1: "the
defendant shows 'A person (from your story)' with Change". Live run 50501194441, TT1-05/06: T1's Defendant 1 was offered
"Name: Jordan Pell" from the story; Yes set the kind to a person (the name offer carries its kind,
`withOfferAccepted`), and the entry then showed neither the kind nor a way to change it. The kind line ("A person",
"From your story", Change) showed only when the story's reading held `otherPartyKind`, which T1's did not.

Courts: Small Claims page 1 (the Parties step), the person suing and the person sued; any party a story offer names.

## Every place

Stored (1 record, 1 new optional field):
- `src/lib/case-system/parties/parties.ts:33 Party.kind`, now with `kindFrom?: "story"`: the kind came from the story (a
  story offer's Yes, or the reading's kind filled in), not chosen by the person. Read and checked by
  `readParties` (`:69`); kept by `app/_components/caseWrite.ts writeParties` (it spreads each party).

Worked out (2 writers):
- `src/lib/case-system/parties/parties.ts:577 withOfferAccepted`: a story offer (`from` absent or "story") that brings the
  kind sets `kindFrom: "story"` with it; a kind kept from the blank party keeps its `kindFrom`.
- `app/_components/PartiesStep.tsx fillKindFromStory` (the reading's `otherPartyKind`, filled for the first other party):
  sets `kindFrom: "story"`. The person's own choice (`parties-kind-person` / `-company`, `setKind`) clears it.

Shown (1 file, 1 spot):
- `app/_components/PartiesStep.tsx:314` the kind line (`parties-kind-from-story`): shown for the reading's kind as before,
  and now for any party whose `kindFrom` is "story", with "From your story" and Change (which opens "a person or a
  company?").

Not this fact: page 2's "THE OTHER PARTY" line and the forms read the kind (`party.kind`) and are unchanged.

## How searched

- `git grep "kind: offer.kind\|kind: \"person\"\|kind: \"company\"\|\.kind = "` over parties/, PartiesStep.tsx,
  OtherPartySuggestion.tsx: parties.ts:579/583 (withOfferAccepted), PartiesStep.tsx:135 (Family: every party a person,
  not from the story), parties.ts:421 (withHeldOtherName: a name held elsewhere, not the story; unchanged).
- `grep "setKind\|personOrCompanyFromStory\|parties-kind-from-story"` in PartiesStep.tsx and the live specs.
- `git grep "export function writeParties"`: app/_components/caseWrite.ts:99 (keeps the party's fields).

## Owner

The record: `parties.ts Party.kindFrom`, written by `withOfferAccepted` and the step's fill, read by the step's kind line.
