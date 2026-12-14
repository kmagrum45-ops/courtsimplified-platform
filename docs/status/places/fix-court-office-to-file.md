# Places: fix/court-office-to-file (round of 10 Dec 2026, Part 4.6)

## The fact

The Small Claims court office the claim is filed at (fact `courtLocation`, the answer to question `sc-court-office`). The
owner decided 4.6 on 13 Dec 2026, option A:

- The person bringing the case, before anything is filed, is asked "Which Small Claims court office will you file your
  claim at?".
- The answer is a choice from the official list (`courtLocations.json`, the 59 verified Small Claims locations), searchable
  by city.
- Two suggestions are offered, each labelled with its basis in r. 6.01 (1):
  - (a) (i): where it happened;
  - (a) (ii): where the other party, or any one of them, lives or carries on business.
- Both suggestions are read from the story or the parties step, and say "from your story, not yet confirmed". When both
  give the same office it is shown once, with both labels.
- The person's own city is never suggested just because they live there.
- A city with no office of its own is never matched to a guessed office: the list is shown, pointing to (b).
- Under the question: the approved plain line, then r. 6.01 (1) word for word with its citation.
- The answer is held once, in the case record, through the one owner. It fills Form 7A's court boxes and every form with a
  court office box.
- The person being sued: unchanged.

## Owner

`src/lib/case-system/caseFile/courtCity.ts` `courtOfficeOf` (the one reading of the answer). It is unchanged, and the
answer stays under the same question id, so every existing reader keeps working. The new pieces are the office's
directory entry (`smallClaimsOfficeOf`, in the same file) and the suggestions (`courtOfficeSuggestions.ts`, new). Both read
through `courtOfficeOf` and the existing owners (`storyReadOf`, the parties record, `heldLocation`). No new story pattern.

## Every place

Stored: `answers["sc-court-office"]` in the case record (`caseFile.ts` answers, written by `writeAnswer`). Unchanged.

Decided (who is asked, 4):

1. `src/lib/case-system/caseFile/factRegistry.ts:88`, the `courtLocation` rule. Today it is asked only `papersExist`. It
   becomes: also the person bringing a Small Claims case before anything is filed.
2. `src/lib/case-system/caseFile/missingFacts.ts:211`, the `FLOW_QUESTIONS` row. Unchanged id. `flowQuestions` gives the
   owner's wording (`words`) when the person is bringing the case and nothing is filed.
3. `src/lib/case-system/caseFile/factPlaces.ts:216`, the place row for `sc-court-office`. Its gate is unchanged (case-file).
   Its note names the new wording.
4. `src/lib/case-system/intake/questionBank.ts:897`, `sc-court-office`. Unchanged. The bringing wording comes from
   flowCopy through (2).

Read from the story (2; the reading checked by code, never a new story pattern):

5. `src/lib/case-system/caseFile/readingStated.ts:54-99`, `READ_FACTS`. A new fact, `whereHappened`: the city or town where
   the events happened, as the story writes it. It gets the same grounding checks as `otherPartyCity` (`:587-592`): the
   value is in the quote, it is a place name, and it is not a court's place.
6. `src/lib/case-system/flow/storyStated.ts:70`, `READING_ONLY_FACTS`: gains `whereHappened`, read only by the checked
   reading.

Worked out (3, new or changed):

7. `src/lib/case-system/caseFile/courtCity.ts`, `smallClaimsOfficeOf(city)` (new): the office's name, address and General
   Inquiries phone, from `COURT_LOCATIONS` (the 59 Small Claims locations, each in one city).
8. `src/lib/case-system/caseFile/courtOfficeSuggestions.ts` (new), `courtOfficeSuggestions(file)`. Each basis reads:
   - (a) (i) reads `storyReadOf(file).whereHappened`.
   - (a) (ii) reads the parties record's other party city (held), else `storyReadOf(file).otherPartyCity`, else the
     person's own city (`heldLocation`), but only when the reading describes the other side as a neighbour
     (`otherPartyDescribed`).
   - Each city maps to its office via `smallClaimsOfficeOf`. The same office gets both labels. A city with no office goes
     to `noOffice`.
   - It never takes the person's own city otherwise.
