# Places: fix/story-values-wait-in-boxes (owner, 14 Dec 2026, item 1 after #794)

## The fact

What a form box, or a draft's party line, says when the story gives a party's detail (the other party's name, their
street or city; the person's own city) and the person has not confirmed it yet.

Owner, 14 Dec 2026: "when the story names the person but they aren't confirmed, the box says the same as the amount box
("from your story, not yet confirmed", with the link to Your case, together), never "Missing: … Add it in The parties".
Same for every form and every box that holds a story value."

Today a slot fact (the amount, a date) waits with `FORM_BOX_WHY.storyNotConfirmed` (formMap.ts `fillForm`, owner 9 Dec
2026). A party detail is not a slot: it is a story offer on the Parties step (`storyPartyOffers`), never in `ctx.pending`,
so its box falls through to "Missing: the defendant's first name. Add it in The parties", and the draft says "name not
given yet. Add it in The parties." Seen live: run 49201553087, story 8 and 8b by stop-and-review, Form 7A's defendant
name boxes, while the same page suggested "Jordan Testfield, From your story".

Courts: Small Claims, Civil and Family (one `fillForm`, one `formContextOfFile`, one drafts module). Sides: both (the
person bringing the case and the person sued; their own details and the other side's).

## Owner

- What the story offers for each party, not yet confirmed: `src/lib/case-system/parties/otherPartySuggestion.ts`, a new
  `storyPartyOffersOf(file, sections, signedIn, court)`: the computation `app/_components/PartiesStep.tsx:156-161` does
  today (the name `namedOtherParty`, the address `readOtherPartyAddress`, the start's city `locationOf`, typed answers
  `answeredInIntake`, through `storyPartyOffers`). The Parties step calls it, so its offers and the boxes cannot
  disagree; its local copy is deleted.
- What a box says: `src/lib/case-system/forms/formMap.ts` `fillForm`, the one function every form, PDF and screen fills
  through. It reads `ctx.storyWaits` (built once in `formContext.ts` `formContextOfFile` from the offers above) through
  one new function, `storyGivesUnconfirmed(fact, ctx)`, beside `saidNotSure`, which parses the same party facts.
- The wording: `FORM_BOX_WHY.storyNotConfirmed` (formBoxCopy.ts:15), unchanged, already approved (owner, 9 Dec 2026). No
  new wording.

## Every place

Stored (unchanged): the story offers are not stored; they are read from the checkpoint's sections each time. A Yes writes
the parties record (`parties.ts withOfferAccepted`), a No writes `declined`.

Worked out:
1. `app/_components/PartiesStep.tsx:156-161` builds the offers inline. Becomes a call to `storyPartyOffersOf`.
2. `src/lib/case-system/parties/otherPartySuggestion.ts` gains `storyPartyOffersOf` (1 new function).
3. `src/lib/case-system/forms/formContext.ts:40-53` `formContextOfFile` (and `formContextOf` at :35) gains
   `storyWaits` from the offers; `sections` passed through.
4. `src/lib/case-system/forms/formMap.ts:46-48` `FormContext` gains `storyWaits`; `:121-145` `fillForm` waits on it;
   new `storyGivesUnconfirmed` beside `saidNotSure` (:150).

Shown (every caller of `formContextOf` / `formContextOfFile`, 4, and every renderer of a box result or party line):
5. `app/api/cases/forms/filled/route.ts:51` (the filled PDF: a waiting box stays empty, as every blank box).
6. `app/_components/FillFromCase.tsx:40` (the Forms tab's "Fill in Form … from my case").
7. `app/cases/[id]/drafts/page.tsx:215` (the Drafts tab).
8. `app/builder/_flow/CaseTogether.tsx:232` (Your case, together: Form 7A / 9A / 10A).
9. `app/_components/FilledForm.tsx:99-101` renders "Missing: …" or "Left blank: … (link to Your case, together)":
   unchanged, it renders what `fillForm` returns.
10. `src/lib/case-system/drafts/recordDrafts.ts:24, 56, 60, 61` `partyLines`: "name not given yet. Add it in The parties."
    and "Address: not given yet." Becomes the same `storyNotConfirmed` words when the story gives that detail.
11. `src/lib/case-system/forms/officialPdf.ts` calls `fillForm`: unchanged (a blank box prints empty).

Not changed: the slot facts' own wait (formMap.ts:141) and the court office's (mapHelpers.ts:60 `officeWaits`) already
say `storyNotConfirmed`.

## How searched

- `grep -rn "formContextOf\b\|formContextOf(\|formContextOfFile(" src app`: 4 callers (5-8).
- `grep -rln "fillForm(" src app`: formMap.ts, officialPdf.ts, FilledForm.tsx.
- `grep -rn "storyNotConfirmed\|ADD_PARTIES\|not given yet\|Add it in The parties" src app`: formBoxCopy.ts:15,
  formMap.ts:141, mapHelpers.ts:60, recordDrafts.ts:24/56/60/61, FilledForm.tsx:30 (the rest are dates' "day not given
  yet", another fact).
- `grep -rn "storyPartyOffers(\|otherPartySuggestionOf(\|readOtherPartyAddress(" src app`: PartiesStep.tsx:160-161,
  otherPartySuggestion.ts:81, OtherPartySuggestion.tsx:36/40.
- The party fact formats: `grep -rhoE "fact: ..." src/lib/case-system/forms`: `plaintiffs[0].x`, `defendants[0].x`,
  `defendants[0].lastName | defendants[0].companyName`, `additional[i].x`, Family's `applicants[*] full legal name` and
  `respondents[*] street, city, province, postal code`.
