# Places list: the owner's round of 25 Dec 2026 (branch fix/owner-round-25dec)

The owner's live Chrome test of T5 on d44bf9b7 (13 items), plus fix 1 of the same day ("that day" takes the date just
mentioned). Each item is a rule for every story and court, proved on the free checks (no paid run).

## The fact

One fact per item:

1. "Your story" holds the person's story, every sentence.
2. Page 1 opens at its top after "Continue with Small Claims".
3. Every amount claimed sits under a checklist item. The vehicle-repair kind gains its careless-work item.
4. Each piece of confirmed evidence is linked to the item it proves, and the person can move it.
5. The preparation bar counts a piece of evidence as done only when a file is uploaded for it.
6. The drafted reasons:
   - (a) the difference is explained on the calculation line;
   - (b) a charge comes before what was done;
   - (c) a day's events, with the witness, are one paragraph;
   - (d) a day is written once per paragraph.
7. The drafted reasons are offered first.
8. The affidavit outline says the day once, and lists the evidence held as "(not uploaded yet)".
9. Each fact is shown once: an expert's business with the expert, and the demand letter in the events only.
10. Page 1:
    - the intro shows only when something is asked;
    - city and province carry the story tag;
    - the other-name label changes.
11. The Overview is grouped like page 2.
12. Forms: the over-18 note, and box counts without court-office boxes.
13. Fix 1: "that day", "the same day" and "that afternoon" take the date written before them.

## Every place

The places count is 65. Each place is listed by item, with what it does there.

