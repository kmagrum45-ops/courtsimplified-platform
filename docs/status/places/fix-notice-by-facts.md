# Notice deadlines by the case file's checked facts (owner's item B2, 1 Jan 2027)

The fact: which written notice before suing applies to the case. Municipal Act, 2001 s. 44 (10) (10 days) applies to a
municipality plus a road, street, sidewalk, highway or bridge; Occupiers' Liability Act s. 6.1 (60 days) applies to a
personal injury caused by snow or ice on private or business property; the City of Toronto Act, 2006 s. 42 (6) takes the
place of s. 44 (10) for the City of Toronto; the Crown's notice (Crown Liability and Proceedings Act, 2019 s. 18 (1)) and
the Libel and Slander Act notice (s. 5 (1), newspaper or broadcast only) were decided by the same story word lists and move
with them. Before this change a story regex or a kind list decided it in every place below; afterwards the checked AI
reading (readingStated.ts, each Yes kept only when its quote shows it) is the only input, and one owner decides.

Courts: Small Claims (three notice steps) and Civil (one notice step covering all of them); Family has none. Side: the
person bringing the claim (a notice step is never suggested to a person responding).

## Every place

Stored:

- src/lib/case-system/caseFile/readingStated.ts:42 READ_FACTS (the reading's facts; new yes-no facts added here, read by
  the AI through readFactsCatalogue) and record.readStated (the case file's checked reading, written by
  src/lib/case-system/flow/storyStated.ts:330 withStoryStated). Nothing else stores the notice; it is worked out on read.

Worked out (each place that decided a notice, and the count):

1. src/lib/case-system/claim-types/noticeStep.ts:26-71 SNOW_OR_ICE, PUBLIC_SURFACE, TORONTO, POINTS_TO, GOVERNMENT,
   PUBLISHED, suggestedNoticeStep (kind list through renderableProfiles + alsoRelevantTo).
2. src/lib/case-system/claim-types/claimBarringProfiles.ts:40,93,155-162 alsoRelevantTo / existingClaimTypeId kind lists
   that tie the fall kinds to the notice steps (read by 1 and 3).
3. src/lib/case-system/intelligence/groundedCognition.ts:263-281 buildSourcePack: notice material for the AI picked by
   the kind lists (profile.notices of related profiles).
4. src/lib/content-library/nextStepPractical.ts:2633 PUBLIC_WAY, :2640-2699 NOT_A_PLACE / TORONTO_PLACE / OTHER_PLACE /
   placeProse / municipalPlaceOf / torontoInWords, :2700-2823 FALL ... fallOnWay / municipalWayInjury, :2825-2834
   NOTICE_FITS, :2843-2860 LIBEL / noticeFit, :2871 keptForNotices, :2888 noticesNarrowed, :2909 noticeStepTitle, :2916
   alsoFor, :2933 rulesForWords, :2958 isMunicipalNoticeStep, :1520 claimAfterNotice, :3129/:3156/:3187 practicalFor.
5. src/lib/content-library/municipalNoticeFirst.ts:94-145 municipalNoticeFirst (municipalWayInjury + municipalPlaceOf).
6. src/lib/case-system/caseFile/stepDeadlines.ts:41 NoticeWords, :49 stepLimits, :251 caseNoticeWords (the story words
   and home city given to keptForNotices) and every function taking `notices` (:58, :108, :124, :132, :177, :272, :371,
   :377, :410, :419).
7. src/lib/case-system/results/deadlineLines.ts:13-37 DEADLINE_DECISIONS `snowIce` marks, and
   src/lib/case-system/results/scResults.ts:392-397,465 (the 60-day and 10-day lines drawn for every confirmed kind in
   the list, whatever the story says).
8. src/lib/case-system/retrieval/passagesForStory.ts:116-176 wrongForStory / withoutWrongForStory /
   rightMunicipalPassages / fitPassagesToStory (municipalPlaceOf, municipalWayInjury) and their callers
   src/lib/case-system/retrieval/researchStory.ts:275,320,400,
   src/lib/case-system/retrieval/storyRetrieval.ts:252, src/lib/case-system/retrieval/sourcedQuestions.ts:232-253,312,324.
9. src/lib/case-system/caseStep.ts:51-56 noticeStepForCase (suggestedNoticeStep over the saved story).
10. scripts/eval/freeFinishLine.ts:29,60 (the free finish-line scorecard called suggestedNoticeStep over a persona's story;
    its offline cases have no reading, so it suggests no notice step now).

