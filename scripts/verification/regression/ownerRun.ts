/**
 * THE OWNER'S REGRESSION RUN (site owner, 29 Dec 2026): every line of docs/status/owner-regression-list.md, reached by the
 * clicks a person makes on the site, on the owner's own stories (their text read from the saved fixtures of his cases).
 *
 * What is the owner's and what is Lane B's:
 *   - the lines, their pass conditions and the story texts are his (the list; scripts/verification/fixtures/saved-readings);
 *   - the clicks he gave are kept (R43 one press, R57 page-1 answers, R71 "No" to the letter question, R74/R79 his 8 files);
 *   - every other click is Lane B's reconstruction of the path a person takes on today's site, not a recording of his: the
 *     list gives the screen and step, not his click order. Where his screenshots show a different order, this file follows them.
 * Page 1's questions come from the reading: the ones a line names get the owner's answer; any other gets "I'm not sure", and the
 * screenshot before the answers shows what was asked (each story's "-p1q" step).
 * M-1, S3 and the defamation story (R82) type his 29 Dec texts word for word from the list ("paste exactly"), and his answers
 * "when asked" are given only when page 1 asks them. T5, L-1 and T4 type the saved fixtures of his cases.
 */
import type { Action, AnswerRule, RunFile, Step, Target } from "./lines";

const id = (testid: string, attr?: Record<string, string>, extra: Partial<{ nth: number; within: Target }> = {}): Target => ({ testid, ...(attr ? { attr } : {}), ...extra });
const button = (name: string, exact = false): Target => ({ role: "button", name, exact });
/**
 * A case tab, pressed, and waited for until it is the current one (`aria-current="page"`, layout.tsx). The run of 30 Dec checked
 * for "Loading…" before the tab's page had begun to change, so the picture caught the next page opening ("Opening your
 * case…"), or the previous tab (T5's Timeline showed the Overview).
 */
const tab = (name: "overview" | "timeline" | "documents" | "forms" | "drafts" | "case-file"): Action[] => [
  { click: id(`case-tab-${name}`) },
  { waitFor: { ...id(`case-tab-${name}`, { "aria-current": "page" }), timeoutSeconds: 60 } },
];
const NOT_SURE: Action = { click: button("I'm not sure") };
/** Any question no rule names: "I'm not sure", as the live runs answer it; the screenshot before shows the question. */
const OTHERWISE: AnswerRule = { when: ".", do: [NOT_SURE] };
/** A typed answer, in the question's own box (`flow-answer-<id>`), when it has one. */
const typed = (text: string): Action[] => [{ type: { into: { testidStart: "flow-answer-" }, text, ifShownSeconds: 2 } }];

interface Start {
  /** The start questions, clicked as shown. */
  situation: Action[];
  city: string;
  /** The saved story's id. */
  story: string;
  /** Page 1 answers by rule (the owner's, where a line gives them), then OTHERWISE. */
  answers: AnswerRule[];
  /** The Parties step, typed as the owner typed it (L-1). */
  parties?: Action[];
  /** Lines each page-1/page-2 screenshot shows. */
  shows: { first?: string[]; wait?: string[]; card?: string[]; questions?: string[]; parties?: string[]; answered?: string[]; page2?: string[]; confirmed?: string[]; casePage?: string[] };
}