**Item 1**
- [src/lib/case-system/forms/formContext.ts:47](src/lib/case-system/forms/formContext.ts#L47): `storyAsWrittenOf`, the one owner.
- [src/lib/case-system/forms/formMap.ts](src/lib/case-system/forms/formMap.ts): `FormContext.storyAsWritten`.
- [src/lib/case-system/drafts/recordDrafts.ts:345](src/lib/case-system/drafts/recordDrafts.ts#L345): `yourStoryOfRecord`, its "What happened" section.

**Item 2**
- [app/builder/_flow/CaseQuestions.tsx:110](app/builder/_flow/CaseQuestions.tsx#L110): scrolls the page's own section, and the focus does not scroll.
- [tests/browser/flow-step-top.spec.ts](tests/browser/flow-step-top.spec.ts): CI's browser check, which measures where the page's section top sits.

**Item 3**
- [src/lib/case-system/intake/claimTypes.ts:3001](src/lib/case-system/intake/claimTypes.ts#L3001): the `repair-work-quality` element.
- [docs/sources/catalogue-verification.json](docs/sources/catalogue-verification.json): its record, with quotes and a fingerprint.
- [src/lib/case-system/caseFile/amounts.ts:106](src/lib/case-system/caseFile/amounts.ts#L106): `differenceOf`, and `withNotes` (the bracket notes).
- [src/lib/case-system/results/evidenceCovers.ts:141](src/lib/case-system/results/evidenceCovers.ts#L141): `partsUnderOf`.
- [src/lib/case-system/results/scResults.ts:382](src/lib/case-system/results/scResults.ts#L382): `amountsClaimed` per element.
- [app/builder/_flow/ResultsBlocks.tsx:144](app/builder/_flow/ResultsBlocks.tsx#L144): drawn under the checklist item.
- [scripts/verification/evidenceLinksNoAmountItem.json:2](scripts/verification/evidenceLinksNoAmountItem.json#L2): 97 kinds with no amount item, a shrink-only list.

**Item 4**
- [src/lib/case-system/results/evidenceCovers.ts:109](src/lib/case-system/results/evidenceCovers.ts#L109): `evidenceLinksOf`, the one owner.
- [src/lib/case-system/evidence/evidenceItemLinks.ts:81](src/lib/case-system/evidence/evidenceItemLinks.ts#L81): `flowWithEvidenceItems`, the one writer.
- [src/lib/case-system/caseFile/caseFile.ts:188](src/lib/case-system/caseFile/caseFile.ts#L188): `evidenceItemLinks`, read once.
- [src/lib/case-system/caseFile/fieldFacts.ts](src/lib/case-system/caseFile/fieldFacts.ts): `flow.evidenceItems`, registered.
- [src/lib/case-system/caseFile/factSave.ts:74](src/lib/case-system/caseFile/factSave.ts#L74): the save.
- [app/api/cases/facts/route.ts:93](app/api/cases/facts/route.ts#L93): the route. It refuses a badly formed change and checks every document is the person's own.
- [src/lib/case-system/results/scResults.ts:382](src/lib/case-system/results/scResults.ts#L382): `evidenceLinks`, `linkTargets` and `covered`.
- [app/cases/_components/EvidenceItems.tsx:83](app/cases/_components/EvidenceItems.tsx#L83): "Shows:" with Change.
- [app/cases/[id]/documents/page.tsx:26](app/cases/[id]/documents/page.tsx#L26): the Documents page.
- [app/builder/_flow/ResultsBlocks.tsx:144](app/builder/_flow/ResultsBlocks.tsx#L144): every covered item, listed.

**Item 5**
- [src/lib/case-system/caseReview/caseCheck.ts:171](src/lib/case-system/caseReview/caseCheck.ts#L171): `evidencePiece`, the one owner of the bar.
- [src/lib/case-system/caseReview/caseCheckOfCase.ts:73](src/lib/case-system/caseReview/caseCheckOfCase.ts#L73): passes the pieces, with only the uploads the case still holds.
- [src/lib/case-system/results/evidenceCovers.ts:68](src/lib/case-system/results/evidenceCovers.ts#L68): `uploadableEvidenceOf`. A witness is a person, never something to upload.
- [src/lib/case-system/evidence/evidenceItemLinks.ts:99](src/lib/case-system/evidence/evidenceItemLinks.ts#L99): `uploadLinksOf`. An upload joins its item's documents.

**Item 6**
- [src/lib/case-system/forms/claimReasons.ts:226](src/lib/case-system/forms/claimReasons.ts#L226): the calculation line (a).
- [src/lib/case-system/forms/reasonsDraft.ts:278](src/lib/case-system/forms/reasonsDraft.ts#L278): the phase order (b).
- [src/lib/case-system/forms/reasonsDraft.ts](src/lib/case-system/forms/reasonsDraft.ts), `inDateOrder`: joins same-day paragraphs (c).
- [src/lib/case-system/forms/reasonsDraft.ts:313](src/lib/case-system/forms/reasonsDraft.ts#L313): `withoutRepeatedDays` (d).
- [src/lib/case-system/intelligence/reasonsDraftModel.ts:40](src/lib/case-system/intelligence/reasonsDraftModel.ts#L40): the model told the same rules.

**Item 7**
- [app/_components/ReasonsDraft.tsx:82](app/_components/ReasonsDraft.tsx#L82): asked for as the form opens, with "Use these reasons" as the main button.
- [app/_components/FillFromCase.tsx:64](app/_components/FillFromCase.tsx#L64): `FilledFormFromCase`, used by both openers (the button and the Forms tab's CaseFormLines).
- [app/_components/FilledForm.tsx:117](app/_components/FilledForm.tsx#L117): the line above the download.
- [app/_components/FilledForm7A.tsx](app/_components/FilledForm7A.tsx): passes the line through.

**Item 8**
- [src/lib/case-system/drafts/caseDrafts.ts:263](src/lib/case-system/drafts/caseDrafts.ts#L263): `withoutLeadingDay`.
- [src/lib/case-system/drafts/recordDrafts.ts:410](src/lib/case-system/drafts/recordDrafts.ts#L410): the documents list.

**Dates (items 6(d) and 8)**
- [src/lib/case-system/dates.ts:369](src/lib/case-system/dates.ts#L369): `courtDaysIn`.
- [src/lib/case-system/dates.ts:378](src/lib/case-system/dates.ts#L378): `withoutOpeningDay`, the one reader of a sentence's opening day, used by withoutLeadingDay (affidavit outline) and withoutRepeatedDays (drafted reasons).

**Item 9**
- [src/lib/case-system/caseFile/readingStated.ts:1025](src/lib/case-system/caseFile/readingStated.ts#L1025): `checkedPeople`, an organisation shown once.
- [src/lib/case-system/caseFile/settlementOnce.ts:20](src/lib/case-system/caseFile/settlementOnce.ts#L20): `settlementToldByEvents`, the one owner.
- [src/lib/case-system/flow/reviewLines.ts:121](src/lib/case-system/flow/reviewLines.ts#L121): page 2.
- [src/lib/case-system/caseFile/storyLines.ts:136](src/lib/case-system/caseFile/storyLines.ts#L136): the Overview and the Case file.

**Item 10**
- [app/builder/_flow/CaseQuestions.tsx:284](app/builder/_flow/CaseQuestions.tsx#L284): the intro line.
- [src/lib/case-system/caseFile/storyOwnDetail.ts:13](src/lib/case-system/caseFile/storyOwnDetail.ts#L13): `storyGivesOwnDetail`, the one owner (the read fact from READ_FACT_DETAILS, the value from storyReadOf).
- [app/_components/PartiesStep.tsx:288](app/_components/PartiesStep.tsx#L288): the story tag on the held city and province, asked of storyGivesOwnDetail.
- [src/lib/case-system/copy/flowCopy.ts:285](src/lib/case-system/copy/flowCopy.ts#L285): `ALSO_KNOWN_AS_LABEL.you`. It is read by PartiesStep.tsx:74 and by storyLines.ts:268 (the Overview).
- [tests/browser/acceptance/small-claims-journeys.spec.ts:439](tests/browser/acceptance/small-claims-journeys.spec.ts#L439): the message words.

**Item 11**
- [src/lib/case-system/flow/reviewLines.ts:80](src/lib/case-system/flow/reviewLines.ts#L80): `caseFileGroupOf`, the one owner.
- [app/cases/_components/CaseFilePanel.tsx:254](app/cases/_components/CaseFilePanel.tsx#L254): the groups. The same panel draws the case layout's Overview and the Case file tab (CaseFactsPanel.tsx:21, layout.tsx:300).

**Item 12**
- [src/lib/case-system/forms/mapHelpers.ts:172](src/lib/case-system/forms/mapHelpers.ts#L172): `underEighteenBox`. It is used by form7A.ts:73 and :88, form9A.ts:108, and form10A.ts:169 and :181.
- [src/lib/case-system/forms/mapHelpers.ts:21](src/lib/case-system/forms/mapHelpers.ts#L21): `formStoryReadOf`. claimReasons.ts `factsBySentence` uses it too.
- [src/lib/case-system/forms/boxCounts.ts:19](src/lib/case-system/forms/boxCounts.ts#L19): the box counts.
- [app/cases/_components/CaseFormLines.tsx:45](app/cases/_components/CaseFormLines.tsx#L45): the Forms tab line.
- [src/lib/case-system/caseReview/caseCheck.ts](src/lib/case-system/caseReview/caseCheck.ts), `checked.forms`: the filled count.

**Item 13**
- [src/lib/case-system/caseFile/storyEvents.ts:190](src/lib/case-system/caseFile/storyEvents.ts#L190): `sameDayOf`, used by `checkedEvents`.

**Copy, by id**
- [src/lib/case-system/copy/flowCopy.ts:447](src/lib/case-system/copy/flowCopy.ts#L447): EVIDENCE_ITEMS_COPY.
- [src/lib/case-system/copy/flowCopy.ts:435](src/lib/case-system/copy/flowCopy.ts#L435): RESULTS_ELEMENT_AMOUNTS.
- [src/lib/case-system/copy/flowCopy.ts:679](src/lib/case-system/copy/flowCopy.ts#L679): REASONS_DRAFT.notChosenYet.
- [src/lib/case-system/copy/flowCopy.ts:377](src/lib/case-system/copy/flowCopy.ts#L377): AFFIDAVIT_NOT_UPLOADED.
- [src/lib/case-system/copy/formBoxCopy.ts:30](src/lib/case-system/copy/formBoxCopy.ts#L30): FORM_BOX_WHY.saidOver18.

## Owner

Each fact has one owner. Every screen calls that function; none keeps its own copy.

| Item | One owner |
|---|---|
| 1 | storyAsWrittenOf |
| 3 | partsUnderOf and amountBreakdownOf |
| 4 | evidenceLinksOf and flowWithEvidenceItems |
| 5 | caseCheckOf, through caseCheckOfCase |
| 6 | checkedReasonsDraft, inDateOrder and claimReasons |
| 8 | affidavitOutlineDraft and affidavitOutlineOfRecord |
| 9 | checkedPeople and settlementToldByEvents |
| 11 | caseFileGroupOf |
| 12 | underEighteenBox and boxCounts |
| 13 | sameDayOf |

## How searched

- **Functions and their callers.** Each owning function's name and its callers were searched with grep in `app/`, `src/` and `scripts/`:
  - storyAsWritten, yourStoryOfRecord;
  - scrollIntoView, headingRef;
  - plaintiffElements, amountBreakdownOf, partsUnderOf;
  - evidenceCovering, confirmedEvidenceItems, coveredBy, EvidenceItems;
  - caseCheckOf, caseCheckOfCase, documentIds;
  - calculatedAmount, inDateOrder, reasons-draft-use;
  - FilledFormFromCase, FilledForm7A;
  - affidavitOutlineDraft, formatEntryDate, "Documents you refer to";
  - checkedPeople, organisation, settlementEfforts;
  - CASE_QUESTIONS_INTRO, heldElsewhere, ALSO_KNOWN_AS_LABEL;
  - CaseFilePanel, TOGETHER_GROUPS, REVIEW_GROUP_OF_FACT;
  - underEighteenBox, underEighteenByHand, boxCounts(, courtOffice;
  - checkedEvents.
- **Screen words.** The words the person sees were searched too:
  - "Choose", "I'm not sure", "Business name or other name you use";
  - "From the evidence you listed", "Upload a file for this";
  - "If this party is under 18", "boxes filled";
  - "What you have tried to settle it".
- **Count of 65.** Each hit is either listed under Every place, or it is a test or doc that only reads the words.

Found but not fixed:
- **Kinds with no amount item.** 97 of 196 Small Claims kinds have no amount item. They are on a shrink-only list: tailored items need drafted words and the owner's approval.
- **CPA_SCOPE wording.** The CPA_SCOPE wording on the goods-and-services kinds has faults, found by the independent agent check of item 3. It is reported, not changed.
- **Recorded stand-in quotes.** T5's recorded readings r1 and r2 carry the recorder's stand-in quotes, so fix 1's row fails on those two readings. That is a fault of the recordings, not of the code.
