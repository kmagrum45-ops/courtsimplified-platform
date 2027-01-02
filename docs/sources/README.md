# Primary legal sources — saved locally

This folder holds primary legal sources (statutes, regulations, and
court decisions) retrieved manually and saved here as files, rather than
linked to and fetched live.

**Why:** CanLII blocks automated fetching (and so does `canlii.org`-hosted
access to Ontario court decisions specifically — see
`docs/SOURCING_NOTES.md` for the confirmed cases). The Supreme Court of
Canada's own decisions database, `decisions.scc-csc.ca`, is directly
fetchable via a plain `curl` request with an ordinary browser User-Agent
(also recorded in `docs/SOURCING_NOTES.md`) and doesn't strictly need this
folder — but SCC judgments are still saved here too, for the same reason
statutes get saved as `.doc` fallbacks: a durable, locally-readable copy
of the exact text a citation is based on, independent of whether a live
fetch happens to work in some future session. The earliest four SCC
judgments here (Mustapha, Garland, Kerr, Moore) predate the
`decisions.scc-csc.ca` finding and were retrieved via CanLII manually;
everything added afterward was fetched directly from
`decisions.scc-csc.ca`. The sourcing rule in `CLAUDE.md` section 2
requires that any source cited from this codebase be actually retrieved
and read, not cited from memory or approximation — saving a copy here,
however it was retrieved, is how "retrieved" stays durably true and how
"read" gets recorded.

**Convention:** for every file added to this folder, record an entry
below with:
- What it is (party names, court, short description)
- Its neutral citation
- The URL it was retrieved from
- The date it was downloaded

A file in this folder without an entry here is incomplete — don't add
one without the other.

## Sources

### `mustapha-v-culligan-2008-SCC-27.pdf`

- **What it is:** Supreme Court of Canada judgment, *Mustapha v. Culligan
  of Canada Ltd.* — negligence, duty of care, foreseeability of mental
  injury.
- **Neutral citation:** 2008 SCC 27
- **Retrieved from:** canlii.org
- **Downloaded:** 2026-09-09

### `garland-v-consumers-gas-2004-SCC-25.pdf`

- **What it is:** Supreme Court of Canada judgment, *Garland v. Consumers'
  Gas Co.* — the leading modern statement of the unjust enrichment test:
  the three-element cause of action, the two-stage juristic reason
  analysis, and the change of position defence (including that it is
  unavailable to a defendant enriched through their own wrongdoing). Not
  to be confused with the earlier, separate SCC decision in the same
  litigation, *Garland v. Consumers' Gas Co.*, [1998] 3 S.C.R. 112 (about
  the criminal-interest-rate question, not unjust enrichment) — file
  `id=1660` on `decisions.scc-csc.ca` resolves to that 1998 decision, not
  this one; this 2004 decision is at `id=2138` there instead, confirmed by
  a fresh live fetch during the same session this entry was added.
- **Neutral citation:** 2004 SCC 25
- **Retrieved from:** canlii.org
- **Downloaded:** 2026-09-10

### `kerr-v-baranow-2011-SCC-10.pdf`

- **What it is:** Supreme Court of Canada judgment, *Kerr v. Baranow* —
  unjust enrichment and resulting trust claims between unmarried domestic
  partners on the breakdown of their relationship (the "joint family
  venture" doctrine, and quantum meruit vs. proportionate-share monetary
  remedies). Read in full; not used as a citation source for
  `educationTopics.ts`'s general unjust enrichment topic because its
  substantive content — beyond restating the same general test Garland
  already states more generally — is tightly bound to domestic/family-
  property context, not general Small Claims content. Kept here as a
  genuine primary source in case a future, family-law-scoped session finds
  a use for it.
- **Neutral citation:** 2011 SCC 10
- **Retrieved from:** canlii.org
- **Downloaded:** 2026-09-10

### `moore-v-sweet-2018-SCC-52.pdf`

- **What it is:** Supreme Court of Canada judgment, *Moore v. Sweet* —
  unjust enrichment and constructive trust remedy in a life-insurance
  beneficiary-designation dispute. Read in full; not used as a citation
  source for `educationTopics.ts`'s general unjust enrichment topic
  because its own discussion of the general test mainly cross-references
  and restates Garland's paragraphs (independently confirming this
  codebase's own paragraph-level reading of Garland — see para. 37, citing
  Garland at para. 30; para. 57, citing Garland at para. 44; para. 58,
  citing Garland at paras. 45-46) rather than adding new general doctrine;
  its own substantive holdings are specific to the constructive-trust
  remedy and the Insurance Act's beneficiary-designation provisions. File
  originally saved as `2018-SCC-52.pdf` (citation number unconfirmed at
  the time) — identified from the PDF's own text and renamed to this
  filename once confirmed.
- **Neutral citation:** 2018 SCC 52
- **Retrieved from:** canlii.org
- **Downloaded:** 2026-09-10

---

