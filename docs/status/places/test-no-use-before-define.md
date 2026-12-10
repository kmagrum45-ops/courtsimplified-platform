# test/no-use-before-define: no name is used before its line inside a function or component

## The fact

A `const`, `let` or class declared inside a function or component is never used earlier in the file than its own
declaration. The drafts page broke this rule (`now`, line 210, declared at 287) and crashed every draft from
21 Nov to 10 Dec 2026, fixed in #723.

The owner asked on 10 Dec 2026 for CI to catch this ("ok do it"). They then asked "why are we not getting rid of the
old stuff": the seven places the scan found are fixed in this PR by moving each declaration above its first use. They
are no longer kept on an exceptions list.

## Every place

The scan (`npm run test:no-use-before-define`) over app/ and src/ (671 files) finds 8 uses, in 7 names, before their
declaration. None crashes today: each is read only from code that runs after the declaration. Both reviews (#723 and
#724) checked every call site. Each is a move, with no change in what runs:

- `app/builder/page.tsx:1034`: `sentPositionRef`, declared at `:1527` (`useRef("")`), used in `saveMasterCase`
  inside the `useEffect` at `:779`. The `useRef` moves above that effect.
- `app/builder/page.tsx:1500`: `saveGenerationsRef`, declared at `:1514`, used in `saveConfirmedStage` (`:1491`).
  The `useRef` moves above `saveConfirmedStage`.
- `app/builder/_components/CivilIntake.tsx:614`: `sourced`, declared at `:678` (`useSourcedQuestions`), used in
  `saveStoryDraft` (`:612`). The function `saveStoryDraft` moves below `sourced`.
- `app/builder/_components/EventCandidateSurface.tsx:186`: `setDraft`, declared at `:196`, used in `chooseType`
  (`:184`). `chooseType` moves below `setDraft`.
- `app/builder/_components/StageAnswerPanel.tsx:1722`: `keptFromStory`, declared at `:1884` (`useState`), used in
  `storyDateIds`. The `useState` moves above `storyDateIds`.
- `app/_components/IntakeRecovery.tsx:371` and `:416`: `remember`, declared at `:442` with `factsAt` (`:441`), used in
  `sendFacts` (`:354`) and `flush`'s `work`. `factsAt` and `remember` move above `sendFacts`.
- `app/_components/PartiesStep.tsx:126`: `familyYourName`, declared at `:128`, used in `withHeld` (`:126`).
  `familyYourName` moves above `withHeld`.

The suite:
- `scripts/verification/verifyNoUseBeforeDefine.ts`;
- the old page it must find, `scripts/verification/noUseBeforeDefine/drafts-page-before-723.tsx.txt`;
- `package.json` (`test:no-use-before-define`);
- `.github/workflows/courtsimplified-ci.yml` (its step);
- `docs/VERIFICATION_SUITES.md` (generated).

## Owner

`scripts/verification/verifyNoUseBeforeDefine.ts`, run in CI. With the seven moves, no exception is left: the check is
"none, anywhere in app/ and src/".

## How searched

- The scan itself: ESLint's scope manager over every `.ts` and `.tsx` file in app/ and src/ (671 files, the same count
  as `git ls-files`). Every reference to a `const`, `let` or class, declared in a function, component or block, that
  comes earlier in the file than the declaration.
- ESLint's own `@typescript-eslint/no-use-before-define` (`variables: true`), run for comparison: 89 hits. The 82 not
  above are top-level names, used inside functions that run after the module has loaded.
- For each place: the enclosing function, found by walking the syntax tree, and every call site (grep of the function's
  name), to show the use runs after the declaration and that the move changes nothing that runs.
