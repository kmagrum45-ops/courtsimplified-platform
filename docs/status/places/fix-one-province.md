# Places: a party's province, one picker, one stored value, printed one way (owner's fix list of 22 Dec 2026, item 7)

## The fact

Site owner, 22 Dec 2026, item 7: "Province: one picker, one stored value, printed the same way for every party on every
form." Seen on T5's run 50957001914: the person's province showed "ON" (held from the start city, parties.ts
withStartLocation) and Natalie's "Ontario" (the story reading keeps the words as written, readingStated.ts), and both were
printed that way on Form 7A.

The fact is a party's or a person's address province (`details.province`, `details.repProvince`, the own-claim party's
`sc-own-claim-against:province` answer). Not the case's court location (`location.province`, always "Ontario", the home
page's one-option picker): that is where the case is heard, not anyone's address, and is unchanged.

The one stored value: the two-letter code Canada Post writes in an address ("ON", "QC", "BC" ...), for the 13 provinces
and territories, from any way an address writes one ("Ontario", "Ont.", "Que.", "Québec", "B.C."). A place outside
Canada is kept as written. Why the code and not the name: it is what the code reader already stored, what the forms'
province and "municipality & province" boxes are sized and checked for (test:form-text-fit, test:form-maps-more), and the
way an address is written in Canada.

A rule for every court and both sides: the parties record is the one record for all three courts.

## Every place

The one owner (new): `src/lib/case-system/parties/province.ts` — `provinceCode` (moved from parties.ts:274, where it was
private), `PROVINCES` (the 13, code and name, the picker's list), `isProvinceWord`, `isOntario`.

Where it is stored (3):
- `parties.list[*].details.province` and `.repProvince` (the case file's parties record): read and checked by
  `parties.ts readParties` (:120), the one reader every save (app/api/cases/facts/route.ts:68, app/_components/caseWrite.ts:119)
  and every read (caseFile.ts:699 caseFileOf, caseTitle.ts:51, requestNames.ts:158) goes through. **Now stores and returns the
  code.**
- `parties.people[*].details.province` (witnesses, experts, contacts): `parties.ts readPeople`. **Now the code.**
- the own-claim party's answer `sc-own-claim-against:province` (page 1, OwnClaimPartyBoxes.tsx): read by
  `ownClaimParty.ts heldOwnClaimPartyDetails` (:61), `ownClaimAgainstOf` (:84) and `form10A.ts ownClaimPartyOf` (:93).
  **Each reads it through provinceCode.**

Where it is worked out (8):
- `parties.ts addressIn` (:283): an address in the story, already the code.
- `parties.ts provinceAnsweredForStartCity` (:480): already the code.
- `parties.ts withStartLocation` (:505): "ON", already the code.
- `parties.ts storyPartyOffers` (:670), the city's province: "ON", already the code.
- `parties.ts startConflicts` (:754): compared by code, now through province.ts.
- `readingStated.ts` (:831), a witness's or expert's province read by the AI: **was kept as written ("Ontario"); now the code.**
  `PROVINCE_WORD` (:765), the reading's check that a value is a province: **deleted, now province.ts isProvinceWord.**
- `otherPartySuggestion.ts readPartyDetails` (:62): the AI reading's `yourProvince` / `otherPartyProvince`, offered on the
  Parties step: **was as written; now the code.**
- `oldParties.ts` (:36): an older case's `yourProvince` box: **now the code.**
- `otherParty.ts` (:121) and `ownClaimParty.ts` (:76): "outside Ontario" (service lines): **their own Ontario patterns
  deleted, now province.ts isOntario.**

Where it is shown (printed) (10):
- `forms/partyBoxes.ts` (:45, :53): every Small Claims form's province boxes (7A, 9A, 10A, 11B, 11.2A, 15A, 1A, 20C, 20D,
  20E): read the stored code; **now through provinceCode**, so a value from any older source prints the same way.
- `forms/formContext.ts addressLine` (:18): the one-line address on forms (Family 6, 13A, party blocks, signer, enforcement)
  and on screens (storyLines.ts:186, recordDrafts.ts:79/191/362, OtherPartySuggestion.tsx:155, CaseTogether.tsx):
  **through provinceCode.**
- `forms/familyPartyBoxes.ts municipalityAndProvince` (:63): Family "municipality & province": **through provinceCode.**
- `parties.ts personAddress` (:106): a witness's or expert's address line (case file, drafts): **through provinceCode.**
- `app/_components/PartiesStep.tsx` (:282 box, :426): the province box and the representative's province: **was a text box;
  now ProvincePicker.** The held line shows the stored code.
- `app/_components/CasePeople.tsx` (:52 box): a witness's or expert's province: **was a text box; now ProvincePicker.**
- `app/builder/_flow/OwnClaimPartyBoxes.tsx` (:47 input): the someone else's province: **was a text box; now ProvincePicker.**
- `app/builder/_flow/CaseTogether.tsx` (:68): the story's address offers, in order: shows offer values (the code).
- `app/_components/OtherPartySuggestion.tsx` (:155): the held address (addressLine).
- the case file's own-claim lines (storyLines.ts:185, heldOwnClaimPartyDetails).

The one picker (new): `app/_components/ProvincePicker.tsx` — a list of the 13 by name (stored as the code) and "Outside
Canada", which opens a box for the place as written. Used by the three boxes above; no other province box exists
(searched: every `<input` and `<select` beside "province").

Given to the AI: the reading prompt asks for `yourProvince` / `otherPartyProvince` and a person's `province` as written
(understandCase.ts:241, :545); the answer is turned into the code where it is read (above), never shown as written.

## Owner

`src/lib/case-system/parties/province.ts`. Guard: `npm run test:one-province` (new) — every way of writing a province
gives its code; readParties turns a saved "Ontario" into "ON"; a reading's "Ontario" is offered as "ON"; every form box
and address line prints the code; no other file holds a province list or an Ontario pattern; each province box on the
three screens is the picker.

## How searched

`grep -rniE "province" app src` (123 files) narrowed to field reads and writes:
`grep -rnE "\.province\b|province:|\"province\"|provinceCode|PROVINCE" app src`; the owning function's callers
(`provinceCode`, `readParties(`, `addressLine`, `personAddress`, `municipalityAndProvince`, `heldOwnClaimPartyDetails`);
the Ontario patterns (`grep -rn "const ONTARIO"`); the boxes people type into (`<input` and `<select` in PartiesStep,
CasePeople, OwnClaimPartyBoxes); the words on screen ("Province", "Your province", "Representative's province").
