# Places: a plain explanation beside legal terms, on the kind library pages (F7, the rest of phase 3)

## The fact

What a legal term means, in plain words, beside the term wherever the site shows it (owner, 17 Dec 2026, F7 approved: the
opening of the term's glossary entry, word for word, with "More in the glossary"). Phases 1 to 3 (#869, merged 18 Dec 2026)
left the kind library pages (`app/claims/[id]/page.tsx`) until F2 (#870, merged 18 Dec 2026) had changed the same list.
This PR explains the terms there, in the page's court, the same way page 2 does: each line's text, never its bold name.
No new words: every explanation is the existing glossary opening, and no sentence on the page changes.

## Every place

Stored, worked out and wording: unchanged from #869 (`src/lib/content-library/glossary/termExplanations.ts` EXPLAINED_TERMS,
`termsIn`; `termExplanations.generated.json`; `src/lib/case-system/copy/flowCopy.ts` TERM_GLOSSARY_LINK;
`app/_components/TermsExplained.tsx`, the one component).

Shown, on the kind library page (`app/claims/[id]/page.tsx`), in the entry's court (`entry.courtArea`: small-claims, civil,
family, the courts the terms are listed by; `app/claims/[id]/page.tsx:54`). 8 places:

- `app/claims/[id]/page.tsx:63` "brought by" opening (`entry.broughtBy`): 7 terms across all pages.
- `app/claims/[id]/page.tsx:80` each item's explanation (`element.plainExplanation`): 36.
- `app/claims/[id]/page.tsx:88` "Records that tend to matter", each record's why (`category.why`): 3.
- `app/claims/[id]/page.tsx:109` "For the person responding", each explanation (`item.plainExplanation`): 36.
- `app/claims/[id]/page.tsx:110` "For the person responding", when it comes up (`item.whenThisComesUp`): 1.
- `app/claims/[id]/page.tsx:125` "Defences that can come up", each explanation (`concept.plainExplanation`): 384.
- `app/claims/[id]/page.tsx:140` "What the court can order", each explanation (`remedy.plainExplanation`): 0 today, wired so a
  term added there is explained.
- `app/claims/[id]/page.tsx:154` "Procedure notes", each note (`note.note`): 50.

In all: 517 terms on 158 of the 249 kind pages (counted with termsIn over every entry, its court-fit items, defences and
remedies, 18 Dec 2026). Terms: default judgment 275, leave of the court 156, garnishment 28, set aside 23, noted in default
20, writ of seizure and sale 13, territorial division 4, under disability 4, originating process 4.

Not explained, as on page 2: the bold names and headings (each item's name, 6 terms; each consideration's name, 4; the
defence and remedy titles, 0); the evidence examples. A term inside a heading would be a button in the heading.

## Owner

`termsIn` in `src/lib/content-library/glossary/termExplanations.ts` (which terms, in which court), drawn by
`app/_components/TermsExplained.tsx`. The page only passes its text and its court.

## How searched

- `grep -n "TermsExplained" app -r`: every page that explains terms (#869's list), and the kind page holding none.
- Every text the kind page draws (`grep -n "ok(" "app/claims/[id]/page.tsx"`, 16), each run through `termsIn` for its court
  over all 249 entries, to count where the terms are.
- The words the person sees: the eleven phrases (`EXPLAINED_TERMS`), counted as above, not by eye.
- `scripts/verification/verifyTermsExplained.ts`, the wiring list: the kind page added there.
- `grep -rn "ClaimTypePage" scripts`: `verifySourcesFitCourt.ts` renders the page and looked for each item's text in its
  markup; a term's button sits inside the text now, so it reads the page's text (both its checks; from markup, its
  "no statement on another court's source" check would pass on any sentence holding a term).
