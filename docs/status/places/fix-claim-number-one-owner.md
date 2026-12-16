# Places: the claim number (round of 15 Dec 2026, B2)

## The fact

The claim number (the court file number) of a Small Claims case: the number the clerk gave the claim when it was issued.
The published stage answers quote O. Reg. 258/98 (src/lib/content-library/published/stageAnswers.published.json): "On
receiving the defendant's claim, the clerk shall immediately issue it by dating, signing and sealing it, shall assign it
the same court file number as the plaintiff's claim and shall file it in the court file." So one number fills every form
of the case, Form 10A's included.

What the owner saw (Chrome test, 15 Dec 2026): T2's documents C1, C6 and C7 all show TEST-SC-26-0822, but no form could
fill it. Nothing asked for it: every Small Claims form map gives its claim-number boxes a fixed blank ("not held in the
case record yet").

Owner's order (B2): ask it once ("The claim number on the claim you were served with"), read it from an uploaded claim
as a suggestion when present, save it through the one owner, and fill every form's claim-number boxes.

## Where it is stored

- Today, nowhere in the Small Claims flow. The case file lists the fact (`courtFileNumber`,
  src/lib/case-system/caseFile/factRecord.ts:46; factRegistry.ts:86 "once something is filed, or the person is
  responding"; factTypes.ts:68), but no Small Claims question asks it (factPlaces.ts:160 lists the Civil chat's only).
- From this change: the page-1 answer to the new question `sc-claim-number` (the person served) or
  `sc-claim-number-issued` (the person suing, once the claim is issued), saved as every page-1 answer is (the case file's
  `answers`, caseFile.ts:476).
- Old copies read but never written: `extra.claimNumber` (caseRecord.ts:170, the deleted SmallClaimsIntake; nothing
  writes it since 2 Dec 2026). DELETED here. Civil keeps its own form field (`civil.courtFileNumber`, CivilIntake.tsx) for
  Civil cases.

## Where it is worked out

- NEW, the one owner: `claimNumberOf` (src/lib/case-system/caseFile/claimNumber.ts): the answer to either question; "not
  sure" is held as not known.
- NEW: `claimNumberIn` (same file): the number a court document's own text gives after "Claim No." / "Claim Number" /
  "Court File No.", read by code from a document that is a court document (its type, or its text naming a Small Claims
  claim), never from an insurance or other "claim number".

## Every place

Asked (1):
1. Page 1's questions (app/builder/_flow/CaseQuestions.tsx:276-300), through FLOW_QUESTIONS
   (src/lib/case-system/caseFile/missingFacts.ts:199): NEW entry, `courtFileNumber` asked by `sc-claim-number`, and by
   `sc-claim-number-issued` for the person suing. The suggestion read from an uploaded court document shows under the
   box with the one control (UseSuggestion: "Yes: <number>", "No, that's not right", "I'm not sure"), noted "From your
   documents, not yet confirmed: <exhibit and label>: it says ..."; nothing is saved until the person says Yes or types
   it (CLAUDE.md s. 4).

Shown (3):
2. Page 2 "Your case, together" and the case page's answer lines (FLOW_ANSWER_LABELS,
   src/lib/case-system/copy/flowCopy.ts:31): NEW label "Claim number".
3. The exhibit book's cover, "Court File No." (src/lib/case-workspace/exhibitBook.ts:220, from
   app/api/workspace/exhibit-book/route.ts:169 `record.courtFileNumber`): reads the owner for a Small Claims case.
4. Every Small Claims form's claim-number boxes, through the NEW shared box `claimNumberBox`
   (src/lib/case-system/forms/mapHelpers.ts). Each map's own fixed blank and its `CLAIM_NUMBER` words are deleted:
   form10A.ts:52,62,152,175,177; form11A.ts:20,24,40; form11B.ts:26,34,51; form11_2A.ts:26,37,54; form11_3A.ts:25,44;
   form13A.ts:23,27,66; form14A.ts:38; form14D.ts:20,41; form15A.ts:23,31,48; form15B.ts:19,24,40; form18A.ts:22,27,43;
   form1A.ts:63; form1B.ts:25,32,56; form1C.ts:24,29,45; form20C.ts:23,30,45; form20D.ts:17,24,39; form20E.ts:22,28,43;
   form20H.ts:25,30,47; form20L.ts:23,26,42; form20M.ts:22,28,44; form20P.ts:22,31,47; form20R.ts:27,30,46;
   form8A.ts:17,22,47; form9A.ts:39,40,95,114,135; form9B.ts:23,31,49 (25 maps), and offerBoxes.ts:22,31 (Forms 14A, 14B
   and 14C): 27 maps in all, as test:court-office-one-owner check 3b counts them.
   Kept as it is: form7A.ts:39,54-56, "For the court office." The Plaintiff's Claim is filed before it has a number (the
   clerk assigns it on issue).

