# Sourcing Notes — read before starting any sourcing work

**What this is:** operational knowledge for a session doing CLAUDE.md section 2
sourcing work (a new `ClaimType`, `EducationTopic`, `JurisdictionRoute`, defence
concept, or any other legal-fact citation). Techniques that work, dead ends
already ruled out, and negative findings that cost real tool-call effort to
establish. **Not** user-facing content, **not** a sourced registry itself —
nothing here needs a citation the way `claimTypes.ts` does, because nothing
here is a legal fact CourtSimplified asserts to a user.

**Why this file exists:** this knowledge used to live scattered across commit
messages and file-header comments, where it got independently rediscovered —
at real tool-call cost — more than once. The Fault Determination Rules dead
end below was chased twice before commit `3bd2667` found the actual answer.
Check here first; it's faster than re-running the search.

**Keep this current.** When a sourcing session establishes a new technique, a
new dead end, or confirms something doesn't exist, add it here in the same
session — a one-line addition now is cheaper than a future session
re-discovering the same wall.

**Related, more detailed documents** (this file is the fast pre-check, not a
replacement for these):
- `docs/INTAKE_STATUS.md` §4 — the fuller, currently-maintained list of what's
  permanently closed vs. still open and re-attemptable for intake content
  specifically.
- `docs/PROCEDURAL_RULES_INVENTORY.md` — a full audit of every procedural rule
  the codebase currently depends on, classified SOURCED / CITED-UNVERIFIED /
  STATED-WITHOUT-CITATION / KNOWN-GAP.
- `docs/sources/README.md` — the provenance log for manually-downloaded
  primary sources.

---

## Techniques that work

### Cutting judgments into citable passages: what is the Court's and what is not (2026-10-05)

`src/lib/case-system/retrieval/decisionChunker.ts` makes the saved judgments
searchable. A judgment is mostly not quotable as law, and each of these was
found by looking at the output:

- **S.C.R. PDFs number paragraphs three ways**: "[28]" (from about 2005),
  a bare number on its own line at the inner margin, and -- on left-hand
  pages -- a bare number in the OUTER margin, past the French column, either
  alone or at the end of a text line. Keeping only the English column drops
  the outer-margin numbers, and one lost number folded the rest of Garland
  into one paragraph. `deriveDecisionText.ts` moves them into the English
  column; the chunker also accepts a small forward jump in the sequence.
