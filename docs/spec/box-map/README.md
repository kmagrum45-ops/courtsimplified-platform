# The box map: every box has a source

The owner's standing job for Lane B, 27 Dec 2026, Part 1. Every box and line a person sees in a Small Claims case: where it
is, the one case-record field it reads, where that field comes from, the page it is confirmed on, what shows when it is
empty, and, for form boxes, the form's own words and the rules that name the form. Plus a free check (no AI calls) that every
box whose answer is in the story is filled, with the story's value, on every page and form that has it.

## Lane B's form-map work, in five lines (27 Dec 2026)

1. **Finished:** maps for all 29 Small Claims forms and 28 Family forms; box labels (C1, complete 20 Dec); the shared fit check (#898); the 7A "Also known as" rule (#899); Form 13A's witness rows (#914, 20 Dec).
2. **In progress:** story L-1 in the box map (owner, 27 Dec, through Lane A); its rows run on the saved reading now on main. Waiting on the owner: wording for s. 18 and s. 20 to 23, the revised 14C details, the five Civil Word-file decisions, and the 30B/29E court-label boxes.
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

- **What each story says:** `scripts/verification/boxMap/storyFacts.ts` copies each value word for word from the saved story: names, addresses, phones, emails, other names, the people, the claim number, the court office and the amount. Stories: F-1, S1, S2, S3 (Daniel), S4, T5 and L-1, with every saved real reading of each (17 readings). Each other-side party also carries whether it is a person or a business, and L-1's business carries "incorporation not known". A value the person types on page 1 that the story does not write (L-1's postal codes and the defendants' address and phone) is marked `notInStory`. Page 1 as first drawn does not show a typed value as a story entry, so page 1 makes no row for it (listed in `results.md` under "Checked live only" for the live tester). The saved case holds the typed answer (L-1.json `given`, applied by `savedCase.ts` since #969), so page 2, the Overview, the Case file and the forms check it.
- **Where each value must appear:** from the box map (`scripts/verification/boxMap/fields.ts`):
  - **Pages:** every page line that is that field's box: page 1, "Your case, together", the Overview and the Case file.
  - **Step forms:** a form of the case's step must hold the value, and a blank box there is a FAIL.
  - **Other forms:** on every other Small Claims form, a value the form fills must be the story's.
- **How values are compared:** spaces, commas, capitals and "Ontario"/"ON" are evened out; phones by their digits; amounts by their figure. A first-name box and a last-name box are read together as one name.
- **The pages as the box map reads them** (`scripts/verification/boxMap/views.ts`): the shared page views of `savedReadings/pages.ts` (test:saved-readings), which since #969 give page 1 as it draws itself: the parties' entries, the people and the questions, plus which case it is, the claim number and the court office, as the story gives them (`caseFile/flowAnswers.ts pageOneStoryLines`). Two kinds of line get a label so they can be matched: page 1's "X of Y" question (`parties.ts againstQuestionOf`, "against: TEST Mike Doyle | TEST Brightline Renovations"), and page 2's line for each party the record already holds ("Other party listed"). The amount is page 2 only, and its page 1 row passes when page 1 does NOT show it (site owner, 27 Dec 2026: "Page 1 shows who and which case (parties, claim number, court office); the money is shown and confirmed on page 2, so it isn't shown twice"). A case fact page 1 asked because the story does not state it (L-1's court office) has no page 1 row; it is listed under "Checked live only", and every later page still checks it.
- **The parties as a whole** (owner, 27 Dec, for L-1; held to every story):
  - **How many:** exactly as many other-side parties as the story names on page 1 (its numbered "other:<n>" entries), "Your case, together" ("The other party" and "Also named"), the Overview and the Case file ("otherParty"), each draft's "Defendant" lines, and the plaintiffs and defendants every form is filled from (Form 7A, then Form 1A's copies). A third defendant after confirming is a FAIL.
  - **Person or business:** page 1's name entry for each party (a company's name, or a person's), and every form's name boxes (a company's whole name in the last-name box with no first name; a person's first name in its own box).
  - **Business name or other name they use:** the `alsoKnownAs` value on every page and form that has the box (Form 7A's "Also known as").
  - **No legal name demanded** for a business whose incorporation the story does not know: no line on page 1 or "Your case, together" asks for a legal name.
- **Reasons** (owner, 27 Dec, for L-1): on every form, numbered 1 to n, with no phone, email or postal code; on Form 7A, the paragraphs in date order. The date-order rule was stated for Form 7A, so on a defence (Form 9A, 10A), whose approved A1 frames put the plaintiff's claim before the defendant's own account, a date-order break alone is listed under "Owner to decide", neither PASS nor FAIL. A paragraph's date is the first it gives (a date with no year takes the year the paragraph writes next; a date whose paragraph writes no year at all is a reference, such as a contract term, and is not ordered). The closing paragraph saying what the person asks for is not an event and is not ordered.
- **Self-tests:** S3's page 1 with its claim number line removed is reported FAIL, the owner's example (with the page 1 rule above, the real S3 page 1 fails it as well). S1's Overview with a third other party, S1's company shown on page 1 as a person, S1's amount shown on page 1, and reasons out of number, out of date order or with a phone, email or postal code are each reported FAIL.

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

## With L-1 and the parties checks (27 Dec 2026, main at 83b566882)

2,309 rows: **2,263 PASS, 46 FAIL**, none for the owner to decide. Of the 46, 13 are the page 1 rows above, 2 are L-1's
court office and amount on page 1 (the same fault), and 31 are L-1's second defendant:

| Story | Page or form | Box | Expected | Shown |
|---|---|---|---|---|
| L-1 | page 1, page 2, Overview, Case file | the other side: number of parties | 2 | 1: TEST Mike Doyle |
| L-1 | page 1, page 2, Overview, Case file | other party 2: name | TEST Brightline Renovations | no line |
| L-1 | drafts your-story, affidavit-outline, starting-document | defendants: number of parties | 2 | 1: TEST Mike Doyle |
| L-1 | 7A + 1A (every form's parties) | defendants | 2 | 1: TEST Mike Doyle |
| L-1 | forms 1B, 1C, 8A, 9A, 9B, 11A, 11.3A, 13A, 14A, 14B, 14C, 14D, 15B, 18A, 20H, 20L, 20M, 20P, 20R | defendant(s) | TEST Brightline Renovations | TEST Mike Doyle only |

Why, as the saved reading shows it: the reading holds one other party, TEST Mike Doyle, with "TEST Brightline Renovations"
as his business name (`otherPartyBusinessName`). Suing TEST Brightline Renovations as a second, separate defendant was the
owner's answer on page 1 in the live run, which the saved reading does not record. So the free check sees one defendant.
Lane A's bundle 2 (one row per party, every defendant on every page) is the fix in progress; the check reruns when it
merges.

What L-1 already passes: TEST Mike Doyle is a person on page 1; his business name shows on page 1, page 2, the Overview
and the Case file as "Business name or other name they use: TEST Brightline Renovations"; no page asks for a legal name;
Form 7A's reasons are 6 numbered paragraphs in date order with no phone, email or postal code.

**S3's Form 9A** now passes: since #965 its 5 reasons paragraphs are in date order, so the earlier owner question is not
needed for S3. The rule stays: on a defence, a date-order break alone is listed under "Owner to decide".

Every other story's party count, each party's person-or-business, and the reasons PASS on every page, draft and form.

## After #967 (bundle 2) and the owner's amount decision (27 Dec 2026, main at e16e76fca)

2,308 rows: **2,277 PASS, 31 FAIL**, none for the owner to decide.

- **Page 1 passes for every story.** S3 shows "Claim number: SC-26-00412" and "Court office where the claim is filed:
  Hamilton"; F-1, S1, S2, S4 and T5 show "Court office you will file at: " with Kingston, Oshawa, Toronto, London and
  Ottawa. No story shows its amount on page 1.
- **L-1's court office** was asked on page 1 ("Which Small Claims court office will you file your claim at?", answered
  "Ottawa"), not stated in the story, so its earlier page 1 FAIL was this check's error. It is now under "Checked live
  only", and the Overview, the Case file and the forms still check it.
- **The 31 FAILs are all L-1's second defendant** (the table above, unchanged). They wait for L-1's saved case to hold the
  owner's page 1 answer "sue both", made through bundle 2's own functions (`againstQuestionOf`, `withAgainstChosen(...,
  "both", ...)`, incorporated "unknown", `withSameAddressAs`). That belongs in the saved-case builder
  (`scripts/verification/savedReadings/savedCase.ts`), which Lane A owns.

## After #969 (L-1's page 1 answers in its saved case; page 1's view in pages.ts) (27 Dec 2026)

2,365 rows: **2,365 PASS, 0 FAIL**, 2 for the owner to decide.

- **L-1 has exactly two defendants everywhere the free check can see.** Page 1 as first drawn shows TEST Mike Doyle's entry
  and the "X of Y" question naming TEST Brightline Renovations. Page 2, the Overview, the Case file, the three drafts and
  every form's party boxes show both. Both have 310 TEST Industrial Avenue, Unit 4, Ottawa, Ontario K1G 0Z4 and
  613-555-0193 on page 2, the Overview, the Case file and the forms. Laura's postal code K2K 1R3 is checked the same way.
- **Form 7A's "Also known as", both sides:** the official form gives the plaintiff's and the defendant's boxes one name, so
  each side's other name is written by hand: the plaintiff's on the box's own line, the defendant's as the note on the
  defendant's name box (`form7A.ts`, the owner's item 7 of 24 Dec 2026). The check now reads both, so the defendant's
  other name is checked too: L-1 ("Write 'TEST Brightline Renovations' by hand in the defendant's 'Also known as' box.")
  and T5 (Rideau Auto Care) pass. Before, only the plaintiff's side was read.