/** From the first screen to the case page: the steps every story shares, in the order a person meets them. */
function pageOneToCasePage(s: string, start: Start): Step[] {
  return [
    // The first screen once it has opened ("Opening your intake…" gone): the run of 30 Dec took it at once and S3 showed only
    // that line, no heading (R20 could not be judged).
    { id: `${s}-p1`, actions: [], shows: start.shows.first ?? [], look: "the first screen, as it opens" },
    { id: `${s}-p1start`, actions: start.situation, shows: [], look: "after the start questions" },
    {
      id: `${s}-p1wait`,
      actions: [
        { type: { into: { label: "City or municipality" }, text: start.city } },
        { type: { into: { label: "Your story", exact: true }, story: start.story } },
        { click: id("read-story") },
        { clickIfShown: id("acknowledgement-checkbox", undefined, { within: id("home-notice") }) },
        { clickIfShown: id("acknowledgement-continue", undefined, { within: id("home-notice") }) },
      ],
      shows: start.shows.wait ?? [],
      look: "the reading wait screen",
      shotNow: true,
    },
    { id: `${s}-p1card`, actions: [{ waitForAny: { targets: [id("case-understanding"), id("case-questions"), id("reading-stopped")], timeoutSeconds: 270 } }], shows: start.shows.card ?? [], look: "the reading's result" },
    {
      id: `${s}-p1q`,
      actions: [
        { clickIfShown: id("case-understanding-continue-chosen") },
        { clickIfShown: id("case-understanding-continue-suggested"), },
        { waitFor: { ...id("show-my-case-confirm"), timeoutSeconds: 120 } },
      ],
      shows: start.shows.questions ?? [],
      look: "page 1 as it first asks",
    },
    ...(start.parties ? [{ id: `${s}-p1parties`, actions: start.parties, shows: start.shows.parties ?? [], look: "the Parties step as typed" }] : []),
    { id: `${s}-p1done`, actions: [{ answer: { rules: [...start.answers, OTHERWISE] } }], shows: start.shows.answered ?? [], look: "page 1 answered" },
    { id: `${s}-p2`, actions: [{ click: id("show-my-case-confirm") }, { waitFor: { ...id("story-confirm-yes"), timeoutSeconds: 180 } }], shows: start.shows.page2 ?? [], look: "page 2, Your case, together, before Yes" },
    // ONE press of "Yes, this is right" (R19, R43), and the window as it lands: once "Saving…" is gone, never scrolled by the
    // runner. The run of 30 Dec took it at the press, and all four stories showed "Saving…", which is not where it lands.
    { id: `${s}-p2yes`, actions: [{ click: id("story-confirm-yes") }], shows: start.shows.confirmed ?? [], look: "the window right after the one press" },
    { id: `${s}-case`, actions: [{ click: id("together-next-step") }, { waitFor: { ...id("case-tab-overview"), timeoutSeconds: 120 } }], shows: start.shows.casePage ?? [], look: "the case page" },
  ];
}

/** The plaintiff's Form 7A, opened from its line, the reasons drafted and chosen, and the filled PDF downloaded. */
function form7A(s: string, shows: { opened: string[]; drafted: string[]; chosen: string[]; pdf: string[] }, also1A = false): Step[] {
  const opened = id("forms-tab-filled", { "data-form": "small-claims/7A" });
  return [
    { id: `${s}-7A`, actions: [{ click: id("form-line-open", undefined, { within: id("form-line", { "data-form": "7A" }) }) }, { waitFor: { ...opened, timeoutSeconds: 30 } }], shows: shows.opened, look: "Form 7A, opened" },
    { id: `${s}-7Adraft`, actions: [{ click: id("reasons-draft-button", undefined, { within: opened }) }, { waitForAny: { targets: [id("reasons-draft-offered"), id("reasons-draft-note")], timeoutSeconds: 150 } }], shows: shows.drafted, look: "after \"Draft the reasons\"" },
    { id: `${s}-7Ause`, actions: [{ clickIfShown: id("reasons-draft-use") }], shows: shows.chosen, look: "after \"Use these reasons\", when offered" },
    { id: `${s}-7Apdf`, actions: [{ download: { button: id("filled-form-download", { "data-form": "small-claims/7A" }), name: "form-7A" } }], shows: shows.pdf, look: "the downloaded Form 7A, page by page" },
    // Form 1A is offered inside Form 7A's own panel ("Download filled Form 1A: <party>", FilledForm.tsx), not as a line of its
    // own: the runs of 30 Dec pressed a 1A line's download that does not exist and stopped L-1 there.
    ...(also1A ? [{ id: `${s}-1Apdf`, actions: [{ download: { button: { ...id("filled-form-1a-download"), within: id("forms-tab-filled", { "data-form": "small-claims/7A" }) }, name: "form-1A" } }] as Action[], shows: ["R66"], look: "Form 1A beside 7A, downloaded" }] : []),
  ];
}

