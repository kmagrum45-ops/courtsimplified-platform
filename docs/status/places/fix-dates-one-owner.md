# Places list: dates and deadlines (branch fix/dates-one-owner)

Written 4 Dec 2026, before any fix, on branch `docs/places-lists` (current `main`, 919e1286). Read only: no code was
changed and nothing was run but searches. Every `file:line` below was opened and read at that line.

Courts: SC = Small Claims, CV = Civil (Superior Court), FA = Family. Sides: "suing" = the person who started the case
(plaintiff, applicant), "sued" = the person responding (defendant, respondent).

## The fact

The case's dates, and the deadlines counted from them, together.

- **Dates:** the day the person was served (or got the papers), the day the thing happened, the day the claim was
  issued or filed, the day a defence was filed, conference, trial and other court dates, and any date the story gives.
- **Deadlines:** every last day counted from those dates (the 20 days to defend, the 30 days to answer, the six-month
  service window, notice periods, the two-year limitation period, motion and conference periods), and every sentence
  that says a time is running, has passed, was missed or ran out.

## Every place

**175 places in all: 34 stored, 63 worked out, 61 shown, 17 given to the AI.** Numbered once, straight through.

### Stored

The case's own dates (saved with the case, in `master_result`, on the server):

1. `src/lib/case-system/casePosition.ts:74` `position.dateAnswers`: every date given on the step page, by date question
   (`sc-date-claim-served`, `case-date-...`). All courts, both sides. For a service date it holds the day service
   COUNTS from (after mail or courier days), not the day typed.
2. `src/lib/case-system/casePosition.ts:81` `position.service`: how the papers were served and the day the person typed
   (`enteredOn`). All courts, mostly the sued side.
3. `src/lib/case-system/casePosition.ts:96` `position.datesFromStory`: which of those dates the step page kept from the
   story by itself (they count deadlines but are never read as the person's answer).
4. `src/lib/case-system/situation/situation.ts:44` `situation.receivedOn`: the start answers' "day you got the papers"
   (in `intakeCheckpoint.sections`). All courts, sued side. Set at `situation.ts:236`, read back at `:72`.
5. `src/lib/case-system/caseFile/factTypes.ts:54` case file slot `servedDate` ("Day you got the papers").
6. `src/lib/case-system/caseFile/factTypes.ts:62` slot `whenHappened` ("When it happened").
7. `src/lib/case-system/caseFile/factTypes.ts:68` slot `courtDate` ("Next court date").
8. `src/lib/case-system/caseFile/factTypes.ts:69` slot `conferenceDate`.
9. `src/lib/case-system/caseFile/factTypes.ts:70` slots `claimIssuedDate` and (`:71`) `defenceFiledDate` (SC).
10. `src/lib/case-system/caseFile/factTypes.ts:87` slot `completionDate` (SC contractor claims).
11. `src/lib/case-system/caseFile/factTypes.ts:79` slot `twentyDaysPassed`: a yes/no ANSWER to "Has it been 20 calendar
    days since the defendant was served with the claim?" (`src/lib/case-system/intake/questionBank.ts:349`, text at
    `:358`). SC, suing side. A stored answer about whether time has passed, kept apart from any counted date.
12. `src/lib/case-system/caseFile/factTypes.ts:101` slot `deadlineDetails`: "a deadline the person knows of", in their
    words (SC).
13. `src/lib/case-system/caseRecord.ts:149` `master_result.intakeAnswers`: the guided questions' answers, including the
    `sc-date-...` questions (SC).
14. `app/builder/_flow/CaseQuestions.tsx:257` the Small Claims questions' date box: answers saved in the checkpoint
    (`builder.initialAnswers`), read into the case file as `file.answers` (`caseFile.ts:1538`).
15. `app/builder/_components/guidedFields.ts:59` Family's day served, kept INSIDE the Family "timeline" text
    (`servedDateOf`; written by `withServedDate` `:65`; set from the form at `app/builder/_components/FamilyIntake.tsx:882`).
16. `src/lib/case-system/caseFile/caseFile.ts:414` Family's own `servedDate` field, read into the case file.
17. `app/builder/_components/FamilyIntake.tsx:357` Family's "Next court date or deadline" (`upcomingCourtDate`, words;
    field at `:1342`).
18. `app/builder/_components/CivilIntake.tsx:161` Civil's "Limitation/deadline concerns" (`limitationDeadline`, words;
    field at `:488`).
19. `app/_components/HomeLocationGate.tsx:203` the home page's AI reading (`home.understood`), with its facts (dates
    among them), its "where it stands" sentence and its step.
20. `supabase/migrations/20260913120000_add_case_events.sql:65` table `case_events`: `occurred_at_normalized`, with
    `occurred_at_raw` (`:64`) and `date_certainty` (`:66`). Steps the person records on the SC timeline.
21. `supabase/migrations/20260927090000_case_workspace_documents.sql:93` `workspace_documents.user_date` (a document's
    date, on the Timeline beside the deadlines).
22. `supabase/migrations/20260927090000_case_workspace_documents.sql:268` `workspace_timeline_events.event_date`, whose
    `source` may be `deadline-engine` (`:301`). Read by `app/api/workspace/organisation/route.ts:333`.

Browser copies:

23. `src/lib/case-system/storage/pendingPositionSaves.ts:66` sessionStorage `courtSimplifiedPendingPositionSave:`
    (`intakeStorageKeys.ts:449`): step-page dates and service not yet saved, replayed by the next page
    (`app/builder/_components/positionSave.ts:579`).
24. `src/lib/case-system/builderDraftStorage.ts:79` the browser copy of the intake checkpoint: the start answers'
    `receivedOn`, the date answers, the Family timeline text.
25. `app/builder/_components/StageAnswerPanel.tsx:1595` the step page's own `dateAnswers` (what the card counts from),
    with `dateDraft` (`:1596`), `serviceMethod` (`:1599`) and `keptFromStory` (`:1845`).
26. `app/builder/page.tsx:1480` `savedPosition.dateAnswers`: the builder's copy for this visit (saved dates plus this
    visit's, the start answers' day and the case file's days).

The law's own periods and calendars (one copy each, the stage map's):

27. `src/lib/case-system/stage-map/stageMap.ts:244` `whenTimeRunsOut`: which step's time, once run out, leads where.
    Set on four steps: `stageMap.ts:1703` (SC sued), `civilStages.ts:3680` (CV lien, no step after), `civilStages.ts:3737`
    (CV sued), `familyStages.ts:2477` (FA sued).
28. `src/lib/case-system/stage-map/stageMap.ts:1739` an example of each step's `deadlines` (count, unit, regime, the
    event it counts from): `deadline:defence-20-days`. Every step in `stageMap.ts`, `civilStages.ts`, `familyStages.ts`.
29. `src/lib/case-system/stage-map/stageMap.ts:1384` `deadline:settlement-conference-90-days`, the court's own timetable
    (`actor: "court"`, `:1386`), and its sued-side copy at `:1893`.
