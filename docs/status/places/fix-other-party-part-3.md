# Places list: fix/other-party-part-3 (the other party, part 2: the 65 remaining rows)

Re-applied 8 Dec 2026 on main 0e09a72d: the three own commits of fix/other-party-part-2 (#691, closed: its branch was stacked on
#679's branch, which reached main squashed). Conflicts: docs/VERIFICATION_SUITES.md (regenerated) and
scripts/verification/aiContextCarries.json (the floor set to the measured BUILDER CARRIES, 7 of 9: main's 6 plus the other party
this branch wires into the AI builder). The rest of this list is the branch's own, unchanged.

Round 20, stream a2, 7 Dec 2026. Branch fix/other-party-one-owner, from origin/main b93bed9f. The fact is the OTHER PARTY: who the person's case is with
(name or names, person or company, and the label every screen puts on them). Written from the 4 Dec draft (docs/status/places/fact-other-party.md,
main 919e1286), then re-verified by search on 7 Dec: 94 file:line references checked, 0 files gone, 0 lines past the end of their file (line numbers
may have moved a few lines on main since 4 Dec; each entry was found again by its function name, never by line number alone).

## Site files this branch changes

- app/builder/_flow/CaseTogether.tsx:125 SC page 2's "The other party" line now reads the owner (record, then the slot): it said "Not known yet" when only the slot held a name.
- app/cases/_components/CaseFilePanel.tsx:68 the case page's "What we have so far" line reads the owner.
- app/cases/[id]/case-file/page.tsx:90 the printable case file's other-side line reads the owner (data-fact otherParty added).
- app/builder/_components/IntelligenceOverviewPanel.tsx:166 the case snapshot's "Parties recorded" reads the owner (data-fact otherParty added).
- app/api/workspace/exhibit-book/route.ts:157 the exhibit book cover's other side reads the owner.
- app/_components/IntakeReviewPanel.tsx:342 the review's held "The other party" line reads the owner.
- app/_components/ChangeAnswer.tsx:45 the Change dialog's label is the owner's OTHER_PARTY_LABEL.
- src/lib/case-system/intakeReview.ts:77 the review's label is the owner's OTHER_PARTY_LABEL.
- src/lib/case-system/caseFile/caseFile.ts:1415 otherSideWords deleted (the owner replaces it).
- src/lib/case-system/caseFile/caseFileOfMaster.ts:66 otherPartyOfMaster delegates to the owner.
- src/lib/case-system/drafts/draftFreshness.ts:43 a draft's freshness reads the owner.
- src/lib/case-system/caseFile/factsOfQuestion.ts:213 the person-or-company / "what name appears" question is recognised as asking the other party (dropped where the case holds it).
- src/lib/case-system/caseFile/otherParty.ts:1 NEW, the owner.

## Part 2 (7 Dec 2026): what this branch does

Part 1 is #679 (OWN-WAY 65 of 96, from origin/main b93bed9f). This branch (stacked on #679's branch, merged with origin/main 269b8eeb which holds the AI builder #677) moves the readers below to the owner
src/lib/case-system/caseFile/otherParty.ts otherPartyOf, gives each of the other 31 rows its R6 reason (the table), and fills Form 10A's Defendant boxes from the owner.

## Site files this branch changes

- app/api/generate-form/route.ts:549 the older PDF fill's other party name reads otherPartyOfMaster (and `settled`), no own search when the case says removed.
- app/builder/page.tsx:1048 the saved cases.title reads otherPartyHeldOfMaster; :1617 the responding draft gets otherPartyOf's names.
- app/cases/[id]/drafts/page.tsx:247 the Drafts tab gets otherPartyOf's names for the responding draft.
- src/lib/case-system/caseFile/aiContext/otherParty.ts:1 the AI builder module for the other party: labels only, CARRIES true (aiContextCarries.json 2 to 3).
- src/lib/case-system/caseFile/otherParty.ts:1 the owner gains `list` (the record's parties, for forms) and `settled`.
- src/lib/case-system/caseReview/caseReview.ts:270 the review's other party reads otherPartyOfMaster.
- src/lib/case-system/caseTitle.ts:49 partiesTitle reads otherPartyOf.
- src/lib/case-system/drafts/startingDocumentDraft.ts:81 the starting draft reads otherPartyOf.
- src/lib/case-system/forms/formContext.ts:39 the other side of every form is otherPartyOf(file).list.
- src/lib/case-system/forms/maps/form10A.ts:80 the Defendant boxes read the other party (were blank; found by stream a3), no form wording changed.
- src/lib/case-system/parties/partiesHeld.ts:16 reads otherPartyOf.
- app/_components/HomeLocationGate.tsx:457 R4 fix (reviewer, row 42): on the Small Claims pages the reading's other party is no longer written as an answer without a click.
- src/lib/case-system/caseFile/caseFileOfMaster.ts:70 the owner's older copies include extra.otherPartyName (generate-form's own search is deleted).
- src/lib/case-system/caseFile/factRecord.ts:212 the saved title is written through otherPartyOf.
- src/lib/case-system/claimDraftEngine.ts:167 the Small Claims claim draft reads otherPartyOf.
- src/lib/case-system/drafts/respondingDocumentDraft.ts:76 no fallback to intake.otherParty when names are given.
- src/lib/case-system/drafts/caseDrafts.ts:246 yourStoryDraft deleted (no caller).

## The fact (from the 4 Dec draft)

Who the person's case is with: the other party. Their name or names, whether each is a person or a company, how many
there are, their address and other details, and every word the site uses for them ("The other party", "Other side", "the
defendant", "the respondent", "Your ex", "Your landlord (Peter Jones)"). It includes what forms are filled with, what
titles a case gets, and what is given to the AI. It also covers the privacy rule: names from the story must never reach
OpenAI. The name reader for that is `src/lib/security/requestNames.ts`, with `src/lib/case-system/privacy/nameLabels.ts`
and `privacy/nameFallback.ts`, applied in the one AI client (`openaiClient.ts`).

## Every place

**96 places in all: 22 stored, 35 worked out, 27 shown and 12 given to the AI.** Each entry gives its courts and sides
where they are limited. Where none is given, it applies to all three courts and both sides.

### Stored (22)

1. **The parties record, the one record of every party.** Its shape is at `src/lib/case-system/parties/parties.ts:50`. It is
   saved at `sections.caseFile.parties`. Its one browser writer is `app/_components/caseWrite.ts:99` (`writeParties`), which
   puts it at `:138`. The server checks it at `app/api/cases/facts/route.ts:64` and numbers it at
   `src/lib/case-system/caseFile/serverFacts.ts:75`.
2. **Each party's kind (a person or a company).** It is a field of the record, `parties.ts:38`, set by the Parties step's
   question (`app/_components/PartiesStep.tsx:276`, `setKind`).
3. **The case file's "otherParty" slot.** It is one of the case file's facts (`src/lib/case-system/caseFile/slotFacts.ts:3`)
   and holds one name only. When the parties record names someone, the slot is set to the first named other party
   (`src/lib/case-system/caseFile/caseFile.ts:606-607`). Otherwise it comes from the home page (`:376-377`), from the
   forms' boxes (`:379-406`, through `factsOfQuestion.ts:55`) or from a chat answer (`factsOfQuestion.ts:151`).
4. **The fact record's otherParty entry** (`sections.caseFile.facts` / `changes`). It is written by `writeChange`
   (`caseWrite.ts:66`) and on the server by `applyFactWrites` (`src/lib/case-system/caseFile/factRecord.ts:175`), and read
   back at `caseWrite.ts:127`.
5. **`home.otherParty`: the name from the story reading the person accepted on the home page.** It is written at
   `app/_components/HomeLocationGate.tsx:321`, and at `:336` when the court changes. Its row is
   `src/lib/case-system/caseFile/fieldFacts.ts:57`. CV and FA (SC's two pages do not use the reading card).
6. **`civil.input.otherParty`: the Civil whole form's box.** It is filled at `app/builder/_components/CivilIntake.tsx:524`,
   typed at `:1073` and set from the Civil chat at `:921`. CV.
7. **`family.otherParty`: the Family whole form's box.** It is at `app/builder/_components/FamilyIntake.tsx:325` and set
   from the Family chat at `:885`. FA.
8. **The old Small Claims form's boxes**: `otherParty`, `defendantName`, `defendantAddress`, `otherPartyPhone`,
   `otherPartyEmail`. They are read only for an older case, by `src/lib/case-system/caseFile/oldParties.ts:47-48` and
   `:73`. The box itself was removed on 23 Nov (`serverFacts.ts:65`). SC.
9. **Where the other person lives, from the Family status questions** (`otherPartyMunicipality`). It is stored at
   `src/lib/case-system/family/statusTriage.ts:93`, answered at `app/builder/_components/FamilyStatusTriage.tsx:380`, and
   held as `file.otherPartyCity` at `caseFile.ts:471`. FA.
10. **`home.understood`: the AI's reading of the story.** Its label lines include who the other party is, in the AI's own
    words. Its row is `fieldFacts.ts:65` ("AI copy").
11. **The checked reading's `stated.otherParty`.** The model names the other side by a label, and the name is put back
    only when the story writes it (`src/lib/case-system/caseFile/readingStated.ts:53`, kept at `:158`). It is stored in the
    reading's section and read by `src/lib/case-system/flow/storyStated.ts:186`. Signed in only.
12. **The analysis copies**: `master_result.intakeData.otherParty`, `intakeData.extra.otherParty` and
    `extra.civilInput.otherParty`. The builder writes them at `app/builder/page.tsx:1208`, Civil at `CivilIntake.tsx:814`
    and Family at `FamilyIntake.tsx:781`. Through the owner, they are read only as a last fallback, at
    `src/lib/case-system/caseFile/caseFileOfMaster.ts:61`.
13. **Civil's saved "story", which carries the line "Other party: <name>".** It is built at `CivilIntake.tsx:247` and saved
    as `facts` at `:815`. `src/lib/case-system/userStory.ts:31` strips that labelled line when the story is read. CV.
14. **The old address, phone and email copies**: `intakeData.extra.defendantAddress`, `otherPartyAddress`,
    `otherPartyPhone` and `otherPartyEmail`. They are read by `app/api/generate-form/route.ts:704-722` and
    `src/lib/case-system/caseReview/caseReview.ts:270`.
15. **`master_result.caseTitle`: the saved title "Your case with <name>".** It is written at `factRecord.ts:211-212` (when an
    otherParty fact is saved), at `src/lib/case-system/caseFile/factSave.ts:63-64` and at
    `src/lib/case-system/intakeCheckpoint.ts:183-184` (both from the parties record, through `partiesTitle`).
16. **The `cases.title` column.** It is written at `app/builder/page.tsx:1047`, from the slot or else the builder's copy.
17. **`master_result.casePicture.otherParty`: the AI case reader's own reading.** It is kept at
    `src/lib/case-system/intake/caseReader.ts:174-176` and read back at `:334`. Nothing shows it (searched: no reader of
    `picture.otherParty`).
18. **The `workspace_communications.other_party` database column**
    (`supabase/migrations/20260927090000_case_workspace_documents.sql:324`). It is read at
    `app/api/workspace/organisation/route.ts:463,479`. No code writes it (searched the app, src and migrations).
19. **The browser copy.** The whole checkpoint, including the parties record and every copy above, is kept in sessionStorage
    (`src/lib/case-system/intakeCheckpoint.ts:133` `writeIntakeSession`). It is written by
    `app/_components/IntakeRecovery.tsx:347` and `HomeLocationGate.tsx:337`.
20. **`builderDraftStorage.ts`'s `otherParty` field** (`src/lib/case-system/builderDraftStorage.ts:10,54`). It is dead code:
    nothing calls its save or load (searched).
21. **Saved drafts** (`master_result.drafts`). Each holds the names as text from when it was made.
    `src/lib/case-system/drafts/draftFreshness.ts:37,43` fingerprints the other party, so a draft says it is out of date
    when the name changes.
22. **The child support builder's own copy of the respondent's name and address.** It is page state only, filled once
    and never written back (`app/builder/_components/ChildSupportIntake.tsx:169,171`). FA.

### Worked out (35)

23. `parties.ts:69` `readParties`: checks the saved record (nothing half-read).
24. `parties.ts:101` `partyName`: one party's name. A company's name, unless the party is marked a person.
25. **`parties.ts:575` `partyNames`: the person's name and each other party's own name.** This is the owner of "the
    names". When the record names no one, it falls back to the slot's words.
26. `parties.ts:562` `partiesByRole`: the plaintiffs and defendants (or applicants and respondents), by the person's side.
27. `parties.ts:587` `sideWordsOf`, `:592` `partySideWord`: each court's words for the sides (Applicant/Respondent;
    Plaintiff/Defendant).
28. `parties.ts:96-98` `isCompanyName`: "a company" when the name ends in Ltd, Inc, Corp, Co, Company or LLP (rule 1 of
    four for person or company: see disagreement 4).
29. `parties.ts:120-127` `detailsToAsk`, `kindToAsk`: what the Parties step still asks (the kind, the name, the address).
30. `parties.ts:530` `storyPartyOffers` (with `allStoryOffers`, `:235-290`): the parties' details the story gives, each
    offered once, each marked person or company by `isCompanyName`.
31. `parties.ts:413` `withHeldOtherName` and `caseFile.ts:1239` `heldOtherName`: a name given in the chat, the review or
    the home page, shown in the record as held, never saved there. Only when there is exactly one other party.
32. `parties.ts:449` `withNameParts`: splits a whole name into first and last name at the last space. A company (by kind
    or by `isCompanyName`) is not split.
33. `parties.ts:473` `withoutHeldElsewhere`, and the name rules in `caseWrite.ts:105-150`: what the one writer saves. This
    includes recording the removal of a name held elsewhere (`:150`).
34. `oldParties.ts:47-48` `partiesFromOldShapes`: an older case's parties, read from the slot and the old form's boxes.
35. `src/lib/case-system/parties/partiesHeld.ts:16-25` `partiesHeldOfMaster`: yes or no only (is a name or an address
    held), for the case review that sits beside a model call.
36. `caseFile.ts:1415` `otherSideWords`: every other party's name joined with "; ", or nothing.
37. `caseFileOfMaster.ts:56` `otherPartyOfMaster`: the slot's words, else the analysis copies (entry 12).
38. `caseFileOfMaster.ts:43` `heldWordsOf`; `caseFile.ts:878` `recordWords`; `caseFile.ts:865` `changedWords`: the slot's
    words in three slightly different ways (any answer; confirmed or changed; changed with "Change" only).
39. `src/lib/case-system/caseTitle.ts:37` `caseTitleFromIntake`, `:50` `partiesTitle` and `:19` `isGeneratedTitle`, with
    `app/cases/_components/CaseHomeContext.tsx:67-88` `caseTitle`: the case's title.
40. `caseFile.ts:1276-1286` `childSupportStartFrom` (with `:1261` `heldOtherPartyCity`) and
    `app/builder/_components/childSupportPrefill.ts:106-127`: the respondent's name and residence for child support. FA.
41. `src/lib/case-system/forms/formContext.ts:39-41` `formContextOfFile` and `:16` `addressLine`: the parties each form
    is filled from.
42. `src/lib/case-system/caseFile/storyOffers.ts:128` `offeredOtherParty` (with `:119` `smallClaimsOtherSideIn`): "the one
    offer of the other side". It takes the checked reading first, then the accepted reading, then (SC only) a business
    or the one person the story names.
43. `src/lib/case-system/caseFile/understoodOtherParty.ts:36` `otherPartyFromUnderstanding`: a name from the reading's
    lines, never a witness.
44. `src/lib/case-system/caseFile/storyFacts.ts:60` `otherSideIn`, `:71` `businessOtherSideIn`, `:88` `roleOtherSideIn`:
    a business, or a relation word ("Your ex-husband (John Smith)", "Your landlord"). It has its own company words
    (`:28` `ORG_SUFFIX`).
45. `app/builder/_components/storyAnswers.ts:463` `otherPartyFromStory`, `:598` `otherPartyNameFromStory` and `:581`
    `namesInStory` (`STORY_NAME_PATTERNS`): the story's name patterns.
46. `src/lib/case-system/caseFile/storyReader.ts:207-208`: the story reader's other party (FA: the name pattern; CV:
    `otherPartyFromStory` or else a business), behind `intakeReview.ts:882` `statedInStory`.
47. `src/lib/case-system/caseFile/storyLines.ts:56-60`: the "What we have so far" story line "The other party: …" (uses
    `otherSideIn` first, so a relation word wins). CV and FA.
48. `src/lib/case-system/intelligence/narrativePrefill.ts:65-66` (the name after "against", "from" or "by") and
    `:135-136` (plaintiffName, defendantName). Worked out and then dropped for the other party
    (`src/lib/case-system/caseFile/missingFacts.ts:82`).
49. `readingStated.ts:158`: keeps the reading's other party only when it is a name the story writes (no brackets, no
    "my", "the").