/** The case strategy, built as a person builds it: the wait (R75) and the built panel. */
function strategy(s: string, shows: string[]): Step[] {
  return [
    { id: `${s}-strat-wait`, actions: [...tab("overview"), { click: button("Build my case strategy") }], shows: ["R75"], look: "the strategy's wait", shotNow: true },
    { id: `${s}-strat`, actions: [{ waitFor: { ...id("checked-answer", undefined, { within: id("strategy-panel") }), timeoutSeconds: 200 } }], shows, look: "the built case strategy" },
  ];
}

const caseCheck = (s: string): Step => ({ id: `${s}-check`, actions: [...tab("overview"), { click: button("Check my case file") }, { waitFor: { ...button("Check again"), timeoutSeconds: 120 } }], shows: ["R46"], look: "after \"Check my case file\" ran" });
const affidavit = (s: string, shows: string[]): Step => ({ id: `${s}-affidavit`, actions: [...tab("drafts"), { click: button("Affidavit outline") }, { waitFor: { ...id("draft-editor"), timeoutSeconds: 30 } }], shows, look: "the affidavit outline" });

const plaintiffStart: Action[] = [
  { clickIfShown: id("situation-option", { "data-value": "starting" }) },
  { clickIfShown: id("situation-option", { "data-value": "nothing" }) },
  { clickIfShown: id("situation-option", { "data-value": "small-claims" }) },
];
const courtOffice: AnswerRule = { when: "court office will you file", do: [{ click: id("court-office-choose") }] };

/* ---------------------------------------------------------------- T5: Sophie v. TEST Rideau Auto Care Inc. (suing) */
const T5: Step[] = [
  ...pageOneToCasePage("T5", {
    situation: plaintiffStart, city: "Ottawa", story: "T5", answers: [courtOffice],
    shows: { first: ["R20"], wait: ["R22", "R82"], card: ["R82"], questions: ["R4", "R5", "R21"], page2: ["R5", "R11", "R12", "R24", "R25", "R27"], confirmed: ["R19"], casePage: ["R9", "R10", "R40", "R41", "R94"] },
  }),
  { id: "T5-deadline", actions: [{ click: button("Count my deadline") }], shows: ["R9", "R23"], look: "Count my deadline, its working" },
  { id: "T5-overview", actions: [...tab("overview")], shows: ["R11", "R89"], look: "the Overview's values" },
  { id: "T5-timeline", actions: [...tab("timeline")], shows: ["R8", "R12", "R24"], look: "the Timeline" },
  { id: "T5-documents", actions: [...tab("documents")], shows: ["R13", "R40", "R41"], look: "the Documents page" },
  { id: "T5-forms", actions: [...tab("forms"), { waitFor: { ...id("forms-for-next-step"), timeoutSeconds: 60 } }], shows: ["R14", "R15", "R16", "R94"], look: "the Forms tab" },
  ...form7A("T5", { opened: ["R15", "R16"], drafted: ["R3", "R7", "R17", "R30"], chosen: ["R1", "R3", "R17"], pdf: ["R1", "R2", "R15"] }),
  affidavit("T5", ["R18", "R17"]),
  { id: "T5-casefile", actions: [...tab("case-file")], shows: ["R11", "R25", "R94"], look: "the Case file" },
  ...strategy("T5", ["R6", "R47"]),
  // R26 is the one line the owner saw after a reload: the story's last step, so it changes nothing after it. The picture waits
  // for "Loading…" to go (up to the settle limit): one that never goes is R26's failure, named in the step's note.
  { id: "T5-reload", actions: [...tab("overview"), { reload: true }], shows: ["R26"], look: "the case page after a reload" },
];

