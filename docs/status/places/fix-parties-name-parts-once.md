# Places list: fix/parties-name-parts-once

## The fact

A person's name the story gives is drawn ONCE on page 1's Parties step. #1005 (merged 2082f9ff) hid the box of a detail the
story marked (Party.fromStory) when its story line draws it. Lane B's M-1 live run on production 2082f9ff (29 Dec 2026,
06:34Z, TM-1-05) found the plaintiff's name still drawn twice: "Name: TEST Priya Nair (from your story, not yet confirmed)
Change", then under "A person" the boxes "First name: TEST Priya Change" and "Last name: Nair Change". The story marks the
whole name (`fullName`); the first and last name are split from it on read (parties.ts withNameParts, `heldElsewhere`),
never marked, so the #1005 rule (storyMarked) passed them by. The saved readings have it in 9 stories (T4, T5, F-1, S1-S4,
L-1, M-1: the person's own entry), and check 11 of test:saved-readings missed it because it looped over marked details only.
Any party who is a person with a story-given whole name has the same split. Small Claims page 1; both sides.

## Every place

Stored: `caseFile.parties.list[].details.fullName` with `fromStory` (parties.ts type Party, line 61). firstName and lastName
are NOT stored: withNameParts (parties.ts:673) fills them on read and lists them in `heldElsewhere`; withoutHeldElsewhere
(parties.ts:697) drops them before a save. Unchanged.

Worked out:
- src/lib/case-system/parties/parties.ts:673 withNameParts: the split, on read. Unchanged. Called by
  src/lib/case-system/caseFile/caseFile.ts:750 and app/_components/PartiesStep.tsx:173.
- src/lib/case-system/parties/parties.ts:1050 storyLineDraws: whether an offer line draws a detail (a whole-name offer
  draws firstName and lastName through nameBoxesOfOffer). Unchanged.
- NEW, src/lib/case-system/parties/parties.ts heldBoxDrawnByStoryLine(party, offers, detail): the box of a held detail is
  not drawn because a story line draws it: the detail is story-marked, or it is a name part split from the whole name (held
  elsewhere) and the offer line puts that same value in it. The one owner; PartiesStep.tsx box() and check 11 both ask it.

Shown:
- app/_components/PartiesStep.tsx:318 box(): CHANGED to ask heldBoxDrawnByStoryLine instead of storyMarked && storyLineDraws.
  The name boxes are drawn at PartiesStep.tsx:490; the address, phone, email and optional boxes at :504, :511, :512, all
  through box().
- app/_components/PartiesStep.tsx:461-466: the offer's story line. Unchanged: the one line.
- Page 2 (CaseTogether.tsx, flow/pageTwoParties.ts), the Overview, the Case file: read the record, not these lines;
  unaffected (Lane B's M-1 run: page 2 draws each detail once).

Count: 1 shared file (parties.ts: heldBoxDrawnByStoryLine new), 1 page (PartiesStep.tsx:318), 1 suite (test:saved-readings
check 11 rewritten to loop over every detail the page would draw, not only marked ones).

## How searched

- grep `storyLineDraws` over app/, src/, scripts/: PartiesStep.tsx:49, :315, :318; verifySavedReadings.ts:24, :63, :406-435;
  parties.ts:1050.
- grep `withNameParts`: parties.ts:673; caseFile.ts:750; PartiesStep.tsx:47, :93, :173; verifyChromePass2.ts (C9 checks).
- grep `heldElsewhere`: parties.ts (withNameParts, withHeldYourName, withHeldOtherName, withStartLocation,
  withoutHeldElsewhere); the page reads it only through those.
- The saved readings, read through partiesRecordOf and storyPartyOffersOf (as check 11 does): every story's own entry,
  details, marks, held-elsewhere list and offers printed; 9 of 12 have fullName marked and firstName/lastName held elsewhere.
- The words "First name" / "Last name" on page 1 come from LABELS (PartiesStep.tsx labelFor); no other page draws a party's
  name parts beside a story line.

## Owner

src/lib/case-system/parties/parties.ts heldBoxDrawnByStoryLine: one line per story-given detail, the name parts included;
PartiesStep.tsx box() asks it.
