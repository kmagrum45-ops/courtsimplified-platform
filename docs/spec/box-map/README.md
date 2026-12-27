# The box map: every box has a source

The owner's standing job for Lane B, 27 Dec 2026, Part 1. Every box and line a person sees in a Small Claims case: where it
is, the one case-record field it reads, where that field comes from, the page it is confirmed on, what shows when it is
empty, and, for form boxes, the form's own words and the rules that name the form. Plus a free check (no AI calls) that every
box whose answer is in the story is filled, with the story's value, on every page and form that has it.

## Lane B's form-map work, in five lines (27 Dec 2026)

1. **Finished:** maps for all 29 Small Claims forms and 28 Family forms; box labels (C1, complete 20 Dec); the shared fit check (#898); the 7A "Also known as" rule (#899); Form 13A's witness rows (#914, 20 Dec).
2. **In progress:** story L-1 in the box map (owner, 27 Dec, through Lane A), waiting for Lane A's saved reading. Waiting on the owner: wording for s. 18 and s. 20 to 23, the revised 14C details, the five Civil Word-file decisions, and the 30B/29E court-label boxes.
3. **Lane B owns:** `src/lib/case-system/forms/maps/`, `docs/sources/forms/`, `boxGeometry.json` and the font maps (through `scripts/forms`), `docs/forms/` with the samples, `textFit.ts`, `boxLabel.ts` and `labelCorrections.ts`, the form rule index and guide (approved wording only), and `test:form-maps`.
4. **New in this job:** `docs/spec/box-map/`, `scripts/verification/boxMap/`, `scripts/verification/buildBoxMap.ts` and `scripts/verification/verifyBoxMapStories.ts`.
5. **Not Lane B's:** the pages, the case record and the free page builder (`scripts/verification/savedReadings/`, `test:saved-readings`). These belong to Lane A, so every FAIL below goes to Lane A.

## What is here

| File | What | Made by |
|---|---|---|
| `fields.md` | every case-record field a box reads: the record field, where it comes from, where it is confirmed, what shows when empty | `buildBoxMap.ts` |
| `forms.md` | all 1,506 boxes of the 29 Small Claims forms: PDF page, box as printed, label shown, field and whose, source, if empty, the form's own words; above each form, the rules that name it | `buildBoxMap.ts` |
| `pages.md` | every page in the person's order (intake, "Here is what we understood", page 1, "Your case, together", Overview, Next step, Timeline, Documents, Case file, Drafts, Forms): each line, the shared function that draws it, its field, where it comes from, where it is confirmed, and the stories it showed in | `buildBoxMap.ts` |
| `flags.md` | boxes with no field, fields no page fills, boxes reading more than one place, page lines no rule reads, the gap in the page builder for page 1, lines shown twice on one page | `buildBoxMap.ts` |
| `results.md` | the free check's table: story, page or form, box, expected, shown, PASS/FAIL | `verifyBoxMapStories.ts` |

Every generated file is built from the code, so rerun the scripts after a change rather than editing the files:

```
node --import tsx scripts/verification/buildBoxMap.ts
node --import tsx scripts/verification/verifyBoxMapStories.ts --report docs/spec/box-map/results.md
```

(In a worktree without `.env.local`, set `NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co` and
`NEXT_PUBLIC_SUPABASE_ANON_KEY=placeholder`. Neither script calls a database or any AI.) The check is not yet an npm
script: Lane B may not edit `package.json` in this job, so Lane A can wire it as `test:box-map` if it should run in CI.

## How the check works

- **What each story says:** `scripts/verification/boxMap/storyFacts.ts` copies each value word for word from the saved story: names, addresses, phones, emails, other names, the people, the claim number, the court office and the amount. Stories: F-1, S1, S2, S3 (Daniel), S4, T5 and L-1, with every saved real reading of each (16 readings; L-1's is not on main yet). Each other-side party also carries whether it is a person or a business, and L-1's business carries "incorporation not known". A value the person types on page 1 that the story does not write (L-1's postal codes and the defendants' address and phone) is marked `notInStory`: the saved reading does not hold it, so it is listed in `results.md` under "Checked live only" for the live tester, never counted PASS or FAIL.
- **Where each value must appear:** from the box map (`scripts/verification/boxMap/fields.ts`):
  - **Pages:** every page line that is that field's box: page 1, "Your case, together", the Overview and the Case file.
  - **Step forms:** a form of the case's step must hold the value, and a blank box there is a FAIL.
  - **Other forms:** on every other Small Claims form, a value the form fills must be the story's.
- **How values are compared:** spaces, commas, capitals and "Ontario"/"ON" are evened out; phones by their digits; amounts by their figure. A first-name box and a last-name box are read together as one name.
- **Page 1 as it really draws:** the parties' entries, the people and the questions. Case facts the story gives are held from the story and not drawn there; see flag 5 in `flags.md`.
- **The parties as a whole** (owner, 27 Dec, for L-1; held to every story):
  - **How many:** exactly as many other-side parties as the story names on page 1 (its numbered "other:<n>" entries), "Your case, together" ("The other party" and "Also named"), the Overview and the Case file ("otherParty"), each draft's "Defendant" lines, and the plaintiffs and defendants every form is filled from (Form 7A, then Form 1A's copies). A third defendant after confirming is a FAIL.
  - **Person or business:** page 1's name entry for each party (a company's name, or a person's), and every form's name boxes (a company's whole name in the last-name box with no first name; a person's first name in its own box).
  - **Business name or other name they use:** the `alsoKnownAs` value on every page and form that has the box (Form 7A's "Also known as").
  - **No legal name demanded** for a business whose incorporation the story does not know: no line on page 1 or "Your case, together" asks for a legal name.
- **Reasons** (owner, 27 Dec, for L-1): on every form, numbered 1 to n, with no phone, email or postal code; on Form 7A, the paragraphs in date order. The date-order rule was stated for Form 7A, so on a defence (Form 9A, 10A), whose approved A1 frames put the plaintiff's claim before the defendant's own account, a date-order break alone is listed under "Owner to decide", neither PASS nor FAIL. A paragraph's date is the first it gives (a date with no year takes the year the paragraph writes next; a date whose paragraph writes no year at all is a reference, such as a contract term, and is not ordered). The closing paragraph saying what the person asks for is not an event and is not ordered.
- **Self-tests:** S3's page 1 with its claim number line removed is reported FAIL, the owner's example (with the page 1 rule above, the real S3 page 1 fails it as well). S1's Overview with a third other party, S1's company shown on page 1 as a person, and reasons out of number, out of date order or with a phone, email or postal code are each reported FAIL.

## First results (27 Dec 2026, main at 4b8b298cd)

1,941 rows: **1,928 PASS, 13 FAIL**. Every FAIL is the same kind: page 1 does not show a case fact the story gives.

| Story | Page | Box | Expected | Shown |
|---|---|---|---|---|
| S3 | page 1 | claim number | SC-26-00412 | no line |
| F-1, S1, S2, S3, S4, T5 | page 1 | court office | Kingston, Oshawa, Toronto, Hamilton, London, Ottawa | no line |
| F-1, S1, S2, S3, S4, T5 | page 1 | amount | $5,500, $9,000, $4,250, $3,200, $6,200, $8,895 | no line |

Every party detail (name, address, phone, email, other name), every person, and the claim number, court office and amount
PASS on "Your case, together", the Overview and the Case file, and in every filled form box. That includes Form 1A's
further parties for F-1 and S1, and the 7A "Also known as" by-hand line for S2 and T5. `results.md` has every row.

**Shown twice on one page:** the Overview and the Case file show some lines twice, as the page's own shared functions build them:
- the interest lines, the court office, "Paid to you" and "Contract price", in F-1, S1, S2, S4 and T5;
- S3's "Your side of what happened", the claim number, the issued date and "What you accept you owe";
- S3's deadline, on the Case file.

These need confirming on screen (`flags.md` section 6).

## With L-1 and the parties checks (27 Dec 2026, main at 532ac146f)

2,054 rows: **2,040 PASS, 14 FAIL**, 1 for the owner to decide: the 13 above, plus L-1's missing reading.

| Story | Page or form | Box | Expected | Shown |
|---|---|---|---|---|
| L-1 | every page and form | saved reading | `scripts/verification/fixtures/saved-readings/L-1.json` | not on main yet |

**Owner to decide:** S3's Form 9A reasons put paragraph 4, "June 2, 2026" (the arborist's inspection), after paragraph 3, "August 14, 2026" (the branch falling, in the plaintiff's claim as paragraph 3 restates it). The question: may a defence's paragraph restating the plaintiff's claim come before the defendant's own earlier dated account? Lane A puts it to the owner.

Every story's party count, each party's person-or-business, and the reasons of F-1, S1, S2, S4 and T5 PASS on every page,
draft and form. L-1's rows run as soon as its saved reading is on main; Lane A expects them to fail until its parties fix
lands (three defendants after confirming).

## For Lane A (Lane B fixes none of these)

1. **Page 1 does not show the story's case facts as "from your story" lines.** These are the claim number (S3), the court office (all six stories) and the amount (all six). The owner's rule is that every value the story gives shows on page 1.
2. **The free page builder credits page 1 with review lines that page 1 does not draw.** The builder is `scripts/verification/savedReadings/pages.ts`, and the lines come from `reviewWords(built.pageOne)`. So `test:saved-readings` passes page 1 rows the screen does not show, S3's claim number among them.
3. **The Overview and the Case file may show lines twice.** The list is above and in `flags.md` section 6.
4. **Boxes reading more than one place** (`flags.md` section 3): confirm each alternative is the one record's own input. Examples are the claim number's question ids and Form 10A's own-claim party.
5. **Fields no page shows before a form uses them** (`flags.md` section 2): the representative, under 18, the person's side, the further-party ticks, the reasons and the own claim.
6. **L-1's saved reading:** add `scripts/verification/fixtures/saved-readings/L-1.json` (Lane A's fix/l1-events-evidence); the check then runs every L-1 row.

## Part 2 (the live tester)

This waits on two things: the owner filling in the production test account's private local file (Lane A named it; its lines are empty), and Lane A's `prodTestAccount.ts` and `prodRun.sh` merging, which Lane B will use rather than a copy. Then each run will be on courtsimplified.com's live site in a real browser, only for the stories a live merge
affects, comparing every page and downloaded PDF against this map. The password is never printed, committed or captured in
a screenshot.
