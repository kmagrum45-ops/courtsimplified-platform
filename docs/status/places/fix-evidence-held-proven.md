# Places list: fix/evidence-held-proven

## The fact

Whether the person HAS a piece of evidence. The site says "you said you have" a piece only when a story sentence naming it
says the person has it ("I kept the receipt", "I took photos"), or it is their own typed answer (no story sentence names it),
or a file is uploaded for it. A piece the story only names stays listed, as the owner decided (E2, 15 Dec 2026: "'Evidence you
have' lists every document the story names", the receipt for a cost paid included), with its upload button, in the existing
words "From the evidence you listed:" and "no document is saved for it yet" (owner, 31 Dec 2026, story-proof rule 1; reg6
item A: "Tow receipt for $165: you said you have this"). No new words.

## Every place

Stored (unchanged, 1): the one evidence slot, every piece named (src/lib/case-system/flow/storyStated.ts:292).

Worked out (the one owner, new, 1): src/lib/case-system/results/evidenceCovers.ts storySaysHeld.

Said to be held, each now reads the owner (3):
- src/lib/case-system/caseReview/caseCheckOfCase.ts:83 and src/lib/case-system/caseReview/caseCheck.ts:179 Still to do:
  "you said you have this" (caseWords.ts:77) only when held, else "no document is saved for it yet" (caseWords.ts:79)
- app/cases/[id]/documents/page.tsx:39 and app/cases/_components/EvidenceItems.tsx:29 the Documents page: held pieces under
  "The evidence you said you have", the others under "From the evidence you listed:", each with its upload button
- src/lib/case-system/evidence/evidenceRecord.ts:174 and :196 the drafts' lists: `told` (held) under "The evidence you said
  you have:", `listed` under "From the evidence you listed:"; hasRecordedEvidence counts both

Listed, unchanged on purpose (4):
- src/lib/case-system/flow/reviewLines.ts:111 page 2, and src/lib/case-system/caseFile/caseFilePanelLines.ts:161 the Overview
  and the Case file: the whole list under "Evidence you have" (E2, the owner's words; the label is the owner's to change)
- src/lib/case-system/results/scResults.ts:414 the checklist's "From the evidence you listed:" (claims nothing)
- src/lib/case-system/drafts/recordDrafts.ts:417 the affidavit's "Documents you refer to", each "(not uploaded yet)" (owner's
  round item 8)

Not changed, reported: the old Civil and Family screens' own "Evidence you have" (app/builder/_components/CivilIntake.tsx:495,
FamilyIntake.tsx:439, caseFile/storyLines.ts:50 with storyFacts.ts evidenceIn): they go with the Family then Civil rebuild
(owner, 31 Dec 2026: never rewire the old screens).

## How searched

grep confirmedEvidenceItems( (5 callers); grep "you said you have", "Evidence you have", "evidence you said", "The evidence you
said you have" (the words the person sees); grep `.evidence` readers of the slot (evidenceRecord.ts told); the saved-readings
views (scripts/verification/savedReadings/pages.ts) printed for T5 to see every line that lists or claims the evidence; the
expected rows of the owner's items 6 and 8 (savedReadings/expected.ts:153, 154, 168).

## Owner

src/lib/case-system/results/evidenceCovers.ts storySaysHeld.
