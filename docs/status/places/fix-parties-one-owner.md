# fix/parties-one-owner

## The fact

The other party: each other party's name (and, later PRs, address and details), read on every page, title, draft and AI
request through the one owner. Site owner, 31 Dec 2026: "one owner for party details and their quotes (R27)"; "every entry
in every allowed/baseline list is an old copy ... target zero". Every court and side: the case title, the Overview's
parties line and the Civil and Family drafts. This PR: the case-file guard's op.caseTitleFromIntake (3 entries),
op.otherParty on the Overview panel and the two drafts (3 entries).

## Every place

The one owner: `src/lib/case-system/caseFile/otherParty.ts` otherPartyOf (the parties record, the otherParty slot, an older
copy only when the case holds nothing), and `src/lib/case-system/caseFile/caseFileOfMaster.ts` otherPartyHeldOfMaster (the
one reader of the older saved copies: intakeData.otherParty, its extra and civilInput copies).

The case title (op.caseTitleFromIntake, 3 entries; a title builder fed any string):
- `src/lib/case-system/caseTitle.ts:38` caseTitleFromIntake, `:56` partiesTitle
- `app/builder/page.tsx:1055` the builder's saved title (already from otherPartyHeldOfMaster)
- `app/cases/_components/CaseHomeContext.tsx:90,94,97` caseTitle (the case page heading, the dashboard)
- `src/lib/case-system/caseFile/factRecord.ts:227` the title saved by the one writer (in the case-file module)
- the Parties save's title, partiesTitle: `src/lib/case-system/caseFile/factSave.ts:22` and `src/lib/case-system/intakeCheckpoint.ts:9`
  (import moved with it)
- new: `src/lib/case-system/caseFile/caseTitleOf.ts` caseTitleOf, titleNamesOf, partiesTitle, COURT_NAMES (moved from caseTitle.ts)

The other party read from the intake copy (op.otherParty, 3 entries):
- `app/builder/_components/IntelligenceOverviewPanel.tsx:160` otherPartyOf(caseFile, intake?.otherParty) (builder and
  case page "Case overview")
- `src/lib/case-system/drafts/startingDocumentDraft.ts:84` Civil and Family starting document's Parties
- `src/lib/case-system/drafts/respondingDocumentDraft.ts:83` Civil and Family responding document's Parties
  (callers `app/builder/page.tsx:1601,1612`, `app/cases/[id]/drafts/page.tsx:280,281,418,430`)

Left for the next parties PRs: op.otherSideIn (`app/builder/_components/storyAnswers.ts`, `src/lib/security/requestNames.ts`),
op.otherPartyAddress (`app/api/generate-form/route.ts`, `src/lib/case-system/caseReview/caseReview.ts`), op.otherParty in
`src/lib/case-system/privacy/nameLabels.ts`; the one-writer entries on `app/builder/_components/FamilyIntake.tsx` go with the
Family rebuild (site owner, 31 Dec 2026).

## How searched

- `grep -rn "caseTitleFromIntake\|otherPartyOf(\|otherPartyHeldOfMaster(" app src scripts`
- the guard's own scan: `npm run test:case-file-guard` (patterns op.*, caseFileGuardPatterns.ts:135-138)
- the words: `grep -rn "Your case with" app src`

## Owner

`caseFile/otherParty.ts` otherPartyOf (with `caseFileOfMaster.ts` otherPartyHeldOfMaster for older saved cases); the title
from it by `caseFile/caseTitleOf.ts` caseTitleOf, which takes only the owner's answer.

## What this PR does

- The one title builder moves into the case-file module (`caseFile/caseTitleOf.ts` caseTitleOf) and takes only the owner's
  answer (HeldOtherParty), never a name in words; `caseTitle.ts` keeps isGeneratedTitle. Words unchanged. 3 entries gone.
- The Overview panel and the Civil and Family drafts read the other party through otherPartyHeldOfMaster, which reads an
  older intake's copy in one place; they no longer read `intake.otherParty` themselves. 3 entries gone.
- caseFileGuardAllowed.json 496 -> 490; op.caseTitleFromIntake now matches nothing anywhere, so it is locked.