/* ---------------------------------------------------------------- T4: the fence */
const T4: Step[] = [
  ...pageOneToCasePage("T4", {
    situation: plaintiffStart, city: "Ottawa", story: "T4", answers: [courtOffice],
    shows: { wait: ["R82"], card: ["R82"], page2: ["R24", "R27"], confirmed: ["R19"] },
  }),
  { id: "T4-timeline", actions: [...tab("timeline")], shows: ["R24"], look: "the Timeline's same-day text" },
];

/* ---------------------------------------------------------------- S3: Daniel v. TEST Paula Grant (being sued) */
const S3: Step[] = [
  ...pageOneToCasePage("S3", {
    situation: [
      { clickIfShown: id("situation-option", { "data-value": "served" }) },
      { clickIfShown: id("situation-option", { "data-value": "small-claims" }) },
      { clickIfShown: id("situation-paper", { "data-value": "small-claims-7A" }) },
      // The court, if it is asked after the papers rather than before.
      { clickIfShown: id("situation-option", { "data-value": "small-claims" }) },
      { clickIfShown: id("situation-option", { "data-value": "just-served" }) },
      // No day here (#1023, owner's item 9): page 1 asks "What day did you get the papers?" under the story, only when the
      // story does not give it. Daniel's does (November 2, 2026), so R56 fails if it is asked; the answer rule below still
      // types his day so the run goes on.
    ],
    city: "Hamilton", story: "list:DANIEL",
    // The owner's answers for Daniel, 29 Dec ("answers when asked").
    answers: [
      { when: "claim of your own", do: [{ click: button("No", true) }] },
      // SERVED_DAY_QUESTION (flowCopy.ts): "What day did you get the papers?"
      { when: "get the papers|got the papers|handed|were you served|received the claim", do: typed("November 2, 2026") },
      { when: "date is on it|issued|dated", do: typed("October 26, 2026") },
      { when: "owe", do: [{ clickIfShown: { ...button("Nothing", true), seconds: 1 } }, ...typed("Nothing")] },
      { when: "evidence|proof", do: typed("Sam Patel's report of June 2, 2026, the wind warning of Aug 14, 2026, photos of the tree") },
      { when: "want|asking for", do: typed("I want the claim dismissed.") },
    ],
    shows: {
      first: ["R20", "R56"], wait: ["R22", "R82"], card: ["R82"], questions: ["R36", "R37", "R38", "R56", "R86"],
      page2: ["R11", "R33", "R34", "R45", "R50"], confirmed: ["R19", "R43"], casePage: ["R31", "R32", "R35", "R42", "R51"],
    },
  }),
  { id: "S3-openstep", actions: [{ click: button("Open this step") }], shows: ["R23", "R31", "R48", "R97"], look: "after \"Open this step\"" },
  { id: "S3-deadline", actions: [{ clickIfShown: button("Count my deadline") }], shows: ["R23"], look: "Count my deadline after Open this step" },
  { id: "S3-overview", actions: [...tab("overview")], shows: ["R11", "R31", "R49", "R52", "R89", "R97"], look: "the Overview" },
  { id: "S3-timeline", actions: [...tab("timeline")], shows: ["R31", "R45", "R97"], look: "the Timeline" },
  { id: "S3-documents", actions: [...tab("documents")], shows: ["R40", "R41", "R49", "R53"], look: "the Documents page" },
  { id: "S3-forms", actions: [...tab("forms"), { waitFor: { ...id("forms-for-next-step"), timeoutSeconds: 60 } }], shows: ["R34", "R94"], look: "the Forms tab header" },
  { id: "S3-9A", actions: [{ click: id("form-line-open", undefined, { within: id("form-line", { "data-form": "9A" }) }) }, { waitFor: { ...id("forms-tab-filled", { "data-form": "small-claims/9A" }), timeoutSeconds: 30 } }], shows: ["R17"], look: "Form 9A, opened" },
  { id: "S3-9Adraft", actions: [{ click: id("reasons-draft-button", undefined, { within: id("forms-tab-filled", { "data-form": "small-claims/9A" }) }) }, { waitForAny: { targets: [id("reasons-draft-offered"), id("reasons-draft-note")], timeoutSeconds: 150 } }], shows: ["R7", "R17", "R29", "R30", "R44"], look: "after \"Draft the reasons\" on 9A" },
  { id: "S3-9Ause", actions: [{ clickIfShown: id("reasons-draft-use") }], shows: ["R1", "R29", "R44"], look: "after \"Use these reasons\"" },
  { id: "S3-9Apdf", actions: [{ download: { button: id("filled-form-download", { "data-form": "small-claims/9A" }), name: "form-9A" } }], shows: ["R1", "R28", "R29", "R55"], look: "the downloaded Form 9A, page by page" },
  affidavit("S3", ["R39", "R17"]),
  { id: "S3-defence", actions: [...tab("drafts"), { clickIfShown: button("Defence") }, { clickIfShown: { ...id("draft-editor"), seconds: 30 } }], shows: ["R39"], look: "the Defence draft" },
  { id: "S3-casefile", actions: [...tab("case-file")], shows: ["R11", "R31", "R54", "R94", "R97"], look: "the Case file" },
  caseCheck("S3"),
  ...strategy("S3", ["R47", "R93", "R95"]),
  { id: "S3-dashboard", actions: [{ click: { role: "link", name: "All my cases" } }, { waitFor: { text: "Your case with", timeoutSeconds: 60 } }], shows: ["R68"], look: "the dashboard, newest first" },
];