30. `src/lib/case-system/deadlines/deadlineEvents.ts:270` `DEADLINE_EVENTS`: which date question holds which event.
31. `src/lib/case-system/deadlines/holidays.ts:235` the two holiday calendars (court rules; Legislation Act).
32. `src/lib/case-system/deadlines/courtServiceNotices.ts:113` announced court-office closures (from
    `courtServiceNotices.json`).
33. `src/lib/case-system/deadlines/deadlineTemplates.ts:237` the fixed deadline sentences ("Based on the date you gave
    us, the last day for this is {result}.", `:252` the story version, `:286` "That date has already passed...").
34. `src/lib/case-system/stage-map/stageSequence.ts:155` the map's "time" moves ("The 20 days pass with no defence
    filed."): 19 of them (`:129` to `:462`).

### Worked out

Reading a date from what the person typed or wrote:

35. `src/lib/case-system/dates.ts:565` `parseAnswerDate`: the one reader of a typed date (refuses "03/04/2026").
36. `src/lib/case-system/deadlines/deadlineEvents.ts:507` `parseUserDate`: the engine's name for the same reader.
37. `src/lib/case-system/dates.ts:202` `findDates`: dates in free text (stories, chat messages, documents).
38. `src/lib/case-system/dates.ts:706` `dateMentionsIn` and `:683` `firstWordedDate`.
39. `src/lib/case-system/casePosition.ts:859` `fullDayIn`: one full day (with year) from an answer's words.
40. `src/lib/case-system/casePosition.ts:839` `dateInSentence`.
41. `src/lib/case-system/casePosition.ts:754` `storyHintsForDates`: the story's dates, by date question (with a guessed
    year marked `yearAssumed`).
42. `src/lib/case-system/casePosition.ts:488` `suggestedDatesFromAnswers` (guided answers to date questions) and `:403`
    `suggestedDatesFromEvents` (recorded timeline steps).
43. `app/builder/_components/storyAnswers.ts:630` `servedDateFromStory` and `:805` `courtDateFromStory`.
44. `src/lib/case-system/intake/caseReader.ts:161` the AI case reader's dates, offered by `datesFromPicture` (`:273`;
    used at `app/builder/_components/StageAnswerPanel.tsx:1537`).
