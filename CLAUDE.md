# CourtSimplified: standing rules

Every change is built against docs/spec/BUILD-SPEC.md. If a request conflicts with it, stop and ask the owner.

These rules apply to every task and every session. Read order: this file, `docs/PLAN.md`, then `docs/BEFORE_ANY_CHANGE.md`
before touching code. Where the plan or the checklist and this file disagree, this file wins. This file holds standing rules
only: no history, no status. Changes to it go through a PR that edits it.

## 0. How the work is divided

Site owner's direction, 9 Dec 2026.

- The AI does most of the work: it reads and understands the person's whole story, works out what happened, what they
  want, their side, the kind of case and what is missing, and talks with them in plain words. Code never does the AI's
  understanding for it (no keyword lists or narrowing instructions in its place).
- The site is the source of truth and the organizer: the library holds the law (forms, deadlines, fees, courts, rules,
  checked against official sources); the case record holds the person's confirmed facts, the same on every page; the site
  keeps their documents and evidence, counts their deadlines, fills their forms, and keeps them safe.
- Code checks the AI; it does not replace it: every fact points to the story's own words, every statement of law comes
  from the library, the case is never graded, and the person confirms once.

## 1. Secrets: never expose

Never display, echo, print, log or commit a secret: database passwords, API keys (OpenAI, Supabase, Resend, CanLII), service
role keys, access tokens, the site access password. This covers commands, explanations, commit messages, code comments, file
contents and error output.

- When a command needs a secret, read it from `.env.local` or the environment inside the command itself. Never paste a literal
  value into a command line. Never ask the user to paste one.
- If a task cannot be completed without a secret becoming visible, stop and say so. Do not work around it.

## 2. Legal content: never unsourced

Every legal statement that reaches a user cites a specific, real, publicly resolvable source: a statute or regulation section,
a court rule, a court form, a reported decision, or an official government, court or law-society publication, retrieved and
read.

- **Draft from knowledge; publish only what is verified.** Claude's legal knowledge decides what to build, what to look up and
  how a case moves from step to step. It may be written as a draft (`docs/law-map/`) marked unverified. Nothing from a draft
  reaches a user until each statement is matched word for word to the retrieved official text and passes the checks; where
  recall and the source disagree, the source wins. Every batch is also checked by a separate agent that did not write it.
- **Never ship a case, section number, rule or form number from recall.** A recalled one is a lead to retrieve. No invented
  case names, no approximated citations, no paraphrased holdings of a decision that was not read.
- **Acceptable sources:** ontario.ca, ontariocourts.ca, ontariocourtforms.on.ca, CanLII (as a link, never fetched), the Courts
  of Justice Act, the Rules of the Small Claims Court (O. Reg. 258/98), Justice Ontario, Law Society of Ontario public
  materials, and a primary source downloaded by hand and saved under `docs/sources/` with its record in
  `docs/sources/README.md` (what it is, neutral citation, URL, date).
- **Every citation is verified to resolve before it ships. Every card, claim or assertion carries its source and the date it
  was verified.** A citation that cannot be checked does not go in.
- **Before sourcing work, read `docs/SOURCING_NOTES.md`** (techniques that work, dead ends, things confirmed not to exist).
  Add what a session learns there in the same session.
