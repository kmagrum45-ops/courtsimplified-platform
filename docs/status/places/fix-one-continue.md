# Places: one Continue on page 1 once the story is read (E1)

## The fact

The way on from page 1's reading of the story. Site owner, round of 18 Dec 2026, E1: "Page 1: one Continue button (T1
saw "Continue with Small Claims" and "Continue" together)". Live run 50501194441, TT1-04 "Here is what we understood":
the reading card's "Continue with Small Claims" and, under the AI note, the story form's own "Continue" (`read-story`),
which would only read the same story again.

Courts: Small Claims page 1 (the two pages, `twoPages`), the person suing and the person sued. Civil and Family's page
keeps "Check again" beside the card: not in the owner's item, and that button is how those pages read a changed story.

## Every place

Stored: nothing new. The reading is held by `understood` (useIntakeState "home"/"understood", current only while
`readFrom` is the story in the box, `readIsCurrent`); the questions open with `continuedWith`.

Worked out / shown (1 file):
- `app/_components/HomeLocationGate.tsx:904` the `read-story` button. Not drawn while "Before you start" shows
  (its own Continue), nor while the questions are open on the story they read. Now also not drawn on the Small Claims
  page 1 while a reading of the story in the box is shown with its own way on (`twoPages && understood && !questionsOpen`).
  Editing the story makes the reading not current (`readIsCurrent` false), so the button comes back to read it again.
- `app/_components/CaseUnderstandingCard.tsx:252` "Continue with {PATH_LABEL[suggested]}" (and `:265`, the switch offer):
  the one way on while the card shows. Unchanged.

## How searched

- `git grep "Continue with"` over app and src: CaseUnderstandingCard.tsx:252/282, HomeLocationGate.tsx:671/870,
  TribunalNotice.tsx:70, builder/page.tsx:1865 (the old builder gate, not page 1 of the two pages).
- `git grep "\"Continue\"\|>Continue<"` over app/_components and app/builder/_flow: HomeLocationGate.tsx:904,
  IntakeReviewPanel.tsx:614 (Civil/Family review, not page 1).
- `git grep "read-story\""` over tests and scripts: verifyUiFaults.ts:255 (check f, one Continue beside the notice) and
  14 live specs that press it before any reading shows (unaffected: the button is drawn until a reading is current).

## Owner

`app/_components/HomeLocationGate.tsx`, the `read-story` button's one condition.