45. `src/lib/case-system/caseFile/storyFacts.ts:229` its own `A_DATE` pattern (a complaint's date). Inventory row 59.
46. `src/lib/case-system/guided-assistant/conversationIntelligenceEngine.ts:736` the court chat's own date finding.
47. `src/lib/case-system/contradictions/contradictionDetectionEngine.ts:119` dates compared between story parts.
48. `src/lib/case-system/intelligence/intakeNormalizationEngine.ts:562`, `src/lib/case-system/intelligence/narrativePrefill.ts:91`,
    `src/lib/case-system/intake/storyAnswerProposals.ts:199`, `src/lib/case-system/guided-assistant/answeredInStory.ts:34`:
    four more story date readers (inventory rows 61, 62, 64).

Putting the case's dates together (which copy wins):

49. `src/lib/case-system/casePosition.ts:184` `readCasePosition` adds the start answers' day under the step page's dates.
50. `src/lib/case-system/situation/situation.ts:459` `withSituationDates` (`:463`: the step page's answer wins; the day
    is placed on the question for the papers picked, `SERVED_DATE_QUESTION` `:480`); `:376` `servedOn`.
51. `src/lib/case-system/situation/situation.ts:436` `withoutSituationDates` (never saved into the position).
52. `src/lib/case-system/caseFile/situationHeld.ts:62` the start answers take their `receivedOn` from the case file's
    `servedDate`.
53. `src/lib/case-system/caseFile/caseFile.ts:354` the start answers' day goes into the `servedDate` slot FIRST; the step
    page's dates go in at `:501`. `give` keeps the first answer (`:232`: `if (slot.state === "answered") return;`).
54. `src/lib/case-system/caseFile/caseFile.ts:1514` `withCaseFileDates`: the case file's days as date answers, under
    the given ones (`:1534`: a served day goes to `sc-date-claim-served` for SC and CV, `case-date-served-with-application`
    for FA). `:1551` `withoutCaseFileDates`; `:1456` `unsureDateQuestions`.
55. `src/lib/case-system/casePosition.ts:242` `applyPositionPatch`: saves dates (`:305`), story marks (`:310`), service
    (`:331`). Called by `app/api/cases/position/route.ts:95`, which strips the start answers' day and the case file's days.
56. `src/lib/case-system/caseRecord.ts:148` the case record's own `dates`: guided answers (`:150`) then step-page dates
    (`:156`). No case file days. `:191` `recordedDateAnswers` hands them out.
57. `src/lib/case-system/caseFile/stepDeadlines.ts:48` `caseDateAnswers`: step-page dates (with the start answers' day)
    plus the case file's days. The reader the case page, printable case file, dashboard and AI step line use.
58. `app/cases/[id]/page.tsx:298` the case page's step card starts from `withCaseFileDates(position.dateAnswers, ...)`,
    with offers from `:160` (guided answers and recorded steps) and story hints from `:309`.
59. `app/builder/page.tsx:2016` and `:2277` the builder's step card starts from `savedPosition.dateAnswers`; story
    hints from `:2292`.
60. `app/builder/_components/StageAnswerPanel.tsx:1551` the card's starting dates, with unsaved ones replayed from the
    last page (`:1543`).
61. `app/builder/_components/StageAnswerPanel.tsx:1673` `storyDates` (story hints and offers, no guessed year, no
    arrival day) and `:1684` `withStoryDates`: story dates the card counts from BEFORE they are saved.
62. `app/builder/_components/StageAnswerPanel.tsx:1203` `arrivalOnlyDates`: a story day that is when mailed papers
    ARRIVED is never counted from.

Service day:

63. `src/lib/case-system/deadlines/serviceEffectiveDate.ts:486` `effectiveServiceDate`: the day service counts from,
    per court and way of serving. `:522` `serviceMethodFromStory`.
64. `app/builder/_components/StageAnswerPanel.tsx:1788` the typed service day is replaced by the counted day before it is
    saved; the same for a story day at `:1871`.

Counting:

65. `src/lib/case-system/deadlines/deadlineEvents.ts:556` `caseDatesFrom`: date answers become the events deadlines count
    from (the one join). `:539` and `:544` mark which came from the story.
66. `src/lib/content-library/computedDeadline.ts:160` `countFromDate`: the day each deadline counts from (the two-year
    limit from the injury or act-or-omission day, under the presumption).
67. `src/lib/content-library/computedDeadline.ts:178` `computedDeadlinesFor`: **the one counter**. Every count below
    calls it.
68. `src/lib/case-system/deadlines/deadlineEngine.ts:209` `computeDeadline`: the arithmetic, per regime.
69. `src/lib/case-system/deadlines/holidays.ts:324` `holidayFor`.
70. `src/lib/content-library/computedDeadline.ts:226` the counted day spelled out (`formatLongDate`) for the sentence.
71. `src/lib/content-library/computedDeadline.ts:325` `computedDeadlineProse`: the full answer's deadline paragraph,
    with its own "passed" check at `:340` (through `limitPassedState`).
72. `app/api/case/stage-answer/route.ts:92` the card's dates, from what the page sends; `:153` counted (every deadline
    of the step, the court's own included); `:181` the time-ran-out facts; `:186` uncounted periods.
73. `src/lib/content-library/stageAnswerView.ts:249` the full answer counts every deadline EXCEPT the court's own
    (`:253`); the same at `:403` for a step with no written answer.
74. `src/lib/case-system/caseFile/stepDeadlines.ts:22` `countedStepDeadlines` and `:38` `caseDeadlines`: the case page
    and printable case file's deadlines (every deadline of the step, the court's own included).
75. `app/api/workspace/organisation/route.ts:374` the Timeline and Deadlines tabs' OWN date set: the case record's dates
    (`:374`), story hints from the story only, not the Timeline box (`:376`), story marks (`:382`); counted at `:400`
    after the notice filter (`:398`, `keptForNotices` `nextStepPractical.ts:2735`); standing at `:410`.
76. `src/lib/case-system/results/ownClaimStep.ts:70` the SC own-claim card counts from the case file's days only
    (`withCaseFileDates({}, record)`), with its own "passed" test at `:72` (`date < today`).
77. `src/lib/case-system/results/scResults.ts:128` the SC results' two-year limitation line counts from the case file's
    days only; it has no "passed" test (`:125` to `:131`). Not for the sued side (`:219`).
78. `src/lib/content-library/municipalNoticeFirst.ts:105` the municipal notice box counts from the story's injury day
    only (`:109`), a guessed year included (`:106`); standing at `:113`.
79. `app/builder/_components/StageAnswerPanel.tsx:409` `countedFromService` and `:439` `latestFromArrival`: the arrival
    note's own counts from one service day.
80. `src/lib/case-workspace/timeline.ts:281` counted deadlines become Timeline items (`displayDate` at `:291`).
81. `src/lib/case-system/deadlines/courtServiceNotices.ts:113` `closureWarningFor`: a closed office near the last day.

"Has it passed?" and "today":

82. `src/lib/content-library/nextStepPractical.ts:2243` `limitPassedState`: **the main test** (a statutory last day on a
    closed day runs to the next open day).
83. `src/lib/content-library/nextStepPractical.ts:2221` `nextWeekdayOpen` (Legislation Act calendar only).
84. `src/lib/content-library/nextStepPractical.ts:2274` `deadlineLineFor`: the card's words for a counted day.
85. `src/lib/content-library/nextStepPractical.ts:2328` `deadlineStandingFor` and `:2349` `timelineStandingFor`: the
    same words for other pages (`:2338` "That date has already passed.").
86. `src/lib/case-system/stage-map/timeRanOut.ts:93` `passedOn`: a second test, `date < today`.
87. `src/lib/case-system/stage-map/timeRanOut.ts:51` `timeRanOutFacts`, `:78` `timeRanOutLine`, `:103` `stageLineWords`:
    the "Where you are" words.
88. `src/lib/case-system/caseFile/stepDeadlines.ts:57` `caseStageLine` and `src/lib/case-system/caseStep.ts:152`
    `caseStageWords`: those words from the case's own dates.
89. `app/builder/_components/StageAnswerPanel.tsx:472` `stageAfterTimeRanOut` (through `deadlineLineFor`) and `:480`
    `passedBars` (through `limitPassedState`).
90. `app/builder/_components/StageAnswerPanel.tsx:519` `cardFilingDeadline` with `nextStepPractical.ts:884`
    `personDeadlineOf`: which counted day the filing and mail lines time against.
91. `src/lib/content-library/nextStepPractical.ts:490` `isCourtBusinessDay` (both calendars), `:501`
    `businessDaysAway`, `:515` `tooCloseToFileOnline` (its own `deadline >= today`).
92. `src/lib/content-library/nextStepPractical.ts:903` `mailTimingLines`, with its own test at `:904` (`deadline < today`).
93. `app/builder/_components/StageAnswerPanel.tsx:1120` `thresholdNear`.
94. `src/lib/case-system/dates.ts:139` `todayInOntario`: the one "today" (wrapped at `StageAnswerPanel.tsx:212`).
95. `app/cases/[id]/timeline/page.tsx:39` a second "today": `new Date().toISOString().slice(0, 10)`, the UTC date.
96. `src/lib/case-system/understanding/understandCase.ts:694` a third "today", also UTC, given to the AI.
97. `app/cases/[id]/case-file/page.tsx:194` the printable case file finds a deadline's standing by matching the DATE
    (not the deadline) against the Timeline route's items.

### Shown

The step card and step page (builder and case page; all courts; both sides):

98. `app/builder/_components/StageAnswerPanel.tsx:672` "Where you are: {line or step title}"; `:666` the same once the
    time ran out, with "Open this step" (`:667`) or "not covered yet" (`:669`).
99. `app/builder/_components/StageAnswerPanel.tsx:638` each counted deadline's sentence; `:639` "That date has already
    passed."; `:640` the closed-day words for a statutory last day.
100. `app/builder/_components/StageAnswerPanel.tsx:653` an uncounted period: "{N days} after {event}. Give the date
     below and we will count the last day for you."
101. `app/builder/_components/StageAnswerPanel.tsx:676` "Counted from what you told us: ... Check the date below and
     save it to your case."
102. `app/builder/_components/StageAnswerPanel.tsx:697` the red box "The last day counted for this has passed: ..."
     with the bar warning (`nextStepPractical.ts:2301`).
103. `app/builder/_components/StageAnswerPanel.tsx:742` the arrival note: "Counted from the day you gave: ... That date
     has already passed" (`:777`), "your last day is no later than ..." (`:805`).
104. `app/builder/_components/StageAnswerPanel.tsx:1925` "Your step: {the step's question}" (for the three time-missed
     steps it says "I missed ...": `stageMap.ts:1758`, `civilStages.ts:4117`, `familyStages.ts:2559`).
105. `app/builder/_components/StageAnswerPanel.tsx:2041` "Work out your dates" box.
106. `app/builder/_components/StageAnswerPanel.tsx:2076` a known date, labelled with its question ("If the claim has
     been served, what date was it served?"), showing the SAVED day, which for a service date is the counted day.
107. `app/builder/_components/StageAnswerPanel.tsx:2085` "{way}, {typed day}. Service counts from {counted day}".
108. `app/builder/_components/StageAnswerPanel.tsx:2318` "Count my deadline" / "Counting your deadline…".
109. `app/builder/_components/StageAnswerPanel.tsx:1912` the notice step's own sentence about "a written-notice deadline
     counted from the day of the injury".
110. `app/_components/NextStepPractical.tsx:93` the filing and mail lines timed against the counted day ("Your last day,
     ..., is 3 business days away or less", `nextStepPractical.ts:549`; "Mail is too slow for this", `:909`); `:99`
     forms hidden once the time ran out.
111. `app/_components/WhatComesNext.tsx:74` "What can happen next": "Time running out: The 20 days pass with no defence
     filed." (`stageSequence.ts:568` label).
112. `src/lib/content-library/stageAnswerView.ts:301` the full answer's "Your deadline" (period, then counted day and
     working); `:413` the same for a step with no written answer.

Step titles that state a time (shown wherever a step is named and no line replaces it: the card's `summary.title`
at `StageAnswerPanel.tsx:672`, the case page, printable file, dashboard, timeline, overview, AI facts):

113. `src/lib/case-system/stage-map/stageMap.ts:1702` "Served with a claim, time to defend still running" (SC sued;
     linked, gets the dated line).
114. `src/lib/case-system/stage-map/stageMap.ts:1759` "Defence period missed, not yet noted in default" (SC sued; reached
     step, gets the dated line).
115. `src/lib/case-system/stage-map/civilStages.ts:3736` "Served with a statement of claim, time to defend running" and
     `:4118` "Time for defence missed, not yet noted in default" (CV sued; linked).
116. `src/lib/case-system/stage-map/civilStages.ts:3678` "Served with a statement of claim in a lien action, time to
     defend running" (CV lien; linked, no step after).
117. `src/lib/case-system/stage-map/familyStages.ts:2476` "Served with an application, time to answer still running" and
     `:2560` "Time to answer missed" (FA sued; linked).
118. `src/lib/case-system/stage-map/stageMap.ts:1177` "Defence period expired, no defence filed" (SC suing). NO link.
119. `src/lib/case-system/stage-map/stageMap.ts:1075` "The six-month service window has run out" (SC suing). NO link.
120. `src/lib/case-system/stage-map/stageMap.ts:819` "The limitation period may have expired" (SC before filing). NO link.
121. `src/lib/case-system/stage-map/familyStages.ts:2344` "Answer period expired, no answer filed" (FA suing). NO link.
122. `src/lib/case-system/stage-map/familyStages.ts:3478` "Time to respond to a motion to change has run out" (FA). NO link.
123. `src/lib/case-system/stage-map/civilStages.ts:3166` "Time for defence over, no defence delivered" (CV suing). NO
     link. Not on the known list.
124. `src/lib/case-system/stage-map/stageMap.ts:782` "A pre-suit notice deadline has already passed" (SC before filing).
     NO link. Not on the known list.
125. `src/lib/case-system/stage-map/civilStages.ts:2853` "The limitation period may have passed" (CV before filing). NO
     link. Not on the known list.
126. `src/lib/case-system/stage-map/stageMap.ts:1116` "Served, defence period running" (SC suing). NO link. Not on the
     known list.
127. `src/lib/case-system/stage-map/civilStages.ts:3105` "Claim served, time for defence running" (CV suing). NO link.
     Not on the known list.
128. `src/lib/case-system/stage-map/familyStages.ts:2286` "Application served, answer period running" (FA suing). NO
     link. Not on the known list.
129. `src/lib/case-system/stage-map/familyStages.ts:3135` "Served with a motion, response time running" (FA, either
     side). NO link. Not on the known list.

The case pages:

130. `app/cases/_components/CaseFilePanel.tsx:80` case page "What we have so far", "Where the case is" (through
     `caseStageLine`, given at `app/cases/[id]/page.tsx:222`).
131. `app/cases/_components/CaseFilePanel.tsx:171` "Deadline: {what}: {date}" rows (from `caseDeadlines`,
     `app/cases/[id]/page.tsx:220`). No word that a date has passed.
132. `app/cases/_components/CaseFilePanel.tsx:36` "Day you got the papers", and the other date slots ("When it
     happened" `:44`, "Conference date" `:45`, "Next court date" `:51`), shown at `:88` (`formatForCourt`).
133. `app/cases/[id]/layout.tsx:302` the case header line "... served {day}" (`situationLine`, `situation.ts:267`):
     the start answers' day.
134. `app/cases/[id]/layout.tsx:271` the review-gate screen's "Where the case is" (same panel).
135. `app/builder/_components/IntelligenceOverviewPanel.tsx:385` the overview's "Current stage" (`caseStageWords`, given
     at `app/cases/[id]/page.tsx:409`) and `:386` "When it happened".
136. `app/cases/[id]/case-file/page.tsx:185` printable "Where the case is"; `:187` "Exact step".
137. `app/cases/[id]/case-file/page.tsx:197` printable "Deadlines worked out from your dates": "{date}: {what}", with
     the standing note at `:199` when the date-match at `:194` finds one.
138. `app/cases/[id]/case-file/page.tsx:205` printable, Civil and Family: the step's whole deadline paragraph, fetched
     from the card's route with the case record's dates (`:108`, `:123`); "None yet" at `:213`.
139. `app/cases/[id]/case-file/page.tsx:76` printable timeline events' dates (`formatDate`).
140. `app/cases/[id]/timeline/page.tsx:60` Timeline tab "Key dates in your case" (`formatLongDate`), "Coming up"
     (`:61`), "{way}, {typed day}" (`:63`).
141. `app/cases/[id]/timeline/page.tsx:105` Timeline tab "Your step" (`caseStageLine`, else the title) in
     `app/cases/_components/CaseTimeline.tsx:298`.
142. `app/cases/_components/CaseTimeline.tsx:105` recorded steps' dates, shown as the words typed (`occurred_at_raw`).
143. `app/builder/_components/EventCandidateSurface.tsx:75` a story sentence offered as a recorded step, with its date.
144. `app/cases/_components/CaseWorkspace.tsx:972` Timeline item date and `:1019` Deadlines tab date (`displayDate`).
145. `app/cases/_components/CaseWorkspace.tsx:114` `DeadlineStandingNote` (passed / closed-day words), shown at `:982`
     and `:1023`, and on the printable file.
146. `app/dashboard/page.tsx:89` dashboard "Court stage: ..." (`caseStageWords`).
147. `app/forms/FormsWorkspace.tsx:889` Forms page situation line ("served {day}").

Small Claims results and notices:

148. `app/builder/_flow/ResultsBlocks.tsx:57` the own-claim card's deadline words; `:58` "That day has passed."
     (`flowCopy.ts:95`).
149. `app/builder/_flow/ResultsBlocks.tsx:77` the results' deadlines block (catalogue notice periods, and the two-year
     limitation line from `scResults.ts:129`).
150. `app/builder/_components/MunicipalNoticeFirst.tsx:120` "Counted from the injury date in what you told us: ...", with
     the counted day and "passed" at `:122` to `:124`; the fixed "within 10 days of the injury" at `:82`; the headings
     "within 10 days" (`municipalNoticeFirst.ts:125`).

The start answers, intake and review:

151. `app/_components/SituationQuestions.tsx:122` the "day you got the papers" box (refuses a future day); shown back at
     `:61` and `:126`; the line at `:216`.
152. `src/lib/case-system/intakeReview.ts:191` review "Day you were served" (Family); `:700` the same value.
153. `src/lib/case-system/intakeReview.ts:149` review "Case stage", and `app/builder/_components/CivilIntake.tsx:1036`,
     `app/builder/_components/FamilyIntake.tsx:1035` "Case stage" box (rows 18 to 20 of #649's list; fixed on
     `fix/start-stage-question`, not merged).
154. `app/_components/ChangeAnswer.tsx:43` "Day you got the papers" when changing an answer (dates at `:67`).
155. `app/builder/_components/ChildSupportIntake.tsx:478` "within 30 days after being served (60 days if they live
     outside Canada and the United States) (s. 21 (2))": a period written in the page, not from the map.
