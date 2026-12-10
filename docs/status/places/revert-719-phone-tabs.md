# Places list: revert/719-phone-tabs (revert #719, the phone tab row)

## The fact

The case pages' tab row (#719 made it wrap on a phone). Reverted because main's acceptance run failed after it merged, and
the commit before it passed beside it, started at the same time (10 Dec 2026):

- run 48485290467, check/main-before-719 (5aad8daa): 328 pages, 0 failing;
- run 48485294898, main (39244653, #719): 185 pages, 48 failing;
- earlier on main: runs 48473211050 (33 failing) and 48478193393 (39 failing).

Every failure was the same: "page 1's questions never showed under the story" on the home page, after the reading started.
The mechanism is not known yet: #719 changed only class names in app/cases/[id]/layout.tsx. Rule: revert first.

## Every place

Count: 1 place, shown.
- Shown: app/cases/[id]/layout.tsx:335-336 (the nav and its ul) and :346 (each tab's Link), restored to before #719.
- Stored: nothing. Worked out: app/cases/[id]/layout.tsx SECTIONS (unchanged).
- docs/status/places/fix-phone-case-tabs.md (#719's places list) is removed with it.

## How searched

`git show --stat 39244653`: the two files #719 changed; this revert changes the same two back.

## Owner

app/cases/[id]/layout.tsx SECTIONS and its one row.
