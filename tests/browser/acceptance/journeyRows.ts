/**
 * The journeys spec's row plan (small-claims-journeys.spec.ts), in its own module so the offline check
 * (npm run test:live-rows-never-skip) can read it without registering the spec's tests.
 */
import type { PlannedRow, StoryOf } from "./rowLedger";

/** Page 2's screen name, as the spec records it. */
export const PAGE_TWO = "Next step: Your case, together";
/** Page 1, reached from page 2's Change beside "Their address" (E2). */
export const CHANGE_ADDRESS = "Page 1 after Change on Their address";

/**
 * EVERY ROW THE JOURNEYS SPEC ADDS, AND THE ONLY ONES LEFT OUT BY DESIGN (site owner, round of 18 Dec 2026: "a live-run row that cannot
 * run is a FAIL, never a skip"; rowLedger.ts). At the end of each story (Run.finishRows), a row below that applies to the story
 * and was never added is added as a FAIL with where the run stopped. A row whose precondition is not met is added where it is
 * checked, as a FAIL, with why (Run.cannot). `doesNotApply` is the one list of rows that do not apply to a story by design,
 * each saying to which stories and why; nothing else may be left out. test:live-rows-never-skip checks every run.add in the
 * spec is planned here.
 */
const OLD_FLOW = { to: "every story while the two-page Small Claims flow is on (NEXT_PUBLIC_SC_FLOW_V2=on)", why: "a row of the retired one-page flow", when: (story: StoryOf) => story.facts?.flow === "v2" };
const TWO_PAGES = { to: "every story while the retired one-page flow runs (NEXT_PUBLIC_SC_FLOW_V2 off)", why: "a row of the two-page flow", when: (story: StoryOf) => story.facts?.flow !== "v2" };
// A fresh story run once (owner, 22 Dec 2026: F-1, judged on every page as T1 to T5 are) is one of the named stories too
// (paid run 51220747902: F-1 chose its court office and showed its step, and the plan called those rows not applying).
const named = (ids: string[], story: StoryOf) => ids.includes(story.id) || story.facts?.fresh === true;
const onlyFor = (ids: string[], why: string) => ({ to: `every story but ${ids.join(", ")}`, why, when: (story: StoryOf) => story.facts?.flow !== "v2" || !ids.includes(story.id) });
/** The same, for a row every whole-case story holds (a chosen court office, a step): a fresh story too. */
const onlyForAndFresh = (ids: string[], why: string) => ({ to: `every story but ${ids.join(", ")} and a fresh story`, why, when: (story: StoryOf) => story.facts?.flow !== "v2" || !named(ids, story) });
/** The build spec's story set (BUILD-SPEC.md s. 13 and Appendix A), every one a whole case. */
const SPEC_SET = ["T1", "T2", "T3", "T4", "T5", "F-1", "S1", "S2", "S3", "S4"];
const STOP_ROUTE = (story: StoryOf) => story.route === "stop-and-review";
/** The Parties step's own answers are pressed only for a story that brings them (its journey's answers.parties: L-1). */
const PARTIES_ANSWERS = { to: "every story without Parties step answers (answers.parties)", why: "the answers are the owner's L-1 test of 27 Dec 2026; a story without them presses nothing there", when: (story: StoryOf) => story.facts?.parties !== true };
export const JOURNEY_ROWS: readonly PlannedRow[] = [
  // The rules every screen is read by (rules.ts screenRows), each run on at least one screen of every story.
  { screen: "any screen", anyScreen: true, rule: "(c) never shown" },
  { screen: "any screen", anyScreen: true, rule: "(n) not answered yet" },
  { screen: "any screen", anyScreen: true, rule: "(o) question twice" },
  { screen: "any screen", anyScreen: true, rule: "(p) story once" },
  { screen: "any screen", anyScreen: true, rule: "(q) one control" },
  { screen: "any screen", anyScreen: true, rule: "(f) duplicates" },
  { screen: "any screen", anyScreen: true, rule: "(g) from your story" },
  { screen: "any screen", anyScreen: true, rule: "(j) one notice" },
  { screen: "any screen", anyScreen: true, rule: "(u) role" },
  { screen: "any screen", anyScreen: true, rule: "(stage line) the fact and its dates" },
  { screen: "any screen", anyScreen: true, rule: "(loading) no loading line above content already drawn" },
  { screen: "any screen", anyScreen: true, rule: "(capital) a line begins with a capital" },
  { screen: "any screen", anyScreen: true, rule: "(fee) never a fee sentence alone" },
  { screen: "any screen", anyScreen: true, rule: "(sued) never spoken to as the one suing" },
  { screen: "any screen", anyScreen: true, rule: "(read) the screen's words were read" },
  { screen: "any screen", anyScreen: true, rule: "(band) no empty strip" },
  { screen: "any screen", anyScreen: true, rule: "(main) one filled button" },
  { screen: "any screen", anyScreen: true, rule: "(e) console" },
  { screen: "any screen", anyScreen: true, rule: "(b) never asked" },
  { screen: "any screen", anyScreen: true, rule: "(a) once" },
  { screen: "any screen", anyScreen: true, rule: "(key) " },
  { screen: "any screen", anyScreen: true, rule: "(x) amount by role", doesNotApply: { to: "stories of the person bringing the case", why: "the amount claimed against the person is read only for the person being sued", when: (story) => !story.facts?.claimedAgainst } },
  { screen: "any screen", anyScreen: true, rule: "(y) other party named", doesNotApply: { to: "stories whose answer key names no other party, and the stop-and-review route", why: "there is no name to look for, or the route never confirms it", when: (story) => !story.facts?.otherParty || STOP_ROUTE(story) } },
  { screen: "any screen", anyScreen: true, rule: "(y2) every other-party element names them", doesNotApply: { to: "stories whose answer key names no other party, and the stop-and-review route", why: "there is no name to look for, or the route never confirms it", when: (story) => !story.facts?.otherParty || STOP_ROUTE(story) } },
  { screen: "any screen", anyScreen: true, rule: "(phone) nothing cut off", doesNotApply: { to: "desktop runs", why: "the phone rule is read at phone size only", when: (story) => !story.facts?.phone } },
  { screen: "Page 1: questions", rule: "(7) the estimate question is asked once and answered Yes", doesNotApply: onlyFor(["Q1"], "Q1 is the owner's item 7 fixture: the contractor's own $5,000 estimate billed at $6,200") },
  { screen: "Page 1: Here is what we understood", rule: "(A6) the summary never says the texts called the transmission fine", doesNotApply: onlyFor(["T1"], "the owner's finding is T1's: its texts said \"nope never\", the ad and the bill of sale said fine") },
  { screen: "Page 1: Here is what we understood", rule: "(A6) the summary names the person suing, as the story does", doesNotApply: onlyFor(["T2"], "the owner's finding is T2's: its story names the person suing (Grace Holt in the Chrome test, Grace Whitfield in the journeys document) and its summary named no one") },
  { screen: "Page 1: questions", rule: "(A5) the person being sued is asked what they want, once", doesNotApply: onlyFor(["T2"], "T2 is the story of the person being sued whose story does not say what they want") },
  { screen: "Case file page", rule: "(A5) one line says what the person being sued wants", doesNotApply: onlyFor(["T2"], "T2 is the story of the person being sued whose story is read as wanting something while page 1 asks it") },
  { screen: "Page 1: questions", rule: "(E3) the business name typed on the Parties step", doesNotApply: onlyFor(["T2"], "the owner typed a business name in T2's Chrome test only") },
  // The Parties step's own answers (owner's live test of L-1, 27 Dec 2026, items 1-3): only a story that brings them (answers.parties).
  { screen: "Page 1: parties", rule: "(L-1 item 2) \"Who are you making the claim against?\" asked once", doesNotApply: PARTIES_ANSWERS },
  { screen: "Page 1: parties", rule: "(L-1 item 2) a business with no company word is asked", doesNotApply: PARTIES_ANSWERS },
  { screen: "Page 1: parties", rule: "(L-1 item 2) after \"I don't know\", no full legal name is asked", doesNotApply: PARTIES_ANSWERS },
  { screen: "Page 1: parties", rule: "(L-1 item 3) \"Same address as Defendant 1\" is offered", doesNotApply: PARTIES_ANSWERS },
  { screen: "Page 1: parties", rule: "(L-1 item 1) one entry per party on the other side", doesNotApply: PARTIES_ANSWERS },
  { screen: "Page 1: questions", rule: "(E1) your name boxes come before the account-email question", doesNotApply: onlyFor(["T1", "T2"], "the owner's E1 finding is on T1, read before the script answers \"a person or a company?\"; T2 is read the same way") },
  { screen: "Page 1: questions", rule: "(E1) the defendant's kind shows as \"A person (from your story)\" with Change", doesNotApply: onlyFor(["T1"], "the owner's finding is T1's Defendant 1, Jordan Pell, a person named in the story") },
  { screen: "Page 1: questions", rule: "(E1) Change on your province opens its box with the cursor in it", doesNotApply: onlyFor(["T1", "T2"], "the owner's E1 finding is on T1 and T2, whose province is held from the home page") },
  { screen: "A press on the page", rule: "(press) every press goes through" },
  { screen: "A wait on the page", rule: "(wait) every wait ends in what it waited for" },
  // (y1) on page 2 since the one confirmation (site owner's live test of 20 Dec 2026, T4, items 2 and 3): page 1 offers no story
  // value; page 2 shows the story's other side waiting on its line, and the one "Yes, this is right" confirms it.
  { screen: "Page 1: questions", rule: "(2) page 1 offers no value the story gives, one line at a time" },
  { screen: "Page 1: questions", rule: "(p1-lines) page 1 shows each detail the story gives as a line, never an empty box asking for it", doesNotApply: onlyFor(SPEC_SET, "the owner's decision of 21 Dec 2026 names T1-T5, and the build spec (s. 4) every story of its set, whose given details the spec writes from each story's words (STORY_GIVES)") },
  { screen: "Page 1: questions", rule: "(T4-2) page 1 asks no party detail the story gives", doesNotApply: onlyFor(["T4"], "the owner's item 2 is read on T4, whose story gives every detail of both parties") },
  { screen: PAGE_TWO, rule: "(T4-3) one confirmation, grouped, with one Yes", doesNotApply: onlyFor(["T4"], "the owner's item 3 is read on T4, whose story gives both parties, a witness and an expert") },
  { screen: PAGE_TWO, rule: "(T4-3) the story and the start disagree on the city, and the person chooses", doesNotApply: onlyFor(["T4"], "T4's city box says \"ottawa\" and its story \"Barrie\", on purpose") },
  { screen: PAGE_TWO, rule: "(T4-6) each source quote is the whole sentence that shows the value", doesNotApply: onlyFor(["T4"], "the owner's item 6 is read on T4: \"told first\" must quote \"I texted Daniel the same day with photos.\"") },
  { screen: PAGE_TWO, rule: "(y1) other party offered", doesNotApply: { to: "stories whose answer key names no other party, and the stop-and-review route", why: "there is no name to offer, or the route answers only what Show me my case waits for", when: (story) => !story.facts?.otherParty || STOP_ROUTE(story) } },
  { screen: PAGE_TWO, rule: "(late night 1) interest suggested: the Courts of Justice Act from October 1, 2026, not yet confirmed, each with its source", doesNotApply: onlyFor(["L-1"], "the owner's expected result is L-1's: its \"plus interest\" names no Act, rate or day (27 Dec 2026, late night, decision 1)") },
  { screen: PAGE_TWO, rule: "(B4b) \"Your side of what happened\" repeats no event page 2 lists", doesNotApply: onlyFor(["S3"], "S3 is the owner's retest B story whose side repeated the arborist's June 2 inspection (item 4); option B of the owner's 27 Dec decisions") },
  { screen: PAGE_TWO, rule: "(y1) other party accepted", doesNotApply: { to: "stories whose answer key names no other party, and the stop-and-review route", why: "there is no name to accept", when: (story) => !story.facts?.otherParty || STOP_ROUTE(story) } },
  // Main runs 50695286728 and 50695289464: the run went on before page 2's Yes finished (T3, T4). Every story, every route.
  { screen: PAGE_TWO, rule: "(yes) \"Yes, this is right\" finishes", doesNotApply: TWO_PAGES },
  // Owner's live Chrome test of 29 Dec 2026, item 2: seen on the screen, below the sticky header, not only in the page.
  { screen: PAGE_TWO, rule: "(y0) \"Confirmed\" and \"Go to your next step\" seen below the header", doesNotApply: TWO_PAGES },
  { screen: "Page 1: Here is what we understood", rule: "(e8) the card stays until Continue", doesNotApply: TWO_PAGES },
  { screen: "Page 1: Here is what we understood", rule: "(E1) one Continue: the card's, not the story form's beside it", doesNotApply: TWO_PAGES },
  { screen: "Page 1: reading your story", rule: "(W1) the waiting line in the owner's words (READING_PROGRESS.reading), a progress line under it", doesNotApply: TWO_PAGES },
  { screen: "Page 1: reading your story", rule: "(W2) the reading finishes within page 1's wait (4 minutes): its card shows", doesNotApply: TWO_PAGES },
  { screen: "Page 1", rule: "reached", doesNotApply: TWO_PAGES },
  { screen: "Page 1: questions", rule: "(W3) never the form without the reading: no fallback, no empty party section", doesNotApply: TWO_PAGES },
  { screen: "Page 1: questions", rule: "(v) not asked again", doesNotApply: { to: "the stop-and-review route", why: "it answers nothing but what Show me my case waits for", when: (story) => story.facts?.flow !== "v2" || STOP_ROUTE(story) } },
  { screen: "Page 1: questions", rule: "(H2) the office list folds", doesNotApply: { to: "stories where the person has started or been served (only someone starting a claim is asked where to file), stories that name their court office, and the stop-and-review route", why: "page 1 asks the office to file at only before anything is filed; an office the story names is read by code (BUILD-SPEC.md s. 3, item 1) and held on page 2 as \"Court office you will file at\", never asked (paid run 51358604576: T4, T5, F-1, S1, S2, S4 and F-2 were not asked, as the spec says)", when: (story) => story.facts?.flow !== "v2" || story.facts?.start !== "nothing-filed" || Boolean(story.facts?.office) || STOP_ROUTE(story) } },
  { screen: "Page 1: questions", rule: "(C3) the person sued chooses the court office from the official list", doesNotApply: { to: "every story but T2", why: "T2 is the story served with a claim whose page 1 asks where it was filed; other stories either choose where to file (H2) or hold the office from the story", when: (story) => story.id !== "T2" } },
  { screen: "Page 1: questions", rule: "(E1) a chosen court office shows no \"I'm not sure\" or \"Saved\"", doesNotApply: onlyForAndFresh(["T1", "T2", "T3"], "T1 and T3 choose where to file from a suggestion (H2), as a fresh story whose words name no office does (L-1's live run on production, 27 Dec 2026) and T2 chooses where its claim was filed (C3); a story that names its office (T4, T5, F-1, S1 to S4) has it read and is never asked (build spec s. 3)") },
  { screen: "Page 1: questions answered", rule: "(3.6) the parent's name is asked", doesNotApply: onlyFor(["B1"], "only B1's other party is a child") },
  { screen: "Page 1: questions answered", rule: "(3.6) no parent's name for an adult", doesNotApply: onlyFor(["D1"], "D1 is the adult neighbour the rule is checked against") },
  { screen: "Page 1: questions answered", rule: "(t) next step reachable", doesNotApply: TWO_PAGES },
  { screen: "Page 1: questions answered", rule: "saved", doesNotApply: TWO_PAGES },
  { screen: "Review", rule: "(i) kept", doesNotApply: OLD_FLOW },
  // Both flows reach the next step and time it (T2 runs 50404289111 / 50404293323 added both rows on the two-page flow).
  { screen: "Next step", rule: "reached" },
  { screen: "Next step", rule: "(m) quick" },
  { screen: PAGE_TWO, rule: "(3.5) the story fit settles", doesNotApply: TWO_PAGES },
  { screen: CHANGE_ADDRESS, rule: "(E2) Change on \"Their address\" lands on the other party's entry", doesNotApply: { to: "the one-page flow, and every story but T1, T2 and T4", why: "page 2 holds \"Their address\" with Change only when the story gives the other party's address (T1's 88 Barton Street East, T2's, T4's 112 Bayfield Street); T3's story gives none (batch live runs 50640593805 and 50640596293)", when: (story) => story.facts?.flow !== "v2" || !["T1", "T2", "T4"].includes(story.id) } },
  { screen: "Case page", rule: "(3.5) the story fit is made", doesNotApply: onlyFor(["B1"], "B1 is the story the owner chose to prove a fitted list on") },
  { screen: "Case page", rule: "(3.5) a failed story fit shows the full list", doesNotApply: { to: "every route but stop-and-review", why: "only that route forces the story fit to fail", when: (story) => story.facts?.flow !== "v2" || !STOP_ROUTE(story) } },
  { screen: "Case page", rule: "(B1) the point T1's story raises", doesNotApply: onlyFor(["T1"], "the owner's round of 18 Dec names T1's \"sold as is\"") },
  { screen: PAGE_TWO, rule: "(E9) the amount paid names the item: \"Amount paid for the car\"", doesNotApply: onlyFor(["T1"], "T1 is the used car bought privately, the kind with the owner's word for its item") },
  { screen: "Case page", rule: "(B3) a point the story says nothing about", doesNotApply: onlyFor(["T2"], "the owner's round of 18 Dec names T2's estimate point") },
  { screen: PAGE_TWO, rule: "(i) kept", doesNotApply: TWO_PAGES },
  { screen: PAGE_TWO, rule: "(main) the one filled button is \"Yes, this is right\"", doesNotApply: TWO_PAGES },
  { screen: PAGE_TWO, rule: "(i) every answer on its line", doesNotApply: TWO_PAGES },
  { screen: PAGE_TWO, rule: "(one fact per line) the other party's address on its own line", doesNotApply: TWO_PAGES },
  { screen: PAGE_TWO, rule: "(E5) the demand's payment deadline is one of the story's events", doesNotApply: onlyFor(["T1"], "T1's story sets the demand's deadline (\"asking for $4,500 by September 30\")") },
  { screen: PAGE_TWO, rule: "(C4) the story's dated events", doesNotApply: { to: "every story but T1 and T2", why: "only T1 and T2 have a story event day in the answer key (storyEventDayOf)", when: (story) => story.facts?.flow !== "v2" || !story.facts?.eventDay } },
  { screen: PAGE_TWO, rule: "(F7) a legal term opens the glossary's own words beside it", doesNotApply: TWO_PAGES },
  { screen: "Case page", rule: "(F2) the separate grounds", doesNotApply: TWO_PAGES },
  { screen: "Case page", rule: "(h) checklist, or the line asking for the kind", doesNotApply: TWO_PAGES },
  { screen: "Case page: points to raise:", screenStartsWith: true, rule: "(A4) the person being sued's points to raise", doesNotApply: onlyFor(["T2"], "the owner's round of 15 Dec names T2's points to raise") },
  { screen: "Form 7A", rule: "(d) counts match", doesNotApply: OLD_FLOW },
  { screen: "Form 7A", rule: "(l) checklist prefilled", doesNotApply: OLD_FLOW },
  { screen: "Form 7A checklist", rule: "(h) buttons work", doesNotApply: OLD_FLOW },
  { screen: "Case page", rule: "(one fact per line) the other party's address on its own line" },
  // Site owner, 21 Dec 2026, decision 3: the screen's one filled button, the next thing to do.
  { screen: "Case page", rule: "(main) the one filled button is \"Go to your next step\"" },
  { screen: "Case page", rule: "(E4) the step is yours: \"Your step:\", never \"Suggested step:\" with Yes / No", doesNotApply: onlyForAndFresh(SPEC_SET, "every story of the build spec's set holds a step; another story may be one whose person said \"not sure\" where the case is, which shows no step line") },
  { screen: "Case page", rule: "(i) kept" },
  // T4 round item 5 (site owner, 20 Dec 2026): one rule for the limitation moment; T1, T3 and T4 are the owner's live rows.
  { screen: "Case page", rule: "(T4-5) the two years count from the act the claim is based on", doesNotApply: onlyFor(["T1", "T3", "T4", "F-1", "S1", "S2", "S4"], "the owner named the moment for T1, T3 and T4, and for F-1, S1, S2 and S4 in the build spec's Appendix A") },
  { screen: "Case page", rule: "(T4-5) a later day first found out is a later start, never counted", doesNotApply: onlyFor(["T4"], "the owner named T4's August 3 later start") },
  // The owner, 27 Dec 2026, night, item 2: the limitation sentence once, on the next-step card, not also under "Count my deadline".
  { screen: "Case page", rule: "(night 2) a Counted from line shows once on the case page", doesNotApply: TWO_PAGES },
  { screen: "Case page", rule: "(i) every answer on its line" },
  { screen: "Case page", rule: "(w) next step shown" },
  { screen: "Case page", rule: "(3.5) shows ", doesNotApply: { to: "stories whose answer key lists no part wording to show (owner, 14 Dec)", why: "nothing to look for", when: (story) => !story.facts?.partShows } },
  { screen: "Case page", rule: "(3.5) never shows ", doesNotApply: { to: "stories whose answer key lists no part wording never to show (owner, 14 Dec)", why: "nothing to look for", when: (story) => !story.facts?.partNever } },
  { screen: "Case page: the full answer for the step", rule: "(F4) the limitation text chosen for this person", doesNotApply: { to: "stories that name an assault, a bankruptcy, an insolvency or a consumer proposal", why: "the limitation text for those is its own passage, read by other rows", when: (story) => Boolean(story.facts?.limitationOwnPassage) } },
  { screen: "Case page: the full answer for the step", rule: "(F7) a legal term opens the glossary's own words beside it" },
  { screen: "Forms page", rule: "(fee) the case page's fees, the same on the Forms page" },
  { screen: "Case page after a reload", rule: "(i) kept" },
  { screen: "Case page after a reload", rule: "(i) every answer on its line" },
  // Site owner, 24 Dec 2026, item 3: the next-step card loads with the page (S4 and T5 showed "Loading…" above the checklist).
  { screen: "Case page after a reload", rule: "(loading) the next-step card loads with the page (its step held back 4 s)", doesNotApply: TWO_PAGES },
  { screen: "Forms tab check", rule: "(F) the step's forms and fee, as on the case page's step card", doesNotApply: TWO_PAGES },
  { screen: "Forms tab check", rule: "(item 3) one line per form, each form once, one open at a time", doesNotApply: TWO_PAGES },
  { screen: "Forms tab check", rule: "(H) the Forms tab's catalogue is not gated", doesNotApply: TWO_PAGES },
  { screen: "Forms tab check", rule: "(F6) next ", doesNotApply: TWO_PAGES },
  { screen: "Forms tab check after a reload", rule: "(F) the step's forms and fee, as on the case page's step card", doesNotApply: TWO_PAGES },
  { screen: "Forms tab check after a reload", rule: "(G) saved answers kept after a reload", doesNotApply: TWO_PAGES },
  { screen: "Form 7A from my case", rule: "(4.2) the opened form's court office, names and amount", doesNotApply: { to: "stories where the person has started or been served", why: "Fill in Form 7A is offered on the step of starting a claim", when: (story) => story.facts?.flow !== "v2" || story.facts?.start !== "nothing-filed" } },
  { screen: "Form 7A from my case", rule: "(T4-4) Form 7A carries the parties, court office, amount and interest T4's story gave", doesNotApply: onlyFor(["T4"], "the owner's item 4 names T4's Form 7A values") },
  { screen: "Form 7A drafted reasons", rule: "(A1b) Form 7A's reasons drafted as numbered paragraphs, chosen, and printed on the form", doesNotApply: { to: "stories where the person has started or been served", why: "Fill in Form 7A, where the reasons are drafted, is offered on the step of starting a claim", when: (story) => story.facts?.flow !== "v2" || story.facts?.start !== "nothing-filed" } },
  { screen: "Form 9A drafted reasons", rule: "(A1b) Form 9A's reasons drafted as numbered paragraphs, chosen, and printed on the form", doesNotApply: onlyFor(["T2", "S3"], "the owner's A1b (23 Dec 2026): Form 9A's reasons are drafted for the person being sued; T2 is the journey story being sued, and S3 the owner's retest B story (27 Dec 2026, night, item 4)") },
  // The owner, 27 Dec 2026, night, items 1 and 4: the filled PDFs themselves, downloaded, screenshotted and read.
  { screen: "Form 7A PDF", rule: "(night 1) the downloaded Form 7A's reasons open their last paragraph with the claim (\"I claim $X\")", doesNotApply: { to: "stories where the person has started or been served", why: "Fill in Form 7A, where its PDF is downloaded, is offered on the step of starting a claim", when: (story) => story.facts?.flow !== "v2" || story.facts?.start !== "nothing-filed" } },
  { screen: "Form 7A PDF", rule: "(night 1) with more than one defendant, the downloaded Form 7A's reasons say \"the defendants\", never \"the defendant\"", doesNotApply: { to: "every story but one suing more than one party on page 1 (answers.parties, L-1)", why: "the owner's L-1 sues TEST Mike Doyle and TEST Brightline Renovations; a story suing one party has no \"the defendants\"", when: (story) => story.facts?.flow !== "v2" || story.facts?.start !== "nothing-filed" || story.facts?.parties !== true } },
  { screen: "Form 7A PDF", rule: "(late night 1) the downloaded Form 7A ticks \"the Courts of Justice Act\" from October 1, 2026, and its reasons end \"I claim $4,500.00.\"", doesNotApply: onlyFor(["L-1"], "the owner's expected result is L-1's: its \"plus interest\" names no Act, rate or day (27 Dec 2026, late night, decision 1)") },
  // The owner's batch of 28 Dec 2026, item 7: Form 1A as the form requires (Form 7A holds one party on each side).
  { screen: "Form 1A PDF", rule: "(batch 28 Dec, 7) Form 7A comes with Form 1A, and the downloaded Form 1A lists Defendant No. 2, TEST Brightline Renovations, with its address", doesNotApply: onlyFor(["L-1"], "L-1 is the story suing two parties (the owner's batch of 28 Dec 2026, item 7)") },
  { screen: "Form 9A PDF", rule: "(night 4) the downloaded Form 9A prints the plaintiff's claim as the plaintiff's (\"The plaintiff claims $X\")", doesNotApply: onlyFor(["S3"], "retest B item 2 is S3's (the owner, 27 Dec 2026, night, item 4)") },
  { screen: "Form 9A PDF", rule: "(night 4) the downloaded Form 9A says the person owes nothing once", doesNotApply: onlyFor(["S3"], "retest B item 2 is S3's (the owner, 27 Dec 2026, night, item 4)") },
  { screen: "Check my case file", rule: "(night 4) \"Check my case file\" shows what it found after running", doesNotApply: onlyFor(["S3", "L-1"], "the owner named S3 (retest B item 5) and L-1; each check is a model call") },
  { screen: "Case strategy", rule: "(night 4) case strategy: no sentence or heading cut mid-word", doesNotApply: onlyFor(["S3", "L-1"], "the owner named S3 (retest B item 6) and L-1; each strategy is a model call") },
  { screen: "Case strategy", rule: "(night 4) case strategy: its references numbered in order, none repeated", doesNotApply: onlyFor(["S3", "L-1"], "the owner named S3 (retest B item 6) and L-1; each strategy is a model call") },
  { screen: "Form 13A from my case", rule: "(T4-4) Form 13A lists the witness T4's story names", doesNotApply: onlyFor(["T4"], "the owner's item 4: T4's Form 13A lists TEST Ravi Mehta") },
  { screen: "Court office: ", screenStartsWith: true, rule: "(B1) one court office on every form", doesNotApply: onlyFor(["T2"], "the owner's round names T2's Forms 10A and 13A") },
  { screen: "Case file page", rule: "(D1) after \"Yes, this is right\"", doesNotApply: { to: "every story but T1 and T2", why: "only T1 and T2 have a story event day in the answer key", when: (story) => story.facts?.flow !== "v2" || !story.facts?.eventDay } },
  { screen: "Case file page", rule: "(D2) every fact line the case page lists is on the Case file", doesNotApply: TWO_PAGES },
  { screen: "Case file page", rule: "(D2) the fee is one short line each", doesNotApply: TWO_PAGES },
  { screen: "Case file page", rule: "(P) the saved story is shown" },
  { screen: "Case file page", rule: "(P) every amount the case page shows" },
  { screen: "Communication log", rule: "(C4) a Communication log entry is added", doesNotApply: { to: "every story but T1", why: "T1 is the story that adds a log entry (addsLogEntry)", when: (story) => story.facts?.flow !== "v2" || !story.facts?.addsLog } },
  { screen: "Case file page", rule: "(C4) the Communication log entry is in the Case file", doesNotApply: { to: "every story but T1", why: "T1 is the story that adds a log entry", when: (story) => story.facts?.flow !== "v2" || !story.facts?.addsLog } },
  { screen: PAGE_TWO, rule: "(story contacts) the story's three texts are ticked as contacts on page 2", doesNotApply: onlyFor(["L-1"], "L-1's story texts the other side on three named days (\"I texted him on October 2, October 8 and October 15\"); option A of the owner's 27 Dec decisions") },
  // The site owner, 28 Dec 2026, decision (b): the other side's reply is a contact, received, by the method of the message it answers.
  { screen: PAGE_TWO, rule: "(28 Dec, b) the other side's October 8 reply is ticked as a contact, \"Received by text message\"", doesNotApply: onlyFor(["L-1"], "L-1's story: \"He replied once, on October 8\" (the owner's decision (b), 28 Dec 2026)") },
  { screen: "Case file page", rule: "(28 Dec, b) the other side's October 8 reply is in the Case file's Communication log, received by text message", doesNotApply: onlyFor(["L-1"], "L-1's October 8 reply, ticked on page 2, is saved as a log entry by \"Yes, this is right\" (decision (b))") },
  { screen: "Case file page", rule: "(story contacts) the story's three texts are in the Case file's Communication log", doesNotApply: onlyFor(["L-1"], "L-1's three texts, ticked on page 2, are saved as log entries by \"Yes, this is right\"; option A of the owner's 27 Dec decisions") },
  { screen: "Timeline", rule: "(C4) the story's events are on the Timeline", doesNotApply: { to: "every story but T1 and T2", why: "only T1 and T2 have a story event day in the answer key", when: (story) => story.facts?.flow !== "v2" || !story.facts?.eventDay } },
  { screen: "Timeline", rule: "(C4) the Communication log entry is on the Timeline", doesNotApply: { to: "every story but T1", why: "T1 is the story that adds a log entry", when: (story) => story.facts?.flow !== "v2" || !story.facts?.addsLog } },
  { screen: "Timeline", rule: "(C4) \"What you have recorded\" is in date order", doesNotApply: { to: "every story but T1", why: "T1 is the story that adds a log entry", when: (story) => story.facts?.flow !== "v2" || !story.facts?.addsLog } },
  { screen: "Case file page", rule: "(D) one deadline on every page" },
  { screen: "Case file page", rule: "(E7) the chosen court office's address is on the Case file", doesNotApply: onlyForAndFresh(SPEC_SET, "T1 and T3 choose where to file on page 1 (H2), T2 chooses where its claim was filed (C3), and the other stories of the build spec's set and a fresh story name their office (the story block's office; paid run 51358604576: F-2 named Sudbury and the row ran)") },
  { screen: "Case file page", rule: "(E3) the business name is on page 2, the case page and the Case file", doesNotApply: { to: "every story but T2 and the stories marked to type the person's own details", why: "no other story types a business name", when: (story) => story.id !== "T2" && !story.facts?.ownDetails } },
  { screen: "Next step after a reload", rule: "(i) kept" },
  { screen: "Case page after a reload", rule: "(h) checklist kept after a reload", doesNotApply: TWO_PAGES },
  { screen: "Drafts: each kind opened", rule: "(D) every draft kind opens" },
  { screen: "Drafts: what each is made of", screenStartsWith: true, rule: "(A2) the drafts are made from the record" },
  { screen: "Drafts offered: ", screenStartsWith: true, rule: "(A3) the drafts for the person's side and step" },
  { screen: "Drafts: the court office and claim number parts", rule: "(A4) the Form 7A draft has its court office part, the Form 10A draft its claim number", doesNotApply: onlyFor(["T1", "T2"], "the owner's A4 is T1's Form 7A draft and T2's Form 10A draft") },
  { screen: "Drafts: the affidavit outline's statements", rule: "(A2) the affidavit outline states each dated exhibit and runs no headline into its words" },
  { screen: "Same account as story ", screenStartsWith: true, rule: "(k) nothing from another case", doesNotApply: { to: "every story but the second of a two-story run (8b after 8)", why: "only a second case in the same account can carry anything over", when: (story) => !story.facts?.secondInGroup } },
  { screen: "The run", rule: "finished" },
  { screen: "The plan", rule: "(plan) every row is on JOURNEY_ROWS" },
];
