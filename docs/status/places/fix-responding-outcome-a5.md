# Places: what the person being sued wants (A5)

## The fact

What the person wants to happen. Site owner, round of 18 Dec 2026, A5: ""What you want": asked once on page 1 when the
story doesn't say, for both sides (person being sued: e.g. "the claim dismissed", "to pay less", "time to pay"), fills
"Your story" and the drafts."

Courts: Small Claims. The person bringing the case was already asked it (`wants`, sc-remedy-sought); this change is the
person being sued's (`outcome`), as the fact registry already had it (`wants` does not apply to them).

Causes (read in the code):
- `src/lib/case-system/caseFile/missingFacts.ts:199` FLOW_QUESTIONS, page 1's one list of questions, had `wants` only, which
  does not apply to the person being sued (`src/lib/case-system/caseFile/factRegistry.ts:98`), and no `outcome`: T2 was
  never asked what they want.
- `src/lib/case-system/caseFile/factsOfQuestion.ts:74` held the answer to "Do you believe the plaintiff, or someone else,
  owes you money …" (sc-defendant-counterclaim) as `outcome` too, so "What you want" in the drafts showed that answer.

## Every place

Stored (unchanged): the record's `outcome` slot, from the page-1 answer by question id
(`src/lib/case-system/caseFile/caseFile.ts:499`, slotsOf).

Asked:
- `src/lib/case-system/caseFile/missingFacts.ts:205` FLOW_QUESTIONS: `outcome` by sc-defendant-outcome, right after `wants`;
  the page shows the one that applies to the person's side (factApplies).
- `src/lib/case-system/caseFile/factRegistry.ts:98` `outcome` applies to the person responding in Small Claims only, so the
  person bringing the case is never asked it beside `wants`.
- `src/lib/case-system/intake/questionBank.ts:489` sc-defendant-outcome's words: "What do you want to happen with the claim
  against you? For example: the claim dismissed, to pay only part of it, or time to pay (terms of payment)." (approved by
  the owner on 19 Dec 2026, word for word). It asked about a
  claim of their own as well before; that is sc-defendant-counterclaim's.
- `src/lib/case-system/caseFile/factsOfQuestion.ts:71` to `:75`: sc-defendant-outcome holds `outcome` only;
  sc-defendant-counterclaim holds `defendantsClaim` only.
- `src/lib/case-system/caseFile/factPlaces.ts:104` and `:195`: the when-and-where table follows (the home card no longer
  asks `outcome`; page 1 asks it by sc-defendant-outcome).

Read elsewhere (the counterclaim answer's words, which lived in `outcome` until now):
- `src/lib/case-system/forms/applicabilitySuggestions.ts:189`: the Forms tab's "a claim of your own" offer reads the
  counterclaim answer's own words by its question id (`file.answers`), as given on page 1 or in the chat, never `outcome`
  ("She owes me $500 for the TV she broke" is still offered for them to confirm: test:milestone-ask-once (12)).

Shown on (unchanged): "Your story" and the drafts' "What you want" (`src/lib/case-system/drafts/recordDrafts.ts:107`
heldWantsText reads `outcome` for the person being sued), and the case page (`app/cases/[id]/drafts/page.tsx`).

Suites changed to the new rule (each asserted the old one, that the counterclaim answer is also what they want):
`scripts/verification/verifyFactTypes.ts`, `scripts/verification/verifyHomeAnswersHeld.ts` (check 2),
`scripts/verification/verifyPass3AskedTwice.ts` (4d, now one check per question).

Checks: `scripts/verification/verifyBothSidesEveryKind.ts` Q5 (every kind, each side: asked once, in the side's own fact;
a counterclaim answer never fills it); live row "(A5) the person being sued is asked what they want, once" on T2
(`tests/browser/acceptance/small-claims-journeys.spec.ts:767`, plan in `tests/browser/acceptance/journeyRows.ts`).

Not this fact: reading what the person being sued wants from their story (the story reader reads `wants` only); a story
that says it is still asked once on page 1.

### Shown: one line for what the person wants (batch live runs 50635676312 and 50635679774, 20 Dec 2026)

T2 (the person being sued) saw "What you want: To avoid paying the claim; you say Stoneline is responsible instead." (the
reading's `wants`, a fact that does not apply to her: factRegistry.ts `wants` rule) beside "Outcome you want: Not known yet" on
page 2, the case page, the Forms page and the Case file. The fact lines are chosen in one place,
`src/lib/case-system/caseFile/storyLines.ts` listedSlotFacts, drawn by `app/cases/_components/CaseFilePanel.tsx:97` on all four
(page 2 through `app/builder/_flow/CaseTogether.tsx`, the case, Forms and Case file pages through CaseFactsPanel). New owner:
`factRegistry.ts` wantsFactOf (the fact that is theirs); listedSlotFacts lists only that one, and the drafts
(`drafts/recordDrafts.ts` heldWantsText) call it instead of their own copy of the rule. Check:
`verifyHomeAnswersHeld.ts` 7 (fails without the fix: "listed: wants, outcome"); live row "(A5) one line says what the
person being sued wants" (T2, the case page and the Case file).

Not changed, read: `app/builder/_components/IntelligenceOverviewPanel.tsx:178` ("What you want (your words)" from the intake
goal, the builder's Civil and Family overview; T2's screens never show it), `app/api/generate-form/route.ts:594` and
`claimDraftEngine.ts:173` (the person bringing a claim's draft goal).

## Owner

Site owner, round of 18 Dec 2026 (A5). The question's words are new and are the owner's to approve: the examples are the
owner's own.

## How searched

`grep -rn "sc-remedy-sought\|sc-defendant-outcome\|sc-defendant-counterclaim" src app` (every asking place);
`grep -rn "defendantOutcomeText\|counterclaimIntentText" src app` (nothing else asks sc-defendant-outcome today);
`grep -n "outcome" src/lib/case-system/caseFile/*.ts` (registry, places, meanings); the page-1 card
(`app/_components/CaseUnderstandingCard.tsx:186`) shows no questions for Small Claims, so FLOW_QUESTIONS is the one place.
The second "what you want" line: the live run's screens (every T2 screen's text searched for "What you want"), then
`grep -rn "listedSlotFacts\|CaseFilePanel"` (one chooser, one drawer) and `grep -rn "\.wants\b\|\"wants\"" src app` (55 readers).