- **Soft hyphens (U+00AD)** are embedded in some judgments (Sattva, and the
  SCC's HTML pages). Invisible, and they stop a quote matching.
- **Only the majority's reasons.** Split at each "The judgment of ... was
  delivered by" / "The reasons of ... were delivered by" / "The following are
  the reasons delivered by"; keep the set signed by the most judges. The
  majority's own heading can sit in the French column and be lost (Southcott):
  then the reasons from [1] are the majority's. A block whose first paragraph
  names its author "(dissenting)" is a dissent whatever its heading says
  (Honda [81], Pecore [77], Southcott [64]).
- **Not the courts below.** Inside the majority, sections headed Facts,
  Background, Judgments / Decisions Below, Judicial History, The Trial
  Decision are dropped. Machtinger's "II. Judgments Below" reports the Court
  of Appeal holding employees "limited to the benefits conferred by the Act"
  -- the holding the Supreme Court reversed.
- **Court of Appeal decisions** have no "delivered by" heading: reasons run
  from [1], headings are capitals at the margin (BACKGROUND, THE TRIAL
  DECISION), and a dissent starts at a line naming its author "(dissenting)".
- **Concurrences are left out** (Machtinger, McLachlin J.): a separate
  judge's reasoning is not the Court's. Queen v. Cognos is the hard case --
  La Forest J.'s three-judge block agrees with Iacobucci J., so the
  most-judges rule keeps La Forest J.'s short reasons and loses Iacobucci
  J.'s. Recorded rather than special-cased.

### Cutting e-Laws text into citable passages: what the structure really is (2026-10-05)

`src/lib/case-system/retrieval/corpusChunker.ts` cuts the corpus into
passages for meaning-based retrieval, each labelled with its provision. What
it took to make the label true, measured on all 206 vendored files:

- **Three section styles, one of them ambiguous.** "46 (1)  On application"
  (statutes), "1.03  (1)  The" (rules), and the older "3.  In any action"
  (Negligence Act, most regulations) -- which looks exactly like a numbered
  paragraph ("2.    The date a divorce is granted"). They differ by
  layout: a paragraph's text is aligned to a fixed column, so its number is
  followed by 3+ spaces; a section's by 2.
- **The first amendment-history citation after a section names it** when the
  section is unamended ("R.S.O. 1990, c. N.1, s. 3"). An amended section's
  history names the AMENDING act ("2009, c. 11, s. 35" after FLA s. 46 (1)),
  so history can confirm a section but not deny one -- unless it is a
  citation of the instrument's own chapter naming a different number, which
  means the candidate is a wrapped cross-reference ("20.10 (7).  O. Reg.
  258/98, r. 20.03." is the END of r. 20.03).
- **"Next number must be greater" fails greedily.** One stray accepted number
  blocked Insurance Act ss. 100-109 (sections 67-99 are repealed, so the gap
  is real) and Small Claims rr. 20.04-20.09. Use the heaviest increasing run
  of candidates instead, weighting history-confirmed ones.
- **Rule numbers sort by the two-digit subrule**: "24.1.01" is rule 24.1,
  subrule 1, and comes after "24.05"; "1.03.1" is rule 1, subrule 3.1.
- **A partly revoked section still starts on its revoked line**: civil
  "20.04  (1)  Revoked: ..." is followed by (2), the summary judgment test.
  Drop only lines where the WHOLE provision is gone.
- **Not-in-force replacements have no end marker.** After "Note: On a day to
  be named ... the following substituted: (See: 2025, c. 6, Sched. 6,
  s. 1 (1))" the replacement runs until the amending act's own citation
  reappears -- for a substituted subsection. A substituted PARAGRAPH carries
  no citation; it ends where the next paragraph starts. The "(See: ...)"
  reference itself can wrap onto the next line.
- Justice Laws (federal) text has no numbered-paragraph ambiguity
  (paragraphs are "(a)") and its history cites amending acts only.

The `test:corpus-retrieval` suite keeps each of these as a reference case.

### Courthouse addresses: the Superior Court's own location pages (2026-09-30)

`https://www.ontariocourts.ca/scj/court-locations/all-court-locations/` links
65 location pages (`/scj/locations/<slug>/`); the Fetch Decisions workflow
fetches them (ontariocourts.ca is an allowed host). Each page has the address
under `<h2 class="red-font">`, then Bootstrap tabs (`#ex1-tabs-N`) per court
type, each with a table of event / email / phone. Traps: nine small-claims-only
locations have no address under the heading, only inside the Small Claims tab;
the LAST tab pane on a page is followed by a `<script>`, not another pane, so
a pattern that stops only at the next pane misses it. **The Ontario Court of
Justice location list** (`/ocj/court-locations/`) is a search box over an
embedded `ontariocourtlocations = [...]` array of NAMES only. The per-location
pages (`/ocj/locations/<slug>/`) exist, but the address block on them sits
inside an HTML comment, so it is not reliably what the page displays. What is
clean: `/ocj/courthouse-email-addresses/` (58 courthouses by region, city,
email, some with separate criminal and family addresses). The directory uses
that and points to the ministry for addresses, as the page itself does.

### Writing the in-depth guides: what the independent read found (2026-09-30)

Ten guides (`src/lib/content-library/guides/`) were written from the corpus
only, then each paragraph was read against its cited provision by a second
reader. **84 of 322 paragraphs needed a fix, and almost none were misquotes**
(quotes are machine-checked). The errors were paraphrase that dropped a
condition or exception the source states: r. 61.04 (1.1) service exceptions,
r. 24 (5) child protection costs, r. 76.12.1 (2) applying only to actions
started on or after January 1, 2020, s. 5 (1) (a) (iv) "having regard to the
nature of the injury", "must be below" an income limit. Lesson: a verbatim-
quote check is necessary and nowhere near sufficient. Every paraphrase needs a
read against the provision, and the reader has to look for what is MISSING.

Source-format traps hit while writing them:
- e-Laws rule files use straight apostrophes; ontario.ca guide pages use
  curly ones. A quote of "party's" must match the file it came from.
- A line break inside a hyphenated word ("cross-\nexamine") collapses to
  "cross- examine"; reword rather than quote across it.
- Three Steps to Justice pages in the corpus were last reviewed on February
  23, 2017 (including the 20% wage-garnishment figure and "only a lawyer can
  represent you in Superior Court"); the guides state that date wherever they
  rely on one alone.

Second batch (family and civil guides, same day): 54 corrections in about 300
paragraphs, the same kind (dropped "unless the court orders otherwise", "in
itself", "at the time the application is made", scope clauses like "under
section 9 or 10"). Family-source traps:
- FLA s. 46 and CLRA s. 35 print the NOT-in-force 2025, c. 6 replacement text
  inline after a "Note: On a day to be named..." line, and para. 1 of s. 46 (3)
  / s. 35 (2) appears twice (old wording, then new). Quote only the first.
  Other not-in-force FLA provisions: ss. 10.1 (7), 56.1 (4), 59.4.1 (4).
- The Divorce Act file repeats each defined term ("court court , in respect
  of a province, means"); do not quote across the start of a definition.
- Which child support guidelines apply in an Ontario divorce still turns on
  the Divorce Act s. 2 (5) designation, which is not vendored; the Spousal
  Support Advisory Guidelines are not vendored either. The guides say so.

Not in the corpus, so the guides say so instead of covering it: duty counsel,
Family Law Information Centres, Legal Aid Ontario's services, requesting a
disability accommodation from a court, the Wages Act and Execution Act,
Family Law Rules 28-31 in detail, a civil test for setting aside default.

### The glossary comes from the definitions provisions (2026-09-30)

`npm run glossary:index` (`scripts/glossary/buildGlossary.ts`) reads only the
definitions provisions: Small Claims r. 1.02 (1), civil r. 1.03 (1), family
r. 2 (1), CJA s. 1 (1), Limitations Act s. 1, FLA ss. 1 (1), 4 (1), 17 and 29.
96 terms. Each provision starts at a line matched exactly ("1.02  (1)  In these
rules,") and ends at the next subsection marker or blank line; the French
equivalent in brackets after each definition is dropped. The same word is
often defined differently by different instruments ("court", "spouse",
"document", "property"), so a term keeps every definition with its pinpoint.
Words the site uses constantly but no instrument defines ("service", "noted
in default", "affidavit") are NOT in it: they would need a source that
defines them, and none of these provisions do.

### The glossary was rebuilt to explain words across all three courts (2026-10-13)

The definitions-provisions glossary above read "In the family rules, ..." for
most words, because the Family Law Rules have by far the longest definitions
list, and it carried Limitations Act environmental terms. Now
`glossaryEntries.json` is hand-written: the meaning that holds everywhere
first, then a note per court only where they differ, each statement resting on
a quote test:glossary finds word for word in `docs/sources/corpus`. The law's
definitions are still shown underneath; 13 defined terms are listed in
`removed` with a reason. Draft batches are checked with
`npm run glossary:check-batch <file>`; titles and links are filled by
`npm run glossary:sources`.

- **The Superior Court's "Steps to a Civil Case" page has a Glossary of Terms
  written for self-represented people** (`scj-steps-to-a-civil-case`, near the
  end). It is the best single source for everyday words (affidavit, costs,
  hearsay, without prejudice).
- **That same page still gives the pre-October-2025 Small Claims limit.** It is
  $50,000 (O. Reg. 626/00 s. 1 (1)). Settled for good on 2026-10-13: its
  passages are withheld by `superseded.json` ("phrase"), ontario.ca's "will
  increase from ..." notice is cut from its passage ("sentence"), every site
  citation of the limit is the regulation itself, and `test:small-claims-limit`
  fails if the old figure appears anywhere under src/ or app/.
- **Latin: no Ontario court publishes a glossary, and Ontario's rules and
  statutes define none.** The rules say "without notice", never "ex parte"
  (0 hits in all three rulebooks). Meanings come from other Canadian courts'
  own glossaries, vendored 2026-10-13: `fc-glossary` (Federal Court),
  `nb-courts-glossary`, `mb-courts-definitions`. Searched and NOT found in any
  official court or government glossary: res judicata, functus officio, bona
  fide, quantum meruit, inter alia, status quo. They stay out until a source is
  found (the BC Provincial Court glossary was checked through "Plea" only; the
  rest of the page did not load).
- `ontario.ca`, `ontariocourts.ca`, `justice.gc.ca` refuse the workspace
  proxy (403); new pages are vendored with the Vendor Sources workflow
  dispatched on the working branch (`gh api .../dispatches -f ref=<branch>`).

### Every form explained from the rule that names it (2026-09-30)

The explanation of a court form is in the regulation itself: the rule that
calls for "a defence (Form 9A)" says what Form 9A is for. `npm run forms:index`
(`scripts/forms/buildFormRuleIndex.ts`) reads each regulation's own TABLE OF
FORMS (the LAST "table of forms" heading in the file -- the first one is the
contents page) and quotes up to three provisions naming each form.

- **Coverage:** Small Claims 46/46 forms named in a rule, Family 144/144,
  Civil 236/240. The four civil forms no rule names by number are 4B, 59C,
  74B.1 and 74H; they are explained from their titles and say so.
- **Forms are named in lists**, not one at a time: "application (Form 8, 8A,
  8B, 8B.1 ...)", and **"Forms 64B to 64D" is a range** (64C included). A
  search for `Form 8A` alone finds only 118 of 144 family forms.
- **Rule numbers only go forward.** A numbered paragraph inside a rule ("1.1
  The notice of motion shall be in Form 37A." inside r. 68.01) looks exactly
  like a rule heading; the generator rejects a "rule number" that jumps
  backwards or more than six rules ahead.
- **Cutting a long sentence can cut the form number off** ("... immediate
  foreclosure (Form"). The quote window must contain the whole mention; the
  first version lost it in 14 quotes, and only the "names its form" check
  noticed.
- **Summaries** (`src/lib/content-library/forms/formSummaries.json`) were
  written from the title and quotes alone, then re-read independently against
  them: 32 of 430 corrected for detail the quote did not support ("bailiff",
  "sworn statement" for a statutory declaration, who signs). The suite can
  check numbers and advice words mechanically; it cannot check meaning, so a
  change to a summary needs the same re-read.
- **Not used as explanations:** the database's `purpose` column (the title
  again for every form), `court_forms`/`forms` (placeholder descriptions, no
  readers), `formKnowledgeBase.ts` (12 forms, unsourced). `src/lib/content-library/forms/formGuide.ts` is now
  the one place a form is explained.

### Court of Appeal for Ontario and SCC decisions: the Fetch Decisions workflow (2026-09-30)

**This closes the "no Ontario appellate law at all" gap recorded under Noting up.**
The Court of Appeal publishes its own decisions database at
`coadecisions.ontariocourts.ca` (Lexum/Decisia, the same software as
`decisions.scc-csc.ca`). The cloud workspace cannot reach it (the shell's proxy
refuses the CONNECT; WebFetch gets 403 on the Lexum pages, and asks for approval
on others). **GitHub's runners reach both, first time, HTTP 200.**

- **Run it:** dispatch **CourtSimplified Fetch Decisions**
  (`.github/workflows/courtsimplified-fetch-decisions.yml`) with a
  space-separated `urls` input:
  `POST .../actions/workflows/courtsimplified-fetch-decisions.yml/dispatches`,
  body `{"ref":"main","inputs":{"urls":"..."}}`. It publishes raw bytes plus
  extracted text (PDF via `pdftotext -layout`; HTML with links kept as
  `[LINK href]`) to `sources-vendor-decisions-<run>` (Vercel-excluded by
  `sources-vendor-*`). About a minute for 20 documents.
- **Allowed hosts only:** `coadecisions.ontariocourts.ca`,
  `decisions.scc-csc.ca`, `ontariocourts.ca`. The script refuses any URL
  containing `canlii`, whatever it looks like.
- **URL shapes (ONCA):** full text PDF `/coa/coa/en/{id}/1/document.do`;
  case page `/coa/coa/en/item/{id}/index.do` (cite this one as the
  `officialUrl`); **search is `/coa/en/d/s/index.do?cont=<query>&ref=&d=&p=&col=1&or=&iframe=true`**
  -- note ONE `coa`, not two. `/coa/coa/en/d/s/index.do` returns a JSON 404,
  which cost a run. SCC search: `/scc-csc/en/d/s/index.do?cont=...`. The RSS
  feed (`/coa/coa/en/rss.do`) and year pages (`/coa/coa/en/{year}/nav_date.do`)
  also work. Search results list `item/{id}` links with the citation and date,
  so a search run followed by a document run is the whole workflow.
- **Search result ids are not citations.** One file came back named after a
  case cited inside it (the first `ONCA` citation in the text): the file for
  item 17952 is Dawe v. The Equitable Life Insurance Company of Canada, 2019
  ONCA 512, not 2016 ONCA 79. Take the citation from the header.
- **Bilingual SCC judgments:** the English and French columns interleave line
  by line, so a quote longer than one line never matches the raw text. Keep the
  original and save a derived English-column copy beside it
  (`*.english.txt`: each line cut at the first run of 3+ spaces, lines that
  start in the right column dropped). Words hyphenated across lines
  ("cre-\nate") need joining before comparing.
- **What was fetched and read on 2026-09-30** (23 decisions, for how
  multi-part disputes divide between forums): the six cited are saved in
  `docs/sources/decisions/` and listed in `docs/sources/README.md`. Read and
  NOT used, with the reason, so nobody re-reads them for the same purpose:
  Spirleanu 2015 ONCA 187 (endorsement, rests on re-litigation); Kiselman v.
  Klerer 2022 ONCA 489 (former RTA ss. 87(1), 89(1), since repealed; footnote 3
  says the 2020 amendments may change the result -- the current RTA must be
  read before saying anything about landlord claims against former tenants);
  Schram 2025 ONCA 337 (single-judge extension motion); Partridge 2015 ONCA 836
  (fact-specific); Holland 2015 ONCA 762, Wood 2018 ONCA 758, Dawe 2019 ONCA
  512, Wigdor 2026 ONCA 572 (termination-clause and notice law, not forum --
  Wigdor paras. 30-31 and 91 are good general statements for a future
  termination-clause topic); Davis v. Amazon 2025 ONCA 421 (arbitration stay,
  merits expressly left open at para. 4); Kondaj 2026 ONCA 636 (footnote 1
  paraphrases ESA ss. 97-98; cite the statute instead); Strudwick 2016 ONCA 520
  (s. 46.1 damages follow Tribunal principles, paras. 55-60, not used yet);
  Kempf 2015 ONCA 114, Kovach 2010 ONCA 126, Rider 2007 ONCA 687 (not about
  Small Claims despite the search hit); Kelava 2021 ONCA 428 (Small Claims
  pleadings read liberally, para. 22; a union is sued by representation order,
  para. 37 -- the $35,000 figure at para. 15 is historical); Theberge-Lindsay
  2019 ONCA 550 (costs endorsement; cite r. 57.05(1) itself); Elkins 2023 ONCA
  789 (LTB own-use bad faith; purchaser named as a respondent, paras. 52, 60).
- **Still not found:** an appellate statement on splitting a claim to fit the
  Small Claims limit, a counterclaim above the limit, or several defendants in
  Small Claims. None of the six Small Claims search hits was about those. The
  rules (r. 6.02) and the Negligence Act s. 1 are cited instead.

### Amending (source law) regulations: capital `R` in the `.doc` id, and antiword needs `-m UTF-8.txt` (2026-12-29)

Found saving the January 1, 2027 court fee regulations (Job 1 of the owner's legal content fixes, 28 Dec 2026).

- **An amending regulation as made (not a consolidation) is `R<yy><number>_e.doc` with a CAPITAL R.**
  `https://www.ontario.ca/laws/docs/R26409_e.doc` (O. Reg. 409/26) fetches; `r26409_e.doc` is an **HTTP 403**. The
  same for `R26407_e.doc` and `R26408_e.doc`. The viewer page for a person to click is
  `https://www.ontario.ca/laws/regulation/r26409` (lowercase there). The consolidations stay
  `<yy><number>_e.doc` (`160332_e.doc`, `920293_e.doc`, `950417_e.doc`). All in `scripts/rules/corpusSources.ts`.
- **antiword wrote Latin-1 with no locale set, which reads back as U+FFFD for every accent and curly quote.**
  `scripts/rules/extractText.ts` now runs `antiword -m UTF-8.txt`; the six fee files saved 2026-12-29 have no U+FFFD.
  **36 other corpus files saved earlier still contain U+FFFD** and need saving again with the fix (owner's Job 4,
  with claims step 0); a match against them fails on any quote with an apostrophe or accent.
- **A consolidation saved before an amendment's day carries the amendment as a `Note:`** ("Note: On January 1, 2027,
  paragraph 15 of subsection 1 (2) of the Regulation is revoked and the following substituted: (See: O. Reg. 409/26,
  s. 1 (1))", then the new paragraph). The notes wrap over lines and use doubled spaces, so match them with `\s+`.
  The amending regulation itself is still the source to quote for the new amount (`courtFees.ts`).
- **The 2027 amendments also move the fee indexation**: each strikes out "2027" and substitutes "2030" (409/26 s. 4,
  407/26 s. 7, 408/26 s. 2), so no Consumer Price Index adjustment falls on January 1, 2027; the first is January 1,
  2030 (`latestScFeeIndexation`, test:fees-as-of).

### ontario.ca e-Laws pages are JS-rendered — use the `.doc` fallback instead

`ontario.ca/laws/statute/<id>` and `ontario.ca/laws/regulation/<id>` (the
e-Laws viewer) return an empty HTML shell to a direct, non-browser fetch —
confirmed directly, repeatedly, across sessions. The same statutory text is
also published as a static, non-JS `.doc` document at
`ontario.ca/laws/docs/<id>.doc`, on the same domain, which fetches cleanly.
This is not a workaround around the sourcing rule — it's the identical
statutory text, the same `ontario.ca` domain, just a fetchable rendering path.

**How to get the text out once fetched:** the `.doc` files are old-format
binary (OLE Compound Document), not modern `.docx`. `antiword <file>`
extracts plain text cleanly — confirmed available in this environment
(`/mingw64/bin/antiword`) and used directly, e.g. to pull Insurance Act
s.263's full text for commit `3bd2667`.

**The id-naming pattern is not fully consistent — don't assume, check what
actually resolves.** Confirmed real examples, most commonly `<2-digit
year><chapter letter><2-digit chapter number>_e.doc`:
- `90i08_e.doc` — Insurance Act, R.S.O. 1990, c. I.8
- `90d16_e.doc` — Dog Owners' Liability Act, R.S.O. 1990, c. D.16
- ~~`90n01_e.doc` — Negligence Act~~ — **WRONG, and this line contradicted the
  entry further down this same file.** `90n01_e.doc` is an **HTTP 403**; the
  Negligence Act resolves only as `elaws_statutes_90n01_e.doc`. Re-confirmed
  2026-09-26. See "the `elaws_statutes_` prefix cuts both ways" below.
- `90s01_e.doc` — Sale of Goods Act, R.S.O. 1990, c. S.1
- `90l12_e.doc` — Libel and Slander Act, R.S.O. 1990, c. L.12
- `98c19_e.doc` — Condominium Act, 1998, S.O. 1998, c. 19

### Four more id rules, from resolving 27 statutes in one pass (2026-09-26)

26 of 27 resolved. Everything below was established by fetching the document and
reading its own title and citation, which is the only method that works.

**1. S.O. statutes use BOTH forms. There is no rule.** `98c19` (Condominium Act,
1998) uses `<yy>c<chapter>`, but these use the chapter-LETTER form, exactly like
an R.S.O. statute:

| File | Statute |
|---|---|
| `00p04_e.doc` | Parental Responsibility Act, 2000, S.O. 2000, c. 4 |
| `06r17_e.doc` | Residential Tenancies Act, 2006, S.O. 2006, c. 17 |
| `02m30_e.doc` | Motor Vehicle Dealers Act, 2002, S.O. 2002, c. 30, Sched. B |

Try both spellings; neither is the default.

**2. THE SCHEDULE TRAP — the one that can put the wrong Act in a citation.**
Several statutes share a chapter and are published as separate schedule
documents. The bare chapter id returns whichever schedule e-Laws treats as
primary, **with HTTP 200 and a valid consolidation header**, so nothing looks
wrong:

| File | What it actually is |
|---|---|
| `02c30_e.doc` | Consumer Protection Act, 2002 — **Schedule A** |
| `02m30_e.doc` | Motor Vehicle Dealers Act, 2002 — **Schedule B**, same chapter |

A profile meaning to cite the dealer statute that derived `02c30` would quote the
consumer statute instead and pass every check. **Put the schedule marker in
`mustContain` for any schedule statute.**

**3. The schedule suffix is a SEQUENCE POSITION, not the schedule number.** The
Crown Liability and Proceedings Act, 2019 is S.O. 2019, c. 7, **Schedule 17**, and
lives at **`19c07c_e.doc`**. Deriving `19c07s17` finds nothing. Sweeping suffixes
`a`–`t` found it at `c`, alongside `19c07` (Cannabis Taxation Coordination Act,
2019) and `19c07b` (Combative Sports Act, 2019).

**4. An id can be frozen at a statute's FORMER name.** The Ontario Career
Colleges Act, 2005 is at **`05p28_e.doc`** — `p` for *Private* Career Colleges
Act, 2005, its name when the file was created. `05o28` does not exist. So when a
statute has been renamed, try the old name's letter.

### RUN `rules:check` BEFORE `rules:fetch`, never after — the wrong order destroys the evidence (2026-09-26)

`rules:fetch` re-fetches every source and overwrites the vendored copy.
`rules:check` re-fetches and diffs against the vendored copy. So running fetch
first **silently absorbs any drift**, and the check that follows reports
"No source changed" — truthfully, because by then nothing does.

That happened here. Adding 26 sources meant a full `rules:fetch`, which quietly
updated `ontario-file-small-claims-online.txt` along with everything else.
`rules:check` then reported all 49 sources unchanged. The drift was only found by
diffing the manifest's `sha256` values against the previous commit:

```
git show HEAD:docs/sources/corpus/manifest.json     # compare sha256 per id
```

**So: `npm run rules:check` first, read it, then `rules:fetch`.** And after any
fetch, diff the manifest against `HEAD` — that is the only record of what moved.
What drifted this time mattered (see below), which is how the gap was noticed at
all rather than by design.

### Provincial court offices are closed 30 September 2026, and the deadline engine does not know it (2026-09-26)

The drift above was this, newly added to
`https://www.ontario.ca/page/file-small-claims-court-documents-online` (now
vendored, so it is citable):

> Provincial court offices will be closed on Wednesday, September 30, 2026 in
> honour of the National Day for Truth and Reconciliation. The ministry's online
> filing services will remain available 24 hours a day, 7 days a week, including
> on September 30, 2026. However, any documents submitted that day through the
> ministry's online portals or by email, will be marked as filed/issued on the
> next business day, October 1, 2026.

**The engine is right and still incomplete.** 30 September is not in
`deadlines/holidays.ts`, and it should not be: r. 1.02 does not name it and it is
not an Ontario statutory holiday. The engine models *holidays that extend a
deadline*. This is a different thing — **a day the counter is shut** — and the
two are not the same:

- A deadline computed as falling on 30 September 2026 is, on the rules, a valid
  date. The engine will say so.
- The office is closed, and a filing made online that day is **stamped 1 October**.

So someone told "your deadline is 30 September" who files that day may hold a
document stamped after their deadline. **This is a real gap, live in the same week
it was found, and it is recorded rather than fixed** — closing it means modelling
court-office closures as their own concept, separate from r. 1.02 holidays, which
is a design decision and not a patch. See `docs/ACCURACY_ENGINE.md`.

The general lesson is bigger than one date: **the holiday list answers "does the
clock move?", and nothing in the system yet answers "is the counter open?"**

### Negative finding: the Towing and Storage Safety and Enforcement Act, 2021 has no fetchable e-Laws `.doc` (2026-09-26)

Tried and all absent: `21t04`, `21t01`–`21t08`, `21c04`, `21c4`,
`elaws_statutes_21t04`, schedule suffixes `a`–`t`, and numeric suffixes `s1`–`s20`.
`https://www.ontario.ca/page/towing-and-storage-industry-oversight` is also a 404.

**Don't re-run that sweep.** For towing and vehicle-storage content, the
Consumer Protection Act, 2002 and the **Repair and Storage Liens Act** are
vendored and do cover the lien-and-charges questions users actually ask. The
towing-specific statute is recorded as a content gap rather than written from
memory.

### A version suffix (`_eV006`, `_ev005`, `_eV015`) means a HISTORICAL snapshot — not the current law

**Correction (Session 46), and the most consequential one recorded in this
file so far.** This entry previously listed three "filename pattern
exceptions" — `90o02_eV006.doc`, `elaws_statutes_90c43_ev005.doc`,
`02l24_eV015.doc` — as though the version suffix were a harmless naming
quirk. It isn't. **A `_eV<nnn>`/`_ev<nnn>` suffix identifies a frozen
historical consolidation of that statute**, and the document itself says so
in its own header. All three were being cited as if they were current law.
Checked directly:

| Cited URL | What it actually is |
|---|---|
| `90o02_eV006.doc` | "HISTORICAL VERSION FOR THE PERIOD DECEMBER 8, 2020 TO JANUARY 28, 2021" |
| `elaws_statutes_90c43_ev005.doc` | "HISTORICAL VERSION FOR THE PERIOD JUNE 22, 2006 TO OCTOBER 18, 2006" |
| `02l24_eV015.doc` | "HISTORICAL VERSION FOR THE PERIOD JUNE 4, 2015 TO MARCH 7, 2016" |

**The current consolidation is the plain `_e.doc` form** — its header reads
"CONSOLIDATION PERIOD: FROM <date> TO THE E-LAWS CURRENCY DATE" instead:
`90o02_e.doc` (from 2021-01-29), `90c43_e.doc` (from 2025-12-11 — note this
is a *different filename* from the `elaws_statutes_`-prefixed one, which is
its own separate, older-consolidation document), `02l24_e.doc` (from
2024-12-04).

**This produced a real error, not a hypothetical one.** The Occupiers'
Liability Act snapshot predated s.6.1 by seven weeks — it carries that
section marked "not in force," when s.6.1 has been in force since
2021-01-29. s.6.1 imposes a **60-day written notice requirement** for
personal injury caused by snow or ice, and no action may be brought without
it. The slip-and-fall claim type — whose own signals are almost entirely
snow/ice fact patterns — told users only about the ordinary 2-year
limitation period, because the cited version of the Act did not contain the
60-day rule. Fixed in the same session this note was written; the other two
were checked provision-by-provision against their current text and their
cited propositions happened to be unchanged, so those were URL-only fixes.

**The `elaws_statutes_` PREFIX is not itself a historical marker — only the
`_eV<nnn>` SUFFIX is.** Clarified 2026-09-13, because the entry above reads as
though the prefixed form were suspect and it is not. Checked directly:

| Form | Result |
|---|---|
| `elaws_statutes_90n01_e.doc` | **HTTP 200**, header "CONSOLIDATION PERIOD: FROM JANUARY 1, 2004 TO THE E-LAWS CURRENCY DATE" — **current** |
| `90n01_e.doc` | **HTTP 403** — does not exist |

For the Negligence Act the prefixed form is the *only* one that resolves, and it
is the current consolidation. Its 2004 start date looks alarming and is correct:
the Act's last amendment was 2002, c. 24, Sched. B, s. 25. What made
`elaws_statutes_90c43_ev005.doc` historical was the `_ev005`, not the prefix.

**Practical rule:** always open the fetched `.doc` and read its first
header line before citing from it. "CONSOLIDATION PERIOD ... TO THE E-LAWS
CURRENCY DATE" means current; "HISTORICAL VERSION FOR THE PERIOD ..." means
you are reading law as it stood on a past date, and anything enacted since
is either missing or marked "not in force." Treat any filename carrying a
version suffix as historical until that header proves otherwise. The plain
`_e.doc` form is the one to cite; treat the rest of the filename pattern as
a starting guess to try, not a template to construct blindly.

### CJA s.23(1.1) — leave IS required to start a within-jurisdiction claim in the Superior Court. CONFIRMED, not a rumour

Recorded because it entered the register as *"secondhand and unsourced — verify against the CJA before acting"* (from an Annual Practice extraction), and a future session should not have to re-verify it from scratch.

**Confirmed directly** (Session 48) against `ontario.ca/laws/docs/90c43_e.doc`, consolidation from 2025-12-11:

> **s.23(1.1)** — "An action that is within the Small Claims Court's jurisdiction shall not, despite subsection 11 (2), be commenced in the Superior Court of Justice except with leave of the Superior Court of Justice as provided in the rules of court."

Added by **2023, c. 12, Sched. 3, s. 1**, and the Act's own section-amendments table gives the in-force date as **01/07/2024** — exactly as the secondhand report claimed, including the date. The statute is the *Strengthening Safety and Modernizing Justice Act, 2023*.

**The exception matters as much as the rule. s.23(1.2):** the restriction does not apply to a counterclaim, crossclaim, or third or subsequent party claim where the main action was already commenced in the Superior Court.

**What it means for content:** a claim under $50,000 is *not* a free election between Small Claims and the Superior Court. Note what s.23(1.1) displaces — s.11(2), the Superior Court's inherent "all the jurisdiction, power and authority historically exercised by courts of common law and equity." That is why the subsection is phrased "despite subsection 11 (2)".

**Checked and found clean:** `courtPathClassifier.ts` does not mention the Superior Court at all, and the two places that route users there (`sc-route-exceeds-jurisdiction-superior-court`, and `sc-topic-monetary-limit`'s "if a claim is worth more than that") both concern claims *over* the limit, which s.23(1.1) does not touch. **So nothing asserted a free election — the defect was omission, not error.** Now stated in `sc-topic-monetary-limit`.

### Limitations Act, 2002 — two provisions worth knowing before re-deriving them

Read directly (`ontario.ca/laws/docs/02l24_e.doc`, extracted with
antiword) while sourcing the "personal loan between individuals" claim type
(commit — see git log for the claim-type addition following this note).
Both are narrow, precise, and easy to re-find by accident rather than by
design if a future session doesn't know to look for them:

- **s.5(3)-(4), demand obligations:** for a debt with no fixed repayment
  date (repayable "on demand" — common for informal personal loans, but not
  unique to them), the 2-year limitation clock starts on the first day the
  debtor fails to pay **after a demand is made**, not on the day the debt
  arose. Only applies to demand obligations created on or after
  **January 1, 2004**.
- **s.13(1)/(10)/(11), acknowledgment and part payment:** a **written,
  signed** acknowledgment of a liquidated-sum debt, or a **partial
  payment**, is treated as restarting the limitation clock from that date.
  An oral acknowledgment alone, with no signed writing and no payment, does
  **not** have this effect.

Both are general Limitations Act rules, not loan-specific — worth checking
before re-deriving the limitation period from scratch for any other
debt-shaped claim type (unpaid invoices, NSF cheques, anything where a
partial payment or an informal "I'll pay you back" is a realistic fact
pattern).

**Update (Session 46): the regulation `.doc` fallback DOES exist and works.**
`ontario.ca/laws/docs/980258_e.doc` returns the full Rules of the Small
Claims Court (O. Reg. 258/98), current consolidation ("FROM OCTOBER 14, 2025
TO THE E-LAWS CURRENCY DATE," including the O. Reg. 3/25 amendments), and
extracts cleanly with antiword exactly like a statute `.doc`. It is now
cited in `claimTypes.ts` (r. 20.05, enforcement of an order for delivery of
personal property). So the same `<id>_e.doc` convention that works for
statutes works for regulations too — the paragraph below was written before
anyone tried it. Same version-suffix caution applies: check the header line.

Regulation-level e-Laws pages (`ontario.ca/laws/regulation/<id>`, e.g. O. Reg.
258/98's `980258`) have the same JS-shell problem — verified as SOURCED at the
regulation-as-a-whole level (`docs/PROCEDURAL_RULES_INVENTORY.md` §5), but a
`.doc` fallback for a *regulation* (as opposed to a statute) hadn't actually
been located and used by any citation in this codebase yet — don't assume the
same `<id>_e.doc` pattern works there without checking.

### Five regulations added after the law exam; one refused (2026-10-07)

The first law exam run named laws the library lacked. Fetched through the
Vendor Sources workflow (run 37665975777) from ontario.ca e-Laws `.doc` files:
O. Reg. 516/06 (RTA general), O. Reg. 285/01 (ESA exemptions and special
rules), O. Reg. 54/95 (SLRA preferential share: $350,000 for deaths on or after
March 1, 2021), O. Reg. 461/96 (court proceedings for car accidents: the
"permanent serious impairment" definition), and the Statutory Powers Procedure
Act. e-Laws regulation files follow `docs/<YY><NNNN>_e.doc`, e.g. O. Reg.
516/06 is `060516_e.doc`.

**Refused: O. Reg. 74/95** (the Collection and Debt Settlement Services Act
general regulation) at `950074_e.doc` returned HTTP 403 from the runner, where
the other five worked. Not yet known whether the number or the URL is wrong.
Until it is fetched, nothing about collection agencies' contact limits may be
stated from the regulation; the Consumer Protection Ontario guide is the only
saved source.

### CanLII: the Terms of Use, the API key, and decisions people upload — the rules (2026-10-07)

**Read this before touching anything that names CanLII.** CanLII approved the
site for an API key (metadata only) in October 2026. Its Terms of Use (2026
version) set the rules below. The clauses are recorded as the site owner read
them to us on 2026-10-07; they were **not** re-fetched here, because the site
never fetches canlii.org, by any means — not even its terms page. Re-read the
Terms in a browser before relying on any wording here.

| Terms | What it says (as recorded) | What the code does |
|---|---|---|
| s. 4.2 | Decisions may be copied, printed and used free of charge, **provided CanLII is identified as the source** | Every display of an uploaded decision renders `DecisionAttribution`, which always begins "Source: CanLII" with the case name and citation the person entered or confirmed (`courtDecision.ts`). The source is written by code, not stored, so it cannot be blanked |
| s. 5.1 | Prohibited: masking the source; **systematic downloading**, including by programs or by people hired to download by hand; storing, reproducing or using decisions for purposes other than the user's own legal research | The site never fetches decision text. A person downloads a decision themselves and uploads it to their own case, one file at a time. It never enters the shared library, the corpus index, the research step, source requests, evals, fixtures, logs, or anyone else's case. Nothing asks or nudges anyone to download in bulk or for others. The API's per-court **list** endpoint is not allowed |
| s. 4.3 | Courts may add their own conditions (publication bans, anonymised names) | AI help never fills in initials, guesses a redacted name, or connects a decision to real people (`namesNotInDecision`) |
| Preamble | Privacy concerns about third parties indexing decisions | Uploaded decisions are private to their case and never indexed |

**The CanLII API (metadata only).** Read from CanLII's own documentation,
`github.com/canlii/API_documentation`, file `EN.md`, cloned with `git` on
2026-10-07 (WebFetch was blocked for that page in an earlier session; the git
clone works). Base `https://api.canlii.org/v1/`, HTTPS only, answers over 10MB
refused. The three endpoints the site uses, and only these
(`isAllowedApiPath` in `src/lib/canlii/canliiCore.ts`):

- `caseBrowse/{lang}/?api_key=` → `{ caseDatabases: [{ databaseId, jurisdiction, name }] }` — the courts and their ids;
- `caseBrowse/{lang}/{databaseId}/{caseId}/?api_key=` → `{ databaseId, caseId, url, title, citation, language, docketNumber, decisionDate, keywords, concatenatedId }`. The `url` comes back as `http://canlii.ca/t/...`; it is rewritten to `https`. It is a link for a person to click, never fetched;
- `caseCitator/en/{databaseId}/{caseId}/citingCases?api_key=` → `{ citingCases: [{ databaseId, caseId: { en }, title, citation }] }`. The citator is English only. Also documented: `citedCases`, `citedLegislations` (not used).

Documented ids: `2008scc9` in `csc-scc`, `2014onca925` in `onca`,
`1999canlii1527`. A neutral citation maps to `{year}{court}{number}`; the SCC's
database is `csc-scc`. A report citation (`[1999] 1 S.C.R. 201`) has no CanLII
id to look up. Also documented but **deliberately not used**: the per-court list
`caseBrowse/{lang}/{databaseId}/?offset=&resultCount=` (up to 10,000 at a time)
— that is bulk listing.

**Limits.** The documentation gives no rate limit, so ours, in code: one
request at a time, at least 500 ms between starts (two a second), and a daily
cap of 4,000 — well short of the 5,000 our key allows. Enforced in each server
process and across all of them by one database lease (`canlii_acquire`,
migration `20261007090000`), because Vercel runs several copies. Every answer
is cached in `canlii_cache` (metadata 30 days, citator 7, "not found" 1).
Answers already in the cache are served free; a lookup that would reach CanLII
first counts against the person's own allowance (30 a day,
`canlii_user_allow`), so no single account can spend the day's cap or use our
key to collect metadata in bulk. A person's own decision is looked up from its
saved citation, not while they type. The lease functions are run (not just
read) by `test:rls-matrix`. With
no `CANLII_API_KEY`, or the API down or out of quota, every lookup answers
nothing at once and the site works as before.

**Being cited is not being upheld.** The citator says which later decisions
cite a case. That is a pointer to read them, never a statement that the case
is still good law; the screen says so.

**Checking our own library's citations.** `npm run canlii:check-citations`
(manual; needs the key and the migration) looks up every decision in
`scripts/retrieval/decisionSources.ts` and reports any citation CanLII does not
know or titles differently.

**Every URL fetcher refuses CanLII.** `refuseCanliiContent(url)` is called
before any script fetches a URL taken from data (`fetchCorpus.ts`,
`checkCorpus.ts`, `fetchOfficialFormLinks.ts`, `probeOfficialForms.ts`);
`fetchDecisionPages.sh` refuses any URL containing `canlii`. `test:canlii`
fails if a new fetcher does neither.

### CanLII (and Ontario court decisions) block automated fetching — the `docs/sources/` manual-download route

**Correction (Session 40):** this section originally said the Supreme Court
of Canada's own site also blocks automated fetching, the same as CanLII.
That was wrong — see "The Supreme Court of Canada's own site is directly
fetchable" below, confirmed directly this session. What's actually true:
**CanLII** (`canlii.org`) blocks automated fetching outright — a live
`WebFetch` against a `canlii.org` URL will not work — and so, as far as
every attempt this codebase has made so far, does `canlii.org`-hosted access
to **Ontario court decisions** specifically (Ferguson v. Birchmount, below,
confirmed HTTP 403). This does **not** mean CanLII can't be cited:
`canlii.org` is already an allowed citation domain
(`verifyIntakeCoverage.ts`'s `ALLOWED_SOURCE_DOMAINS`), and a case's live
CanLII URL is the right thing to put in a citation's `officialUrl` for a
user to actually visit. What CLAUDE.md section 2's `docs/sources/` route
solves is a different, narrower problem: satisfying "actually retrieved and
read" for a source this tool can't fetch live, not "cited from a domain
this tool can reach."

**The actual mechanic** (confirmed by reading how the one real example does
it, `Mustapha v. Culligan, 2008 SCC 27`, sourced for commit `e77d9c6`):
1. Manually download the decision (a human, or a session with a working
   fetch path other than this tool) and save it under `docs/sources/` as a
   file.
2. Add an entry to `docs/sources/README.md` recording what it is, its
   neutral citation, the URL it came from, and the date downloaded.
3. Read the local file directly (this tool's `Read` handles PDFs) — that
   read satisfies "retrieved and read" the same way a live fetch does.
4. The citation's `officialUrl` in the actual content file (`claimTypes.ts`/
   `educationTopics.ts`) still points to the **live** `canlii.org` URL, not
   to the local `docs/sources/` path — no citation in this codebase
   currently uses a `docs/sources/`-prefixed `officialUrl`.
   `verifyIntakeCoverage.ts`'s `isResolvableSourceUrl()` does special-case a
   value starting with `docs/sources/` (checking the file exists on disk
   instead of parsing it as a URL) for a source with no live public page at
   all — that path exists in the verification script but isn't exercised by
   any citation yet, so don't assume it's the normal route; for CanLII, the
   live URL is what actually gets cited.

### The Supreme Court of Canada's own site is directly fetchable — no `docs/sources/` detour needed

Confirmed directly this session (Session 40), not taken on trust: **`decisions.scc-csc.ca`**, the SCC's own official decisions database, is reachable and serves full judgment text. Verified by retrieving **Clements v. Clements, 2012 SCC 32** in full — paragraphs `[1]` through `[63]`, majority and dissent both present, matching the real, known structure of that judgment — and by confirming (via search, resolving to a real `decisions.scc-csc.ca` URL for each) that the same site also holds Garland v. Consumers' Gas, Kerr v. Baranow, C.M. Callow Inc. v. Zollinger, Pecore v. Pecore, and Bhasin v. Hrynew. This means an SCC judgment needs **no manual download and no `docs/sources/` entry at all** — fetch and cite it live, the same as an ontario.ca statute. Only CanLII/Ontario-court-decision access (above) needs the `docs/sources/` workaround.

**Two things worth knowing precisely before relying on this:**

- **This session's own `WebFetch` tool got HTTP 403 from `decisions.scc-csc.ca` on every attempt** (three different URL variations tried). The site itself is NOT blocking automated access, though — a direct HTTP request via `curl` with an ordinary browser User-Agent string returned HTTP 200 and the real document every time. If `WebFetch` alone returns 403 here, that's this tool's own infrastructure, not proof the source is unreachable — try a direct fetch (e.g. `curl -A "Mozilla/5.0 ..." <url>`) before concluding it's blocked.
- **The URL shape is `/scc-csc/scc-csc/en/item/{id}/index.do` (a case-overview page) and `/scc-csc/scc-csc/en/{id}/1/document.do` (the full judgment).** `{id}` is an internal, non-sequential number (Clements was `9992`; Pecore, `2355`; Kerr v. Baranow, `7922`; Bhasin, `14438`; Callow, `18613`) with **no derivable relationship to the case name, SCC number, or year** — it cannot be guessed or constructed, only found by searching for the case name first and reading off the real URL. Same discipline the e-Laws `.doc`-filename entry above already warns about, for the same underlying reason: don't construct a citation URL from a pattern without confirming the fetch actually returned the right document. **Correction (Session 41):** this entry originally also listed Garland v. Consumers' Gas at id `1660` as a confirmed example — that id is wrong; it resolves to a different, earlier 1998 SCC decision in the same litigation, not 2004 SCC 25. The correct id for 2004 SCC 25 is `2138`, found only by searching with the year/citation added. See `docs/sources/README.md`'s Garland entry for the full story — left here as the canonical illustration of why an id must always be verified against the fetched document's own text, not trusted from a single search result.
- **`document.do` serves a PDF, not an HTML page** — `pdftotext` (already used for Mustapha) extracts it cleanly; a tool expecting HTML will mishandle it.
- **Judgments render bilingually, English and French, both under the same paragraph numbers** — a plain top-to-bottom text extraction produces a full English pass followed by a full French pass of the same paragraph range (consistent with a two-column source layout), not one language throughout. Concretely: searching extracted text for `[3]` returns **two different paragraph 3's**, one in each language. Quote carefully — it's easy to pull a French sentence into an English-language citation, or vice versa, if the extraction isn't checked for which block you're actually reading from.

### Older SCC judgments (pre-digital, scanned) have no PDF text layer — use the HTML case page instead of `pdftotext`

Confirmed directly (Session 42, a 22-case bulk retrieval — see `docs/sources/README.md`): older SCC decisions (roughly pre-1996-2000, before the Court's digital-native publishing era) are served at `document.do` as **scanned page images with no embedded text layer** — `pdftotext` returns nothing at all, not an error, not garbled text, just empty output. This happened for 6 of 22 cases in one retrieval pass (Waldick v. Malcolm, 1991; Myers v. Peel County Board of Education, 1981; Queen v. Cognos Inc., 1993; Red Deer College v. Michaels, 1976; Machtinger v. HOJ Industries, 1992; Hill v. Church of Scientology, 1995) — common enough to expect routinely for anything from that era, not a one-off.

**No OCR or PDF-rendering tool (`pdfimages`, `pdftoppm`, `tesseract`, ImageMagick) was available in this environment** to extract or visually inspect these scanned pages directly.

**The fix, confirmed working for all 6 cases above:** fetch the case's own overview page with `?iframe=true` appended — `https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/{id}/index.do?iframe=true` (same `{id}` as the PDF) — via the same `curl` + browser User-Agent approach. This returns an HTML page with the **full judgment text embedded directly in the markup** (`<p class="MsoNormal">`/`<p class="Para">` paragraphs), independent of whether the PDF has a text layer. Strip tags (`sed -e 's/<[^>]*>//g'` or equivalent) and read it directly — this is a genuine, complete read of the judgment, not a summary or metadata page; confirmed by finding real substantive paragraph content (party names, facts, holdings), not just the `<title>` tag, for all 6 cases. **One caution learned while doing this:** a crude tag-strip can jumble paragraph order relative to other on-page elements (a "cited by" list, navigation), which briefly looked like two of these cases had resolved to the wrong party names before closer reading showed they were just other parties/co-appellants named correctly within the same real case — don't conclude a wrong-case match from a single out-of-context name; check the surrounding paragraph.

### SCC decisions before 2001 have no neutral citation — expect an S.C.R. citation only

The Supreme Court's neutral-citation system ("20XX SCC ##") only started in 2001 — confirmed directly across the Session 42 bulk retrieval: 7 of 22 cases (Ryan v. Victoria (City), 1999; Waldick v. Malcolm, 1991; Myers v. Peel County Board of Education, 1981; Queen v. Cognos Inc., 1993; Red Deer College v. Michaels, 1976; Machtinger v. HOJ Industries, 1992; Hill v. Church of Scientology, 1995) genuinely have no "SCC ##" number anywhere in the judgment — their only real citation is the S.C.R. volume/page (e.g. `[1991] 2 S.C.R. 456`). Don't search for or invent an SCC number for an older case; check the judgment text itself (or its absence) before assuming one exists. `docs/sources/README.md`'s naming convention now accounts for this: `<case-name>-<year>-<volume>-SCR-<page>.pdf` for a case with no neutral citation, `<case-name>-<year>-SCC-<number>.pdf` for one that has it.

### Read the section the entry claims, not the page that summarizes it — the limits live in the statute

The Session 46 audit-fix pass re-sourced a dozen entries that had been written from an ontario.ca overview page. In **every single case** where the primary source was read instead, the statute or regulation contained a material limit, condition or exception the overview page omitted. Not one entry came back unchanged. A representative sample:

- **Used-vehicle non-disclosure.** The overview page describes a "90-day cancellation right." O. Reg. 333/08 s.50(5) runs those 90 days from when the buyer **actually received the vehicle**, not from discovery — and s.50(1) confines the whole regime to sales by a **registered** dealer to a non-dealer. Neither limit is on the page.
- **Consumer Protection Act misrepresentation.** The page says giving "false information" is illegal. s.14(1) is "false, **misleading or deceptive**," and s.14(2) lists 17 examples — para. 14 (exaggeration, innuendo, ambiguity, or failing to state a material fact) is the one that actually carries the other two prongs.
- **CPA withdrawal.** The page says "withdraw within 1 year." s.18 gives rescission **plus any remedy available in law including damages**, a fallback measure where rescission has become impossible, and notice mechanics (any wording, any delivery method, deemed given when sent).
- **Condominium lien priority.** s.86's priority is **conditional on notice** to every registered encumbrancer; without it the lien loses priority, and late notice preserves it for only three months of arrears. An entry written from a summary had the priority rule and none of the condition.
- **Wrongful dismissal.** ESA s.97(2) bars a civil wrongful-dismissal action once an ESA complaint for termination or severance pay is filed (s.97(4): two weeks to withdraw). That is a trap with permanent consequences and it is not on the ESA guide pages.

**The pattern to expect:** government overview pages are written to describe the *typical* case and systematically omit scope fences, trigger conditions, and election/waiver traps. Those omissions are exactly what an entry needs, because a user whose situation is atypical is the one at risk. An ontario.ca page is fine for orienting yourself; it is not fine as the only source for an element that states a rule. When an entry states a legal rule, go to the statute, regulation or judgment and read the section.

### A non-obvious corollary: read the sections *around* the one you came for

Several of the most useful additions in that pass were provisions nobody had gone looking for, found because the surrounding text was on screen: Libel and Slander Act **s.8(1)** (a newspaper defendant loses the benefit of the shortened ss.5-6 deadlines unless proprietor and publisher are named) was found while reading s.7; **ESA s.97(2)** was found while reading s.8(1)'s "subject to section 97"; Waldick's **s.4(1) volenti** holding was found while reading its s.3(1) duty analysis. Cross-references (`subject to section X`, `despite section Y`) are the cheapest leads available — follow them before closing the document.

### Search the codebase before building on a claimed-existing feature

`docs/COURTHOUSE_TRACKING_DESIGN.md` was scoped as "pairing with the 'Find
your courthouse' link just added" — a grep for `courthouse`, `court-location`,
`ocj/court`, and `ontariocourts.ca/ocj` across the whole repo found no such
link anywhere. Cheap to check, expensive to design around a feature that
doesn't exist. Worth doing before any task premised on "the X that already
exists" — the premise itself is sometimes the thing to verify first.

---

### Family law sources — what retrieves, and how (verified 2026-09-13)

**Ontario statutes and rules: the existing `.doc` route works, all current.**
Fetched, `antiword`-extracted and read:

| id | What | Consolidation |
|---|---|---|
| `990114_e.doc` | **O. Reg. 114/99, Family Law Rules** (header reads "Courts of Justice Act" — it is the parent Act, this *is* the Rules) | from 2026-05-01 |
| `90f03_e.doc` | Family Law Act | from 2026-05-01 |
| `90c12_e.doc` | Children's Law Reform Act | from 2025-12-11 |
| `90c43_e.doc` | Courts of Justice Act | from 2025-12-11 |
| `17c14_e.doc` | **Child, Youth and Family Services Act, 2017** — added 2026-09-13. Note the id drops the schedule: the Act is S.O. 2017, c. 14, **Sched. 1**, but `17c14s1_e.doc` returns **HTTP 403**. Use the bare `17c14`. | retrieved 2026-09-13 |
| `970391_e.doc` | **Child Support Guidelines (Ontario), O. Reg. 391/97** — added 2026-09-13. The provincial table regulation, distinct from the federal SOR/97-175. | from 2024-07-26 |
| `000626_e.doc` | **O. Reg. 626/00 (Courts of Justice Act)** — added 2026-09-13. **Where the $50,000 Small Claims limit actually lives.** CJA s. 23 (1) says only "the prescribed amount"; s. 1 (1) of this regulation is what prescribes $50,000, and s. 1 (2) caps what a deputy judge may preside over at the same figure. Anything in the codebase citing `90c43_e.doc` for the *number* is citing the wrong half of the pair — see OUTSTANDING_ISSUES.md section 13 (a). The amount has been amended repeatedly (O. Reg. 439/08, 343/19, 42/25), so re-check it rather than trusting a remembered figure. | from 2025-10-01 |

**Two Ontario family statutes print NOT-YET-IN-FORCE text inline, and it is easy
to cite by mistake.** `90f03_e.doc` s. 46(1)–(2) and `90c12_e.doc` s. 35(1)–(2)
(restraining orders) each show the in-force provision immediately followed by a
block beginning *"Note: On a day to be named by order of the Lieutenant Governor
in Council, subsection … is repealed and the following substituted"* — then the
replacement text, which reads exactly like ordinary statutory text. Both point at
2025, c. 6 (Sched. 6 for the FLA, Sched. 2 for the CLRA) and would broaden who
may apply. This is a different trap from the historical-version one above: the
document header says CONSOLIDATION PERIOD and is current, but individual sections
still carry future law. **Grep for "On a day to be named" in any e-Laws `.doc`
before quoting a section from it.**

**Federal sources: the e-Laws technique does NOT apply, and a different one does.** `laws-lois.justice.gc.ca/eng/acts/<id>/FullText.html` returns real, parseable HTML to a plain fetch — no JS shell, no `.doc` detour. Verified:

- **Divorce Act** — `acts/D-3.4/FullText.html`, HTTP 200, *current to 2026-07-21*.
- **Federal Child Support Guidelines** — `regulations/SOR-97-175/FullText.html`, HTTP 200, *current to 2026-07-21*.

**The child support TABLES are not in the Guidelines' FullText.** `SCHEDULE I — Federal Child Support Tables` appears there as a **heading only**. The table data lives on the paginated view: **`regulations/SOR-97-175/page-5.html`** carries the Ontario table, retrieved and read.

**The table is a formula, not a lookup cell.** Its real columns are `From | To | Basic Amount | Plus (%) | Of Income Over` — e.g. income 17,000–17,999 for one child gives *Basic Amount 95, plus 1.14% of income over 17,000*. Anyone assuming "find the row, read the number" is wrong about the source.

**Spousal Support Advisory Guidelines** — `justice.gc.ca/eng/rp-pr/fl-lf/spousal-epoux/spag/p1.html` (HTTP 200). Note the path: `/eng/fl-df/spousal-epoux/ssag-ldfpae.html` returns a JS shell with no text, and `/eng/fl-df/spousal-epoux/spag/index.html` **302s**. Use the `rp-pr/fl-lf` path. The document describes itself as *"informal guidelines"*, *"advisory"*, and *"developed for use under the federal Divorce Act"*.

**ontariocourtforms.on.ca does NOT yield a form list to a plain fetch — CONFIRMED, don't retry the obvious routes.** `/en/family-law-rules-forms/` returns HTTP 200 but the page body contains navigation and analytics only; zero `Form N` strings and no form links. Two guessed patterns both 404:
`/static/media/uploads/courtforms/family/8/fl-8-e.pdf` and `/en/family-law-rules-forms/superior-court-of-justice/`. **The correct per-form URL pattern is UNKNOWN and was not determined.** Do not invent one.

**Update 2026-10-04 — the index pages DO yield form rows to the WebFetch tool.** An audit read all four index pages through WebFetch (not the shell, which the proxy blocks): Small Claims `/en/rules-of-the-small-claims-court-forms/`, civil `/en/rules-of-civil-procedure-forms/`, civil ESTATES on their own page `/en/rules-of-civil-procedure-forms/pre-formatted-fillable-estates-forms/` (Rules 74/75 — easy to miss; all 54 were missing from the catalogue), and family `/en/family-law-rules-forms/`. Each form is a `<tr>` with number, title, date, and PDF/Word links. **The per-form file names are dated and not guessable** — e.g. `/static/media/uploads/courtforms/scc/07a/scr-7a-aug22-en-fil.pdf`, `/scc/01a1/rscc-1a-1-e.pdf` — so links must be READ from the index, never constructed. WebFetch summarises through a model, so for a complete list use `scripts/forms/fetchOfficialFormLinks.ts` on a GitHub runner (`courtsimplified-change-watch.yml`); if a plain fetch of the family page again returns navigation only, that script reports "no form rows recognised" rather than an empty list.

**The workaround that does work: O. Reg. 114/99 names its own forms.** `990114_e.doc` contains **97 distinct `Form N` references** (Form 4, 6, 6A–6C, 8, 8.0, 8D.1–8D.3, 10, 10A, 12, 13, 13A–13C, 13.1, 14, 14A–14D, 15, 15B–15D, 17, 17C, 17E, 17F, 20.2, 22, 23, 23C, 25, 25A, 25E, 25F, 25H, …). So **form numbers and the rule that requires each are sourceable from the Rules alone**, without the forms site. What that route does *not* give is the form's official title or its PDF.

**The jurisdiction map is in two places, both retrieved:**
- **CJA s. 21.8 + its Schedule** — the Family Court branch's exclusive subject-matter list.
- **FLR r. 1(2)** — the same list, expressed as which cases the Rules apply to, plus paragraphs (b)–(f) covering domestic contracts, unjust enrichment between cohabitees, annulment, family-arbitration appeals, and First Nation land laws.
- **FLR r. 1(3)** — the **24 named municipalities** where the Family Court branch has jurisdiction. This is the by-location answer; it is a closed list in the regulation, not something to infer from a court-locator page.

**Two carve-outs worth knowing before designing around them**, both verified by reading the Acts:
- *Children's Law Reform Act, **except ss. 59 and 60***.
- *Family Law Act, **except Part V***. Part V is headed **"DEPENDANTS' CLAIM FOR DAMAGES — RIGHT OF DEPENDANTS TO SUE IN TORT"** — a tort claim, which is why it sits outside the family list.

---

### lso.ca returns HTTP 403 to automated fetches — by-laws need the `docs/sources/` route (2026-09-14)

The Law Society of Ontario's site blocks automated requests, including with a
browser user-agent. Verified on the by-law index and on a direct PDF guess:

| URL | Result |
|---|---|
| `https://lso.ca/about-lso/legislation-rules/by-laws/by-law-4` | **403** |
| `https://lso.ca/getmedia/by-law-4.pdf` | 404 |

Same class as CanLII. The route is a manual download saved under
`docs/sources/` with its URL and retrieval date recorded in the README.

**This blocks a high-value question.** The Law Society Act delegates the
entire non-licensee exemption power to the by-laws — s. 1(8)5, s. 26.1(5) and
s. 62(0.1)3.1 all point there — so the by-laws decide what unlicensed software
may do. See `docs/REGULATORY_POSITION.md`.

### Ontario court practice directions ARE fetchable from ontariocourts.ca (2026-09-14)

Unlike lso.ca and CanLII, `ontariocourts.ca` serves plain HTML to a normal
fetch. Strip tags with `sed 's/<[^>]*>/ /g'` and read directly.

The four provincial consolidated directions live at
`https://www.ontariocourts.ca/scj/filing-procedures/provincial/`:
`consolidated-civil-provincial-practice-direction/`,
`consolidated-provincial-practice-direction-for-family-proceedings/`,
`…-for-criminal-proceedings/`, and
`consolidated-practice-direction-for-divisional-court-proceedings/`.

**There is no Small Claims consolidated provincial practice direction at that
index** — four are listed and Small Claims is not among them. Treat as
not-found rather than non-existent.

### The Federal Court publishes its AI notice as a fetchable PDF (2026-09-14)

`https://www.fct-cf.gc.ca/Content/assets/pdf/base/FC-Updated-AI-Notice-EN.pdf`
fetches cleanly. `pdftotext` is NOT installed in this environment; a small
node script that inflates the PDF's Flate streams and pulls the `(...)`
text-showing operands extracts it adequately for quoting.

### Statute filename check, again: the `elaws_statutes_` prefix cuts both ways

For the **Law Society Act** the plain form is current and the prefixed form is
stale — the reverse of the Negligence Act already recorded above:

| File | Consolidation |
|---|---|
| `90l08_e.doc` | **FROM DECEMBER 4, 2024** — current |
| `elaws_statutes_90l08_e.doc` | FROM APRIL 7, 2014 — stale |

Both return HTTP 200. The header is the only reliable discriminator; there is
no filename rule in either direction.

**Automated since 2026-10-06.** The source-request workflow
(`scripts/sources/processSourceRequests.sh`) retries an e-Laws 403 under the
`elaws_statutes_` name and keeps it only if the text says "TO THE E-LAWS
CURRENCY DATE". It was needed for the Fraudulent Conveyances Act, R.S.O. 1990,
c. F.29, whose `90f29_e.doc` was a 403 on 2026-10-06.

### Consolidations current as of 2026-09-14, for anything relying on them

| Instrument | File | Consolidation |
|---|---|---|
| Law Society Act, R.S.O. 1990, c. L.8 | `90l08_e.doc` | Dec 4, 2024 |
| Rules of Civil Procedure, R.R.O. 1990, Reg. 194 | `900194_e.doc` | **Sept 1, 2026** |
| Rules of the Small Claims Court, O. Reg. 258/98 | `980258_e.doc` | Oct 14, 2025 |
| Family Law Rules, O. Reg. 114/99 | `990114_e.doc` | May 1, 2026 |

The Rules of Civil Procedure date is recent enough that anything recorded
about Superior Court procedure from an earlier reading should be re-checked
rather than assumed.

---

### Child support: TWO INSTRUMENTS, ONE TABLE — and a vocabulary difference that will catch a matcher (2026-09-15, corrected 2026-09-14)

**CORRECTED.** This note previously read "Two child support tables" and cited
"separate consolidation dates (federal current to 2026-07-21; Ontario from
2024-07-26), separate amendment histories" as proof. That was backwards.
**O. Reg. 303/24 revoked Schedule I of O. Reg. 391/97** — Ontario's own table —
and rewrote its s. 2 (1) so that **"table" means the table set out in the
Federal Child Support Guidelines**. The 2024-07-26 consolidation date *is* that
amendment. It was the strongest available evidence against the two-table
conclusion and it was read as evidence for it. See `OUTSTANDING_ISSUES.md`
section 0, which records this alongside two other instances of the same failure
and the rule the three of them produce.

**SOR/97-175 (federal)** governs the **Divorce Act** path — parties married to
each other, s. 15.1. **O. Reg. 391/97 (Ontario)** governs the **Family Law Act**
path — parties never married to each other, FLA s. 33 (11). They remain
separate instruments for income determination (ss. 15 to 20), s. 7 expenses,
Schedule III and s. 21 disclosure. `statusTriage.marriedToOtherParty` decides
which instrument governs. **It does not decide which table** — there is only
one.

**Which PROVINCE'S table is the live question, and it turns on residence.**
O. Reg. 391/97 s. 2 (1) selects the federal table for the province where the
**parent or spouse against whom the order is sought ordinarily resides** — not
where the case is filed, not where the child lives. Paragraphs (c) and (d) let
a court use another province's table where that residence has changed since the
application, or will change in the near future.

**The vocabulary differs, and this is the trap for a signal list.** O. Reg.
391/97 says **"parent or spouse"** wherever SOR/97-175 says **"spouse"**. A
matcher signal built by reading one instrument will miss stories written in the
other's language — and `spouse` is also the word a never-married parent is
least likely to use about themselves, so a `spouse`-heavy signal list fails
precisely the population the Ontario regulation serves. Recorded in
`claimTypeMatcher.ts` as well, because that is where a signal author is
actually working.

**The table is a formula, not a lookup cell.** Retrieved and read from
`page-5.html` on 2026-09-14: two tiers of headings, `Income ($)` over
`From | To`, and `Monthly Award ($)` over `Basic Amount | Plus (%) | Of Income
Over`. The award is the basic amount **plus** a percentage of income above the
band floor, so "find the row, read the number" is wrong for every income that
is not exactly on a floor. The structure — and deliberately not the amounts —
is vendored in `docs/sources/federal-child-support-table-structure.txt`.

---


### The holidays are named everywhere and dated almost nowhere (2026-09-23)

`r. 1.02 (1)` and `Legislation Act s. 88 (2)` both list the holidays **by name**
and neither says when any of them falls. Anything computing a deadline needs
those dates, so this was chased properly. What came back:

| Holiday | Dated by | Notes |
|---|---|---|
| Victoria Day | **Holidays Act (Canada) s. 4** | "The first Monday immediately preceding May 25". The only text anywhere that fixes it. |
| Canada Day | **Holidays Act (Canada) s. 2** | s. 2(2) handles July 1 on a Sunday; `Leg. Act s. 88 (4)` expressly defers to this Act |
| Remembrance Day | **Holidays Act (Canada) s. 3** | November 11 |
| Family Day | **ESA, 2000 s. 1 (1)** | "Family Day, being the third Monday in February" — the only Ontario statutory text that dates it |
| New Year's, Christmas, Boxing Day | the rules themselves | fixed calendar dates, stated directly |

**CONFIRMED NOT TO EXIST — five holidays no statute dates.** Checked the
Legislation Act, the ESA (statute *and* guide), the Retail Business Holidays
Act and the federal Holidays Act:

- **Good Friday, Easter Monday** — ecclesiastical computation, no statutory date
- **Labour Day, Thanksgiving Day** — proclamation and long practice. Both are
  *named* by the ESA and the Retail Business Holidays Act; neither dates them
- **Civic Holiday** — not a statutory holiday in Ontario at all. Declared
  municipally and not observed everywhere. `r. 1.02 (g)` names it; the
  Legislation Act does not include it

Do not go looking for these again, and do not fill them in from memory. The
deadline engine marks them `settled-practice` and flags any deadline whose
answer turns on one.

### The two holiday definitions differ, and the difference bars claims

Worth stating separately because it is the single most consequential fact in
the deadline work:

- **r. 1.02 (a)**: "any Saturday or Sunday" is a holiday. Plus Civic Holiday.
- **Leg. Act s. 88 (2)**: Sunday. **Saturday is not on the list.** No Civic Holiday.

The Small Claims rules count periods the *rules* set. The Legislation Act counts
*statutory* periods — which is what the `Municipal Act s. 44 (10)`,
`City of Toronto Act s. 42 (6)` and `Occupiers' Liability Act s. 6.1 (1)` notice
deadlines are. `Leg. Act s. 46` puts this beyond doubt: "Every provision of this
Part applies to every Act and regulation."

So the same ten days from the same event ends on a Saturday under the Act and on
the Monday under the rules. Assuming the friendlier rule on a 10-day notice
period loses the claim.

### Legislation Act ss. 87-89 re-read from e-Laws (2026-10-28), and Christmas on a Saturday

`https://www.ontario.ca/laws/docs/06l21_e.doc` (the ordinary `.doc` route,
291,840 bytes, `antiword -w 0`; consolidation period "FROM DECEMBER 11, 2025 TO
THE E-LAWS CURRENCY DATE"). The definition is in **s. 87** ("\"holiday\" means
a holiday as described in section 88"); the list is **s. 88 (2)**, which also
has a 12th item the code's quote of it leaves off: "12. Any day fixed as a
holiday by proclamation of the Governor General or Lieutenant Governor." (not
calendar-computable). **s. 88 (5)**: "When Christmas Day falls on a Saturday,
the following Monday is also a holiday, and when it falls on a Sunday, the
following Tuesday is also a holiday." There is **no Boxing Day substitution**
in the Act (r. 1.02 has one). **s. 89 (1)**: "Time limits that would otherwise
expire on a holiday are extended to include the next day that is not a
holiday."

Worked case (Chrome re-test, 29 Oct): two years from Thursday 25 December 2025
is Saturday 25 December 2027 (Christmas Day) -> Sunday 26 (Sunday, Boxing Day)
-> Monday 27 (s. 88 (5)) -> **Tuesday 28 December 2027**, not a holiday under
the Act. Under r. 1.02's list the 28th is Boxing Day observed and the answer
would be the 29th: another instance of the two-definition trap above. The
Limitations Act s. 4 text was re-read the same way (`02l24_e.doc`,
consolidation from December 4, 2024): "after the second anniversary of the day
on which the claim was discovered".

### laws-lois.justice.gc.ca serves plain fetchable HTML (2026-09-23)

`https://laws-lois.justice.gc.ca/eng/acts/<chapter>/FullText.html` returns
server-rendered HTML — no JS, no 403, no `docs/sources/` detour. The Holidays
Act extracts to about **1,250 characters**, which is not an error: the whole Act
is four sections. A minimum-length guard set at a round number will reject it.

### Go to the ESA statute, not the ESA guide page

`ontario.ca/document/your-guide-employment-standards-act-0/public-holidays` is
~147 KB of entitlement worked examples and states no date rules. The statute
(`00e41_e.doc`, the ordinary e-Laws `.doc` route) has the definition in s. 1 (1).
`ontario.ca/page/ontario-public-holidays` is a **404**.

### Findings from the 2026-09-30 catalogue verification (all 146 Small Claims entries)

Recorded so the next pass does not rediscover them. The per-entry evidence is in
`docs/sources/catalogue-verification.json`.

- **Scanned SCC PDFs: OCR them locally.** `pdftotext` gives an empty file for
  Waldick, Machtinger, Hill, Red Deer, Myers and Cognos. `pdftoppm -r 200 -gray`
  then `tesseract` per page works in the workspace and takes a few minutes per
  decision. Page numbers come out as bare four-digit lines ("1187"), which is
  how to pinpoint a pre-2001 decision that has no paragraph numbers. Watch for
  the headnote: Waldick's headnote paraphrases the "general community
  compliance" sentence without the judgment's quotation marks, and a quote
  taken from the headnote is not the Court's words.
- **Text-layer SCC PDFs are two columns, English left.** A quote that runs over
  a line break will not match a plain substring search of `pdftotext` output,
  because the French column is interleaved. Read it by eye, or cut the left
  column.
- **`decisions.scc-csc.ca` returned 403 to WebFetch this session.** Earlier notes
  say it was fetchable; treat it as intermittent and use the saved PDFs.
- **O. Reg. 333/08 (Motor Vehicle Dealers Act general regulation) is
  unreachable from here.** Not in the corpus (`motor-vehicle-dealers-act-2002.txt`
  is the Act, not the regulation); `ontario.ca/laws/docs/080333_e.doc` is refused
  to WebFetch (search never surfaces that URL) and blocked to the shell; the
  viewer is a JS shell; search surfaces CanLII, which may not be scraped. The
  two catalogue entries resting on it are undated. The route is a manual
  download into `docs/sources/`.
- **WebFetch only fetches a URL that search has surfaced** for many ontario.ca
  addresses. Search for the page first, then fetch the exact URL search returned.
- **The Superior Court's "Steps to a civil case" page still says Small Claims is
  "$35,000 or less".** It is stale (O. Reg. 626/00 s. 1(1): $50,000 from
  October 1, 2025). Cite it only for its burden-of-proof sentence, never for the
  limit.
- **Several ontario.ca pages say two years "after the claim was discovered"**,
  and the catalogue had turned that into "after the incident was discovered".
  They are not the same: Limitations Act s. 5(1) defines when a *claim* is
  discovered, and s. 5(2) presumes knowledge on the day of the act or omission
  unless the contrary is proved. Cite ss. 4, 5(1) and 5(2) directly.
- **The Consumer Protection Act, 2002 is "repealed on a day to be named by
  proclamation" (2023, c. 23, Sched. 1, s. 110).** Still in force at the
  consolidation read, so the catalogue's CPA entries are dated, but every one
  must be re-checked when the Consumer Protection Act, 2023 is proclaimed.
- **The Libel and Slander Act's notice and three-month rules have two limits
  besides s. 7:** s. 8(1) (a newspaper that does not print its proprietor,
  publisher and address cannot rely on ss. 5–6) and s. 8(3) (a broadcaster that
  does not answer a registered-letter request). The notice under s. 5(1) must be
  *served* like a statement of claim or delivered at the chief office.
- **Limitations Act s. 13(11): a part payment of a liquidated sum stands in for
  the written, signed acknowledgment; it does not itself have to be written.**
  An earlier draft got this backwards.

### Vendoring a new source from here: the Vendor Sources workflow (2026-09-30)

The cloud workspace's shell cannot reach ontario.ca or laws-lois.justice.gc.ca
(the egress proxy refuses the CONNECT), and WebFetch returns a summary, not
text. GitHub's runners can reach both. So: declare the source in
`scripts/rules/*Sources.ts`, merge, then dispatch **CourtSimplified Vendor
Sources** with the ids (`POST .../actions/workflows/courtsimplified-vendor-sources.yml/dispatches`
with `{"ref":"main","inputs":{"only":"id1,id2"}}` works from the workspace). It
runs `rules:fetch --only`, which merges just those ids into the manifest, and
pushes a `sources-vendor-<run>` branch (Vercel-excluded). Fetch that branch
and check out `docs/sources/corpus/` from it. First used for the Family Law
Act, Family Law Rules, CLRA, both Child Support Guidelines, FRSAEA and the
Divorce Act -- all seven fetched first time. Justice Laws pages carry no
e-Laws "CONSOLIDATION PERIOD" line, so the manifest shows "(none stated)" for
them.

### Reading SCC decisions for the civil library (2026-09-30)

- **Say who said it.** Tercon paras. 121-123 (the exclusion-clause framework) are
  Binnie J.'s reasons, which dissented in the result; the majority's agreement is
  Cromwell J. at para. 62. Queen v. Cognos is Iacobucci J. for two judges, so
  "the Court said" is wrong for it. Clements is a majority (LeBel and Rothstein
  JJ. dissented). Check the reasons' authorship before writing "the Court".
- **Cognos needs OCR and parallel pages** (59 pages; run tesseract with
  `xargs -P 8`). Its printed page = PDF page + 86; Myers = PDF page + 20.
- **A text-layer PDF can drop paragraph numbers at page tops.** Fidler 44/47 and
  Whiten 78 were placed by counting, then confirmed from margin numbers.

### Family-law gaps recorded, not guessed (2026-09-30)

- **Which child support guidelines apply in an Ontario divorce** turns on the
  federal designation order under Divorce Act s. 2(5), which is not vendored. The
  library quotes the "applicable guidelines" definition and says no more.
- **Breach of an FLA s. 46 / CLRA s. 35 restraining order:** the in-force text
  carries no offence provision, and FLA s. 49(1) / CLRA s. 38(1) exclude these
  orders from the Ontario Court of Justice's contempt power. The consequence is
  not in the corpus, so nothing is said about it. Both sections print 2025, c. 6
  replacement text that is NOT in force -- quote only the current wording.
- **Not vendored:** the Age of Majority and Accountability Act, the Spousal
  Support Advisory Guidelines, the Real Property Limitations Act, O. Reg. 285/01
  (minimum wage).
- **Paralegals in the Superior Court and family cases:** whether a paralegal may
  act there depends on Law Society rules not in the corpus. The civil and family
  "not sure" next steps quote only the Small Claims guide's own sentence.

### Two neighbour claim types that the statutes do not support (2026-09-30)

Drafted and deliberately NOT shipped, so nobody re-derives them:

- **Trespass to Property Act, R.S.O. 1990, c. T.21 (`90t21_e.doc`): no Small
  Claims money claim.** Damages appear only in s. 12, and every part depends on a
  conviction under s. 2: the convicting court awards them on the prosecutor's
  request with the victim's consent (s. 12(1)); that judgment extinguishes a civil
  action on the same facts (s. 12(4)); not asking does not (s. 12(5)); Small Claims
  appears only as the place to file the award for enforcement (s. 12(6)). The Act
  does not say what a civil trespass claim must show. Needs case law.
- **Forestry Act s. 10: a boundary tree is common property (s. 10(2)) and injuring
  it without consent is an offence (s. 10(3), s. 19(1)).** No civil right to money
  is created, and nothing in the corpus says a co-owner can recover damages. A
  claim type built on it would imply a right the source does not give. The Line
  Fences Act routes fence and fallen-tree-on-fence disputes to fence-viewers
  (ss. 4, 22(5)); Small Claims appears only for filing a fence-viewers' certificate
  (s. 12(9)). Needs a reported decision on boundary trees saved to docs/sources/.
- **Repair and Storage Liens Act s. 24: the owner's route IS in Small Claims**
  (s. 25 "any court of appropriate monetary jurisdiction"; s. 23(3) names it), but it
  is an application "in the prescribed form", not a Plaintiff's Claim, and that
  form's regulation is not in the corpus.

### Claims against the Crown, bail and victims' rights (2026-10-09)

**Check the index before saying a law is missing.** I told the owner the
library lacked the Criminal Code and the Crown Liability and Proceedings Act,
2019. Both were already vendored and indexed (2,659 and 43 passages), with the
Human Rights Code, the Charter, Nelles, Miazga, Henry and Ward. Count
`docs/sources/retrieval/corpus-index.json` chunks by source id first.

- Added: Victims' Bill of Rights, 1995 (`95v06`), Canadian Victims Bill of
  Rights (`C-23.7`), Crown Attorneys Act (`90c49`), Ministry of the Attorney
  General Act (`90m17`), the OCJ page on public access to court recordings and
  the SCJ page on digital recordings and transcripts.
- **The 1995 Act's title uses a curly apostrophe** ("Victims’ Bill of
  Rights"), so `mustContain: ["VICTIMS' BILL OF RIGHTS"]` failed. Use a marker
  without the apostrophe ("BILL OF RIGHTS, 1995").
- **A declared source must be vendored before it can merge** (test:rules-corpus
  fails on a declared source with no file). Dispatch Vendor Sources with
  `ref` set to the working branch; it runs from that branch.
- SCC item ids found by the search run: Clark 18855, Hill v. Hamilton-Wentworth
  2382, Odhavji 2104, Antic 16649, Zora 18391, St-Cloud 15358, Morales 941,
  Hall 2006, R. v. Myers 17634.
- The Fetch Decisions `.txt` keeps the page's CSS and scripts and `[LINK ...]`
  markers: keep from "Decisions and Resources" to "Do not display this message
  anymore", drop link markers and blank lines, and remove soft hyphens
  (test:corpus-retrieval refuses them; St-Cloud had two).
- **Not added:** the Proceedings Against the Crown Act (repealed 2019; no
  current consolidation). A claim about events before 2019 may need its
  historical text; that is a decision about which period to cite, not a fetch.

### Past versions of a law: where they are, and the URLs that work (2026-10-09)

- **e-Laws historical versions of a repealed Act** resolve only with the
  `elaws_statutes_` prefix: `elaws_statutes_90p27_ev002.doc` .. `_ev007` are the
  Proceedings Against the Crown Act's versions (2004-2009); `90p27_ev001.doc`
  without the prefix is HTTP 403. `_ev008` and later are 403 (none exist).
- **Justice Laws point-in-time** full text is
  `/eng/acts/C-46/<YYYYMMDD>/P1TT3xt3.html`, where the date is the START of a
  version listed on `/eng/acts/C-46/PITIndex.html` (any other date is 404).
  The Criminal Code's versions go back to 2005 there. `FullText.html` under a
  date is 404.
- The Vendor Sources `section` option cut the Criminal Code at the first
  "PART XVI" it met -- a mention inside s. 20 -- not the heading. Fetch whole
  and cut locally at "PART XVI Compelling Appearance".
- Past versions go in `docs/sources/historical/`, never `corpus/`
  (test:rules-corpus refuses a historical header there, rightly).

## Dead ends already ruled out

### Ontario Fault Determination Rules ≠ a route to sue the other driver

Chased twice for a vehicle-accident claim type (Session 2, and implicitly
again before commit `3bd2667`) as "two wrong-regulation dead ends." The Fault
Determination Rules only govern a dispute with your **own** insurer under
Insurance Act **s.263(4)**, after a direct-compensation claim has already
been made — they say nothing about, and don't apply to, a claim against the
other driver directly. The right source for that different question was
Insurance Act **s.263** itself (specifically s.263(1)(c) and s.263(5)(a)),
read directly via the `.doc` fallback above. If a future session finds itself
reading the Fault Determination Rules while trying to source "how does a
driver sue another driver directly," that's the same wrong turn — stop and
go back to Insurance Act s.263.

### "General negligence elements" on ontario.ca/ontariocourts.ca alone — genuinely doesn't exist, but the CanLII route reopened it

Two education topics ("negligence elements," "breach of contract elements")
were cut early on: neither ontario.ca nor ontariocourts.ca has a self-help
page stating a general legal-elements framework — what exists there is
individual Court of Appeal decisions discussing the concepts case-by-case,
and synthesizing a general rule from reading case law is exactly what
CLAUDE.md's sourcing rule excludes. `docs/INTAKE_STATUS.md` logged this as
**"permanently closed... not 'not found yet' — this kind of source doesn't
exist on these domains."**

That specific closure turned out to be closure of the wrong door: CLAUDE.md
section 2 was later rewritten from a fixed 3-domain allowlist to a
verifiability standard that accepts a primary source (a real case, read
directly) saved under `docs/sources/`. Under that rule, `Mustapha v.
Culligan, 2008 SCC 27` — a Supreme Court decision restating the settled
general negligence test, not case-law synthesis — sourced the negligence-
elements topic (commit `e77d9c6`), which then unblocked the vehicle-accident
`ClaimType` that general-negligence-elements gap had blocked twice (commit
`3bd2667`). **"Breach of contract elements" is still genuinely unsourced** —
no equivalent primary source has been found for it yet; that door is still
shut.

**The lesson, not just the specific fact:** a "permanently closed, doesn't
exist on these domains" note is only as permanent as the sourcing *rule* that
produced it. When the rule itself changes (as it did here), re-check closures
that were closed specifically because of the rule's old boundary, not because
the underlying fact was unknowable.

### Bailment's reversed onus — real, named authorities exist, but were unreachable this session

While sourcing "property damaged/lost while left in a business's care"
(Session 39): bailment's defining feature — a reversed onus, where a bailee
unable to explain a loss may be found liable without the owner having to
prove exactly what went wrong — is common law, not stated on any approved-
domain self-help page. Two real, on-point, named authorities were found via
search: **Punch v. Savoy's Jewellers Ltd.** (Ontario Court of Appeal, 1986)
and **Ferguson v. Birchmount Boarding Kennels Ltd., 2006 CanLII 2049 (ON
SCDC)** (the latter literally a pet-boarding Small Claims case on appeal —
about as on-point as it gets). **Both are Ontario court decisions, not SCC
judgments** — neither could actually be retrieved: CanLII returned **HTTP
403 on both the `.html` and `.pdf` URL paths** for the Ferguson decision
(confirmed directly this session, not assumed), and unlike Mustapha, **no
copy already existed under `docs/sources/`** to read instead.

**Correction (Session 40): the boundary below is narrower than it was first
recorded.** This was originally written as a general CanLII/SCC boundary. It
isn't — see "The Supreme Court of Canada's own site is directly fetchable"
above. `decisions.scc-csc.ca` is reachable directly and would have needed no
`docs/sources/` detour at all *if* either Punch or Ferguson had been an SCC
case. They aren't (Ontario Court of Appeal and Ontario Divisional Court,
respectively) — Ontario court decisions don't have an equivalent directly-
fetchable official site the way SCC judgments do, at least none found so
far, so the boundary below still holds for **CanLII and Ontario court
decisions specifically**, just not for the Supreme Court of Canada:

That route only works when a copy of the source already exists locally (as
Mustapha's did, placed there by some means outside this session's own
tools) — a session's own tools cannot themselves get past CanLII's block to
*create* that local copy from scratch. If a future session needs a specific
CanLII-only or Ontario-court case that isn't already under `docs/sources/`,
getting a copy there (asking the user to supply one, or whatever channel
actually got Mustapha's PDF in) is a precondition. An **SCC** case doesn't
have this problem at all — try `decisions.scc-csc.ca` directly first.

**What was built instead, and why that's an honest outcome, not a
workaround:** rather than cite either case from secondary case-brief
summaries (exactly the case-law-synthesis-from-a-secondary-source risk the
entry above already rules out), the claim type was built narrower —
ordinary negligence using the already-sourced Mustapha elements, with an
explicit proceduralNote stating plainly that bailment's reversed onus is
NOT asserted. See `claimTypes.ts`'s own header (Session 39) for the full
reasoning. If a future session gets a retrievable copy of either case (or
finds a different, retrievable leading bailment authority), the reversed-
onus doctrine could be added as a real enhancement to that same claim type
rather than built from scratch.

---

## Noting up — the open gap, and why it is open

**Nothing in these registries has ever been noted up.** As of 2026-09-11, `npm run test:intake-coverage` reports `44 of 44 case-law citation(s) have NEVER been checked for subsequent treatment`. That number is printed on every run deliberately — see "Making the gap visible" below.

### What the gap actually is

`verifiedAt` and "still good law" are two different claims, and only the first one is being made anywhere in this repo:

| Field | What it asserts | How it is established here |
|---|---|---|
| `verifiedAt` | The source was retrieved and read, and the pinpoint says what we claim it says. | Fetch the judgment, read the paragraph. Done for all 44. |
| `notedUpAt` | The holding has not since been overruled, narrowed, distinguished into irrelevance, or overtaken by legislation. | **Not done for any of them.** |

A citation can be impeccably `verifiedAt` and still be wrong to rely on, because the case was overturned a decade after it was decided and the PDF on disk says nothing about that. Reading a judgment tells you what that court said on that day; it cannot tell you what happened to it afterwards. This is not a theoretical worry for old authorities — three of the cases in use are 30+ years old (Waldick 1991, Machtinger 1992, Hill 1995).

### Why there is no route yet

The standard noting-up tool is CanLII's, and **CLAUDE.md section 2 forbids scraping CanLII**. `decisions.scc-csc.ca` serves judgment text (see the technique above) but does not expose subsequent-treatment data. So this is not a "nobody got around to it" gap — there is no permitted automated path, and inventing one by scraping is off the table. Do not spend a session rediscovering that.

**Do NOT close this gap from model knowledge.** Asserting that a case is still good law without checking is precisely the recall-based sourcing CLAUDE.md section 2 prohibits, and it is worse than the ordinary version because it *reads* as verified — a `notedUpAt` date is a positive claim that someone checked. An honest `null` beats a fabricated date.

### Making the gap visible

The problem with an unrecorded gap is that absence looks identical to completeness. Two mechanisms now prevent that:

- **`notedUpAt?: string | null` on `EducationCitation`** (`educationTopics.ts`). Statute and regulation citations leave it undefined — currency there is the e-Laws consolidation date carried in the fetched `.doc` itself, a different mechanism handled a different way.
- **A count in `verifyIntakeCoverage.ts`**, printed on every run. It **reports rather than fails**: failing the build on a gap with no available route just trains people to ignore the failure. A number that is in front of you every run, and visibly moves when it changes, does more work than a red X nobody can action.

Case law is identified **structurally**, not from a hand-maintained list that would drift: a citation is case law if its `officialUrl` is a `docs/sources/` PDF or a CanLII `/doc/` path. Confirmed 2026-09-11 that no statute or regulation citation uses either route (those are `ontario.ca/laws/docs/*.doc`), so the classifier has no false positives today. **If that ever stops being true, the count silently becomes wrong** — re-check the assumption before trusting the number.

One trap worth knowing, because the first version of the check fell into it: `DEFENCE_CONCEPTS` carry a bare `sourceUrl` instead of a `citations` tuple, so they are not in `allTopics` and were silently skipped — the count read 43 when the real answer was 44 (`defence-failure-to-mitigate`, sourced to Red Deer College v. Michaels). A coverage check that quietly omits a registry is the same invisible-by-omission failure it exists to catch. **Any new registry needs adding to this count explicitly.**

### The adjacent gap: no Ontario appellate law at all

Separate from noting up, and worth stating in the same breath: **every case in these registries is a Supreme Court of Canada decision. There are zero Ontario Court of Appeal decisions.** SCC decisions bind all Canadian courts, so nothing cited is *wrong* on hierarchy — but ONCA binds Ontario courts and is where most Ontario-specific doctrine actually gets worked out. The termination-clause content in `sc-claim-wrongful-dismissal` is the sharpest example: Machtinger sets the framework, but when a *specific* clause is valid has been developed extensively at the Ontario appellate level since 1992, and that entry deliberately says the question "is not something this content can answer" rather than pretending otherwise.

ONCA decisions are not on `decisions.scc-csc.ca`, and CanLII is off-limits for scraping. ~~Finding a permitted retrieval route for Ontario appellate decisions is an unsolved, one-time infrastructure question.~~ **Solved 2026-09-30:** the Court of Appeal's own database, through the Fetch Decisions workflow -- see "Court of Appeal for Ontario and SCC decisions" under Techniques that work. The first six ONCA/SCC decisions from that route are cited in `src/lib/content-library/crossForumNotes.ts`.

---

## Negative findings — confirmed not to exist, don't re-search

- **`mitigation` defence concept — CLOSED (Session 43), no longer a confirmed
  absence.** Originally: no source found across the (then-current) three
  approved domains after a real attempt, left open rather than permanently
  closed for a future session using the wider sourcing rule to re-try (see
  the CanLII-reopening lesson above) — exactly what happened. Sourced from
  **Red Deer College v. Michaels, [1976] 2 S.C.R. 324**
  (`docs/sources/red-deer-college-v-michaels-1976-2-SCR-324.pdf`, retrieved
  in commit `eb976a6`, read via the HTML-fallback technique above since the
  PDF has no text layer): the burden of proving a failure to mitigate rests
  on the DEFENDANT, not the plaintiff, and the defendant must prove both
  that the plaintiff failed to take reasonable steps AND that those steps
  would actually have reduced the loss (majority at pp. 330-332; de
  Grandpré J. concurring at pp. 346-347, answering the certified question
  directly: "the onus … is on the defaulting employer"). Now
  `defence-failure-to-mitigate` in `claimTypes.ts`'s `DEFENCE_CONCEPTS`.
- **No single province-wide phone number for the Family Court Support Worker
  Program or the Family Law Information Centre (FLIC)** — both are delivered
  locally per court location, not centrally (commit `d8232ce`). Confirmed via
  `ontario.ca/page/family-court-support-workers` ("Visit the service
  provider's website for the court location your case is in") and
  `ontario.ca/document/guide-procedures-family-court` (FLICs "available in
  all family courts," no central number given).
- **`ontario.ca/locations/courts/` shows addresses only in its index; a real
  phone number lives on each individual courthouse's own page** — confirmed
  by fetching the Alexandria courthouse page directly and finding a live
  number alongside the address and hours (commit `d8232ce`). Don't assume the
  index page itself carries contact details.
- **Neither Ontario court locator exposes a public API:**
  `ontariocourts.ca/ocj/court-locations/` is informational/navigational only
  (no search tool, no data endpoint); `ontario.ca/locations/courts/` is a
  real, working search UI (postal code / address / city / courthouse name,
  with a court-type filter) but not a programmatically callable API
  (`docs/COURTHOUSE_TRACKING_DESIGN.md` §2). Anything needing courthouse data
  has to be a user-confirmed answer captured after they do the lookup
  themselves, not a live call this codebase makes.
- **The landlord vs. former-residential-tenant LTB/Small-Claims timing
  boundary** — confirmed unsourceable from ontario.ca/ontariocourts.ca/
  ontariocourtforms.on.ca in an earlier session (`courtPathClassifier.ts`'s
  own header). Not permanently closed like the vehicle-accident item above —
  no session has declared a stop on re-attempting this one, and the CanLII/
  `docs/sources/` route hasn't been tried against it yet.
- **A general/national (988-style) crisis line** for `safetyPass.ts`'s
  `IMMEDIATE_DANGER_MESSAGE` — checked directly against
  `ontario.ca/page/find-mental-health-support`, which doesn't mention 988 or
  a national line anywhere in its fetched content. Not treated as
  permanently closed — crisis-line offerings can change, worth a periodic
  re-check rather than a one-time no.
- **"20 calendar days" for filing a Defence is confirmed, but two adjacent
  counting-method questions are not:** `ontariocourts.ca/scj/areas-of-law/
  small-claims-court/default-proceedings/` and `.../how-to-respond-to-a-case/`
  both directly confirm the Defence deadline is 20 **calendar** days (not
  business days) from service — already cited in `questionBank.ts`'s
  `sc-defence-filed`. Neither page states whether the count starts the day of
  service or the day after, or whether statutory holidays are excluded — both
  still open questions for `docs/DEADLINE_TRACKING_DESIGN.md`'s counting-
  method work, not yet answered by anything sourced in this codebase.

---

## A miscategorization worth knowing, not a sourcing gap

**"Debt collection agency harassment" has real, directly-confirmed ontario.ca
sourcing** (`ontario.ca/page/stop-collection-agency-calls`) — it was still
left out of `CLAIM_TYPES` not for lack of a source but because it describes a
regulatory complaint against a collector, not an independent Small Claims
Court money claim a plaintiff would bring on its own. It's logged as a
defendant consideration on the existing unpaid-debt claim type instead. If
this surfaces again, the fix isn't more sourcing — it's deciding whether a
regulatory-complaint-shaped fact belongs as its own `ClaimType` at all.

### O. Reg. 42/25 has no standalone `.doc` — verify it inside O. Reg. 626/00

Confirmed 2026-09-13. The amending regulation that most recently changed the
Small Claims monetary limit has no retrievable standalone text on the e-Laws
`.doc` route. Four id forms tried, all **HTTP 403**: `25042`, `250042`,
`r25042`, `042025`.

**What works instead:** the amendment is recorded inside the CONSOLIDATED
`000626_e.doc`, whose own header reads *"Last amendment: 42/25"* and
*"Legislative History: 439/08, 244/10, 317/11, 343/19, 42/25"*, with s. 1's
credits carrying *"O. Reg. 42/25, s. 1"*. Cite the consolidation and pinpoint
the credit line. This is likely the general pattern for recent amending
regulations — check the consolidation before hunting for a standalone document.

---

## The generic "serving your documents" block: rules verified, block NOT published (2026-09-27)

**Read this before attempting it again. The sources are fine; the blocker is readability.**

### What the two rule citations actually verified to

Both read out of `docs/sources/corpus/oreg-258-98-small-claims-rules.txt`, rule
numbers confirmed against the regulation's own table of contents in the same file.

| Cited as | Actually is | Status |
|---|---|---|
| r. 13.03 (2) | "Disclosure" under RULE 13 SETTLEMENT CONFERENCES. "At least 14 days before the date of the settlement conference, each party **shall** serve on every other party and file with the court, (a) a copy of any document to be relied on at the trial, including an expert report, not attached to the party's claim or defence; and (b) a list of proposed witnesses (Form 13A)…" | **Correct as given.** A genuine mandatory duty |
| r. 18.02 | "WRITTEN STATEMENTS, DOCUMENTS AND RECORDS" under RULE 18 EVIDENCE AT TRIAL | **Rule number correct.** The *description* was not — see below |

**r. 18.02 (1) IS NOT A SERVICE REQUIREMENT, and describing it as one invents an
obligation.** It reads: "A document or written statement or an audio or visual record
that has been served, at least 30 days before the trial date, on all parties who were
served with the notice of trial, **shall be received in evidence, unless the trial
judge orders otherwise.**" That is a route to admissibility a party may take, not a
duty to serve. r. 18.02 (3) *is* mandatory, but only once a party chooses to serve
under 18.02: they "shall append to or include in" the name, telephone number and
address for service, plus a summary of qualifications for an expert.

Three provisions, two different kinds of obligation. A block has to keep them apart.

### Why it is not published

Seven drafter/verifier runs (gpt-4o-mini then gpt-4o, ~$1.40). The best run reached
**11 of 11 sentences verified** with every accuracy gate clear, and failed readability
at grade 8.2 against the grade 8 target. Runs landed 8.1–9.8 and never cleared both at
once.

**The readability target is structurally tight for this topic, and it was measured
rather than assumed:**

- `"Serve your documents 14 days before the settlement conference."` scores **9.66 on
  its own**. "settlement conference" is six syllables across two words and is not
  optional — it is the name of the event the 14-day period runs from.
- Drop the term and the same sentence scores 7.19.
- The 16 published stage blocks top out at **7.98**, median 6.61, because their
  vocabulary is shorter: notice, clerk, claim, defence.

So this is not a drafting failure that more attempts will fix reliably. Raising
attempts within a run from 4 to 7 made it *worse* (grade 9.8) — accumulated feedback
makes the drafter overcorrect between padding and verbatim quotation.

**The decision it needs is the site owner's:** allow a documented per-topic readability
allowance for blocks whose mandatory vocabulary forces it, keep iterating runs, or
leave the panel absent. Nothing was published in the meantime and nothing was
hand-written.

### Two dead ends, so they are not repeated

- **Legislation-only source material does not work here.** The first version passed
  pinpoint-quoted rules and no guide pages, on the reasoning that a guide page carries
  one case-position's assumptions. The regulation says "shall"; grade 8 prose says
  "must"; drafter rule 4a instructs exactly that — and with no text saying "must"
  available, the verifier rejected every obligation sentence with "the source does not
  use the word 'must'". The 16 stage blocks never hit this because `sourceMaterial`
  hands them guide pages that do say "must". `guide-serving-documents` (ontario.ca
  *Guide to Procedures in Small Claims Court: Serving documents*) is the right second
  source: its whole subject is service, so it is not scoped to a point in a case.
- **`makesAClaim` is not a filler detector.** I used it to enforce drafter rule 8a and
  it rejected "This includes expert reports not attached to your claim or defence." —
  a particular straight out of r. 13.03 (2) (a). Its marker list is tuned for "is this
  verifiable" and contains no document nouns. Removed.

---

## PIPELINE RULE: the term-of-art readability exception (2026-09-27)

**This is a rule of the content pipeline, alongside drafter rules 4a (split a long
requirement), 5c (do not gloss how service is made) and 8a (filler names no new
particular). It is not a per-block override and there is no way to grant one.**

`src/lib/content-library/readabilityExceptions.ts`.

### The rule

A block over `TARGET_GRADE` still passes **if and only if** the excess is attributable
to an allowlisted legal term of art — a named proceeding, a statutory phrase, a form
number — with no accurate plain-language substitute.

### How that is decided, which is the part that stops it becoming a relaxation

The term is replaced with a placeholder of the **same word count** and the **minimum
possible syllable count** (one per word), and the block is measured again. It passes
only if the substituted block meets the target.

Flesch-Kincaid is a function of words, sentences and syllables, so holding word and
sentence counts constant isolates the term's syllable cost and changes nothing else.
The question the test asks is deliberately hostile to itself: *if this term were as
easy as any English phrase could possibly be, would this block pass?* If not, the
excess is not the term's fault.

**What therefore still fails, exactly as before:** padding, long sentences, awkward
constructions, ordinary long vocabulary, and any combination of them. All four are
checked by `test:generic-library` against fixed synthetic cases, so the mechanism
cannot drift into permissiveness without a red suite.

### The repetition guard

Each term carries `maxOccurrences` (2 for "settlement conference"). Beyond that the
excess is repetition the drafter can fix — and the drafter is already told to name the
term once and then refer back to it. Without this guard the mechanism would excuse
precisely the padding the readability gate exists to catch.

### Every entry must cite a source using the term as a name

`definedAt` is a pinpoint into the vendored corpus, and the suite checks the passage is
really there *and* that it contains the term. So an entry cannot be added on an
assertion that some rule probably uses the phrase.

### The allowlist

| Term | Where the source uses it | Why no plain substitute is accurate |
|---|---|---|
| settlement conference | r. 13.01 (1), O. Reg. 258/98 — "A settlement conference shall be held in every defended action." | The name of a specific proceeding the Rules require and fix a date for. "Meeting" or "hearing" is inaccurate — it is neither a trial nor an informal meeting, and it is the event r. 13.03 (2) counts 14 days back from. A reader told to serve documents before a "meeting" cannot identify which event that is on the notice the clerk sends them |

### A granted exception is recorded on the block, not just logged

`GenericAnswer.readabilityException` carries the term, the occurrence count, the grade
with and without, and the pinpoint. It therefore appears in the review packet where a
reviewer can disagree with it, and `test:generic-library` re-derives it from the
block's own text — a stored grant that the mechanism would no longer give fails.
Promotion re-derives it too, so a block cannot publish on a grant that has expired.

### Two things measured while building this

- **The exception is not always needed.** "Serve your documents 14 days before the
  settlement conference." scores 9.66 alone and 6.13 beside two plain sentences.
  Dilution works, and a tightly written block containing the term can meet grade 8
  outright — one draft did, at 7.82.
- **More attempts per run make things worse.** Feedback is replaced each attempt rather
  than accumulated into understanding, so a long run accumulates contradictory
  corrections: the drafter shortens until the verifier rejects the sentence as not what
  the source says, restores the source wording until readability fails, and by attempt
  seven reproduces generalities it was told twice to avoid. Measured: 4-attempt runs
  landed grade 7.8–8.4, 7-attempt runs landed 9.4–9.9. `MAX_ATTEMPTS` is 4. Fresh runs
  beat long ones.

## PIPELINE RULE: a duty stated by halves (2026-09-27)

`dutyCompletenessProblems` in `scripts/content/blockGates.ts`. Same family as the
bar-exceptions gate and the admissibility-discretion gate: a proposition whose second
half or qualifier must travel with it.

**Found by reading a draft that had passed everything.** A serving-documents block
reached 11 of 11 verified verdicts at grade 7.82 and never told the reader to file
anything. r. 13.03 (2) reads "each party shall serve on every other party **and file
with the court**" — two obligations in one breath. Every sentence was true, and a
litigant following it exactly would have served their documents and not filed them,
which is not compliance.

**The verifier cannot catch this and it is not a defect that it cannot.** It checks
each sentence against the sources, so it catches a sentence saying something no source
states. An omission is not a sentence.

The gate now requires: where a cited quote imposes serving **and** filing, the block
mentions filing; and where a cited quote says "at least N days", the block does not
state "N days" without the floor — "14 days before" turns a minimum into a single
permitted day, and a reader who cannot manage that exact day does not learn that
earlier is fine.

No existing published block cites a serve-and-file duty, so adding this changed nothing
for the 16.

## Vendored ontario.ca / SCJ pages and recorded quotes (2026-09-30)

Eight pages that the catalogue cited but that had no local copy were vendored
through the Vendor Sources workflow (ids in `scripts/rules/practicalSources.ts`
and `corpusSources.ts`): `scj-steps-to-a-civil-case`,
`ontario-renting-commercial-property`, `ontario-towing-rights`,
`ontario-cpa-rights`, `esa-guide-overtime-pay`, `esa-guide-termination`,
`esa-guide-vacation`, and **O. Reg. 333/08** (`oreg-333-08-motor-vehicle-dealers-general`,
`https://www.ontario.ca/laws/docs/080333_e.doc`). O. Reg. 333/08 was the last
regulation the catalogue could not check; the workflow route works for it, so
it is no longer a dead end. With it, **all 325 catalogue entries are verified,
0 unverifiable.**

What broke the moment those pages became checkable, so it is not rediscovered:

- **HTML-derived text keeps markup artefacts.** Link text is padded with spaces
  (`( CTA )`, `business .`) and a few entities survive (`&#8217;`). A quote
  copied from the rendered page has neither. `normalizeForQuote` in
  `scripts/content/catalogueVerification.ts` now decodes those entities and
  removes the space after `(`/`[` and before `)`/`]`/`,`/`;` -- **but not before
  `.`**, because `" ... "` is the skipped-material marker and stripping that
  space silently turned 40 multi-part quotes into single runs that could not
  match.
- **Recorded quotes had been flattened.** Several records joined separate
  sentences as `"A." "B."` or turned a bulleted list into one sentence with
  semicolons. Those are rewritten with `" ... "` between verbatim runs. A
  record's own wrapping quotation marks are stripped by `stripWrappingQuotes`.
- **The live page had drifted from the recorded quote** in two places (the CPA
  rights page now splits the cooling-off sentence across a list; the
  commercial-renting sentence begins "You should be aware that a signed...").
  The meaning was unchanged; the quotes were re-taken from the vendored text.

## Findings from the third audit round (2026-09-30)

- **Small Claims r. 13.07 exists and gives a 30-day trial-request notice**
  after the settlement conference. An earlier audit pass called a card line
  about it invented; it was a loose paraphrase. Read r. 13.07 before
  concluding anything about trial requests.
- **r. 13.02(1) now says parties "participate" in the settlement conference**
  (O. Reg. 3/25), not "attend". The ontario.ca guide still says "attend", so
  anything drafted from the guide carries the old word.
- **Periods in months:** the Small Claims Rules do not say how months are
  counted, but the Legislation Act, 2006 (s. 89(6)) does, and s. 46 applies it
  to regulations. "The Rules are silent" is true; "nothing says" is not.
- **Forms table parsing:** dotted form numbers (11.2A, 11.3A) need
  `\d{1,2}(?:\.\d)?[A-Z]?` -- the older pattern dropped them, and a title that
  wraps onto a second line (20O) is still cut short by the line-based parser.
- **The Family Court branch sits only in Hamilton and proclaimed areas**
  (CJA s. 21.1(4)); elsewhere family cases are in the Superior Court of Justice
  or the Ontario Court of Justice. "Family Court" as a single forum is wrong.
- **Human Rights Code claims cannot be started in court on their own**
  (s. 46.1(2)); don't list "human rights" as a civil claim type.

## Whole-corpus re-fetch and comparison (2026-09-30)

All 203 sources were re-fetched (Vendor Sources run 36792894579) and each was
compared word by word with the committed copy after normalising typography.
**No English legal text had changed.** Differences were: French equivalents
now decoded with accents; curly quotes and dashes; non-breaking spaces; page
notices (CAT platform outage, HRTO new forms). Findings worth keeping:

- **The fetcher now returns curly apostrophes**, so a required marker written
  with a straight one fails: `municipal-act-2001` ("not liable for a") and
  `occupiers-liability-act` ("Occupiers' Liability Act") were reported FAILED
  for that reason alone. Their committed copies are unaffected.
- **Adopting the re-fetched files is not free**: with curly quotes, 4 suites
  (form index, glossary, published library, generic library) fail their
  verbatim checks. The committed copies were kept; the manifest hashes, which
  had been overwritten by an earlier re-fetch whose files were never
  committed, were reset to the committed files (each entry carries a
  `hashNote`). `test:rules-corpus` passes again and is now in CI.
- **Known defect in the committed Rules of Civil Procedure**: r. 53.10's
  discount rate reads "less per cent" where the source says "less 1½ per
  cent" -- the ½ was lost to encoding. No content quotes it; do not quote it
  from this copy.
- Hashing: the suite hashes the file as read, **with CRLF intact**. Python's
  default newline translation produced wrong hashes for three CRLF files
  (divorce-act, federal guidelines, SCJ steps); use `newline=''`.

### An injury from a vehicle: the notice is Insurance Act s. 258.3, not Municipal Act s. 44 (10) (2026-10-05)

Found from a live run (a pedestrian hit by a city bus). The obvious guess is
the municipal 10-day notice, and it is wrong for this: Municipal Act
s. 44 (10) applies to "damages under subsection (2)", which is a municipality
failing to keep a highway or bridge in repair. A bus being driven into someone
is not that claim.

What does apply, already in the vendored corpus (`insurance-act`):
- **s. 258.3 (1):** an action "for loss or damage from bodily injury or death
  arising directly or indirectly from the use or operation of an automobile"
  is not to be commenced unless the plaintiff has applied for statutory
  accident benefits, served written notice of the intention to sue on the
  defendant **within 120 days after the incident** (a court may extend it), and
  done (c)-(f) (prescribed information; examinations, statutory declaration and
  identity only if the defendant asks).
- **s. 258.3 (9):** it is NOT a bar. The action may be started anyway; the
  court considers the non-compliance in costs. **s. 258.3 (8):** no
  prejudgment interest under CJA s. 128 for the time before the notice.
- **s. 224 (1):** "public transit" is fare service by automobiles operated by
  or on behalf of a municipality; "automobile" includes a motor vehicle
  required to be insured.
- **s. 267.5:** limits what may be recovered from an automobile's owner,
  occupants and anyone present (income loss, health care, non-pecuniary
  threshold and deduction). **s. 267.5 (6.1)** removes that protection for the
  owner or driver of a public transit vehicle "if it did not collide with
  another automobile or any other object". Whether a pedestrian is an "object"
  is not answered by the text -- do not state an answer.

Not in the corpus yet: the **Highway Traffic Act** (no source id) and
Insurance Act **s. 33** (service of the notice -- the block only points to it).
The deadline engine counts the 120 days under the Legislation Act; the
published block is `answer:before-filing:notice-vehicle-injury` (run-15).

### Toronto: the Municipal Act does not apply; City of Toronto Act s. 42 does (2026-10-14)

Round 4 review (persona civil-plaintiff-municipal-slip): a Toronto sidewalk
fall was asked a question from Municipal Act s. 44 (9). Read in the saved text
(`municipal-act-2001`, `city-of-toronto-act-2006`), 2026-10-14:

- **Municipal Act s. 7.1 (1):** "This Act does not apply to any of the
  following, except as otherwise provided by another provision of this Act or
  of the City of Toronto Act, 2006: 1. The City of Toronto, ..." So s. 44 is
  never the rule for the City.
- **City of Toronto Act s. 42 mirrors Municipal Act s. 44 subsection for
  subsection:** 44 (1)-(3) = 42 (1)-(3) (repair, liability, defences);
  44 (9) = 42 (5) (gross negligence, snow or ice on a sidewalk); 44 (10) =
  42 (6) (10-day written notice; to "the city clerk" in Toronto); 44 (11) =
  42 (7) (death); 44 (12) = 42 (8) (reasonable excuse and no prejudice, "if a
  judge finds"). The Municipal Act's 44 (4)-(8) (minimum standards by
  regulation) is s. 117 in the Toronto Act (42 (3) (c) points to it).
  City of Toronto Act **s. 44** is about naming private roads -- not the
  repair section; match by source AND section.
- The "highway" definition in both Acts ("a common and public highway and
  includes any bridge, ...") does not mention sidewalks. Do not write "a
  highway includes a sidewalk" as if quoted; s. 42 (5) / 44 (9) are where
  sidewalks appear.

- The 10-day notice bars only an action "under subsection (2)" -- the
  City's (or municipality's) default in keeping a highway or bridge in
  repair, s. 42 (1)-(2) / s. 44 (1)-(2). It is not the notice for a fall in a
  store, a parking lot, a landlord's stairs, a city-owned building, on transit,
  in a car accident, or on a provincial highway (review of f71a316,
  2026-10-14). Since the site owner's item B2 (1 Jan 2027) nothing reads the
  story's words for this: the AI reading's checked facts `injuryOnPublicWay`
  and `municipalityKeepsWay` (readingStated.ts, each kept only when its quote
  shows it) decide it, through the one owner `nextStepPractical.ts` (`noticesOfFacts`, read for a case by `stepDeadlines.ts` `caseNoticesOf`).

- The stage map's quote of Municipal Act s. 44 (10) (`S_MUNICIPAL_44_10_NOTICE`)
  stops at "(a) the clerk of the municipality": the saved text goes on "; or
  (b) if the claim is against two or more municipalities jointly responsible
  for the repair of the highway or bridge, the clerk of each of them". The
  quote is word for word as far as it goes (test:notice-step checks it); adding
  (b) is legal wording for the owner's review (1 Jan 2027).

Enforced in code by `retrieval/passagesForStory.ts` (no model is shown the
other municipality's section) and `content-library/municipalNoticeFirst.ts`
(the intake's notice line), `npm run test:municipal-notice-first`.

### Highway Traffic Act vendored (2026-10-05)

`highway-traffic-act` (R.S.O. 1990, c. H.8, e-Laws `90h08`), declared in
`scripts/rules/claimTypeSources.ts`, fetched first time by Vendor Sources run
37362135117 from the research-step branch (dispatching on a branch works), and
indexed by Corpus Index run 37362973715 (919 passages). Consolidation period
from July 1, 2026. s. 193 (onus of proof in a motor-vehicle loss) and ss. 140,
144 (7) (yielding to pedestrians) are cut as their own passages.

### The Charter: Justice Laws prints it on one page with the Constitution Act, 1867 (2026-10-05)

`https://laws-lois.justice.gc.ca/eng/Const/FullText.html` is the official text
of the Charter, but it is the **Constitution Acts, 1867 to 1982** on a single
page: the 1867 Act (ss. 1-147), then the Constitution Act, 1982, whose Part I
is the Charter (ss. 1-34). The chunker reads legislation as one increasing run
of section numbers, so it kept the 1867 numbering and filed Charter s. 8
(search or seizure) inside "s. 147". Research then reported the Charter as
missing from the library although it had just been vendored.

Fix: `CorpusSource.section` keeps the part of a fetched page between two
markers, and the fetch fails if either is missing. The Charter is declared
with `PART I Canadian Charter of Rights and Freedoms` .. `PART II Rights of
the Aboriginal Peoples` (17,100 characters, ss. 1-34, each its own passage).
The resolver sets this for any Charter request (`Const` path). The Charter is
not under Justice Laws `acts/` or `regulations/`; `Const` is the path.

Any other page that prints several instruments together needs the same
treatment. The sign is a pinpoint far past the instrument's last section.

### Supreme Court judgments: the text is in the frame, `index.do?iframe=true` (2026-10-05)

`decisions.scc-csc.ca/scc-csc/scc-csc/en/item/<id>/index.do` is a 35 KB page
shell: the judgment is loaded into an iframe whose source is the same URL with
`?iframe=true`. Fetch that (Fetch Decisions workflow) and convert the HTML to
text with every tag removed (the line-by-line `sed` in fetchDecisionPages.sh
leaves multi-line `<p style=...>` fragments in the text). Lexum marks the
author with a `//Name J.//` line that must be dropped, or the decision
chunker does not see the majority's heading. Older judgments number
paragraphs `1 Text` rather than `[1] Text`; rewrite only where the numbers run
in sequence. The search page (`/scc-csc/en/d/s/index.do?cont="<name>"`) lists
each hit's `item/<id>` with its citation on the next lines.

Two chunker bugs this found, both fixed in decisionChunker.ts: the heading
window took "the judgment of the Court of Appeal" in the paragraph above a
heading for "The judgment of the Court" (99 judges), so a one-judge
concurrence outranked the majority (WIC Radio, Moge); and the author-line
pattern used `\w`, so "L'Heureux‑Dubé J." and "Côté J. (dissenting)" were not
recognised -- Barendregt had been keeping Côté J.'s partial dissent. No
earlier decision's passages changed.

Not found by the search and not added: Hunter v. Southam (the search for the
name returned other s. 8 cases; the Charter's own s. 8 is in the library) and
Wastech (no hits; Bhasin and Callow are held).

### FLR r. 38 (2) para. 6 points at a subrule that no longer sets the time (2026-10-06)

Family Law Rules r. 38 (2) para. 6 says that in a Child, Youth and Family
Services Act, 2017 case "The time period referred to in subrule 62.02 (5) for
serving the notice of motion for leave to appeal shall be 30 days." The
current Rules of Civil Procedure r. 62.02 (5) sets no serving time: it only
applies r. 61.03.1 (4) to (19) to a Divisional Court leave motion. The serving
time is in r. 61.03.1 (3) (15 days), reached through r. 62.02 (3). So the
30 days modifies a time the referenced subrule no longer contains. Both
vendored texts were read (family-law-rules.txt ~line 7647,
rules-of-civil-procedure.txt ~line 14555). The published answers do not state
the 30 days; do not add it back from r. 38 (2) alone. Found by an independent
reviewer of run-18.

## Case types the saved text cannot yet support (2026-10-07)

Written while adding the case-type plan (`src/lib/case-system/intake/moreClaimTypes/plan.json`,
brief `scripts/content/MORE_CASE_TYPES_BRIEF.md`). Each author left a type out when no saved
text states the law it rests on. To add one, save the source first (corpus or
`docs/sources/decisions/` with a README entry), then write the type.

- **Saved the same evening and written (batches gaps-1 to gaps-4):** Trust in Real Estate
  Services Act, 2002 (e-Laws `02r30`), Travel Industry Act, 2002 (`02t30`), Funeral, Burial and
  Cremation Services Act, 2002 (`02f33`), Ticket Sales Act, 2017 (`17t33`), Ontario New Home
  Warranties Plan Act (`90o31`), plus Arthur Wishart Act (`00a03`), Partnerships Act (`90p05`),
  Wages Act (`90w01`), Execution Act (`90e24`), Digital Platform Workers' Rights Act, 2022
  (`22d07`) and Charities Accounting Act (`90c10`), all fetched by Vendor Sources run
  37702637576. Decisions: Antrim (2013 SCC 13, SCC item 12887) for private nuisance, Scalera
  (2000 SCC 24, item 1786) for battery, Merrifield (2019 ONCA 205, ontariocourts.ca .htm) on
  harassment. SCC item ids were found by web-searching the exact case title plus "SCC Cases".
  Still unsupported: trespass to land (Scalera is trespass to the person), an assault with no
  contact, the right to cut back a neighbour's branches.
- **Saved later the same evening (Vendor Sources run 37709989300) and written (gaps-5, gaps-6):**
  Air Passenger Protection Regulations (SOR/2019-150), Copyright Act, Energy Consumer Protection
  Act, 2010 (`10e08`), Ontario Works Act, 1997 (`97o25a`), ODSP Act, 1997 (`97o25b`), Solicitors
  Act (`90s15`), Law Society Act (`90l08`), Mortgage Brokerages, Lenders and Administrators Act,
  2006 (`06m29`), Securities Act (`90s05`). TMS Lighting (2014 ONCA 1) is about proving
  nuisance and trespass damages only; it does not state what trespass to land requires, so
  trespass is still left out. `verifyIntakeCoverage` now accepts laws-lois.justice.gc.ca, as
  the catalogue check already did.
- **Not saved, so the type was left out:** the Montreal Convention and Carriage by Air Act
  (baggage amounts), courier
  liability, telecom (CCTS) and utility rules, the law on immigration consultants and paralegal
  fees, investment and mortgage-broker Acts, copyright and other IP statutes, CRA/EI/CPP and
  social-assistance appeal law.
- **No saved statement of the common-law wrong:** private nuisance (noise, smoke, tree roots,
  overhanging branches), trespass to land (encroachment, shared driveway, people or pets
  crossing), assault and battery, harassment, sharing intimate images, ownership of a pet after
  a breakup.
- **Saved but only partly:** Arthur Wishart Act (franchise), Partnerships Act, Education Act,
  Wages Act and Execution Act (garnishment limits), Ontario New Home Warranties Plan Act,
  Digital Platform Workers' Rights Act — the types that touch these rest on general contract or
  negligence law and say so.
- **Sites the catalogue check does not accept as sources:** stepstojustice.ca (CLEO),
  tribunalsontario.ca, tarion.com. Several authors had usable saved pages from these; adding
  a domain to `OFFICIAL` in `verifyCatalogueVerification.ts` is a decision for the site owner.

Two things this cost time on:

- Decision quotes were not checked by code until this date: a record citing a saved decision
  was taken on trust. `verifyCatalogueVerification` now reads `docs/sources/**/*.txt` and
  compares decision quotes on letters and digits only, because PDF text splits words and
  apostrophes across lines ("defendant\n’s"). A one-word change is still caught (negative
  control). Cite the `.txt` file, not the `.pdf`, so the quote is checked.
- Thirty saved decisions had no public link, so authors could not cite them (Vout v. Hay, BCE,
  D.B.S., Matthews, Jaffer ...). `publicSourceUrl.ts` now maps every saved decision to the
  "Retrieved from" address in `docs/sources/README.md`, and a derived `.txt`/`.html.txt` opens
  the same page as its PDF.
- Authors running at the same time must not share helper-script names in the scratchpad: one
  author's `gen.py` overwrote another's and blanked a batch's fingerprints once.

### ontariocourts.ca `.htm` decisions: re-extract from the raw page (2026-10-07)

`fetchDecisionPages.sh` strips tags line by line, so a tag split over two lines in an
ontariocourts.ca `.htm` page (Word-exported, `<span\nstyle=...>`) leaves CSS and half-tags in
the text (about a third of the lines for Merrifield and TMS Lighting). The two saved files were
re-extracted from the `.raw` page with a real HTML parser (drop `<script>`/`<style>`, break on
block tags). The SCC `?iframe=true` pages did not have this problem. A decision saved under
`docs/sources/decisions/` is searched by the library only once it is listed in
`scripts/retrieval/decisionSources.ts` and the index is rebuilt.

The same pages are windows-1252 and declare no charset (bytes 0x92, 0x93, 0x94, 0x96, 0x85, 0xA0). Read as UTF-8, every
apostrophe, quote and dash became U+FFFD: 387 lines of TMS Lighting and 187 of Merrifield (found 1 Jan 2027). Each
character was put back from the page fetched again, in page order, checked by the letters on both sides.
`fetchDecisionPages.sh` now converts a page that is not valid UTF-8 from windows-1252 first, and
`test:decision-saves` fails on any U+FFFD in `docs/sources/decisions/*.txt`. The statute texts under
`docs/sources/corpus/` still hold U+FFFD, almost all in French terms ("Français", ("réclamation")).

## Official pages that state an old figure (2026-10-08)

The Superior Court's "Steps in a civil case" guide (ontariocourts.ca, saved as
`scj-steps-to-a-civil-case`) still says the Small Claims limit is $35,000. It has been
$50,000 since October 1, 2025 (O. Reg. 626/00, s. 1 (1); ontario.ca "Small claims court:
suing someone"). The law exam caught the site repeating $35,000. Such passages are listed
in `docs/sources/corpus/superseded.json` (source, phrase, the law in force) and
`readPassage` never hands them out. Add an entry whenever an official page is found to
lag the law; re-fetching does not help while the page itself is stale.

## Next-step card, walkthrough fixes (2026-10-13)

Established while fixing the card's time limits, fees, filing and service:

- **No saved source gives the Toronto city clerk's address for a s. 42 (6) notice.**
  `grep -ri "city clerk" docs/sources` finds only the City of Toronto Act itself. The
  card names who receives the notice ("the city clerk"), as the section does, and states
  no address; test:next-step-practical fails on a notice line that looks like a street
  address or postal code. Save an official City of Toronto page before adding one.
- **Mandatory information program and a motion to change: r. 8.1 (1) para. 6** covers
  "A motion to change a final order or agreement under rule 15, except motions that deal
  only with changing child or spousal support." A support-only motion to change is outside
  it; the card folds that limit and quotes para. 6.
- **Serving a municipality is Rules of Civil Procedure r. 16.02 (1) (b)**, not (i) (the
  ledger's guess); (i) is an absentee.
- **Family fee list (O. Reg. 293/92, s. 1.2 (1)) names no fee for a motion to change.**
  The ontario.ca family fee table (which presents O. Reg. 293/92 and 417/95) names none
  either. **O. Reg. 417/95 (Superior Court of Justice – Family Court – Fees) needs
  vendoring** (e-Laws `.doc`, like the other regulations): until it is saved, the card
  speaks only for O. Reg. 293/92 and the Ontario Court of Justice, and tells a Family
  Court branch case that its fee is set by that regulation and to ask the office
  (`FAMILY_COURT_BRANCH_FEE`).
- **The OCJ courthouse email list mixes criminal, bail and family offices**
  (`ocjCourthouses.json`): "Toronto Regional Bail Centre", `Ottawa.criminal@`,
  `yorkcrim@`, `criminalcourt.cornwall@`, Milton's "– Criminal" email. Toronto's family
  courthouses are the entries "311 Jarvis Family" and "47 Sheppard Family" (region
  Toronto), not a city "Toronto". The card lists an OCJ entry only where the list marks it
  family (in its name or an email label). Superior Court location addresses can carry a
  criminal office line ("Criminal Trial Office, 361 University Avenue"); the card shows only
  a location's family-service address (empty for every family service as saved).
- **r. 13 (1) (b)** binds the party a support/property claim is made against to file a
  financial statement within their time to answer, answer or not. Never fold Form 13/13.1
  on a responding step.
- **r. 5 (1) opens "Subject to sections 21.8 and 21.11 of the Courts of Justice Act"**:
  where the Family Court sits, CJA s. 21.8 (1) sends the Schedule's proceedings there.
- **Small Claims garnishment service order: r. 20.08 (6.1)** (debtor within five days of
  serving the garnishee), (6.2) (a financial institution at its branch), with
  r. 8.01 (8) (a)/(b) for what goes to whom.
- **Small Claims fifth day on a weekend:** never "the rules don't say". r. 8.07 (2) gives
  the fifth day; r. 3.01 moves the last day of a period that falls on a holiday. Say
  those two things and "confirm with the court office" (test:service-dates runs
  `assertsAbsenceProblems` on the note).

## Family round 4, walkthrough run 38525903567 (2026-10-14)

- **The rule that says a final order is changed by Form 15 is r. 15 (5), not r. 15 (2).**
  r. 15 (2) says which orders rule 15 applies to ("a final order", a filed support
  agreement, a filed arbitration award); r. 15 (5): "a party who wants to ask the court to
  change a final order or agreement shall serve and file a motion to change (Form 15)".
  r. 15 (4) starts it where rule 5 would start a new case. Cite (5) for "how do I change it".
- **r. 15 (10) counts the responding party's time from when THEY receive the motion**
  ("no later than 30 days after the party responding to the motion receives the motion to
  change"). The moving party is asked when the other party received it, not when they
  themselves were served.
- **Neither Child Support Guideline says "paying parent" in its table rule.** O. Reg. 391/97
  s. 2 (1) "table" and SOR/97-175 s. 3 (3) both pick the province of the parent or spouse
  "against whom an order is sought"; s. 3 (1) (a) bases the amount on that same person's
  income. "Paying parent" appears only in O. Reg. 391/97 s. 21 (4), about disclosure. The
  table card says "the parent the order is sought against" and that it "may be you",
  citing s. 3 (1) (a), and goes no further.
- **The family fee exemption covers support under the FLA.** O. Reg. 293/92 s. 1.2 (2) (a)
  and O. Reg. 417/95 s. 2 (a) exempt proceedings under the CLRA and the FLA "(except Parts
  I and II)": Part III support is exempt. Fees attach to a divorce (Divorce Act) or a claim
  under FLA Parts I and II (net family property, the matrimonial home). Do not write "if the
  case also claims support" as the condition for the fees.
- **Form 35.1 is named in the saved text of only one answer step.** r. 35.1 (1) requires it
  with an application, answer or motion to change claiming parenting; the published answer
  for `family:respondent:served-time-to-answer-running` names "Form 35.1", the late-answer and
  motion-to-change steps say only "the papers rule 35.1 requires". test:next-step-practical
  refuses a card form the step's own text does not name, so 35.1 is on the first step only.
- **The family record's labels are the site's words.** `userWordsOf` passes the saved `facts`,
  which FamilyIntake writes as "Label: value" lines. "Children and parenting details:" made a
  support-only motion to change read as a parenting case, so r. 8.1 (1) para. 6's
  support-only exception never applied. The labels are stripped (`FAMILY_NARRATIVE_LABELS`,
  checked against buildNarrative by test:next-step). Add a label there when you add one to
  the narrative.

## Round-4 review fixes, Small Claims (2026-10-14, walkthrough run 38525903567)

- **"3 business days or less away" is counted from the guide's own example.** The
  outside-Toronto paragraph of `ontario-file-small-claims-online`: "if your court date
  is on Tuesday, February 9 , you cannot submit documents online after Wednesday,
  February 3". That fits exactly one reading: count the business days AFTER today, up
  to and including the deadline (from Wed 3 Feb: Thu, Fri, Mon, Tue = 4, still open;
  from Thu 4 Feb: 3, closed). `businessDaysAway` (nextStepPractical.ts) does this, and
  test:next-step-practical re-derives it for every year Feb 9 is a Tuesday. **The
  Toronto paragraph's example ("after Monday, February 1") fits no count of business
  days** -- do not use it. Neither guide defines "business day": the card treats a day
  as one only if it is a weekday, not a holiday in EITHER calendar (r. 1.02 or the
  Legislation Act -- the two-calendar trap), and not an announced court closure
  (courtServiceNotices.json). That can only warn early, never late. Whenever a weekday holiday (in either calendar, e.g.
  Good Friday, Easter Monday, Civic Holiday) decided the answer, the card says the deadline
  "may be" 3 business days away or less: neither guide says whether a holiday is a business
  day. The civil guide carries the same limit ("3 business days or fewer away").
- **The civil online guide names no other way to file** when the portal is closed to a
  deadline; the Small Claims guide names three (in person at the courthouse, by mail,
  by email). The civil card says "the court office can tell you how", nothing more.
- **Mail near a deadline:** r. 8.07 (2) (mail, fifth day after mailing) and r. 8.07.1 (2)
  (courier, fifth day after the courier confirms delivery); email counts the day it is
  sent, or the next day after 4 p.m. (r. 8.08 (4)), to the address in r. 8.08 (1) (a).
- **Garnishee's name and address: r. 20.08 (3) (a) (vi)** ("the name and address of the
  named garnishee to whom a notice of garnishment is to be directed"). The after-judgment
  guide (`guide-after-judgment`, heading "Information needed to proceed"): "If you are
  garnishing wages, you must know the correct legal name and address of the employer."
  Under "Examination Hearing" it says an examination may give the creditor the
  information needed to request a garnishment, such as where the debtor works or banks.
  The next sentence of the first passage ("the employer may have a case for ignoring
  the order") reads as a prediction and is not quoted.
- **The examination's timing is r. 8.01 (12)** (served 30 days, filed with proof 3 days
  before), applied to the notice of examination by r. 20.10 (3). The unpaid-judgment
  answer proves those sentences from the guide; the rule is shown beside them
  (sentenceRules.ts), the published text untouched.
- **Defendant's claim fee: O. Reg. 332/16, s. 1 (2), para. 3, $108** (same as an
  infrequent claimant's claim, para. 1).
- **The family fee page's "file online" sentence** is "Starting October 14, 2025, there
  are different online portals to file court documents online depending on the region
  or level of court you are filing in." (`ontario-fees-family`, under "Paying family
  court fees online"); "Use the Justice Services Online portal for matters outside of
  Toronto." alone does not say documents are filed there.
- **Every source's checked date** comes from the manifest's `retrievedAt`; a court
  decision's (not in the manifest) from the "Downloaded" date docs/sources/README.md
  records for its file, or for the section whose table lists it; a past version of a
  law (`historical/`) the same way. `scripts/content/buildSourceDisplay.ts` builds the
  table; **re-run it after `rules:fetch` or any new decision**, or test:published-library
  fails on the stale table.

### O. Reg. 302/18, lien action procedures, vendored (2026-10-14)

`180302_e.doc` resolves on the `.doc` route (Vendor Sources run 38626860069, 12,258
characters, consolidation from January 1, 2026). Worth knowing before blaming a
"20 days" in a lien answer on the wrong rulebook: s. 2 (5) sets the time for a
statement of defence to a lien claim at **20 days**, the same number as the civil
rules. The 2026-10-13 lien walkthrough's error was the **stage**, not the number:
the homeowner had a lien registered on title and had not been served with any
claim, so no defence was due at all. Also in it: the claim is issued in the county
where the premises are (s. 1 (1)) and served within 90 days of issue (s. 1 (2));
a counterclaim must accompany the defence (s. 2 (2)); rule 50 (pre-trial) does not
apply (s. 10 (9)); interlocutory steps need the court's consent (s. 13).

## C1 (Toronto notice drafting): the public "how to file a claim" page never names the City Clerk (2026-10-16)

Looked for the physical/mailing address to serve a s. 42 (6) notice "upon ... the
city clerk" (City of Toronto Act, 2006), to let the notice step tell a Toronto
sidewalk/road claimant exactly where to send it, and to let a drafted notice carry
a real delivery address.

**Dead end, worth recording so it is not re-walked:** toronto.ca's own public claims
pages (`.../make-a-claim-against-the-city/` and its `how-to-file-a-claim` subpage)
never mention the City Clerk, a Claims office, or a Legal division by name. They
give one address for claims sent by mail or courier -- "Claims, City Hall, 100
Queen St. W., 5th Floor, East Tower, Toronto, Ontario, M5H 2N2" -- and push most
claimants to an online Claim Submission Web Form instead. The City Clerk's Office
is a real, separately-named office at City Hall (letterhead confirms "City Clerk's
Office, City Hall", legdocs PDFs), but nothing found so far says that notice served
at the "Claims" address satisfies the statute's "served upon ... the city clerk,"
or that the Clerk's Office has designated Claims to receive s. 42 (6) notices.

**Before shipping an address for this:** either find an official source that ties
the Claims address (or the Clerk's Office's own address) explicitly to s. 42 (6)
notice service, or default to naming the City Clerk's Office at City Hall (100
Queen St. W., Toronto, ON M5H 2N1 per its own letterhead) rather than the Claims
department, since that is who the statute actually names. Do not cite the Claims
page's address as satisfying s. 42 (6) without that confirmation -- it is the
easy-to-find address, but easy-to-find is not the same as correct here.

### C1 follow-up: this sandbox cannot vendor toronto.ca at all (2026-10-16)

Tried to finish C1 by vendoring the "how to file a claim" page properly (new
`practicalSources.ts` entry, `docs/sources/corpus/toronto-how-to-file-a-claim.txt`,
a `NOTICE_HOW` line citing it, and the matching check in
`verifyNextStepPractical.ts`'s `lines` array) -- the same pattern `ontario-fees-family`
etc. already use. Two blockers, both environmental, not legal-research ones:

1. **The sandbox shell cannot reach toronto.ca.** `curl` through the agent proxy
   gets `connect_rejected` / HTTP 403 -- toronto.ca is not on this session's
   network allowlist (`npm run rules:fetch` would fail the same way; it was not
   tried, since the direct `curl` check already answered it).
2. **WebFetch does not return true verbatim text for this page.** Asked twice
   for a word-for-word dump; both times it summarized instead, and the two
   summaries did not even agree with each other on the address's own punctuation
   ("Toronto, Ontario, M5H 2N2" the first time, "Toronto, ON M5H 2N2" the second).
   A `cite()` quote has to match the vendored text byte for byte
   (`verifyNextStepPractical.ts` / `verifyStageMap.ts`'s corpus check), so an
   AI-paraphrased fetch cannot be the source text no matter how confident it
   reads -- this is exactly the failure the pipeline's own verifier step exists
   to catch, just hit one level up, at the point of fetching the source at all.

**What would unblock this:** either toronto.ca added to this session's allowed
hosts (Settings > Capabilities, or an org owner's network settings), or the page
manually downloaded and saved under `docs/sources/` the way a CanLII decision is
(README.md recording the URL and download date) -- then the code change itself
(new source id, `NOTICE_HOW` line, verifier line) is small and already scoped
above. Until one of those happens, do not cite this address from a WebFetch
summary; the address is very likely right (it is the City's own public page for
exactly this kind of 10-day road/sidewalk notice) but "very likely right" is not
"retrieved and read."

### C1 closed: human-snapshot, the technique built for exactly this (2026-10-16)

The site owner saved the page itself (Ctrl+P, Save as PDF, from a working
browser) and attached it, so neither blocker above mattered in the end --
`docs/sources/snapshots/toronto-how-to-file-a-claim.pdf` is the City's actual
page, read and vendored, not a WebFetch paraphrase and not an approximation.
Worth recording what made this fast once the file existed: `corpusSources.ts`
already has a `format: "human-snapshot"` source type built for pages a
previous session identified as unfetchable (TICO, FSRA, etc. --
`docs/infra/human-list.md`), with its own provenance check
(`verifySnapshotProvenance.ts`) and `pdftotext -layout` extraction already
wired into `extractText.ts`. So this was not a new mechanism, just the first
time it was actually used end to end:

1. Saved PDF under `docs/sources/snapshots/`.
2. One `CorpusSource` entry in `practicalSources.ts`
   (`id: "toronto-how-to-file-a-claim"`, `format: "human-snapshot"`,
   `tier: "practical"`, a `snapshot` block with `localPath`, `savedAt`,
   `savedBy`, `becauseUnfetchable`).
3. The new id added to `CorpusSourceId`, `OFFICIAL_URLS` and `SOURCE_NAMES`
   in `citations.ts` (it is a `RuleCitation["sourceId"]`, the same as any
   fetched source).
4. `npm run rules:fetch -- --only toronto-how-to-file-a-claim` vendored it
   into `docs/sources/corpus/toronto-how-to-file-a-claim.txt` and
   `manifest.json` -- reads the saved file from disk, never the network.
5. A new line added to `NOTICE_HOW["city-of-toronto-act-2006"]` in
   `nextStepPractical.ts`, citing the new source for the City Hall mailing
   address, plus its `SOURCE_SAVED_ON` date.

**The one real fix needed:** `verifyNextStepPractical.ts` had a check written
when the address genuinely did not exist anywhere --
`"no notice line states a clerk's address"`, asserting zero address-shaped
lines. That check pinned the ABSENCE as the permanent property, so adding the
now-sourced address failed it, exactly the trap CLAUDE.md s. 5 warns about
("a check that pins today's value calls an improvement a regression"). Rewrote
it to assert the real property instead: every address-shaped line must cite a
source whose OWN quote contains an address. That catches a future invented or
misremembered address while allowing a properly sourced one.

**Environment note for a future session:** this sandbox could not run
`npm install` at all (`registry.npmjs.org` itself returns `connect_rejected`
through the agent proxy -- Capabilities > Allow network egress was off).
`tsx` and `tsc` from the broken local `node_modules` failed outright. Fallback
used: `/opt/npm-tools/node_modules/.bin/tsx` (present system-wide, not from
this repo's own install) ran every verification script
(`verifySnapshotProvenance.ts`, `verifyNextStepPractical.ts`,
`verifyStageMap.ts`, `fetchCorpus.ts`) cleanly, and `/opt/node-tools/node_modules/.bin/tsc`
ran the typecheck -- its errors were all pre-existing `@types/node` /
`@playwright/test` resolution gaps in this environment's broken install, none
in the files this session touched. `npm run test:fixtures` could not run at
all (`Cannot find module 'openai'`) and was skipped: it needs a live,
billed OpenAI call CLAUDE.md s. 7 already marks manual-only, and this change
touches only the deterministic practical-content citation table, not
intake/extraction, which `verifyNextStepPractical.ts` and `verifyStageMap.ts`
already check end to end.

## Pictures of a court form's first page, from the official PDF (2026-10-24, step 2)

**What works.** The per-form PDF addresses are the ones recorded in
`src/lib/content-library/forms/officialFormLinks.json` (read from the index pages by
`scripts/forms/fetchOfficialFormLinks.ts`, see "ontariocourtforms.on.ca" above, where the
pattern was once recorded as unknown: it is not guessed, it is read from that file). From
the development machine's own shell a plain `fetch`/`curl` of one of those PDFs returns
HTTP 200 `application/pdf` (Small Claims Form 7A: 189 KB). `scripts/forms/captureFirstPageTops.ts`
renders page 1 with `pdfjs-dist` (already a dependency, legacy build) inside Playwright's
Chromium (no `canvas` package needed), keeps the top 30%, and writes `public/form-tops/`.
Each picture's title, form date, PDF address and the day taken are recorded in
`src/lib/case-system/situation/firstPageTops.json`; `test:situation` checks every record
against `officialFormLinks.json` and that each image exists.

**Traps.** pdfjs 6 takes `getDocument({ url })`, not a bare string (it throws "expected
either `data`, `range`, or `url`"). Re-run the capture when `officialFormLinks.json` gains a
new form version, or the recorded date will no longer match and the suite fails, which is
the intended signal.

### Statute of Frauds before the 1994 amendment: not on e-Laws (2026-10-26)

Asked: what S.O. 1994, c. 27, s. 55 changed in s. 4 of the Statute of Frauds (R.S.O. 1990, c. S.19).

- **The current consolidation is the earliest e-Laws holds.** `90s19_e.doc` (fetches, 200) reads
  "CONSOLIDATION PERIOD: FROM DECEMBER 9, 1994 TO THE E-LAWS CURRENCY DATE"; December 9, 1994 is
  the day s. 55 came into force. No historical version exists before it: `90s19_eV001.doc`,
  `90s19_eV002.doc`, `elaws_statutes_90s19_ev001.doc` and `_ev002.doc` all answer 403 Access Denied.
- **The amending Act's own text is not fetchable either.** Source law from 1994 as a `.doc`
  (`s94027_e.doc`, also `S94027_e.doc`) answers 403 Access Denied, and
  `ontario.ca/laws/statute/s94027` is JS-rendered (empty to a fetch).
- So what s. 55 removed cannot be confirmed from e-Laws. Routes left: the printed 1994 Statutes of
  Ontario, or a copy a person downloads and saves under `docs/sources/` with its README entry.
  Until then, nothing about the pre-1994 wording of s. 4 reaches a user.

## Citations: subsection, title with its year, no added reason (2026-10-27, Charter re-test)

What the check is: `npm run test:citations` (scripts/verification/verifyCitations.ts), using
`src/lib/case-system/retrieval/citationCheck.ts`. It runs over every quoted citation (960 at the
time of writing; 755 compared subsection by subsection) and every source name.

Things that cost time and are worth knowing:

- **The chunker cuts passages as ranges of subsections** ("s. 49 (1)-(2)"). A citation built from a
  passage named the whole range even when the quote was in one subsection. `pinpointForQuote`
  narrows it; checkedAnswer.ts uses it for every chat source.
- **Reading subsection markers needs care.** A marker after "subrule", "subsection", "clause" or
  "paragraph" (with or without a number: "subrule 6 (4)") is a cross-reference, as is one after
  "rule"/"section" plus a number, a comma, "and", "or" or "to". A marker after a heading word
  ("Application of other rules (2)", "Failure to follow rules (8.1)") is a real start. A passage can
  open partway through a subsection: the text before its first marker belongs to the first
  subsection of its range.
- **e-Laws' consolidated text omits the short-title section** ("Omitted (enacts short title of this
  Act)"). An Act's own title, year included, is the heading line above its chapter line
  ("S.O. 2019, chapter 1"). A regulation's heading names its parent Act, so only statutes are read.
- **Do not correct a title in the corpus manifest or the index without re-embedding.** The title is
  part of `embeddingInput`, so it is inside every passage's hash (`passageHash`): editing it made
  every passage of that Act unreadable (`readPassage` returned nothing), silently. The displayed
  title is corrected in `sourceDisplay.generated.json` (`title`, from the heading), which
  `passageItem` uses.
- r. 14.01.1 (2) and (3) say what the leave sentences after "a claim within the Small Claims limit
  needs leave" say; they are shown beside them (sentenceRules.ts). r. 13.1.01 does not say a place
  is appropriate "because the events occurred there"; (2) asks for a county with a rational
  connection, on the factors in 13.1.02 (2) (b).

### What the Small Claims Court can order (2026-10-29, owner's item H1)

Retrieved 2026-10-29 from `https://www.ontario.ca/laws/docs/90c43_e.doc` (Courts of Justice Act,
consolidation from December 11, 2025; last amendment 2025, c. 24, Sched. 7), read as text:

- s. 23 (1): "The Small Claims Court, (a) has jurisdiction in any action for the payment of money
  where the amount claimed does not exceed the prescribed amount exclusive of interest and costs;
  and (b) has jurisdiction in any action for the recovery of possession of personal property where
  the value of the property does not exceed the prescribed amount."
- s. 25: "The Small Claims Court shall hear and determine in a summary way all questions of law and
  fact and may make such order as is considered just and agreeable to good conscience."
- s. 96 (3): "Only the Court of Appeal and the Superior Court of Justice, exclusive of the Small
  Claims Court, may grant equitable relief, unless otherwise provided."
- s. 97: "The Court of Appeal and the Superior Court of Justice, exclusive of the Small Claims
  Court, may make binding declarations of right, whether or not any consequential relief is or
  could be claimed."

So the Act gives the Small Claims Court actions for money and for the return of personal property
(s. 23 (1)); equitable relief and declarations are expressly excluded (ss. 96 (3), 97). An order
to apologise is neither money nor property. s. 25's "such order as is considered just" sits within
the s. 23 jurisdiction; no decision was read for this note, so nothing here rests on case law.

## Official form PDFs: filling the court's own boxes (2026-11-14)

**What works.** The official Small Claims PDFs (`-fil.pdf`, e.g. Form 7A `scr-7a-aug22-en-fil.pdf`, Form 1A
`scr-1a-jan21-en-fil.pdf`) are ordinary AcroForm forms, not XFA: Form 7A has 60 named boxes over 4 pages, Form 1A
67 on one page. They are **encrypted** (`/Encrypt`, `/Filter/Standard`: owner-password protection; they open
without a password). **pdf-lib cannot read them**: `PDFDocument.load(bytes, { ignoreEncryption: true })` logs
"Invalid object ref" for the object streams and then throws "Expected instance of PDFDict, but got instance of
undefined" at the page tree, so the repository's `app/api/generate-form` (pdf-lib) never filled them. **pdf.js
(`pdfjs-dist`, legacy build) does**: `getAnnotations()` lists every box (`fieldName`, `fieldType`, `checkBox`,
`rect`), `doc.annotationStorage.setValue(annotation.id, { value })` fills one, and `doc.saveDocument()` writes the
filled file as an update of the original, so layout, fonts and wording stay the court's. Reading the saved file back
with pdf.js returns each value. Used by `src/lib/case-system/forms/officialPdf.ts`; checked by `test:form-maps`.

**Traps.**
- Form 7A's plaintiff and defendant "Also known as" boxes share one field name ("Any other names the plaintiff is
  known by"), so a value prints in both. The map leaves it blank on purpose.
- pdfjs 6 has no `isEvalSupported` option and no `PDFDocumentProxy.destroy()`; destroy the loading task instead.
- To look at a filled page, render it with pdf.js and `@napi-rs/canvas` (already installed); the test renderer's
  substitute font spaces letters out, which is the renderer, not the file.
- Form 7A has room for one plaintiff and one defendant; the rest go on Form 1A ("Additional plaintiff(s) / defendant(s)
  listed on attached Form 1A"), three to a copy.

**The forms after 7A (2026-11-15, Lane B).** Small Claims 9A and 8A, Family 8, 10, 13 and 13.1 downloaded from the
`static/media/uploads/courtforms/...` URLs the repository already records (plain `curl`, 200, `application/pdf`); all
are AcroForm, none XFA, all read and fill with the same pdf.js route. Box counts (unique names): 9A 66, 8A 97, Family 8
159, 10 86, 13 344, 13.1 327. What is not what it looks like:
- **Family Form 8 has no `-fil` file**: `family/08/flr-8-jun25-en-fil.pdf` answers 404. The plain `flr-8-jun25-en.pdf`
  has 159 fillable boxes anyway. Do not conclude from the missing `-fil` name that a form is not fillable.
- **Family Form 13 is not encrypted** (no `/Encrypt`), unlike every other official form here, and it has **24 radio
  buttons** (its Yes/No pairs on page 6), the only ones in these forms. `pdfBoxes` reports `radio`; `fillOfficialPdf`
  refuses a value for one until a map needs it.
- **Family Form 10 ships with text in a box**: "Facts that form the legal basis for my position in paragraph 2" reads
  back "1. " from the blank official PDF (its own numbering start). A read-back test must expect it.
- **Family Form 13's "Applicant" box is a text box** where a tick belongs (its "Respondent" box beside it is a check
  box). Form 13.1 has two proper check boxes for the same choice.
- **Family Form 8's child rows skip a number**: the "Now Living With" boxes are numbered 1, 2, 3, 4, 6, 7 (child 5's
  is "6"). Form 8A has "Name of  director 5" with two spaces. Copy box names from the PDF, never retype them.
- 9A's plaintiff and defendant "also known as" boxes have their own names, so (unlike 7A) both can be filled.
- `test:parties-never-to-ai`'s import walk did not follow a bare `import "x";` (no `from`): a planted one in a form map
  went unseen. Fixed the same day; the walk follows it.

**Text that does not fit a box (2026-11-15, Lane B).** pdf.js 6.3 cuts text off silently when it fills a box; found by
reading its own drawing (`page.getOperatorList({ annotationMode: AnnotationMode.ENABLE_STORAGE })`: per box a
`beginAnnotation` with its rect, `setFont` with the size used, `setTextMatrix`/`moveText` for each line, `showText` with
each glyph's width), now `scripts/verification/pdfDrawnText.ts`, the judge in `verifyFormTextFit.ts`:
- **A box with a fixed font size cannot shrink** (most of Form 9A and Form 1A: 10pt Arial; Family 10's applicant boxes:
  12pt, one line, 200pt wide). pdf.js has no way to set a size from outside: `annotationStorage` takes only `value`
  (and `rotation`, flags), and the saved field keeps its own `/DA`. An ordinary address does not fit Family 10's box: the
  postal code was lost below it.
- **A box sized to fit (font size 0) shrinks without limit**: two parties' names joined in one Family box drew at 1pt.
- **In a box of several lines, pdf.js's `_splitLine` skips the first glyph of each new line when it measures** (it sets
  `i = lastSpacePos + 1` and the loop's `i++` passes over it), so a wrapped line can run one letter past the box (the
  "t" of "not" was cut on Form 7A); and its auto size checks `lines * fontSize` against the height, not the line height
  (1.35 x), so the last lines fell below the box.
- Layout to copy when predicting: 2pt padding left and right, 1pt above and below; a multi-line box holds
  `round((height - 2) / (1.35 * size))` lines (at least one), each an equal share of the height, from the top; a fitted
  multi-line box starts from 12pt. Glyph widths are Helvetica's for both Helv and Arial boxes (pdf-lib's standard-font
  metrics give the same numbers).
- The way round it (`src/lib/case-system/forms/textFit.ts`): give pdf.js text already broken into lines that fit at the
  size it will use, so it never breaks a line; leave a value that cannot fit at a readable size (6pt; 8pt for several
  lines) out of the box, with the whole value on screen to write by hand. Box sizes: `npm run forms:geometry`.
- Rendering to look: the test renderer's substitute font spaces letters out and looks wider than the real one, so a
  render that seems to clip at the right edge must be confirmed with the operator list before it is called a fault.

**Attached pages, and the sources saved for the wording list (2026-11-15, Lane B, second round).**
- **Adding pages to an official form:** pdf-lib still cannot open the encrypted official PDFs, but pdf.js 6.3 can
  assemble one: `doc.extractPages([{ document: null }, { document: otherPdfBytes }])` returns a new PDF of the open
  document's pages followed by the other's.
  - **Trap:** assembled from the open document with values set in `annotationStorage`, every box came out EMPTY. Fill
    and `saveDocument()` first, then open the saved bytes and assemble: the values are kept
    (`officialPdf.ts filledFormPdf`).
  - The result is written fresh, without the official file's owner-password protection.
- **The tick on Form 7A's "ADDITIONAL PAGES ARE ATTACHED"** draws ZapfDingbats character 110 ("■", the form's own
  mark). The test renderer has no ZapfDingbats and shows an outline: confirm a tick from the operator list, not by eye.
- **Interest Act (Canada), Justice Laws `FullText.html`:** the page carries the Act **and its "AMENDMENTS NOT IN
  FORCE"**, which include two complete replacement texts of s. 4 (1996, c. 17; 2001, c. 4). A search for "4 (1)"
  finds those first. The section in force is the one under the marginal note "When per annum rate not stipulated", in
  the body of the Act (line 59 of the saved `.txt`).
- **ontario.ca/locations/courts/** (the Ministry's court directory) is served as plain HTML: an A to Z index of every
  courthouse address, linking 144 courthouse pages (`/locations/courts/<id>-<city>-<street>`). No single official page
  pairs the Ontario Court of Justice's courthouses with their addresses.
- **The 144 courthouse pages (saved 15 Nov 2026, `scripts/sources/fetchCourthousePages.ts`) do NOT say which court runs
  a service.** Each lists types of court ("Family Telephone: …", "Small claims …", "Civil …"), never "Ontario Court of
  Justice family" or "Superior Court of Justice family". Only 3 mention the Ontario Court of Justice: 10 Armoury Street
  in its own name, and Red Lake and Sioux Lookout giving Dryden's mailing address. None mentions the Superior Court.
  The round-3 note that "only a courthouse's own page names its court" came from checking one page, the exception;
  it was wrong.
  - A page URL needs its **trailing slash**. Without it the server answers 302 with a bot-check script (perfdrive),
    not the page.
  - One request every 3 seconds met no bot check across all 144.
  - Every page has the same layout: the name on `.txt` line 7, the address on the lines up to "Get directions". But
    **311 Jarvis St. has no "Types of court and contacts" section at all**, so "is this a courthouse page" is told by
    the title ("… | Courts | ontario.ca"), not by that section.
  - The pages write apostrophes as `&#x27;` and the city line as "Milton , Ontario" (a space before the comma, from the
    markup). `pageText.ts` now decodes numeric character codes; the space is kept as on the page.
- **Never import a fetch script to reuse a helper.** Importing `fetchFormSources.ts` for `pageText` ran its `main()`,
  which fetched the saved sources again and overwrote them (15 Nov 2026). The interest-rate page came back with a new
  sha256, because the page changes between fetches. `git checkout` restored them. `pageText` now lives in its own
  module, and each fetch script runs only when it is the script started.
- **The court forms' boxes do not all share one font map** (15 Nov 2026). Many boxes carry their own Helvetica with no
  `/Encoding`, so é, è, ç and € cannot be encoded in them, and pdf.js then saves no drawing for the box and sets
  `NeedAppearances`. Fixed (fifth round) by `fontMaps.ts`; counts and design: `docs/forms/facts-needed.md`, "Printing
  French in the official boxes". To see a box's font, MuPDF (npm `mupdf`, AGPL, outside the project) reads the decrypted
  objects; pdf.js does not expose them.
- **What the court's PDFs allow, learned building that fix (15 Nov 2026):**
  - Every widget, font and the page tree sit inside **encrypted object streams**. pdf-lib cannot read them at all,
    even with `ignoreEncryption` (it cannot find the pages). So the site cannot find fonts at run time; they are listed
    once, at build time, in `fontMaps.json`.
  - **An appended update keeps the protection.** A font object holds no strings or streams, so it needs no
    encrypting; a cross-reference stream is never encrypted (PDF standard). The last cross-reference section's
    dictionary (each file is linearized: `startxref` points near the start) is plain text and gives `/Root`,
    `/Encrypt`, `/ID`, `/Info` and `/Size` to repeat.
  - **pdf.js `extractPages` with one document keeps the protection** (it re-encrypts with the same key); with two it
    writes an unprotected file. And it **splits box names at a full stop**: Family 13's "Value or Amount (0.00) 2"
    becomes "00) 2". Both ruled out a "decrypt, edit with pdf-lib, refill" route.
  - **No two pdf.js fills of a protected PDF are byte-identical**: each string it writes is AES-encrypted with a random
    starting block (`crypto.getRandomValues`). A byte-for-byte check must seed that and stop the clock
    (`verifyFormCharacters.ts` `repeatable`).
  - pdf.js picks a single-line auto-size box's font size from its height only; a value too wide runs past the edge in
    every viewer (MuPDF showed "œuvr|"). `textFit` is what prevents it, so character checks must fill values the way
    the site does (`fitValue`).
- The Ministry's interest-rate page (https://www.ontario.ca/page/prejudgment-and-postjudgment-interest-rates) is plain
  HTML with both tables in the page.
  - **A web search summary of it gave rates that are not the page's:** the saved page's 2026 prejudgment row differs
    from what the search tool said. Read the saved page; never a summary.
- `test:canlii` failed three checks on Windows for every file: its walker built paths with "\" and its declarations use
  "/". Fixed in the suite (paths always "/"); the CanLII guard itself was unchanged. Proved by removing
  `refuseCanliiContent` from the new fetch script: the check then fails and names it.

### Form 10A, and what the forms library says about it (2026-11-26)

- **The current official 10A is the one the library records.** https://ontariocourtforms.on.ca/en/rules-of-the-small-claims-court-forms/10a/
  read on 2026-11-26: "Version Date: Aug. 1, 2022", "Effective From: Jan. 30, 2023". The PDF it links
  (`scr-10a-aug22-fil-en.pdf`, 749,357 bytes, sha256 `246e6d4a…5437f87`) is saved under `docs/sources/forms/`.
- **The library's own stored copy could not be compared.** Staging (`icpvzwxyjsdgyqfkwycw`) has **no `court-forms`
  storage bucket**: its only bucket is `case-evidence` (listed 2026-11-26 through the Storage API). So every
  `court_form_library.file_path` resolves only in production, and the older form filler (`/api/generate-form`) cannot
  load any form on a staging preview. Not fixed (site owner, 26 Nov 2026). The maps never use that bucket: they read
  the PDFs saved here.
- **A wrong lookup row:** `small_claims_form_lookup` row 23 (in `supabase/snapshots/20260822_catalogue_data_snapshot.sql`)
  calls Form 10A "Acknowledgment of Service", "Used to acknowledge service". The form's own title is "Defendant's
  Claim". Left as is (site owner, 26 Nov 2026); do not read form titles from that table.
- **The library's scan was wrong about 10A:** `court_form_fields` marks its PDF `scanned_no_fields`, and
  `pdf_form_inventory` has no 10A row; the PDF has 63 boxes. The old scan most likely used pdf-lib, which cannot read
  the court's protected PDFs (above). Read the boxes with pdf.js (`officialPdf.ts` `pdfBoxes`), not from those tables.
- **Boxes that are not what they look like on 10A:** "Additonal pages are attached because more room was needed" (sic)
  is a text box 8 points square, not a check box; "Claim Number, page 1", "Name of Small Claims Court" and "Address of
  Small Claims Court" each appear twice on page 1 under one name (one value fills both); the PDF's own box names
  misspell "Province - Paintiff" and "Law Society Of Ontraio Number"; the party boxes are named "- Plaintiff" and
  "- Defendant" while the form prints "Plaintiff by Defendant's Claim" and "Defendant by Defendant's Claim".
- **The court PDFs' box names and descriptions are not proofread (Lane B, 19 Dec 2026; owner's round of 18 Dec, C1).**
  Comparing every shown label's words (5,065 boxes on the 57 mapped PDFs) with the words printed on the same PDFs'
  pages found 80 boxes on 16 forms with typos or mangled words. Examples: 15A names 18 boxes "plantiff"; 7A has
  "Paintiff's representative's postal code"; Family 15 gives "Form 351" for Form 35.1 and "wwwformsssbgovonca" (the
  dots and brackets were stripped from the field names); Family 15B describes one box as "undefined"; Family 8A's two
  choice lists are "Dropdown41"/"Dropdown42"; three Family tables name their boxes "<column>Row<n>". The printed page
  text was right in every case, so it serves as the word list: test:box-labels check 9 uses it, plus a short list of
  correct words the forms never print. The fixes are in `forms/maps/labelCorrections.ts`, the PDF's words kept beside
  each. The box names themselves never change: the filler writes by them.
  A box's number is not always a bare digit, and repeated blocks are not always named alike. Small Claims 8A names its
  fourth jurat line "City, town, etc 3a". 1A spells its three "Representative's Address" boxes three different ways
  ("Address, (street number, apartment, unit) 1", "Address (street number, apartment number, unit) 2", "…, unit) 3").
  8A mixes a straight and a curly apostrophe in "Deponent's name 1" and "Deponent’s name 3". So a check that groups
  boxes by name, index set aside, must allow a letter after the number, set apostrophes and spaces aside, and treat a
  numbered box alone in its group as vague too (forms/boxLabel.ts, 19 Dec 2026).
- **Civil starting forms have no boxes to fill.** The official Civil 14A (`rcp-14a-e.pdf`, 523,796 bytes) and 18A
  (`rcp-18a-e.pdf`, 512,875 bytes), downloaded 2026-11-26, are protected and have one box each and no text box; the
  library's inventory says the same of 18B and 27C ("acroform_fake_fields_only", 0 boxes). Filling a Civil form needs
  another method (text drawn on the official page, or the official Word file); the site owner chose a one-form trial
  of drawing on 14A (26 Nov 2026).
- **MuPDF** for `npm run forms:font-maps` is installed outside the project (AGPL, build time only): `npm install
  mupdf@1.28.6` in a scratch folder, then `MUPDF_MODULE=<that folder>/node_modules/mupdf/dist/mupdf.js`.
- **Read a Family form's version from the Family forms list, not from a typed form address (11 Dec 2026).**
  https://ontariocourtforms.on.ca/en/family-law-rules-forms/14/ serves Form 1.4's page, not Form 14's. The list page,
  https://ontariocourtforms.on.ca/en/family-law-rules-forms/, is one table with each form's number, title, version date,
  effective date and its PDF and Word links (fetched with curl; strip the tags and read the rows). Some forms have no
  `-fil` PDF on the list (Form 14C: `flr-14c-sep24-en.pdf`), and those are fillable anyway.
- **Some official PDFs hold their own default text in a box (11 Dec 2026).** Family 14A's facts box reads "1." and Family
  35.1's "Name of child 1" a space before anything is filled. A map that leaves the box blank leaves that text, and
  `test:form-maps` check 2 reads it back, so the expected table lists it.
- **Family Form 14 (`form_14_2018.pdf`): French is drawn blank and pdf.js gives no sign (11 Dec 2026).** Its boxes with
  their own Helvetica (objects 115 and 121, no `/Encoding`) are field and widget in one object, with `/DA (/Helv 0 Tf 0
  g)`. Filled with "Élève", pdf.js saves an empty drawing for 10 of the 14 text boxes and does not set `NeedAppearances`,
  so `fillReadable` (officialPdf.ts) takes the first fill as good and never adds the character map. Filled on
  `withCharacterMaps(file, official)` from the start, all 14 draw "Élève" exactly (scratch test, same day). So the map in
  `fontMaps.json` is right; the trigger is what misses. The fix belongs in `fillReadable` (for example: when a value holds
  a character outside ASCII, fill on the mapped file, or check what was drawn); `test:form-maps` check 3
  (verifyFormCharacters.ts) catches it. Form 14 is held back until then. **Fixed 12 Dec 2026** (branch
  fix/form-filler-accents): `fillReadable` fills on the mapped file whenever a value holds a character outside printable
  ASCII (`needsCharacterMap`), and keeps the old trigger for plain values. Scratch test on `form_14_2018.pdf` (its 14 text
  boxes; the signature and the court list are not text boxes): main's code drew 8 of 14 blank with four accented values in turn (10 of 14 with "Élève" in every box, above), the fix
  draws all 14 exactly. `test:form-accented-names` fills every mapped form with accented names and addresses.
- **pdf.js sizes a one-line automatic-size box by the RAW Unicode, not the drawn glyphs (12 Dec 2026).** pdfjs-dist
  6.3.289, pdf.worker.mjs:60808-60821: for a single-line box with font size 0, `_computeFontSize` (lineCount -1) measures
  the value with `_getTextWidth`, the sum of `font.charsToGlyphs(text)` widths, on the text before encoding: each
  character's Unicode number is taken as the font's code. With WinAnsi Helvetica, é è ê ë à â ä ç î ï ô ö û ù ü ÿ and
  their capitals, « » ñ á í ó ú measure right (same code in Latin-1 and WinAnsi); œ Œ Ÿ € ’ “ ” – — measure about zero
  and æ Æ as other glyphs (probed one letter at a time on Form 15A "Year (yy)"). pdf.js then DRAWS the right glyphs at
  that too-large size, so the end is cut: "œuvre" read back "œuvr", "G0L 1A0" after an Œ read "G0L 1A" (MuPDF; pdf.js's
  own text read-back sees the whole string). MuPDF too reads a glyph only PARTLY past the edge back whole (an em dash 8.6pt
  past Form 15A's court-name box read back exactly; review, 12 Dec 2026), so `test:form-accented-names` also checks the
  drawn position (pdfDrawnText.ts `cutOff`). A text read-back alone never proves a box is not cut. Several-line boxes encode first and are measured
  right. `textFit.ts` `fitBox` now predicts pdf.js's size with the same mis-measure (`sizingWidth`) and puts the value in
  only if its true width fits at that size; otherwise the box is left blank with the value to write by hand.
- **Family Forms 15B and 15C (`form-15b-en-dec20.pdf`, `form-15c-en-dec20.pdf`) have Form 14's French problem; Form 15
  does not (12 Dec 2026).** `test:form-maps` check 3: 15B drew 267 of 594 French box values blank in pdf.js ("Élève drawn
  as []"), 15C the same. Filled with "Élève" in "Court office address", pdf.js leaves `NeedAppearances` unset on 15B and
  15C (so `leftBoxesToViewers` is false and the font map is never applied) and sets it on Form 15 (scratch test, same
  day). Both are held with Form 14 until the trigger in `fillReadable` is fixed; their maps are kept in Lane B's scratch.
  **Shipped 12 Dec 2026** after #755: `test:form-accented-names` and `test:form-maps` check 3 pass on both. One thing to
  know: their party address boxes have a fixed 12-point font (`/DA ... 12 Tf`) in about 196 to 210 points, where Form 15's
  size to fit (0). "44 Example Drive, Sudbury ON, P3B 2B2" is about 225 points at 12, so `fitBox` (textFit.ts) leaves
  the box blank with the address to write by hand. That is the filler being right, not a map fault: printed, it would be
  cut off.
- **Family Form 13A's printed note is older than the rule (12 Dec 2026).** Form 13A (FLR 13A, May 1, 2021) prints "If you
  are the applicant or moving party in your case, you must file this certificate seven days before the case
  conference." Rule 13 (5.0.2) (b) (i) now reads "six days before a case
  conference, in the case of the applicant or the party making the motion" (`docs/sources/corpus/family-law-rules.txt`,
  consolidation from Sept. 18, 2026; the subrule's last amendment is O. Reg. 522/21, s. 4 (3)). A deadline comes from the rule, never from a form's printed note.
- **The six months to serve DOES apply to a defendant's claim (3 Dec 2026).** The full review asked whether "Serve the
  claim within six months" under a defendant's claim was the plaintiff's rule only. It is not: r. 10.02 reads "A
  defendant's claim shall be served by the defendant on every person against whom it is made, in accordance with
  subrules 8.01 (1) and (2)", and r. 8.01 (2) is the six months. The own-claim card now cites r. 10.02 beside it.
- **The plaintiff's answer to a defendant's claim is a defence, so its fee is para. 5 (3 Dec 2026).** r. 10.03: a party
  who disputes a defendant's claim serves and files "a defence (Form 9A)"; O. Reg. 332/16 s. 1 (2) para. 5 is "On the
  filing of a defence, $77." with no limit to the plaintiff's claim (site owner's ruling). Para. 3 ("defendant's claim")
  is the claimant's fee, $108, not the answer's.
- **Nothing in O. Reg. 258/98 says how a person asks to move a claim filed in the wrong place.** Searched the saved
  text for "transfer", "place of trial" and "territorial division" (3 Dec 2026). The rules give only orders: r. 6.01 (2)
  (the court, on the balance of convenience), r. 6.01 (3) (the judge, when the action is called for trial or a
  conference), r. 13.05 (2) (a) (vii) (a settlement conference judge, "changing the place of trial under rule 6.01") and
  r. 17.01 (3) (the trial judge, when the defence raises it). No rule names a request or motion for it; r. 15 motions are
  general. The site tells the person to ask the court office (owner, 3 Dec 2026).

- **Family Form 13C has no PDF on the official list (12 Dec 2026).** The Family forms list on ontariocourtforms.on.ca
  gives "NA" in the PDF column for Form 13C (Comparison of Net Family Property Statements), Word only; a guessed
  `…/family/13c/flr-13c-may21-en-fil.pdf` returned 404. Do not search again: the maps need a fillable PDF, so 13C is not
  mapped until the court publishes one.
- **Family Forms 38, 43B and 43C have no PDF on the official list either (12 Dec 2026).** `officialFormLinks.json`
  records `"pdf": null` for 38 (Notice of Appeal, Sept. 18, 2026), 43B and 43C (Sept. 24, 2024), Word only. Not mapped,
  as 13C; look again only if the court publishes a PDF.
- **The Rules of Civil Procedure PDFs have no fillable boxes (12 Dec 2026).** Fetched from the links in
  `officialFormLinks.json` and read with `pdfBoxes`: Forms 14A, 14C, 14D, 18A, 18B, 19A, 19D, 23A, 25A, 27C, 30A and 37A
  hold no text box, tick or radio at all; 14A, 14C, 14D and 18A have only a "Print Form" button (37A not even that). Each is
  the form's printed wording with blanks to type over (14A: "(General heading)", "TO (Name and address of each
  defendant)", "1. The plaintiff claims: (State here the precise relief claimed.)"). So the Lane B method (fill the
  court's own boxes, named as the PDF names them) cannot fill a Civil form. 14F, 16B, 37B, 61A.2, 61A.3 and 61C have no PDF
  at all (Word only). How the site fills Civil forms is the site owner's decision; do not re-check these twelve.
- **An XFA box's name can name something else (12 Dec 2026).** Family Form 30B's `childrensLawyer[0].Name[0]` is "My
  name is" and `…Municipality[0]` is "I live in" on the printed page; `nameOfCourt[0]` is the swear/affirm choice. Read
  every XFA box's meaning from a picture of the page, never from its name.
- **A court PDF can mark a box "NoView" (12 Dec 2026).** Family Form 23C's "self-employment as (name or nature of
  respondent’s business)" has annotation flags 36: Print (4) and NoView (32). It prints, but a viewer does not show it on
  screen, and MuPDF's screen drawing of it is empty, so `test:form-maps` check 3 read French back as "" there.
  `verifyFormCharacters.ts` `wrongInMupdf` now clears NoView on its own copy for a box that prints, and reads what
  prints. The map leaves that box blank in any case (sworn evidence).
- **Older XFA Family forms name their boxes by place (13B, 22A, as 10A).** `form1[0].page1[0].body[0]…`: what each
  holds was read from a MuPDF picture of the page (scratch `render.mjs`) beside the box list. 22A's
  `four[0].liveIn[0..6]` are, in order, "TO", the request's date, the date served, and paragraphs 1 to 4.

## SCJ Small Claims "How to start a case" page (saved 2 Dec 2026)

`docs/sources/corpus/scj-how-to-start-a-case.txt`, vendored by `npm run rules:fetch -- --only scj-how-to-start-a-case`
from https://www.ontariocourts.ca/scj/areas-of-law/small-claims-court/how-to-start-a-case/ (entry in
`scripts/rules/practicalSources.ts`). Its section headings are the pinpoints (law-map:check finds the phrase under them):
"How to serve a claim" holds "If one person served multiple parties, a separate Affidavit of Service is required for each
party" (line 100) and "If you wish to serve the claim in another way, you must bring a motion asking the Court's
permission" (line 99). The same section notes a represented party may file Form 8B instead (line 101).

## Small Claims filing methods, item B0-H (8 Dec 2026)

- **Technique that worked:** declare the page in `scripts/rules/practicalSources.ts` and run
  `npm run rules:fetch -- --only <ids>` from the development machine. Both ontariocourts.ca and ontario.ca answered the
  shell (curl and the fetcher), so the saved text is the page's own words, not a summary. `rules:check --only
  ontario-file-small-claims-online` was run first (it said CHANGED); the diff after the fetch shows what moved.
  WebFetch got **403** from ontario.ca for this page the same day.
- **The two official pages disagree, as served on 8 Dec 2026.** The court's page
  (`scj-filing-for-small-claims`) says "online, by mail or in person" and "Most plaintiff's claims can be filed through
  the Small Claims Court E-Filing Service Portal", which "cannot accept your plaintiff's claim if" there is a fee waiver
  request at the same time, interest over 35% a year, or a defendant under a legal disability. It never mentions
  Toronto. Its "E-Filing Service Portal" link goes to the same Justice Services Online login as Submissions Online.
  The ontario.ca page (`ontario-file-small-claims-online`, "Updated: October 01, 2026") still says Toronto-region online
  filings go through the Ontario Courts Public Portal and other regions through Submissions Online, that the "ServiceOntario
  Small Claims Court E-Filing Service Portal will no longer be available" from June 8, 2025, that a filer outside
  Toronto applying for a fee waiver at the same time chooses "Fee waiver request" in Submissions Online, and that the
  filer needs "an Ontario.ca Login". It does not say "My Ontario Account". So the court page's portal name and its
  fee-waiver exclusion read as older than the ontario.ca page. The site keeps the Toronto split (ontario.ca's words)
  and leads with the court's order of filing methods; the plaintiff's-claim portal and its three exclusions are held
  for the owner (docs/status/needs-review-wording.md).
- **Site owner's decision, 8 Dec 2026 (#712): the court page's E-Filing Service Portal sentences are out of date and
  are never restored from it.** ontario.ca says the ServiceOntario Small Claims Court E-Filing Service Portal closed on
  June 8, 2025. So these two sentences of `scj-filing-for-small-claims` (heading "Plaintiff's claims") stay out of the
  site, even though the court's page still serves them: "There are two online filing portals: one for plaintiff's
  claims and one for all other documents." and "Most plaintiff's claims can be filed through the Small Claims Court
  E-Filing Service Portal . This portal cannot accept your plaintiff's claim if: ...". A re-fetch of the court page
  that still has them is not a reason to add them back; only a change on ontario.ca is. (needs-review-wording.md
  section 4, rows 31 and 32.)
- **Dead end: the Consolidated Notice.** ontario.ca links "Consolidated Notice to the Profession and Public Regarding
  the Small Claims Court" at `https://www.ontariocourts.ca/scj/notices-and-orders-covid-19/suspension-small-claims-ops/`:
  **404**. Also 404: `/scj/notices-and-orders-covid-19/`, `/scj/notices-and-orders-covid-19/notices-no-longer-in-effect/`,
  `/scj/notices-and-orders/`. Not in `/scj/site-map/`, not linked from the court's filing page, the Small Claims area
  page or `/scj/practice-directions/`; a web search limited to ontariocourts.ca did not find it (only the Bar
  Association's notes on the 2022 version). Do not cite it until its current address is found.
- **The heading the chunker gives a court page is its first menu item.** `buildVerdictSources` placed a quote from the
  top of `scj-filing-for-small-claims` under "Case Information" (the site's navigation), and the re-fetched ontario.ca
  page's "Overview" now reads "--> Overview" (a stray comment end in the page). The published answer now cites both
  pages itself, with "Filing for Small Claims Court" and "Overview", so the generated list does not add them.

## Amendments not yet traced (moved from OUTSTANDING_ISSUES.md when it was deleted, 1 Jan 2027)

`test:amendment-trails` lists only O. Reg. 303/24 as traced. Nobody has yet recorded what these in-force amendments
changed: O. Reg. 3/25 (cited 18 times in the Small Claims Rules), O. Reg. 222/25, S.O. 2025 c. 6 (Children's Law Reform
Act and Family Law Act) and four Family Law Rules regulations. The quoted text comes from current consolidations, which
already include them, and one O. Reg. 3/25 change was noticed earlier in this file. No wrong statement was found, but
whether any wording rests on the pre-amendment meaning has not been checked. To trace one: read the amending instrument
on ontario.ca, record what it did in the source file's header, and add it to `TRACED` in verifyAmendmentTrails.ts.
