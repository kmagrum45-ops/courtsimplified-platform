# Places: Form 1A (Additional Parties) offered with every form that ticks "listed on attached Form 1A"

## The fact

Which filled Form 1A copies a case's form comes with (the owner's batch of 28 Dec 2026, item 7: "Form 1A (Additional
Parties) for the third defendant onward, or as the form requires"; the owner's item 3 of 11 Dec 2026: "Forms 9A, 15A and
11.2A have a 'listed on attached Form 1A' tick, but Form 1A is offered only on the 7A card").

What the form requires (the official PDFs, docs/sources/forms/): Forms 7A, 9A, 11B, 11.2A and 15A each have one box for
the first plaintiff and one for the first defendant, and an "Additional plaintiff(s) / defendant(s) listed on attached
Form 1A" tick; Form 1A holds three parties to a copy. So Form 1A is needed from the SECOND party on a side, not the third
(L-1, two defendants: one copy, Defendant No. 2, TEST Brightline Renovations).

The cause: the Form 1A downloads were built in FilledForm7A.tsx only; the other forms ticked the box and offered no
Form 1A.

The rule now: a form comes with the Form 1A copies exactly when its map ticks one of those two boxes for this case (the
map's own tick, so the offer and the tick can never disagree). Form 10A is unchanged: its tick is left for the person to
fill by hand (site owner, 26 Nov and 11 Dec 2026), so it offers none. Never offered with one party on each side.

Courts: Small Claims only (Form 1A is a Small Claims form). Sides: both.

## Every place

Stored (1, not changed): the parties by side (`FormContext.plaintiffs` / `defendants`, `src/lib/case-system/forms/formContext.ts:95`, from the case
file's one owner of parties).

Worked out (1):
- `src/lib/case-system/forms/maps/form1A.ts:40` (CHANGED, THE ONE OWNER): `form1AFor(map, ctx)`, the copies a form comes
  with: `form1ACopies(additionalParties(...))` when the map ticks "Additional plaintiff(s) listed on attached Form 1A" or
  "Additional defendant(s) listed on attached Form 1A", else none.

Shown (2):
- `app/_components/FilledForm.tsx:82` (CHANGED, form1ADownloads, read at :112): every filled form draws its Form 1A downloads from `form1AFor` (the
  "Download filled Form 1A: {names}" buttons, wording unchanged).
- `app/_components/FilledForm7A.tsx:16` (CHANGED): no longer builds its own; it is the shared FilledForm with Form 7A.

Served (1, not changed): `app/api/cases/forms/filled/route.ts:57` fills each copy from the same `form1ACopies`.

Checked:
- `scripts/verification/verifyFormMaps.ts:167` (CHANGED, check 9): every map that ticks either box offers the copies, every other
  map offers none, and one party each side offers none.
- `tests/browser/acceptance/small-claims-journeys.spec.ts:2096` + `tests/browser/acceptance/journeyRows.ts:165` (CHANGED): the live L-1 run downloads
  the Form 1A copy with Form 7A and reads its boxes (Defendant No. 2, the name, the address).

## How searched

- `grep -rn "form1ACopies\|additionalParties(\|FORM_1A\b" app src scripts tests`: the 7A component, the route, the
  maps index and the checks; no other place builds Form 1A downloads.
- `grep -rln '"Additional plaintiff(s) listed on attached Form 1A"\|"Additional defendant(s) listed on attached Form 1A"'
  src/lib/case-system/forms/maps/`: 7A, 9A, 10A, 11B, 11.2A, 15A (10A's ticks are by hand).
- `grep -n "Form 1A" src/lib/case-system/forms/maps/*.ts`: the enforcement forms (20C, 20D, 20E) have "Additional
  party(ies)" ticks of their own, and their debtors go on Form 1A.1, which the site does not fill: unchanged.

## Owner

Lane A (this branch). Lane B checks the downloaded Form 1A PDF in the batch's live round.
