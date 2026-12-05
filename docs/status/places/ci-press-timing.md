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

## Round 5 addition (6 Dec 2026): every place a source address reaches a page

The two CanLII links were also built in `src/lib/content-library/publicSourceUrl.ts` (the real one place: it turns a stored address into the
one a person sees) and rendered straight from `officialUrl` in five pages that did not call it. Searched: grep `canlii\.(org|ca)` in app and src
(78 addresses, 8 files), grep `href={...officialUrl|sourceUrl}` without `publicSourceUrl`, grep `publicSourceUrl(` callers (10 files).

Worked out (owner): `src/lib/content-library/publicSourceUrl.ts` `canliiLink`, `PAGE_BY_CITATION`: the court's own page where known, else a
verified address from `src/lib/content-library/canliiVerifiedUrls.json`, else no link (the name stays).

Shown, now through `app/_components/SourceLink.tsx` (which calls `publicSourceUrl`):
6. `app/_components/HomeLocationGate.tsx` (note sources)
7. `app/builder/_components/IntelligenceOverviewPanel.tsx` (two lists: route citations, family resources)
8. `app/claims/[id]/page.tsx` (Sources)
9. `app/guides/[id]/page.tsx` (Sources)
10. `app/legal-principles/page.tsx` (`CitationList`)

Already through `publicSourceUrl`: AppliedLawPanel, CheckedAnswerPanel, ResearchPanel, CaseReviewPanel, ChildSupportIntake, FamilyStatusTriage,
IntelligenceOverviewPanel (other list), NextStepsCard, SourcedQuestions, claims/[id].

Also changed: `src/lib/content-library/canliiVerifiedUrls.json` (the verified list, empty until the owner clicks and lists a link) and
`src/lib/content-library/forms/officialFormLinks.json` (Form 37E's PDF, which the official site answers 404 for, set to null: `scripts/forms/fetchOfficialFormLinks.ts` now drops such a file).

## Round 6 addition (6 Dec 2026): every other place that renders a link

Each place that renders a source link without `SourceLink`, and where its address comes from:
- `app/builder/_components/StageAnswerPanel.tsx:902` and `:1035` (`source.url`): from `sourceDisplayFor(...).url` (`src/lib/content-library/stageAnswerView.ts:376`), the generated display, built through `publicSourceUrl`; `test:source-links` fails if a CanLII address is in it. Cannot be a CanLII address.
- `app/_components/CheckedAnswerPanel.tsx:90` and `:114`, `ResearchPanel.tsx:88`, `AppliedLawPanel.tsx:56`, `SourcedQuestions.tsx:254`: each calls `publicSourceUrl(...)` on the line above the link. Already through the one place.
- `app/_components/CanliiCaseInfo.tsx:74` and `:97` (`found.url`, `example.url`): the live CanLII API's own address, a CanLII address when the key is set (Production only). Now through `SourceLink`, so it shows as text unless the address is a court page or listed as verified. This feature is removed in job 4f.
- `caseLawDisplay` (`caseLawBatch1.ts:121`) returns a CanLII `link` but has no caller in `app/` or `src/`: no page shows it.
- Court of Appeal addresses on `coadecisions.ontariocourts.ca` (item and document ids): that host answered 403 to every one in a real browser on 6 Dec 2026; `publicSourceUrl.ts` `COA_ITEM_PAGE` now gives ontariocourts.ca's page for five of them and none for two (2009 ONCA 77, 2010 ONCA 654).

Files changed in this round: `app/_components/CanliiCaseInfo.tsx`, `src/lib/content-library/publicSourceUrl.ts`, `src/lib/content-library/published/sourceDisplay.generated.json`.

Also changed (a CI failure of the round-6 change, `test:research-step` 6: two decisions with no court page lost their checked date because `sourceDisplayFor` needs a page): `src/lib/content-library/sourceDisplay.ts` (new `sourceCheckedOn`: the date, with or without a page; `sourceDisplayFor` stays strict for published sentences) and `src/lib/case-system/retrieval/findingsView.ts:25` (the passage's checked date now from `sourceCheckedOn`).
