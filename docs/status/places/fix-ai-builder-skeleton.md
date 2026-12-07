# Places list: fix/ai-builder-skeleton (Round 20, rule R5: the one AI context builder, one module per fact)

Branch `fix/ai-builder-skeleton`, from main b96a4fcf. The behaviour: every AI call is told the case's facts from ONE builder that reads each fact
from the fact's one owner, so the pages and the AI agree. Today the builder (`caseFile/aiCaseContext.ts`) gives the AI 3 of the 9 facts. This branch
adds the skeleton the five fact jobs fill, one file per fact so no two jobs edit one file. It changes no behaviour: the new index is not yet called by
any AI site (the AI-sites stream, Job 4b, moves them onto it).

## What is stored / worked out / shown

- Stored: nothing new.
- Worked out: nothing new. Each module only READS its fact from the owner: `side.ts` from `caseFile/side.ts` (`retrievalSideOf`, `bringsTheCase`, `respondsToTheCase`), `kindOfClaim.ts` from `aiCaseContext.ts` `claimKindAiContext` (the existing reader); the other seven return null with CARRIES false until their fact job wires them.
- Shown to the AI: nothing new until an AI site calls `caseContextForAi` (Job 4b).

## Every place

- src/lib/case-system/caseFile/aiContext/index.ts:1 (new)
- src/lib/case-system/caseFile/aiContext/side.ts:1 (new)
- src/lib/case-system/caseFile/aiContext/kindOfClaim.ts:1 (new)
- src/lib/case-system/caseFile/aiContext/story.ts:1 (new)
- src/lib/case-system/caseFile/aiContext/dates.ts:1 (new)
- src/lib/case-system/caseFile/aiContext/step.ts:1 (new)
- src/lib/case-system/caseFile/aiContext/otherParty.ts:1 (new)
- src/lib/case-system/caseFile/aiContext/amount.ts:1 (new)
- src/lib/case-system/caseFile/aiContext/courtOffice.ts:1 (new)
- src/lib/case-system/caseFile/aiContext/form.ts:1 (new)
- src/lib/case-system/caseFile/aiContext/fee.ts:1 (new)
- src/lib/case-system/caseFile/aiCaseContext.ts:44 claimKindAiContext: read by kindOfClaim.ts; unchanged.
- scripts/verification/verifyAiContext.ts:1 and aiContextCarries.json:1 (new): the counter.

- src/lib/case-system/caseFile/aiContext/index.ts (new): the assembler, `BUILDER_FACTS` (nine, owner's order), `caseContextForAi`.
- src/lib/case-system/caseFile/aiContext/side.ts, kindOfClaim.ts (new): read from their owners; CARRIES true.
- src/lib/case-system/caseFile/aiContext/story.ts (new): the story as `storyOfFile` holds it (the person's words, not one of the nine).
- src/lib/case-system/caseFile/aiContext/dates.ts, step.ts, otherParty.ts, amount.ts, courtOffice.ts, form.ts, fee.ts (new): placeholders, CARRIES false, each filled by its fact job (one file per fact, so no two jobs edit one file).
- src/lib/case-system/caseFile/aiCaseContext.ts: unchanged here; its `claimKindAiContext` is read by `kindOfClaim.ts`. The existing users are unchanged (`classifyClaimTypeBody`, `researchCaseContext`, `researchContextLines`).
- scripts/verification/verifyAiContext.ts and aiContextCarries.json (new): the counter "BUILDER CARRIES: N of 9" (floor 2, may only rise).

## How searched

grep over app/ src/ for `aiCaseContext`, `claimKindAiContext`, `researchCaseContext`, `retrievalSideOf`, `sideOfFile`; the existing builder's users are those three functions and the AI call sites that import a value from `caseFile/aiCaseContext` (the one site on the builder is `storyRetrieval.ts:280`). Counts: 1 file edited in app/ or src/ beyond new files: none; 12 new files in src/.

## Owner

The builder: src/lib/case-system/caseFile/aiContext/index.ts. Each fact's value in it: that fact's own owner (side: caseFile/side.ts; dates: deadlines/ + dates.ts; step: caseStep.ts; the other six are set by their fact jobs).
