# Places: a menu word is never broken in two (owner's fix list of 22 Dec 2026, item 1)

## The fact

Site owner, 22 Dec 2026, item 1: "Top menu breaks words ("Hom e", "Guide s"): never break a menu word, at every width; if
it doesn't fit, use the menu button. Check at 1024, 1280, 1440 and 412 px." Seen on every page of T5's desktop run
50957001914 at 1280 px: the full menu shows from 1024 px (`lg`), and from 1280 px (`xl`) the signed-in email (up to
16rem) joins the same row, so the seven links are squeezed and each word wraps inside its link.

A rule for every page: it is the one header (app/layout.tsx), on every page of every court.

## Every place

Where it is stored: the link list, one copy: `app/layout.tsx:40` `navLinks` (7 links), passed to the desktop row, the
phone menu and the footer.

Where a menu or a row of menu words is drawn (6):
- `app/layout.tsx:81` the desktop row (`nav aria-label="Primary"`): the 7 links and `AuthNavAction` (email, My Workspace,
  Log out). **The one that broke.** Fixed: shown only from `xl` (1280 px), every link and control `whitespace-nowrap`; the
  email only from `2xl` (1536 px), at most 12rem wide (was 16rem), so the row still fits the page's 1280 px width. Below
  `xl` the menu button.
- `app/_components/MobileNav.tsx:23` the menu button and its list (`lg:hidden` -> `xl:hidden`, so the button shows
  wherever the row does not); its items are one per line already.
- `app/_components/AuthNavAction.tsx:62-75` My Workspace and Log out: `whitespace-nowrap`.
- `app/layout.tsx:124` the footer's links: `whitespace-nowrap` on each, so a two-word link ("Case types", "My Workspace")
  moves to the next line whole.
- `app/forms/guide/page.tsx:67` the court choice pills: `whitespace-nowrap`.
- `app/cases/_components/CaseWorkspace.tsx:420` the section pills: `whitespace-nowrap`.

Already never broken (looked at, not changed): `app/cases/[id]/layout.tsx:363` the case tabs (`whitespace-nowrap`, wrap
whole onto a second line on a phone, owner's decision of 9 Dec 2026); `app/guides/[id]/page.tsx:46` a numbered list of
headings (sentences, not menu words).

Given to the AI: none.

## How searched

`grep -rn "navLinks|aria-label=\"Primary\"|<nav" app src --include=*.tsx`; the menu's words ("Courthouses", "Glossary");
`grep -rn "Case sections|Parts of this section|Choose a court"`.

## Owner

`app/layout.tsx` `navLinks` and its desktop row; the check: `tests/browser/header-account.spec.ts` (every menu word on one
line at 412, 1024, 1280, 1440 and 1600 px, signed in, and the menu button visible wherever the row is not).