The site files this branch changes, by full path (each named above):
src/lib/case-system/caseFile/claimNumber.ts (new, the owner), src/lib/case-system/intake/questionBank.ts (the two
questions), src/lib/case-system/caseFile/missingFacts.ts, src/lib/case-system/caseFile/factsOfQuestion.ts,
src/lib/case-system/caseFile/factPlaces.ts, src/lib/case-system/caseFile/flowAnswers.ts,
src/lib/case-system/copy/flowCopy.ts, src/lib/case-system/caseRecord.ts, src/lib/case-system/forms/mapHelpers.ts,
app/builder/_flow/CaseQuestions.tsx, app/builder/_flow/ClaimNumberSuggestions.tsx (new),
app/api/workspace/organisation/route.ts (the claim-number view), app/api/workspace/exhibit-book/route.ts, and the maps
src/lib/case-system/forms/maps/form10A.ts, src/lib/case-system/forms/maps/form11A.ts,
src/lib/case-system/forms/maps/form11B.ts, src/lib/case-system/forms/maps/form11_2A.ts,
src/lib/case-system/forms/maps/form11_3A.ts, src/lib/case-system/forms/maps/form13A.ts,
src/lib/case-system/forms/maps/form14A.ts, src/lib/case-system/forms/maps/form14D.ts,
src/lib/case-system/forms/maps/form15A.ts, src/lib/case-system/forms/maps/form15B.ts,
src/lib/case-system/forms/maps/form18A.ts, src/lib/case-system/forms/maps/form1A.ts,
src/lib/case-system/forms/maps/form1B.ts, src/lib/case-system/forms/maps/form1C.ts,
src/lib/case-system/forms/maps/form20C.ts, src/lib/case-system/forms/maps/form20D.ts,
src/lib/case-system/forms/maps/form20E.ts, src/lib/case-system/forms/maps/form20H.ts,
src/lib/case-system/forms/maps/form20L.ts, src/lib/case-system/forms/maps/form20M.ts,
src/lib/case-system/forms/maps/form20P.ts, src/lib/case-system/forms/maps/form20R.ts,
src/lib/case-system/forms/maps/form8A.ts, src/lib/case-system/forms/maps/form9A.ts,
src/lib/case-system/forms/maps/form9B.ts, and src/lib/case-system/forms/maps/offerBoxes.ts (Forms 14A, 14B and 14C's
shared boxes, offerBoxes.ts:22,31: found after the first count; 27 maps fill through the shared box in all).

Not changed, and why:
- app/api/generate-form/route.ts:652-656 and app/admin/pdf-field-mapper/page.tsx:43: the older Civil form route and the
  admin mapper, not the Small Claims forms (the Forms page fills through the form maps).
- src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts:101,319,391 and app/api/small-claims/analyze/route.ts:120:
  the old Small Claims engine, which the owner retired (12 Dec 2026); its route is not reached by the two pages.
- app/builder/_components/CivilIntake.tsx, guidedFields.ts:296, civilIntakeCanonicalAdapter.ts: Civil's own form field.

## Owner

`claimNumberOf` (src/lib/case-system/caseFile/claimNumber.ts), through `claimNumberBox` on every form.

## Checks

- `test:court-office-one-owner` gets check 3b: every Small Claims map in `FORM_MAPS` with a claim-number box (found by
  its box name) fills it with the held number, and leaves it blank with a reason when none is held. Sabotage: one map's
  old fixed blank put back fails it.
- The reader: a number read from a court document's "Claim No." line; none from an insurance document's "Claim number".
- Live: T2's Form 10A and 13A show her claim number on the Forms page (small-claims-journeys.spec.ts).

## How searched

- grep `courtFileNumber`, `claimNumber`, `CLAIM_NUMBER`, `claimNumberNotHeld` in app/ and src/ (every reader and writer).
- grep the words on screen and on the forms: `Claim No`, `Claim Number`, `Court File No`, `claim number`.
- grep `sc-court-office` to follow how a page-1 court answer reaches the forms (the same path).
- Read the published stage answers for the rule on the defendant's claim's number (above).
