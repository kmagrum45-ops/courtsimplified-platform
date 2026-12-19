# Places: "No, that's not right" on a suggested name opens it filled for editing (E1)

## The fact

What page 1's Parties step does with a story's suggested name after "No, that's not right". Site owner, round of 18 Dec
2026, E1: "'No, that's not right' on a suggested name opens it filled for editing (T2's Stoneline name vanished)". No
only declined the offer (`withOfferDeclined`): the offer went away and the name boxes opened empty (or, with no kind
held, only "a person or a company?" showed), so the person had to retype a name the story had given, to fix one letter.

Courts: Small Claims page 1 (the Parties step), the person suing and the person sued; any party a story name is
offered for.

## Every place

Stored (unchanged): No keeps the offer's key in `declined` (`src/lib/case-system/parties/parties.ts:594 withOfferDeclined`), so it is never offered
again. The suggested name is NOT saved by No: it is put in the box as a draft the person edits; it is saved only when
they change it (`give` on leaving the box), and leaving it unchanged saves nothing (CLAUDE.md s. 4).

Worked out / shown (1 file):
- `src/lib/case-system/parties/parties.ts:603 nameBoxesOfOffer` (new, pure): the boxes a declined name opens with.
- `app/_components/PartiesStep.tsx:187 declineOffer`: for a name offer (`fullName`, `companyName`, `firstName`, `lastName`)
  of a party on the step (the party it is for, or the blank other party it is drawn in), the boxes are filled with it as
  drafts (a person's whole name split as `withNameParts` splits it: the last word the last name), remembered as declined
  (`declinedNames`), and the cursor goes into the first box. A kind the offer brought, the party holding none, is kept as
  the story's (`kindFrom`, shown "From your story" with Change), so the name boxes, drawn once the kind is known, show.
- `app/_components/PartiesStep.tsx:282` the box's onBlur: a draft equal to the declined suggestion is not saved and stays in its
  box; a changed one is saved as before.

## How searched

- `grep "declineOffer\|withOfferDeclined\|parties-offer-no"` in app/, src/, tests/: PartiesStep.tsx:179 (the only
  caller on page 1), parties.ts:594, OtherPartySuggestion.tsx (pages 2, case page, Forms page: its No keeps no box
  there, not this item), the live specs.
- The box's save: PartiesStep.tsx box onBlur (`give` when typed differs from held).

## Owner

`app/_components/PartiesStep.tsx declineOffer`, with the record change still `parties.ts withOfferDeclined`.