156. `app/builder/page.tsx:2434` "Your response has a deadline. Before you draft, check it under Work out your dates".
157. `app/_components/CaseUnderstandingCard.tsx:126` the home page's AI facts (dates as the AI wrote them) and `:134`
     "Where it stands: {the AI's own sentence}".
158. `src/lib/case-system/drafts/recordDrafts.ts:102` drafts' "When things happened" ("Served on" from the
     `servedDate` slot, `:69`); dates in drafts formatted at `src/lib/case-system/drafts/caseDrafts.ts:179`.

### Given to the AI

159. `app/api/assistant/law/route.ts:126` the chat's case facts (`caseFactsText`): "Their exact step: {line}"
     (`caseStageLine`, `:127`) and every date as "{question}: {ISO date}" (`src/lib/case-system/caseRecord.ts:254`), from
     the case record's dates. No counted deadline is given.
160. `app/api/case/strategy/route.ts:81` the strategy step's case facts, the same text.
161. `src/lib/case-system/understanding/understandCase.ts:694` "TODAY: {UTC date}".
162. `src/lib/case-system/understanding/understandCase.ts:199` the AI is asked for facts, dates among them.
163. `src/lib/case-system/understanding/understandCase.ts:212` the AI's "stage": one sentence on where the matter stands.
164. `src/lib/case-system/understanding/understandCase.ts:218` the AI chooses the step (including a time-missed step).
165. `src/lib/case-system/understanding/understandCase.ts:222` the AI's "stated" dates (YYYY-MM-DD) that go into the
     case file.