**The 22 entries below** were bulk-retrieved in one session (Session 42)
against the case-law needs listed in `docs/SMALL_CLAIMS_TAXONOMY_ROADMAP.md`.
Every citation and case name given for that retrieval task was explicitly
UNVERIFIED (someone's recollection) — each entry below reflects what was
actually confirmed from the fetched document itself, not the original
description. This is retrieval and provenance only: none of these are
cited from any application content yet (no `educationTopics.ts` or
`claimTypes.ts` entry references them) — that's separate future work, one
case at a time, with its own scope-limit discipline. All 22 were
successfully retrieved; none failed.

**Naming convention note:** 7 of these predate the Supreme Court's
post-2001 neutral-citation ("20XX SCC ##") system, so there is no SCC
number to use in the filename — those use `<case-name>-<year>-<volume>-SCR-<page>`
instead (e.g. `waldick-v-malcolm-1991-2-SCR-456.pdf`), extending this
folder's naming convention for the first time to cases old enough not to
have a neutral citation at all.

**Verification note:** 6 of these are scanned, image-only PDFs from
before the Court's digital-native era, with no extractable text layer
(`pdftotext` returns nothing, and this environment has no OCR/PDF-
rendering tool). Each was still genuinely read, not just identified by
metadata: `decisions.scc-csc.ca/scc-csc/scc-csc/en/item/{id}/index.do?iframe=true`
(the same `{id}` as the PDF) renders the full judgment text as HTML even
when the PDF itself has none — confirmed case-by-case by reading real
paragraph content (party names, facts, holding) off that HTML page, not
just its `<title>` tag. See `docs/SOURCING_NOTES.md` for this technique
recorded in full. Those 6 are flagged individually below.

### `clements-v-clements-2012-SCC-32.pdf`

- **What it is:** Supreme Court of Canada judgment, *Clements v. Clements*
  — causation in negligence; whether "material contribution to risk" can
  substitute for "but for" causation (a motorcycle passenger's brain
  injury, with an intervening tire-puncture complicating factual
  causation). Already separately verified in an earlier session
  (paragraphs [1]-[63] confirmed present via direct PDF text); saved here
  for the first time in this session.
- **Neutral citation:** 2012 SCC 32
- **Retrieved from:** decisions.scc-csc.ca (id=9992)
- **Downloaded:** 2026-09-11

### `cooper-v-hobart-2001-SCC-79.pdf`

- **What it is:** Supreme Court of Canada judgment, *Cooper v. Hobart* —
  whether a statutory Registrar of Mortgage Brokers owed a private-law
  duty of care to investors for economic loss; reformulates the
  Anns/Kamloops test into the modern Anns-Cooper duty-of-care framework
  (proximity and foreseeability, then residual policy concerns).
- **Neutral citation:** 2001 SCC 79, [2001] 3 S.C.R. 537
- **Retrieved from:** decisions.scc-csc.ca (id=1920)
- **Downloaded:** 2026-09-11

### `ryan-v-victoria-city-1999-1-SCR-201.pdf`

- **What it is:** Supreme Court of Canada judgment, *Ryan v. Victoria
  (City)* — standard of care for a municipality/railway maintaining a
  street with an embedded railway flangeway gap that caught a
  motorcyclist's tire; addresses the statutory-authority defence to
  negligence and nuisance.
- **Citation:** [1999] 1 S.C.R. 201 (predates the neutral-citation system
  — confirmed directly: no "SCC ##"/"CSC ##" string appears anywhere in
  the judgment text).
- **Retrieved from:** decisions.scc-csc.ca (id=1679)
- **Downloaded:** 2026-09-11

### `waldick-v-malcolm-1991-2-SCR-456.pdf`

- **What it is:** Supreme Court of Canada judgment, *Waldick v. Malcolm*
  — occupiers' liability standard of care under Ontario's Occupiers'
  Liability Act (an icy, unsalted farmhouse parking area), and whether a
  claimed local custom of not salting/sanding can excuse an occupier's
  statutory duty of care.
- **Citation:** [1991] 2 S.C.R. 456 (predates the neutral-citation system).
- **Retrieved from:** decisions.scc-csc.ca (id=777). Scanned/image-only
  PDF with no text layer — read via the HTML-fallback route instead (see
  the verification note above); confirmed genuine by reading actual
  paragraph content (party names Waldick/Malcolm/Stainback/Hill, the
  icy-parking-area facts, Iacobucci J.'s reasons), not just page metadata.
- **Downloaded:** 2026-09-11

### `myers-v-peel-county-board-of-education-1981-2-SCR-21.pdf`

- **What it is:** Supreme Court of Canada judgment, *Myers v. Peel County
  Board of Education* — school supervision duty; a student was seriously
  injured attempting a gymnastics rings dismount without a spotter present.
- **Citation:** [1981] 2 S.C.R. 21 (predates the neutral-citation system).
- **Retrieved from:** decisions.scc-csc.ca (id=2521). Scanned/image-only
  PDF with no text layer — read via the HTML-fallback route; confirmed
  genuine by reading actual paragraph content (Gregory Myers, the rings
  dismount, spotter Michael Chilton), not just page metadata.
- **Downloaded:** 2026-09-11

### `sattva-capital-corp-v-creston-moly-corp-2014-SCC-53.pdf`

- **What it is:** Supreme Court of Canada judgment, *Sattva Capital Corp.
  v. Creston Moly Corp.* — the modern approach to contractual
  interpretation (a question of mixed fact and law, entitled to
  deference on appellate/judicial review), from a finance-fee dispute
  over a mining-claim purchase agreement.
- **Neutral citation:** 2014 SCC 53, [2014] 2 S.C.R. 633
- **Retrieved from:** decisions.scc-csc.ca (id=14302)
- **Downloaded:** 2026-09-11

### `bhasin-v-hrynew-2014-SCC-71.pdf`

- **What it is:** Supreme Court of Canada judgment, *Bhasin v. Hrynew* —
  recognizes a general organizing principle of good faith in contract law
  and a new common law duty of honest performance, from a dispute over
  non-renewal of an exclusive dealership agreement.
- **Neutral citation:** 2014 SCC 71, [2014] 3 S.C.R. 494
- **Retrieved from:** decisions.scc-csc.ca (id=14438)
- **Downloaded:** 2026-09-11

### `cm-callow-inc-v-zollinger-2020-SCC-45.pdf`

- **What it is:** Supreme Court of Canada judgment, *C.M. Callow Inc. v.
  Zollinger* — applies Bhasin's duty of honest performance: a party
  breaches it by actively deceiving a counterparty about its intent to
  exercise a termination clause, even where the clause itself is validly
  exercised.
- **Neutral citation:** 2020 SCC 45, [2020] 3 S.C.R. 908
- **Retrieved from:** decisions.scc-csc.ca (id=18613)
- **Downloaded:** 2026-09-11

### `fidler-v-sun-life-assurance-co-2006-SCC-30.pdf`

- **What it is:** Supreme Court of Canada judgment, *Fidler v. Sun Life
  Assurance Co. of Canada* — damages for mental distress caused by
  breach of a disability-insurance contract, where providing peace of
  mind was itself an object of the contract.
- **Neutral citation:** 2006 SCC 30, [2006] 2 S.C.R. 3
- **Retrieved from:** decisions.scc-csc.ca (id=2303)
- **Downloaded:** 2026-09-11

### `tercon-contractors-ltd-v-british-columbia-2010-SCC-4.pdf`

- **What it is:** Supreme Court of Canada judgment, *Tercon Contractors
  Ltd. v. British Columbia* — the modern three-step framework for
  enforcing exclusion-of-liability clauses (whether the clause applies on
  its wording, whether it was unconscionable at formation, and whether an
  overriding public policy should still render it unenforceable), from a
  public tendering dispute.
- **Neutral citation:** 2010 SCC 4, [2010] 1 S.C.R. 69
- **Retrieved from:** decisions.scc-csc.ca (id=7843)
- **Downloaded:** 2026-09-11

### `uber-technologies-inc-v-heller-2020-SCC-16.pdf`

- **What it is:** Supreme Court of Canada judgment, *Uber Technologies
  Inc. v. Heller* — found an arbitration clause in an Uber Eats driver's
  standard-form contract unconscionable and unenforceable given gross
  inequality of bargaining power and an improvident arbitration process,
  allowing the driver's class action to proceed.
- **Neutral citation:** 2020 SCC 16, [2020] 2 S.C.R. 118
- **Retrieved from:** decisions.scc-csc.ca (id=18406)
- **Downloaded:** 2026-09-11

### `queen-v-cognos-inc-1993-1-SCR-87.pdf`

- **What it is:** Supreme Court of Canada judgment, *Queen v. Cognos
  Inc.* — established that actual reliance is a necessary element of
  negligent misrepresentation, from a hiring/recruitment misrepresentation
  claim. (Given to the retrieving session as an unverified, possibly-
  garbled case name — it turned out to be a real, correctly-styled SCC
  case; no correction needed.)
- **Citation:** [1993] 1 S.C.R. 87 (predates the neutral-citation system).
- **Retrieved from:** decisions.scc-csc.ca (id=949). Scanned/image-only
  PDF with no text layer — read via the HTML-fallback route; confirmed
  genuine by reading actual paragraph content (Douglas J. Queen as
  appellant, the citation string itself appearing in the document body),
  not just page metadata.
- **Downloaded:** 2026-09-11

### `red-deer-college-v-michaels-1976-2-SCR-324.pdf`

- **What it is:** Supreme Court of Canada judgment, *Red Deer College v.
  Michaels* — an employer (a college) summarily dismissed instructors
  without cause; addresses the duty to mitigate damages and who bears the
  onus of showing reasonable efforts (or their absence) to find other
  employment.
- **Citation:** [1976] 2 S.C.R. 324 (predates the neutral-citation system).
- **Retrieved from:** decisions.scc-csc.ca (id=2693). Scanned/image-only
  PDF with no text layer — read via the HTML-fallback route; confirmed
  genuine by reading actual paragraph content (party names, "ON APPEAL
  FROM THE SUPREME COURT OF ALBERTA, APPELLATE DIVISION," the mitigation/
  onus subject matter), not just page metadata.
- **Downloaded:** 2026-09-11

### `southcott-estates-v-toronto-catholic-district-school-board-2012-SCC-51.pdf`

- **What it is:** Supreme Court of Canada judgment, *Southcott Estates
  Inc. v. Toronto Catholic District School Board* — a plaintiff seeking
  specific performance still has a duty to mitigate; addresses whether a
  single-purpose company with no other assets can satisfy that duty, in a
  land-sale-agreement breach dispute.
- **Neutral citation:** 2012 SCC 51, [2012] 2 S.C.R. 675
- **Retrieved from:** decisions.scc-csc.ca (id=12612)
- **Downloaded:** 2026-09-11

### `whiten-v-pilot-insurance-2002-SCC-18.pdf`

- **What it is:** Supreme Court of Canada judgment, *Whiten v. Pilot
  Insurance Co.* — the leading Canadian authority on the availability and
  quantum of punitive damages in contract, upholding a $1 million jury
  award after an insurer contested a homeowner's fire-insurance claim in
  bad faith.
- **Neutral citation:** 2002 SCC 18, [2002] 1 S.C.R. 595
- **Retrieved from:** decisions.scc-csc.ca (id=1956)
- **Downloaded:** 2026-09-11

### `pecore-v-pecore-2007-SCC-17.pdf`

- **What it is:** Supreme Court of Canada judgment, *Pecore v. Pecore* —
  presumption of resulting trust vs. presumption of advancement for
  gratuitous transfers into joint bank/investment accounts with right of
  survivorship (a father's transfer to his adult daughter).
- **Neutral citation:** 2007 SCC 17, [2007] 1 S.C.R. 795
- **Retrieved from:** decisions.scc-csc.ca (id=2355)
- **Downloaded:** 2026-09-11
- **Characters restored:** 2027-01-01, in the derived `decisions/pecore-v-pecore-2007-SCC-17.english.txt`: two runs of U+FFFD after "597" and "44" in the two citation lists were glyphs with no text in the PDF (pdf.js reads "597, aff’g (2004), 13 E.T.R. (3d) 44;"), so they were removed.

### `machtinger-v-hoj-industries-1992-1-SCR-986.pdf`

- **What it is:** Supreme Court of Canada judgment, *Machtinger v. HOJ
  Industries Ltd.* — a termination clause providing less than the
  statutory minimum notice is null and void, entitling the employee to
  reasonable notice at common law instead of only the statutory minimum.
- **Citation:** [1992] 1 S.C.R. 986 (predates the neutral-citation system).
- **Retrieved from:** decisions.scc-csc.ca (id=872). Scanned/image-only
  PDF with no text layer — read via the HTML-fallback route; confirmed
  genuine by reading actual paragraph content (Machtinger and co-appellant
  Gilles Lefebvre, both dismissed by respondent HOJ Industries Ltd., the
  termination-clause facts), not just page metadata.
- **Downloaded:** 2026-09-11

### `honda-canada-v-keays-2008-SCC-39.pdf`

- **What it is:** Supreme Court of Canada judgment, *Honda Canada Inc. v.
  Keays* — reasonable-notice factors on wrongful dismissal (rejecting any
  presumption based on managerial level), and when aggravated/punitive
  damages are available for the manner of dismissal.
- **Neutral citation:** 2008 SCC 39, [2008] 2 S.C.R. 362
- **Retrieved from:** decisions.scc-csc.ca (id=5667)
- **Downloaded:** 2026-09-11

### `grant-v-torstar-2009-SCC-61.pdf`

- **What it is:** Supreme Court of Canada judgment, *Grant v. Torstar
  Corp.* — recognizes the defence of responsible communication on matters
  of public interest in defamation law, and sets out its elements
  alongside fair comment.
- **Neutral citation:** 2009 SCC 61, [2009] 3 S.C.R. 640
- **Retrieved from:** decisions.scc-csc.ca (id=7837)
- **Downloaded:** 2026-09-11

### `hill-v-church-of-scientology-1995-2-SCR-1130.pdf`

- **What it is:** Supreme Court of Canada judgment, *Hill v. Church of
  Scientology of Toronto* — leading Canadian defamation-damages case; the
  Charter doesn't itself create a cause of action against private
  parties, but common law defamation must be developed consistently with
  Charter values; rejects the U.S. "actual malice" standard.
- **Citation:** [1995] 2 S.C.R. 1130 (predates the neutral-citation system).
- **Retrieved from:** decisions.scc-csc.ca (id=1285). Scanned/image-only
  PDF with no text layer — read via the HTML-fallback route; confirmed
  genuine by reading actual paragraph content (the citation string itself,
  party/counsel names including Morris Manning), not just page metadata.
- **Downloaded:** 2026-09-11

### `grant-thornton-v-new-brunswick-2021-SCC-31.pdf`

- **What it is:** Supreme Court of Canada judgment, *Grant Thornton LLP
  v. New Brunswick* — sets the standard for when a claim is "discovered"
  under a limitations statute (actual or constructive knowledge of
  material facts sufficient to draw a plausible inference of the
  defendant's liability), from an auditor-negligence claim over
  loan-guarantee losses.
- **Neutral citation:** 2021 SCC 31, [2021] 2 S.C.R. 704
- **Retrieved from:** decisions.scc-csc.ca (id=18964)
- **Downloaded:** 2026-09-11

### `pioneer-corp-v-godfrey-2019-SCC-42.pdf`

- **What it is:** Supreme Court of Canada judgment, *Pioneer Corp. v.
  Godfrey* — a class-action price-fixing conspiracy case; addresses
  whether the common-law discoverability rule (or fraudulent concealment)
  extends the 2-year limitation period in Competition Act s. 36(4),
  alongside certification issues for umbrella purchasers.
- **Neutral citation:** 2019 SCC 42, [2019] 3 S.C.R. 295
- **Retrieved from:** decisions.scc-csc.ca (id=17917)
- **Downloaded:** 2026-09-11

### `oreg-114-99-table-of-forms.txt`

- **What it is:** the TABLE OF FORMS from **O. Reg. 114/99 (Family Law
  Rules)** — the regulation's own form numbers and titles, extracted
  verbatim as a pipe-delimited block. Unlike the case PDFs above, this is
  vendored to be *machine-read*, not just cited: `verifyFamilyForms.ts`
  parses it and compares every `officialTitle` in
  `familyFormsRegistry.ts` against it character for character.
- **Why a local copy:** a verification suite must not depend on a live
  fetch of ontario.ca. A network-dependent check is a check that passes
  silently when the network fails, which is worse than no check.
- **Citation:** O. Reg. 114/99, made under the Courts of Justice Act
- **Retrieved from:** https://www.ontario.ca/laws/docs/990114_e.doc,
  extracted with `antiword`
- **Consolidation period:** from 2026-05-01 to the e-Laws currency date
- **Downloaded:** 2026-09-13
- **Refreshing it:** re-run the `.doc` fetch, re-extract the block between
  "TABLE OF FORMS" and the closing "O. REG. 76/06, S. 14" amendment line,
  and keep the four-line provenance header. If a title changes, the suite
  will fail until the registry is updated to match — which is the point.

### `fla-cited-sections.txt` and `clra-cited-sections.txt`

- **What they are:** the *Family Law Act* and *Children's Law Reform Act*
  sections CourtSimplified cites, extracted verbatim — FLA ss. 1(1), 4(1),
  5, 7, 17, 29 and 46; CLRA s. 35. Like the TABLE OF FORMS, these are
  vendored to be *machine-read*: `verifyCitedProvisions.ts` parses them.
- **Why these sections:** they carry the family jurisdiction allocation
  (the "court" definitions in FLA ss. 1(1)/4(1)/17 and the two different
  "spouse" definitions in ss. 1(1)/29), the equalization limitation in
  s. 7(3), and the two restraining-order powers.
- **Why vendored at all:** FLA s. 46 and CLRA s. 35 each print a
  NOT-YET-IN-FORCE replacement inline, marked only by the prose note "On
  a day to be named by order of the Lieutenant Governor in Council". The
  check that catches an undeclared one has to read the text, and a
  verification suite must not depend on a live fetch.
- **Citations:** Family Law Act, R.S.O. 1990, c. F.3; Children's Law
  Reform Act, R.S.O. 1990, c. C.12
- **Retrieved from:** https://www.ontario.ca/laws/docs/90f03_e.doc and
  https://www.ontario.ca/laws/docs/90c12_e.doc, extracted with `antiword`
- **Consolidation periods:** FLA from 2026-05-01; CLRA from 2025-12-11
- **Downloaded:** 2026-09-13
- **Refreshing them:** re-fetch, re-extract the labelled blocks, keep the
  provenance header and the rule lines (the parser splits on them). If a
  refresh introduces a new "On a day to be named" note, the suite fails
  until someone reads the amendment and declares it. If a note DISAPPEARS,
  the amendment is in force and the vendored text is stale law — the suite
  fails for that too.

### `flr-cited-rules.txt`

- **What it is:** the rules of **O. Reg. 114/99 (Family Law Rules)** that
  CourtSimplified cites — r. 1 (scope, and the closed list of 24 Family
  Court municipalities in r. 1(3)), r. 13 (financial statements), and
  r. 35.1 (the affidavit, police records check and CAS records search
  required with a decision-making, parenting time or contact claim).
  Machine-read by `verifyCitedProvisions.ts` and `verifyStatusTriage.ts`,
  the latter checking all 24 municipality names against it rather than
  against the TypeScript copy.
- **Citation:** O. Reg. 114/99, made under the Courts of Justice Act
- **Retrieved from:** https://www.ontario.ca/laws/docs/990114_e.doc,
  extracted with `antiword`
- **Consolidation period:** from 2026-05-01 to the e-Laws currency date
- **Downloaded:** 2026-09-13
- **Refreshing it:** same procedure as the other vendored sources — keep
  the provenance header and the rule lines, which the parsers split on.

### `insurance-act-s263.txt`

- **What it is:** section 263 of the **Insurance Act, R.S.O. 1990, c. I.8**,
  the provision creating Ontario's direct-compensation scheme for property
  damage. Consolidation from 2026-01-01, retrieved 2026-09-14 via the e-Laws
  `.doc` route and `antiword`.
- **Why this section:** the claim-type element `dcpd-bar-does-not-apply`
  asserts the bar does not apply, which is a legal conclusion no user can
  answer. The depth question asks the underlying fact — was the other driver
  insured — and cites this section so the reader can see the rule rather than
  be told the answer.
- **The limbs that matter:** s. 263 (1) (c) applies the section only where at
  least one **other** automobile involved was insured; s. 263 (5) (a) is what
  removes the right of action against anyone but the insured's own insurer;
  s. 263 (2.2) allows an election not to recover from one's own insurer, which
  does not by itself restore a right of action against the other driver.

### `rcp-cited-rules.txt`

- **What it is:** the rules of **R.R.O. 1990, Reg. 194 (Rules of Civil
  Procedure)** that CourtSimplified's Superior Court content depends on —
  r. 16.09 (proof of service), r. 29.1.03 (discovery plan), r. 30.03
  (affidavit of documents), r. 31.05.1 (seven-hour examination limit),
  r. 48.02 (setting down), r. 48.14 (dismissal for delay), r. 50.02
  (pre-trial timing).
- **Why these:** the stage-completeness audit found the Superior Court
  stages state forms and deadlines but not service, filing or proof of
  service. These are the provisions that say what is actually required,
  and none of it could be written without them.
- **The citation form matters.** This regulation is correctly cited
  **R.R.O. 1990, Reg. 194**. "Ontario Regulation 194" and "O. Reg. 194/90"
  are common but imprecise; `app/legal-principles/page.tsx` currently uses
  the first of those.
- **The finding that most changes existing content:** r. 16.09 (1.1) gives
  a **lawyer's** certificate of service (Form 16B.1) — *lawyer only*. That
  is narrower than the Small Claims equivalent (O. Reg. 258/98, r. 8.09.1
  (3)), which covers a lawyer **or paralegal** (Form 8B). The two must not
  be described in the same words.
- **Citation:** R.R.O. 1990, Reg. 194, made under the Courts of Justice Act
- **Retrieved from:** https://www.ontario.ca/laws/docs/900194_e.doc,
  extracted with `antiword`
- **Consolidation period:** from 2026-09-01 to the e-Laws currency date
  (last amendment 275/26)
- **Downloaded:** 2026-09-17
- **Note:** sourcing only. No content has been written from it yet.

### `flr-stage-rules.txt`

- **What it is:** the procedural-stage rules of **O. Reg. 114/99 (Family
  Law Rules)** — r. 2 (1) (the definition of "file"), r. 6 (19) (proof of
  service), r. 8 (1) (starting a case), r. 10 (answering, and reply),
  r. 14 (motions for temporary orders), r. 17 (1) (conferences).
- **Why it is a SEPARATE file from `flr-cited-rules.txt`:** that file is
  machine-read by `verifyCitedProvisions.ts` and `verifyStatusTriage.ts`,
  which split on its rule lines. Appending to it for an editorial need
  risks breaking two parsers for no benefit. A second file costs nothing.
- **Two findings worth carrying forward:**
  - **r. 6 (19) (f)** gives a **lawyer or paralegal's** certificate of
    service (**Form 6C**) on the same condition as Small Claims 8B —
    served it or caused it to be served, and satisfied service was
    effected. So Family matches Small Claims here and Superior Court does
    not.
  - **r. 2 (1) defines "file" as "to file, WITH PROOF OF SERVICE where
    service is required"**. Family content that says "serve and file"
    is therefore already accurate as a matter of law — but a
    self-represented reader has no way to know that, which is an argument
    for stating it rather than for leaving it implied.
- **Citation:** O. Reg. 114/99, made under the Courts of Justice Act
- **Retrieved from:** https://www.ontario.ca/laws/docs/990114_e.doc,
  extracted with `antiword`
- **Consolidation period:** from 2026-05-01 to the e-Laws currency date
  (last amendment 228/25)
- **Downloaded:** 2026-09-17
- **Note:** sourcing only. No content has been written from it yet.

### `oreg-258-98-cited-rules.txt`

> **Updated 2026-09-17: rr. 8.09.1, 9.01, 10.03, 15.01 and 1.06 (3)
> appended.** Same document, same consolidation (from 2025-10-14),
> extracted the same way. Retrieved because the stage-completeness audit
> found proof of service missing from four stages that discuss service, and
> none of the underlying rules were vendored.
>
> - **r. 8.09.1** — how service is proved: affidavit of service (Form 8A)
>   by the person who served it, or a **lawyer or paralegal's** certificate
>   of service (Form 8B) where that licensee served it or caused it to be
>   served *and is satisfied service was effected*. The condition is part
>   of the rule; "for licensees" alone understates it.
> - **r. 9.01 / r. 10.03** — a defence is served on every other party and
>   **filed with proof of service**.
> - **r. 15.01 (3)–(5)** — a notice of motion is served at least 7 days
>   before the hearing and **filed, with proof of service**, at least 3
>   days before; responding and supplementary affidavits at least 2 days.
> - **r. 1.06 (3)** — **Form 1A is a continuation sheet** for listing
>   parties that do not fit on a form's first page. It is not a mechanism
>   for adding a party, which is how `app/legal-principles/page.tsx`
>   currently reads.

> **Updated 2026-09-14: rr. 11.01–11.06 (default proceedings) appended.**
> Same document, same consolidation (from 2025-10-14), extracted the same
> way. Retrieved because a user who records a default needs to know what the
> rule provides, and nothing in the repo stated it.
>
> **Forms rule 11 names:** Form 9B (request to note a defendant in default —
> "may be made in", not required; also the form a request for an assessment
> hearing "may be in"), Form 11A (affidavit for jurisdiction, needed before
> the clerk may note anyone in default where ALL defendants were served
> outside the territorial division), Form 11B (default judgment, signed by
> the clerk), Form 15A (notice of motion and supporting affidavit, for a
> motion in writing for an assessment of damages).

- **What it is:** the trial and enforcement rules of **O. Reg. 258/98
  (Rules of the Small Claims Court)** — rr. 16–18 (trial scheduling,
  trial management conference, trial) and r. 20 (enforcement of orders).
- **Why these:** they are the two `legal_form_mapping_rules` stages that
  have zero coverage today AND can be sourced. A user at trial or in
  enforcement currently gets an empty form list. The other two uncovered
  stages, `urgent` and `not-sure`, are not procedural stages in the rules
  and have no provision to cite.
- **Forms these rules name:** r. 16.01(1) — request to the clerk to fix a
  date for trial (Form 9B); r. 20 — affidavit for enforcement request
  (Form 20P), certificate of judgment (Form 20A), writ of delivery
  (Form 20B), writs of seizure and sale (Forms 20C, 20D), renewal
  (Form 20N).
- **Citation:** O. Reg. 258/98, made under the Courts of Justice Act
- **Retrieved from:** https://www.ontario.ca/laws/docs/980258_e.doc,
  extracted with `antiword`
- **Consolidation period:** from 2025-10-14 to the e-Laws currency date
- **Downloaded:** 2026-09-13
- **Note:** sourcing only. No `legal_form_mapping_rules` row has been
  written from this; that is a separate decision under CLAUDE.md §6.

## Decisions from the courts' own databases (2026-09-30)

Fetched by the **CourtSimplified Fetch Decisions** workflow on a GitHub runner
(run 36752823868, branch `sources-vendor-decisions-36752823868`), text
extracted with `pdftotext -layout`, saved under `docs/sources/decisions/`.
Downloaded 2026-09-30. Cited in `src/lib/content-library/crossForumNotes.ts`;
`npm run test:cross-forum-notes` checks every quote against these files.

| File | Neutral citation | Retrieved from |
|---|---|---|
| `decisions/kaiman-v-graham-2009-ONCA-77.txt` | Kaiman v. Graham, 2009 ONCA 77 | https://coadecisions.ontariocourts.ca/coa/coa/en/8644/1/document.do |
| `decisions/letestu-estate-v-ritlyn-2017-ONCA-442.txt` | Letestu Estate v. Ritlyn Investments Limited, 2017 ONCA 442 | https://coadecisions.ontariocourts.ca/coa/coa/en/15837/1/document.do |
| `decisions/jesan-real-estate-v-doyle-2020-ONCA-714.txt` | Jesan Real Estate Ltd. v. Doyle, 2020 ONCA 714 | https://coadecisions.ontariocourts.ca/coa/coa/en/19170/1/document.do |
| `decisions/jaffer-v-york-university-2010-ONCA-654.txt` | Jaffer v. York University, 2010 ONCA 654 | https://coadecisions.ontariocourts.ca/coa/coa/en/9970/1/document.do |
| `decisions/brake-v-pj-m2r-restaurant-2017-ONCA-402.txt` | Brake v. PJ-M2R Restaurant Inc., 2017 ONCA 402 | https://coadecisions.ontariocourts.ca/coa/coa/en/15800/1/document.do |
| `decisions/danyluk-v-ainsworth-2001-SCC-44.txt` | Danyluk v. Ainsworth Technologies Inc., 2001 SCC 44 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/1882/1/document.do |
| `decisions/danyluk-v-ainsworth-2001-SCC-44.english.txt` | (derived: English column of the above) | -- |
| `decisions/kerr-v-baranow-2011-SCC-10.english.txt` | (derived: English column of `kerr-v-baranow-2011-SCC-10.pdf`, above; Kerr v. Baranow, 2011 SCC 10) | derived 2026-09-30; cited to users as https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/7922/index.do (id confirmed by a search of that site the same day) |

The case page cited to users is `.../en/item/{id}/index.do` with the same id.
None of these has been noted up (see "Noting up" in docs/SOURCING_NOTES.md).

## Derived text of the saved judgments, for retrieval (2026-10-05)

Text files derived from the judgments above, so retrieval
(`src/lib/case-system/retrieval/decisionChunker.ts`) can search and quote
them. Nothing new was retrieved for these except where stated; each is the
same judgment as the file it is derived from, and the registry that names
them is `scripts/retrieval/decisionSources.ts`.

- `decisions/<name>.english.txt` for each S.C.R. PDF above that has a text
  layer (19 files): the English column of `pdftotext -layout`, by
  `npm run sources:decisions-text` (`scripts/sources/deriveDecisionText.ts`).
  Paragraph numbers printed in the outer margin are kept; soft hyphens
  removed; a word broken across lines joined only when the joined word
  appears elsewhere in the same judgment. The two `.english.txt` files that
  already existed (Kerr, Danyluk) were left as they were.
- `decisions/<name>.html.txt` for the six scanned PDFs with no text layer
  (Hill, Machtinger, Myers, Queen v. Cognos, Red Deer College, Waldick):
  the judgment's HTML page on `decisions.scc-csc.ca`
  (`.../en/item/{id}/index.do?iframe=true`, the ids in
  `src/lib/content-library/publicSourceUrl.ts`), fetched by the Fetch
  Decisions workflow, run 37304655081, on 2026-10-05, and cleaned by
  `scripts/sources/deriveDecisionText.ts --html` (page CSS and scripts
  removed, tag remnants stripped). These judgments have no paragraph
  numbers, so passages from them carry the case citation without a pinpoint.

None of these has been noted up (see "Noting up" in docs/SOURCING_NOTES.md),
and every passage shown to a user from one says so.

## Courthouse location pages (2026-09-30)

`docs/sources/court-locations/<slug>.txt`: the text of each of the 65
Ontario Superior Court of Justice location pages
(`https://www.ontariocourts.ca/scj/locations/<slug>/`, listed at
https://www.ontariocourts.ca/scj/court-locations/all-court-locations/),
fetched 2026-09-30 by the Fetch Decisions workflow (run 36769153083), from the
location heading onward with tags and scripts removed. The directory in
`src/lib/content-library/courts/courtLocations.json` is extracted from the same
pages; `npm run test:court-locations` checks every value against these files.

`docs/sources/court-locations/ocj-courthouse-email-addresses.txt`: the Ontario
Court of Justice's list of courthouse email addresses by region
(https://www.ontariocourts.ca/ocj/courthouse-email-addresses/), fetched
2026-09-30 by the Fetch Decisions workflow (run 36772144591), tags, scripts
and HTML comments removed. 58 courthouses; source of
`src/lib/content-library/courts/ocjCourthouses.json`.

## Decisions added 2026-10-05 for the coverage gaps

Each fetched by the CourtSimplified Fetch Decisions workflow from the court's own
site (never CanLII), and read from the text saved here. Supreme Court judgments
are read from the judgment frame (`index.do?iframe=true`) of the decision's page
and converted to plain text (markup removed; paragraphs and their numbers kept;
older judgments' bare paragraph numbers written as `[n]`, only where they run in
sequence). "Retrieved for" names the question the decision was fetched for, not
what it decides; nothing is said about any of them except in its own words.

### `decisions/vancouver-city-v-ward-2010-SCC-27.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Vancouver (City) v. Ward*.
- **Citation:** 2010 SCC 27, [2010] 2 S.C.R. 28
- **Retrieved for:** damages for a breach of the Charter (s. 24 (1)).
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/7868/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/henry-v-british-columbia-2015-SCC-24.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Henry v. British Columbia (Attorney General)*.
- **Citation:** 2015 SCC 24, [2015] 2 S.C.R. 214
- **Retrieved for:** Charter damages for wrongful non-disclosure by prosecutors.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/15329/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/moore-v-british-columbia-education-2012-SCC-61.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Moore v. British Columbia (Education)*.
- **Citation:** 2012 SCC 61, [2012] 3 S.C.R. 360
- **Retrieved for:** what a discrimination claim must show.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/12680/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/saadati-v-moorhead-2017-SCC-28.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Saadati v. Moorhead*.
- **Citation:** 2017 SCC 28, [2017] 1 S.C.R. 543
- **Retrieved for:** recovery for mental injury in negligence.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/16664/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/rankin-v-jj-2018-SCC-19.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Rankin (Rankin’s Garage & Sales) v. J.J.*.
- **Citation:** 2018 SCC 19, [2018] 1 S.C.R. 587
- **Retrieved for:** whether a duty of care exists.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/17085/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/nelson-city-v-marchi-2021-SCC-41.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Nelson (City) v. Marchi*.
- **Citation:** 2021 SCC 41, [2021] 3 S.C.R. 55
- **Retrieved for:** negligence claims against public authorities.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/19036/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/hryniak-v-mauldin-2014-SCC-7.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Hryniak v. Mauldin*.
- **Citation:** 2014 SCC 7, [2014] 1 S.C.R. 87
- **Retrieved for:** summary judgment in Ontario.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/13427/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/pintea-v-johns-2017-SCC-23.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Pintea v. Johns*.
- **Citation:** 2017 SCC 23, [2017] 1 S.C.R. 470
- **Retrieved for:** self-represented litigants.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/16589/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/andrews-v-grand-and-toy-1978-2-SCR-229.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Andrews v. Grand & Toy Alberta Ltd.*.
- **Citation:** [1978] 2 S.C.R. 229
- **Retrieved for:** damages for personal injury.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/2587/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/snell-v-farrell-1990-2-SCR-311.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Snell v. Farrell*.
- **Citation:** [1990] 2 S.C.R. 311
- **Retrieved for:** proving causation.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/634/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/matthews-v-ocean-nutrition-2020-SCC-26.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Matthews v. Ocean Nutrition Canada Ltd.*.
- **Citation:** 2020 SCC 26, [2020] 3 S.C.R. 64
- **Retrieved for:** damages on dismissal without reasonable notice.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/18496/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/potter-v-nb-legal-aid-2015-SCC-10.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Potter v. New Brunswick Legal Aid Services Commission*.
- **Citation:** 2015 SCC 10, [2015] 1 S.C.R. 500
- **Retrieved for:** constructive dismissal.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/14677/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/dbs-v-srg-2006-SCC-37.html.txt`

- **What it is:** Supreme Court of Canada judgment, *D.B.S. v. S.R.G.; L.J.W. v. T.A.R.; Henry v. Henry; Hiemstra v. Hiemstra*.
- **Citation:** 2006 SCC 37, [2006] 2 S.C.R. 231
- **Retrieved for:** retroactive child support.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/2311/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/michel-v-graydon-2020-SCC-24.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Michel v. Graydon*.
- **Citation:** 2020 SCC 24, [2020] 2 S.C.R. 763
- **Retrieved for:** retroactive child support.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/18460/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/colucci-v-colucci-2021-SCC-24.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Colucci v. Colucci*.
- **Citation:** 2021 SCC 24, [2021] 2 S.C.R. 3
- **Retrieved for:** retroactively changing child support.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/18909/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/barendregt-v-grebliunas-2022-SCC-22.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Barendregt v. Grebliunas*.
- **Citation:** 2022 SCC 22, [2022] 1 S.C.R. 517
- **Retrieved for:** relocation of a child.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/19396/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/bracklow-v-bracklow-1999-1-SCR-420.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Bracklow v. Bracklow*.
- **Citation:** [1999] 1 S.C.R. 420
- **Retrieved for:** the bases of spousal support.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/1688/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/moge-v-moge-1992-3-SCR-813.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Moge v. Moge*.
- **Citation:** [1992] 3 S.C.R. 813
- **Retrieved for:** spousal support.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/946/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/miglin-v-miglin-2003-SCC-24.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Miglin v. Miglin*.
- **Citation:** 2003 SCC 24, [2003] 1 S.C.R. 303
- **Retrieved for:** spousal support where there is a separation agreement.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/2055/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/rick-v-brandsema-2009-SCC-10.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Rick v. Brandsema*.
- **Citation:** 2009 SCC 10, [2009] 1 S.C.R. 295
- **Retrieved for:** disclosure in negotiating separation agreements.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/6396/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/pointes-protection-2020-SCC-22.html.txt`

- **What it is:** Supreme Court of Canada judgment, *1704604 Ontario Ltd. v. Pointes Protection Association*.
- **Citation:** 2020 SCC 22, [2020] 2 S.C.R. 587
- **Retrieved for:** Courts of Justice Act s. 137.1 (motions to dismiss a lawsuit about expression on a matter of public interest).
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/18458/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/wic-radio-v-simpson-2008-SCC-40.html.txt`

- **What it is:** Supreme Court of Canada judgment, *WIC Radio Ltd. v. Simpson*.
- **Citation:** 2008 SCC 40, [2008] 2 S.C.R. 420
- **Retrieved for:** the defence of fair comment in defamation.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/5670/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/bce-v-1976-debentureholders-2008-SCC-69.html.txt`

- **What it is:** Supreme Court of Canada judgment, *BCE Inc. v. 1976 Debentureholders*.
- **Citation:** 2008 SCC 69, [2008] 3 S.C.R. 560
- **Retrieved for:** the oppression remedy.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/6238/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/miazga-v-kvello-estate-2009-SCC-51.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Miazga v. Kvello Estate*.
- **Citation:** 2009 SCC 51, [2009] 3 S.C.R. 339
- **Retrieved for:** malicious prosecution.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/7827/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/nelles-v-ontario-1989-2-SCR-170.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Nelles v. Ontario*.
- **Citation:** [1989] 2 S.C.R. 170
- **Retrieved for:** malicious prosecution and Crown immunity.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/499/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/vout-v-hay-1995-2-SCR-876.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Vout v. Hay*.
- **Citation:** [1995] 2 S.C.R. 876
- **Retrieved for:** proving a will and suspicious circumstances.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/1273/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-05 (Fetch Decisions runs 37397793266, 37397959991)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/jones-v-tsige-2012-ONCA-32.txt`

- **What it is:** Court of Appeal for Ontario decision, *Jones v. Tsige*.
- **Citation:** 2012 ONCA 32
- **Retrieved for:** a civil claim for invasion of privacy.
- **Retrieved from:** https://coadecisions.ontariocourts.ca/coa/coa/en/10962/1/document.do (case page item/10962); text by `pdftotext -layout`
- **Downloaded:** 2026-10-05 (Fetch Decisions run 37397793266)
- **Noted up:** no

### `decisions/waksdale-v-swegon-2020-ONCA-391.txt`

- **What it is:** Court of Appeal for Ontario decision, *Waksdale v. Swegon North America Inc.*.
- **Citation:** 2020 ONCA 391
- **Retrieved for:** termination clauses in employment contracts.
- **Retrieved from:** https://coadecisions.ontariocourts.ca/coa/coa/en/18855/1/document.do (case page item/18855); text by `pdftotext -layout`
- **Downloaded:** 2026-10-05 (Fetch Decisions run 37397793266)
- **Noted up:** no

### `decisions/antrim-truck-centre-v-ontario-2013-SCC-13.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Antrim Truck Centre Ltd. v. Ontario (Transportation)*.
- **Citation:** 2013 SCC 13, [2013] 1 S.C.R. 594
- **Retrieved for:** private nuisance (noise, smoke, trees, interference with land between neighbours).
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/12887/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-07 (Fetch Decisions run 37702811464)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/non-marine-underwriters-v-scalera-2000-SCC-24.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Non-Marine Underwriters, Lloyd's of London v. Scalera*.
- **Citation:** 2000 SCC 24, [2000] 1 S.C.R. 551
- **Retrieved for:** battery and the trespass torts (a civil claim for assault or battery).
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/1786/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-07 (Fetch Decisions run 37702811464)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/merrifield-v-canada-2019-ONCA-205.txt`

- **What it is:** Court of Appeal for Ontario decision, *Merrifield v. Canada (Attorney General)*.
- **Citation:** 2019 ONCA 205
- **Retrieved for:** whether Ontario law has a civil claim for harassment.
- **Retrieved from:** https://www.ontariocourts.ca/decisions/2019/2019ONCA0205.htm
- **Downloaded:** 2026-10-07 (Fetch Decisions run 37702811464)
- **Noted up:** no
- **Characters restored:** 2027-01-01. The page is windows-1252 with no charset declared; read as UTF-8, its quotes, apostrophes, dashes and non-breaking spaces had become U+FFFD. Each was put back from the same page, fetched again that day, and checked by the letters on both sides; no other text changed.

### `decisions/tms-lighting-v-kjs-transport-2014-ONCA-1.txt`

- **What it is:** Court of Appeal for Ontario decision, *TMS Lighting Ltd. v. KJS Transport Inc.*.
- **Citation:** 2014 ONCA 1
- **Retrieved for:** proving damages in nuisance and trespass between neighbouring properties.
- **Retrieved from:** https://www.ontariocourts.ca/decisions/2014/2014ONCA0001.htm
- **Downloaded:** 2026-10-07 (Fetch Decisions run 37710019914)
- **Noted up:** no
- **Characters restored:** 2027-01-01. The page is windows-1252 with no charset declared; read as UTF-8, its quotes, apostrophes, dashes and non-breaking spaces had become U+FFFD. Each was put back from the same page, fetched again that day, and checked by the letters on both sides; no other text changed.

## Claims against the Crown and the police, and bail (2026-10-09)

Fetched for a story about harm by an accused released on bail. The search run
(Fetch Decisions 37976295989) found each judgment's page; the judgment run
(37976584406) fetched the frame `?iframe=true`, converted to plain text (page
styles, scripts and link markers removed; paragraphs and numbers kept).

### `decisions/ontario-ag-v-clark-2021-SCC-18.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Ontario (Attorney General) v. Clark*.
- **Citation:** 2021 SCC 18, [2021] 1 S.C.R. 607
- **Retrieved for:** whether Crown prosecutors are immune from civil claims by people other than the accused (misfeasance in public office).
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/18855/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-09 (Fetch Decisions runs 37976295989, 37976584406)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/hill-v-hamilton-wentworth-police-2007-SCC-41.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Hill v. Hamilton‑Wentworth Regional Police Services Board*.
- **Citation:** 2007 SCC 41, [2007] 3 S.C.R. 129
- **Retrieved for:** the tort of negligent investigation by police.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/2382/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-09 (Fetch Decisions runs 37976295989, 37976584406)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/odhavji-estate-v-woodhouse-2003-SCC-69.html.txt`

- **What it is:** Supreme Court of Canada judgment, *Odhavji Estate v. Woodhouse*.
- **Citation:** 2003 SCC 69, [2003] 3 S.C.R. 263
- **Retrieved for:** what misfeasance in public office requires.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/2104/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-09 (Fetch Decisions runs 37976295989, 37976584406)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/r-v-antic-2017-SCC-27.html.txt`

- **What it is:** Supreme Court of Canada judgment, *R. v. Antic*.
- **Citation:** 2017 SCC 27, [2017] 1 S.C.R. 509
- **Retrieved for:** the principles governing release on bail (the ladder of release forms).
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/16649/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-09 (Fetch Decisions runs 37976295989, 37976584406)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/r-v-zora-2020-SCC-14.html.txt`

- **What it is:** Supreme Court of Canada judgment, *R. v. Zora*.
- **Citation:** 2020 SCC 14, [2020] 2 S.C.R. 3
- **Retrieved for:** bail conditions: what they may be imposed for.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/18391/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-09 (Fetch Decisions runs 37976295989, 37976584406)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/r-v-st-cloud-2015-SCC-27.html.txt`

- **What it is:** Supreme Court of Canada judgment, *R. v. St-Cloud*.
- **Citation:** 2015 SCC 27, [2015] 2 S.C.R. 328
- **Retrieved for:** the third (tertiary) ground for detention.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/15358/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-09 (Fetch Decisions runs 37976295989, 37976584406)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/r-v-morales-1992-3-SCR-711.html.txt`

- **What it is:** Supreme Court of Canada judgment, *R. v. Morales*.
- **Citation:** [1992] 3 S.C.R. 711
- **Retrieved for:** the public-safety (secondary) ground for detention under the Charter.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/941/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-09 (Fetch Decisions runs 37976295989, 37976584406)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/r-v-hall-2002-SCC-64.html.txt`

- **What it is:** Supreme Court of Canada judgment, *R. v. Hall*.
- **Citation:** 2002 SCC 64, [2002] 3 S.C.R. 309
- **Retrieved for:** the grounds for detention after the 1997 amendments.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/2006/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-09 (Fetch Decisions runs 37976295989, 37976584406)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

### `decisions/r-v-myers-2019-SCC-18.html.txt`

- **What it is:** Supreme Court of Canada judgment, *R. v. Myers*.
- **Citation:** 2019 SCC 18, [2019] 2 S.C.R. 105
- **Retrieved for:** reviews of detention under s. 525 of the Criminal Code.
- **Retrieved from:** https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/17634/index.do (judgment frame `?iframe=true`)
- **Downloaded:** 2026-10-09 (Fetch Decisions runs 37976295989, 37976584406)
- **Noted up:** no (see SOURCING_NOTES, "Noting up")

## Law as it read on a past date (`historical/`, 2026-10-09)

Past versions of laws, for "what was the law when this happened?". Kept apart
from `corpus/`, which refuses historical versions on purpose. Every one is
titled with its period (scripts/retrieval/historicalSources.ts), and a checked
answer may rest on one only in a statement about that time
(test:historical-law). Fetched by the Vendor Sources workflow from the
official sites, on a probe branch that was never merged.

### `historical/proceedings-against-the-crown-act-from-2004-11-04.txt` (and `-2006-10-19`, `-2007-05-17`, `-2007-07-25`)

- **What it is:** the Proceedings Against the Crown Act, R.S.O. 1990, c. P.27, as e-Laws publishes its historical versions, each file's own header stating its period: November 4, 2004 to October 18, 2006; October 19, 2006 to May 16, 2007; May 17, 2007 to July 24, 2007; July 25, 2007 to November 26, 2008.
- **Retrieved for:** suing the Ontario Crown over events in 2006-2007 (the Act was replaced by the Crown Liability and Proceedings Act, 2019, whose s. 31 says which applies).
- **Retrieved from:** https://www.ontario.ca/laws/docs/elaws_statutes_90p27_ev002.doc (and `_ev003`, `_ev004`, `_ev005`). The same names without the `elaws_statutes_` prefix are HTTP 403.
- **Downloaded:** 2026-10-09 (Vendor Sources run 37978287635)

### `historical/criminal-code-part-xvi-2006-12-14-to-2007-12-31.txt`

- **What it is:** Part XVI of the Criminal Code, R.S.C. 1985, c. C-46 (compelling appearance and interim release: bail), as it read from December 14, 2006 to December 31, 2007. An excerpt: from the "PART XVI Compelling Appearance" heading to the "PART XVII" heading, with a three-line header saying what it is.
- **Retrieved from:** https://laws-lois.justice.gc.ca/eng/acts/C-46/20070701/P1TT3xt3.html (Justice Laws point-in-time version 2007-07-01 to 2007-11-30). The point-in-time versions from 2006-12-14, 2007-03-01 and 2007-12-01 were fetched too and Part XVI is identical in all four, so one file covers the period.
- **Downloaded:** 2026-10-09 (Vendor Sources run 37978651892)
- **Worth knowing:** today's s. 515 (10) (b) adds "or any person under the age of 18 years" to the public-safety ground; the 2007 text does not have those words.

## Court of Appeal decisions for the law map (2026-10-13)

Fetched by the **CourtSimplified Fetch Decisions** workflow on a GitHub runner
(run 38429968449, branch `sources-vendor-decisions-38429968449`), found by
searching the court's own database by neutral citation, text extracted with
`pdftotext -layout`, saved under `docs/sources/decisions/`. Downloaded
2026-10-13. Each file's header CITATION line was checked against the citation
below. Cited in the law map (`docs/law-map/`), which no user sees until each
item is checked against these files.

| File | Neutral citation | Retrieved from |
|---|---|---|
| `decisions/mckee-v-reids-heritage-homes-2009-ONCA-916.txt` | McKee v. Reid's Heritage Homes Ltd., 2009 ONCA 916 | https://coadecisions.ontariocourts.ca/coa/coa/en/8490/1/document.do |
| `decisions/matthews-v-algoma-timberlakes-2010-ONCA-468.txt` | Matthews v. Algoma Timberlakes Corporation, 2010 ONCA 468 | https://coadecisions.ontariocourts.ca/coa/coa/en/9715/1/document.do |
| `decisions/grover-v-hodgins-2011-ONCA-72.txt` | Grover v. Hodgins, 2011 ONCA 72 | https://coadecisions.ontariocourts.ca/coa/coa/en/10157/1/document.do |
| `decisions/shaw-v-phipps-2012-ONCA-155.txt` | Shaw v. Phipps, 2012 ONCA 155 | https://coadecisions.ontariocourts.ca/coa/coa/en/11069/1/document.do |
| `decisions/1196158-ontario-v-6274013-canada-2012-ONCA-544.txt` | 1196158 Ontario Inc. v. 6274013 Canada Limited, 2012 ONCA 544 | https://coadecisions.ontariocourts.ca/coa/coa/en/11477/1/document.do |
| `decisions/peel-law-association-v-pieters-2013-ONCA-396.txt` | Peel Law Association v. Pieters, 2013 ONCA 396 | https://coadecisions.ontariocourts.ca/coa/coa/en/12241/1/document.do |
| `decisions/mountain-view-farms-v-mcqueen-2014-ONCA-194.txt` | Mountain View Farms Ltd. v. McQueen, 2014 ONCA 194 | https://coadecisions.ontariocourts.ca/coa/coa/en/12803/1/document.do |
| `decisions/taylor-baptiste-v-opseu-2015-ONCA-495.txt` | Taylor-Baptiste v. Ontario Public Service Employees Union, 2015 ONCA 495 | https://coadecisions.ontariocourts.ca/coa/coa/en/13982/1/document.do |
| `decisions/howard-v-benson-group-2016-ONCA-256.txt` | Howard v. Benson Group Inc. (The Benson Group Inc.), 2016 ONCA 256 | https://coadecisions.ontariocourts.ca/coa/coa/en/14681/1/document.do |
| `decisions/onyskiw-v-cjm-property-management-2016-ONCA-477.txt` | Onyskiw v. CJM Property Management Ltd., 2016 ONCA 477 | https://coadecisions.ontariocourts.ca/coa/coa/en/14877/1/document.do |
| `decisions/wood-v-fred-deeley-imports-2017-ONCA-158.txt` | Wood v. Fred Deeley Imports Ltd., 2017 ONCA 158 | https://coadecisions.ontariocourts.ca/coa/coa/en/15562/1/document.do |
| `decisions/north-v-metaswitch-networks-2017-ONCA-790.txt` | North v. Metaswitch Networks Corporation, 2017 ONCA 790 | https://coadecisions.ontariocourts.ca/coa/coa/en/16182/1/document.do |

## Supreme Court of Canada decisions for the law map (2026-10-13)

Fetched by the **CourtSimplified Fetch Decisions** workflow (run 38430287032,
branch `sources-vendor-decisions-38430287032`) from each case's own page with
`?iframe=true`, which carries the full judgment text (SOURCING_NOTES.md,
"Reading SCC decisions"). Item ids came from searching the court's own
database (runs 38428461666 and 38429968449); each file's title and citation
were checked against the citation below. Downloaded 2026-10-13. Cited in the
law map (`docs/law-map/`), which no user sees until each item is checked
against these files.

| File | Citation | Retrieved from |
|---|---|---|
| `decisions/ohrc-v-simpsons-sears-1985-2-SCR-536.html.txt` | Ontario Human Rights Commission v. Simpsons-Sears Ltd., [1985] 2 S.C.R. 536 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/101/index.do |
| `decisions/rjr-macdonald-v-canada-1994-1-SCR-311.html.txt` | RJR-MacDonald Inc. v. Canada (Attorney General), [1994] 1 S.C.R. 311 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/1111/index.do |
| `decisions/penner-v-niagara-police-2013-SCC-19.html.txt` | Penner v. Niagara (Regional Police Services Board), 2013 SCC 19 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/12962/index.do |
| `decisions/bruno-appliance-v-hryniak-2014-SCC-8.html.txt` | Bruno Appliance and Furniture, Inc. v. Hryniak, 2014 SCC 8 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/13428/index.do |
| `decisions/gordon-v-goertz-1996-2-SCR-27.html.txt` | Gordon v. Goertz, [1996] 2 S.C.R. 27 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/1380/index.do |
| `decisions/boma-manufacturing-v-cibc-1996-3-SCR-727.html.txt` | Boma Manufacturing Ltd. v. Canadian Imperial Bank of Commerce, [1996] 3 S.C.R. 727 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/1447/index.do |
| `decisions/carey-v-laiken-2015-SCC-17.html.txt` | Carey v. Laiken, 2015 SCC 17 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/15289/index.do |
| `decisions/quebec-cdpdj-v-bombardier-2015-SCC-39.html.txt` | Quebec (Commission des droits de la personne et des droits de la jeunesse) v. Bombardier Inc., 2015 SCC 39 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/15471/index.do |
| `decisions/r-v-jordan-2016-SCC-27.html.txt` | R. v. Jordan, 2016 SCC 27 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/16057/index.do |
| `decisions/stewart-v-elk-valley-coal-2017-SCC-30.html.txt` | Stewart v. Elk Valley Coal Corp., 2017 SCC 30 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/16679/index.do |
| `decisions/bc-psers-v-bcgseu-meiorin-1999-3-SCR-3.html.txt` | British Columbia (Public Service Employee Relations Commission) v. BCGSEU, [1999] 3 S.C.R. 3 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/1724/index.do |
| `decisions/bc-superintendent-v-bc-council-grismer-1999-3-SCR-868.html.txt` | British Columbia (Superintendent of Motor Vehicles) v. British Columbia (Council of Human Rights), [1999] 3 S.C.R. 868 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/1761/index.do |
| `decisions/canada-mci-v-vavilov-2019-SCC-65.html.txt` | Canada (Minister of Citizenship and Immigration) v. Vavilov, 2019 SCC 65 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/18078/index.do |
| `decisions/mckinley-v-bc-tel-2001-SCC-38.html.txt` | McKinley v. BC Tel, 2001 SCC 38 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/1876/index.do |
| `decisions/671122-ontario-v-sagaz-2001-SCC-59.html.txt` | 671122 Ontario Ltd. v. Sagaz Industries Canada Inc., 2001 SCC 59 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/1898/index.do |
| `decisions/northern-regional-health-v-horrocks-2021-SCC-42.html.txt` | Northern Regional Health Authority v. Horrocks, 2021 SCC 42 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/19043/index.do |
| `decisions/r-v-jj-2022-SCC-28.html.txt` | R. v. J.J., 2022 SCC 28 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/19428/index.do |
| `decisions/housen-v-nikolaisen-2002-SCC-33.html.txt` | Housen v. Nikolaisen, 2002 SCC 33 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/1972/index.do |
| `decisions/krieger-v-law-society-alberta-2002-SCC-65.html.txt` | Krieger v. Law Society of Alberta, 2002 SCC 65 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/2007/index.do |
| `decisions/hydro-quebec-v-syndicat-2008-SCC-43.html.txt` | Hydro-Québec v. Syndicat des employé-e-s de techniques professionnelles et de bureau d'Hydro-Québec, section locale 2000 (SCFP-FTQ), 2008 SCC 43 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/2507/index.do |
| `decisions/seneca-college-v-bhadauria-1981-2-SCR-181.html.txt` | Seneca College of Applied Arts and Technology v. Bhadauria, [1981] 2 S.C.R. 181 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/2524/index.do |
| `decisions/janzen-v-platy-1989-1-SCR-1252.html.txt` | Janzen v. Platy Enterprises Ltd., [1989] 1 S.C.R. 1252 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/456/index.do |
| `decisions/evans-v-teamsters-local-31-2008-SCC-20.html.txt` | Evans v. Teamsters Local Union No. 31, 2008 SCC 20 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/4629/index.do |
| `decisions/bc-wcb-v-figliola-2011-SCC-52.html.txt` | British Columbia (Workers' Compensation Board) v. Figliola, 2011 SCC 52 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/7968/index.do |
| `decisions/tranchemontagne-v-ontario-2006-SCC-14.html.txt` | Tranchemontagne v. Ontario (Director, Disability Support Program), 2006 SCC 14 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/7/index.do |
| `decisions/central-okanagan-v-renaud-1992-2-SCR-970.html.txt` | Central Okanagan School District No. 23 v. Renaud, [1992] 2 S.C.R. 970 | https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/910/index.do |

## Official court forms that the site fills (`forms/`, 2026-11-14)

The official fillable PDFs, saved as published, for the filled forms (src/lib/case-system/forms/maps/). The site fills
the form's own boxes and never redraws it. Both are encrypted (standard owner-password protection, opened without a
password): pdf-lib cannot read them, pdf.js (pdfjs-dist) reads and fills them (docs/SOURCING_NOTES.md, "Official
form PDFs"). test:form-maps checks each file's sha256 and that every box in it has a map entry.

| File | Form | URL | Downloaded | sha256 |
|---|---|---|---|---|
| `forms/scr-7a-aug22-en-fil.pdf` | Small Claims Court Form 7A, Plaintiff's Claim (Aug. 1, 2022; SCR 7.01-7A) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/07a/scr-7a-aug22-en-fil.pdf | 2026-11-14 | 8a10d53ae1fbc4e4d4b2022e0e6aea9f3ae3c24c9d9b1d4ee0e8ac1fed970e78 |
| `forms/scr-1a-jan21-en-fil.pdf` | Small Claims Court Form 1A, Additional Parties (Jan. 1, 2021) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/01a/scr-1a-jan21-en-fil.pdf | 2026-11-14 | a1c9688900ec8b19fc675b9ff6485ee04aba84df47ad5ab80822a0d9ea107501 |
| `forms/scr-9a-aug22-en-fil.pdf` | Small Claims Court Form 9A, Defence (Aug. 1, 2022; SCR 9.01-10.03-9A) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/09a/scr-9a-aug22-en-fil.pdf | 2026-11-15 | 32fa5e1e13a2de947c944fb45bb69a282591615efb71ee80a7bf8afff986ece6 |
| `forms/scr-8a-aug22-en-fil.pdf` | Small Claims Court Form 8A, Affidavit of Service (Aug. 1, 2022; SCR 8.09.1-8A) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/08a/scr-8a-aug22-en-fil.pdf | 2026-11-15 | 303bfa9e9f9ddb0d9c09d766c24a683dcf6be767fd85c32cbe5857fde0874738 |
| `forms/scr-10a-aug22-fil-en.pdf` | Small Claims Court Form 10A, Defendant's Claim (Aug. 1, 2022; effective Jan. 30, 2023; SCR 10.01-10A) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/10a/scr-10a-aug22-fil-en.pdf | 2026-11-26 | 246e6d4a398f36302a80254078e6d8245cfa0e6bed1ba40aae016c15f5437f87 |
| `forms/scr-13a-jan21-en-fil.pdf` | Small Claims Court Form 13A, List of Proposed Witnesses (Jan. 1, 2021; SCR 13.01-13A) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/13a/scr-13a-jan21-en-fil.pdf | 2026-12-10 | 825ff0d4fd3369272599a2d6c3ef9020f645a61d93380b6bbaeec072b35b993a |
| `forms/scr-15a-aug22-en-fil.pdf` | Small Claims Court Form 15A, Notice of Motion and Supporting Affidavit (Aug. 1, 2022; SCR 15.01-15A) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/15a/scr-15a-aug22-en-fil.pdf | 2026-12-10 | ece8a6c4328631a754bcf604dc50ffd43e122f85ccd7b83fed5e4eb03b8eb353 |
| `forms/scr-15b-jan21-en-fil.pdf` | Small Claims Court Form 15B, Affidavit (Jan. 1, 2021; SCR 15.01-15B) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/15b/scr-15b-jan21-en-fil.pdf | 2026-12-10 | 76326bbc3a9732bb1900cfc604f0e1b0a5604960732c408819badecfe9436c68 |
| `forms/rscc-9b-e.pdf` | Small Claims Court Form 9B, Request to Clerk (RSCC-9B-E, 2014/01) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/09b/rscc-9b-e.pdf | 2026-12-10 | 32bb3da1a982002cb26ed9fc8b9fa75fa1cbf37430bde3f38c8ec8118aaf21b7 |
| `forms/scr-11a-jan21-en-fil.pdf` | Small Claims Court Form 11A, Affidavit for Jurisdiction (Jan. 1, 2021; SCR 11.01-11A) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/11a/scr-11a-jan21-en-fil.pdf | 2026-12-10 | f9b04f5c30fdb2deaf4da655af8d2b5a7abf16d66e06c4a06815d8ec8a263c7b |
| `forms/scr-11b-jan21-en-fil.pdf` | Small Claims Court Form 11B, Default Judgment (Jan. 1, 2021; SCR 11.02-11B) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/11b/scr-11b-jan21-en-fil.pdf | 2026-12-10 | 9ba0126cfc651df9ba5dddc2d0d6edcdc03c83947c1d44218f5f32ef7cb1d1a6 |
| `forms/scr-18a-oct24-fil-en.pdf` | Small Claims Court Form 18A, Summons to Witness (Oct. 15, 2024; SCR 18.03-18A) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/18a/scr-18a-oct24-fil-en.pdf | 2026-12-10 | 909f50de0c39cfa8107b549544d1578a7c42e03c6f78e9d1939fb19de0a534ed |
| `forms/rscc-14a-e.pdf` | Small Claims Court Form 14A, Offer to Settle (RSCC-14A-E, 2014/01) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/14a/rscc-14a-e.pdf | 2026-12-11 | 7e19bf574952fdc1c06bb6cfe55b03881cc9c4c9a128dc59d8f942737b6fe86d |
| `forms/rscc-14b-e-0416.pdf` | Small Claims Court Form 14B, Acceptance of Offer to Settle (RSCC-14B-E, 2014/01) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/14b/rscc-14b-e-0416.pdf | 2026-12-11 | 9d15f91714b57a5bcc32debfe0e073c58370d21a5d6cd880403b54bccc860769 |
| `forms/rscc-14c-e.pdf` | Small Claims Court Form 14C, Notice of Withdrawal of Offer to Settle (RSCC-14C-E, 2014/01) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/14c/rscc-14c-e.pdf | 2026-12-11 | 1a2c5c7a7660e797b5f9ed6aea1e571559fd6f5e1a35a1384df88150acd72afc |
| `forms/rscc-14d-e.pdf` | Small Claims Court Form 14D, Terms of Settlement (RSCC-14D-E, 2014/01) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/14d/rscc-14d-e.pdf | 2026-12-11 | fb18bca864ab4e42c0c857591e693b98bdf9d1cb42b30cddf4cc95649b3400c1 |
| `forms/scr-01b-oct24-fil-en.pdf` | Small Claims Court Form 1B, Request to Change Attendance Method (Oct. 15, 2024; SCR 1.07-1B) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/01b/scr-01b-oct24-fil-en.pdf | 2026-12-11 | dd5cab268c32a1f18a5dd3861645fd6b7abdb8ca2c8c2360521191206c502d98 |
| `forms/scr-01c-oct24-fil-en.pdf` | Small Claims Court Form 1C, Objection to Request to Change Attendance Method (Oct. 15, 2024; SCR 1.07-1C) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/01c/scr-01c-oct24-fil-en.pdf | 2026-12-11 | 00a23d90b65fc15966be9ebd7d3667af485f0878dfc7b2ca0a73dfa0495ef0e6 |
| `forms/scr-11-2a-jan21-en-fil.pdf` | Small Claims Court Form 11.2A, Request for Clerk’s Order on Consent (Jan. 1, 2021; SCR 11.2.01-11.2A) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/11_2A/scr-11-2a-jan21-en-fil.pdf | 2026-12-11 | 366e730cea5ce8cc2dbfb6996dd609cb83a2f5cb6ec99be25d794dc18c11972f |
| `forms/rscc-11-3a-e.pdf` | Small Claims Court Form 11.3A, Notice of Discontinued Claim (RSCC-11-3A-E, 2014/01) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/11_3a/rscc-11-3a-e.pdf | 2026-12-11 | 77b17351bd30469958615cc3da8a61102e152145236802fe1574a421ff926a66 |
| `forms/scr-20c-may25-en-fil.pdf` | Small Claims Court Form 20C, Writ of Seizure and Sale of Personal Property (May 1, 2025; SCR 20.06-20C) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/20c/scr-20c-may25-en-fil.pdf | 2026-12-11 | 0bbdcf494e8691817987a2f674a3e6f15068eb463ac2bbecbe4e1ef4e48e0b2b |
| `forms/scr-20d-may25-en-fil.pdf` | Small Claims Court Form 20D, Writ of Seizure and Sale of Land (May 1, 2025; SCR 20.07-20D) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/20d/scr-20d-may25-en-fil.pdf | 2026-12-11 | 2313dd7bb2ce818d020101b58d1e24f469f0b6382c5c2198fbb5795e1588c5b3 |
| `forms/scr-20e-jan21-en-fil.pdf` | Small Claims Court Form 20E, Notice of Garnishment (Jan. 1, 2021; SCR 20.08-20E) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/20e/scr-20e-jan21-en-fil.pdf | 2026-12-11 | 44be8b9df1c8008276609481353cbbb3a813c50d2bcceb2af18d72a090826f98 |
| `forms/scr-20p-jan21-en-fil.pdf` | Small Claims Court Form 20P, Affidavit for Enforcement Request (Jan. 1, 2021; SCR 20.04-10-20P) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/20p/scr-20p-jan21-en-fil.pdf | 2026-12-11 | e92356598c6fb0b43a0314d2c685f43af996d94adf62b7abc2d8791dbcd78b8d |
| `forms/scr-20h-oct24-en-fil.pdf` | Small Claims Court Form 20H, Notice of Examination (Oct. 15, 2024; SCR 20.10-20H) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/20h/scr-20h-oct24-en-fil.pdf | 2026-12-11 | e61868fb2c2125731cdd8897f6d66701c0c45310a1d5f543a3b00b969a8c5ff4 |
| `forms/rscc-20i-e.pdf` | Small Claims Court Form 20I, Financial Information Form (RSCC-20I-E, 2014/01) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/20i/rscc-20i-e.pdf | 2026-12-11 | da6d29f918532faf1f58e09efb33e8d6251c772c9d602b8f1182c51e29642e43 |
| `forms/scr-20l-jan14-en-fil.pdf` | Small Claims Court Form 20L, Notice of Default of Payment (Jan. 23, 2014; SCR 20.02-20L) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/20l/scr-20l-jan14-en-fil.pdf | 2026-12-11 | 6a201cb57a69b78fa82b8140d7e6ad9fccea50e66f581e34a9899708f03670d5 |
| `forms/scr-20m-jan21-en-fil.pdf` | Small Claims Court Form 20M, Affidavit of Default of Payment (Jan. 1, 2021; SCR 9.03-20M) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/20m/scr-20m-jan21-en-fil.pdf | 2026-12-11 | 3ea5ab828aac6053499ee66c9a78cb67762b392e4670149a9539f4ec67aea1b1 |
| `forms/rscc-20r-e-0519.pdf` | Small Claims Court Form 20R, Notice of Termination of Garnishment (RSCC-20R-E, 2019/05) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/20r/rscc-20r-e-0519.pdf | 2026-12-11 | dbeae4ece8c5bee61f44f3fe68be9186d24cc2dca97bf4511c5701cd8d8a6d19 |
| `forms/flr-8-jun25-en.pdf` | Family Law Rules Form 8, Application (General) (FLR 8, June 13, 2025). No `-fil` version is published (that URL answers 404, 2026-11-15); this one has fillable boxes anyway | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/08/flr-8-jun25-en.pdf | 2026-11-15 | 3a91056a1a947218af57f49b6d6e984435152736092e779ed2515eb4e2b8936a |
| `forms/flr-10-jun25-en-fil.pdf` | Family Law Rules Form 10, Answer (FLR 10, June 13, 2025) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/10/flr-10-jun25-en-fil.pdf | 2026-11-15 | a1dc3693c8357adea943916a36617f9b1094fd8d662c61c373fc14f6d5c15cd9 |
| `forms/flr-13-may21-en-fil.pdf` | Family Law Rules Form 13, Financial Statement (Support Claims) (FLR 13, May 1, 2021). Not encrypted, unlike the others | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/13/flr-13-may21-en-fil.pdf | 2026-11-15 | 08f2e7e1bb112556f0c9d3f1959097eba0122e2c0e5724e50cef961981ab294d |
| `forms/flr-13-1-may21-en-fil.pdf` | Family Law Rules Form 13.1, Financial Statement (Property and Support Claims) (FLR 13.1, May 1, 2021) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/13_1/flr-13-1-may21-en-fil.pdf | 2026-11-15 | 26c3dc34267f93a107ffdec0a9c31693e998f54bf81778756fe9f33cf2c00e53 |
| `forms/flr-8a-apr24-en-fil.pdf` | Family Law Rules Form 8A, Application (Divorce) (FLR 8A, April 1, 2024; the form page gives it as effective July 15, 2024) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/08a/flr-8a-apr24-en-fil.pdf | 2026-12-11 | 76b3b39ee43248db3deedb2fb1686ef0de66ddf8b7511745aa592e57c75a67c3 |
| `forms/flr-10a-e.pdf` | Family Law Rules Form 10A, Reply (FLR-10A-E (2005/09), Sept. 1, 2005). An XFA-style form: its boxes are named `form1[0].page1[0].body[0]…` | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/10a/flr-10a-e.pdf | 2026-12-11 | 4787d1e6d52ee2ae2671f84ab438dcdb571043f4175ee7abc458cb613ba32c7b |
| `forms/flr-12-sept105-en-fil.pdf` | Family Law Rules Form 12, Notice of Withdrawal (FLR 12, Sept. 1, 2005) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/12/flr-12-sept105-en-fil.pdf | 2026-12-11 | 2b8a198486ef8110b72f3eff2621b2bd95e0fe1b7ed9f95a22902e70b10609a7 |
| `forms/flr-14a-sept105-en-fil.pdf` | Family Law Rules Form 14A, Affidavit (General) (FLR 14A, Sept. 1, 2005; effective May 1, 2006) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/14a/flr-14a-sept105-en-fil.pdf | 2026-12-11 | ff0ff2936d6f195004ba517dd32c7b89b8c8a814584437b9d27cee014a815333 |
| `forms/flr-14c-sep24-en.pdf` | Family Law Rules Form 14C, Confirmation of Motion (FLR 14C, September 24, 2024; effective Jan. 22, 2025). No `-fil` PDF is listed; this one has fillable boxes | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/14c/flr-14c-sep24-en.pdf | 2026-12-11 | 2e310b61539922e17d1a8c8da184a1c960b31e2d3c463f66b0d93869fd3b47df |
| `forms/flr-35-1-0921-en.pdf` | Family Law Rules Form 35.1, Affidavit (decision-making responsibility, parenting time, contact) (FLR 35.1, Sept. 1, 2021; effective Dec. 1, 2021) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/35_1/flr-35-1-0921-en.pdf | 2026-12-11 | 3da08764cabd935940f6568aa2503a7b2fdb9018b8378c55a53d8cd8c7c3a441 |
| `forms/flr_06-e.pdf` | Family Law Rules Form 6, Acknowledgement of Service (FLR-6-E, 2005/09; version date Sept. 1, 2005, effective May 1, 2006), the return postcard of r. 6 (3) (c) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/06/flr_06-e.pdf | 2026-12-12 | 17f787873c1655c0f965f3d19e790d967c5349e707fdfdf1ea45188e57a32b53 |
| `forms/flr-13a-may21-en-fil.pdf` | Family Law Rules Form 13A, Certificate of Financial Disclosure (FLR 13A, May 1, 2021; effective Sept. 1, 2021). Its printed note says the applicant files it "seven days before the case conference"; r. 13 (5.0.2) (b) (i) now says six (its last amendment: O. Reg. 522/21, s. 4 (3)) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/13a/flr-13a-may21-en-fil.pdf | 2026-12-12 | b23999868ac85ae77563dd3090c6ce58762dd03b5ac753ddde29f48e14e9c46c |
| `forms/flr-15-0921-en.pdf` | Family Law Rules Form 15, Motion to Change (FLR 15, September 1, 2021; effective Dec. 1, 2021) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/15/flr-15-0921-en.pdf | 2026-12-12 | f9f987e040e2b5e0330a3a346044d7ff5d48c8af051c488a84eb49937908cf0d |
| `forms/form_14_2018.pdf` | Family Law Rules Form 14, Notice of Motion (FLR 14, March 1, 2018; effective July 1, 2018, from the Family forms list; the PDF footer reads "FLR 14 (March 1, 2018)") | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/14/form_14_2018.pdf | 2026-12-11 | d325b0751b026a55668daa8b25872ddc3139cce5df98c62106a5278b2f738634 |
| `forms/form-15b-en-dec20.pdf` | Family Law Rules Form 15B, Response to Motion to Change (FLR 15B, December 1, 2020; effective March 1, 2021) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/15b/form-15b-en-dec20.pdf | 2026-12-12 | 5f2c5d5b58bfcb1a7feb122bdbd214b61643b8ab311a85645049a9a80f87f784 |
| `forms/form-15c-en-dec20.pdf` | Family Law Rules Form 15C, Consent Motion to Change (FLR 15C, December 1, 2020; effective March 1, 2021) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/15c/form-15c-en-dec20.pdf | 2026-12-12 | c41e02463eb1ed26badce383871f9262e398750f380405b545502b7ce3d36326 |
| `forms/flr-17-nov18-en-fil.pdf` | Family Law Rules Form 17, Conference Notice (FLR 17, November 1, 2018; effective Jan. 1, 2019, from the Family forms list) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/17/flr-17-nov18-en-fil.pdf | 2026-12-12 | 16f44674e2f1bee25ac4d984fa7a7ea68f5575016aa938dcbcbdc53950f710cd |
| `forms/flr-17a-sep23-en-fil.pdf` | Family Law Rules Form 17A, Case Conference Brief – General (Sept. 1, 2023; effective Nov. 27, 2023) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/17a/flr-17a-sep23-en-fil.pdf | 2026-12-12 | ba6ffecd7067d033c15417b8363e400849ee43d8a0b822f16b6a8c1ba5efa9de |
| `forms/flr-17c-sep23-en.pdf` | Family Law Rules Form 17C, Settlement Conference Brief – General (Sept. 1, 2023; effective Nov. 27, 2023). No `-fil` PDF is listed; this one has fillable boxes | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/17c/flr-17c-sep23-en.pdf | 2026-12-12 | 052215059690f7754130c516b7add8571ed67ff4d8f1f67869cd62cd3138efa1 |
| `forms/flr-17e-sep23-en.pdf` | Family Law Rules Form 17E, Trial Management Conference Brief (Sept. 1, 2023; effective Nov. 27, 2023). No `-fil` PDF is listed; this one has fillable boxes | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/17e/flr-17e-sep23-en.pdf | 2026-12-12 | b3a46106271329124ce13aabd326a633c68f975a52ce9e38e44e41f8c3549af9 |
| `forms/flr-17f-sep24-en-fil.pdf` | Family Law Rules Form 17F, Confirmation of Conference (Sept. 24, 2024; effective Jan. 22, 2025) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/17f/flr-17f-sep24-en-fil.pdf | 2026-12-12 | 6f587da9f53aaaa54f1a2de8d9e2e6373bdf6407f774681d086999da00d019a7 |
| `forms/flr-13b-e.pdf` | Family Law Rules Form 13B, Net Family Property Statement (May 15, 2009; effective Aug. 19, 2009) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/13b/flr-13b-e.pdf | 2026-12-12 | 22a82c57845347f5904172dbf81b3b7de79174d16a95fd6b94a4da696e746381 |
| `forms/flr-22a-e.pdf` | Family Law Rules Form 22A, Response to Request to Admit (Sept. 1, 2005; effective May 1, 2006) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/22a/flr-22a-e.pdf | 2026-12-12 | ca189ad937a424f9e328d689e3e7e28107e3f9a2ffc3d3dc35e4b288dfc8aae1 |
| `forms/flr-23-sep23-en.pdf` | Family Law Rules Form 23, Summons to Witness (Sept. 1, 2023; effective Jan. 15, 2024) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/23/flr-23-sep23-en.pdf | 2026-12-12 | 84857a2a41654fd92a4028cfa7c4746119e9010ecdc216d233ba3087eb81181f |
| `forms/form-23c-en-dec20.pdf` | Family Law Rules Form 23C, Affidavit for Uncontested Trial (Dec. 1, 2020; effective March 1, 2021) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/23c/form-23c-en-dec20.pdf | 2026-12-12 | 3f5f0110943f805eddae0f63309b3fefb9f75a1a4ea564be8e65a10ab82a5420 |
| `forms/flr-29e-e.pdf` | Family Law Rules Form 29E, Dispute (Payor) (Sept. 1, 2005) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/29e/flr-29e-e.pdf | 2026-12-12 | 209474be4a16ca69c8fb67ab5d5987ab6fea7feefc54660bd838d67d9e8936c9 |
| `forms/flr-30b-e.pdf` | Family Law Rules Form 30B, Default Dispute (Sept. 1, 2005) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/30b/flr-30b-e.pdf | 2026-12-12 | 22fdcd6b5830f1c811d55a20168123879b986a661e2456a20299e193d98472cc |
| `forms/flr-36-apr24-en-fil.pdf` | Family Law Rules Form 36, Affidavit for Divorce (April 1, 2024) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/36/flr-36-apr24-en-fil.pdf | 2026-12-12 | a40457825e997e3ac9c552dc7be1b1d4456751281acc0d6eeea7c8af1434ab80 |

**Form 14's own page is not at its address; the Family forms list gives its version (2026-12-11).**
https://ontariocourtforms.on.ca/en/family-law-rules-forms/14/ serves Form 1.4's page, not Form 14's. The Family forms
list, https://ontariocourtforms.on.ca/en/family-law-rules-forms/, gives each form's version date, effective date and file
links in one table (Form 14: March 1, 2018; July 1, 2018; `form_14_2018.pdf`, sha256
d325b0751b026a55668daa8b25872ddc3139cce5df98c62106a5278b2f738634 on 2026-12-11), so read versions there rather than from a
typed form address. Form 14 was held back until French drew in all its boxes; after the filler fix (#755) it is saved
here (row above, 2026-12-12).

**Forms 15B and 15C were mapped and held, then saved here (2026-12-12; rows above).** The Family forms list gives Form 15B, Response to
Motion to Change: Dec. 1, 2020; March 1, 2021; `form-15b-en-dec20.pdf` (footer "FLR 15B December 1, 2020)", sha256
5f2c5d5b58bfcb1a7feb122bdbd214b61643b8ab311a85645049a9a80f87f784 on 2026-12-12), and Form 15C, Consent Motion to Change:
Dec. 1, 2020; March 1, 2021; `form-15c-en-dec20.pdf` (footer "FLR 15C (December 1, 2020)", sha256
c41e02463eb1ed26badce383871f9262e398750f380405b545502b7ce3d36326 on 2026-12-12). Both were held with Form 14, because
French drew blank in their boxes until the filler applied the font map on them; #755 (12 Dec 2026) makes the filler
apply it whenever a value holds a character outside printable ASCII.

## Sources for the forms' wording list (2026-11-15)

Saved by `scripts/sources/fetchFormSources.ts`. It fetches a fixed list of URLs and only from a declared list of
official hosts (www.ontario.ca, laws-lois.justice.gc.ca, ontariocourtforms.on.ca); it refuses CanLII
(`refuseCanliiContent`) and any other host. Each HTML page is saved as served (the sha256 below is of that file),
with a plain-text copy beside it (`.txt`) for reading. Where in each the answers are: `docs/forms/wording-needed.md`.
No wording has been written from them.

| File | What it is | URL | Downloaded | sha256 |
|---|---|---|---|---|
| `interest-rates/ontario-prejudgment-postjudgment-interest-rates.html` | Ministry of the Attorney General, "Prejudgment and postjudgment interest rates" (the rates the Courts of Justice Act requires to be published). The page reads "Updated: September 02, 2026" | https://www.ontario.ca/page/prejudgment-and-postjudgment-interest-rates | 2026-11-15 | 17e34e69a2f930befe50d08d96e3b6604c7db6b82e3a64209f26a22dff34d685 |
| `federal/interest-act-I-15.html` | Interest Act, R.S.C., 1985, c. I-15, full text from Justice Laws. "Act current to 2026-10-19 and last amended on 2008-06-18". Holds s. 4 in force AND, under "AMENDMENTS NOT IN FORCE", two replacement texts of s. 4 that are not law: see the trap in docs/SOURCING_NOTES.md | https://laws-lois.justice.gc.ca/eng/acts/I-15/FullText.html | 2026-11-15 | 53122748b1f2e29bdf9f89c5655b2853cf8ac4dbe82d2d71fc859c5bc99b05dd |
| `forms-reference/scr-4a-jan21-en-fil.pdf` | Small Claims Court Form 4A, Consent to Act as Litigation Guardian (Jan. 1, 2021). Kept apart from `forms/`: the site does not fill it (every PDF in `forms/` must have a map) | https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/04a/scr-4a-jan21-en-fil.pdf | 2026-11-15 | 80401edfc4677fa3275ee758cb8f985d91023a5f00d60f8bfefbc097e2f48577 |
| `court-locations/ontario-ca-court-locations.html` | Ministry of the Attorney General, "Ontario court locations, service hours and contacts": the A to Z index of every courthouse address in Ontario (144 courthouse pages linked). The index does not say which court sits at an address. (Corrected 15 Nov 2026: the courthouse pages, saved below, list the types of court at each address but almost never say whether the Ontario Court of Justice or the Superior Court of Justice runs them.) | https://www.ontario.ca/locations/courts/ | 2026-11-15 | 79be3cf81e4623ce0996bee82e784010dc02cf20216ac60dadd3b7ede0b43db1 |

### The Ministry's courthouse pages (2026-11-15)

All 144 courthouse pages the directory index links to, saved by `scripts/sources/fetchCourthousePages.ts` (site owner,
15 Nov 2026): one request at a time with a 3-second pause, only from www.ontario.ca, CanLII refused
(`refuseCanliiContent`), the list of pages read from the saved index, and a page kept only if it is titled
"… | Courts | ontario.ca" (not the site's bot check). Each is saved as served, with a `.txt` copy (`pageText.ts`);
`manifest.json` holds the same URL, date, size and sha256. Read into
`src/lib/content-library/courts/ministryCourthouses.json` by `scripts/sources/buildMinistryCourthouses.ts`: each
courthouse's name, address and types of court, each with its `.txt` line. No wording has been written from them.

**What they do not say:** which court runs a service. A page lists "Family", "Small claims", "Civil" and so on, but
only 3 of the 144 mention the Ontario Court of Justice (10 Armoury Street, Toronto, in its own name; Red Lake and Sioux
Lookout, giving the Dryden courthouse's mailing address), and none mentions the Superior Court of Justice.

<!-- ministry-courthouse-pages:start -->
| File | Courthouse (the page's own name) | URL | Downloaded | sha256 |
|---|---|---|---|---|
| `court-locations/ontario-ca/3000-alexandria-110-main-st-north-po-box-699.html` | Alexandria Courthouse | https://www.ontario.ca/locations/courts/3000-alexandria-110-main-st-north-po-box-699/ | 2026-11-15 | ff9e3fe552d10082d4b5aa15f22608bf548687ccdbddeb870050c4f175fd9051 |
| `court-locations/ontario-ca/5000-armstrong-ardc-building-111-queen-st-po-box-2000.html` | Armstrong Courthouse | https://www.ontario.ca/locations/courts/5000-armstrong-ardc-building-111-queen-st-po-box-2000/ | 2026-11-15 | cbb3ceb09a70008a78423924f5ca71f8bf1bfeccb25a59837e280cdf6888ab0d |
| `court-locations/ontario-ca/5001-atikokan-108-124-mark-street.html` | Atikokan Courthouse | https://www.ontario.ca/locations/courts/5001-atikokan-108-124-mark-street/ | 2026-11-15 | 7481fc4b85fb2f7c65fc5806e1cceb224b391fa69ca99326eed7fc8cb290ddb6 |
| `court-locations/ontario-ca/4000-attawapiskat-reg-louttit-sportsplex.html` | Attawapiskat Courthouse | https://www.ontario.ca/locations/courts/4000-attawapiskat-reg-louttit-sportsplex/ | 2026-11-15 | edd65a1e960ff7821dab896d7385fd26e685819643e5fc8a7d8d074e315c9f2e |
| `court-locations/ontario-ca/3002-bancroft-5-fairway-blvd.html` | Bancroft Courthouse | https://www.ontario.ca/locations/courts/3002-bancroft-5-fairway-blvd/ | 2026-11-15 | 73e6dae51de48ac226db5cf023e59d4d5b8ea54b44061971cfa32c97b3fa431a |
| `court-locations/ontario-ca/1000-barrie-75-mulcaster-street.html` | Barrie Courthouse | https://www.ontario.ca/locations/courts/1000-barrie-75-mulcaster-street/ | 2026-11-15 | edcd2e1c984aa6648e7e49e3cc242906af47810edc8c40aba95ba98f882f14c4 |
| `court-locations/ontario-ca/5002-bearskin-lake-community-centre-general-delivery.html` | Bearskin Lake Courthouse | https://www.ontario.ca/locations/courts/5002-bearskin-lake-community-centre-general-delivery/ | 2026-11-15 | ea80ff4beeb7674fc78bf4db032631c4a4bd8b98e98a7d5af41d2d506c1a9489 |
| `court-locations/ontario-ca/3003-belleville-15-bridge-street-west.html` | Belleville Courthouse | https://www.ontario.ca/locations/courts/3003-belleville-15-bridge-street-west/ | 2026-11-15 | f2c73ce25da2cfe7e54ae14db2e62d4166ef34c8b6709c620ff2661aa7ccb94c |
| `court-locations/ontario-ca/5003-big-trout-lake-community-hall.html` | Big Trout Lake Courthouse | https://www.ontario.ca/locations/courts/5003-big-trout-lake-community-hall/ | 2026-11-15 | 5d7189143101e4ce48e6870a7e44a22c12db3df291707b0e79c739740de043fb |
| `court-locations/ontario-ca/1002-bracebridge-3a-dominion-st.html` | Bracebridge (Muskoka District) Courthouse | https://www.ontario.ca/locations/courts/1002-bracebridge-3a-dominion-st/ | 2026-11-15 | 8040480508ded5f89e9bf033eb37173b51c7bb1821284806834459e45d664ed1 |
| `court-locations/ontario-ca/1003-bradford-57-holland-st-e.html` | Bradford (West Gwillimbury) Courthouse | https://www.ontario.ca/locations/courts/1003-bradford-57-holland-st-e/ | 2026-11-15 | 665acd2814392bf3f8b670583840e3094a5808dd599143d193393ebb26beb6c9 |
| `court-locations/ontario-ca/2000-brampton-7755-hurontario-street.html` | Brampton (A. Grenville and William Davis) Courthouse | https://www.ontario.ca/locations/courts/2000-brampton-7755-hurontario-street/ | 2026-11-15 | a1d8177e8db3a74c180eceb32628bc93f317b8e7011e9e5e50b0a0cfb895bfc9 |
| `court-locations/ontario-ca/2001-brampton-7765-hurontario-street.html` | Brampton (A. Grenville and William Davis) Courthouse | https://www.ontario.ca/locations/courts/2001-brampton-7765-hurontario-street/ | 2026-11-15 | ec7da8971051c7d0fe6b8171a22e01ed840a7bd84fc96221b983fab08d3cb8ec |
| `court-locations/ontario-ca/2002-brantford-70-wellington-st.html` | Brantford Courthouse | https://www.ontario.ca/locations/courts/2002-brantford-70-wellington-st/ | 2026-11-15 | 194521bd6be1c15c4fbfe5ffb608f7090a86442bb28fe9a1f4b22e8c9f83b933 |
| `court-locations/ontario-ca/2003-brantford-44-queen-st.html` | Brantford Courthouse | https://www.ontario.ca/locations/courts/2003-brantford-44-queen-st/ | 2026-11-15 | dfa9bb4601ed035adcf328fd727d3c795912333dd2410594d5ccb8d4cdcce669 |
| `court-locations/ontario-ca/3006-brockville-41-court-house-square.html` | Brockville Courthouse | https://www.ontario.ca/locations/courts/3006-brockville-41-court-house-square/ | 2026-11-15 | 005a21efc940174949a2e441413ed2a221805ddd34a0a00fd6ec3f6a778225b5 |
| `court-locations/ontario-ca/2004-burlington-2021-plains-rd-e.html` | Burlington Courthouse | https://www.ontario.ca/locations/courts/2004-burlington-2021-plains-rd-e/ | 2026-11-15 | 312ece5c7f4730883bf8c8f751f22c4a6f35e2628df81e014011f23e076a7be4 |
| `court-locations/ontario-ca/5004-cat-lake-school-gym.html` | Cat Lake Courthouse | https://www.ontario.ca/locations/courts/5004-cat-lake-school-gym/ | 2026-11-15 | 3988d662d54aabe1b48de1d8db53ac31955ed0983a79cbd1bc0ec9ad83cd24af |
| `court-locations/ontario-ca/2005-cayuga-55-munsee-st-n.html` | Cayuga Courthouse | https://www.ontario.ca/locations/courts/2005-cayuga-55-munsee-st-n/ | 2026-11-15 | 2a5e499df291ec4ed363ce3dc8a515cc8fa894d2510189862c9cd9b55e6d41db |
| `court-locations/ontario-ca/4003-chapleau-civic-centre-20-pine-st-w.html` | Chapleau Courthouse | https://www.ontario.ca/locations/courts/4003-chapleau-civic-centre-20-pine-st-w/ | 2026-11-15 | 10e7fd3e689cd1b90763f8e5032d6d22470a1af0df8792c53e1727534346cfa9 |
| `court-locations/ontario-ca/7001-chatham-425-grand-ave-w-entire-bldg.html` | Chatham Courthouse | https://www.ontario.ca/locations/courts/7001-chatham-425-grand-ave-w-entire-bldg/ | 2026-11-15 | 1bbe437a375f3aa33d593c51fa53b8dcedbaf03d490171239e467576bfd34f76 |
| `court-locations/ontario-ca/1007-cobourg-860-william-st.html` | Cobourg (Northumberland County) Courthouse | https://www.ontario.ca/locations/courts/1007-cobourg-860-william-st/ | 2026-11-15 | 7efd633965b042ff7ca1d720a5849b7ea55abf8fd78475a8e01386e2b2e306e0 |
| `court-locations/ontario-ca/4004-cochrane-149-fourth-ave.html` | Cochrane Courthouse | https://www.ontario.ca/locations/courts/4004-cochrane-149-fourth-ave/ | 2026-11-15 | a2e3d763c33aa3d37d3e29f0f7adcf9b2d939944afc7af276f5a4f7f9f33467a |
| `court-locations/ontario-ca/1008-collingwood-49-huron-st.html` | Collingwood Courthouse | https://www.ontario.ca/locations/courts/1008-collingwood-49-huron-st/ | 2026-11-15 | da55dba44f8fe10d7e31253fa8246e73e51a8b1c6c07d9c784d723a7636a0fe8 |
| `court-locations/ontario-ca/3007-cornwall-29-second-st-w.html` | Cornwall Courthouse | https://www.ontario.ca/locations/courts/3007-cornwall-29-second-st-w/ | 2026-11-15 | 6f99f5d73db3fa0afba32635daac2c8c336b09bad49c1a75bc588a1db3fda338 |
| `court-locations/ontario-ca/5005-deer-lake-david-meekis-memorial-school.html` | Deer Lake Courthouse | https://www.ontario.ca/locations/courts/5005-deer-lake-david-meekis-memorial-school/ | 2026-11-15 | 2f53827bc267452f3a2ccb7ea3f5ac4fb5c9ac5f6999fe61ff19d49087a25661 |
| `court-locations/ontario-ca/5006-dryden-479-government-st-box-1.html` | Dryden Courthouse | https://www.ontario.ca/locations/courts/5006-dryden-479-government-st-box-1/ | 2026-11-15 | 8540f6100cdcb87d8c33cf93f41442521fedf41c9f3c8df5ac8c302c4ebf563d |
| `court-locations/ontario-ca/4005-elliot-lake-200-ontario-ave.html` | Elliot Lake Courthouse | https://www.ontario.ca/locations/courts/4005-elliot-lake-200-ontario-ave/ | 2026-11-15 | 90ad164704130553dd62af32fc86bbbccb846c04c79db811a6736efcda3dd6f8 |
| `court-locations/ontario-ca/4006-espanola-100-tudhope-st-2nd-fl-suite-3.html` | Espanola Courthouse | https://www.ontario.ca/locations/courts/4006-espanola-100-tudhope-st-2nd-fl-suite-3/ | 2026-11-15 | e4d754af0443e6140344512758c1be28aa3e57bfcaa03a94142bfec6fd4e6953 |
| `court-locations/ontario-ca/4007-fort-albany-mundo-peetabeck-academy.html` | Fort Albany Courthouse | https://www.ontario.ca/locations/courts/4007-fort-albany-mundo-peetabeck-academy/ | 2026-11-15 | 3a475aab2e282abe3319ef0578106a27068c4dae08017550125268f60b44863b |
| `court-locations/ontario-ca/2006-fort-erie-200-jarvis-st.html` | Fort Erie Courthouse | https://www.ontario.ca/locations/courts/2006-fort-erie-200-jarvis-st/ | 2026-11-15 | 96a29680c8d903d4bc5699e83c539ca415c06fcb48a6cb64c7c36d319a36e128 |
| `court-locations/ontario-ca/5007-fort-frances-333-church-st.html` | Fort Frances Courthouse | https://www.ontario.ca/locations/courts/5007-fort-frances-333-church-st/ | 2026-11-15 | 71b4245b2b76ba1b393c87403ba98dabee456c56d292e384044353358801093c |
| `court-locations/ontario-ca/5008-fort-hope-co-op-building.html` | Fort Hope Courthouse | https://www.ontario.ca/locations/courts/5008-fort-hope-co-op-building/ | 2026-11-15 | 3f4950621b88058cf8b2b127a7ebe5c92cf9a45c627e84be82c09cd4a901b694 |
| `court-locations/ontario-ca/5009-fort-severn-wasaho-1st-nation-school.html` | Fort Severn Courthouse | https://www.ontario.ca/locations/courts/5009-fort-severn-wasaho-1st-nation-school/ | 2026-11-15 | c88e1f9b7ba5be4511678ca5dd116a9aad62d5355de7daa2248509bb4fb368b2 |
| `court-locations/ontario-ca/5011-geraldton-1800-main-st.html` | Geraldton Courthouse | https://www.ontario.ca/locations/courts/5011-geraldton-1800-main-st/ | 2026-11-15 | 1bd1e35cae7cc53542f1ef75f1c2b5c6699b1820289c88efd479edacae7cd9a3 |
| `court-locations/ontario-ca/7004-goderich-1-courthouse-sq.html` | Goderich Courthouse | https://www.ontario.ca/locations/courts/7004-goderich-1-courthouse-sq/ | 2026-11-15 | 742b1ff912f40518100df150f6cb7a7c6541aae0fcb8be7ce5e571acadbcd0ba |
| `court-locations/ontario-ca/4008-gogama-community-centre-hwy-661.html` | Gogama Courthouse | https://www.ontario.ca/locations/courts/4008-gogama-community-centre-hwy-661/ | 2026-11-15 | b13fc6972805258a5a4cf6cf1935a12e2e7f894042c058455649c1fc72e4c077 |
| `court-locations/ontario-ca/4009-gore-bay-27-phipps-street.html` | Gore Bay Courthouse | https://www.ontario.ca/locations/courts/4009-gore-bay-27-phipps-street/ | 2026-11-15 | ac483464ff91b7d81d68c9321ccc308d68f5473358e0a3d1ee29dfeae3e4070d |
| `court-locations/ontario-ca/7005-guelph-74-woolwich-st.html` | Guelph Courthouse | https://www.ontario.ca/locations/courts/7005-guelph-74-woolwich-st/ | 2026-11-15 | 48ac2c11ff508b7087293e6bab5afafda266f1fcf02b0a04c097230f6fd091c1 |
| `court-locations/ontario-ca/7006-guelph-36-wyndham-street-south.html` | Guelph Courthouse | https://www.ontario.ca/locations/courts/7006-guelph-36-wyndham-street-south/ | 2026-11-15 | 32b4a1c0a84f03e41634590ddd332eeb4055363a570969dcdb68a48d7234800f |
| `court-locations/ontario-ca/4010-haileybury-393-main-st-box-609.html` | Haileybury Courthouse | https://www.ontario.ca/locations/courts/4010-haileybury-393-main-st-box-609/ | 2026-11-15 | 770963cbff4bc58fdac6b4903e5cc35b9362f5d1055a4de32c627977fc1740f7 |
| `court-locations/ontario-ca/2007-hamilton-55-main-st-w.html` | Hamilton Courthouse | https://www.ontario.ca/locations/courts/2007-hamilton-55-main-st-w/ | 2026-11-15 | 05a440810921184f598831b3235fd895cc3ea2848b01ecd1a3c7d4e6aa2089a1 |
| `court-locations/ontario-ca/2008-hamilton-45-main-st-e.html` | Hamilton (John Sopinka) Courthouse | https://www.ontario.ca/locations/courts/2008-hamilton-45-main-st-e/ | 2026-11-15 | 72d69eb9d4c619c59147bf362a433b0dd76fde3fff9ade142c4c03d9d42b3ab8 |
| `court-locations/ontario-ca/4011-hearst-141-gasp-sie-road.html` | Hearst Courthouse | https://www.ontario.ca/locations/courts/4011-hearst-141-gasp-sie-road/ | 2026-11-15 | a0ad775f76b638357f8d26218e1fc74b4a7db849746fe837ae6d8e3ccb10df68 |
| `court-locations/ontario-ca/4013-hornepayne-48-6th-ave.html` | Hornepayne Courthouse | https://www.ontario.ca/locations/courts/4013-hornepayne-48-6th-ave/ | 2026-11-15 | bbc1ac78ce06daece7cfeec873d0c09bb86ede9f99b03a7d002a7cb10aa88f7d |
| `court-locations/ontario-ca/1009-huntsville-36-chaffey-st.html` | Huntsville Courthouse | https://www.ontario.ca/locations/courts/1009-huntsville-36-chaffey-st/ | 2026-11-15 | aa1d08c1b819a4c983b9f3b398fc53bec05dbfb71914d4cd0863917ba8be1c23 |
| `court-locations/ontario-ca/5012-ignace-ignace-recreation-complex-200-beaver-street.html` | Ignace Courthouse | https://www.ontario.ca/locations/courts/5012-ignace-ignace-recreation-complex-200-beaver-street/ | 2026-11-15 | 50f09251f5777455fceed03b4749d13aab873c464a8b3cf9eb274da9b33fcb37 |
| `court-locations/ontario-ca/4014-iroquois-falls-253-main-st.html` | Iroquois Falls Courthouse | https://www.ontario.ca/locations/courts/4014-iroquois-falls-253-main-st/ | 2026-11-15 | 816c6f4c19ea2fc14db3bd89fe58b8a8347f1065304ec85e4e5c5880f7a4a308 |
| `court-locations/ontario-ca/4015-kapuskasing-civic-centre-88-riverside-dr.html` | Kapuskasing Courthouse | https://www.ontario.ca/locations/courts/4015-kapuskasing-civic-centre-88-riverside-dr/ | 2026-11-15 | fcc412ef6f8b8d93a2d4506334d5a78e0bc49d0c7ed7bcc1026b24c9fb2b84b8 |
| `court-locations/ontario-ca/5013-kasabonika-community-school.html` | Kasabonika Courthouse | https://www.ontario.ca/locations/courts/5013-kasabonika-community-school/ | 2026-11-15 | 0acd4b28a0e5c70b6c611c92318b9b272629ab1ae18680b789fdcc7292de3c99 |
| `court-locations/ontario-ca/4017-kashechewan-kaschechewan-school-auditorium.html` | Kashechewan Courthouse | https://www.ontario.ca/locations/courts/4017-kashechewan-kaschechewan-school-auditorium/ | 2026-11-15 | 85d1db3979ef9a1104547b19958388ef4a45966bafccffcc91ad7fa46afd796f |
| `court-locations/ontario-ca/5042-keewaywin-community-centre.html` | Keewaywin Courthouse | https://www.ontario.ca/locations/courts/5042-keewaywin-community-centre/ | 2026-11-15 | 97ac64c4977ca2f3a8ddaa2350c319103e32f354a35c406aafc8a4eea836df6f |
| `court-locations/ontario-ca/5014-kenora-216-water-street.html` | Kenora Courthouse | https://www.ontario.ca/locations/courts/5014-kenora-216-water-street/ | 2026-11-15 | 8e82ba1452195c48af4d67571d44dc7b195b46604b97565328cbe15f09a15704 |
| `court-locations/ontario-ca/3010-killaloe-47-mill-st.html` | Killaloe Courthouse | https://www.ontario.ca/locations/courts/3010-killaloe-47-mill-st/ | 2026-11-15 | eea86cd5da67c92d977f9bb2b7f59b8ce5af399cc1481480f3355d6db0144bf1 |
| `court-locations/ontario-ca/5015-kingfisher-mission-building.html` | Kingfisher Courthouse | https://www.ontario.ca/locations/courts/5015-kingfisher-mission-building/ | 2026-11-15 | 5d2ec266964a5424024437b97d828c80786b320cd741d19f20535feafefd5b46 |
| `court-locations/ontario-ca/3013-kingston-469-montreal-st.html` | Kingston Courthouse | https://www.ontario.ca/locations/courts/3013-kingston-469-montreal-st/ | 2026-11-15 | e37790cf122ac77338a6db350258398c367dd4ff8cba645cf8cbe128ef82e594 |
| `court-locations/ontario-ca/3011-kingston-279-wellington-st.html` | Kingston Courthouse | https://www.ontario.ca/locations/courts/3011-kingston-279-wellington-st/ | 2026-11-15 | 62877d42414eed22dadda5715f6a30ea740739f45fcaa26b2ed7d3129e95e990 |
| `court-locations/ontario-ca/3012-kingston-5-court-street.html` | Kingston (Frontenac County) Courthouse | https://www.ontario.ca/locations/courts/3012-kingston-5-court-street/ | 2026-11-15 | 6ade72c8f07d17793b923ab6d8c8aeec269b40d614a4f3db5abfb6d7744c6b5f |
| `court-locations/ontario-ca/4018-kirkland-lake-140-government-rd-e-po-box-730.html` | Kirkland Lake Courthouse | https://www.ontario.ca/locations/courts/4018-kirkland-lake-140-government-rd-e-po-box-730/ | 2026-11-15 | 0eadd749170a0b864f48d481d073e7ff0a94494e6d3059dd68136913ae9b9976 |
| `court-locations/ontario-ca/7024-kitchener-85-frederick-street.html` | Waterloo Region Courthouse | https://www.ontario.ca/locations/courts/7024-kitchener-85-frederick-street/ | 2026-11-15 | 50bd859fb567ad70642b74cc3baa5ce6923c0c43aa8c04e268abe03c10f11ed5 |
| `court-locations/ontario-ca/3014-l-orignal-1023-king-st.html` | L'Orignal Courthouse | https://www.ontario.ca/locations/courts/3014-l-orignal-1023-king-st/ | 2026-11-15 | bb65aebbbfb9b67c2e86b3338cdc35e977a7f776783fa9efc0e038ad1a43c58b |
| `court-locations/ontario-ca/3015-l-orignal-59-court-st-2nd-fl.html` | L'Orignal Courthouse | https://www.ontario.ca/locations/courts/3015-l-orignal-59-court-st-2nd-fl/ | 2026-11-15 | a717c86af2f7a57f09826428922f5de8e6f8c0713572105d6d6a22c9c15617a9 |
| `court-locations/ontario-ca/5016-lac-seul-education-building.html` | Lac Seul Courthouse | https://www.ontario.ca/locations/courts/5016-lac-seul-education-building/ | 2026-11-15 | d31e6d72993b31261ac8c5e004378b18e1bbfcaeb51599c9b2da3d4177dd3ee4 |
| `court-locations/ontario-ca/5017-landsdowne-house-neskantage-community-centre.html` | Lansdowne House Courthouse | https://www.ontario.ca/locations/courts/5017-landsdowne-house-neskantage-community-centre/ | 2026-11-15 | 12f615350e67d35440ce0dffe101553b62160b7a43f662f7203b1974aecbf933 |
| `court-locations/ontario-ca/7009-leamington-7-clark-st-west.html` | Leamington Courthouse | https://www.ontario.ca/locations/courts/7009-leamington-7-clark-st-west/ | 2026-11-15 | cf6c32260455d6dd4a43e15445ce536c9e7fe741a24f5297849b282b54060817 |
| `court-locations/ontario-ca/1010-lindsay-440-kent-st-w.html` | Lindsay Courthouse | https://www.ontario.ca/locations/courts/1010-lindsay-440-kent-st-w/ | 2026-11-15 | 91f76fb5e2a7864b3339121eb385ccc284736a1aa734708f046355f107a4695e |
| `court-locations/ontario-ca/7011-london-80-dundas-st.html` | London Courthouse | https://www.ontario.ca/locations/courts/7011-london-80-dundas-st/ | 2026-11-15 | f0562b38ed376c75bbcd452d2dea7d91c763ca51deb245b3e05e31c954568dfc |
| `court-locations/ontario-ca/5018-longlac-117-dieppe-rd-royal-canadian-legion.html` | Longlac Courthouse | https://www.ontario.ca/locations/courts/5018-longlac-117-dieppe-rd-royal-canadian-legion/ | 2026-11-15 | b83a84704201e3849ecd857b63e664f9e945894207e836081e89ff753b9c5329 |
| `court-locations/ontario-ca/5019-manitouwadge-1-mississauga-dr.html` | Manitouwadge Courthouse | https://www.ontario.ca/locations/courts/5019-manitouwadge-1-mississauga-dr/ | 2026-11-15 | 1839bbac9b845f23a2d24cb19c9121ff9b2ced0696be5be452f712bd9bab04ef |
| `court-locations/ontario-ca/5020-marathon-37-peninsula-rd.html` | Marathon Courthouse | https://www.ontario.ca/locations/courts/5020-marathon-37-peninsula-rd/ | 2026-11-15 | 130f2f1338cd56a477f69c60fdd5b91a329ddbaaef87b7f9521b3140132208e8 |
| `court-locations/ontario-ca/5021-markham-8500-leslie-st-suite-395.html` | Small Claims Court Administration Office - Le Parc Office Tower | https://www.ontario.ca/locations/courts/5021-markham-8500-leslie-st-suite-395/ | 2026-11-15 | 7fca9226bfa65f5ef1f00b5a93e487c9ad28b41ce9a57e309e390e5b40a4951c |
| `court-locations/ontario-ca/1011-midland-605-yonge-st.html` | Midland Courthouse | https://www.ontario.ca/locations/courts/1011-midland-605-yonge-st/ | 2026-11-15 | 9222852ae41d137a1b6210826221c11ad90e7e05e86160c8ee3d94e801452586 |
| `court-locations/ontario-ca/2009-milton-491-steeles-ave-e.html` | Milton Courthouse | https://www.ontario.ca/locations/courts/2009-milton-491-steeles-ave-e/ | 2026-11-15 | e9c14e4ccf05a269421b23a33f148d3b460d30cbb147ba682a8bb93960680185 |
| `court-locations/ontario-ca/1012-minden-7-milne-st.html` | Minden Courthouse | https://www.ontario.ca/locations/courts/1012-minden-7-milne-st/ | 2026-11-15 | c09d47f340894e368c6edb4638d62abbc39f65a7b132b2a44e3a1d7a4acddcb5 |
| `court-locations/ontario-ca/5026-mishkeegogamang-community-centre-mishkeegogamang-first-nation.html` | Mishkeegogamang Courthouse | https://www.ontario.ca/locations/courts/5026-mishkeegogamang-community-centre-mishkeegogamang-first-nation/ | 2026-11-15 | 05be29fcff105137a40acbfb9681061c71fd2edf61245a8b17bb47488f1450cb |
| `court-locations/ontario-ca/4020-moosonee-38-revillion-rd-north.html` | Moosonee Courthouse | https://www.ontario.ca/locations/courts/4020-moosonee-38-revillion-rd-north/ | 2026-11-15 | 61bf222e55724b88e23661d6aaa72b0976b3bfe2386ec2af3c53c83e3e0be1ea |
| `court-locations/ontario-ca/3016-morrisburg-6-5th-street-w-box-858.html` | Morrisburg Courthouse | https://www.ontario.ca/locations/courts/3016-morrisburg-6-5th-street-w-box-858/ | 2026-11-15 | 8c553f35eb10dbc63156d1d7944093ce6c1dca3a167e8ad395a342c84a6e22fd |
| `court-locations/ontario-ca/5022-muskrat-dam-muskrat-dam-school-gym.html` | Muskrat Dam Courthouse | https://www.ontario.ca/locations/courts/5022-muskrat-dam-muskrat-dam-school-gym/ | 2026-11-15 | 92b38da9eebae9037e180fbf50aa975b0bc8d44b1df896ae1d71d3ba7945ee4c |
| `court-locations/ontario-ca/3018-napanee-41-dundas-st-w.html` | Napanee Courthouse | https://www.ontario.ca/locations/courts/3018-napanee-41-dundas-st-w/ | 2026-11-15 | 8be641b64aaf3d71cd19345c6463e2bc0b499d331f729748e2314544e8e06b8a |
| `court-locations/ontario-ca/3017-napanee-97-thomas-st-e.html` | Napanee Courthouse | https://www.ontario.ca/locations/courts/3017-napanee-97-thomas-st-e/ | 2026-11-15 | 9d452cb019569092d58b8b864c8693e49d27c7224f8ba51fed8bd9fa5779988c |
| `court-locations/ontario-ca/1013-newmarket-50-eagle-st-w.html` | Newmarket Courthouse | https://www.ontario.ca/locations/courts/1013-newmarket-50-eagle-st-w/ | 2026-11-15 | af8a9659143fba08525b5e448b99998370234188fb7e317e4eb5ba64b1a0add5 |
| `court-locations/ontario-ca/5023-nipigon-138-wadsworth-st-recreation-centre.html` | Nipigon Courthouse | https://www.ontario.ca/locations/courts/5023-nipigon-138-wadsworth-st-recreation-centre/ | 2026-11-15 | a70674701c6d2ce2c74ce16e95c6bf6010c8a0807c9f81982232784ed835213a |
| `court-locations/ontario-ca/4021-north-bay-360-plouffe-street.html` | North Bay Courthouse | https://www.ontario.ca/locations/courts/4021-north-bay-360-plouffe-street/ | 2026-11-15 | aa0ddffbc4bf9651535ac3c9c0203f1ee145f20dc974feb9db519a4c53da76d0 |
| `court-locations/ontario-ca/5024-north-spirit-lake-nursing-station.html` | North Spirit Lake Courthouse | https://www.ontario.ca/locations/courts/5024-north-spirit-lake-nursing-station/ | 2026-11-15 | 6cf15e8af9422f4bb2b32ae23b51cdd5e47e2c19e157af0ba0b2b5f955fc61e9 |
| `court-locations/ontario-ca/5025-ogoki-post-community-centre.html` | Ogoki Post Courthouse | https://www.ontario.ca/locations/courts/5025-ogoki-post-community-centre/ | 2026-11-15 | b236575fd6a1e1cac712022bc4213b102dcd129bb46cdbb3c31e795059e8cc99 |
| `court-locations/ontario-ca/2011-orangeville-10-louisa-st.html` | Orangeville (County of Dufferin) Courthouse | https://www.ontario.ca/locations/courts/2011-orangeville-10-louisa-st/ | 2026-11-15 | 53874d618e1ff86566f1b3b542e10aa3b51f3923a7a9282028d1d9314473c8ad |
| `court-locations/ontario-ca/1014-orillia-700-memorial-ave-cottage-c.html` | Orillia Courthouse | https://www.ontario.ca/locations/courts/1014-orillia-700-memorial-ave-cottage-c/ | 2026-11-15 | 149fcdf6b3599631f01bd57e6ffa27262fb1b9741240beace2dfca9a48099eae |
| `court-locations/ontario-ca/1024-oshawa-150-bond-street-east.html` | Lieutenant-Colonel Samuel S. Sharpe, DSO, MP Courthouse | https://www.ontario.ca/locations/courts/1024-oshawa-150-bond-street-east/ | 2026-11-15 | 7e0204d13a458014251d8ffbf59c2890f238a9495b479bcdd80c0cffa4826a4c |
| `court-locations/ontario-ca/3019-ottawa-161-elgin-st-2nd-fl.html` | Ottawa Courthouse | https://www.ontario.ca/locations/courts/3019-ottawa-161-elgin-st-2nd-fl/ | 2026-11-15 | 5b7409e09dd14aa687e4056b334d71c2b978f190241dca3717907663329ba077 |
| `court-locations/ontario-ca/7013-owen-sound-611-9th-ave-east.html` | Owen Sound Courthouse | https://www.ontario.ca/locations/courts/7013-owen-sound-611-9th-ave-east/ | 2026-11-15 | 39758c17e69cd7e64f76c2cf2b0b37ef85c7c2e351db8a2ce7c855ad27fb813d |
| `court-locations/ontario-ca/4022-parry-sound-89-james-st.html` | Parry Sound Courthouse | https://www.ontario.ca/locations/courts/4022-parry-sound-89-james-st/ | 2026-11-15 | b57cee43e38c7621ff28a6343d202f884284a7cc5fbc6d29c48ea69a3be8aefd |
| `court-locations/ontario-ca/4023-peawanuck-church-basement.html` | Peawanuck Courthouse | https://www.ontario.ca/locations/courts/4023-peawanuck-church-basement/ | 2026-11-15 | a33b3c98d64588f2b491ce72443f99af0b582720b9be91434870520ac435d9fc |
| `court-locations/ontario-ca/3020-pembroke-297-pembroke-st-e.html` | Pembroke (Renfrew County) Courthouse | https://www.ontario.ca/locations/courts/3020-pembroke-297-pembroke-st-e/ | 2026-11-15 | ea2ace568a2a0cc1379dc0e24900195d74f1d4f311ee1144129ef277191bba41 |
| `court-locations/ontario-ca/3021-perth-43-drummond-st-e.html` | Perth Courthouse | https://www.ontario.ca/locations/courts/3021-perth-43-drummond-st-e/ | 2026-11-15 | cd978e7cbe156795b5da744bc7e9409bd80e4aa71ffc1d4f7c2865e7f305ec1f |
| `court-locations/ontario-ca/1019-peterborough-70-simcoe-st.html` | Peterborough Courthouse | https://www.ontario.ca/locations/courts/1019-peterborough-70-simcoe-st/ | 2026-11-15 | 35a4b39148546d1b533dab17fd75c3612462f31fe1424fab63ff675af7d64ea6 |
| `court-locations/ontario-ca/1018-peterborough-470-water-st.html` | Peterborough Courthouse | https://www.ontario.ca/locations/courts/1018-peterborough-470-water-st/ | 2026-11-15 | 03c1c7074dddee081142116686e0d6e1b369f47490f9ee8daf7230c234f874cb |
| `court-locations/ontario-ca/3022-picton-44-union-st.html` | Picton Courthouse | https://www.ontario.ca/locations/courts/3022-picton-44-union-st/ | 2026-11-15 | 257ab8f8d9f6ca3ddb98ae4bd71df74745b0f93faa41c4937ad7273b3590969c |
| `court-locations/ontario-ca/3023-picton-67-king-st.html` | Picton Courthouse | https://www.ontario.ca/locations/courts/3023-picton-67-king-st/ | 2026-11-15 | f43179194ec16ab43748eea81d2c915153b1839d40a547035babe219c7edde6e |
| `court-locations/ontario-ca/5027-pikangikum-hotel.html` | Pikangikum Courthouse | https://www.ontario.ca/locations/courts/5027-pikangikum-hotel/ | 2026-11-15 | 6f26dd26178e3bfc37b873cf9e0f9542e6e75ee3dfb671a061ab504050510351 |
| `court-locations/ontario-ca/5028-poplar-hill-community-centre.html` | Poplar Hill Courthouse | https://www.ontario.ca/locations/courts/5028-poplar-hill-community-centre/ | 2026-11-15 | 54a2f38d38cb3fd1fd9c948a3451a5a213d71ce4e1fd98b13dff4f3a82cec2bd |
| `court-locations/ontario-ca/5029-rainy-river-royal-canadian-legion-130-atwood-ave.html` | Rainy River Courthouse | https://www.ontario.ca/locations/courts/5029-rainy-river-royal-canadian-legion-130-atwood-ave/ | 2026-11-15 | 7b380db464a533919cee259d45d871fc3d4e0d90d9f3e1da2f8f2c70f4cf4997 |
| `court-locations/ontario-ca/5030-red-lake-115-howey-street-box-1070.html` | Red Lake Courthouse | https://www.ontario.ca/locations/courts/5030-red-lake-115-howey-street-box-1070/ | 2026-11-15 | 18fa610e451532081f8e41133cb2fa500dd84d6015753451b3eaa868b1a5f4b4 |
| `court-locations/ontario-ca/1021-richmond-hill-855-major-mackenzie-drive-east.html` | Richmond Hill Courthouse | https://www.ontario.ca/locations/courts/1021-richmond-hill-855-major-mackenzie-drive-east/ | 2026-11-15 | 62f68f18a837316f1351a0c5e1d6e4bd1028a33fd8c0d897a9c5ac0107346b48 |
| `court-locations/ontario-ca/5031-sachigo-lake-resource-centre.html` | Sachigo Lake Courthouse | https://www.ontario.ca/locations/courts/5031-sachigo-lake-resource-centre/ | 2026-11-15 | fd5473b0c73baa258646d49341dbf8d5f849d62a5dc2c202e2558faddac75534 |
| `court-locations/ontario-ca/5032-sandy-lake-school.html` | Sandy Lake Courthouse | https://www.ontario.ca/locations/courts/5032-sandy-lake-school/ | 2026-11-15 | 806bae6ba507aeb9efc6296cff89fc81cb592edcdf32e2ca5067cdb242c395d3 |
| `court-locations/ontario-ca/7014-sarnia-700-n-christina-street.html` | Sarnia Courthouse | https://www.ontario.ca/locations/courts/7014-sarnia-700-n-christina-street/ | 2026-11-15 | b31ac9c98527714ed2593cdf0f2c9b1d79d5679114ef4339ab1fcd7543c1f825 |
| `court-locations/ontario-ca/4024-sault-ste-marie-426-queen-st-e.html` | Sault Ste. Marie Courthouse | https://www.ontario.ca/locations/courts/4024-sault-ste-marie-426-queen-st-e/ | 2026-11-15 | e1c7a695be2227412c13587e3f9819bd912d58191102f71a117f664f02ce834f |
| `court-locations/ontario-ca/5033-schreiber-100-langworthy-street-recreation-centre.html` | Schreiber Courthouse | https://www.ontario.ca/locations/courts/5033-schreiber-100-langworthy-street-recreation-centre/ | 2026-11-15 | 7836d643542a2edd2609dd001e99ac0b84b5db6e6599320161776b60d955ee95 |
| `court-locations/ontario-ca/3025-sharbot-lake-1107-garrett-st-oso-township-hall.html` | Sharbot Lake Courthouse | https://www.ontario.ca/locations/courts/3025-sharbot-lake-1107-garrett-st-oso-township-hall/ | 2026-11-15 | 2c7a3d389eeceb6c22a2dc708bb11ca1a48ee8cc0ef0fcf7a3bacb0f555890ba |
| `court-locations/ontario-ca/2012-simcoe-suite-301-50-frederick-hobson-vc-drive.html` | Simcoe Courthouse | https://www.ontario.ca/locations/courts/2012-simcoe-suite-301-50-frederick-hobson-vc-drive/ | 2026-11-15 | 4642a46255544e320145eb8f4eaa2a46ddbf36cb057682d12537ab21c3709be6 |
| `court-locations/ontario-ca/5034-sioux-lookout-18-4th-avenue-south.html` | Sioux Lookout Courthouse | https://www.ontario.ca/locations/courts/5034-sioux-lookout-18-4th-avenue-south/ | 2026-11-15 | 5cfaa8cb66caa34012168c80a7a0b43202d9f9b3efefaf3b7ae412f1a48f7c85 |
| `court-locations/ontario-ca/4025-smooth-rock-falls-195-5th-st.html` | Smooth Rock Falls Courthouse | https://www.ontario.ca/locations/courts/4025-smooth-rock-falls-195-5th-st/ | 2026-11-15 | 1c4ad3ae6addc100ebd4a408bc43926735ee4a7d7b27838ba6aec445a29f65c9 |
| `court-locations/ontario-ca/2013-st-catharines-59-church-street.html` | St. Catharines Courthouse | https://www.ontario.ca/locations/courts/2013-st-catharines-59-church-street/ | 2026-11-15 | e7ac2f4f95b26374f811d7882009460109154d8927fd84019e5d0bc7ccde523e |
| `court-locations/ontario-ca/7015-st-thomas-4-wellington-street.html` | Elgin County Courthouse | https://www.ontario.ca/locations/courts/7015-st-thomas-4-wellington-street/ | 2026-11-15 | 0ac507dc0d7c6eb1589b7167ecec578a6b5ea7465390afb83ef1938a2acc0232 |
| `court-locations/ontario-ca/7017-stratford-100-st-patrick-st.html` | Stratford Courthouse | https://www.ontario.ca/locations/courts/7017-stratford-100-st-patrick-st/ | 2026-11-15 | 7c40907580af055c88359c7b5e6a81fedb31f5e7a086a96d7d61c33f998ed56f |
| `court-locations/ontario-ca/7018-stratford-1-huron-st.html` | Stratford (Perth County) Courthouse | https://www.ontario.ca/locations/courts/7018-stratford-1-huron-st/ | 2026-11-15 | c1ce8f0aeb278228d56c9ef1fda9009141a9e1e43b8c870afdd8b713391a6b56 |
| `court-locations/ontario-ca/4026-sturgeon-falls-201-river-rd-royal-canadian-legion.html` | Sturgeon Falls Courthouse | https://www.ontario.ca/locations/courts/4026-sturgeon-falls-201-river-rd-royal-canadian-legion/ | 2026-11-15 | 97d1897ff2c32570cc25b2fca97b50e27db36c3a36d66e24dd4db48bb0aaa818 |
| `court-locations/ontario-ca/4028-sudbury-201-159-cedar-street.html` | Sudbury Courthouse | https://www.ontario.ca/locations/courts/4028-sudbury-201-159-cedar-street/ | 2026-11-15 | 7263b257445676656042a19dbefe05a3be729f38e867e30f48a408be149f6b41 |
| `court-locations/ontario-ca/4027-sudbury-155-elm-st.html` | Sudbury Courthouse | https://www.ontario.ca/locations/courts/4027-sudbury-155-elm-st/ | 2026-11-15 | 96bd3b5c165bb68b5191413d8300272c09930a970a95b5dad824f875b8ff4667 |
| `court-locations/ontario-ca/5035-summer-beaver-school.html` | Summer Beaver Courthouse | https://www.ontario.ca/locations/courts/5035-summer-beaver-school/ | 2026-11-15 | d426eefc90085fd348f5a8448775b5be8f11653024c5c1ea619d62202f523f9f |
| `court-locations/ontario-ca/4029-sundridge-sundridge-strong-and-joly-arena-14-albert-st-n.html` | Sundridge Courthouse | https://www.ontario.ca/locations/courts/4029-sundridge-sundridge-strong-and-joly-arena-14-albert-st-n/ | 2026-11-15 | 317b6bf05a34ef0ca188655829c75c21ecf980fe5198ad9bc8b1c372d0e4899b |
| `court-locations/ontario-ca/5037-thunder-bay-125-brodie-street-north.html` | Thunder Bay Courthouse | https://www.ontario.ca/locations/courts/5037-thunder-bay-125-brodie-street-north/ | 2026-11-15 | 71881b619ce8b0a41fac9aa636260477f9e971d316b39e082ce95bce721aae3a |
| `court-locations/ontario-ca/4031-timmins-38-pine-street-n.html` | Timmins Courthouse | https://www.ontario.ca/locations/courts/4031-timmins-38-pine-street-n/ | 2026-11-15 | 09fc6e7127823222a203fbc1aa631e79f1400ceab944c9f1354f25e3138b915c |
| `court-locations/ontario-ca/4032-timmins-48-spruce-st-n.html` | Timmins Courthouse | https://www.ontario.ca/locations/courts/4032-timmins-48-spruce-st-n/ | 2026-11-15 | ee24000331753f1376481f99e80a69e265ee5761464f73dac82723a816a734d1 |
| `court-locations/ontario-ca/6004-toronto-47-sheppard-ave-east.html` | 47 Sheppard - Toronto | https://www.ontario.ca/locations/courts/6004-toronto-47-sheppard-ave-east/ | 2026-11-15 | 70329cd32b5709d848c3bfc50624df2894ff515a1eba9e205f1710ff610ad363 |
| `court-locations/ontario-ca/6007-toronto-2201-finch-ave-west.html` | 2201 Finch - Toronto | https://www.ontario.ca/locations/courts/6007-toronto-2201-finch-ave-west/ | 2026-11-15 | 57b9b638f1dcf126d49f5503118704f1a114188428c2d530c469316a805390d1 |
| `court-locations/ontario-ca/6001-toronto-130-queen-st-west.html` | Osgoode Hall | https://www.ontario.ca/locations/courts/6001-toronto-130-queen-st-west/ | 2026-11-15 | 1e055c589392fa6a4c69b8f19c902100a461932f4ca563e0a063e87ce25f931e |
| `court-locations/ontario-ca/6009-toronto-393-university-ave-6th-fl.html` | 393 University - Toronto | https://www.ontario.ca/locations/courts/6009-toronto-393-university-ave-6th-fl/ | 2026-11-15 | 1305df2f7d36ce218d118ac5f3e4099758312dcc087b6f9ec10e04bef10490ca |
| `court-locations/ontario-ca/6010-toronto-330-university-ave.html` | 330 University - Toronto | https://www.ontario.ca/locations/courts/6010-toronto-330-university-ave/ | 2026-11-15 | 9ee76fb3046f447992dce7b35a8c2ebd4f1041df7016e76a20561ce3e0ebfdb4 |
| `court-locations/ontario-ca/6000-toronto-311-jarvis-st.html` | 311 Jarvis - Toronto | https://www.ontario.ca/locations/courts/6000-toronto-311-jarvis-st/ | 2026-11-15 | b27a353dc245b118ae2408236765659aad79761cdd693e2fc2b81ef42b6e0943 |
| `court-locations/ontario-ca/6002-toronto-361-university-ave.html` | 361 University - Toronto | https://www.ontario.ca/locations/courts/6002-toronto-361-university-ave/ | 2026-11-15 | 8d25329a626bf018ec7849c8a1fe6596d4731b61c3cbc3c6925bff82682443b3 |
| `court-locations/ontario-ca/4810-toronto-10-armoury-street.html` | Ontario Court of Justice – Toronto | https://www.ontario.ca/locations/courts/4810-toronto-10-armoury-street/ | 2026-11-15 | 12793b2a09c74d6713df4aa23d82f8e79357f187db9d9a836fa1aa126f0e009b |
| `court-locations/ontario-ca/7019-walkerton-207-cayley-st-po-box-39.html` | Walkerton (County of Bruce) Courthouse | https://www.ontario.ca/locations/courts/7019-walkerton-207-cayley-st-po-box-39/ | 2026-11-15 | bae985a59e7a0497a46b12b66bea5bbd05bf3fdd094ddb5b7f5dfd66dc3f21ba |
| `court-locations/ontario-ca/1711-walpole-island-governance-building-117-tahgahoning-road.html` | Walpole Island First Nation court | https://www.ontario.ca/locations/courts/1711-walpole-island-governance-building-117-tahgahoning-road/ | 2026-11-15 | 2d470e0a4c5e4e626004eea5db4a294e503c321e05b49a9bf48c09bb6f412261 |
| `court-locations/ontario-ca/5038-wapekeka-school.html` | Wapekeka Courthouse | https://www.ontario.ca/locations/courts/5038-wapekeka-school/ | 2026-11-15 | f349452ccc2d8640cbe6cbe67979ea3da08b5d9c58cb737846fa2ded9098e9b8 |
| `court-locations/ontario-ca/4033-wawa-40-broadway-ave.html` | Wawa Courthouse | https://www.ontario.ca/locations/courts/4033-wawa-40-broadway-ave/ | 2026-11-15 | c9ed39023f3a8d2ae89d8e2358643431184b554e0d247098389654da99478032 |
| `court-locations/ontario-ca/5039-weagamow-lake-recreational-hall.html` | Weagamow Lake Courthouse | https://www.ontario.ca/locations/courts/5039-weagamow-lake-recreational-hall/ | 2026-11-15 | 38e2eaabb9693ee81a5edd93d108bea6466e56b7c829e034622f6a5f91a9d907 |
| `court-locations/ontario-ca/5040-webequie-webequie-band-hall.html` | Webequie Courthouse | https://www.ontario.ca/locations/courts/5040-webequie-webequie-band-hall/ | 2026-11-15 | 05aec8e83404fac479aab1d91dcd96963f41d4ded2b5f7d9d18c16ed25457a44 |
| `court-locations/ontario-ca/2014-welland-102-east-main-street.html` | Welland Courthouse | https://www.ontario.ca/locations/courts/2014-welland-102-east-main-street/ | 2026-11-15 | 4d3170093391b2edd9a54b2b2984486bd6309caa96ffa6bf163e2e41cc57e21f |
| `court-locations/ontario-ca/4034-wikwemikong-2338-wikwemikong-way-wikwemikong-recreation-and-cultural-centre.html` | Wikwemikong Courthouse | https://www.ontario.ca/locations/courts/4034-wikwemikong-2338-wikwemikong-way-wikwemikong-recreation-and-cultural-centre/ | 2026-11-15 | 19cc1be5d2429b863504b2483c7d377fbfe1c16777dc999d08e37957f0b03bc7 |
| `court-locations/ontario-ca/7020-windsor-200-chatham-st-e.html` | Windsor Courthouse | https://www.ontario.ca/locations/courts/7020-windsor-200-chatham-st-e/ | 2026-11-15 | 2ea325f3a92198273f3171704b80f696eb8f88a31bff01edf79e36af6d95e9e7 |
| `court-locations/ontario-ca/7021-windsor-245-windsor-ave.html` | Windsor Courthouse | https://www.ontario.ca/locations/courts/7021-windsor-245-windsor-ave/ | 2026-11-15 | d744bb971095672fe63b67a627b3ee18e668d74423e44e245dc825155d745f0e |
| `court-locations/ontario-ca/7023-woodstock-415-hunter-st.html` | Woodstock (Oxford County) Courthouse | https://www.ontario.ca/locations/courts/7023-woodstock-415-hunter-st/ | 2026-11-15 | ddb7766d7f28f6d731daa9aad4da95b5a471480aafee0fbc6dc2935563471e66 |
| `court-locations/ontario-ca/5041-wunnumin-lake-gym.html` | Wunnumin Lake Courthouse | https://www.ontario.ca/locations/courts/5041-wunnumin-lake-gym/ | 2026-11-15 | 28e3494157c7d1c7eaccff95d41aaad076cdfac607e6c213593f3fe10d06ea32 |
<!-- ministry-courthouse-pages:end -->

## How Small Claims documents are filed (`corpus/`, 2026-12-08)

Vendored by `npm run rules:fetch -- --only scj-filing-for-small-claims,ontario-file-small-claims-online` for the site
owner's item B0-H (8 Dec 2026). Each is the plain text the fetcher extracts from the page as served (`extractText.ts`),
declared in `scripts/rules/practicalSources.ts`; `corpus/manifest.json` holds the same URL, time and sha256. The
sha256 below is of the saved `.txt`.

| File | What it is | URL | Downloaded | sha256 |
|---|---|---|---|---|
| `corpus/scj-filing-for-small-claims.txt` | Superior Court of Justice, "Filing for Small Claims Court" (Filing & Procedures, Filing). Says documents can be filed "in three ways: online, by mail or in person", names two online portals, and lists when the plaintiff's-claim portal "cannot accept your plaintiff's claim". It does not mention Toronto, and it does not link the Consolidated Notice. New source. | https://www.ontariocourts.ca/scj/filing-procedures/filing/filing-for-small-claims/ | 2026-12-08 | ac5b08365691153fcce0d9bb6f478b24962600841e5848f944f1981fce273b72 |
| `corpus/ontario-file-small-claims-online.txt` | Ministry of the Attorney General, "File small claims court documents online". Re-vendored; the page reads "Updated: October 01, 2026". The text is the same as the 2026-09-27 copy except that date and a stray "-->" before "Overview". It still has the Toronto (Ontario Courts Public Portal) and outside-Toronto (Submissions Online) sections, and the notice that the E-Filing Service Portal closed on June 8, 2025. | https://www.ontario.ca/page/file-small-claims-court-documents-online | 2026-12-08 | 1c9a7dc1977b8a0c03e629679f1f5e65f629aad4aea768da33646f8eaaca5ecc |

**Not saved: the "Consolidated Notice to the Profession and Public Regarding the Small Claims Court".** The ontario.ca
page links it at https://www.ontariocourts.ca/scj/notices-and-orders-covid-19/suspension-small-claims-ops/, which
returned **404 ("Page not found")** on 2026-12-08. The court's filing page does not link it, and it is not in the
court's site map. See `docs/SOURCING_NOTES.md`, 2026-12-08.