/* ---------------------------------------------------------------- L-1: TEST Laura Bennett v. TEST Mike Doyle and TEST Brightline Renovations */
const other = (n: number): Target => id("parties-party", { "data-party": "other" }, { nth: n });
const L1: Step[] = [
  ...pageOneToCasePage("L-1", {
    situation: plaintiffStart, city: "Ottawa", story: "L-1",
    // The owner's L-1 page-1 answers (F2 2026-12-27T23:16:34): sue both; Brightline incorporated "I don't know"; Defendant 1's
    // address, province and phone (owner, 28 Dec: "Fix the L-1 test gap (defendants' province and phone)"); Defendant 2 "Same
    // address as Defendant 1".
    parties: [
      // Only when the reading found both defendants: the run of 30 Dec read one (TEST Mike Doyle) on its second pass, and a
      // hard click stopped the story there; R57 is then seen failing on the screens that follow.
      { clickIfShown: id("parties-against-both") },
      { clickIfShown: id("parties-incorporated-unknown") },
      { type: { into: id("parties-input-street", undefined, { within: other(0) }), text: "310 TEST Industrial Avenue, Unit 4" } },
      { type: { into: id("parties-input-city", undefined, { within: other(0) }), text: "Ottawa" } },
      { choose: { from: id("parties-input-province", undefined, { within: other(0) }), option: "Ontario" } },
      { type: { into: id("parties-input-postalCode", undefined, { within: other(0) }), text: "K1G 0Z4" } },
      { clickIfShown: id("parties-optional-open", { "data-group": "contact" }, { within: other(0) }) },
      { type: { into: id("parties-input-phone", undefined, { within: other(0) }), text: "613-555-0193" } },
      { clickIfShown: id("parties-same-address", undefined, { within: other(1) }) },
      { type: { into: id("parties-input-postalCode", undefined, { within: id("parties-party", { "data-party": "you" }) }), text: "K2K 1R3" } },
    ],
    answers: [
      courtOffice,
      // R71: the owner's "No" to the letter question. A yes-no row is a drop-down (CaseQuestions.tsx choose(FLOW_YES_NO)); the
      // run of 30 Dec timed out pressing a "No" button that row no longer has (step 56, FAIL could not run).
      { when: "letter say you were cancelling", do: [{ choose: { from: { testidStart: "flow-answer-" }, option: "No" } }] },
    ],
    shows: { wait: ["R82"], card: ["R82"], questions: ["R57", "R84", "R86", "R88"], parties: ["R85"], answered: ["R57", "R65", "R88"], page2: ["R57", "R62", "R63", "R65", "R67", "R86"], confirmed: ["R19"], casePage: ["R57", "R60", "R61", "R62", "R64", "R65", "R71", "R90", "R94"] },
  }),
  { id: "L-1-deadline", actions: [{ click: button("Count my deadline") }], shows: ["R60"], look: "Count my deadline and Work out your dates" },
  { id: "L-1-overview", actions: [...tab("overview")], shows: ["R57", "R61", "R64", "R71", "R86", "R88", "R89", "R90", "R96"], look: "the Overview" },
  { id: "L-1-forms", actions: [...tab("forms"), { waitFor: { ...id("forms-for-next-step"), timeoutSeconds: 60 } }], shows: ["R57", "R61", "R94"], look: "the Forms tab" },
  ...form7A("L-1", { opened: ["R57"], drafted: ["R7", "R30", "R59", "R71", "R91", "R92"], chosen: ["R59", "R91", "R92"], pdf: ["R2", "R57", "R58", "R66", "R91", "R92"] }, true),
  { id: "L-1-documents", actions: [...tab("documents")], shows: ["R88", "R96"], look: "the Documents page, the Nov 10 letter" },
  { id: "L-1-drafts", actions: [...tab("drafts")], shows: ["R88"], look: "the Drafts tab" },
  { id: "L-1-casefile", actions: [...tab("case-file")], shows: ["R57", "R61", "R67", "R71", "R88", "R94"], look: "the Case file and its Communication log" },
  { id: "L-1-timeline", actions: [...tab("timeline")], shows: ["R61"], look: "the Timeline's title" },
  ...strategy("L-1", ["R47", "R71", "R88", "R93", "R95"]),
  { id: "L-1-dashboard", actions: [{ click: { role: "link", name: "All my cases" } }, { waitFor: { text: "Your case with", timeoutSeconds: 60 } }], shows: ["R61", "R68"], look: "the dashboard" },
];

