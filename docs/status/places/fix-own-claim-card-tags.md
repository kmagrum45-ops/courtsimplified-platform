# Places list: fix/own-claim-card-tags (the optional own-claim card is not the case's form and fee)

## The fact

The form and the fee of the person's step. For a person being sued in Small Claims the step's form is the Defence (Form 9A,
$77). Page 2 ("Your case, together", the results step) also offers an optional card, "a claim of your own against them" (the
Defendant's Claim, Form 10A, and the $77 the plaintiff pays to answer it). That card's forms and fee carried data-fact="form" /
"fee", the marks for the case's own form and fee, so page 2's first form read Form 10A while every other page reads Form 9A.
Full live run on main (run 47960649030 / #685's 47956668474): form DIFFERENT and fee DIFFERENT on page 2 in stories 5, 10,
12, 13, 14, 17, 24 (14 cells). The words on the page are right; only the marks were wrong.

## Every place

Stored: nothing changes (the step comes from the stage map; the forms and fees from nextStepPractical.ts practicalFor).

Worked out: content-library/nextStepPractical.ts practicalFor (the step's forms and fees) -- unchanged.

Shown:
- app/_components/NextStepPractical.tsx:102, :139 (forms), :167, :187 (fees) -- the marks. New prop `otherStep`: when the card
  shows another, optional step's forms and fees, the items carry `data-other-step="form"` / `"fee"` instead of `data-fact`.
- app/builder/_flow/ResultsBlocks.tsx:69 -- the own-claim card's NextStepPractical: passes `otherStep`.
- app/builder/_flow/ResultsBlocks.tsx:61 -- the own-claim card's answer-fee line (what the plaintiff pays to answer the claim):
  `data-other-step="fee"` instead of `data-fact="fee"`.
- app/builder/_components/StageAnswerPanel.tsx:879 and app/cases/[id]/forms/page.tsx:69 -- the person's own step: unchanged
  (no `otherStep`, keep data-fact).
- app/builder/_flow/CaseTogether.tsx:176 -- page 2's filled form of the person's own step (9A or 7A): unchanged, keeps data-fact.
- app/builder/_flow/CaseTogether.tsx:188 -- page 2's filled Form 10A (only after the person says yes to a claim of their own):
  `data-other-step="form"` instead of `data-fact="form"`. Found by the full live run on 7660ca64 (run 47978080971): fee went
  7 -> 0 but form stayed 8, because the agreement check took this box's "Form 10A, filled in from your case" as page 2's form
  in stories 5, 10, 12, 13, 14, 17, 24 (the 8th form cell is story 21's case page, a different cause).
- Readers of the 10A box: tests/browser/acceptance/small-claims-journeys.spec.ts:201 finds it by testid and data-form, not
  data-fact: unaffected.

## How searched

grep over app/ and src/ for `data-fact="form"`, `data-fact="fee"`, `<NextStepPractical`, `own-claim`, `ownClaimOf`; read
ResultsBlocks.tsx 45-75 and NextStepPractical.tsx 41-200.

## Owner

The step's forms and fees: content-library/nextStepPractical.ts practicalFor. Which card is the person's step: the stage map
(the step) and ResultsBlocks (the own-claim card is another step, ownClaimStepFor).