9. `src/lib/case-system/stage-map/citations.ts`, `R_6_01_WHERE_TO_START` (new). The whole of r. 6.01 (1), (a) and (b),
   verbatim from `docs/sources/corpus/oreg-258-98-small-claims-rules.txt`. `R_6_01_PLACE` (a only) stays for the card's
   line.

Shown (3 changed):

10. `app/builder/_flow/CaseQuestions.tsx:254-297`. Page 1 draws `sc-court-office`, on the bringing-before-filing wording,
    with the new choice (11) in place of the text box.
11. `app/builder/_flow/CourtOfficeChoice.tsx` (new). It shows:
    - the suggestions with their labels;
    - a city search over the 59 offices;
    - the approved plain line;
    - r. 6.01 (1) word for word, with its source (the `Source` of `NextStepPractical.tsx`, open).
    Choosing an office saves its city, through the page's own `type` (one save path).
12. `app/_components/NextStepPractical.tsx:18`, `Source`: gains `open` (the quote shown unfolded). The default is unchanged.

Filled (form boxes, 2 owners, 24 maps):

13. `src/lib/case-system/forms/mapHelpers.ts:21-40`:
    - `courtOfficeNameBox` is unchanged.
    - `courtOfficeDetailBox` (address and phone "copied from the claim") becomes `courtOfficeDetailBoxes(address, phone,
      notHeld)`, which fills the address and phone from `smallClaimsOfficeOf(courtOfficeOf(ctx.file).city)`.
    - The office is blank while it is not held, or is waiting on the person's confirm (`officeWaits`, check 21).
14. `src/lib/case-system/forms/maps/form7A.ts:57-59`: the three court boxes, today hard blank with `needsWording`. They
    take the name box and the detail boxes.
15. The 23 other maps that call `courtOfficeDetailBox`: each call becomes `courtOfficeDetailBoxes` with the same two box
    names.
    - The 23 maps:
      - `src/lib/case-system/forms/maps/form11A.ts`
      - `src/lib/case-system/forms/maps/form11B.ts`
      - `src/lib/case-system/forms/maps/form11_2A.ts`
      - `src/lib/case-system/forms/maps/form11_3A.ts`
      - `src/lib/case-system/forms/maps/form13A.ts`
      - `src/lib/case-system/forms/maps/form14D.ts`
      - `src/lib/case-system/forms/maps/form15A.ts`
      - `src/lib/case-system/forms/maps/form15B.ts`
      - `src/lib/case-system/forms/maps/form18A.ts`
      - `src/lib/case-system/forms/maps/form1B.ts`
      - `src/lib/case-system/forms/maps/form1C.ts`
      - `src/lib/case-system/forms/maps/form20C.ts`
      - `src/lib/case-system/forms/maps/form20D.ts`
      - `src/lib/case-system/forms/maps/form20E.ts`
      - `src/lib/case-system/forms/maps/form20H.ts`
      - `src/lib/case-system/forms/maps/form20L.ts`
      - `src/lib/case-system/forms/maps/form20M.ts`
      - `src/lib/case-system/forms/maps/form20P.ts`
      - `src/lib/case-system/forms/maps/form20R.ts`
      - `src/lib/case-system/forms/maps/form8A.ts`
      - `src/lib/case-system/forms/maps/form9A.ts`
      - `src/lib/case-system/forms/maps/form9B.ts`
      - `src/lib/case-system/forms/maps/offerBoxes.ts`

Words (4):

16. `src/lib/case-system/copy/flowCopy.ts` `COURT_OFFICE_TO_FILE`:
    - the question;
    - the approved plain line, word for word;
    - the answer's line label before filing ("Court office you will file at");
    - the basis labels;
    - the search box's label;
    - the no-office line.
17. `src/lib/case-system/caseFile/storyOffers.ts` `SUGGESTED_OFFICE_FROM`: "From your story, not yet confirmed" and "From the
    address you gave for them, not yet confirmed", in the one home of source labels (`test:one-decider`).
