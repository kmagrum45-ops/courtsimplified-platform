# Places: the case's facts list lives on the Overview only; other tabs link to it (BIG TEST 1, item 9, Part 5)

## The fact

Site owner, 19 Dec 2026, BIG TEST 1 item 9: "The facts list lives in ONE place: the Overview. Forms and other tabs link to it
("Your case details") and never repeat it." Site owner, 21 Dec 2026, no-credit order 1d: Part 5 for every court.

Kept: site owner, round of 15 Dec 2026, D2: the Case file tab prints every fact the case holds (court office, claim number,
both parties with addresses, the own claim, the conference), with no links or buttons. It is the printable record, not a
second list on screen to read from; it stays.

In one line: "What we have so far" (CaseFactsPanel) is drawn on the Overview; the Forms tab shows a "Your case details" link to
it instead. All courts; both sides.

## Every place

Stored: nothing changes (the case file, caseFileOfMaster / shownCaseFileOfMaster).

Worked out: `app/cases/_components/CaseFactsPanel.tsx:15` CaseFactsPanel (CaseFilePanel over shownCaseFileOfMaster), the one
facts list.

Shown (4):
- `app/cases/[id]/page.tsx:231` the Overview: the list. Stays, the one place (now with the anchor "case-details").
- `app/cases/[id]/forms/page.tsx:58` the Forms tab: the list again, above the forms. Replaced by the link.
- `app/cases/[id]/case-file/page.tsx:168` the Case file tab, printed (D2): stays.
- `app/cases/[id]/layout.tsx:296` the confirm-again gate (CaseFilePanel), shown instead of every tab until the person confirms:
  there is no Overview to link to yet: stays.
- Other tabs (documents, drafts, timeline): no facts list (grep below).

## The change

- `app/cases/[id]/forms/page.tsx`: the link "Your case details" to the Overview's list, never the list.
- `app/cases/[id]/page.tsx`: the list's anchor ("case-details").
- `src/lib/case-system/copy/caseWords.ts`: CASE_DETAILS_LINK.
- A check: no tab but the Overview and the printed Case file draws CaseFactsPanel; the Forms tab links to it.

## Not covered yet

- Live rows: the Forms tab with the link and no list; the link lands on the Overview's list. Owed when credit is back.

## Owner

`app/cases/_components/CaseFactsPanel.tsx` (the list) on `app/cases/[id]/page.tsx` (its one place).

## How searched

grep -rn "<CaseFilePanel|<CaseFactsPanel|Your case details" app; grep -rln "CaseFilePanel|reviewLines(|heldExtraLines|WhatWeHave|
CaseFactsPanel" app/cases app/forms (no other tab draws facts); grep -rn "CaseFactsPanel|case-file-line" scripts tests (what the
suites and browser tests read: the Overview and the printed Case file, not the Forms tab).
