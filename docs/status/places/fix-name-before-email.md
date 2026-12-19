# Places: the person's name boxes come before the account-email question (E1)

## The fact

When page 1's Parties step offers the account's sign-in email ("Email address: ... From your account: is this you?").
Site owner, round of 18 Dec 2026, E1: "name boxes before the account-email question". Live run 50501194441, TT1-05/06:
Plaintiff 1 (you) showed "a person or a company?", the address boxes, then the account-email offer, and no name box,
because the name boxes are drawn only once the kind is chosen (first and last name, or the company's name).

Courts: Small Claims page 1 (the Parties step is Small Claims only), the person suing and the person sued: the
person's own entry.

## Every place

Stored: the person's yes writes `details.email` on their own entry; No adds `ACCOUNT_OFFER_KEY` to `declined`
(parties.ts). Unchanged.

Worked out (1 owner, unchanged): `src/lib/case-system/parties/parties.ts:328 accountEmailToOffer` decides whether
there is an offer (an account email, the entry holds none, not "not sure", not declined).

Shown (1 file, 2 spots):
- `app/_components/PartiesStep.tsx:332` the offer (`parties-account-yes` / `-no`): now drawn only once the person's own
  entry has its kind (`party.kind`), so its name boxes (`:328`, drawn once the kind is known) come first.
- `app/_components/PartiesStep.tsx:207` the email box stays hidden while an offer is waiting (unchanged), so before the
  kind is chosen no email question shows at all, and the box never flips into the offer.

## How searched

- `git grep "parties-account\|accountEmailToOffer\|ACCOUNT_OFFER_KEY"` over tests, scripts, src, app: PartiesStep.tsx
  (3 lines), parties.ts:324/328/476, verifyFactMatrix.ts:162-166, verifyScFlowCore.ts:511-520,
  verifySuggestionsOffered.ts:205, suggestionCopy.ts:18. No live spec presses the account offer.
- Words: "From your account" (`FROM_YOUR_ACCOUNT`) is drawn only at PartiesStep.tsx:332.

## Owner

`app/_components/PartiesStep.tsx`, the offer's one condition; whether there is an offer stays with
`parties.ts accountEmailToOffer`.
