# Places list: the owner's live Chrome tests of 27 Dec 2026 on e801296 (part 1: the live readings as free-check fixtures; item 1, event order)

## The fact

1. **The two live cases' readings are free-check fixtures.** A (T5 suing, Sophie v. Rideau, case 66154bd0) and B (S3 being sued, Daniel v. Paula, case 5cd2d7a9), both on the owner's account on production, read back read-only from the saved case (home.understood, page 1's hand answers) and added as readings `live-A` (T5.json) and `live-B` (S3.json) of the saved-readings check (`npm run test:saved-readings`).
2. **A sentence belongs to the event it describes, not to every date it mentions.** A sentence that opens with It, They, He, She or This stays with the sentence before it; within a paragraph the person's order is kept; what a document or person says happened is reported as said, on the day it was said. T5 live: "It says the oil drain plug was left loose after the oil change on September 16, ..." (October 6's paragraph) was an event of September 16 on the Timeline and in the affidavit outline, and A1b's checker sorted it into September 16. S3 live: "She claims $3,200 because a branch ... fell ... on August 14, 2026." is what the claim says, told in November 2's paragraph.

## Every place

**Stored**
- The case's events list (case_events, one row per confirmed event), saved by page 2's "Yes, this is right" from `record.readEvents` (flowCaseFileOf): [app/builder/_flow/StoryEvents.tsx:72](app/builder/_flow/StoryEvents.tsx#L72), [src/lib/case-system/caseFile/storyEvents.ts:302](src/lib/case-system/caseFile/storyEvents.ts#L302) savedEventRequest. Unchanged: the rows saved come from the corrected list.
- The reading as saved (home.understood): unchanged, read only.

**Worked out**
- [src/lib/case-system/caseFile/storyEvents.ts:228](src/lib/case-system/caseFile/storyEvents.ts#L228) checkedEvents: the reading's events kept against the story. NOT changed: it is one of the files the paid ten-run check is keyed on (scripts/ai/whenHappenedKey.mjs), and the held "when it happened" day is set from its output in [src/lib/case-system/flow/storyStated.ts:286](src/lib/case-system/flow/storyStated.ts#L286).
- NEW [src/lib/case-system/caseFile/eventSentences.ts](src/lib/case-system/caseFile/eventSentences.ts): the one owner of which event a sentence belongs to (eventsBySentence, sentenceDays, opensWithPronoun, reportsWhatWasSaid).
- [src/lib/case-system/flow/flowCaseFile.ts:24](src/lib/case-system/flow/flowCaseFile.ts#L24) flowCaseFileOf: applies eventsBySentence once, to the case file every screen reads, after the held day is set. An act mark never moves to another day, so the held day and the deadlines are unchanged.
- [src/lib/case-system/forms/reasonsDraft.ts:270](src/lib/case-system/forms/reasonsDraft.ts#L270) inDateOrder (A1b's checker): it gave each of the person's sentences the earliest day of any event whose words held it; a sentence opening with a pronoun and writing no full day now keeps the day of the sentence before it.
- [src/lib/case-system/forms/claimReasons.ts:337](src/lib/case-system/forms/claimReasons.ts#L337) claimParagraphsOf (A1a, Form 7A's code-built reasons): a sentence opening with a pronoun never starts a new paragraph.
- [src/lib/case-system/drafts/caseDrafts.ts:272](src/lib/case-system/drafts/caseDrafts.ts#L272) affidavitOutlineDraft: a sentence opening with a pronoun joins the statement holding the story sentence before it; within a statement, the person's order. [src/lib/case-system/drafts/recordDrafts.ts:407](src/lib/case-system/drafts/recordDrafts.ts#L407) passes it the story.

**Shown**
- Page 2's "What happened, in order": [app/builder/_flow/StoryEvents.tsx:72](app/builder/_flow/StoryEvents.tsx#L72) (record.readEvents through eventsAsLeft).
- The Timeline, the Chronology, the affidavit outline and the Case file's "steps recorded": the saved rows ([src/lib/case-system/drafts/recordDrafts.ts:392](src/lib/case-system/drafts/recordDrafts.ts#L392) affidavitEntries).
- Form 7A's reasons, code-built (claimReasons.ts) and drafted (A1b, its input the saved events: [app/api/case/reasons-draft/route.ts:110](app/api/case/reasons-draft/route.ts#L110)).
- The "Counted from" line: [src/lib/case-system/caseFile/countedFrom.ts:49](src/lib/case-system/caseFile/countedFrom.ts#L49) reads the corrected list; the act mark keeps its day (T5: September 16, now on "Car picked up, charged $2,140").
- AI prompts: A1b's input is the saved events (above); no prompt changes.

Count: 1 new module, 5 changed places (flowCaseFile.ts, reasonsDraft.ts, claimReasons.ts, caseDrafts.ts, recordDrafts.ts), 6 places that read the corrected list unchanged.

## Owner

`caseFile/eventSentences.ts` owns which event a sentence belongs to. `storyEvents.ts checkedEvents` still owns which of the reading's events are kept.

## How searched

- `grep -rn "readEvents" src app`: every reader of the kept events (caseFile.ts type, countedFrom.ts, settlementOnce.ts, storyStated.ts setter, StoryEvents.tsx); all but the setter read the case file flowCaseFileOf builds.
- `grep -rn "withStoryStated(" src app`: flowCaseFile.ts (the case file screens read), mapHelpers.ts, otherPartySuggestion.ts and ownClaimParty.ts (facts and people only, not events).
- `grep -rn "affidavit-outline\|affidavitOutline" src app`, `grep -rn "affidavitOutlineDraft(" src app scripts`: the one builder and its caller.
- `grep -n "daysWrittenIn\|new paragraph" forms/claimReasons.ts`, `grep -n "inDateOrder" forms/reasonsDraft.ts`: the two paragraph builders of Form 7A's reasons.
- The words seen live: "Oil change with drain plug left loose", "It says the oil drain plug": only in the reading (data), never in code.
- The paid keys: scripts/ai/whenHappenedKey.mjs (its file list) and `node scripts/ai/importClosureHash.mjs scripts/verification/verifySafetyPassRegression.ts --list` (17 files): no file of either is changed.

# Item 7: small wordings

## The fact (item 7)

- Generated labels keep a name's own capital: "Upload your Canada Post delivery confirmation ...", "Upload your October 26, 2026 email ..." (live T5 showed "canada Post", "october 26"); each listed evidence item starts with a capital.
- A witness the person listed gets "Add a written statement, if you have one", never "Upload a file for this".
- No "In your words:" above the evidence list: the list is often the story reading's, confirmed by the person. It is now under the Documents page's own heading, "The evidence you said you have:", one item a line.

## Every place (item 7)

- [src/lib/case-system/copy/caseWords.ts:114](src/lib/case-system/copy/caseWords.ts#L114) PREPARATION_WORDS.upload: the one builder of "Upload your ..." (the preparation bar, [src/lib/case-system/caseReview/caseCheck.ts:293](src/lib/case-system/caseReview/caseCheck.ts#L293)); new withOwnCapital beside it.
- [src/lib/case-system/copy/flowCopy.ts:443](src/lib/case-system/copy/flowCopy.ts#L443) EVIDENCE_ITEMS_COPY: new `statement`.
- [app/cases/_components/EvidenceItems.tsx:111](app/cases/_components/EvidenceItems.tsx#L111): the row's button reads `statement` for a witness.
- [app/cases/[id]/documents/page.tsx:23](app/cases/[id]/documents/page.tsx#L23): the rows marked `witness` by the one witness rule ([src/lib/case-system/results/evidenceCovers.ts:68](src/lib/case-system/results/evidenceCovers.ts#L68) uploadableEvidenceOf, which the bar and the affidavit already use).
- [src/lib/case-system/evidence/evidenceRecord.ts:194](src/lib/case-system/evidence/evidenceRecord.ts#L194) evidenceLines: the one builder of the drafts' evidence lines ("Your story", the Form 7A and 9A drafts: [src/lib/case-system/drafts/recordDrafts.ts:162](src/lib/case-system/drafts/recordDrafts.ts#L162)) and the case review's ([src/lib/case-system/caseReview/caseReviewModel.ts:161](src/lib/case-system/caseReview/caseReviewModel.ts#L161)).

Count: 5 changed places; 3 places that read them unchanged.

## How searched (item 7)

- `grep -rn "Upload your\|Upload a file for this\|In your words:" src app`: the three builders above; no other copy.
- `grep -rn "evidenceLines(" src app`: its two callers.
- `grep -rln "In your words" scripts tests`: no suite reads the old words.
