# Places list: court office

Written before any fix, from the code on `main` at 919e1286 (4 Dec 2026). Read-only search; no code was changed and
nothing was run on screen.

## The fact

Which court office (courthouse) the case is at, or should be at. That covers:

- the Small Claims office the claim was filed at (the office named at the top of the claim);
- for a claim filed in the wrong place (story 6), the office where the claim belongs ("The claim belongs in {city}");
- the rule on the right place (Small Claims r. 6.01 (1); Family r. 5);
- the person's own city or town, in the places where it picks an office or a filing portal;
- every "Toronto" rule that depends on a city: the Toronto or outside-Toronto filing portal, and the City of Toronto notice;
- the court (Small Claims, Superior Court civil, Family) only where it decides which office list is used.

Three different cities can belong to one case. They must never be mixed:
1. **Where the person lives.** This is the home page's "City or municipality" box.
2. **Where the claim was filed.** This is the Questions page's "Which Small Claims court office is the claim filed at?"
   (`sc-court-office`).
3. **Where the claim belongs.** This is only for a claim filed in the wrong place, as the AI reading of the story said
   it (`rightCourtLocation`).

## Every place

There are **96 places** in all:
- 20 stored;
- 32 worked out;
- 36 shown;
- 8 given to the AI.

Court and side are marked as SC (Small Claims), CIV (civil) and FAM (Family), and "suing", "sued" or "both".

### Stored

1. `src/lib/case-system/caseFile/courtCity.ts:20` `COURT_OFFICE_QUESTION = "sc-court-office"`. This is the key under
   which the claim's office answer is kept in the case file's answers. SC, both.
2. `src/lib/case-system/caseFile/caseFile.ts:75` `answers` and `:78` `unknownQuestions`. These hold the person's typed
   office answer (for example "Ottawa" or "Kingston Small Claims Court") or "not sure". They are saved inside the case's
   checkpoint, in `master_result.intakeCheckpoint`. SC.
3. `src/lib/case-system/caseFile/caseFile.ts:119` `readStated`. This holds the AI reading's `courtLocation` (where it
   was filed) and `rightCourtLocation` (where it belongs), with the story quote for each. SC.
4. `src/lib/case-system/caseFile/caseFile.ts:104` `location`. This is the person's own city and province, set at
   `:620-621` from the home page. All courts.
5. `src/lib/case-system/intakeStory.ts:41` `locationOf`, which reads the checkpoint's `sections.story.location`. That
   value is written by `app/_components/HomeLocationGate.tsx:316` and `:336`. This is the one saved copy of where the
   person lives. All courts.
6. `src/lib/case-system/intakeStory.ts:75`. Older copies (`builder.confirmedLocation`, `home.city`, and the SC or civil
   form input's `yourCity`) are moved into `story.location` when a case is opened. All courts.
7. `app/builder/page.tsx:378` `builder.intakeCity`. This is the builder's own city box value, saved in the checkpoint
   (guard row 86). All courts.
8. `master_result.intakeData.extra.yourCity` / `yourProvince` / `extra.city` / `civilInput.city`. These are the
   analysis's copy of the person's city (guard row 87). They are read at `src/lib/case-system/caseRecord.ts:178` and
   restored into the builder at `app/builder/page.tsx:713-722`. All courts.
9. `app/builder/_components/CivilIntake.tsx:150` `city` and `:158` `courtLocation`. The civil form keeps its own copy of
   the city, plus a free-text "Court or tribunal location" (guard row 90). CIV.
10. `src/lib/case-system/storage/intakeStorageKeys.ts:443` `COURT_PATH_FINDER_KEY`. This is a browser
    (sessionStorage) copy holding the city, the story and "started". It is written by
    `app/_components/NotSureCourtGuide.tsx:58` and read at `app/builder/page.tsx:533-550` (guard row 88). All courts.
11. `src/lib/case-system/family/statusTriage.ts:92` `userMunicipality` (with `otherPartyMunicipality`). This is the
    Family triage record's "Where you live" and the other person's municipality (guard row 89). FAM.
12. `src/lib/case-system/caseFile/caseFile.ts:101` `otherPartyCity`, set at `:471` from the triage. This is where the
    other person lives. Family r. 5 makes it one of the places a case can start. FAM.
13. `src/lib/case-system/parties/parties.ts:388` `withStartLocation`. This puts the person's own city into their entry in
    the parties list (`src/lib/case-system/caseFile/oldParties.ts:33` reads the older `yourCity` box). All courts.
14. `app/builder/_components/StageAnswerPanel.tsx:1577` `municipality`. This is the next-step panel's own "Which city?"
    answer for a notice step, set again at `:1704`. It is a separate city: where the injury happened. SC and CIV, suing.
15. `src/lib/content-library/courts/courtLocations.json`, loaded at `src/lib/content-library/courts/courtLocations.ts:36-38`
    (`COURT_LOCATIONS`). It has 65 Superior Court locations, 59 of them with a Small Claims office, each with its address,
    contacts and email. SC, CIV and FAM.
16. `src/lib/content-library/courts/ocjCourthouses.json`, loaded at `courtLocations.ts:49` (`OCJ_COURTHOUSES`). It holds
    the Ontario Court of Justice courthouse emails by region (Family). FAM.
17. `src/lib/content-library/courts/ministryCourthouses.json`. A third courthouse list. It is built and checked by
    `scripts/sources/buildMinistryCourthouses.ts` and `scripts/verification/verifyMinistryCourthouses.ts`, but **no file
    in `app/` or `src/` reads it**.
18. `src/lib/content-library/nextStepPractical.ts:1721`. The City of Toronto's claims mailing address (City Hall, 100
    Queen St. W.), for the Toronto notice. SC and CIV, suing.