50. `src/lib/case-system/intakeReview.ts:223-228` `withHeldOtherParty`: the review's "The other party" line from the
    slot. It applies only on the old SC guided step, which may no longer be reached (see "Not checked").
51. `src/lib/case-system/caseFile/factsOfQuestion.ts:210,261`: which AI-written question asks for the other party ("who
    is the other side…"), never one about the person's own side.
52. `src/lib/case-system/caseFile/factTypes.ts:57` (`otherParty: "name"`) and `:237-242` `partyDetailFits`: a place or a
    description is never a name.
53. `src/lib/case-system/caseFile/factPlaces.ts:113-115, 162, 175, 225, 244, 258, 273-274, 321, 336, 349-350`: the
    when-and-where table's rows for the other party and the other person's municipality.
54. `caseReview.ts:256, 267-270` `caseFileFromMasterResult`, and the checks at `:129-145`: whether the review says the
    other party's name or address is missing.
55. `app/api/generate-form/route.ts:563-725` `getCaseValues`: defendantName (`:604-611`), respondentName (`:619-625`), and
    the address, phone and email (`:704-722`) for the older form fill.
56. `src/lib/case-system/caseFile/chatTurnFacts.ts:91` `formAnalysisInput`: the analysis is given the slot's value.
57. The drafts' party lines: `src/lib/case-system/drafts/respondingDocumentDraft.ts:76`,
    `drafts/startingDocumentDraft.ts:81`, `src/lib/case-system/claimDraftEngine.ts:167-175`,
    `src/lib/case-system/drafts/recordDrafts.ts:39-60, 99-100`.

### Shown (27)

58. **The Parties step**: held names with Change, the story's offers (`PartiesStep.tsx:157-166`), "A person or a
    company?" (`:276`, never asked in Family: `:118-119`) and side words. It is shown on SC page 1 at
    `app/builder/_flow/CaseQuestions.tsx:205`, and in the review for every court at
    `app/_components/IntakeReviewPanel.tsx:605`.
59. **The review's "The other party" line**: `IntakeReviewPanel.tsx:269` (with `withHeldOtherParty`), `:344` (all names,
    `otherSideWords`) and `:382` (Change goes to the Parties step).
