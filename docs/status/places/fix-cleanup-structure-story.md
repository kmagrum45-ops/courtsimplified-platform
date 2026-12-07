# Places list: fix/cleanup-structure-story (clean-up, stream e)

Deletes `src/lib/content-library/structureStory.ts` (a file with no non-test caller on any reachable path). It is not one of the nine facts' owners: it ordered a person's recorded events by date for a "CHAT ITEM 7" feature that no screen uses. Verdict and reviewer's agreement: `docs/status/engine-inventory.md` (row structureStory, reviewer 6 Dec).

## Every place

- src/lib/content-library/structureStory.ts:71 `structureStory` and :114 `gapsInStory`: the only definition; no app/ or src/ importer (empty search below). STORED: nowhere. WORKED OUT: event order by date. SHOWN: nowhere.
- src/lib/content-library/presentationHelp.ts:28 a comment naming it (not changed: no site code edit).

## How searched

`grep -rn "structureStory\|gapsInStory\|StructuredStory\|RecordedEvent" app src scripts tests .github package.json` before the change: hits only in the file itself, the comment above, `scripts/verification/verifyPresentationHelp.ts` (its permutation and gap sections test only this file) and the guard data (`caseFileGuardPatterns.ts` pattern dt.structureStory, `caseFileGuardAllowed.json`, `caseFileGuardBaseline.json`, `oneDeciderAllowed.json`). The words the person sees: none come from it.

## Owner

Not a fact owner; nothing replaces it (no kept file orders events by date, and no screen asks for it).

## Site files this branch changes

- src/lib/content-library/structureStory.ts (deleted)
