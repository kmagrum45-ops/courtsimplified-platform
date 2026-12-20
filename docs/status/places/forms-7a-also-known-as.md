# Places list: forms/7a-also-known-as (owner's live test, 19 Dec 2026, story T3, item 2)

## The fact

A party's other name ("Also known as") on the official forms. The owner, verbatim: ""Also known as": 20R fills the
defendant's "Also known as" with "Brightline Renovations" but 7A leaves it blank because its field is shared with the
plaintiff's. For every form whose plaintiff and defendant "Also known as" share one field, leave it blank and give the
reason line with the exact text to write by hand: "Write '<name>' by hand in the defendant's 'Also known as' box." Forms
with separate fields fill them."

Courts: Small Claims (no Family form has an "Also known as" box for the parties). Both sides.

## Every place

Stored (one place):
- src/lib/case-system/parties/parties.ts:25 — the party's detail `alsoKnownAs` (the Parties step; the own claim's party). Not changed.

Worked out (filled on a form):
- src/lib/case-system/forms/partyBoxes.ts:58 partyBoxes — fills a separate "Also known as" box from the party's `alsoKnownAs`: Forms 1A, 9A, 10A, 11B, 11.2A, 15A, 20C, 20D, 20E. Not changed.
- src/lib/case-system/forms/maps/enforcementBoxes.ts:66 onlyDebtorNameBoxes — the debtor's: Forms 11B (Defendant 1), 20R. Not changed.
- src/lib/case-system/forms/maps/form7A.ts:68-70 — the one box the PDF shares between the plaintiff's and the defendant's "Also known as" ("Any other names the plaintiff is known by", two widgets): blank with a reason that named no name. Changed: blank with the exact words to write by hand.
- src/lib/case-system/copy/formBoxCopy.ts — the reason's words, by id (alsoKnownAsByHand). Added.

Shown:
- app/_components/FilledForm.tsx — each box's state and reason, from fillForm. Not changed.
- The printed PDF (officialPdf.ts filledFormPdf) — the shared box stays blank. Not changed.
- app/_components/PartiesStep.tsx:61, 273, 360; app/builder/_flow/OwnClaimPartyBoxes.tsx:50, 72; src/lib/case-system/caseFile/storyLines.ts:195 — where the other name is asked and shown. Not changed.

Read by checks:
- scripts/verification/verifyFormMapsMore.ts — test:form-maps: a new check that every form's "Also known as" box fills from the party's other name, and Form 7A's shared box is blank with the exact line.

## How searched

- Every official PDF's box names searched for "also known as", "known", "other name", "aka" (boxGeometry.json) with their
  widget counts: only Form 7A's "Any other names the plaintiff is known by" is one name over two widgets (the plaintiff's
  and the defendant's); every other form gives each party its own box (11.2A's two names each repeat on two pages).
- grep alsoKnownAs and "Also known as" over app and src.

## Owner

src/lib/case-system/parties/parties.ts (the party's alsoKnownAs) holds the fact; partyBoxes.ts and form7A.ts put it on
the forms. Lane B (forms).