60. **The Civil whole form's "Other party" box**: `CivilIntake.tsx:1068-1073`. CV.
61. **The Family whole form's "Other party" box** ("Other party's full legal name"): `FamilyIntake.tsx:1075-1082`. FA.
62. **The Civil chat**: "Who is the other side (a person or a business)?", with the story's offer
    (`app/builder/_components/guidedFields.ts:293-298`). CV.
63. **The Family chat**: "What is the other person's name?", with the story's offer (`guidedFields.ts:186-191`). FA.
64. **The home page's story card**: the AI's own lines, including "who the other party is, by role"
    (`app/_components/CaseUnderstandingCard.tsx:126-128`, shown at `HomeLocationGate.tsx:619`). CV and FA.
65. **SC page 2, "What we have"**: the other party from the parties record only (`app/builder/_flow/CaseTogether.tsx:125-130`). SC.
66. **SC page 2's forms 7A, 9A and 10A** (`CaseTogether.tsx:166-175`). They are filled from `forms/maps/form7A.ts:70-76`,
    `form9A.ts:104-118`, `form1A.ts:15-18` (every party after the first) and `forms/partyBoxes.ts:27-33` (the name box by
    kind). SC.
67. **The Forms tab's filled forms** (`app/forms/FormsWorkspace.tsx:1426-1427`). Family's are `forms/maps/familyForm8.ts:43,
    80`, `familyForm10.ts:37`, `familyForm13.ts:389`, `familyForm13_1.ts:378` and `forms/familyPartyBoxes.ts:43-47`. SC's
    Affidavit of Service is `form8A.ts:47-48`.
68. **The Forms tab's older PDF fill** (`FormsWorkspace.tsx:824` calls `/api/generate-form`). It fills the defendant's or
    respondent's name and address from entry 55.