/* ---------------------------------------------------------------- M-1: TEST Priya Nair v. TEST Rideau Movers Inc. */
const PRIYA = [
  "01 Written estimate Aug 20 2026.pdf",
  "02 Final invoice Sep 12 2026.pdf",
  "03 Emails Sep 14 to Sep 22 2026.pdf",
  "04 Repair quote Sep 25 2026.pdf",
  "05 TV replacement receipt Oct 2 2026.pdf",
  "06 Demand letter and registered mail receipt Nov 2 2026.pdf",
  "07 Photo TV screen cracked Sep 13 2026.jpg",
  "08 Photo dresser leg and top Sep 13 2026.jpg",
];
const M1: Step[] = [
  ...pageOneToCasePage("M-1", {
    situation: plaintiffStart, city: "Ottawa", story: "list:PRIYA",
    // Her address for service for the company, where the Parties step asks it (the owner's answer, 29 Dec).
    parties: [
      { type: { into: id("parties-input-street", undefined, { within: other(0) }), text: "2250 TEST Walkley Road, Unit 6", ifShownSeconds: 5 } },
      { type: { into: id("parties-input-city", undefined, { within: other(0) }), text: "Ottawa", ifShownSeconds: 2 } },
      { type: { into: id("parties-input-postalCode", undefined, { within: other(0) }), text: "K1G 3T4", ifShownSeconds: 2 } },
    ],
    // The owner's answers for Priya, 29 Dec ("answers when asked"), then R70's Yes to the estimate question.
    answers: [
      courtOffice,
      { when: "(company|business|Rideau|their|other side|defendant|serv).*address|address.*(company|business|Rideau|their|other side|defendant|serv)", do: typed("2250 TEST Walkley Road, Unit 6, Ottawa, Ontario K1G 3T4") },
      { when: "\\bTV\\b|television|replace", do: typed("$899.99") },
      { when: "interest", do: [{ clickIfShown: { testidStart: "flow-use-offer-", seconds: 2 } }] },
      { when: "charged more|more than the estimate", do: [{ click: button("Yes", true) }] },
      { when: "agreement|contract|signed", do: [{ clickIfShown: { ...button("Yes", true), seconds: 1 } }, ...typed("written estimate E-4471 of Aug 20, 2026, signed by both")] },
      // R70: the estimate question, answered Yes (the story's written estimate of $1,850).
      { when: "estimate", do: [{ click: button("Yes", true) }] },
    ],
    shows: { wait: ["R82"], card: ["R82"], questions: ["R69", "R70", "R77", "R86"], parties: ["R86"], answered: ["R86"], page2: ["R12", "R72", "R73", "R78", "R86", "R87"], confirmed: ["R19"], casePage: ["R70", "R71", "R80", "R94"] },
  }),
  { id: "M-1-deadline", actions: [{ click: button("Count my deadline") }], shows: ["R80"], look: "Count my deadline for Priya" },
  // The owner's 8 files, through the Documents page's upload card.
  { id: "M-1-upload", actions: [...tab("documents"), { upload: { into: id("evidence-upload"), dir: "priya", files: PRIYA } }, { waitFor: { text: PRIYA[7], timeoutSeconds: 180 } }], shows: [], look: "the 8 files uploading" },
  { id: "M-1-documents", actions: [...tab("documents")], shows: ["R72", "R73", "R74"], look: "each document's type" },
  { id: "M-1-checklist", actions: [...tab("overview")], shows: ["R70", "R71", "R79", "R89"], look: "the evidence checklist with the uploads" },
  { id: "M-1-timeline", actions: [...tab("timeline")], shows: ["R12", "R76"], look: "the Timeline" },
  { id: "M-1-casefile", actions: [...tab("case-file")], shows: ["R76", "R81", "R94"], look: "the Case file's Communication log" },
  { id: "M-1-forms", actions: [...tab("forms"), { waitFor: { ...id("forms-for-next-step"), timeoutSeconds: 60 } }], shows: [], look: "the Forms tab" },
  ...form7A("M-1", { opened: [], drafted: ["R30", "R58"], chosen: ["R58"], pdf: ["R58", "R78"] }),
  ...strategy("M-1", ["R47", "R70", "R71", "R93"]),
];