166. `src/lib/case-system/understanding/understandCase.ts:240` "Do not compute calendar dates. State the period and what
     starts it."
167. `src/lib/case-system/understanding/understandCase.ts:661` "Where it stands: ..." given to the checker's second look.
168. `src/lib/case-system/intake/caseReader.ts:161` the AI case reader returns dates with quotes.
169. `app/api/small-claims/analyze/route.ts:126` `deadlineDetails` and `:128` `timeline` sent to the analysis.
170. `app/api/family/analyze/route.ts:68` `upcomingCourtDate` and `:61` `timeline`.
171. `app/api/civil/analyze/route.ts:35` `timeline` (long field); Civil's limitation words in the context
     (`app/builder/_components/CivilIntake.tsx:252`, `:412`).
172. `app/api/case/resolve-stage/route.ts:299` dates for a model-chosen stage (no page calls this route).
173. `src/lib/case-system/guided-assistant/conversationIntelligenceEngine.ts:736` the court chat reads dates in each
     message.
174. `app/api/case/stage-answer/route.ts:91` the card's request carries `datesFromStory` (which dates came from the
     story), so the counted sentence says "Based on the date in your story".
175. `src/lib/case-system/caseRecord.ts:252` "Their exact step" line, built for both AI routes above.

## Disagreements found

20 found. Most harmful first. Each says where, how they differ, and a story where they would.

1. **Twelve step titles say a time is running or has run out, with nothing tied to the dates (story 17's fault on
   more steps).** Linked steps get the dated line (`timeRanOut.ts:103`). These do not: `stageMap.ts:1177`, `:1075`,
   `:819`, `familyStages.ts:2344`, `:3478` (the five known) plus seven more not on the known list or in
   `test:time-ran-out`'s word list (`timeWords` in `scripts/verification/verifyTimeRanOut.ts` on
   `fix/start-stage-question`: it matches "still running", "missed", "expired", "ran out", "run out" but not "running"
   alone, "over" or "passed"): `civilStages.ts:3166` ("over"), `stageMap.ts:782` and `civilStages.ts:2853` ("passed"),
   and the four suing-side running steps `stageMap.ts:1116`, `civilStages.ts:3105`, `familyStages.ts:2286`,
   `familyStages.ts:3135` ("running").
   *Story:* an SC plaintiff served the defendant on November 2, 2026 and gave that date. On December 4 the card says
   "Where you are: Served, defence period running" (`StageAnswerPanel.tsx:672`), the case page and dashboard the same,
   while the card's own deadline below says the 20 days ended November 23 and "That date has already passed." The
   reverse holds for "Defence period expired, no defence filed" picked the day after service.

2. **The case page lists counted deadlines with no word that they have passed.** `CaseFilePanel.tsx:171` shows
   "Deadline: {what}: {date}" and nothing else. The card shows "That date has already passed." (`StageAnswerPanel.tsx:639`)
   and the red box (`:697`); the Timeline tab adds the standing note (`CaseWorkspace.tsx:982`).
   *Story:* a Toronto sidewalk fall on September 30, 2026 (the 10-day notice): the card says passed, with the bar
   warning; the case page's "What we have so far" lists "Deadline: ...: October 10, 2026" as if still to come.

3. **Five different sets of dates count the same deadline.**
   - The card: the page's own dates, including story dates not yet saved (`StageAnswerPanel.tsx:1684`, sent at `:1763`).
   - The case page, printable list and AI step line: `caseDateAnswers` (`stepDeadlines.ts:48`): step page, start
     answers, case file.
   - The Timeline and Deadlines tabs, and the printable file's standing notes: the case record's dates plus story hints
     from the story only (`organisation/route.ts:374`, `:376`), no case file days, not the Timeline box
     (the card reads `storyWithTimeline`, `app/cases/[id]/page.tsx:309`).
   - The SC results' own-claim card and limitation line: the case file's days only (`ownClaimStep.ts:70`,
     `scResults.ts:128`), not the step page's.
   - The municipal notice box: the story's injury day only (`municipalNoticeFirst.ts:105`).
   *Stories:* (a) a Family respondent gives "Day you were served" in the Family form only (kept in the timeline text,
   `guidedFields.ts:59`, and `caseFile.ts:414`): the card and the case page count the 30 days; the Deadlines tab counts
   nothing. (b) an SC defendant gives the day their defence was filed on the step page only: the card counts the
   20 days to issue a Defendant's Claim; the own-claim card on the results page (`ResultsBlocks.tsx:57`) shows the
   rule with no date, because no case file slot holds that day (`caseFile.ts:1442` maps no slot to
   `sc-date-defence-filed`). (c) A date the step page kept from the story is counted by the card but never fills
   "When it happened" (by design, `caseFile.ts:501`), so the results' two-year line shows only the period.