69. **The case page's "What we have so far"**: the label `app/cases/_components/CaseFilePanel.tsx:38`, the names
    `:67-69`, and story lines for CV and FA `:96`. It is shown at `app/cases/[id]/page.tsx:213`, and on the gate screen
    at `app/cases/[id]/layout.tsx:265`.
70. **The case page's header title** ("Your case with …"): `layout.tsx:298`, through `CaseHomeContext.tsx:67-88`.
71. **The printable case file**: title `app/cases/[id]/case-file/page.tsx:180`, names `:90`, and the line "You: … · Other
    side: …" at `:226`.
72. **The dashboard's title for each case**: `app/dashboard/page.tsx:116`, reading the saved title (`:173`, `:190`).
73. **The overview's "Parties recorded"**: `app/builder/_components/IntelligenceOverviewPanel.tsx:163, 383`. It is shown
    in the builder (`app/builder/page.tsx:2321`) and on the case page (`app/cases/[id]/page.tsx:409`).
74. **The child support builder's "Respondent" name and address**: `ChildSupportIntake.tsx:169, 171, 288, 314`, given by
    `app/builder/page.tsx:2103-2107`, printed by `src/lib/case-system/family/childSupportDraftEngine.ts:311-312`. FA.
75. **The Family status question "Which municipality does the other person live in, if you know?"**:
    `statusTriage.ts:201`, with its summary line at `:647`. FA.
76. **The Drafts tab and the builder's draft buttons**:
    - the responding draft: `respondingDocumentDraft.ts:76`, from `app/cases/[id]/drafts/page.tsx:247,378` and
      `app/builder/page.tsx:1616`;
    - the Civil and Family starting draft: `startingDocumentDraft.ts:81`, from `drafts/page.tsx:246,367` and
      `builder/page.tsx:1605`;
    - the SC claim draft: `recordDrafts.ts:57-60, 99-100`.
77. **The exhibit book's cover**: `app/api/workspace/exhibit-book/route.ts:157-158`.
78. **The communications log ("Sent to / Received from", and its list of parties)**: `organisation/route.ts:479`, then
    `src/lib/case-workspace/communicationLog.ts:98, 157`.
79. **The case review's findings** ("The other party's full name isn't in your case file yet", "There's no address for
    the other party yet"): `caseReview.ts:129-145`.
80. **The workspace export**: a download of every row the person owns, including every copy above
    (`app/api/workspace/export/route.ts:122-123`).
81. **The depth questions' "{defendantLabel}"**: always filled as "the other party" (`src/lib/case-system/intake/depth/slots.ts:51`,
    used at `elementQuestionRegistry.ts:731, 972, 1079`, filled with nothing at `courtSimplifiedBrain.ts:2297`).
82. **The Change dialog's label "The other party"**: `app/_components/ChangeAnswer.tsx:45` (also used as page 2's label,
    `CaseTogether.tsx:128`).
83. **The whole form refilled on "Update your story"**: `src/lib/case-system/caseRecord.ts:219` `storedIntakeValues`,
    given by `app/builder/page.tsx:2041` to `CivilIntake.tsx:524` (and to Family). CV and FA.
84. **The review's one label list**: "The other party" and "Other party address for service" (`intakeReview.ts:76, 78`).

### Given to the AI (12)

85. **The one AI client replaces every known name with a label before sending, and puts the names back in the reply**:
    `src/lib/case-system/openaiClient.ts:209-217` (`labelled`, `namesBack`, `forceNoStore`).
86. **The names for one request**: `src/lib/case-system/privacy/modelNameContext.ts:18-24`.
87. **`nameLabels.ts:63-77` `knownNameLabels`**: the person as "[you]". The other party's analysis copies and the
    story's names become "[the other party]", "[other party 2]", and so on.
88. **The name reader, `requestNames.ts`**:
    - `:25-29` `storyNames`: the other side, by the story patterns;
    - `:76-80` `bodyNameLabels`: the request's own names;
    - `:98-103` `savedCaseNameLabels`: the saved case's names;
    - `:106-118` `withRequestNames`;
    - `:123-145` `partyNameLabels`: every name, street, postal code, phone and email in the parties record;
    - `:90-94` `mergeNameLabels`.
89. **The fallback**: `src/lib/case-system/privacy/nameFallback.ts:92` `fallbackNames`. Any run of capitalised words not on
    the allowlist becomes "[name N]".
90. **Which routes get the names.**
    - `src/lib/security/intakeGuidanceGate.ts:55` (`withConfirmedGuidance`) covers 21 routes: assistant/law, case/read,
      case/resolve-stage, case/review, case/stage-answer, case/strategy, cases/chat, cases/events,
      cases/form-applicability, civil/analyze, family/analyze, generate-form, guided-assistant, intake/sourced-questions,
      rules/procedures, small-claims/analyze, workspace/documents/analyse, decision-help, exhibit-book, export and
      organisation.
    - `withRequestNames` covers 6 routes: case/understand `:73`, classify-court-path `:98`, intake/guided-turn `:401`,
      intake/safety-check `:107`, intake/tidy-wording `:94` and decision-help `:137`.
91. **The facts text tells the AI only "recorded (not shared with AI)"**
    (`src/lib/case-system/privacy/modelPayloadNames.ts:24` `nameRecorded`). It is used at:
    - `caseRecord.ts:265` (the chat's law answer, `app/api/assistant/law/route.ts:126`, and strategy,
      `app/api/case/strategy/route.ts:81`);
    - `src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts:336`;
    - `src/lib/case-system/orchestration/civilIntakeCanonicalAdapter.ts:184, 192`;
    - `src/lib/case-system/orchestration/familyIntakeCanonicalAdapter.ts:71`.
92. **The analysis routes accept the raw name and the details as input fields.** They are labelled by entry 88:
    `app/api/civil/analyze/route.ts:34`, `app/api/family/analyze/route.ts:56` and `app/api/small-claims/analyze/route.ts:114-121`.
    No screen calls the SC route now (searched for "small-claims/analyze").
93. **The story reading asks the model "who the other party is, by role"**:
    `src/lib/case-system/understanding/understandCase.ts:199` (route case/understand).
94. **The checked reading asks the model for the other party as a label ("[name 1]")**: `readingStated.ts:53`.
95. **The case reader asks the model for the other party "in their words"**:
    `src/lib/case-system/intake/caseReaderModel.ts:23` (route case/read). The answer is stored in entry 17.
96. **The AI-written questions about the other side** (the Civil and Family chat, the court chat) are recognised by
    `factsOfQuestion.ts:210` and dropped when the case file holds the fact.

## Disagreements found

Each is found by reading the code. None is proven by a run yet (NOT PROVEN).

