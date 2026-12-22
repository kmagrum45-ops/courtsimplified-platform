# Places: source links are titled, never bare web addresses (BIG TEST 1, item 9, Part 5)

## The fact

Site owner, 19 Dec 2026, BIG TEST 1 item 9: "Sources: titled links (e.g. "Rules of the Small Claims Court, r. 6.01(1)"), never
bare web addresses." Site owner, 21 Dec 2026, no-credit build order 1d: Part 5 built for every court.

In one line: a source link's words are the law's name and pinpoint (sourceLinkLabel), never its address. All courts; both
sides.

## Every place

Worked out:
1. `src/lib/content-library/sourceLinkLabel.ts:59` sourceLinkLabel: the one owner of a link's words (the library's title, and
   the rule or section the sentence beside it cites), checked by test:source-link-labels.
2. `src/lib/case-system/results/scResults.ts:67` sourcesOf: page 2's Sources block (ResultSource, `:50`), each a public link
   with no title.
3. `src/lib/case-system/results/scResults.ts:193` parentAsk: the line the parties step's child note links to.

Shown with the address as the link's words (2 places):
- `app/builder/_flow/ResultsBlocks.tsx:240` page 2's "Sources": `{source.url}`.
- `app/_components/PartiesStep.tsx:347` the parties step's note under "Is the other party under 18?": `{parentOffer.line.sourceUrl}`.

Shown titled already (no change): `app/builder/_components/IntelligenceOverviewPanel.tsx:136`, `:480` (sourceLinkLabel), `:496`
(the line's name); `app/builder/_flow/ResultsBlocks.tsx:188` (sourceName, pinpoint); `app/support/page.tsx:22` (title);
`app/_components/CaseCheckList.tsx` (sourceName); `app/_components/SourceLink.tsx` (its children).

## The change

- `src/lib/case-system/results/scResults.ts` sourcesOf: each public link carries `title`, sourceLinkLabel of its address and
  the line that cites it.
- `app/builder/_flow/ResultsBlocks.tsx:240` and `app/_components/PartiesStep.tsx:347`: the link shows the title, through
  SourceLink (publicSourceUrl decides whether it can be a link).
- test:source-link-labels: no page shows an address variable as a link's words; both places use the title.

## Each source once (21 Dec, batch live run)

The batch live run (50881388642, 50881392920) found page 2's Sources listing "Government of Ontario" twice (T1, T5) and
"Limitations Act, 2002, s. 4" twice (T1): every ontario.ca page that is not a law got the one name, and the list was keyed by
address, so a law's statute page and its .doc were two lines with the same words.

- `src/lib/content-library/sourceLinkLabel.ts` `ontarioPageLabel`: an ontario.ca page is named by its own address's words
  ("Government of Ontario, Suing someone small claims court"; a guide's section, "Government of Ontario guide, Making
  claim"), never a title typed from memory. No title table covers these pages (`stage-map/citations.ts` SOURCE_NAMES names
  five; the common ones, making-claim and suing-someone, are not among them).
- `src/lib/case-system/results/scResults.ts` `sourcesOf`: a link is listed once per address and once per words shown,
  so one law at one section is listed once, and one address once (keying by words alone listed a law once per section:
  test:sc-results and test:sc-results-every-kind caught it).
- `scripts/verification/verifySourceLinkLabels.ts`: the four-address case from T1 lists three lines, each different; two
  ontario.ca pages get different names. Proven failing on the old code (it reproduces the live run's list).

## Not covered yet

- Live rows: page 2's Sources and the parties note on T1-T5, owed when credit is back.

## Owner

`src/lib/content-library/sourceLinkLabel.ts` sourceLinkLabel.

## How searched

git grep -nE "\{[A-Za-z_.?()]+\}\s*</a>" app (every link whose words are a variable; the address ones kept); git grep -nE
">[^<{\"]*https?://[^<]*<" app (an address written into a page: none); git grep for "www." and ".ca/" in page text (none); git
grep for sentences in copy/ and app holding "https://" (none); git grep -n "sourceLinkLabel\|SourceLink\b" app src.