Shown (pages, cards, AI):

- app/builder/page.tsx:2270 (page 2 next-step card's noticeStepId).
- app/cases/[id]/page.tsx:369 (case page card's noticeStepId, through caseStep.ts noticeStepForCase).
- app/builder/_components/StageAnswerPanel.tsx:510,590-602 (card limits, lead, practical), :954-959 cardShowsLead /
  stepTitleFor, :1159-1186 cardLimits, :1785-1789 ifRightDeadline / stepDeadlinesWithLines, :1982, :2475, :2481.
- app/_components/WhatComesNext.tsx:95 (rulesForWords).
- app/_components/NextStepPractical.tsx:161 (practicalFor with the notice step).
- app/cases/_components/casePractical.ts:47,66 and app/cases/[id]/forms/page.tsx:57 (Forms tab).
- app/builder/_components/MunicipalNoticeFirst.tsx:49 and app/_components/IntakeReviewPanel.tsx:498 (the urgent 10-day box).
  app/builder/_components/CivilIntake.tsx:1243 renders it too; CivilIntake.tsx is not rewired (owner's order), so it gets
  no case file and the box shows nothing there.
- Overview, Case file, Timeline, dashboard, upcoming deadlines: through stepDeadlines.ts (app/cases/[id]/case-file/page.tsx:111,117,
  app/cases/[id]/layout.tsx:342, app/cases/_components/CaseFactsPanel.tsx:28, app/dashboard/page.tsx:148,
  app/_components/UpcomingDeadlines.tsx:22, app/_components/IntakeRecovery.tsx:846, app/api/workspace/organisation/route.ts:475).
- Results deadlines block (page 2 / Overview): scResults.ts.
- The AI: readingStated.ts READ_FACTS (the reading prompt), groundedCognition.ts buildSourcePack (the analysis pack, called
  from src/lib/case-system/intelligence/courtSimplifiedBrain.ts:2609), the research passages (8).

Not a notice decision, left as is: nextStepPractical.ts:996 MUNICIPAL_SERVED (how to serve a municipality that is a party,
a service line); src/lib/case-system/stage-map/resolveStage.ts:204 rule 5c (the eval-only stage resolver's prompt; no
production caller: resolveCasePosition is imported by stageAnswerView.ts only for SCOPE_CONFIDENCE_FLOOR); the vehicle
notice (Insurance Act s. 258.3, noticeProfiles.ts), which no story regex decided and which the order does not name.

## Owner

src/lib/content-library/nextStepPractical.ts (the file that already owned noticeFit, keptForNotices and the notice kinds):
noticesOfFacts(facts, where) decides which notices apply from checked yes-no facts only; noticeStepOf(notices, courtPath,
kindId) gives the notice step; municipalPlaceOf(notices) gives Toronto or elsewhere. src/lib/case-system/caseFile/stepDeadlines.ts
(the file that already owned the case's notice input, caseNoticeWords) reads the case file's checked reading for it:
caseNoticesOf(file) and, for a saved case, savedCaseNoticesOf(master, courtPath) over caseFileOfMaster with the saved reading (never the shown file). Every place
above reads these; the regexes and kind lists in 1, 2, 4, 5, 7, 8 are deleted, and no new file holds the decision.

## How searched

- grep of the owning names: `suggestedNoticeStep|CIVIL_NOTICE_STEP|noticeFit|keptForNotices|noticesNarrowed|noticeStepTitle|alsoFor|rulesForWords|isMunicipalNoticeStep|municipalWayInjury|municipalPlaceOf|torontoInWords|municipalNoticeFirst|noticeKindOf|caseNoticeWords|NoticeWords|DEADLINE_DECISIONS|passagesForStory|claimAfterNotice`
  over app/, src/ and scripts/.
- grep of the stage ids `notice-municipality|notice-toronto|notice-snow-ice-private|notice-required-before-suing` and of
  `\.notices\b|alsoRelevantTo|CLAIM_BARRING_PROFILES`.
- grep of the words people see or the story says: `snow|icy|sidewalk|pothole|municipal` (case-insensitive) over app/ and src/
  (55 files), each read; the ones that decide nothing (claim-type wording, prompts of other steps, comments) are not listed.
- npm run docs:system-map (docs/system-map.md): no entry names the notice; the readers were found by the greps above.
