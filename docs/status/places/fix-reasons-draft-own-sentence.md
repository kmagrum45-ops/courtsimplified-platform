# Places: a drafted sentence dropped by the check comes back as the person's own sentence

## The fact

The drafted reasons on Form 7A or 9A (A1b). When the check drops an AI sentence (a word the person never wrote: M-1's
"discovered", "said") and that sentence carried a day or an amount the person wrote, the whole draft was refused, every
time (item E; live M-1 run on production f4061046, 29 Dec 2026: both presses showed "The draft did not match your case
exactly, so it was not offered."). Site owner, 29 Dec 2026, item E, option A approved with two conditions: the person's
own sentence for that day or amount goes back, cleaned as the reasons are (contact details removed: addresses, phones,
emails, postal codes; a capital at the start and a full stop at the end), in date order, and the draft is offered; the
refusal message never invites a retry that will fail the same way. (Condition 2, the weekly list of plain words, is the
next PR: it needs a word list and somewhere to keep the counts.)

Every story, both forms (7A for the person suing, 9A for the person sued), Small Claims only (the only court with A1b).

## Every place

Stored: the case's flow.reasonsDraftOffered and flow.reasonsDraft (app/api/cases/facts/route.ts), read by
reasonsDraft.ts readReasonsDraft / heldReasonsDraft / offeredDraftFor. Unchanged: a draft with a restored sentence is an
ordinary draft.

Worked out:
- src/lib/case-system/forms/reasonsDraft.ts:443 checkedReasonsDraft, the one checker: THE CHANGE. After the AI's
  sentences are checked, each day or amount the person wrote that the kept sentences lost is looked for in the person's
  own sentences; the one that writes it goes back, cleaned (below), and checked like every other sentence; the draft is
  refused only if something is still missing.
- The one cleaning of the person's sentence for the reasons, NEW src/lib/case-system/forms/reasonsSentence.ts
  reasonsSentenceOf: the address block taken out (parties.ts withoutContactBlocks, already applied to the whole story by
  formContext.ts:38 storyWithoutPartyDetails), any phone, email or postal code left taken out (parties.ts contactValuesIn),
  the court's way of writing a day (storyEvents.ts withCourtDates), a capital and a full stop (asSentence, moved there
  from claimReasons.ts:123). Callers:
  - src/lib/case-system/forms/claimReasons.ts:559 (the amount paragraph's own sentence) and :637 ownParagraphsOf (the
    code's reasons, Forms 7A and 9A) now call reasonsSentenceOf; :429 and :514 (Form 9A's own words for what they
    dispute) keep asSentence alone, now imported from it;
  - reasonsDraft.ts checkedReasonsDraft (the restored sentence).
- The person's sentence asking for the amount: reasonsSentence.ts asksForTheAmount (was claimReasons.ts:124 ASKS and
  :141 amountSentence's own test), read by claimReasons.ts amountSentence and by the checker, which neither requires its
  figures in the paragraphs on Form 7A (mustKeep) nor puts it back: the amount paragraph prints it, or the calculation
  lines its figures.
- Date order: reasonsDraft.ts:264 inDateOrder. Two faults found proving it on M-1, fixed in the one place:
  - toldIndexOf (the matcher inDateOrder and claimReasons.ts share): of two of the person's sentences sharing as many
    words, the one writing the drafted sentence's day wins (M-1's "The move was on September 12, 2026." went to the
    August 20 estimate, "to move me from", and was sorted between the estimate and "We both signed it.");
  - keyOf: a sentence opening "That day" / "That night" / "The same day" keeps the place of the sentence before it (the
    charge-first rule of 25 Dec put M-1's "That day they charged me ..." before the move it follows); a term of the
    agreement ("The work was to be finished by May 29") stays with the agreement (frame 1), never sorted to its day.

Shown:
- app/_components/ReasonsDraft.tsx:63 the note after a refusal, and :103 the "Draft the reasons" button, which stayed
  after a refusal and asked again for the same refusal: hidden after a refusal (it stays after a failure, which a second
  try can get past).
- src/lib/case-system/copy/flowCopy.ts:740 REASONS_DRAFT.refused: new words, with no invitation to try again (ours,
  needs review).
- The draft as printed: claimReasons.ts claimParagraphsOf / defenceParagraphsOf, through ReasonsDraft.tsx's `printed`,
  the filled Form 7A / 9A box and the PDF (forms/maps/form7A.ts, form9A.ts). Unchanged code; they print the new draft.
- app/api/case/reasons-draft/route.ts:121 `skipped: "check-refused"`: unchanged.

Proof:
- tests/browser/acceptance/small-claims-journeys.spec.ts:747 draftedReasons: with the button hidden after a refusal,
  the note is read and reported as the failure (was "cannot: no button").
- scripts/verification/verifyClaimReasons.ts: M-1 as the model drafted it (two sentences dropped for "discovered" and
  "said") is offered, in date order, with Sep 13 and Sep 22 in the person's words and no contact detail, ending "I claim
  $1,959.99, worked out as follows:" with the three parts.

Count: 1 checker changed (restore, mustKeep, matcher, date order); 1 cleaning with 3 callers (2 in claimReasons.ts, 1
in reasonsDraft.ts) and asSentence's 2; 1 amount-sentence test with 3 readers; 2 screen places (note, button); 1 copy
entry (needs-review row 296); 1 live check.

Found, not fixed here: the reasons given to the AI (formContext.ts:38 reasonsOf) still hold M-1's own "I live at 18 TEST
Fifth Avenue, Ottawa email ..." sentence (the address block is cut, the rest of the sentence stays); the code's reasons
leave that sentence out (claimReasons.ts onlyPartyDetails), the AI's input does not. Its own fact (what the AI is
given), for its own PR.

## How searched

- grep `checkedReasonsDraft`, `check-refused`, `REASONS_DRAFT.refused`, `reasons-draft-note`, `reasons-draft-button` over
  app/, src/, tests/ and scripts/.
- grep `asSentence(`, `withoutContactBlocks`, `contactValuesIn` over src/lib/case-system/forms/.
- The words on screen: "did not match your case exactly" (flowCopy.ts:740 only), "Draft the reasons on Form".

## Owner

src/lib/case-system/forms/reasonsDraft.ts checkedReasonsDraft (what a draft keeps); src/lib/case-system/forms/
reasonsSentence.ts reasonsSentenceOf (how the person's sentence is cleaned for the reasons).
