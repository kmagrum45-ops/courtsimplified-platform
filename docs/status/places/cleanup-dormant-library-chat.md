# Places: cleanup/dormant-library-chat

The owner's decision of 12 Dec 2026 (one chat): keep the chat a person can reach and that uses checked answers; delete the other.

The chat a person reaches is `CourtAssistantChat` (app/builder/_components/CourtAssistantChat.tsx, "Ask follow-up questions" on the builder page). Each message makes two calls: `/api/assistant/law` (the checked answer, :987) and `/api/guided-assistant` (the reply, :1029). The other chat, the ids-only `libraryChat`, had no route and no caller after 2026-10-14. Nothing in it is needed by the kept chat: it selected published stage blocks, and the kept chat's law comes from the checked answer and its next step from the stage map.

## Every place

| Place | Change |
|---|---|
| src/lib/case-system/chat/libraryChat.ts:1 | deleted (415 lines) |
| src/lib/case-system/chat/assembleChatAnswer.ts:1 | deleted (173 lines) |
| scripts/verification/verifyLibraryChat.ts:1 | deleted with the code it checked; `test:library-chat` removed from package.json |
| scripts/eval/chatCases.ts:1 | deleted; scripts/eval/runAccuracyEval.ts:538 no longer runs or scores it |
| scripts/verification/verifyReachability.ts:89 | the two dormant entries removed |
| scripts/verification/verifyOutputGuard.ts:189 | libraryChat removed from the model call sites list |
| scripts/verification/verifyAiRateLimit.ts:162 | libraryChat removed from the model-call pattern |
| scripts/verification/aiCallSitesCeiling.json:1 | notOnBuilder 15 to 14, unreachable 1 to 0 (the counts fell) |
| scripts/verification/caseFileGuardAllowed.json and caseFileGuardBaseline.json | the two ai.libraryChat entries removed (row 143) |
| scripts/verification/caseFileGuardPatterns.ts:181 | row 143 recorded as deleted; the pattern stays to catch the name coming back |
| docs/ACCURACY_ENGINE.md:839, docs/PRACTICAL_GUIDANCE_DESIGN.md:24, SITE_MAP.md:680 | the deletion noted; the design record kept |
| docs/VERIFICATION_SUITES.md | regenerated |
| src/lib/audit/aiCallLog.ts:79 | the "library-chat" call type kept for old log rows and the database's allowed list (test:ai-call-logging); its comment says nothing produces it now |
| docs/status/engine-inventory.md:150, scripts/diagnosis/buildInventoryDoc.mjs:68, docs/status/cleanup-audit.md:65-66 | marked DELETED |

## Owner

`CourtAssistantChat`, the one chat on a screen. Neither it nor the deleted chat reads the case through `aiContext` (`caseContextForAi`): the law route reads `caseRecord.ts caseFactsText`, the guided-assistant route reads the saved case itself. Moving them onto `aiContext` is the "move to owner" work (item F), reported to the owner, not done here.

## How searched

- `grep -rln "libraryChat|assembleChatAnswer|selectFromLibrary|chatCases|test:library-chat"` over app/, src/, scripts/, .github/, package.json, docs/ and SITE_MAP.md, before and after.
- `grep -n "fetch("` in CourtAssistantChat.tsx and builder/page.tsx for the routes the reachable chat calls.
