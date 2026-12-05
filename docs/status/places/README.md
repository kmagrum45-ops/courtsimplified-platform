# The nine places lists (5 Dec 2026)

Written at the site owner's order of 5 Dec 2026, before any more fixes. Each list is every place one fact is stored,
worked out, shown and given to the AI, by file:line. Each also gives the disagreements found and the one owner (or says
there is none yet). The owner reads them before any more fixes land.

How they were made and checked:
- Each list was written by reading the code at main 919e1286. No code was changed, nothing was run on the site, and no
  money was spent.
- Every `file:line` in all nine lists was checked by script against the code: 1,042 citations, every one a real line.
- The key line of each list's top finding was also read by hand.
- **Every disagreement is NOT PROVEN on screen.** Each was found by reading code, not by seeing it on a page. A live run
  confirms each one when it is fixed.

In the owner's harm order:

| # | Fact | List | Places | Disagreements | Owner today |
|---|---|---|---|---|---|
| 1 | Dates and deadlines | [fact-dates-and-deadlines.md](fact-dates-and-deadlines.md) | 175 | 20 | No single owner. Counting is one function (`computedDeadlinesFor`); the dates fed in, the "passed" test, "today", the format and the words are copied. |
| 2 | Side | [fact-side.md](fact-side.md) | 133 | 15 | No single owner. Two rules disagree (`sideFromParts`, the case file's side slot); 17 places use their own words. |
| 3 | Step | [fact-step.md](fact-step.md) | 103 | 16 | Steps: the stage map. Words: `stageLineWords`. Which step the case is at: no single owner yet. |
| 4 | Other party | [fact-other-party.md](fact-other-party.md) | 96 | 10 | No single owner. Recommended: the parties record. |
| 5 | Court office | [fact-court-office.md](fact-court-office.md) | 96 | 14 | Filed at: `courtCityOf`. Belongs in: `rightCourtCityOf`. Home city: `heldLocation`. The office and the portal: none. Civil and Family: no court office fact at all. |
| 6 | Amount | [fact-amount.md](fact-amount.md) | 130 | 18 | Value: none yet (five rules pick which amount wins). Format: `format/recordedAmount.ts`. The $50,000 limit: copied 8 times. |
| 7 | Kind of claim | [fact-kind-of-claim.md](fact-kind-of-claim.md) | 95 | 13 | `claimKindOf` for the words. The confirmed kind, its name by side, and the Civil and Family issues: none yet. Kinds: Small Claims 178, Civil 27 issues, Family 14 issues. |
| 8 | Form | [fact-form.md](fact-form.md) | 108 | 18 | Which form: `STEP_PRACTICAL` via `practicalFor`. Links: `officialFormFor`. Filling: `FORM_MAPS`. Which form is offered filled: none. |
| 9 | Fee | [fact-fee.md](fact-fee.md) | 116 | 12 | Amounts: `FEE_LIST`. Which fee for which step and side: `STEP_PRACTICAL`. No typed-in copy reads them. |
| | **All nine** | | **1,052** | **136** | |

The most harmful finding in each list (full detail in the list):
1. **Dates:** twelve step titles say a time is "running" or has "expired / run out / passed" with nothing tied to the
   dates. The case page's deadline rows never say a date has passed while the card does. Five different sets of dates
   count the same deadline.
2. **Side:** a plaintiff served with a defendant's claim is recorded as the person being sued and shown Form 9A. The case
   file's side slot can hold "plaintiff", and four readers then put the person's name in the other side's box.
3. **Step:** the dashboard can still say "time to defend still running" after the days have passed (it never gets the
   day served). The builder overview's "Current stage" shows the bare title. Both were missed by #649.
4. **Other party:** "Your ex" is still shown in Civil and Family. One name is shown in some places and all names in
   others. A business can be split into a first and last name on Form 7A.
5. **Court office:** the online-filing line follows the person's home city while the office follows where the claim is
   filed. The Forms tab never gets the claim's office.
6. **Amount:** the court is decided from the story's words only, never the typed amount ($75,000 typed stays in Small
   Claims). Five rules decide which amount wins.
7. **Kind of claim:** changing the kind on page 2 empties the results. The AI reading's kind is saved as the person's
   answer without a click (CLAUDE.md s. 4: needs the owner's reading).
8. **Form:** the other side's form (Form 9A, 18A) is listed under the full answer for the person suing. The Forms tab and
   the Overview give different form lists for the same step.
9. **Fee:** story 6 still shows the motion fee sentence to the person being sued. From 1 Jan 2027, civil and family fees
   will go stale with no failing test.

Places found and not fixed are kept in [not-fixed.md](not-fixed.md) (PR #651). Each disagreement here is fixed through its
list, one owner at a time, after the owner has read the lists.
