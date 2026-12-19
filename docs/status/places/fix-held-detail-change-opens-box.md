# Places list: fix/held-detail-change-opens-box

## The fact

Pressing "Change" beside a held party detail on page 1's Parties step (round of 18 Dec 2026, E1: "Province 'Change'
opens a box") opens that detail's box, typeable, with the cursor in it. Small Claims, Civil and Family (the one Parties
step); the person bringing the case and the person sued.

## Every place

Stored (1): `party.details[detail]` in the parties record (`src/lib/case-system/parties/parties.ts:33 Party`); a city and
province from the home page are read each time (`withStartLocation`, parties.ts:375, `heldElsewhere`), never saved.
Unchanged.

Worked out (1): `detailStatus` (parties.ts:109): "known" draws the held line with Change. Unchanged.

Shown with a Change (1, the change):
- `app/_components/PartiesStep.tsx:217`: the held line's Change. It set the box open but left the focus on the button it
  took away, so nothing in the entry held the focus. It now puts the cursor in the box it opens, as a person expects,
  which also keeps the entry open (leftEntry, PartiesStep.tsx:124, folds an entry with no focus in it).

No other page draws a held party detail with its own Change: page 2, the case page and the Case file link to page 1.

## Owner

`PartiesStep.tsx box()` is the one place a party detail is drawn on page 1, held or asked.

## How searched

- `grep -rn "parties-detail-held\|parties-detail-change" app src`: PartiesStep.tsx only.
- `grep -rn "parties-detail-change" tests scripts`: harness/partiesDriver.ts:25, :52 and matrix/matrixJourney.ts:138
  press it and then type in the box, which this keeps working.
- Words on screen: "Province" (flowCopy.ts:145 PARTY detail labels) and "Change" in PartiesStep.tsx.

## Checks

- `test:held-detail-change`: the Change handler opens the box and focuses it.
- Journeys spec: an (E1) row on page 1 presses Change on the person's own province and checks the box is there, typeable,
  with the cursor in it.
