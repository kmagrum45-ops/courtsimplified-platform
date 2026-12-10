# Places list: fix/phone-case-tabs (every case tab name shows in full on a phone)

## The fact

The case pages' tab names. Site owner's decision 4 of 9 Dec 2026 (after #715): on a phone the "Forms" and "Drafts" tab names
are cut off (224 phone pages of the #715 runs; the phone run of #717, on 59e79c74: 224 of 327 pages, each "cut off at the
screen's edge" for "Forms", "Drafts" and "Case file", rules.ts "(phone) nothing cut off"). The tab row was one line that
scrolls sideways (`overflow-x-auto` with `min-w-max`), so on a 390 px screen the last three tabs sat past its edge.

## Every place

Stored: nothing (the tab list is code).

Worked out: app/cases/[id]/layout.tsx:64-71 SECTIONS (the one list of tabs: Overview, Timeline, Documents, Forms, Drafts,
Case file), the one owner.

Shown: app/cases/[id]/layout.tsx:335-356, the one tab row, on every case page (Overview, Timeline, Documents, Forms, Drafts,
Case file). The fix: the row wraps onto a second line on a narrow screen instead of scrolling, so every name is on the screen;
on a wide screen it is one line as before.

No other row scrolls sideways (grep `min-w-max`: only this row; `overflow-x-auto` elsewhere is a text box,
ChildSupportIntake.tsx:686, and a table, ChildSupportTableCard.tsx:148, neither a row of names).

## How searched

grep `min-w-max`, `overflow-x-auto`, `Case sections`, `SECTIONS`, `case-tab-`; the phone run's cut-off names (all 224 failing
pages name only these three tabs: scratchpad phone-717/table.md).

## Owner

app/cases/[id]/layout.tsx SECTIONS and its one row.
