# Places list: the case-law source links (round 4, A4)

Written 5 Dec 2026 on branch `ci/press-timing`. Read-only search first; the one site file this branch changes is the
generated `src/lib/content-library/published/sourceDisplay.generated.json`, rebuilt by `scripts/content/buildSourceDisplay.ts`.

## The fact

The link shown beside a case-law source. Two CanLII links (`decision-garland`, `decision-mustapha`) were reported as 404 by
the reader on page 2. CanLII pages are never fetched by us, so no robot can confirm a CanLII link.

## Every place

**5 places: 1 stored, 1 worked out, 1 shown, 2 only read by scripts.**

Stored:
1. `docs/sources/retrieval/corpus-index.json` `sources.<id>.readableUrl`: where the two CanLII URLs came from (generated from corpus sources).

Worked out:
2. `scripts/content/buildSourceDisplay.ts:99` and `:115` (the two lines that set `url`): the one builder of the display url. Now routed through `shown()`.

Shown:
3. `src/lib/content-library/sourceDisplay.ts:30` `sourceDisplayFor`: hides a row whose url is empty; read by `findingsView.ts:25`.

Read by scripts only (no page):
4. `scripts/eval/retrievalRecallSet.ts` and 5. `scripts/verification/verifyCorpusRetrieval.ts`: name the two ids; not shown to anyone.

## How searched

grep `canlii.org` in the generated display (2 hits), grep `readableUrl` in `scripts/` and `src/` (builder and index only),
grep both ids in `src/` (no published answer or verdict source uses them), grep `sourceDisplay.generated` (5 readers).

## Owner

`scripts/content/buildSourceDisplay.ts` builds the url. `scripts/verification/checkSourceLinks.ts --offline` fails when an
unverified CanLII URL reaches the generated display.