19. `src/lib/case-system/caseFile/factPlaces.ts:216`. The fact table's row for `courtLocation`: asked once, SC, by
    `sc-court-office`. The rows at `:91`, `:264` and `:276` are for `municipality` (the person's city). All courts.
20. Database. No column holds a court office or city. Everything above lives inside the `cases.master_result` JSON
    (checkpoint, intakeData, position).

### Worked out

21. `src/lib/case-system/caseFile/courtCity.ts:23` `SMALL_CLAIMS_CITIES`. Builds the 59 Small Claims cities from the saved
    court addresses. SC.
22. `courtCity.ts:37` `courtCityIn`. Finds a saved Small Claims city in some words. Any city not on that list (for example
    "Mississauga", "North York" or "Scarborough") gives nothing. SC.
23. `courtCity.ts:60` `courtCityOf`. **The one owner of where the claim was filed**: the office answer, only when it names
    a saved city. SC, both.
24. `courtCity.ts:48` `rightCourtCityOf`. Where the claim belongs, read only from the AI reading's `rightCourtLocation`.
    SC.
25. `courtCity.ts:44` `WRONG_PLACE_STEP`, with `app/builder/_components/StageAnswerPanel.tsx:2026-2027`. On the
    filed-in-the-wrong-place step the card is given the belongs-in city. On every other step it is given the filed-at
    city. SC.
26. `src/lib/case-system/caseFile/readingStated.ts:195` and `:238`. An office the AI reading states is kept only as a saved
    court city written in its story quote. SC.
27. `src/lib/case-system/flow/storyAnswers.ts:62-64`. The story's stated office is held as the answer to `sc-court-office`,
    so the question is not asked. SC.
28. `src/lib/case-system/intake/questionBank.ts:898` (`appliesWhen claimFiled`) and
    `src/lib/case-system/caseFile/factRegistry.ts:84`. The office question is asked only once papers exist. SC.
29. `src/lib/case-system/caseFile/missingFacts.ts:206` and `src/lib/case-system/caseFile/factsOfQuestion.ts:115`. These
    join the question to the fact `courtLocation`. SC.
30. `src/lib/case-system/caseFile/caseFile.ts:1290` `heldLocation`. **The one owner of where the person lives.** All
    courts.
31. `src/lib/case-system/caseRecord.ts:178` `record.city`. Reads `extra.yourCity`, then `extra.city`, then
    `civil.city`: the analysis's copy, not `heldLocation`. All courts.
32. `app/builder/_components/CourtAssistantChat.tsx:80-90` `knownLocation`. Reads `extra.city`, then `civilInput.city`,
    then `extra.yourCity`, which is a different order from row 31. `:871-873` prefers `heldLocation`. All courts.
33. `src/lib/case-system/guided-assistant/guidedAssistantOrchestrator.ts:451-455`. The guided assistant's own city: the
    court context, then `extra.yourCity`, then `intake.yourCity`. All courts.
34. `app/builder/page.tsx:373` `confirmedLocation`. The builder's city, from the checkpoint story location. It is passed
    on at `:2018`, `:2029` and `:2296`. All courts.
35. `app/builder/_components/FamilyStatusTriage.tsx:158-159`. Fills the triage's "Where you live" from `heldLocation`.
    FAM.
36. `src/lib/content-library/nextStepPractical.ts:919` `inTorontoRegion`. Decides whether a city is in Toronto (Toronto,
    Scarborough, Etobicoke, North York, East York). All courts.
37. `nextStepPractical.ts:383` `FILING`. The Toronto and outside-Toronto portal lines for each court. All courts.
38. `nextStepPractical.ts:2929` and `:2980` (in `practicalFor`). **Chooses the portal from the person's own city**
    (`city`). All courts.
39. `nextStepPractical.ts:1468-1470` `claimAfterNotice`. The same portal choice, from the person's city, after a notice
    step. SC and CIV, suing.
40. `nextStepPractical.ts:546` `tooCloseFilingLine`. Replaces the portal lines when a deadline is 3 business days away or
    less ("file it in person at the courthouse..."). SC and CIV.
41. `nextStepPractical.ts:2140` `civilCourtOfficesIn`. The Superior Court offices in one city, with any Toronto-region
    name matching Toronto. SC and CIV.
42. `nextStepPractical.ts:2178-2179` `NO_CLAIM_YET` and `civilCourtOfficesFor`. These pick the place line (suing or sued)
    and `claimExists`, and return nothing before filing. SC and CIV.
43. `nextStepPractical.ts:2036` `familyCourtOfficesIn`. The Superior Court family offices and the Ontario Court of Justice
    family emails in one city. FAM.
44. `nextStepPractical.ts:2071` `familyCourtOfficesFor`. The same-place or change-place lines, plus the offices. FAM.
45. `nextStepPractical.ts:2996-3000`. **The court split**:
    - Small Claims gets the claim's office city (`timing.courtCity`);
    - civil and Family get the person's home city (`city`).
46. `nextStepPractical.ts:2546` `municipalPlaceOf`, `:2561` `torontoInWords` and `:2691` `NOTICE_FITS`. Toronto notice
    or Municipal Act notice, decided from the story's words, else from the person's home city. SC and CIV, suing.
47. `src/lib/content-library/municipalNoticeFirst.ts:99`. The same Toronto-or-elsewhere choice for the urgent notice
    warning. SC and CIV, suing.
48. `app/api/workspace/organisation/route.ts:398` `keptForNotices(..., record.city)`. The same notice filter, on the
    analysis's city copy (row 31). SC and CIV.
49. `app/builder/_components/StageAnswerPanel.tsx:1060` `factsForStep`. The notice step's municipality: the "Which city?"
    answer, or "Toronto" for the Toronto notice step. SC and CIV.
50. `src/lib/case-system/stage-map/stageMap.ts:591-593` `requiresConfirmedFact` "Which city or town was this in?", with
    `app/api/case/resolve-stage/route.ts:76-80` and `:306`. The stage answer is not drawn without that city. SC, suing.
51. `src/lib/case-system/stage-map/stageMap.ts:2240` `both:filed-in-wrong-place`, and
    `src/lib/case-system/stage-map/stageSequence.ts:192`. The wrong-place step, and its next step: a claim drafted, not
    filed. SC, both.
52. `src/lib/case-system/family/statusTriage.ts:366` `municipalityRows`. Marks the person's or other person's municipality
    in the list of Family Court municipalities (which family court). FAM.

### Shown

53. `app/_components/NextStepPractical.tsx:226-228`. "The claim is filed in {city}. The Small Claims court office there:"
    or "The claim belongs in {city}. ..." The words are in `nextStepPractical.ts:293` (`officeFiledAt`) and `:296`
    (`officeBelongsIn`). SC, both.
54. `NextStepPractical.tsx:231-232`. "If your case is in {city}, the civil/family court office(s) there are:" These words
    are written in the component itself, not in `CARD_TEXT`. CIV and FAM.
55. `NextStepPractical.tsx:236-243`. The office names, addresses and emails, from the saved location entries. All courts.
56. `NextStepPractical.tsx:247`. "From the courts' own location pages, read {date}. The court named on your papers is the
    one for your case." (`nextStepPractical.ts:290` `officesSource`) and the "All courthouses" link. All courts.
57. `NextStepPractical.tsx:252`. "Ask the court office how to have your claim moved." (`nextStepPractical.ts:298`) Shown
    only on the wrong-place step, and only to the person who is not responding. SC, suing.
58. `NextStepPractical.tsx:256-260`. "Your court office is the one named at the top of the claim. It is not recorded here
    yet." (`nextStepPractical.ts:302`) Shown when no saved city was found and a claim exists. SC.
59. `NextStepPractical.tsx:213-218`. "Where and how to file": the portal lines (row 37) and the place lines.
    - `SMALL_CLAIMS_PLACE`: `nextStepPractical.ts:2118`.
    - `SMALL_CLAIMS_PLACE_SUED`: `:2127`.
    - `FAMILY_SAME_PLACE`: `:1978`.
    - `FAMILY_CHANGE_PLACE`: `:1982`.
60. The next-step card on the builder and the case page: `app/builder/_components/StageAnswerPanel.tsx:873`. The builder
    passes `city` from `app/builder/page.tsx:2018` and `:2296`. The case page passes `record.city` from
    `app/cases/[id]/page.tsx:319`. The card is given `courtCity` at `StageAnswerPanel.tsx:2026`. The panel's own copy of
    the card's facts is at `:602`. All courts.
61. The person being sued's own-claim card: `app/builder/_flow/ResultsBlocks.tsx:69`, with `courtCity={courtCityOf(record)}`.
    SC, sued.
62. The Forms tab's "Forms for your next step" card: `app/cases/[id]/forms/page.tsx:87-95` (and `:44`). It is given
    `city={record.city}` and **no `courtCity`**. All courts.
63. The Questions page question: `src/lib/case-system/intake/questionBank.ts:899`, "Which Small Claims court office is the
    claim filed at? It is named at the top of the claim." SC.
64. The answer's label "Court office where the claim is filed": `src/lib/case-system/copy/flowCopy.ts:40`, used at
    `app/builder/_flow/CaseQuestions.tsx:174`. SC.
65. The case page's "what we have" line with the person's typed office words:
    - `src/lib/case-system/caseFile/flowAnswers.ts:56`;
    - then `src/lib/case-system/caseFile/storyLines.ts:141`;
    - then `app/cases/_components/CaseFilePanel.tsx:107`.
    SC.
66. The review screen's same line: `src/lib/case-system/flow/reviewLines.ts:57`, then
    `app/builder/_flow/CaseTogether.tsx:134`. SC.
67. The intake review list's "City" row (`src/lib/case-system/intakeReview.ts:194`) and its "Court location" label for
    civil's free-text box (`:76`). All courts and CIV.
68. The home page's "City or municipality" box: `app/_components/HomeLocationGate.tsx:604`, with its hint "Where you
    live." (`src/lib/case-system/copy/storyGuidance.ts:34`). All courts.
69. The builder's "City or municipality" box: `app/builder/page.tsx:1826`. All courts.
70. The civil form's "Court or tribunal location" box (`app/builder/_components/CivilIntake.tsx:485`) and its "Location:
    {city}, {province}." line (`:1031`). CIV.
71. The Family form's "Location: {city}, {province}." line: `app/builder/_components/FamilyIntake.tsx:1008`. FAM.
72. The Family triage boxes for "Where you live" and the other person's municipality
    (`app/builder/_components/FamilyStatusTriage.tsx:396-424`), and its "Your municipality" fact line
    (`src/lib/case-system/family/statusTriage.ts:646-647`). FAM.
73. The parties step's own city box, held from the home page: `app/_components/PartiesStep.tsx:283`. Its label "Your city
    or town" is at `src/lib/case-system/copy/flowCopy.ts:57`. All courts.
74. The next-step panel's "Which city?" box for a notice step: `app/builder/_components/StageAnswerPanel.tsx:2373`. SC
    and CIV, suing.
75. The urgent notice warning ("the City of Toronto" or "a municipality"): `app/builder/_components/MunicipalNoticeFirst.tsx:58`,
    shown by `CivilIntake.tsx:1333`, and `app/_components/IntakeReviewPanel.tsx:493` (city from `:314`). SC and CIV,
    suing.
76. The Toronto notice's how-to lines, including the City Hall address: `nextStepPractical.ts:1704-1724`. SC and CIV,
    suing.
77. The Courthouses page: `app/courthouses/page.tsx:22-57`, its search box "City, town or postal code"
    (`app/courthouses/CourthouseList.tsx:36`) and the court's courthouse list at `page.tsx:70-76`. This page shows every
    courthouse and does not know the case.
78. The links to it: `app/_components/CourtResourcesPanel.tsx:29` ("Find a courthouse") and the site menu
    `app/layout.tsx:48`.
79. The published step answer for a claim drafted, not filed, in `src/lib/content-library/published/stageAnswers.published.json`:
    - `:1320` gives the three places a claim can be filed;
    - `:1321` gives both portals ("Toronto uses the Ontario Courts Public Portal...") and "at the court office".
    SC, suing.
80. The published step answer for a claim filed in the wrong place: `stageAnswers.published.json:5202`. "A case must be
    started where the problem arose or where a defendant lives or does business, or at the court nearest that home or
    business." SC, both.
81. The published step answer for a defence: `stageAnswers.published.json:3694`. "...at the court office named on the
    claim". SC, sued.
82. The published Family answer for a case in the wrong municipality: `stageAnswers.published.json:29893`. Its card has
    no office lines (`nextStepPractical.ts:1665`, `NOTHING`). FAM.
83. The text shown when no source is found: `src/lib/content-library/stageAnswers.ts:395`. "The court office where your
    case is filed can tell you what to do". All courts.
84. The claim-type checklist "Being sued in the wrong court or place": `src/lib/case-system/intake/moreClaimTypes/sc-defendant-side-1.ts:704-720`
    gives r. 6.01 (1) with three places. Its signals, such as "wrong courthouse", are at `:834-836`. SC, sued.
85. The claim-type court note: `src/lib/case-system/intake/moreClaimTypes/gaps-3.ts:64-71`. It gives three places and
    says "A claim can also be filed online". SC, suing.
86. The glossary entry "territorial division": `src/lib/content-library/glossary/glossaryEntries.json:3788-3793`. It
    gives three places. SC.
87. The guides that name the Toronto and outside-Toronto portals: `src/lib/content-library/guides/court-fees.json:18`,
    `fee-waivers.json:59` and `:74-85`, and `starting-a-civil-action.json:84`. These pages do not know the case.
88. Form 7A boxes "Small Claims Court" and "Small Claims Court Address": `src/lib/case-system/forms/maps/form7A.ts:57-58`.
    "Which Small Claims Court office the claim is filed at is not chosen in the case yet." SC, suing.
89. Form 9A court boxes: `src/lib/case-system/forms/maps/form9A.ts:42` and `:95-97`. "The court office is not held in the
    case record yet: copy it from the Plaintiff's Claim." SC, sued.
90. Form 8A court boxes: `src/lib/case-system/forms/maps/form8A.ts:24` and `:45`. SC.
91. Form 10A court boxes: `src/lib/case-system/forms/maps/form10A.ts:54` and `:72-74`. The words are in
    `src/lib/case-system/copy/formBoxCopy.ts:14`. SC, sued.
92. Family Form 8, Form 10, Form 13 and Form 13.1 court boxes. Each says "The court office is not held in the case record
    yet":
    - `src/lib/case-system/forms/maps/familyForm8.ts:31`, `:58`;
    - `familyForm10.ts:29`, `:52`;
    - `familyForm13.ts:27`, `:379`;
    - `familyForm13_1.ts:26`, `:368`.
    FAM.
93. The downloaded PDF from `app/api/generate-form/route.ts`:
    - `:726-731` fills any box named "court ... location" from `extra.courtLocation`, then `extra.court`, then
      `extra.city`, then any `court` or `city` key;
    - the box is matched at `:892-896`;
    - `:1180` lists it as missing.
    All courts.
94. The admin PDF field mapper's "Court location" key: `app/admin/pdf-field-mapper/page.tsx:42`. Admin only.
95. Mandatory mediation (civil Rule 24.1) depends on where the action was started, but it is shown in general words
    ("Ottawa, Toronto or the County of Essex"):
    - `src/lib/case-system/stage-map/civilStages.ts:2293`;
    - `stageSequence.ts:295`;
    - `src/lib/content-library/nextSteps.ts:313`;
    - `src/lib/content-library/proceduralStages.ts:481`.
    CIV.

### Given to the AI

96. These places hand a city or an office to the AI:
    - (a) `src/lib/case-system/understanding/understandCase.ts:483` "I live in {city}, Ontario.", added to the story the
      reading gets. The city comes from `app/api/case/understand/route.ts:50`.
    - (b) `src/lib/case-system/caseFile/readingStated.ts:46-47`. The reading's fact list asks for `courtLocation` and
      `rightCourtLocation` (sent through `understandCase.ts:51` and `:99`).
    - (c) `src/lib/case-system/caseRecord.ts:266` "City: {record.city} (from their intake)". It goes to the law chat
      (`app/api/assistant/law/route.ts:126`) and the strategy step (`app/api/case/strategy/route.ts:81`). The claim's
      court office is not given.
    - (d) `app/builder/_components/CourtAssistantChat.tsx:1037-1038`. The chat's `courtContext.city`.
    - (e) `src/lib/case-system/guided-assistant/guidedAssistantOrchestrator.ts:451-455`. The guided assistant's city.
    - (f) `app/builder/_components/CivilIntake.tsx:249` "Court or tribunal location: ..." and `:854`. These go to
      `app/api/civil/analyze/route.ts:34`, then `src/lib/case-system/orchestration/civilIntakeCanonicalAdapter.ts:193`
      "Court location: ...". CIV.
    - (g) `src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts:337` "Court location: ..." and `:588` city.
      They are fed by `app/api/small-claims/analyze/route.ts:109` and `:118`. **No caller of this route was found** in
      `app/` or `src/`.
    - (h) `app/api/case/resolve-stage/route.ts:76-80`. The confirmed municipality is passed to the stage answer for the
      notice step.

    These are counted as one numbered place in the total (eight items, a to h).

## Disagreements found

There are 14 in all. Each line gives the two places that disagree, and when.

1. **The portal and the office are chosen from different cities (SC).**
   - The portal comes from where the person lives: `nextStepPractical.ts:2929` and `:2980`.
   - The office comes from where the claim was filed: `nextStepPractical.ts:3000`.
   - When: a person living in Mississauga whose claim was filed in Toronto reads "Outside Toronto, file online through
     the Small Claims Court Submissions Online portal", then "The claim is filed in Toronto." The reverse also happens.
   - The same split is at `:1468-1470` (after a notice step).
   - It also hits the wrong-place step, where the office is "belongs in {city}".
2. **The Forms tab never gets the claim's office.**
   - `app/cases/[id]/forms/page.tsx:87-95` (and `:44`) passes no `courtCity`. The case page and the builder pass it at
     `StageAnswerPanel.tsx:2026`.
   - When: an office is recorded. The case page says "The claim is filed in Ottawa" with the Ottawa address. The Forms tab
     says "Your court office ... It is not recorded here yet."
3. **The case file shows an office the card says is not recorded.**
   - The case file shows the typed words: `flowAnswers.ts:56`, then `CaseFilePanel.tsx:107` and `CaseTogether.tsx:134`.
   - The card counts an answer only when it names one of the 59 saved cities: `courtCity.ts:64`, then
     `NextStepPractical.tsx:256-260`.
   - When: the answer is "North York", "Scarborough" or "Mississauga". The case file shows "Court office where the claim
     is filed: North York". The card says it is not recorded. The question is also not asked again, because the answer
     is held.
4. **The wrong-place step drops the recorded office.**
   - `StageAnswerPanel.tsx:2026` uses only `rightCourtCityOf` on that step.
   - When: the AI reading did not state where the claim belongs. The card says "Your court office is the one named at the
     top of the claim. It is not recorded here yet." But the `sc-court-office` answer is recorded and shown on the case
     page (row 65).
5. **"The claim is filed in {city}" can show when nothing is filed.**
   - `NextStepPractical.tsx:226-228` does not check `claimExists`. `civilCourtOfficesFor` (`nextStepPractical.ts:2179-2193`)
     still lists offices on "claim drafted, not filed".
   - When: an office answer is held and the step later moves to drafted-not-filed. `stageSequence.ts:192` sends the
     wrong-place step exactly there. The card then says the claim "is filed in" the old, wrong office.
6. **Civil: the office comes from the person's home city, not from the civil court location the person typed.**
   - The card uses `nextStepPractical.ts:3000` (`city`, the home city).
   - The person typed the court location at `CivilIntake.tsx:485`, and the AI is told it (row 96 f).
   - When: they differ. The card lists the home city's courthouse, or none, while the AI was told, for example, "Court
     location: Ottawa Superior Court".
7. **Family: the office comes from the person's home city.**
   - The card uses `nextStepPractical.ts:2999`.
   - The case may have been started where the other person lives. That place is stored at `statusTriage.ts:92` and
     `caseFile.ts:101`, and Family r. 5 names both.
   - When: the person responding lives in another city. The card lists their own city's family offices. It is softened
     only by "If your case is in {city}".
8. **Three readers of where the person lives, and they disagree.**
   - The builder uses the checkpoint story location: `app/builder/page.tsx:373`, then `:2018`.
   - The case page and the Forms tab use `record.city`: `caseRecord.ts:178`, the analysis's `extra.yourCity`.
   - The chat and the Family triage use `heldLocation`: `caseFile.ts:1290`.
   - `CourtAssistantChat.tsx:88` reads the old keys in a different order from `caseRecord.ts:178`.
   - When: the person changes their city after an analysis. The builder and the case page can choose different portals,
     different civil or Family office lists, and different notice rules.
9. **The downloaded PDF can print the person's home city as the court location.**
   - `app/api/generate-form/route.ts:726-731` falls back to `extra.city`. This is finding 5's mistake, again.
   - The form maps leave the same boxes blank "not held in the case record yet" (rows 88-92).
   - Neither reads `courtCityOf`.
10. **The form boxes say "not held in the case record yet" when the case holds the office.**
    - `form9A.ts:42`, `form8A.ts:24`, `form10A.ts:54` (`formBoxCopy.ts:14`) and `form7A.ts:57`.
    - The card names the office from the same case: `courtCity.ts:60`.
11. **The rule on the right place is worded with two places in some spots and three in others.**
    - Two places: `nextStepPractical.ts:2119` (`SMALL_CLAIMS_PLACE`), `:2128` (`SMALL_CLAIMS_PLACE_SUED`) and
      `stageSequence.ts:192`. Their quote, `citations.ts:214`, stops at r. 6.01 (1) (a).
    - Three places (adding "the court's place of sitting nearest to the defendant", r. 6.01 (1) (b)):
      `stageAnswers.published.json:1320` and `:5202`, `glossaryEntries.json:3793`, `sc-defendant-side-1.ts:716-719` and
      `gaps-3.ts:68-70`.
    - When: story 6's wrong-place step shows both versions on one page. The answer above gives three places. The card's
      "Where and how to file" gives two, plus "not simply where you live".
12. **The AI chat is told the person's city, labelled only "City", and never the claim's office.**
    - `caseRecord.ts:266`, then `law/route.ts:126` and `strategy/route.ts:81`. `courtCityOf` is not given.
    - When: the person asks where to file. The chat can name the courthouse in their home city while the card names the
      office the claim is at.
13. **The card's content inventory still says the office list's intro "names the person's city".**
    - `src/lib/content-library/nextStepCardInventory.ts:114-116`.
    - Since 2 Dec, Small Claims names the claim's office city (`nextStepPractical.ts:3000`). The description is stale.
14. **The Toronto notice is decided from the person's home city when the story names no place.**
    - The home city is used at `nextStepPractical.ts:2553-2554`, `municipalNoticeFirst.ts:99` and
      `organisation/route.ts:398`.
    - The notice step asks its own "Which city or town was this in?" (`stageMap.ts:593`, `StageAnswerPanel.tsx:1577`),
      which is where the injury happened.
    - When: a Mississauga resident is hurt on a Toronto sidewalk and the story does not say "Toronto". The urgent warning
      and filters point to the Municipal Act. The notice step, given "Toronto", says the City of Toronto Act.

Also noted, not counted: "The claim belongs in {city}" (`nextStepPractical.ts:296`) states, as a fact, a place taken
from the AI reading of the person's own story (`courtCity.ts:48`). It is not checked against r. 6.01. It is the site
stating where a claim belongs. The owner may want it worded as the person's own statement.

## Copies (not reading the one owner)

**Where the claim was filed (owner: `courtCityOf`, `courtCity.ts:60`).** These do not read it:
- the Forms tab card (`forms/page.tsx:87`);
- the wrong-place step (`StageAnswerPanel.tsx:2026`);
- the case file and review lines, which show the raw answer (`flowAnswers.ts:56`);
- the form boxes (rows 88-91);
- the PDF fill (`generate-form/route.ts:726`);
- the AI chat facts (`caseRecord.ts:266`);
- the published answers that say "the court office named on the claim".

**Where the person lives (owner: `heldLocation`, `caseFile.ts:1290`).** These are copies that do not read it:
- `caseRecord.ts:178` `record.city`, used by:
  - the case page card (`cases/[id]/page.tsx:319`);
  - the Forms tab (`forms/page.tsx:29`);
  - the AI chat facts (`caseRecord.ts:266`);
  - the notice filter (`organisation/route.ts:398`).
- `app/builder/page.tsx:373` `confirmedLocation`. It reads the same checkpoint field as the owner, but not through it.
- `builder.intakeCity` (`app/builder/page.tsx:378`).
- `CivilIntake.tsx:150` `city`.
- `FamilyIntake.tsx:324`.
- `CourtAssistantChat.tsx:88` `knownLocation`.
- `guidedAssistantOrchestrator.ts:451-455`.
- `smallClaimsIntelligenceEngine.ts:588`.
- `IntakeReviewPanel.tsx:314`.
- The browser copy `COURT_PATH_FINDER_KEY`.

**Which offices are in a city.** No single owner. Three near-copies of the same lookup:
- `civilCourtOfficesIn` (`nextStepPractical.ts:2140`);
- `familyCourtOfficesIn` (`:2036`);
- `SMALL_CLAIMS_CITIES` (`courtCity.ts:23`), which uses its own address parser, the same as `cityOfAddress` at
  `nextStepPractical.ts:2010`.

**Toronto or not.** One function, `inTorontoRegion` (`nextStepPractical.ts:919`). But it is fed the person's home city
everywhere (rows 38, 39, 46). For filing it should be fed the court office's city.

**The rule on the right place (r. 6.01).** Seven wordings (disagreement 11). No owner. `SMALL_CLAIMS_PLACE` should be
the one.

**The portal lines.** `FILING` (`nextStepPractical.ts:383`) is the owner on the card. The published answer
(`stageAnswers.published.json:1321`) and the guides (row 87) word it again.

**Civil and Family have no court-office fact at all.** Every civil or Family office shown is the person's home city's.
Civil Rule 24.1 (mandatory mediation) cannot be told to the case, because it depends on the county where the action was
started (row 95).

## How searched

- Function names and their callers, in `app/` and `src/` (`.ts`, `.tsx`, `.json`):
  - `courtCityOf`, `rightCourtCityOf`, `courtCityIn`, `writesCity`, `SMALL_CLAIMS_CITIES`, `COURT_CITY_WORDS`,
    `COURT_OFFICE_QUESTION`, `WRONG_PLACE_STEP`;
  - `civilCourtOfficesFor`, `civilCourtOfficesIn`, `familyCourtOfficesFor`, `familyCourtOfficesIn`;
  - `inTorontoRegion`, `FILING`, `tooCloseFilingLine`, `municipalPlaceOf`, `torontoInWords`, `claimAfterNotice`;
  - `heldLocation`, `locationOf`, `withStartLocation`, `caseFactsText`, `factsForStep`, `<NextStepPractical`,
    `<StageAnswerPanel`.
- Storage keys:
  - `courtLocation`, `rightCourtLocation`, `sc-court-office`, `courtOffice`, `courtCity`;
  - `yourCity`, `yourProvince`, `intakeCity`, `COURT_PATH_FINDER_KEY`, `userMunicipality`, `otherMunicipality`,
    `otherPartyCity`, `municipality`, `record.city`, `.city`;
  - the 29 Oct guard inventory rows 86-90 (`scripts/verification/caseFileGuardAllowed.json`,
    `caseFileGuardPatterns.ts:120-125`).
- Words on screen:
  - "court office", "Court office where the claim is filed", "The claim is filed in", "The claim belongs in", "named at
    the top of the claim", "Your city or town", "City or municipality";
  - "Toronto", "Submissions Online", "Public Portal", "Justice Services Online", "Civil Claims Online", "file online";
  - "courthouse", "territorial", "claim arose", "carries on business", "place of sitting", "not simply where you live",
    "Court location".
- Data: the three courthouse JSON files. The 59 Small Claims cities were computed from `courtLocations.json` with node.
- The published step answers (`stageAnswers.published.json`) were walked block by block for "court office",
  "courthouse", "territorial division", "Toronto" and "portal".

## Owner

- **Where the claim was filed: `courtCityOf`**, `src/lib/case-system/caseFile/courtCity.ts:60`. Every place in "Copies"
  under it should call it. That includes the Forms tab, the form boxes, the PDF fill, the case-file line and the AI
  facts.
- **Where the claim belongs: `rightCourtCityOf`**, `courtCity.ts:48`. It should fall back to showing the filed office
  (disagreement 4), not "not recorded".
- **Where the person lives: `heldLocation`**, `src/lib/case-system/caseFile/caseFile.ts:1290`. `record.city`
  (`caseRecord.ts:178`) should read it.
- **The office list and the portal for a case: none yet.** It should be one function, for example next to
  `civilCourtOfficesFor` in `nextStepPractical.ts`. Given the case, it would return the office city, the offices, the
  place lines and the Toronto-or-not portal, so the portal and the office can never come from different cities
  (disagreement 1).
- **Civil and Family court office: none yet.** There is no fact for it (only civil's free-text `courtLocation`, which
  the card never reads). That needs an owner decision before any fix.
- **The rule on the right place: none yet.** `SMALL_CLAIMS_PLACE` and `SMALL_CLAIMS_PLACE_SUED`
  (`nextStepPractical.ts:2118` and `:2127`) should be the one wording. Whether to add r. 6.01 (1) (b) is a legal-wording
  decision (needs review).

## Not checked

- Nothing was looked at on screen. No live run, no build and no suites were run, as instructed. Every "When" above is
  worked out from the code. Each is NOT PROVEN until a run shows it.
- `scripts/` and `tests/`, apart from the guard inventory and the scripts that build or check
  `ministryCourthouses.json`.
- Whether `/api/small-claims/analyze` and `/api/generate-form`'s generic fill are still reached by any page. No caller
  of the first was found. The second is called by `app/forms/FormsWorkspace.tsx:824`, but which forms reach the generic
  box fill was not traced.
- The Family Court municipality list's own contents (`statusTriage.ts:333` area) and whether it agrees with
  `courtLocations.json`.
- The many published answers that say only "the court office" in general (deadline and closure wording in
  `deadlineTemplates.ts`, `serviceEffectiveDate.ts` and `deadlineEngine.ts`, and the Family "court offices are closed"
  lines). They name no office, so they are not listed one by one.
- Email templates. A grep of the words above found no email that names an office or a city.
