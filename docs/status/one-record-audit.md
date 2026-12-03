# The whole-site audit: every issue found, and one plan that fixes them everywhere (3 Dec 2026)

Asked by the site owner on 3 Dec 2026:
- "go through all the code and make sure the site is built properly ... too many engines and things stored in multiple areas";
- "the site always needs to remember the person's case and facts";
- "make sure the site can handle many different users at once and nothing ever gets mixed up";
- "report once you have found all the issues ... and not just one thing at a time; the fixes need to work everywhere."

**How it was found:**
- Five read-only sweeps of the code at main 1a3ba7ab:
  - browser copies;
  - server copies;
  - engines;
  - database security and concurrent saves;
  - server routes and shared memory.
- Live runs on main's preview: 13 stories, in chains in one tab, with Back, Forward, refresh and the logo.

**How each claim is labelled:**
- **PROVEN:** checked by hand at the file and line given, or shown by a live run.
- **SWEEP:** reported by a sweep with a file and line, not yet checked by hand.
- One sweep claim was wrong and is dropped. It said `caseContextEngine.ts` is reached by no live page, but Civil reaches it through `civilMasterCaseEngine.ts:6`.

## The site's job, in plain words

1. **One story:** the person tells their story once.
2. **One reading:** the site reads it once and holds what it says as their answers.
3. **One set of questions:** it asks only what is missing, once.
4. **One record:** it keeps ONE record of the case on the server, which every page reads.
5. **The law applied:** it applies the verified law map to that record (court, form, fee, deadline, next step), and never grades the case.
6. **Nothing changes the record by accident:** moving around, refreshing, a second case, a second tab, a phone, or a thousand other people using the site at the same time never changes what a person's record says or shows it to anyone else.

## Part 1. Issues found

### A. The site does not keep one memory of the case (the cause of most Chrome findings)

