# Places: feat/own-claim-against

Round of 10 Dec 2026, Part 3.7 (second of three PRs): "page 2's own-claim question covers both: 'against the person suing you' and 'against someone else (for example a subcontractor)'. Either answer leads to the existing own-claim step (ownClaimStep.ts, Form 10A, r. 10.01(2))". The owner's 11 Dec addition: whom the claim is against offers "the person suing you" or "someone else", with name, person or company, and address, which fill Form 10A's "Defendant by Defendant's Claim" boxes. (Reading the third party from the story, "from your story, not yet confirmed", is the third PR.)

**The facts:** `ownClaimAgainst` (whom the person being sued's own claim is against: the person suing them, someone else, or both) and `ownClaim.party` (that someone else: person or company, name, address). The words are the owner's, from the round; they state no law. Rule (quoted in #784): O. Reg. 258/98, r. 10.01 (1) (a), (b), (c): a defendant may make a claim against the plaintiff, against any other person, or against both. The library already holds r. 10.01 (1) (caseEventTypes.ts:145, claimTypes.ts:428); nothing new is worded.

## Every place

Asked (1 place, before and after):
- app/builder/_flow/CaseQuestions.tsx:230-241, the yes/no own-claim question, words `OWN_CLAIM_QUESTION` (src/lib/case-system/copy/flowCopy.ts:152). Before: "Do you have your own claim against the person who sued you?" (the person suing only). After: the owner's both halves, the person suing you or someone else (for example a subcontractor).
- app/builder/_flow/CaseQuestions.tsx:243-300, after a yes, the question bank's `sc-own-claim-against` (src/lib/case-system/intake/questionBank.ts:602), a drop-down. Before: "The person who sued me", "Another person", "Both". After: "The person suing me", "Someone else (for example a subcontractor)", "Both" (same order: src/lib/case-system/forms/maps/form10A.ts `againstOf` reads them by position).
- NEW app/builder/_flow/OwnClaimPartyBoxes.tsx, on the same page, under that drop-down when the answer is someone else or both: person or company, the name (a company's name, or a person's first and last name) and the address (street, city, province, postal code). Saved as page 1's answers under the ids Form 10A already reads (form10A.ts:86 `OWN_CLAIM_PARTY_ID`, "sc-own-claim-against:kind", ":companyName", ":firstName", ":lastName", ":street", ":city", ":province", ":postalCode"). Before: nothing in app/ wrote those ids (only scripts). Not required: "Show me my case" does not wait for them; a box not given stays blank with "fill in by hand" on the form.

Labels (1 owner after):
- app/_components/PartiesStep.tsx:43-49 `LABELS` and "A person" / "A company or business" (:283, :291-292): moved to src/lib/case-system/copy/flowCopy.ts (`PARTY_DETAIL_LABELS`, `PARTY_KIND_WORDS`), read by PartiesStep and the new boxes, so a detail is labelled the same everywhere.

Read (unchanged owners):
- src/lib/case-system/caseFile/caseFile.ts:516: every page-1 answer id becomes `file.answers[id]`, so the new ids reach the forms with no new reader.
- src/lib/case-system/forms/maps/form10A.ts `againstOf`, `ownClaimPartyOf`, DEFENDANT_BOXES: unchanged in what they read (the choice words come from the question bank). NEW `ownClaimChoice(which)`: the bank's words for one answer, so the tests and samples write an answer through it and a change of wording fails nothing.
- src/lib/case-system/caseFile/factRegistry.ts:67 `OWN_CLAIM_AGAINST_OTHER` (gates `sc-own-claim-connection`): matches "someone else" and "both" already.
- app/builder/_flow/CaseTogether.tsx:254: page 2 shows Form 10A after the yes, filled from these answers.

Also changed: SITE_MAP.md (page 1's own-claim sentence).

Words that name the old wording (updated to read the question bank's choices, so a wording change is not a failure):
- scripts/verification/verifyFactMatrix.ts:72, :187-188
- scripts/verification/verifyFormMapsMore.ts:188, :916-953
- scripts/verification/verifyFormsInvariants.ts:46
- scripts/verification/verifyFormAccentedNames.ts:87
- scripts/forms/buildFormSamples.ts:88, :116, :200 and docs/forms/samples/INDEX.md:23, :61 (T2's sample answer)
- docs/acceptance/small-claims-journeys.md:383, :390 (the question the person suing never sees)
- docs/forms/facts-needed.md:269-289

Courts: Small Claims only (Form 10A, r. 10.01). Civil and Family do not ask it.

## Owner

- Whom the claim is against: page 1's answer `sc-own-claim-against`, words owned by the question bank.
- The someone else's details: page 1's answers under `OWN_CLAIM_PARTY_ID` (form10A.ts), the one id owner.
- The detail labels: flowCopy.ts `PARTY_DETAIL_LABELS`.

## How searched

- `grep -rn "OWN_CLAIM_QUESTION\|sc-own-claim-against\|OWN_CLAIM_AGAINST" app src`
- `grep -rn "Another person\|The person who sued me\|own claim against the person who sued you"` over *.ts, *.tsx, *.mjs, *.md (docs/status left out)
- `grep -rn "PERSON_OR_COMPANY\|LABELS" app/_components/PartiesStep.tsx`
- Read: CaseQuestions.tsx:140-300, caseFile.ts:505-530, form10A.ts:60-140, questionBank.ts:570-630, PartiesStep.tsx:1-64, :280-330.
