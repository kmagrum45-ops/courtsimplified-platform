# Places list: Form 10A's "Defendant by Defendant's Claim" from whom the person's own claim is against; samples 10A, 1A and Family 8, 10, 13, 13.1 (Lane B, 11 Dec 2026)

## The fact

Whom the person's own claim (Form 10A, Defendant's Claim) is against. Site owner, 11 Dec 2026, replacing the 7 Dec
decision (a3): the 18 "Defendant by Defendant's Claim" boxes are filled from the person's answer. If they answer "the
person suing me", the boxes hold the case's other party. If they answer "someone else", the boxes hold the person or
company they name. Until they answer, the boxes stay blank with the reason "Whom your claim is against is not answered yet."

## Every place

**Stored (unchanged, 1).** The question already exists, and its answer is kept with the case's other answers:
- src/lib/case-system/intake/questionBank.ts:602 `sc-own-claim-against`, "Who is your own claim against?" (choices: The
  person who sued me / Another person / Both).
- Its answer is read into `file.answers` at src/lib/case-system/caseFile/caseFile.ts:472.
- The record does not hold the other person's name, kind (person or company) or address yet. Lane A builds that question
  (Part 3.7). The map reads it from the answer ids proposed in docs/forms/facts-needed.md (Form 10A section). The map's
  one reader, `ownClaimPartyOf`, is the single place to change if Lane A names them differently.

**Worked out (changed, 1).**
- src/lib/case-system/forms/maps/form10A.ts: the Defendant entries (the 18 boxes, formerly :85 to :94), now worked out by
  `againstOf` and `ownClaimPartyOf`.
- The same file: the "Additional defendant(s) listed on attached Form 1A" tick (formerly :81).

**Worked out elsewhere (unchanged, read only).** The question's other readers:
- src/lib/case-system/caseFile/factRegistry.ts:198 decides whether "how is it connected" is asked.
- src/lib/case-system/caseFile/factPlaces.ts:210, src/lib/case-system/caseFile/factsOfQuestion.ts:130 and
  src/lib/case-system/caseFile/missingFacts.ts:227.
- None of them fills a form box.

**Shown (changed, 1 copy file).** src/lib/case-system/copy/formBoxCopy.ts:20 `againstWhomNotHeld` is replaced by the
owner's sentence and two reasons, by id. 10A was its only user (`git grep againstWhomNotHeld`). The words show beside the
boxes on the forms page and in the filled PDF's list of boxes to complete (the filled PDF itself shows only values).

**Given to the AI.** None.

**Not site files.**
- scripts/forms/buildFormSamples.ts: the T2 sample answers "Another person" and names TEST Stoneline Concrete Ltd.; the
  1A, Family 8, 10, 13 and 13.1 samples use the owner's TEST names.
- docs/forms/samples/ and its INDEX.md.
- docs/forms/facts-needed.md.

**Count:** 1 map changed (form10A.ts), 1 copy entry replaced by 3 (formBoxCopy.ts), 0 other readers changed.

## How searched

- `git grep -n "sc-own-claim-against\|ownClaimAgainst" -- src app`: questionBank, caseFile, factRegistry, factPlaces,
  factsOfQuestion, missingFacts, factMeanings, flowCopy, factRecord, factTypes. Only the 10A map fills a form box.
- `git grep -n -i "claim is against" -- src app`: the 10A map, formBoxCopy.ts:20, factMeanings/factRegistry/flowCopy
  (the question's own words), and the claim types' legal text (unrelated).
- `git grep -n "againstWhomNotHeld"`: form10A.ts:57 only.
- `git grep -n "Defendant by Defendant's Claim\|otherPartyOf" -- src/lib/case-system/forms`: the 10A map only.

## Owner

src/lib/case-system/forms/maps/form10A.ts owns the 10A boxes. The question's answer is the question bank's
(`sc-own-claim-against`). scripts/forms/buildFormSamples.ts owns the samples.
