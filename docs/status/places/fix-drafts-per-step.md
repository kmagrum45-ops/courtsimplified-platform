# Places list: fix/drafts-per-step (site owner, round of 15 Dec 2026, A3)

## The fact

Which drafts the Drafts tab offers a person: the ones for their side and their step. Owner's Chrome tests of 15 Dec
2026 (A3, from item 4.8 of 11 Dec: "the Drafts tab offers the drafts for the person's side and step (T2 had no
defence, 10A or 13A draft)"): T2 (being sued, defence filed, settlement conference set) had no draft for her step's
form, the List of Proposed Witnesses (Form 13A), and none for her own claim, the reasons of a Defendant's Claim
(Form 10A). Her defence is filed, so the Defence (Form 9A) is rightly not offered (`respondingDocumentStillDue`).

Courts: Small Claims (Forms 13A and 10A are Small Claims forms; the Family "13A" in the stage map is another form and is
not offered here). Either side for 13A; the person being sued for 10A.

## Where it is stored (unchanged)

- The step: the stage map's step id (`useCaseHome().stepId`), and the forms each step lists:
  `content-library/nextStepPractical.ts STEP_PRACTICAL`, read through `practicalFor(...).forms` (the reader the Forms
  step already uses, `results/scResults.ts`).
- The own claim: the case file's `defendantsClaim` answer, read by `results/scResults.ts ownClaimOf` ("yes" offers
  Form 10A); its amount, reasons, against whom and connection: answers `sc-own-claim-amount`, `sc-own-claim-for`,
  `sc-own-claim-against`, `sc-own-claim-connection`; the other party's name: `ownClaimPartyOf` (form10A.ts) and the
  story's offer (`parties/ownClaimParty.ts ownClaimPartyFromStory`).
- Drafts: the case's drafts list (`app/api/cases/drafts/route.ts`, kinds from `drafts/caseDrafts.ts DRAFT_KIND_LABELS`).

## Owner

`src/lib/case-system/drafts/recordDrafts.ts`:
- `stepDraftsOf(ctx, stepId)` (new): the court-form drafts the person's step and side offer, from the step's forms in the
  stage map and the own-claim answer: Form 13A when the step lists it (Small Claims), Form 10A when `ownClaimOf` is
  "yes". The drafts page offers exactly these; it decides nothing itself.
- `witnessListDraftOfRecord(ctx, given)` (new): the parties, then the witnesses and the other people who know about the
  matters in dispute, each "Not entered yet" with the details the form asks for (the form's own box names).
- `ownClaimDraftOfRecord(ctx, given)` (new): the parties to the own claim (the person; whom it is against, from their
  answer or the story's name marked "(from your story, not yet confirmed)"), the amount, the reasons in their own words,
  how it is connected to the claim against them, and the evidence record.

## Every place (before -> after)

1. `src/lib/case-system/drafts/caseDrafts.ts:39-40,50-51` `DraftKind`, `DRAFT_KIND_LABELS`: no kind for a witness list or a
   defendant's claim -> `"witness-list"`, `"own-claim"` added (the API accepts them through the same `KINDS`).
2. `src/lib/case-system/drafts/recordDrafts.ts:177,203,239`: the two builders and `stepDraftsOf`, above.
3. `app/cases/[id]/drafts/page.tsx:245,256-257,391` "Start a draft": the starting and responding documents only -> also one option per
   `stepDraftsOf` draft; `freshOf` rebuilds both kinds from the case, as the others.
4. `scripts/verification/verifyDraftsFromRecord.ts:227-270` (test:drafts-from-record): checks for the two drafts and the offer.
5. `tests/browser/acceptance/small-claims-journeys.spec.ts:967` `draftsOpen`: a row for T2 that the Drafts tab offers the
   witness list and the defendant's claim (each opens with its parts: the existing (D) row), and that T1 is never
   offered a Defendant's Claim.
6. A2 follow-up, found by A2's live phone run 49634758826 (T2, "Your story": "What you want" empty):
   `recordDrafts.ts:106 heldWantsText` read `wants` for everyone; the person being sued in Small Claims gives what they want
   as `outcome` (`caseFile/factRegistry.ts`: `wants` does not apply to them) -> it reads the fact that applies
   (`factApplies("wants", contextOfFile(file))`), and says "Not given yet: what you want to happen." when nothing is
   held, never an empty part. T2's story states no outcome, so hers says "Not given yet".
7. `SITE_MAP.md:429`: the drafts paragraph names `stepDraftsOf` and the fact "What you want" reads.

## Checks

- `npm run test:drafts-from-record`: T2's step offers 13A and her yes offers 10A; T1 (step before the claim) offers
  neither; a Family step listing "13A" offers nothing; 10A's reasons are her own answer, else "Not given yet"; whom it
  is against names Stoneline from the story with the note. Sabotage: offer 13A on every step; drop the own-claim gate.
- Live: journeys T1 and T2, desktop and phone.

## How searched

- `grep -rn "respondingDocumentDraft(\|startingDocumentDraft(\|claimDraftOfRecord(\|DRAFT_KIND_LABELS\|\"responding-document\"" app src`
  (the drafts page is the one place a case's drafts are offered; `app/builder/page.tsx` drafts the starting and
  responding documents from the old intake, not per step).
- `grep -rn "13A" src/lib/content-library/nextStepPractical.ts` (five Small Claims steps list it; one Family step lists
  the Family 13A).
- `grep -rn "ownClaimOf\|OWN_CLAIM_ANSWER\|sc-own-claim-for" src app` (form10A.ts reads the answers; scResults.ts owns
  the yes).