**A1. The browser's copy wins over the saved case. PROVEN in code.**
- **One shared slot.** A tab keeps a whole copy of a case in ONE slot shared by every case opened in that tab (`intakeCheckpoint.ts:65-80`).
- **The tab copy wins on load.** When a page loads, the tab copy wins for every part except the numbered facts: `snapshot = session?.checkpoint ?? saved` (`IntakeRecovery.tsx:274`). Only `caseFile.facts` and `parties` come back from the server (`serverFacts.ts:42-61`).
- **Two loaders.** Page 1 and page 2 each load the case separately, and both write that slot.
- **The banner.** A stale tab copy raises "Another tab changed this intake" with one tab open (`IntakeRecovery.tsx:671`).
- **"Leave site?" forever.** The leave guard asks while anything is unsaved (`IntakeRecovery.tsx:655`), and once the banner is up, saves are refused, so the guard asks forever (the owner's story 8b).
- **Not reproduced live yet.** It did not happen in 13 stories run in chains on main. Whether this is the cause of the owner's A1 is NOT PROVEN.

**A2. Page 1 forgot answered questions after Back, Forward or refresh. PROVEN live.**
- **On main:** 27 failing rows, e.g. "sc-evidence-available (saved: ...) is gone".
- **The cause:** the list of answered questions was kept in the page's memory only (`CaseQuestions.tsx`, `touched`).
- **Fixed on branch `fix/page-one-keeps-answers` (29826277).** The list is now kept with the case. On its preview, the same four pairs that failed on main pass with 0 failing rows.
- **Still to run:** every story, and Civil and Family.

**A3. Your own "a person or a company?" fills itself in from your other case, shown nowhere and with no Change. PROVEN live.**
- In story 4, the question was gone and the name boxes for a person showed.
- This is rule (k) of 30 Nov 2026 (`parties.ts:326`, `PartiesStep.tsx:84-89`), not the tab.
- **Needs the owner's decision.**

**A4. The same fact lives in many places, and screens pick different ones. PROVEN for the lines given.**
- **The other party's name** can sit in about a dozen places (FIELD_ROWS, `fieldFacts.ts`).
- **The one reader** (`caseFileOf`) takes the first value it finds, then lays changes over it.
- **Readers that choose their own copy:**
  - `readCaseRecord` takes the city and story from the old analysis copy (`caseRecord.ts:178-179`);
  - `sideFromParts` has its own order for the side (`caseRecord.ts:98`).
- **So two screens can show two values for one fact.**

**A5. The full-form save writes back old values over newer ones. SWEEP.**
- The builder's save starts from the record as it was when the page opened, and protects only a list of parts.
- Anything else saved since then goes back to its old value, for example the case title written by the facts route (`builder/page.tsx:1031-1068, 1243-1246`).

**A6. Two tabs can lose the person's choices on story offers. SWEEP.**
- The facts route writes `caseFile.offerChoices` without changing the checkpoint's revision, and a tab save keeps the tab's copy of it (`factSave.ts:50-60`, `serverFacts.ts:42-58`).

**A7. Most saves go straight from the browser to the database. PROVEN.**
- Examples: `IntakeRecovery.tsx:399, 407`, `builder/page.tsx:1039`, `positionSave.ts:249`.
- Only `/api/cases/facts` numbers each fact on the server.
- The database's row rules keep each person to their own rows. But the rules about what a record may contain sit in the browser, where any tab can bypass them.

### B. Too many engines answer the same question (PROVEN for the duplicates listed)

**B1. "What is still missing" has more than ten answers:**
- `missingFacts.ts:78`;
- `factStatus.ts:78` `stillNeeded`;
- `heldAnswer.ts:31, 125, 149`;
- `intakeReview.ts:537, 975`;
- `factQuestions.ts:95`;
- three functions all named `buildMissingInformation` (`caseContextEngine.ts:1125`, `conversationIntelligenceEngine.ts:1748`, `courtSimplifiedBrain.ts:1115`).
- Two files are each headed "THE ONE ASKER".

**B2. "Where the case is" (the stage) is decided in six modules.**

**B3. "The next step" has two live paths** (`stageSequence.ts:601`, `nextSteps.ts:378`), and Civil has a third (`civilWorkflowEngine.ts:774`).

**B4. Possibly dead code.**
- Some engines are reached only by API routes no page may call: `orchestrateIntakeTurn`, `smallClaimsIntelligenceEngine`, and others, about 9,800 lines.
- Unreached is NOT PROVEN until checked one by one; the sweep was wrong once.
- The code is about 210,000 lines in all.

### C. Many people at once: isolation and safety

**The good news, PROVEN in the schema (`20260823020500_...sql:1119-1166` and later migrations):**
- Every table holding a person's data has row-level security on, limited to `auth.uid() = user_id`, for read, insert, update and delete.
- The evidence bucket is private, and its paths begin with the person's id.
- Concurrent saves to one case are guarded by a compare-and-swap on `updated_at` (`updateCaseRecord.ts:70-96`): two saves at once give a retry or a conflict message, not a silent overwrite (SWEEP for the retry details).
- No route was found that returns one person's case to another: every route that takes a case id checks the owner (SWEEP across 30+ routes; the risky ones were checked by hand).

**What must still be fixed:**

**C1. An unused route can write any case with the all-access key. PROVEN.**
- `POST /api/cases` uses the all-access service key. It checks the owner with one query, then writes with a separate upsert on `id`, and replaces the whole record (`app/api/cases/route.ts:305-353`).
- Nothing in the site calls it.
- The real risk is small (it needs a guessed new case id and an exact moment), but it is an unused door with the master key behind it. **Delete it.**

**C2. Shared server memory keeps people's case text. PROVEN.**
- Up to 500 rejected AI summaries, with up to 400 characters of a person's case text each, sit in the server's shared memory (`caseStrengthLanguageValidator.ts:252, 279`).
- Nothing reads them back to anyone. **Stop keeping the text.**

**C3. Law names from the AI are sent to the logs and to GitHub issue titles. SWEEP.**
- `courtSimplifiedBrain.ts:2641`, `sourceRequests.ts:63-70`.
- An AI reply that echoes a party's name could leave the system. **Strip names first.**

**C4. The chat delete route has no explicit owner check. PROVEN.**
- `cases/chat/route.ts:149-162`.
- It runs under the person's own login, so the row rules protect other people (low risk). **Add the check anyway.**

**C5. Every reference table still grants write access to signed-in users. SWEEP.**
- Only the row rules stop it (`20260823020500_...sql:1505-1693`).
- The `court-forms` storage bucket is created in no migration, so its rules cannot be checked from the repository.
- **A migration fixes both; the owner applies it.**

**C6. A few per-user answers do not say "never cache". SWEEP.**
- The routes: `/api/cases` GET, `/api/workspace/documents` GET, the non-timeline `organisation` GET, and `event-candidates` GET.
- **Add `no-store` to each.**

**C7. No test runs many people at once and checks that nothing crosses.**
- The live run does run 25 stories at once, each in its own account (0 failing on 1a3ba7ab).
- But it does not look for one person's names on another person's pages.

### D. Running the site

**D1. Production has no automatic backups.** The database is on the free plan (CLAUDE.md, 26 Sep 2026).

**D2. Vercel refused production deploys today.**
- It refused builds for 24 hours twice on 3 Dec ("Deployment rate limited"; PROVEN).
- **The live site is still not running #622.**
- The plan's limits for a site used by the public are NOT PROVEN here (not retrieved). They need checking before launch.

**D3. My tests took shortcuts. PROVEN, and the reason the owner's Chrome found what my runs said was fine.**
- Typed addresses, one case per tab, no Back, Forward or refresh, some questions never answered.
- The new back-forward check fixes this for Small Claims; it is not yet run for every route.

## Part 2. One plan that fixes all of it, everywhere

Each phase fixes a whole class of issue across every court and page, not one symptom.

**Every phase follows the same rules:**
- **Testing:** the checks are written from the owner's own Chrome moves, shown failing on main first, and passing on the preview after.
- **Reporting:** every pass names what it did not cover.
- **Merging:** nothing is called done until the full live run passes on desktop, phone, every Small Claims story, Civil, Family and tenancy.

### Phase 1. One record (fixes A1, A2, A4, A5, A6, A7)

1. **The server's record is the only store of a case.** Every answer from any page goes through ONE server route that checks the owner, applies the record's rules and numbers the change. Nothing writes the case straight from the browser.
2. **The browser keeps only what has not reached the server yet,** kept per case id, never a whole copy. On every load the server wins, and the unsent edits are replayed on top. Two cases in one tab never share anything. "Another tab" is said only when the server shows a write this tab did not make.
3. **One loader for every page of a case.** Page 1 and page 2 share it.
4. **One reader.** Every page and form reads facts through `caseFileOf` over that record. `readCaseRecord`, `sideFromParts` and `otherPartyOfMaster` call it, or are deleted. The old analysis copy is never read for facts.
5. **The full-form save writes only the parts it owns.**

**Checks for this phase:**
- every story, in chains in one tab;
- two cases in one tab;
- two tabs on one case;
- the owner's 8b moves;
- page 1 then page 2 then the case page then My cases;
- a live rule over every page: one value per fact.

### Phase 2. One engine per question (fixes B1 to B4)

1. **What is missing:** `missingFacts`, and nothing else. The other functions are deleted and their callers moved.
2. **Where the case is:** the confirmed position (`casePosition`). The story reading only suggests it, and the person confirms (s. 4).
3. **The next step:** the stage map (`stageSequence` / `nextStepPractical`). The other paths are deleted.
4. **Dead code:** each module proven unreached by no import and no fetched route, then deleted.

### Phase 3. Many people at once (fixes C1 to C7)

1. Delete `POST /api/cases` (C1).
2. Stop keeping case text in server memory (C2).
3. Strip names from what goes to logs and GitHub (C3).
4. Add the owner check to the chat delete (C4).
5. `no-store` on every per-user answer (C6).
6. A migration that removes write grants from reference tables and records the `court-forms` bucket and its rules (C5). The owner applies it, staging first.
7. A live many-people check (C7): 25 or more accounts at once, each story's names never on any other account's page, and two saves to one case at the same moment giving one result, not a lost answer.

### Phase 4. Civil and Family on the same pages and record

The same two pages, the same record, and the same checks as Small Claims (as planned since 2 Dec). The A2 class of bug is checked there too.

### Phase 5. Running it for real people

- **Backups:** paid plan with point-in-time recovery (D1; owner's money decision).
- **Vercel:** plan and limits checked from Vercel's own pages, and the plan chosen (D2; owner's money decision).
- **Load test:** a test before launch.

## The owner's decisions (3 Dec 2026)

1. **A3:** never carry "a person or a company?" from another case. A new case starts blank, and the question is asked each time. This replaces that part of rule (k) of 30 Nov 2026. The person's other details carried by rule (k) are not changed by this decision.
2. **Money:** backups (D1) and the Vercel plan (D2) wait until before launch. Nothing is spent on them now.
3. **A2:** the owner merges the A2 fix (PR #638, 29826277) once its checks are green. Phase 1 starts after that merge.

**Changes to the plan:**
- **Phase 1's check.** Phase 1 has ONE live check showing the owner's Back, Forward and "Another tab changed this intake" problems fixed, in one tab with two cases (the 8b moves). If my runs cannot reproduce them on main, I say so, and prove the fix with that check on the preview.
- **Phase 1 is four small PRs, in order:**
  - (a) one loader;
  - (b) the browser keeps only unsent edits, per case id;
  - (c) one save route;
  - (d) one reader.

  Each PR is under about 400 lines outside tests, and each is merged only when its live check passes.
- **Phase 1b comes right after Phase 1,** from the three Chrome reports:
  - wrong, dropped or invented facts on page 2;
  - the forms and their previews;
  - dead links and buttons;
  - the library gaps.

  The list is the earlier Round 3 prompt's sections B to E. That prompt is not in this session and not in the repository, so the owner is asked to paste it (or the three Chrome reports) when Phase 1b starts.
- **Phase 2 deletes a module only after proof,** by search and by a live run, that nothing reaches it, and in a PR of its own.
