# Places list: fix/parties-story-detail-once

## The fact

A party detail the story gives (the other side's name, address, phone, email; the person's own) is drawn ONCE on page 1's
Parties step. Since #999 (one entry per party from the moment the story is read, owner 28 Dec 2026) the story's value is
held on the party's entry, marked as the story's (Party.fromStory), and it is still offered until page 2's one "Yes, this is
right" (parties.ts storyPartyOffers, line 931). Page 1 drew it twice: once as the offer's story line
("parties-detail-story", with Change) and again by box() as a held line with the "from your story" tag
("parties-detail-held"). Owner's order of 29 Dec 2026, item 2 ("PartiesStep.tsx box() draws a fromStory detail again beside
its story line"). Small Claims page 1 (the only writer of the marks: CaseQuestions.tsx withStoryPartiesHeld); both sides.

## Every place

Stored: the parties record, `caseFile.parties.list[].details` with `fromStory` (src/lib/case-system/parties/parties.ts:61,
type Party; read back by readParties, parties.ts:171). Written once, by page 1: app/builder/_flow/CaseQuestions.tsx:176 and
:188 (withStoryPartiesHeld, parties.ts:970). Unchanged.

Worked out:
- src/lib/case-system/parties/parties.ts:931 storyPartyOffers: a story-marked detail is still offered (on purpose:
  it waits for page 2's Yes). Unchanged.
- src/lib/case-system/parties/parties.ts nameBoxesOfOffer (line 1020): the name boxes an offer fills. Unchanged.
- NEW, src/lib/case-system/parties/parties.ts boxesOfOffer: the boxes one offer fills (moved here from the copy in
  app/_components/PartiesStep.tsx:218, deleted there).
- NEW, src/lib/case-system/parties/parties.ts storyLineDraws(party, offers, detail): whether one of the entry's offers
  draws this detail as its story line. The one owner of "who draws this detail on page 1".

Shown:
- app/_components/PartiesStep.tsx:461-466: the offer's story line (page 1 of the two pages), or UseSuggestion (Yes / No /
  I'm not sure) elsewhere. Unchanged: this stays the one line.
- app/_components/PartiesStep.tsx:313 box(): a held detail as "parties-detail-held" (line 322) with the story tag
  (line 324). CHANGED: a story-marked detail its offer line draws is not drawn again (storyLineDraws), unless the person
  pressed Change (storyBoxes) or is typing in it (typedHere).
- Page 2 (app/builder/_flow/CaseTogether.tsx, flow/pageTwoParties.ts), the Overview and the Case file read the record, not
  these lines: unaffected (test:saved-readings check 10 already proves each draws each line once).

Count: 1 shared file (parties.ts: boxesOfOffer moved in, storyLineDraws new), 1 page (PartiesStep.tsx: local copy deleted,
box() reads the owner), 1 suite (test:saved-readings check 11).

## How searched

- grep `storyMarked(` and `fromStory` over app/ and src/: parties.ts (8 lines) and PartiesStep.tsx:49, :306, :324; the
  only screen that reads the mark is PartiesStep.tsx.
- grep the test ids `parties-detail-held` and `parties-detail-story"` over app/ and src/: PartiesStep.tsx:322 and :462 only.
- grep `boxesOfOffer`: PartiesStep.tsx:218 (definition), :219, :223, and `const fromStory = own.flatMap(... boxesOfOffer`.
- grep `withStoryPartiesHeld`: CaseQuestions.tsx:176, :188; savedReadings/savedCase.ts:164; verifyPartiesRecord.ts:398.
- The words "from your story" on page 1's party lines come from storyNoteWithoutQuote (flow/storyNotes.ts), used at
  PartiesStep.tsx:324 and :464; no other page builds party lines with them.

## Owner

src/lib/case-system/parties/parties.ts storyLineDraws: one line per story-given detail; PartiesStep.tsx box() asks it.
