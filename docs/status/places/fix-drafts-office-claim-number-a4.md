# Places: the court office, the claim number and the own claim's party in the court-form drafts (A4)

## The fact

What the Drafts tab's court-form drafts say about three held facts: the court office (Form 7A draft), and the claim
number and the full details of the party the person's own claim is against (Form 10A draft). Site owner, round of 18 Dec
2026, A4: "10A draft: Stoneline's full details (address, phone, email) and the claim number. Form 7A draft: add the court
office part."

Courts: Small Claims (Form 7A, the person suing; Form 10A, the person sued). Civil and Family drafts are not these.

## Every place

Stored: the case file (one owner each, unchanged):
- the court office: `src/lib/case-system/caseFile/courtCity.ts:95` courtOfficeOf, `:115` heldSmallClaimsOffice (the
  office's address and phone from the courts' own location page);
- the claim number: `src/lib/case-system/caseFile/claimNumber.ts:32` claimNumberOf;
- the own claim's party: `src/lib/case-system/forms/maps/form10A.ts:92` ownClaimPartyOf (page 1's own-claim party boxes).

Worked out and shown (1 file, the drafts' one builder):
- `src/lib/case-system/drafts/recordDrafts.ts:146` claimDraftOfRecord: new "Court office" part (name, address, phone, as
  Form 7A's court boxes fill them; not chosen: FORM_BOX_WHY.courtOfficeNotChosen, the boxes' own words).
- `src/lib/case-system/drafts/recordDrafts.ts:162` ownClaimPartyLine: the saved party's address, phone and email under
  its name, the lines every party in a draft gets (`:71` partyLines, sharing one contact-lines helper).
- `src/lib/case-system/drafts/recordDrafts.ts:204` ownClaimDraftOfRecord: new "Claim number" part (claimNumberOf; not held:
  FORM_BOX_WHY.claimNumberNotHeld).

Shown on: `app/cases/[id]/drafts/page.tsx:262-265` and `:383` (the Drafts tab; no change there).

## Owner

recordDrafts.ts builds every draft; each fact is read from its one owner above, never copied.

## How searched

- `git grep "claimDraftOfRecord\|ownClaimDraftOfRecord\|witnessListDraftOfRecord"` over app, src, scripts: the drafts page
  and three suites (verifyDraftsFromRecord.ts, verifyEvidenceRecord.ts).
- `git grep "courtOfficeOf\|heldSmallClaimsOffice\|claimNumberOf"` in src/lib/case-system/drafts: none before this change.
- The words on screen ("Draft Defendant’s Claim (Form 10A)", "Draft Plaintiff’s Claim (Form 7A)"): recordDrafts.ts only.
