# Places list: guard/ai-call-sites (the names-labelled fact: every AI call runs inside `withNameLabelsFor`)

Branch `guard/ai-call-sites`. Written 6 Dec 2026 before the one site edit (`app/api/law/explain/route.ts`). The change wraps the one AI
route that was not inside `withNameLabelsFor`, and adds `npm run test:ai-call-sites`, which counts the call sites that are not.

## The fact

Names are replaced by labels before every model call and put back after, by the ONE model client, for every call made inside
`withNameLabelsFor`. The fact for each AI route: is its export wrapped.

## Every place

Stored: nowhere (a name is read from the request body and the saved case at the moment of the call).

Worked out (the only code that labels):
- `src/lib/case-system/privacy/modelNameContext.ts:18` `withNameLabelsFor`: holds the labels for the call being made.
- `src/lib/case-system/openaiClient.ts:208` `labelled()` and `:212` `namesBack()`: apply them on every wrapped client method (completions, parse, responses, embeddings).
- `src/lib/security/requestNames.ts:113` `withRequestNames`: wraps a route; reads the body and, with a `caseId`, the saved case's names.
- `src/lib/security/intakeGuidanceGate.ts:55` `withConfirmedGuidance`: wraps a route behind the confirmed-case gate.

Shown (the 17 AI routes, each by its export line):
- Wrapped by `withConfirmedGuidance`: `app/api/assistant/law/route.ts:184`, `app/api/case/read/route.ts:124`, `app/api/case/resolve-stage/route.ts:335`, `app/api/case/review/route.ts:58`, `app/api/case/stage-answer/route.ts:202`, `app/api/case/strategy/route.ts:108`, `app/api/civil/analyze/route.ts:158`, `app/api/family/analyze/route.ts:312`, `app/api/intake/sourced-questions/route.ts:145`, `app/api/small-claims/analyze/route.ts:433`.
- Wrapped by `withRequestNames`: `app/api/case/understand/route.ts:73`, `app/api/classify-court-path/route.ts:98`, `app/api/intake/guided-turn/route.ts:401`, `app/api/intake/safety-check/route.ts:107`, `app/api/intake/tidy-wording/route.ts:94`, `app/api/workspace/documents/decision-help/route.ts:137`.
- **Not wrapped: `app/api/law/explain/route.ts:29`** (`export async function POST`). It takes a passage id only (regex at `:23`), so no name or case text can reach the model; it is wrapped anyway so the counter reads 0 and a later change that adds input cannot leak.
Count: 17 routes, 16 wrapped, 1 not (before this change).

## How searched

- Import graph over `app/` and `src/` (a script): every route that can reach a file with `chat.completions.create`, `embeddings.create` or `responses.create`: 17 routes, 19 modules, 21 call sites.
- `grep -rn "withNameLabelsFor"`, `"withRequestNames"`, `"withConfirmedGuidance"` over `app/` `src/` `scripts/`: the two wrappers above and the uses in the routes listed.
- `grep -n "export"` on each of the 17 route files for the export line.
- The words on screen: none; this fact is not shown to a person.

## Owner

`withNameLabelsFor` (`privacy/modelNameContext.ts:18`), applied by the one model client (`openaiClient.ts:208`), entered through `withRequestNames` or `withConfirmedGuidance`. No second labeller exists; the change adds none.
