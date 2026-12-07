# Places list: fix/ai-sites-resolve-stage-route (delete the AI route no page calls: /api/case/resolve-stage)

Round 21, stream (b), step 3 (owner, 7 Dec 2026): of the three AI routes with no client fetch, delete each ONLY when an empty search
shows no caller. This branch deletes the one whose search is empty: `/api/case/resolve-stage`. From main 269b8eeb.

## The fact

Which AI routes the site has. A route no page, script, test or workflow calls is a second door to the model that nothing guards by use.
`docs/ACCURACY_ENGINE.md:608` already recorded (2026-10-01) that resolve-stage had no caller; `SITE_MAP.md:359` lists it as bypass 9.

## Every place (file:line at main 269b8eeb)

Stored: nowhere (a route file).

Worked out:
- `app/api/case/resolve-stage/route.ts:1` the route (deleted by this branch). It calls `resolveCasePosition` (`src/lib/case-system/stage-map/resolveCasePosition.ts:366`, the model call), which stays: `src/lib/content-library/stageAnswerView.ts` imports that module, and `/api/case/stage-answer` reaches it, so the AI call site count is unchanged (21 sites, 15/17 not on the builder) and nothing becomes unreachable.

Shown / named (every mention of the route):
- `app/api/case/stage-answer/route.ts:8` a comment naming it (reworded).
- `scripts/verification/verifyIntakeGuidanceGate.ts:85` its list of guarded routes (entry removed: the file no longer exists).
- `scripts/verification/verifyStoryNamesNeverSent.ts:308` a comment (reworded).
- `scripts/verification/caseFileGuardAllowed.json:197`, `:3696`, `:4058` and the other entries naming `app/api/case/resolve-stage/route.ts` (removed: they would match nothing; the list may only shrink).
- `SITE_MAP.md:359` (bypass 9: deleted, as the map's rule says) and `:672`.
- `docs/ACCURACY_ENGINE.md:409`, `:460`, `:608`: history, kept; one line added saying the route was deleted.
- Older places lists under `docs/status/places/` name it as of their own dates; they are records and are not edited.

## How searched

- `grep -rn "resolve-stage"` over the whole repository except node_modules and .git (app/ src/ scripts/ tests/ .github/ docs/ SITE_MAP.md):
  19 files. In app/: only the route itself and a comment in stage-answer/route.ts. In tests/: none (no `page.route` stub). In .github/: none.
  In scripts/: the guard lists above and one comment. No `fetch(` of it anywhere.
- `grep -rn "resolveCasePosition"` for the module the route calls: imported by `stageAnswerView.ts`, the evals and suites, so the module stays.
- The AI counter's import graph: before and after, `resolveCasePosition.ts` is reached by `/api/case/stage-answer`.
- On-screen words: none; the route returned JSON to no page.

## Owner

Not a fact owner: the procedure for a case's stage is owned by the stage map and `/api/case/stage-answer` (CLAUDE.md s. 2a). This branch
removes a second, unused door.

## Not deleted, and why

- `/api/small-claims/analyze` (and `smallClaimsIntelligenceEngine`): 24 importers, including the CLAUDE.md s. 7 fixture harness
  (`scripts/verification/fixtures/pipelineRunner.ts`), `scripts/verification/runOneStory.ts`, `tests/browser/harness/thisCommitServer.ts`
  and guards; `app/api/intake/guided-turn/route.ts` names it. Kept: retargeting the fixture harness is its own change.
- `/api/intake/guided-turn`: stubbed with `page.route` in `tests/browser/carry-end-to-end.spec.ts`, `signup-confirmation.spec.ts`,
  `story-pack.spec.ts`, `harness/aiStubs.ts`; its handler is imported by `tests/browser/harness/thisCommitServer.ts`
  (`createGuidedTurnPost`); read by five suites (verifyScAsker, verifyScOneAsker, verifySituation, verifyOwnAnswers,
  verifyStoryGuidance). Kept until those are retargeted.

## Files this branch changes

- app/api/case/resolve-stage/route.ts (deleted)
- app/api/case/stage-answer/route.ts (comment only)