4. **"Has it passed?" is decided in six places, with two different "todays".** The main test is `limitPassedState`
   (`nextStepPractical.ts:2243`). Others: `timeRanOut.ts:93` (`date < today`), `ownClaimStep.ts:72` (`date < today`,
   ignores the statutory rule), `nextStepPractical.ts:904` (mail lines), `:516` (too close), and
   `app/cases/[id]/timeline/page.tsx:61` "Coming up" against a UTC today (`:39`). `CaseFilePanel.tsx:171` and
   `scResults.ts:129` never test. The AI is told the UTC date (`understandCase.ts:694`).
   *Story:* after 7 p.m. Toronto time in winter, UTC is already tomorrow: a court date tomorrow loses "Coming up" on the
   Timeline tab, and the home page's AI is told tomorrow's date.

5. **The day served is shown three ways on one case page.** The header says "served {start-answer day}"
   (`layout.tsx:302`, `situation.ts:267`); "Day you got the papers" shows the `servedDate` slot, where the start answer
   wins because the first answer is kept (`caseFile.ts:354`, `:232`); "Where the case is" says "you were served on
   {step-page day}" (`flowCopy.ts:223`), where the step page wins (`situation.ts:463`).
   *Story:* papers left at the person's home with a copy mailed, Family, typed November 2. The step page saves the day
   service counts from (`StageAnswerPanel.tsx:1788`; r. 6 (11.2): the fifth day after mailing). Header and "Day you
   got the papers": November 2. Stage line: "you were served on November 7". The same happens when the person corrects
   the day on the step page.

6. **The step page and the facts given to the AI label the counted service day as the day served.**
   `StageAnswerPanel.tsx:2076` shows the saved day under "what date was it served?", then the typed day below (`:2085`).
   The Timeline's key dates (`timeline/page.tsx:60`) and the AI facts (`caseRecord.ts:254`) give only the counted day,
   under the same question.

7. **The card counts the court's own timetable; the full answer under it refuses to.** The card (`stage-answer/route.ts:153`),
   the case page (`stepDeadlines.ts:25`) and the Timeline (`organisation/route.ts:400`) count every deadline;
   `stageAnswerView.ts:253` leaves out `actor: "court"` ("not a date the reader must meet").
   *Story:* SC, a defence filed on a date given: the card may list "The court holds the settlement conference. Based on
   the date you gave us, the last day for this is ..." (`stageMap.ts:1384`), and the case page a "Deadline" row for it,
   while the full answer below says nothing of it. (Found by reading; not run. The card's filter `cardLimits`,
   `StageAnswerPanel.tsx:1133`, has no actor test.)

8. **The printable case file finds a deadline's "passed" note by matching the date, from a different count.**
   `case-file/page.tsx:194` matches `entry.date === counted.date` against the Timeline route's items, which come from
   the date set in disagreement 3. A deadline counted only from a case file day gets no note; two deadlines on the same
   day get the same note.

9. **A guessed year is counted in one place and refused in another.** The municipal notice box counts from a story day
   with no year (`municipalNoticeFirst.ts:106`, `:109`), says so (`:153`) and can say the notice date "has passed";
   the card never counts from a guessed year (`StageAnswerPanel.tsx:1676`).