/* ---------------------------------------------------------------- R82: the owner's fictional defamation story, to the reading */
const DEF: Step[] = [
  ...pageOneToCasePage("DEF", { situation: plaintiffStart, city: "Ottawa", story: "list:DEFAMATION", answers: [], shows: { wait: ["R82", "R93"], card: ["R82", "R93"] } }).slice(0, 4),
  { id: "DEF-p1q", actions: [{ clickIfShown: id("case-understanding-continue-chosen") }, { clickIfShown: id("case-understanding-continue-suggested") }], shows: ["R82", "R93"], look: "after the reading's Continue, what page 1 shows" },
];

export const OWNER_RUN: RunFile = {
  list: "docs/status/owner-regression-list.md",
  afterReload: ["R26"],
  notRun: {
    R83: "needs the owner's own account: the test account is exempt from the AI limits by its id, so a pass on it proves nothing about his",
  },
  stories: [
    { name: "T5", textFrom: "saved story T5 (the owner's live case A, 27 Dec)", start: "/?path=small-claims", steps: T5 },
    { name: "S3", textFrom: "the owner's 29 Dec Daniel text, from the list (DANIEL)", start: "/?path=small-claims", steps: S3 },
    { name: "L-1", textFrom: "saved story L-1 (the owner's L-1 order, 27 Dec)", start: "/?path=small-claims", steps: L1 },
    { name: "M-1", textFrom: "the owner's 29 Dec Priya text, from the list (PRIYA)", start: "/?path=small-claims", steps: M1 },
    { name: "T4", textFrom: "saved story T4", start: "/?path=small-claims", steps: T4 },
    { name: "DEF", textFrom: "the owner's fictional defamation story (R82), from the list (DEFAMATION)", start: "/?path=small-claims", steps: DEF },
  ],
};
