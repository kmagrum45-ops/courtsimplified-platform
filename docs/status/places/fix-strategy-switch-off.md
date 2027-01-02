# Strategy switch off on production (owner, 1 Jan 2027, item A1)

"Put the current 'Build my case strategy' behind a switch, OFF on production now (no delete)."

## Every place

- src/lib/case-system/policy/switches.ts:120 — `strategy` state "everyone" becomes "off" (the one switch file; the owner's reason recorded).
- src/lib/case-system/results/scResults.ts:112 — `otherSideShownToPersonSuing` reads the switch through `shownWithoutServer("strategy")`: off hides "What the other side may raise". No change.
- src/lib/content-library/phaseScope.ts:308 — `featureOn("strategy")` gates the strategy route's content. No change.
- app/_components/CaseStrategySection.tsx:22 — `useFeatureOn("strategy")` hides the "Build my case strategy" section. No change.
- app/_components/StrategyPanel.tsx:41 — `useFeatureOn("strategy")` hides the panel. No change.

## Owner

`FEATURE_SWITCHES.strategy` in src/lib/case-system/policy/switches.ts is the one owner of whether the strategy shows; every reader above goes through it.

## How searched

`grep -rn '"strategy"' src app` and `grep -rn "useFeatureOn(\"strategy\")\|featureOn(\"strategy\"\|shownWithoutServer(\"strategy\"" src app`: the four readers above, and no env read (`STRATEGY` is in verifyA2iScope's retired list).