10. **Four date formats for the same counted day.** "Monday, November 23, 2026" (`holidays.ts:386`: card sentences,
    Timeline key dates); "November 23, 2026" (`dates.ts:335`: stage line, case page rows, printable); "2026-11-23"
    (`timeline.ts:291`, shown at `CaseWorkspace.tsx:972` and `:1019`; its comment wrongly says the engine "spelled it
    out with its weekday"; also the AI facts, `caseRecord.ts:254`); and `toLocaleDateString` (`caseDrafts.ts:183`).
    Recorded steps show the typed words (`CaseTimeline.tsx:105`).
    *Story:* one card reads "The 20 days end on November 23, 2026." over "the last day for this is Monday, November 23,
    2026."; the Deadlines tab shows "2026-11-23".

11. **"Passed" is worded in seven copies.** `StageAnswerPanel.tsx:639`, `:777`, `:805` ("That date has already
    passed"), `nextStepPractical.ts:2338` (the same), `deadlineTemplates.ts:289` (a longer guarded sentence),
    `flowCopy.ts:95` ("That day has passed."), `StageAnswerPanel.tsx:697` ("The last day counted for this has
    passed:"), and the closed-day sentences at `nextStepPractical.ts:2255`, `:2283`, `:2293`.

12. **A yes/no answer about time kept beside the count.** "Has it been 20 calendar days since the defendant was
    served?" (`questionBank.ts:358`) is stored as `twentyDaysPassed` (`factTypes.ts:79`), apart from
    `sc-date-claim-served`. It says "calendar days", while the rules' count moves a last day off a weekend or holiday
    (`deadlineEngine.ts:209`). The search found nothing that picks a step from it.

13. **The AI's own "Where it stands" and step are never checked against the dates.** `CaseUnderstandingCard.tsx:134`
    shows the AI's sentence (`understandCase.ts:212`), and the AI picks the step (`:218`), possibly a time-missed one,
    with no count behind either. A linked step's line corrects the card later; the home card's sentence is not.

14. **"What can happen next" still says the time is to come after it has passed.** `WhatComesNext.tsx:74` lists "Time
    running out: The 20 days pass with no defence filed." (`stageSequence.ts:155`) under a card that says the 20 days
    have passed.

15. **The SC results' limitation line never says "passed".** `scResults.ts:129` prints "the last day for this is ..."
    for a two-year date that may be in the past; the card and the full answer add "That date has already passed"
    (`computedDeadline.ts:340`).

16. **Periods written into pages, apart from the map.** `ChildSupportIntake.tsx:478` ("within 30 days after being
    served ... 60 days"), `MunicipalNoticeFirst.tsx:82` and `municipalNoticeFirst.ts:125` ("within 10 days"),
    `StageAnswerPanel.tsx:1912`. They state no date, so they cannot disagree with a count, but they are copies of law
    held outside `stageMap.ts`.

17. **Two holiday lists answer two questions.** `nextWeekdayOpen` (`nextStepPractical.ts:2221`) uses the Legislation
    Act list only; `isCourtBusinessDay` (`:490`) treats a holiday on EITHER list as closed. A Civic Holiday Monday is
    "open" for the s. 89 (2) run-on and "not a business day" for the 3-business-day online-filing line. By design
    (`docs/ACCURACY_ENGINE.md`, "Two holiday calendars"); listed so it is seen.

18. **The card's two "time ran out" tests read two copies of the deadline.** `StageAnswerPanel.tsx:623`
    (`stageAfterTimeRanOut`, from the card's filtered `main.deadlines`) decides the layout; `:625` (`timeRanOutLine`,
    from the route's `summary.timeRanOut`) decides the words. If `cardLimits` moves the running deadline out of
    `main`, the words say "have passed" with no "Open this step". Not seen; possible.

19. **The case page's card and its own "Where the case is" can differ until a save lands.** The card counts from story
    dates before they are saved (`StageAnswerPanel.tsx:1684`); `CaseFilePanel.tsx:80` counts from saved dates only.
    The card saves the story date at once (`:1881`) and the page reloads, so this lasts only until then, or stays if the
    save fails ("not-saved", `:1882`).

20. **The start answers show the step's question, which for three steps says "I missed ..."** (`stageMap.ts:1758`,
    `civilStages.ts:4117`, `familyStages.ts:2559`), also in the case header (`situation.ts:270`, "now: ...") and on the
    card (`StageAnswerPanel.tsx:1925`), while the line may say the days have not ended. Known (not-fixed.md 2a).

## Copies (not reading the one owner)

The one counter (`computedDeadlinesFor`) is used by every count: no place does its own day arithmetic for a deadline
except `mailTimingLines` (`nextStepPractical.ts:905`, the fifth day after mailing) and the arrival note's own
service-day counts (`StageAnswerPanel.tsx:409`, `:450`). The copies are in what goes INTO the counter, the "passed"
test, "today", the format and the words.

- **The case's dates (no single reader yet):**
  - `organisation/route.ts:374` (Timeline, Deadlines, printable standing).
  - `caseRecord.ts:148` record `dates` (AI facts `caseRecord.ts:254`, Timeline key dates `timeline/page.tsx:40`,
    printable Civil/Family paragraph `case-file/page.tsx:108`, `EventCandidateSurface` via `timeline/page.tsx:88`).
  - `ownClaimStep.ts:70`, `scResults.ts:128` (case file days only).
  - `municipalNoticeFirst.ts:105` (story only).
  - `StageAnswerPanel.tsx:1595` / `:1673` (the card's working copy; it needs one for unsaved dates, but its starting
    point is built twice: `app/builder/page.tsx:1480` and `app/cases/[id]/page.tsx:298`).
  - `stepDeadlines.ts:48` `caseDateAnswers` is the nearest thing to an owner.
- **The day served (five copies):** `situation.receivedOn` (`situation.ts:44`), the `servedDate` slot
  (`factTypes.ts:54`), `position.dateAnswers["sc-date-claim-served" / "case-date-served-with-application"]`
  (`casePosition.ts:74`, the counted day), `position.service.enteredOn` (`casePosition.ts:81`, the typed day), and the
  Family timeline text (`guidedFields.ts:59`) with the Family `servedDate` field (`caseFile.ts:414`).
- **"Passed":** `timeRanOut.ts:93`, `ownClaimStep.ts:72`, `nextStepPractical.ts:904`, `:516`,
  `timeline/page.tsx:61`; not `limitPassedState`.
- **"Today":** `timeline/page.tsx:39`, `understandCase.ts:694`; not `todayInOntario`.
- **Format:** `formatLongDate`, `formatForCourt`, raw ISO (`timeline.ts:291`, `caseRecord.ts:254`),
  `caseDrafts.ts:183`, `CaseHomeContext.tsx:108` `formatDate`.
- **Words:** the seven "passed" copies in disagreement 11; the time-stating step titles in disagreement 1; the
  `twentyDaysPassed` answer.

## How searched

All in `app/` and `src/` (`.ts`, `.tsx`), plus `supabase/migrations/` for columns. Grep and Glob tools, then each hit
opened at its line.

- Owner functions and their callers: `computedDeadlinesFor(`, `computedDeadlineProse(`, `countFromDate`,
  `computeDeadline`, `caseDatesFrom`, `caseDatesWithStory`, `markStoryDates`, `storyEventsOf`, `parseUserDate`,
  `parseAnswerDate`, `caseDeadlines(`, `countedStepDeadlines`, `caseDateAnswers`, `caseStageLine`, `caseStageWords`,
  `stageLineWords`, `timeRanOutFacts`, `timeRanOutLine`, `passedOn(`, `limitPassedState`, `deadlineLineFor`,
  `deadlineStandingFor`, `timelineStandingFor`, `nextWeekdayOpen`, `mailTimingLines`, `tooCloseFilingLine`,
  `businessDaysAway`, `personDeadlineOf`, `effectiveServiceDate`, `serviceRulesFor`, `serviceMethodFromStory`,
  `withSituationDates`, `withoutSituationDates`, `withCaseFileDates`, `withoutCaseFileDates`, `readCasePosition`,
  `recordedDateAnswers`, `readCaseRecord`, `storyHintsForDates`, `suggestedDatesFrom`, `datesFromPicture`,
  `servedDateFromStory`, `courtDateFromStory`, `servedDateOf`, `withServedDate`, `situationLine`, `stageWords(`,
  `nextStepsFor`, `ownClaimStep(`, `limitationLine`, `municipalNoticeFirst`, `renderStageAnswer`,
  `renderStageRulesOnly`, `assembleChatAnswer`, `caseStepFor`, `keptForNotices`, `todayInOntario`, `todayIso`.
- Storage and fields: `dateAnswers`, `datesFromStory`, `position.service`, `receivedOn`, `servedDate`,
  `whenHappened`, `courtDate`, `conferenceDate`, `claimIssuedDate`, `defenceFiledDate`, `completionDate`,
  `twentyDaysPassed`, `sc-defence-time-elapsed`, `deadlineDetails`, `upcomingCourtDate`, `limitationDeadline`,
  `intakeAnswers`, `localStorage`/`sessionStorage` `setItem`/`getItem`, `PENDING_POSITION_SAVE_KEY`,
  `builderDraftStorageKey`, `case_events`, `occurred_at`, `user_date`, `workspace_timeline_events`, `deadline_risks`,
  `deadlineRisks`, `limitationRisks`.
- Words a person sees: "already passed", "has passed", "have passed", "still running", "has run out", "ran out",
  "expired", "counted from", "Based on the date", "last day", "days after", "served on", "deadline", "limitation
  period", "time limit", "within N days", "N days", "Where it stands", "Where you are", "Coming up", "Day you got the
  papers", "Day you were served".
- Step titles: `^    title: .*(expired|missed|run out|ran out|passed|running|late|overdue)` over the three map files, then
  each step's id; `whenTimeRunsOut` over `stage-map/`; the `"time"` moves in `stageSequence.ts`.
- "Today" and formats: `toISOString().slice(0, 10)`, `TODAY`, `toLocaleDateString`, `Intl.DateTimeFormat`,
  `formatLongDate`, `formatForCourt`, `formatDay`.
- The existing inventories: `scripts/verification/caseFileGuardAllowed.json` and `caseFileGuardPatterns.ts` (date
  rows 45 to 67 and 126: 102 allowed entries; first use per file found by a script over those patterns), the fact
  places table `src/lib/case-system/caseFile/factPlaces.ts` (every screen that asks a date fact), `SITE_MAP.md`,
  `docs/ACCURACY_ENGINE.md` (deadline engine, decision 5), `docs/status/places/fix-stage-line-dates.md`, and
  `docs/status/places/not-fixed.md` with `scripts/verification/verifyTimeRanOut.ts` on `fix/start-stage-question`.

## Owner

**No single owner yet.** The parts that do have one:

- The count: `src/lib/content-library/computedDeadline.ts` `computedDeadlinesFor` (`:178`), with the engine
  `deadlines/deadlineEngine.ts` `computeDeadline` (`:209`). Every count already goes through it.
- The words for where the case is: `src/lib/case-system/stage-map/timeRanOut.ts` `stageLineWords` (`:103`), only for
  the four linked steps.
- The typed date: `src/lib/case-system/dates.ts` `parseAnswerDate` (`:565`). Today: `dates.ts` `todayInOntario` (`:139`).

What should own the rest:

- **The case's dates:** `src/lib/case-system/caseFile/stepDeadlines.ts` `caseDateAnswers` (`:48`). The Timeline route,
  the case record's `dates`, the SC results, the notice box, the AI facts and both card starting points read through
  it; the card keeps only its unsaved additions on top.
- **The day served:** one value with both days kept together (the typed day and the day service counts from), read
  through `caseDateAnswers`; the start answers, the slot, the header and the Family timeline show it from there.
- **"Has it passed?":** `src/lib/content-library/nextStepPractical.ts` `limitPassedState` (`:2243`), with
  `todayInOntario`; its words from `deadlineStandingFor` (`:2328`) on every page that lists a counted day, the case page
  included.
- **Where the case is, for every step that states a time:** `stageLineWords`, extended to the twelve unlinked steps (or
  those steps reworded to state no time).
- **The date format:** one function for a counted day on every page.

## Not checked

- Nothing was run. Every disagreement is from reading the code. Number 7 (the court's timetable on the card) and
  number 18 (two copies of the running deadline on the card) are possible, not seen on a screen.
- Whether each regime's count is right (Family r. 3 days, Civil r. 3.01) was not checked; that is the engine's own
  suite (`test:deadline-engine`).
- `app/builder/page.tsx:1481` lays the live start answers under a position that already carries the SAVED start
  answers' day (`casePosition.ts:184`). If the person changes the day in the start answers during a visit, the builder
  card may keep the old day until the case is read again. Not traced to the end.
- Which rows of the case file's fact record (Change, the chat) can replace a date slot after the first answer
  (`caseFile.ts:232` keeps the first): `applyChanges` and the fact record were not read for dates.
- The 102 date rows in `caseFileGuardAllowed.json` were each matched to a file; only those listed above were opened.
  Rows for `masterCase` timelines (row 60: `civilMasterCaseEngine.ts:62`, `civilStrategyEngine.ts:60`,
  `courtSimplifiedBrain.ts:2952`, `guidedAssistantOrchestrator.ts:394`, `masterCaseBridge.ts:1204`,
  `civilIntakeCanonicalAdapter.ts:324`, `FormsWorkspace.tsx:121`, `form-applicability/route.ts:156`), Family triage
  `dateStart`/`dateEnd` (`FamilyStatusTriage.tsx:139`), the Family engines' `upcomingCourtDate`
  (`familyMasterCaseEngine.ts:68`, `familyStrategyEngine.ts:28`, `familyAiIntakeNormalizer.ts:34`,
  `familyIntakeCanonicalAdapter.ts:108`) and `structureStory.ts:71` were not read: they look like older engines and
  AI context, and none was found drawing a counted deadline on a page.
- Document dates (`workspace_documents.user_date`, OCR dates, the ambiguity prompt at `organisation/route.ts:159`) are
  listed only where they sit beside deadlines on the Timeline.
- `AnalysisResult.deadlineRisks` and `limitationRisks` (`app/builder/_components/builderTypes.ts:156`, `:160`) are typed
  but no screen was found reading them.
- `assembleChatAnswer` (`src/lib/case-system/chat/assembleChatAnswer.ts:86`) counts with dates but has no caller.
- No email sends a date or a deadline (search for `resend`, `sendEmail`, `emails.send` found none).
- PDFs: no court-form fill was found writing a case date (search of `src/lib/case-system/forms`, `app/forms`,
  `app/cases/[id]/forms`).
- Live screens: none looked at. The places to look at on screen are 98 to 158.

## The fix on this branch (5 Dec 2026)

The branch's first slice, all of it about "today" and "has it passed?", the two parts of the fact that already have owners
(`todayInOntario` in `dates.ts`; `limitPassedState` / `deadlineStandingFor` in `nextStepPractical.ts`):

1. One "today": the three places that take the UTC day (`app/cases/[id]/timeline/page.tsx:39`,
   `src/lib/case-system/understanding/understandCase.ts:694`, `src/lib/case-workspace/exhibitBook.ts:259`) read
   `todayInOntario()`. After 8 pm Toronto time the UTC day is already tomorrow.
2. One "passed": the case page's Deadline rows (`app/cases/_components/CaseFilePanel.tsx:171`) say a counted date before
   today has already passed, from `deadlineStandingFor`; the Small Claims results' limitation line
   (`src/lib/case-system/results/scResults.ts:129`) and the own-claim step (`src/lib/case-system/results/ownClaimStep.ts:72`)
   read `limitPassedState`; the time-ran-out facts (`src/lib/case-system/stage-map/timeRanOut.ts`) carry the statutory flag.
3. A check against a new copy: `test:dates-one-owner` fails on a new UTC "today" in app/ or src/ and on a new
   `date < today` comparison outside the owners (shrink-only declared list).

What this branch does not fix goes to `docs/status/places/not-fixed.md` (the twelve unlinked step titles, the day served
stored three ways, the Timeline's date words).

## Changed site files

- `app/cases/[id]/timeline/page.tsx`
- `src/lib/case-system/understanding/understandCase.ts`
- `src/lib/case-workspace/exhibitBook.ts`
- `app/cases/_components/CaseFilePanel.tsx`
- `src/lib/case-system/results/scResults.ts`
- `src/lib/case-system/results/ownClaimStep.ts`
- `src/lib/case-system/stage-map/timeRanOut.ts`
- `src/lib/content-library/nextStepPractical.ts`
- `src/lib/case-system/caseFile/stepDeadlines.ts`
