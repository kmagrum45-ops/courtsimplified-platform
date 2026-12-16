# Places: the court office on every filled form (round of 15 Dec 2026, B1)

## The fact

The Small Claims court office of the case: for the person being sued, the office on the claim they were served (T2:
London, which she gave); for the person suing, the office they chose. One owner, `courtOfficeOf`
(`src/lib/case-system/caseFile/courtCity.ts`), and every filled form's court-office boxes read it.

T2's Form 10A said "not held in the case record yet" in its court boxes while Form 13A, from the same case, filled London
(owner's Chrome test, 15 Dec 2026). Form 10A's map gave its three court boxes a fixed blank and never asked the owner.
That was row 28 of the court-office places list (docs/status/places/fix-court-office-one-owner.md), left STILL OWN-WAY
for the owner to decide which office a defendant's claim names; the owner decided it in B1 (15 Dec 2026): the office on
the claim served.

## Where it is stored

- The case file's answer under `COURT_OFFICE_QUESTION` (courtCity.ts:20), or the reading's stated office kept only as a
  saved city (readingStated.ts:46); unchanged here.

## Owner

`courtOfficeOf` (caseFile/courtCity.ts), through the shared form boxes `courtOfficeNameBox` and `courtOfficeDetailBoxes`
(`src/lib/case-system/forms/mapHelpers.ts:21`, `:54`).

## Every place

Small Claims form maps with court-office boxes (20), each read for its boxes:

1. `src/lib/case-system/forms/maps/form10A.ts:63` and `:154-156`: a fixed blank (`courtBox`) for "Name of Small Claims
   Court", "Address of Small Claims Court", "Phone number of Small Claims Court". FIXED here: the shared boxes; the
   fixed blank and its `COURT_OFFICE` words (`:52`) are deleted.
2. Already through the owner (each uses `courtOfficeNameBox` and `courtOfficeDetailBoxes`): form7A.ts:59, form8A.ts,
   form9A.ts:43, form11A.ts, form11B.ts, form11_2A.ts, form13A.ts:67, form15A.ts, form15B.ts, form18A.ts, form1B.ts,
   form1C.ts, form20C.ts, form20D.ts, form20E.ts, form20H.ts, form20L.ts, form20M.ts, form20P.ts (19 maps).
3. Small Claims maps with no court-office box (read, nothing to fill): form1A, form9B, form14A, form14B, form14C,
   form14D, form11_3A, form20I, form20R.
4. `docs/status/places/fix-court-office-one-owner.md:65`, row 28: STILL OWN-WAY becomes MOVED (the guard's own count of
   own-way places goes from 4 to 3).

Found and not fixed (a different fact, reported to the owner): 21 of the 28 Family maps (familyForm*.ts) have a "Name of
court" box and none reads an owner; each leaves it blank (familyForm8.ts:32: "The court office is not held in the case
record yet."). There is no owner for a Family court office; `courtOfficeOf` is the Small Claims office.

## Checks

- `test:court-office-one-owner` check 3 widened from Forms 9A and 8A to every Small Claims map in `FORM_MAPS` that has a
  court-office box (by its box names): with the office held, the name box holds the owner's words and no court box says
  "not held"; with none held, every court box is blank with its reason. Sabotage: Form 10A's old fixed blank put back
  fails it.
- Live: T2's Form 10A on the Forms page shows London (small-claims-journeys.spec.ts).

## How searched

- grep `courtOfficeNameBox`, `courtOfficeDetailBoxes`, `courtOfficeOf` in src/lib/case-system/forms/maps (every map).
- grep the box names on screen and in the PDFs: `Small Claims Court`, `Name of court`, `Court office address`.
- grep `courtOfficeNotHeld`, `not held in the case record` (the words T2 saw).
- Read row 28 of docs/status/places/fix-court-office-one-owner.md and its guard (verifyCourtOfficeOneOwner.ts).