- **New self-test:** L-1's page 2 without TEST Brightline Renovations is reported FAIL, on the count and on its name.
- **Owner to decide (2 rows, the Overview and the Case file):** the owner's L-1 order says Defendant 1 is "TEST Mike Doyle,
  a person, using the business name TEST Brightline Renovations (r. 5.06(1))", and TEST Brightline Renovations is also
  Defendant 2. These two pages list both defendants, each with its address and phone, but do not show "Business name or
  other name they use: TEST Brightline Renovations" under TEST Mike Doyle. Should they? Page 1 and page 2 show it, and
  Form 7A writes it (the note above).

## For Lane A (Lane B fixes none of these)

1. **Done in #967:** page 1 draws the claim number and the court office as story lines; the amount stays on page 2 (the owner's decision).
2. **Done in #969:** the free page builder's page 1 is what page 1 draws; the box map reads that one view.
3. **The Overview and the Case file may show lines twice.** The list is above and in `flags.md` section 6.
4. **Boxes reading more than one place** (`flags.md` section 3): confirm each alternative is the one record's own input. Examples are the claim number's question ids and Form 10A's own-claim party.
5. **Fields no page shows before a form uses them** (`flags.md` section 2): the representative, under 18, the person's side, the further-party ticks, the reasons and the own claim.
6. **Done in #969:** L-1's saved case holds the owner's page 1 answers ("sue both", "I don't know" if incorporated, the addresses, "Same address as Defendant 1"), and TEST Brightline Renovations is on every page, draft and form.

## Part 2 (the live tester)

This waits on two things: the owner filling in the production test account's private local file (Lane A named it; its lines are empty), and Lane A's `prodTestAccount.ts` and `prodRun.sh` merging, which Lane B will use rather than a copy. Then each run will be on courtsimplified.com's live site in a real browser, only for the stories a live merge
affects, comparing every page and downloaded PDF against this map. The password is never printed, committed or captured in
a screenshot.
