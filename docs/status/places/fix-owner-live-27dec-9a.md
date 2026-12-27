# Places list: the owner's live tests of 27 Dec 2026, part 2 (items 2, 3 and 5 (a)-(d), (f))

## The fact

- Item 2: Form 9A's three response boxes follow the confirmed record: owes nothing or denies owing → "Dispute the claim made against me/us"; a part → "Admit part of the claim" with the amount; all → "Admit the full claim". No by-hand note on a box the record decides.
- Item 3: Form 9A's reasons (page 2) are numbered paragraphs from the confirmed record, as Form 7A's are: no phone, email, postal code, "over 18" or lawyer status, no court step ("I was handed a Plaintiff's Claim ..."). The drafted version is offered above the form, first. The live refusals ("did not match your case exactly") were the draft check demanding "$3,200" because the amount for the person being sued was null: the check now has the amount claimed against them. A refusal now logs its counts and kinds (no words).
- Item 5 (a): a person handed the papers is not offered the envelope, postmark, registered mail or courier slip, or the calendar note of the 20th day.
- Item 5 (b): the person's own facts are under "Your side of what happened".
- Item 5 (c): the person being sued's amount reads "$3,200 claimed against you".
- Item 5 (d): the preparation bar counts every piece of evidence the person confirmed, done only with an upload, for both sides; a named witness or expert is a person, not a thing to upload.
- Item 5 (f): the Forms tab's top line has the amount claimed against them; the Defence draft has the claim number; the affidavit outline names every other party by role.

## Every place

- [src/lib/case-system/forms/admission.ts:76](src/lib/case-system/forms/admission.ts#L76) responseOf: the one reader of what the person accepts (none, all, part with its amount, words, unsure); [src/lib/case-system/forms/admission.ts:53](src/lib/case-system/forms/admission.ts#L53) amountClaimedAgainst: the amount, or for the person being sued the story-read amount.
- [src/lib/case-system/forms/maps/form9A.ts:75](src/lib/case-system/forms/maps/form9A.ts#L75) responseBox, [src/lib/case-system/forms/maps/form9A.ts:83](src/lib/case-system/forms/maps/form9A.ts#L83) termsBox, [src/lib/case-system/forms/maps/form9A.ts:88](src/lib/case-system/forms/maps/form9A.ts#L88) admittedAmountBox: the boxes ticked or filled from responseOf.
- [src/lib/case-system/forms/claimReasons.ts:287](src/lib/case-system/forms/claimReasons.ts#L287) defenceCodeParagraphsOf (new), sharing [src/lib/case-system/forms/claimReasons.ts:387](src/lib/case-system/forms/claimReasons.ts#L387) ownParagraphsOf with Form 7A's; [src/lib/case-system/forms/claimReasons.ts:187](src/lib/case-system/forms/claimReasons.ts#L187) ABOUT_THEMSELVES (over 18, no lawyer); [src/lib/case-system/forms/claimReasons.ts:218](src/lib/case-system/forms/claimReasons.ts#L218) draftAmountOf, read by [src/lib/case-system/forms/reasonsDraftCase.ts:17](src/lib/case-system/forms/reasonsDraftCase.ts#L17) (the draft's check).
- [app/api/case/reasons-draft/route.ts:34](app/api/case/reasons-draft/route.ts#L34): a refused draft logs its counts and kinds.
- [app/_components/FillFromCase.tsx:81](app/_components/FillFromCase.tsx#L81) and [app/_components/ReasonsDraft.tsx:34](app/_components/ReasonsDraft.tsx#L34): the draft is offered above Form 9A for the person being sued (unchanged; it showed nothing live because each draft was refused).
- [src/lib/case-system/caseFile/amounts.ts:30](src/lib/case-system/caseFile/amounts.ts#L30) amountWordsOf (new): "claimed against you"; read by [src/lib/case-system/flow/reviewLines.ts:107](src/lib/case-system/flow/reviewLines.ts#L107) (page 1, page 2, the Overview), [app/cases/_components/CaseFilePanel.tsx:73](app/cases/_components/CaseFilePanel.tsx#L73) (the Case file) and [app/builder/_components/IntelligenceOverviewPanel.tsx:395](app/builder/_components/IntelligenceOverviewPanel.tsx#L395).
- [src/lib/case-system/caseFile/amounts.ts:40](src/lib/case-system/caseFile/amounts.ts#L40) amountShownOf (new), read by [src/lib/case-system/caseFile/formsHeader.ts:39](src/lib/case-system/caseFile/formsHeader.ts#L39) (the Forms tab's top line).
- [src/lib/case-system/copy/flowCopy.ts:103](src/lib/case-system/copy/flowCopy.ts#L103) responseFacts label (and UNDERSTOOD_EXTRA_LABELS beside it): "Your side of what happened".
- [src/lib/case-system/drafts/recordDrafts.ts:220](src/lib/case-system/drafts/recordDrafts.ts#L220) the Defence draft's "Claim number" (the one owner, caseFile/claimNumber.ts); [src/lib/case-system/drafts/recordDrafts.ts:414](src/lib/case-system/drafts/recordDrafts.ts#L414) the affidavit's other parties.
- [src/lib/case-system/caseReview/caseCheckOfCase.ts:79](src/lib/case-system/caseReview/caseCheckOfCase.ts#L79): every confirmed piece counts on the bar ([src/lib/case-system/caseReview/caseCheck.ts](src/lib/case-system/caseReview/caseCheck.ts) unchanged); [src/lib/case-system/results/evidenceCovers.ts:70](src/lib/case-system/results/evidenceCovers.ts#L70) uploadableEvidenceOf: a named expert as well as a witness.
- [src/lib/case-system/caseFile/servedPersonally.ts:28](src/lib/case-system/caseFile/servedPersonally.ts#L28) servedPersonallyOf (new), read by [src/lib/case-system/results/scResults.ts:318](src/lib/case-system/results/scResults.ts#L318) (the evidence list) and [src/lib/case-system/results/scResults.ts:347](src/lib/case-system/results/scResults.ts#L347) (the upload button's example).

Count: 22 changed places; 2 unchanged places that draw the draft.

## Owner

- What the person accepts: forms/admission.ts responseOf. The amount claimed against the person being sued: forms/admission.ts amountClaimedAgainst for the forms, caseFile/amounts.ts amountWordsOf and amountShownOf for the screens. The person's facts label: copy/flowCopy.ts. Whether the papers were handed over: caseFile/servedPersonally.ts. The bar's count: caseReview/caseCheck.ts, fed by caseCheckOfCase.ts.

## How searched

- `grep -rn "facts you disagree with\|Your side of what happened" src app scripts tests`: the two labels in flowCopy.ts; a check name in verifyScFlowCore.ts and a comment in tests/browser/acceptance/rules.ts quote the old words as history.
- `grep -rn "formatRecordedAmount(\|fact === \"amount\"" app src/lib/case-system/flow src/lib/case-system/caseFile`: every screen writing the amount slot (reviewLines, CaseFilePanel, IntelligenceOverviewPanel, formsHeader); CivilIntake and CaseWorkspace write other amounts.
- `grep -rn "exampleKey(" src app`: the two example filters in scResults.ts (storyFit.ts builds the list only).
- `grep -rn "caseCheckOf(" src app`: caseCheckOfCase.ts is the one caller on the site.
- `grep -rn "uploadableEvidenceOf(" src app`: the bar, the affidavit, the Documents page; each now treats a named expert as a person.
