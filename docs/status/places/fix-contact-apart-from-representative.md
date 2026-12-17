# Places list: fix/contact-apart-from-representative

## The fact

On the Parties step, opening the boxes for a party's phone and email opens those boxes only. A representative's boxes open from their own link (owner's round of 15 Dec 2026, E9: "Opening the extra boxes for a party's phone and email also opened eight representative boxes: separate 'Add phone and email' from 'Add a representative'").

Cause: one link, "Add a phone number, email or representative (if you have them)" (for the person: "Add a second name or a representative"), opens one list of eleven optional boxes, `OPTIONAL` (`PartiesStep.tsx:46`): the second name, the phone, the email and the eight representative boxes.

This applies in Small Claims, to every party (the person, each other party), on either side.

## Every place

### Stored (1)

- Each party's details in the parties record (`parties.ts` `PartyDetail`): `secondName`, `phone`, `email`, and `repName` through `repEmail`. Unchanged.

### Worked out (2)

- `app/_components/PartiesStep.tsx:46` `OPTIONAL`: the one list. This becomes two groups, the contact details (second name, phone, email) and the representative's.
- `app/_components/PartiesStep.tsx:269` `optionalOpen`: whether the boxes show (a detail held, or the link pressed). This becomes one test per group.

### Shown (2)

- `app/_components/PartiesStep.tsx:313-315` (the boxes) and `:321` (the link). Two links now, each opening its own group, with the words in `src/lib/case-system/copy/flowCopy.ts:158` (`PARTY_MORE_LINKS`).
- `app/builder/_flow/OwnClaimPartyBoxes.tsx:25`: the own claim's someone else. Its optional boxes are the other name, then the phone and email (B5, B6), with no representative, so it is not changed.

Count: 1 stored, 2 worked out, 2 shown (5).

## Owner

`PartiesStep.tsx`, the one Parties step (page 1 of the Small Claims flow). The words move to `flowCopy.ts` (text by id).

## How searched

- The words on screen, `grep -rn "a phone number, email or representative\|a second name or a representative"` across src, app, tests, scripts and docs: PartiesStep.tsx:321 only.
- `grep -rn "parties-optional-open"`: `tests/browser/phone-width.spec.ts:53` (opens every link until none is left, so both links are opened) and `scripts/verification/verifyUiFaults.ts:263` (the links sit apart).
- `grep -rn "repName\|OPTIONAL"` in app/_components and app/builder: PartiesStep.tsx and OwnClaimPartyBoxes.tsx.