1. **One name or all of them (how many).** The slot holds the first named other party only (`caseFile.ts:606-607`).
   `partyNames` (`parties.ts:575`) holds them all.
   - **Readers of the slot, which show one name:**
     - the title on the case page, the printable file and the dashboard (`CaseHomeContext.tsx:79-80`, `caseTitle.ts:50-52`,
       `factRecord.ts:211-212`);
     - the older PDF fill's defendant (`generate-form/route.ts:604-611`);
     - child support's Respondent (`caseFile.ts:1281`, then `childSupportPrefill.ts:117`);
     - the Civil and Family form boxes (`CivilIntake.tsx:1072`, `FamilyIntake.tsx:1079`, through `boxFollow`);
     - the analysis input (`chatTurnFacts.ts:91`);
     - `caseRecord.ts:175, 219` (the form refill, and the exhibit book's fallback).
   - **Readers of the record, which show every name:** `CaseFilePanel.tsx:68`, `case-file/page.tsx:90`,
     `CaseTogether.tsx:125`, `IntelligenceOverviewPanel.tsx:163`, `exhibit-book/route.ts:157`,
     `IntakeReviewPanel.tsx:344` and the forms.
   - **When:** any case with two other parties. The header says "Your case with Circle K" while "What we have so far"
     says "Circle K; Test Manager". The older PDF names only Circle K.
2. **Relation words and story scraps, still in Civil and Family.** When the slot is not answered, `storyLines.ts:59-60`
   reads `otherSideIn` first, which gives "Your ex-husband (John Smith)" or "Your landlord". This is shown:
   - on the case page (`CaseFilePanel.tsx:96`, for every court but SC);
   - as the case title (`CaseHomeContext.tsx:86-87`, "Your case with your ex").

   At the same time:
   - the Family Parties step offers nothing, or a different name (`PartiesStep.tsx:163`: `offeredOtherParty` has no
     story fallback for CV or FA);
   - the dashboard says "Civil case" or "Family case" (`CaseHomeContext.tsx:76`: no saved title, no case file loaded);
   - the home card shows the AI's own wording (`CaseUnderstandingCard.tsx:126`, from `understandCase.ts:199`).

   SC stopped this on 3 Dec (`CaseFilePanel.tsx:92-96`, `CaseHomeContext.tsx:84`). CV and FA still have it. This is the
   3 Dec "Your ex" fault, left in two courts.
3. **Six story readers, each able to name a different person for the same story:**
   - `storyLines.ts:59`: a relation word first;
   - `storyReader.ts:207`: CV takes the name pattern, then a business; FA takes the name pattern only. The Civil and
     Family chat offers read this (`guidedFields.ts:189, 296`);
   - `storyOffers.ts:128`: the checked reading, then the accepted reading, then (SC) a business or the one person. The
     Parties step and the home page read this;
   - `requestNames.ts:27`: the name pattern, then the Civil pattern, then a business (privacy only);
   - `narrativePrefill.ts:65-66`: the name after "against", "from" or "by" (worked out, then dropped);
   - the AI case reader, `caseReader.ts:174` (stored, never shown).

   The home page calls `offeredOtherParty` without the court and the checked reading (`HomeLocationGate.tsx:310`). The
   Parties step calls it with both (`PartiesStep.tsx:163`). So the two can differ for the same story.
4. **A person or a company, decided by four different rules:**
   - the record's kind (the question at `PartiesStep.tsx:276`; Family is always a person, `:118-119`);
   - `isCompanyName`: Ltd, Inc, Corp, Co, Company, LLP (`parties.ts:96-98`);
   - `ORG_SUFFIX`: adds Group, Services, Police, Bank, Insurance, Properties, Contracting, Construction and more
     (`storyFacts.ts:28`);
   - the reading's `COMPANY_SUFFIX` (`understoodOtherParty.ts:26`).

   The forms read the kind only (`partyBoxes.ts:28-33`). Two results follow:
   - **A business called "Brightline Property Services" is offered as a person.** `businessOtherSideIn` finds it. Then
     `storyPartyOffers` (`parties.ts:540-543`) marks it a person, because `isCompanyName` says no. After Yes,
     `withNameParts` (`parties.ts:449-468`) splits it into first name "Brightline Property" and last name "Services". Form
     7A's last-name box then reads "Services".
   - **A held "Acme Ltd." with no kind chosen yet.** It is stored as a company name (`parties.ts:420`), and the case page
     shows "Acme Ltd.". But Form 7A's box reads the last name, which is empty (`partyBoxes.ts:33`).

   Related: `businessOtherSideIn` can add the person behind the business, "Testgoods Ltd. (Wei Chen)"
   (`storyFacts.ts:81-82`). `isCompanyName` accepts it, so two parties can become one company name.
5. **Old analysis copies can show an old or removed name, or say a name is missing when it is held.**
   - **The case review** (`caseReview.ts:256, 269`) counts only a "Change" answer, otherwise `intakeData.otherParty`. It
     can say "The other party's full name isn't in your case file yet" (`:129-133`) when the name was given on the home
     page or in a form after the last analysis, unless the parties record names someone. The address comes only from
     `extra.defendantAddress` (`:270`).
   - **The Civil and Family starting draft** reads `intakeData.otherParty` or the builder's copy, never the record
     (`startingDocumentDraft.ts:81`). It labels the person "Applicant/Plaintiff" instead of using the court's side words
     (`parties.ts:587`).
   - **The responding draft** falls back to `intakeData.otherParty` when the record names no other party
     (`respondingDocumentDraft.ts:76`), so a name removed on the Parties step can come back.
   - **The overview** falls back to `intake.otherParty` when the slot is not confirmed (`IntelligenceOverviewPanel.tsx:163`).
   - **The older PDF** (`generate-form/route.ts:704-722`) takes the address, phone and email from a search of the whole
     saved row, never the parties record. The filled form (`FilledForm`, `formContext.ts:40`) takes them from the record.
     Both are offered on the Forms tab (`FormsWorkspace.tsx:824` and `:1426`).
6. **Two places for where the other person lives (FA).**
   - The status question (`statusTriage.ts:201`, then `caseFile.ts:471` `otherPartyCity`) fills child support's
     "Respondent's address" (`childSupportPrefill.ts:126`).
   - The parties record's city (the Parties step) fills Form 8's "Municipality & province - respondent"
     (`familyForm8.ts:80`).

   Both are asked (`factPlaces.ts:244` and `:350`), and they can differ.
7. **The dashboard's title is not the case page's title.**
   - The dashboard reads the saved `master_result.caseTitle` (`dashboard/page.tsx:173`, `CaseHomeContext.tsx:76`). It is
     saved only by an otherParty fact write (`factRecord.ts:211`) or a parties save (`factSave.ts:63`,
     `intakeCheckpoint.ts:183`).
   - The case page works it out again from the case file each time, and for CV and FA from the story too
     (`CaseHomeContext.tsx:79-87`).
   - `cases.title`, written at `builder/page.tsx:1047`, is ignored whenever it reads "Your case with …"
     (`caseTitle.ts:19-36`).
   - **When:** a CV or FA story that names the other side, with no answer given. The case page says "Your case with your
     landlord (Peter Jones)" and the dashboard says "Civil case".
8. **The same fact under eight different labels:**
   - "The other party": `ChangeAnswer.tsx:45`, `CaseFilePanel.tsx:38`, `intakeReview.ts:76`, `storyLines.ts:60`;
   - "Other party": `CivilIntake.tsx:1068`, `FamilyIntake.tsx:1075`;
   - "The other side": `guidedFields.ts:294`;
   - "The other person": `guidedFields.ts:187`;
   - "Other side:": `case-file/page.tsx:226`;
   - "Parties recorded": `IntelligenceOverviewPanel.tsx:383`;
   - "Applicant/Plaintiff … Other party": `startingDocumentDraft.ts:81`;
   - "the other party" in the depth questions: `slots.ts:51`.

   The court's own words come from one function (`parties.ts:587`), which only the Parties step, the record drafts, the
   responding draft and the exhibit book read.
9. **Two different names can get the same AI label.** `partyNameLabels` (`requestNames.ts:131-135`) and
   `knownNameLabels` (`nameLabels.ts:72-74`) each count "[the other party]", "[other party 2]" from their own list.
   `mergeNameLabels` (`requestNames.ts:90-94`) removes repeats by name, not by label. So, for example, the record's
   "Robert Smith" and an old copy's "Bob" can both be "[the other party]". When the reply comes back
   (`nameLabels.ts:94-98`), the label is turned into the first name in the list, so a reply could name the wrong person.
10. **SC page 2 and the case page can disagree.** Page 2's "What we have" reads the record's list only
    (`CaseTogether.tsx:125-129`). The case page (`CaseFilePanel.tsx:67-69`) falls back to the slot. If the record has no
    other party entry while the slot holds a name (from the home page, the chat or the review), page 2 says "Not known
    yet" and the case page names them. This is an edge case.

**10 disagreements.**

## Copies (not reading the one owner)

The owner today is the parties record, read through `caseFileOf` (`file.parties`) and named by `partyNames` (with
`partiesByRole` for sides). The slot `file.otherParty` is half-derived from it: the first name only, or the name from
another place. These keep or read their own copy:

1. **The slot itself, as one name.** It is read directly for titles, child support, the older PDF fill, the form boxes,
   the analysis input and `caseRecord` (disagreement 1).
2. **The analysis copies `intakeData.otherParty` / `extra.otherParty` / `civilInput.otherParty`, read directly** (not
   through `otherPartyOfMaster`):
   - `caseReview.ts:269`
   - `IntelligenceOverviewPanel.tsx:163`
   - `startingDocumentDraft.ts:81`
   - `respondingDocumentDraft.ts:76`
   - `builder/page.tsx:1047, 2107`
   - `nameLabels.ts:72` (privacy: this one is fine)
   - `generate-form/route.ts:610, 623`
3. **The old address, phone and email copies**: `generate-form/route.ts:704-722` (a `deepPick` search) and
   `caseReview.ts:270`.
4. **The form boxes `civil.input.otherParty` and `family.otherParty`.** They follow the slot (`boxFollow`) but are stores
   of their own.
5. **The titles**: `master_result.caseTitle` and `cases.title`.
6. **The AI's copies**: `home.understood` (shown on the home card), `casePicture.otherParty` (never shown) and the
   checked reading's `stated`.
7. **Civil's saved story** with its "Other party: X" line (`CivilIntake.tsx:247`).
8. **`file.otherPartyCity`**, a second home for the other person's city besides the party's own city.
9. **The child support page state** (`ChildSupportIntake.tsx:169, 171`).
10. **`workspace_communications.other_party`**: a separate column, which nothing writes.
11. **`builderDraftStorage.ts`**: dead code.
12. **Six story readers** (disagreement 3) and **four company tests** (disagreement 4).

## How searched

- **Function names**, in `app/` and `src/` (`.ts` and `.tsx`): `otherParty`, `partyNames`, `partyName`, `parties`,
  `readParties`, `writeParties`, `partiesByRole`, `storyPartyOffers`, `withHeldOtherName`, `heldOtherName`,
  `otherSideWords`, `otherSideIn`, `businessOtherSideIn`, `otherPartyOfMaster`, `otherPartyFromUnderstanding`,
  `offeredOtherParty`, `otherPartyFromStory`, `otherPartyNameFromStory`, `namesInStory`, `isCompanyName`, `kind`,
  `withNameParts`, `partiesHeld`, `caseTitleFromIntake`, `partiesTitle`, `caseTitle`, `heldWordsOf`, `storyLines(`,
  `nameRecorded`, `knownNameLabels`, `partyNameLabels`, `savedCaseNameLabels`, `bodyNameLabels`, `withRequestNames`,
  `withConfirmedGuidance`, `fallbackNames`. Each one's callers were followed.
- **Storage keys**: `defendantName`, `respondentName`, `plaintiffName`, `applicantName`, `otherPartyName`,
  `defendantAddress`, `respondentAddress`, `otherPartyAddress`, `otherPartyPhone`, `otherPartyEmail`, `other_party`,
  `otherPartyMunicipality`, `caseTitle`, `title:`, and `supabase/migrations` for columns.
- **Words on screen**: "The other party", "Other party", "Other side", "The other side", "The other person", "Parties
  recorded", "the person who sued", "who sued you", "your ex", "a person or a company", "a person or a business", "Who
  your own claim is against", "who is suing", "Defendant", "Respondent", "Applicant/Plaintiff".
- **Indexes read**: `SITE_MAP.md` (parties, story readers, names never sent), `factPlaces.ts`, `fieldFacts.ts`, and the
  29 Oct inventory's other-party rows in `scripts/verification/caseFileGuardPatterns.ts`:
  - `op.otherParty` (rows 102, 103, 106);
  - `op.caseTitleFromIntake` (row 104);
  - `op.otherSideIn` (row 105);
  - `op.otherPartyAddress` (row 106);
  - row 107: the number of defendants is kept nowhere. This is now partly answered by the parties record, but the slot
    still holds one name.

  Their 12 allowed files in `caseFileGuardAllowed.json` are all in the list above.
- **Callers of the screens**: `<PartiesStep`, `<CaseFilePanel`, `<FilledForm`, `<IntelligenceOverviewPanel`,
  `<ChildSupportIntake`, `<CaseUnderstandingCard`, and every `fetch` of `/api/generate-form`, `/api/*/analyze` and
  `/api/cases/forms/filled`.
- **Generic law wording left out on purpose**: the catalogue and stage map use "the other party", "the other side" and
  "the defendant" as role words in hundreds of legal sentences (`intake/moreClaimTypes/*`, `stage-map/*`,
  `motionToChange.ts`). They state the law about any other party, never this case's party, so they are not copies of the
  fact.


### Searches made on 7 Dec 2026 (after the draft), on origin/main b93bed9f

- grep for `partyNames(`, `partiesByRole(`, `side === "other"` in app/ and src/: 14 files (the guard's declared list and the owner), every one read.
- grep for `otherSideWords` in app/, src/, scripts/: it had 4 callers (the review's held line, draftFreshness, and two suites); all moved to otherPartyOf; the search is now empty (the guard asserts it).
- grep for `otherPartyOfMaster`, `heldWordsOf(.*otherParty`: generate-form, CaseHomeContext, caseRecord read the saved-case reader, which now answers from the owner.
- On screen, the words "The other party", "Other side", "Parties recorded", "Not known yet", "individual contractor or a company", "what name appears".
- Live: stories 1, 5, 14, 17, 24 and 26 on main's preview (b96a4fcf): the existing rule (y) "other party named" passes on every row; the owner's page-2 symptom does not reproduce on main.

## Owner

ONE function: src/lib/case-system/caseFile/otherParty.ts otherPartyOf(file, olderCopy). It returns the names (each other party its own name), each with its
kind when the person said, the one label (OTHER_PARTY_LABEL, "The other party"), whether the case holds a name, where it came from (record, slot,
older copy) and the AI label ("[the other party]", never the name). Order: the parties record, then the case file's otherParty slot (a name given
on the home page, in the chat or in the review), then the older analysis copy only when the case holds nothing and nothing was removed. A removal wins.
A name the AI read from the story is a suggestion with its source (story/storyOffers.ts offers it once); once the person confirms it, the record holds
it and it is never asked again (factsOfQuestion.ts drops an AI-written question for it).

The builder module aiContext/otherParty.ts (CARRIES true) reads otherPartyOf().aiLabel. NOT DONE IN THIS PR: it needs PR #677 (aiContext/) merged first.

## Own-way places (the guard counts this table)

Every one of the 96 places of the draft, with its state after this PR. OWN-WAY means the place still reads, works out or keeps the other party its own
way (declared, shrink-only, a later job). The guard (npm run test:other-party-one-owner) prints OWN-WAY PLACES: N of M from this table and fails if N rises
above the number in the table's own history line below.

History of the count: 96 of 96 before any fix; 65 after part 1 (#679); 19 after part 2 (this table). The reviewer's count of #691 was 24: the 19, plus rows 55, 57 and 15 still working out the name their own way, plus 2 places the table missed. A second reviewer's recount (head 1f34e25a: 20 of 99) added 3 missed rows (97 to 99) and kept row 5 rejected until the R4 fix below. This update moves 55, 57 and 15 fully to the owner, deletes the missed dead function yourStoryDraft (empty search), and lists the other missed place (FamilyIntake buildNarrative) under row 13 as Job 6. Row 42's R4 breach is fixed.

| Row | State | Detail |
|---|---|---|
| 1 | through the owner | the parties record: the owner's store |
| 2 | through the owner | the kind is a field of the record the owner reads |
| 3 | through the owner | the slot: the owner's second source |
| 4 | through the owner | the fact record reaches the slot through caseFileOf |
| 5 | R6 store | home.otherParty is written ONLY when the person clicked the reading's own button on a court where the card shows the name (Civil, Family); on Small Claims nothing writes it (HomeLocationGate.tsx openIntake: chosenPath !== small-claims; goToIntake(.., false) on the two Small Claims pages); caseFile.ts:416 turns it into the slot the owner reads |
| 6 | R6 Civil (Job 6) | the Civil whole form's box |
| 7 | R6 Family (Job 6) | the Family whole form's box |
| 8 | R6 store | the old Small Claims boxes are read only by oldParties into the parties record the owner reads |
| 9 | R6 Family (Job 6) | the other person's municipality |
| 10 | R6 store | the AI's reading text is shown as the AI's own words (a suggestion with its source), never the case's other party |
| 11 | R6 offer | the checked reading's name is offered once as a suggestion with its source (R4); once confirmed the record holds it |
| 12 | through the owner | analysis copies are read only as the owner's last fallback (otherPartyOfMaster) |
| 13 | R6 Civil (Job 6) | Civil's saved story line, and FamilyIntake.tsx buildNarrative's "Other party: ..." line (Family, Job 6; found by the reviewer) |
| 14 | OWN-WAY | The old address, phone and email copies: intakeData.extra.defendantAddress, otherPartyAddress, -- declared, a later job (own reader or held copy) |
| 15 | MOVED (part 2) | partiesTitle and applyFactWrites (factRecord.ts) both write the saved title from otherPartyOf |
| 16 | through the owner | cases.title is written from otherPartyHeldOfMaster (settled: none; else the first name); the builder's own copy is no longer a fallback |
| 17 | R6 store | casePicture.otherParty is kept and never shown or read (searched: no reader) |
| 18 | R6 store | the column is read and never written (searched: no writer); its rows are the person's own log entries |
| 19 | R6 store | the browser copy is the same record the owner reads, not a second one |
| 20 | R6 dead in the site | builderDraftStorage.ts is imported by the site only for a type (HomeLocationGate.tsx:19); its functions are used by suites (verifyBuilderPersistenceReliability, verifyScenarioMatrix) and listed in oneWriterAllowed/oneWriterBaseline: listed for the clean-up stream, not deleted here |
| 21 | R6 store | a saved draft keeps the words it was made with; draftFreshness reads the owner to say it is out of date |
| 22 | R6 Family (Job 6) | child support page state |
| 23 | through the owner | readParties: the record's reader |
| 24 | through the owner | partyName: the owner's name function |
| 25 | through the owner | partyNames: the owner builds on it |
| 26 | through the owner | partiesByRole: sides for forms |
| 27 | through the owner | sideWordsOf: the court's words for sides (side owner) |
| 28 | OWN-WAY | parties.ts:96-98 isCompanyName: "a company" when the name ends in Ltd, Inc, Corp, Co, Company or LLP (rule 1 o -- declared, a later job (own reader or |
| 29 | OWN-WAY | parties.ts:120-127 detailsToAsk, kindToAsk: what the Parties step still asks (the kind, the name, the address) -- declared, a later job (own reader or |
| 30 | R6 offer | storyPartyOffers offers story details as suggestions with their source (R4) |
| 31 | through the owner | withHeldOtherName: shows a held name in the record |
| 32 | through the owner | withNameParts: part of the record's write |
| 33 | through the owner | withoutHeldElsewhere: the one writer |
| 34 | OWN-WAY | oldParties.ts:47-48 partiesFromOldShapes: an older case's parties, read from the slot and the old form's boxes (caseFile.ts:656-663 puts an older analysis copy into the record the owner reads, so it arrives with source record); left as own-way for the reviewer: the guard checks an older master through otherPartyOfMaster |
| 35 | MOVED (part 2) | partiesHeldOfMaster reads otherPartyOf |
| 36 | MOVED (this PR) | otherSideWords deleted; callers read otherPartyOf |
| 37 | MOVED (this PR) | otherPartyOfMaster delegates to otherPartyOf |
| 38 | OWN-WAY | caseFileOfMaster.ts:43 heldWordsOf; caseFile.ts:878 recordWords; caseFile.ts:865 changedWords: the slot's -- declared, a later job (own reader or held |
| 39 | MOVED (part 2) | partiesTitle reads otherPartyOf; caseTitleFromIntake only words the title |
| 40 | R6 Family (Job 6) | child support prefill |
| 41 | MOVED (part 2) | formContextOfFile takes the other side from otherPartyOf(file).list |
| 42 | R6 offer | offeredOtherParty is the one offer reader; its result is a suggestion with its source. Reviewer's finding on #691 (R4 breach): HomeLocationGate.tsx called goToIntake(path, answers, true) with no click on Small Claims and wrote the offer to home.otherParty as an answer. FIXED: both calls now pass false; only a click on the reading's own button (key understanding:) accepts the name. The Parties step offers it once, with its source |
| 43 | R6 offer | reads the reading's lines for an offer only |
| 44 | R6 offer | the story's role words feed an offer only, never a held fact |
| 45 | R6 offer | story patterns feed an offer only |
| 46 | R6 offer | the story reader's other party feeds an offer only |
| 47 | R6 Civil and Family (Job 6) | the story line of 'What we have so far' (SC stopped it on 3 Dec) |
| 48 | R6 offer | narrativePrefill's name is worked out and then dropped (missingFacts.ts:82) |
| 49 | R6 offer | keeps the reading's name only when the story writes it, as an offer |
| 50 | OWN-WAY | src/lib/case-system/intakeReview.ts:223-228 withHeldOtherParty: the review's "The other party" line from the -- declared, a later job (own reader or h |
| 51 | MOVED (this PR) | the question words now name the person-or-company question |
| 52 | OWN-WAY | src/lib/case-system/caseFile/factTypes.ts:57 (otherParty: "name") and :237-242 partyDetailFits: a place or a -- declared, a later job (own reader or h |
| 53 | OWN-WAY | src/lib/case-system/caseFile/factPlaces.ts:113-115, 162, 175, 225, 244, 258, 273-274, 321, 336, 349-350: the -- declared, a later job (own reader or h |
| 54 | MOVED (part 2) | caseReview takes the other party from otherPartyOfMaster; the findings read it |
| 55 | MOVED (part 2) | generate-form's other party name reads otherPartyOfMaster only (and settled); its own search of the saved row (extra.otherPartyName, deepPick) is deleted, extra.otherPartyName is one of the owner's older copies |
| 56 | OWN-WAY | src/lib/case-system/caseFile/chatTurnFacts.ts:91 formAnalysisInput: the analysis is given the slot's value. -- declared, a later job (own reader or he |
| 57 | MOVED (part 2) | the starting draft and, for Small Claims, claimDraftEngine's draftSmallClaimsPlaintiffClaim read otherPartyOf; the responding draft takes otherPartyOf's names and no longer falls back to intake.otherParty when names are given |
| 58 | OWN-WAY | The Parties step: held names with Change, the story's offers (PartiesStep.tsx:157-166), "A person or a -- declared, a later job (own reader or held co |
| 59 | MOVED (this PR) | IntakeReviewPanel heldWords reads otherPartyOf |
| 60 | R6 Civil (Job 6) | the Civil form's box |
| 61 | R6 Family (Job 6) | the Family form's box |
| 62 | R6 Civil (Job 6) | the Civil chat's offer |
| 63 | R6 Family (Job 6) | the Family chat's offer |
| 64 | R6 offer | the home card shows the AI's reading, labelled as a reading (a suggestion with its source) |
| 65 | MOVED (this PR) | CaseTogether reads otherPartyOf (record, then the slot) |
| 66 | MOVED (part 2) | Forms 7A, 9A, 10A are filled from formContext (otherPartyOf); Form 10A's Defendant boxes now read the other party (were blank) |
| 67 | MOVED (part 2) | the Forms tab's filled forms read formContext |
| 68 | MOVED (part 2) | the older PDF fill reads the same owner (generate-form) |
| 69 | MOVED (this PR) | CaseFilePanel reads otherPartyOf |
| 70 | through the owner | the case page's header title reads otherPartyOfMaster (the owner) |
| 71 | MOVED (this PR) | case-file page reads otherPartyOf |
| 72 | through the owner | the dashboard reads the saved title the owner-based writers keep (partiesTitle, applyFactWrites) |
| 73 | MOVED (this PR) | IntelligenceOverviewPanel reads otherPartyOf |
| 74 | R6 Family (Job 6) | the child support builder |
| 75 | R6 Family (Job 6) | the status question |
| 76 | MOVED (part 2) | the Drafts tab and builder draft buttons pass otherPartyOf's names |
| 77 | MOVED (this PR) | exhibit-book route reads otherPartyOf |
| 78 | OWN-WAY | The communications log ("Sent to / Received from", and its list of parties): organisation/route.ts:479, then -- declared, a later job (own reader or h |
| 79 | MOVED (part 2) | the review's findings read the same owner as row 54 |
| 80 | OWN-WAY | The workspace export: a download of every row the person owns, including every copy above -- declared, a later job (own reader or held copy) |
| 81 | OWN-WAY | The depth questions' "{defendantLabel}": always filled as "the other party" (src/lib/case-system/intake/depth/ -- declared, a later job (own reader or |
| 82 | MOVED (this PR) | ChangeAnswer's label is OTHER_PARTY_LABEL |
| 83 | through the owner | storedIntakeValues (caseRecord.ts) reads otherPartyOfMaster, the owner |
| 84 | MOVED (this PR) | intakeReview FIELD_LABELS label is OTHER_PARTY_LABEL |
| 85 | through the owner | the one AI client labels names (privacy/nameLabels.ts) |
| 86 | through the owner | modelNameContext: names for one request |
| 87 | through the owner | knownNameLabels: the label owner |
| 88 | through the owner | requestNames.ts: the one name reader for the AI |
| 89 | through the owner | nameFallback: the privacy net |
| 90 | through the owner | the routes' gates apply the labels |
| 91 | through the owner | nameRecorded: the AI is told only 'recorded (not shared with AI)' |
| 92 | OWN-WAY | The analysis routes accept the raw name and the details as input fields. They are labelled by entry 88: -- gets the labelled party from the builder on |
| 93 | OWN-WAY | The story reading asks the model "who the other party is, by role": -- gets the labelled party from the builder once PR #677 is merged (later PR) |
| 94 | OWN-WAY | The checked reading asks the model for the other party as a label ("[name 1]"): readingStated.ts:53. -- gets the labelled party from the builder once  |
| 95 | OWN-WAY | The case reader asks the model for the other party "in their words": -- gets the labelled party from the builder once PR #677 is merged (later PR) |
| 96 | OWN-WAY | The AI-written questions about the other side (the Civil and Family chat, the court chat) are recognised by -- declared, a later job (own reader or he |
| 97 | OWN-WAY | smallClaimsIntelligenceEngine.ts:333, 497, 794 take input.otherParty as given by the analysis route (SC): the name the caller supplies; no screen calls /api/small-claims/analyze (searched), so it is the analysis input, not a shown fact; to be deleted with the route (clean-up stream) |
| 98 | R6 Civil (Job 6) | civilIntakeCanonicalAdapter.ts:193, 296 Civil's analysis input and title |
| 99 | R6 Family (Job 6) | familyMasterCaseEngine.ts:189, 221, 257 and familyStrategyEngine.ts:15 pass the Family analysis's otherParty on |

## Not done in this PR

- The AI builder module (aiContext/otherParty.ts) and the AI sites reading it: waits for #677.
- The six story readers of the other side, the four company tests (draft disagreements 3 and 4), the Civil and Family relation words ("Your ex") and the
  form boxes: declared above as OWN-WAY; each is a later job (Civil and Family moved to Job 6).
