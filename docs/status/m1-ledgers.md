# M1 ledgers: keepers and every user to move (8.7; draft written 6 Dec 2026, to move into `docs/status/memory-map.md` with the M1 PR)

Searches over `app/` and `src/` (`.ts`, `.tsx`), counted by `grep -rn`. A "user" is a line that reads or writes the store. NOT PROVEN: that
every user is listed (a store can be reached through a helper); the reviewer agent in M1.4 re-checks.

## 1. Questions already asked (five stores today, one keeper)

**Keeper: the slot's `state` in the case file (`not-asked` / `answered` / `unsure`), with `answers` (by question id) kept only for a question
whose fact has no slot.** `unsure` is a state, never a Yes. The other three stores are folded into the slot or into `answers` and deleted.

| Store | Users to move (file:line) |
|---|---|
| `unknownQuestions` (questions answered "I'm not sure") | `caseFile.ts:78,464`; `courtCity.ts:60,61`; `flowAnswers.ts:38,52`; `missingFacts.ts:261`; `flow/storyStated.ts:165`; `forms/maps/form9A.ts:63` |
| `answeredInReview` (questions answered in the review) | `app/_components/IntakeReviewPanel.tsx:156`; `caseFile.ts:143,583,584,1400`; `fieldFacts.ts:128`; `intakeReview.ts:520` |
| `unsureDates` (date questions answered "I don't know yet") | `caseFile.ts:89,553,554,966,1463`; `factStatus.ts:57` |
| `initialUnknowns` (a builder-side copy of the unknowns) | `app/builder/_flow/CaseQuestions.tsx:126,138,139,155,156`; `app/_components/IntakeReviewPanel.tsx:283,285,287`; `caseFile.ts:463,464,552`; `fieldFacts.ts:111,121,122`; `intakeReview.ts:637,687`; `sideChange.ts:131,134,135` |
| `answers` (an answer by question id; the word is common, so only the case-file ones are listed) | `caseFile.ts:555,965,1538`; `factStatus.ts:63`; `courtCity.ts:62`; `flowAnswers.ts:37,51`; `missingFacts.ts:261`; `readingStated.ts:74`; `storyLines.ts:142`; `flow/reviewLines.ts:58`; `flow/storyStated.ts:43`; and outside the case file: `app/api/case/understand/route.ts:43,52`, `app/api/intake/guided-turn/route.ts:179-181`, `CivilIntake.tsx:1338`, `FamilyIntake.tsx:1361`, `IntelligenceOverviewPanel.tsx:461`, `StageAnswerPanel.tsx:1687`, `stageFromAnswers.ts:167`, `HomeLocationGate.tsx:425,628` |

Most users are inside `caseFile/`, so the consolidation is mostly one module; the outside users (the last row) are the ones that can ask twice.
Done in M1 to M4, with `test:fact-places` replaced by a check computed from real page text (8.8).

## 2. The timeline

**Keeper: the `case_events` table, read through the one loader into a read-only `CaseFile.timeline`.** Users to move (files; line numbers in M1):
`app/api/cases/events/route.ts`, `app/api/cases/event-candidates/route.ts`, `app/api/small-claims/analyze/route.ts`, `app/builder/page.tsx`,
`app/builder/_components/EventCandidateSurface.tsx`, `app/cases/[id]/timeline/page.tsx`, `app/cases/_components/CaseTimeline.tsx`,
`src/lib/case-system/events/` (`caseAnalysisFreshness.ts`, `caseEventAdapter.ts`, `caseEventCandidates.ts`, `caseEventConsistency.ts`,
`caseEventRequest.ts`, `caseStageFromEvents.ts`), `intelligence/intelligenceTypes.ts`, `intelligence/smallClaimsIntelligenceEngine.ts`,
`storage/storyDataRegistry.ts`, `supabase/serverAuth.ts`.
**A second timeline exists:** `src/lib/case-workspace/timeline.ts` (built from uploaded documents). It is a second job under one name:
decide in M1 whether it is a view of the same events (then it is deleted and reads `CaseFile.timeline`) or a different thing (then it is renamed).

## 3. The documents

Two lists under one name. Keepers, named now:
- **Papers the person says are filed** (strings): the case file's `documents`, read through `heldDocuments` (`caseFile.ts:561,564,565,968,1256,1257`;
  `factPlaces.ts:40`; `factStatus.ts:58,60`). Keeper: `documents` in the case file. To be renamed `filedPapers` so it is not mistaken for uploads.
- **Uploaded files:** the `case_workspace_documents` table. Keeper: that table, read only through `src/lib/case-workspace/documentTypes.ts`. Users:
  `app/api/workspace/documents/` (`route.ts`, `upload-url`, `link`, `file/[id]/[name]`, `decision-help`), `app/api/workspace/organisation/route.ts`,
  `EvidenceUploadCard.tsx`, `CaseWorkspace.tsx`, `CourtDecisionPanel.tsx`, `case-workspace/aiAnalysis.ts`, `decisionHelp.ts`, `exhibitBook.ts`, `fileLink.ts`, `timeline.ts`.
  Left to its own complete job (documents read into facts is a later phase); the case file's `source` must be able to say "document" without
  blocking it.