- **Practical guidance is a separate lane** (about the person's own case: what evidence to gather, who to ask). The model may
  write it in its own words behind the `PRACTICAL_GUIDANCE` switch. It never states law: each sentence is screened, and a legal
  statement in it goes through the checked-answer engine or is removed. A fact about a named institution comes from that
  institution's own page, fetched and linked. Design: `docs/PRACTICAL_GUIDANCE_DESIGN.md`.
- **Guide like a lawyer; never judge the case.** The site may apply the law to the person's own facts: say which court,
  process, form, rule and deadline applies; give the next step and what it needs; fill in what they already told us and ask
  only what is missing; help with wording as a draft they edit; say what someone in their position must show and what is not
  yet recorded. It may never say, in any wording, that they have or lack a case, or that it is strong, weak, likely or
  unlikely. "Do I have a case?" gets the standing answer: the site does not judge that; it helps you prepare and move forward.

### CanLII (bound by its Terms of Use; record in `docs/SOURCING_NOTES.md`)

- Never fetch decision text, or any page, from canlii.org or canlii.ca, by any means (scraping, WebFetch, curl, browser,
  workflow). Any script that fetches URLs from data calls `refuseCanliiContent(url)` first. Links for people to click are fine.
- The API is metadata only (`src/lib/canlii/canliiCore.ts`): never the per-court list endpoint; one request at a time, two a
  second, a daily cap of 4,000, through the shared lease; cache every answer. The key is `CANLII_API_KEY`, server side only.
- A decision a person uploads stays in their own case (shown with "Source: CanLII"), never in the shared library, the corpus,
  fixtures, logs, source requests, the research step, anyone else's analysis, or their own timeline or exhibit book. AI help
  with it runs only on their click, behind the document-analysis switch; every quote is checked against the uploaded text; it
  never predicts or grades their case and never fills in an anonymised name.
- Never ask or nudge anyone to download decisions in bulk or for someone else. Being cited by a later decision is not being
  upheld: say so wherever a citator count shows. `npm run test:canlii` checks this in CI.

## 3. The AI reads and selects; the library states

- **The AI does the thinking:** it reads the whole story, works out the kind of case, what is still missing, the next step and
  what is relevant, and explains in plain words. We control its output with checks, not by doing its thinking in code.
- **Facts of law come only from the reviewed library or from code working on library data:** deadlines, fees, forms, rules,
  court offices, amounts. The AI never states them from its own knowledge. Procedure (the next step, its form, deadline, where
  and how to file, fee, service) comes from the stage map, the deadline engine and the content library; the AI chooses the
  stage and explains it, and never writes a step, form or deadline of its own. A step the map lacks is shown as "not covered
  yet" and goes into the law map to be verified.
- **Code rules for regimes fixed by law run before the AI and win over it** (construction liens to the Superior Court,
  residential tenancies to the LTB, the $50,000 Small Claims limit, the exclusive tribunals). The AI decides only within them.
- **Law Society of Ontario AI policy:** the AI may analyse, request inputs, navigate to reviewed content and assemble reviewed
  blocks. No AI-authored legal content without prior human review; no training on user data. Anything the Law Society might
  disallow sits behind a switch that is off by default until the owner turns it on.
- Other legal statements go through the checked answer and pass only if their rule belongs to the person's court and regime.
  One copy of procedure: no other store of it is shown to a user.

## 4. Never assess case strength

The platform organizes facts and identifies gaps. It does not judge how a case will go. Allowed: "no evidence recorded for this
issue", "this document is missing", "this date is unconfirmed". Not allowed: strengths, weaknesses, risk scores, readiness
scores that weight risk, predictions about judges, opposing-argument responses, settlement pressure, or anything grading the
merits of a user's case. If asked to add something that grades a case, flag it rather than building it.

**Case strategy is the one exception for opposing arguments and settlement tools.** Inside the strategy feature only
(`retrieval/strategy.ts`, `/api/case/strategy`), and only while `STRATEGY=on` (off on the live site until the Law Society's A2I
approval covers it), the site may set out what the law makes available to the other side and the law and evidence that answer
it, what the court must decide and the test for each, and procedural tools including offers to settle and their cost
consequences, each as what the law provides, never as a prediction. **The ban on grading the case stays absolute, there too:**
no strengths or weaknesses, no chances, no prediction of what a judge will decide. Plan: `docs/STRATEGY_PLAN.md`.

## 5. Suggest, never decide

Every AI-generated output is shown as a suggestion the user confirms or overrides. Never auto-apply, never silently reroute,
never decide for the user.

## 6. Working style

- One change at a time, verified before the next. Report findings before changing when scope is unclear or larger than asked.
- Prove claims by running things. Label every claim in a report PROVEN (the command and its real output, or the run) or NOT
  PROVEN. When you are wrong, say so plainly and correct it.
- **Before any change, follow `docs/BEFORE_ANY_CHANGE.md`:** the places list first (a hook blocks edits to `app/` and `src/`
  until it exists; CI enforces it). One owner per fact; the fix removes copies, it does not add checks.
- **Look the fact up in `npm run docs:system-map` first:** change every writer and reader it lists; the PR names the entries.
- **Merging (owner's authority, 5 Dec 2026).** Open the PR into `main` with auto-merge off. You may push branches and merge a PR
  yourself only when gates G1 to G8 in `docs/PLAN.md` are all shown in the PR; the owner's review is for legal wording and
  library entries, which you never merge (G7). Never push to `main`, never force-push, never `--admin`, never skip a hook or
  check. Do not start long-running dev servers. Start every session from `git fetch origin main`.
- Do not run `npm run build` while a dev server is running (it breaks the server's `.next`). Verify with `tsc --noEmit` and the
  suites; CI on Linux is the truth for suites that fail on a Windows checkout.
- **A check must assert a property, not a current value.** Ask what would make it fail; if the answer is "someone doing the
  work we want done", the check is wrong. A list that must be maintained is fine; a check that punishes the maintenance is not.
- **Only a live run counts as a pass:** real AI, real browser, the preview, every page read as a person sees it. Offline green
  is never a pass, and CI checks that do not see what a person sees are removed.
- **Finish a job completely before the next.** Every change to a job is made for all of it, in every court it is for: find
  every user by search; move each to the owner or delete it; delete the old versions (the search comes back empty); add a
  check that blocks a copy; pass the full live run. Civil and Family follow Small Claims once it passes the owner's Chrome
  run (9 Dec 2026; the order is in `docs/PLAN.md`).
- **Where several files do the same job, keep the best, delete the rest,** and add a check that blocks a second one.
- **Decide by how the site should work, in the court's own terms.** Ask the owner only for a legal-risk choice or a library
  approval.
- Never delete information: `docs/law-map/`, `docs/sources/`, `docs/forms/`, fees and form data, `docs/acceptance/`,
  `scripts/verification/fixtures/`, supabase migrations and data. Everything else may go when it conflicts with the design.
- New or changed user-visible legal wording goes to `docs/status/needs-review-wording.md`; only the owner's review marks it
  reviewed.
- Every new verification suite gets a header comment saying what it checks and what failure it exists to catch; run
  `npm run docs:suites` (it generates `docs/VERIFICATION_SUITES.md`, never edited by hand; the count of suites without a
  header only goes down). Any PR that changes a shared piece updates the written part of `SITE_MAP.md` (its generated part is
  not committed); a fixed bypass is deleted from its list and a new screen gets a row.
- Read `docs/ACCURACY_ENGINE.md` before touching `stage-map/`, `deadlines/` or `scripts/content/` (until `docs/DESIGN.md`
  replaces it). When something takes real effort to establish (a source that does not exist, a technique that works, a rule
  that is not what it looks like), write it down in `docs/SOURCING_NOTES.md` or that file in the same session.
- Intake or content changes run `npm run test:fixtures` before shipping; a behaviour change it produces is explained in the
  relevant `*.expected.md`, never absorbed silently.
- Document set: only the files listed in `scripts/verification/verifyDocsAllowList.ts` may exist as markdown, and this file
  stays at most 165 lines (`npm run test:docs-allow-list`).

## 7. Environment

`docs/ENVIRONMENT.md` is the source of truth: Supabase projects, Vercel, GitHub, CI, secrets handling. The rules that bind
everywhere:

- Identify a Supabase project by its **REF, never by its name**. Production is `fddlpnibovkkkgboabqb`; wording older than
  2026-09-26 that says "dev" may mean production.
- **Never modify production without the owner's explicit go-ahead. Never apply a migration unless asked**; write the file, the
  owner applies it. Take a backup before any production change and check its byte count.
- A branch that is not the site must never be built by Vercel (`vercel.json` with `deploymentEnabled: false`).
- The site is behind a password gate; `.env.local` and `.env.diagnose` stay gitignored.
- OpenAI spend: every AI workflow runs `scripts/ai/spendGuard.mjs` first; billed workflows are manual-only; never start a
  billed run casually.
