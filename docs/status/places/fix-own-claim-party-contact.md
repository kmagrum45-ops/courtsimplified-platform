# Places: the phone and email of the someone else in the person's own claim (round of 15 Dec 2026, B6)

## The fact

The phone number, email address and other name of the party the person being sued names as the one their own claim is
against, when it is someone else (T2: TEST Stoneline Concrete Ltd.): page 1's answers under Form 10A's ids
(`sc-own-claim-against:phone`, `:email`, `:alsoKnownAs`).

What the owner saw (Chrome test, 15 Dec 2026): the "someone else" party (T2: Stoneline) gets no phone and email boxes,
unlike the other parties. Owner's order (B6): give it phone and email boxes like other parties; Form 10A fills them.

## Where it is stored

- Page 1's answers, under `src/lib/case-system/forms/maps/form10A.ts` `OWN_CLAIM_PARTY_ID` ("sc-own-claim-against:") plus
  the detail (form10A.ts:87), saved by page 1's one save (CaseQuestions.tsx `type`). The person's name and address for it
  are already saved there; phone, email and other name were never asked.

## Where it is worked out

- src/lib/case-system/forms/maps/form10A.ts:88-97 `ownClaimPartyOf`: reads EVERY party detail under those ids
  (`PARTY_DETAILS`), phone and email included; Form 10A's "Defendant by Defendant's Claim" boxes then fill from it
  (form10A.ts:105-135, `NAMED` through `partyBoxes`: "Phone Number - Defendant", "Email address - Defendant", "Also known
  as - Defendant"). Unchanged: already reads them.
- src/lib/case-system/parties/ownClaimParty.ts:56,72: the story's name offer (name and kind only). Unchanged.

## Every place

Asked (1):
1. app/builder/_flow/OwnClaimPartyBoxes.tsx:23 (`type Detail`), :85-86 (the boxes drawn: name, then the address): no
   phone, email or other name. FIXED: the other name after the name (B5's label, "Business name or other name they use
   (if any)"), then the address, then "Phone number" and "Email address" (the Parties step's labels,
   flowCopy.ts PARTY_DETAIL_LABELS), each optional as on the Parties step.

Filled from it (1): Form 10A's "Defendant by Defendant's Claim" phone, email and also-known-as boxes (form10A.ts:107,
through `ownClaimPartyOf`). Unchanged.

## Owner

Page 1's answers under form10A.ts `OWN_CLAIM_PARTY_ID`, read by `ownClaimPartyOf`.

## Checks

- `test:form-maps` check 10 extended: the boxes ask phone, email and other name, and each fills its Form 10A Defendant
  box (read from the component's `type Detail` and the boxes it draws). Sabotage: phone dropped from the boxes.
- Live (tests/browser/acceptance/evidence-live.spec.ts, T2): her own claim is seeded as against someone else, TEST Stoneline
  Concrete Ltd. (a company); on page 1 she types its phone and email in the boxes under the question, as a person does; the
  answers are saved; on the Forms tab, Form 10A is offered and its "Phone Number - Defendant" and "Email address - Defendant"
  boxes show them.

## How searched

- grep `OWN_CLAIM_PARTY_ID`, `sc-own-claim-against:` in app/, src/ and scripts/ (every place the ids are written or read).
- grep `OwnClaimPartyBoxes` (its one caller, CaseQuestions.tsx).
- Read form10A.ts's Defendant boxes (which details fill) and OwnClaimPartyBoxes.tsx's boxes (which are asked).