18. `src/lib/case-system/copy/formBoxCopy.ts`:
    - `courtOfficeNotChosen` (Form 7A before a choice), which names page 1 by its heading from `askCopy.ts`;
    - `courtPhoneNotListed` (47 Sheppard).
19. `src/lib/case-system/caseFile/flowAnswers.ts:191` `flowAnswerLines`: the court office line on page 2 and the case page.
    Before filing, its label is "Court office you will file at", from the same rule as the question (`factRegistry.ts`
    `choosesOfficeToFile`).

Tests (live script, 1):

20. `tests/browser/acceptance/small-claims-journeys.spec.ts`:
    - It answers the choice as a person does: the first suggestion, else "I'm not sure".
    - It clicks "Fill in Form 7A from my case" and reads the court office, names and amount (site owner, 13 Dec 2026).

Unchanged readers (they read `courtOfficeOf`, so they get the answer as before):

- `app/api/generate-form/route.ts:647`
- `app/builder/_components/StageAnswerPanel.tsx` (`courtCityOf`)
- `src/lib/case-system/flow/storyAnswers.ts:81-103`
- `src/lib/content-library/nextStepPractical.ts` (`stepOfficeOf`)
- `app/cases/[id]/forms/page.tsx`
- `src/lib/case-system/caseFile/factsOfQuestion.ts:125`

## How searched

- `grep -rn "courtOfficeOf\|courtCityOf\|COURT_OFFICE_QUESTION\|sc-court-office\|courtLocation" src app scripts`.
- `grep -rn "courtOfficeDetailBox\|courtOfficeNameBox" src scripts` (24 files).
- `grep -rn "COURT_LOCATIONS" src app`.
- `grep -rn "otherPartyCity\|otherPartyDescribed\|heldLocation" src`.
- `grep -rn "R_6_01" src`.
- T1 and B1's stories are read from `docs/acceptance/small-claims-journeys.md`.

## Found by the second live run (run 49201553087, 27 passed / 2 failed)

- Story 8 and 8b by "stop-and-review": the new Form 7A row failed on blank defendant name boxes. That route never
  confirms the other party (`pageOne` skips `acceptOtherParty`), so the boxes are rightly blank (check 21). The row was
  too strict, not the site: it now asks for the name only on routes that confirm it, and a filled box must still name
  the right person. Not fixed here (another fact, its own PR): those blank boxes say "Missing: … Add it in The parties"
  although the story names the person, where the amount box says "Your story gives this, but you have not confirmed it
  yet".
- T1: TT1-06, the other party's address on Your case, together. The same row failed before this branch (TT1-07 in the
  baseline); not this change.

## Found by the live run of this branch (run 49192731686), fixed here

The run of this branch on main + #793 + 4.6 found two #793 faults on the Forms tab ("Your forms, step by step"):

1. Stories 5 and 17: "Served with a claim, time to defend still running" was shown 33 and 41 days after the person was served.
   The headings read the map's title (`stepTitleOf`), not the one owner of a step's words.
   - `app/cases/[id]/forms/page.tsx`: the person's step now reads `caseStageLine` (`stepDeadlines.ts`, as the Timeline and the
     case page do), else its words without dates.
   - `src/lib/case-system/stage-map/stepsInOrder.ts` `stepTitleOf`: now reads `timeRanOut.ts` `stepWordsWithoutDates`, the
     owner for a step listed with no date (a title that states a time gives the step's own question).
2. Story 11: Form 20C's whole line was shown twice, at two enforcement steps ahead.
   - `app/cases/[id]/forms/page.tsx`: a form already listed (at the person's step or an earlier step ahead) is named once
     more, short.
   - `src/lib/case-system/copy/flowCopy.ts` `FORMS_STEPS.listedAbove`: "Form 20C (listed above)".

Two harness faults, also fixed (`tests/browser/acceptance/small-claims-journeys.spec.ts`):

- The "Fill in Form 7A" step took the first button, which on T1 sits in the folded earlier steps. It now takes the visible one.
- A box left blank because its story value is not confirmed yet (check 21: story 6's amount) is now taken as right.
