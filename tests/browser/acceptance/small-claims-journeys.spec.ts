/**
 * THE SHARED ACCEPTANCE SCRIPT, EXECUTABLE (site owner, 27 Nov 2026, item J).
 *
 * What it checks: each Small Claims story in docs/acceptance/small-claims-journeys.md (its `json` blocks are read from
 * that file, so the doc and this test can never disagree; only the site owner changes them), followed the way the Chrome
 * tester follows it, signed in with a staging test account and the real AI the site uses. On every screen, once it has
 * settled, it reads the VISIBLE text and applies the doc's rules: (b) no question or card asks a fact the story states;
 * (c) no string the story or every story forbids; (d) the Form 7A checklist's "N of M still to add" matches the items
 * shown; (e) no console error or unhandled rejection; (f) no sentence of 60+ characters and no source citation twice on
 * one screen; (g) a value labelled "From your story" / "Confirmed from the story" is something the story says; (h) "I
 * have this" / "I don't have this" take each Form 7A item off the list; (i) every answer given is kept on the review,
 * the case page and after a reload; (j) each of three notices at most once on a screen (footer excluded); (k) stories 8
 * and 8b run in ONE account, and the second never asks the person's own details the first asked; (l) checklist items the
 * story covers are not "still to add"; (m) "Show my next step" reaches the overview within 20 seconds. A screenshot per
 * step (T<story>-<nn>.png), every screen's visible text (screens-<story>.json, re-checked offline by reevaluate.ts) and the
 * PASS/FAIL table (table-<story>.md) are saved as artifacts.
 *
 * What failure it exists to catch: a test that says "fixed" while the person's screen still shows the problem. The
 * browser test of 27 Nov 2026 (147 screenshots) found repeated questions, an invented goal and the "I have this" crash
 * while the suites were green: this script reads what the person reads.
 *
 * Run against a preview: PLAYWRIGHT_BASE_URL=<preview URL> npx playwright test tests/browser/acceptance/
 * (the preview points at staging; realTestSession.ts refuses production). STORIES=7,8 runs only those.
 */
import fs from "node:fs";
import path from "node:path";
import { expect, test, type Locator, type Page, type Request, type TestInfo } from "@playwright/test";
import { STORY_LABEL } from "../../../src/lib/case-system/copy/storyGuidance";
import { STORY_CONFIRM_YES, INTEREST_SUGGESTED, CASE_FILE_DETAIL_LABELS, COURT_OFFICE_TO_FILE, FLOW_ANSWER_LABELS, FORMS_STEPS, PARTY_KIND_WORDS, READING_PROGRESS, READING_STEPS, START_CONFLICT_ASK, TERM_GLOSSARY_LINK, TOGETHER_GROUPS, UNDERSTOOD_EXTRA_LABELS } from "../../../src/lib/case-system/copy/flowCopy";
import { GO_TO_NEXT_STEP } from "../../../src/lib/case-system/copy/caseWords";
import { pagesHtml, readPdf } from "../harness/pdfPages";
import { smallClaimsOfficeOf } from "../../../src/lib/case-system/caseFile/courtCity";
import { ACK_EVEN_IF_REFUSED, SEXUAL_MISCONDUCT_AND_ASSAULT_SENTENCES } from "../../../src/lib/case-system/stage-map/limitationSentences";
import termExplanations from "../../../src/lib/content-library/glossary/termExplanations.generated.json";
import { groundsGroups } from "../../../src/lib/case-system/intake/claimGrounds";
import { JUDGMENT_AND_ENFORCEMENT, SOON_AHEAD } from "../../../src/lib/case-system/stage-map/stepsInOrder";
import { formatForCourt, formatForPerson, todayInOntario } from "../../../src/lib/case-system/dates";
import { authenticateRealTestUser } from "../harness/intakeDriver";
import { deleteHarnessUser } from "../harness/realTestSession";
import { isProdRun, signInProdTestAccount } from "../harness/prodTestAccount";
import { autoAnswerSituation, HOME_NOTICE_BY_SPEC, startAnswersOf } from "../harness/situation";
import { recordInitialUnknowns, tickIfAsked } from "../harness/intakeReview";
import { chooseOffers } from "../harness/offers";
import { factsAskedTwice, factsOfAsk, recordAsks } from "../harness/askOnce";
import { CHANGE_ADDRESS, JOURNEY_ROWS, PAGE_TWO } from "./journeyRows";
import { cannotRun, doesNotApplyTo, isRow, rowsNeverRun, unplannedRows, type StoryOf } from "./rowLedger";
import { deadlineProblems, type DeadlineMarks, answerKey, answersShownProblems, ASKS, checklistOrKindLine, DOC, runStoriesOf, keptProblems, keyFor, loadingAboveContent, kindShownAs, NOT_SURE, offeredValue, carriedFromCaseProblems, OWN_TEST_DETAILS, ownDetailsAsked, prefilledProblems, QUICK_SECONDS, screenRows, STOP_AND_REVIEW, storyGroups, type Given, type Journey, type Route, type Row, type SavedScreen } from "./rules";
import { feeLinesProblems } from "./agreement";
import { PHONE } from "./phone";
import { READING_LAST_WAIT_MS } from "../../../app/_components/usualWait";

/** Phone size (owner, 2 Dec 2026, item 5: "Run every story at a phone screen size as well as desktop"): LIVE_VIEWPORT=phone. The phone
 * itself is set once, for every spec, in playwright.config.ts (tests/browser/acceptance/phone.ts; site owner, 16 Dec 2026). */
test.use({ trace: "off", screenshot: "off", navigationTimeout: 120_000, actionTimeout: 45_000,
  // A protected Vercel preview: the bypass the site owner sets as a secret (never kept in the repository).
  ...(process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? { extraHTTPHeaders: { "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET, "x-vercel-set-bypass-cookie": "true" } } : {}) });


const visible = (page: Page, testId: string, ms: number) => page.getByTestId(testId).first().waitFor({ state: "visible", timeout: ms }).then(() => true, () => false);
const TYPED = "The screenshots and the emails I kept";
/** Page 2's screen name: "Next step" first, so the rules about the next step (rule (u)) read it as the next step. */
/** The answer key's source for the owner's 3.5 wording check (14 Dec 2026), read on the case page as well as page 2. */
const PART_WORDING_SOURCE = "owner-14dec-part-wording";
/** Which Small Claims screens the site under test shows (the same switch its build reads). */
const FLOW = process.env.NEXT_PUBLIC_SC_FLOW_V2 === "on" ? "v2" : "old";
/** Made-up details for the person's own boxes (rule (k)), by the Parties step's detail name. Never real. */

/**
 * THE FORM AND THE FEE, as a page shows them (Round 20, fact "form"/"fee"): the forms and fees of the next-step card, read from the
 * page's own elements. data-fact="form" and data-fact="fee" are on every element that renders one (the one owner is practicalFor);
 * the card's testids are read as well, so the same check can be run against a build that does not have the attributes yet.
 * `scope` limits the read to one section (the Forms tab's "Forms for your next step").
 */
async function practicalFacts(page: Page, scope?: string): Promise<{ forms: string[]; fees: string[] }> {
  return page.evaluate((scopeId) => {
    const root: ParentNode = scopeId ? document.querySelector(`[data-testid="${scopeId}"]`) ?? document.createElement("div") : document;
    const clean = (t: string) => t.replace(/\s+/g, " ").trim();
    // The step's own card only: the own-claim box on page 2 is a second card (its step is the defendant's claim), not the step's forms.
    const own = (n: Element) => !n.closest('[data-testid="results-own-claim"]');
    // The Forms tab lists the step's forms as its lines (form-line, data-fact="form"; fix list of 22 Dec 2026, item 3).
    const formNodes = [...root.querySelectorAll('[data-testid="next-step-practical"] [data-fact="form"], [data-testid="next-step-forms"] > ul > li, [data-testid="form-line"][data-fact="form"]')].filter(own);
    const feeNodes = [...root.querySelectorAll('[data-testid="next-step-practical"] [data-fact="fee"], [data-testid="next-step-fee"] > ul > li')].filter(own);
    const forms = formNodes.map((n) => (clean((n as HTMLElement).innerText).match(/Form\s+([0-9]{1,2}(?:\.[0-9])?[A-Z]?(?:\.[0-9])?)/) ?? [])[1]).filter(Boolean) as string[];
    const fees = feeNodes.map((n) => (clean((n as HTMLElement).innerText).match(/\$\s?[0-9][0-9,]*/) ?? [])[0]).filter(Boolean) as string[];
    return { forms: [...new Set(forms)].sort(), fees: [...new Set(fees)].sort() };
  }, scope ?? null);
}
/**
 * One fact per line (site owner, 15 Dec 2026): the other party's address is never inside an element marked as the other party
 * (data-fact otherParty), and wherever it shows it is on its own "Their address" line (other-party-address-line). T1's page 2
 * held "Jordan Pell", "Is this right?" and "88 Barton Street East, Hamilton" in one line, read as the name.
 */
/**
 * (F7, owner 17 Dec 2026) A legal term on the page, as a person meets it: pressed, its glossary entry's opening shows beside
 * it, word for word (termExplanations.generated.json, from the glossary), with "More in the glossary" to the term's own entry;
 * pressed again, it closes. Counts the terms shown; none on the page is said, not failed (a page may hold no term).
 */
async function termExplainedProblems(page: Page, within?: Locator): Promise<{ count: number; problems: string[] }> {
  const buttons = (within ?? page.locator("body")).getByTestId("term-explained").filter({ visible: true });
  const count = await buttons.count().catch(() => 0);
  if (!count) return { count, problems: [] };
  const first = buttons.first();
  const anchor = (await first.getAttribute("data-term").catch(() => null)) ?? "";
  const entry = Object.values((termExplanations as { explanations: Record<string, { text: string; anchor: string }> }).explanations).find((each) => each.anchor === anchor);
  const problems: string[] = [];
  if (!entry) problems.push(`the term "${anchor}" has no glossary explanation`);
  await first.click().catch(() => problems.push(`the term "${anchor}" could not be pressed`));
  const shown = page.locator(`[data-testid="term-explanation"][data-term="${anchor}"]`).first();
  if (!(await shown.isVisible({ timeout: 5_000 }).catch(() => false))) problems.push(`pressing "${anchor}" showed no explanation`);
  else {
    const text = ((await shown.innerText().catch(() => "")) ?? "").replace(/\s+/g, " ").trim();
    if (entry && !text.startsWith(entry.text)) problems.push(`"${anchor}" shows "${text.slice(0, 120)}", not the glossary's opening`);
    const link = shown.getByRole("link", { name: TERM_GLOSSARY_LINK });
    const href = (await link.getAttribute("href").catch(() => null)) ?? "";
    if (href !== `/glossary#${anchor}`) problems.push(`"${TERM_GLOSSARY_LINK}" goes to "${href || "nowhere"}", not /glossary#${anchor}`);
  }
  await first.click().catch(() => {});
  if (await shown.isVisible().catch(() => false)) problems.push(`pressing "${anchor}" again left its explanation open`);
  return { count, problems };
}

/**
 * (F2) Page 2's checklist groups, read off the page (data-kind, data-responding, each item's data-element), against what the one
 * owner (claimGrounds.ts groundsGroups) gives for that kind, side and list. Null when page 2 has no checklist.
 */
async function groundsShown(page: Page): Promise<{ kind: string; grouped: boolean; problems: string[] } | null> {
  const list = page.getByTestId("results-checklist").first();
  if (!(await list.isVisible().catch(() => false))) return null;
  const kind = (await list.getAttribute("data-kind").catch(() => null)) ?? "";
  const responding = (await list.getAttribute("data-responding").catch(() => null)) === "yes";
  const shown = await list.evaluate((root) =>
    [...root.querySelectorAll('[data-testid^="results-elements-"]')].map((group) => ({
      kind: (group.getAttribute("data-testid") ?? "").replace("results-elements-", ""),
      line: group.querySelector('[data-testid="results-grounds-line"]')?.textContent?.trim() ?? null,
      items: [...group.querySelectorAll('[data-testid="results-element"]')].map((item) => ({ id: item.getAttribute("data-element") ?? "", part: item.querySelector('[data-testid="results-part-of-ground"]') !== null })),
    })),
  ).catch(() => [] as { kind: string; line: string | null; items: { id: string; part: boolean }[] }[]);
  const ids = shown.flatMap((group) => group.items.map((item) => item.id));
  const expected = groundsGroups(kind || null, ids, (each) => each, responding).map((group) => ({
    kind: group.kind,
    line: group.line,
    items: group.items.map((each) => ({ id: each, part: group.parts.includes(each) })),
  }));
  const problems: string[] = [];
  if (JSON.stringify(shown) !== JSON.stringify(expected)) problems.push(`page 2 shows ${JSON.stringify(shown)}; claimGrounds.ts gives ${JSON.stringify(expected)}`);
  if (responding && shown.some((group) => group.line)) problems.push("the person being sued is shown a grounds line");
  return { kind, grouped: shown.some((group) => group.kind === "grounds"), problems };
}

async function addressOwnLineProblems(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const words = (n: Element) => (n.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
    const inName = [...document.querySelectorAll("[data-fact]")].filter((n) => (n.getAttribute("data-fact") ?? "").split(" ").includes("otherParty") && n.querySelector('[data-party-detail="address"]'));
    const loose = [...document.querySelectorAll('[data-party-detail="address"]')].filter((n) => !n.closest('[data-testid="other-party-address-line"]'));
    return [...inName.map((n) => `the other party's line holds their address: "${words(n)}"`), ...loose.map((n) => `their address "${words(n)}" is not on its own line`)];
  }).catch((error) => [`could not read the page: ${(error as Error).message.slice(0, 80)}`]);
}
/** The step's own fee items (data-fact="fee" with data-fee; another step's carry data-other-step), each as its words. */
async function ownStepFeesOn(page: Page, scope = "body"): Promise<string[]> {
  return page.evaluate((root) => [...(document.querySelector(root) ?? document.body).querySelectorAll('[data-fact="fee"][data-fee]')].map((n) => (n.textContent ?? "").replace(/\s+/g, " ").trim()).filter(Boolean), scope).catch(() => []);
}
/** Every fee line the page shows (each element with data-fee: the step's own and another step's, as the own claim's card). */
async function feeLinesOn(page: Page): Promise<string[]> {
  return page.evaluate(() => [...document.querySelectorAll("[data-fee]")].map((n) => (n.textContent ?? "").replace(/\s+/g, " ").trim()).filter(Boolean)).catch(() => []);
}
/**
 * Rule (D)'s reading of one page: every deadline mark under `scope` (data-deadline, data-deadline-id, the "If … is right"
 * line's testid) and whether the page says none can be worked out (the Timeline's and the Case file's empty lines).
 */
async function deadlineMarksOf(page: Page, screen: string, scope?: string): Promise<DeadlineMarks> {
  const found = await page.evaluate((selector) => {
    const roots: ParentNode[] = selector ? [...document.querySelectorAll(selector)] : [document];
    const marks = roots.flatMap((root) => [...root.querySelectorAll("[data-deadline]")]).map((node) => ({ day: node.getAttribute("data-deadline") ?? "", id: node.getAttribute("data-deadline-id"), ifRight: node.getAttribute("data-testid") === "if-right-deadline" }));
    const none = roots.some((root) => root.querySelector('[data-testid="timeline-no-deadlines"], [data-testid="case-file-no-deadlines"]'));
    return { marks, none };
  }, scope ?? null).catch(() => ({ marks: [], none: false }));
  return { screen, shown: found.marks.filter((mark) => mark.day), saysNone: found.none };
}
/** Rule (F): the Forms tab lists the forms and fees of the person's step, the same as page 2 (nothing missing, nothing extra). */
function formsPageProblems(pageTwo: { forms: string[]; fees: string[] }, formsPage: { forms: string[]; fees: string[] }): string[] {
  const out: string[] = [];
  const missingForms = pageTwo.forms.filter((x) => !formsPage.forms.includes(x));
  const extraForms = formsPage.forms.filter((x) => !pageTwo.forms.includes(x));
  const missingFees = pageTwo.fees.filter((x) => !formsPage.fees.includes(x));
  const extraFees = formsPage.fees.filter((x) => !pageTwo.fees.includes(x));
  if (missingForms.length) out.push(`Forms tab lacks Form ${missingForms.join(", ")} that page 2 shows`);
  if (extraForms.length) out.push(`Forms tab lists Form ${extraForms.join(", ")} that page 2 does not`);
  if (missingFees.length) out.push(`Forms tab lacks the fee ${missingFees.join(", ")} that page 2 shows`);
  if (extraFees.length) out.push(`Forms tab shows the fee ${extraFees.join(", ")} that page 2 does not`);
  if (!pageTwo.forms.length && !formsPage.forms.length) out.push("neither page 2 nor the Forms tab names a form");
  return out;
}
/**
 * (item 3, fix list of 22 Dec 2026) The Forms tab: one line per form ("Form 7A: Plaintiff's Claim, 25 boxes filled, 3 to fill
 * by hand" + Open), each form once, one open at a time: two lines opened one after the other leave one open. Closes it again.
 */
async function formLineProblems(page: Page): Promise<string[]> {
  const lines = page.locator('[data-testid="forms-step-by-step"] [data-testid="form-line"]:visible');
  const words = (await lines.locator('[data-testid="form-line-words"]').allInnerTexts().catch(() => [] as string[])).map((text) => text.replace(/\s+/g, " ").trim());
  const numbers = await lines.evaluateAll((items) => items.map((item) => item.getAttribute("data-form") ?? "")).catch(() => [] as string[]);
  const problems: string[] = [];
  if (!words.length) return [cannotRun("the Forms tab shows no form line")];
  for (const line of words) if (!/^Form [0-9A-Z.]+(?:: [^,]+(?:, [^,]+)*?)?(?:, \d+ box(?:es)? filled, \d+ to fill by hand)?$/.test(line)) problems.push(`a line reads "${line.slice(0, 120)}"`);
  const twice = numbers.filter((number, index) => numbers.indexOf(number) !== index);
  if (twice.length) problems.push(`Form ${[...new Set(twice)].join(", ")} has more than one line`);
  if (numbers.length >= 2) {
    await lines.nth(0).getByTestId("form-line-open").click().catch(() => {});
    await lines.nth(1).getByTestId("form-line-open").click().catch(() => {});
    const open = await page.locator('[data-testid="form-line-opened"]:visible').count();
    if (open !== 1) problems.push(`${open} forms open after opening two lines one after the other`);
    await lines.nth(1).getByTestId("form-line-open").click().catch(() => {});
  }
  return problems;
}

class Run {
  rows: Row[] = [];
  console: string[] = [];
  screens: SavedScreen[] = [];
  given: Given[] = [];
  /** The answers this story gave on page 1, stamped on the recorder's clock (askOnce.ts `now`): the harness knows what it answered; the recorder only sees asks. */
  answers: { kind: "answer"; surface: string; id: string; screen: string; text: string; at: number }[] = [];
  /** What the stateful rules saw, kept with the screens (run-<story>.json) so they too are re-checked offline. */
  seen: { readSeconds?: number; caseReads?: { atSeconds: number; status: number; skipped: string | null; events: string[] | null; side: string | null }[]; gaps?: { point: string; kinds: string[]; side: string }[]; reading?: { stated: { fact: string; value: string; quote: string }[]; missing: string[]; full?: unknown }; nextSeconds?: number; pressSeconds?: number[]; stillToAdd?: string[]; checklist?: string; startedAt: number; endedAt?: number } = { startedAt: Date.now() };
  n = 0;
  /** When each page was captured, on the recorder's clock (askOnce.ts `now`): the agreement check puts each asked-again question on the page captured right after it. */
  marks: { screen: string; at: number }[] = [];
  /** Every call that saves or reads the case (item D): what it was, its status or error, and how long it took. */
  saves: { at: number; method: string; url: string; status: number | string; ms: number }[] = [];
  constructor(readonly page: Page, readonly journey: Journey, readonly info: TestInfo) {
    const started = new Map<object, number>();
    const SAVE = /\/api\/cases\/|\/rest\/v1\/cases\b|\/api\/intake\/|\/api\/case\//;
    page.on("request", (request) => { if (SAVE.test(request.url())) started.set(request, Date.now()); });
    const done = (request: Request, status: number | string) => {
      const at = started.get(request);
      if (at === undefined) return;
      started.delete(request);
      this.saves.push({ at, method: request.method(), url: request.url().replace(/^https?:\/\/[^/]+/, "").replace(/\?.*$/, ""), status, ms: Date.now() - at });
    };
    page.on("requestfinished", async (request) => done(request, (await request.response().catch(() => null))?.status() ?? "no response"));
    page.on("requestfailed", (request) => done(request, request.failure()?.errorText ?? "failed"));
    page.on("console", (m) => { if (m.type() === "error") this.console.push(m.text().replace(/\s+/g, " ").slice(0, 240)); });
    page.on("pageerror", (e) => this.console.push(`unhandled: ${e.message.slice(0, 240)}`));
    // The reading's library gaps (owner, 2 Dec 2026): the points it needed that no checked entry covers, with the kind and side.
    page.on("response", async (response) => {
      if (!/\/api\/case\/understand\b/.test(response.url())) return;
      const understanding = ((await response.json().catch(() => null)) as { understanding?: { gaps?: unknown; kinds?: unknown; side?: unknown } } | null)?.understanding;
      const gaps = Array.isArray(understanding?.gaps) ? (understanding!.gaps as unknown[]).filter((gap): gap is string => typeof gap === "string") : [];
      if (gaps.length) this.seen.gaps = gaps.map((point) => ({ point, kinds: Array.isArray(understanding?.kinds) ? (understanding!.kinds as string[]) : [], side: String(understanding?.side ?? "") }));
    });
    // What the case reader answered (owner, 3 Dec 2026: "make sure all your checks can see what a user can see with the
    // responses"): each /api/case/read answer's events, side, or why it skipped, kept with the run. Story 11's page 2
    // showed no step after a read that answered 200, and the run could not say whether the reader found nothing.
    page.on("response", async (response) => {
      if (!/\/api\/case\/read\b/.test(response.url())) return;
      const body = (await response.json().catch(() => null)) as { picture?: { events?: { value?: unknown }[]; side?: { value?: unknown } | null } | null; skipped?: unknown } | null;
      (this.seen.caseReads ??= []).push({
        atSeconds: Math.round((Date.now() - this.seen.startedAt) / 100) / 10,
        status: response.status(),
        skipped: typeof body?.skipped === "string" ? body.skipped : null,
        events: Array.isArray(body?.picture?.events) ? body!.picture!.events!.map((event) => String(event?.value ?? "")) : null,
        side: body?.picture?.side?.value ? String(body.picture.side.value) : null,
      });
    });
    // What the reading returned (owner, 2 Dec 2026: each yes/no fact "kept only when its quote itself shows the answer ...
    // show it rejected"): its stated facts and missing ids, as the model gave them, before the checks.
    page.on("response", async (response) => {
      if (!/\/api\/case\/understand\b/.test(response.url())) return;
      const understanding = ((await response.json().catch(() => null)) as { understanding?: { stated?: unknown; missing?: unknown } } | null)?.understanding;
      if (!understanding) return;
      // The whole answer is kept too (events, people, kinds, step, court): the free check (test:saved-readings) rebuilds every
      // page from a saved reading, and the run of 22 Dec 2026 kept only stated and missing (build spec s. 12).
      const stated = Array.isArray(understanding.stated) ? (understanding.stated as { fact?: unknown; value?: unknown; quote?: unknown }[]).map((entry) => ({ fact: String(entry?.fact ?? ""), value: String(entry?.value ?? ""), quote: String(entry?.quote ?? "") })) : [];
      const missing = Array.isArray(understanding.missing) ? (understanding.missing as unknown[]).map(String) : [];
      this.seen.reading = { stated, missing, full: understanding };
    });
  }
  add(step: string, screen: string, rule: string, problems: string[]) {
    this.rows.push({ step, screen, rule, pass: problems.length === 0, seen: problems.join("; ").slice(0, 600) || "ok" });
  }
  /**
   * A wait for what the run needs next (owner, 18 Dec 2026: "every wait that ends in a silent .catch or a timeout with no row
   * becomes a row that FAILS with a plain reason"): true when it came; when it did not, a FAIL row saying what never came,
   * and the run goes on to show what that leaves.
   */
  async waited(wait: Promise<unknown>, why: string): Promise<boolean> {
    return wait.then(() => true, () => {
      this.add(`T${this.journey.id}-wait`, "A wait on the page", "(wait) every wait ends in what it waited for", [cannotRun(why)]);
      return false;
    });
  }
  /** A row whose precondition was not met: still added, as a FAIL, with why in plain words (owner, 18 Dec 2026; rowLedger.ts). */
  cannot(step: string, screen: string, rule: string, why: string) {
    // A row the plan says does not apply to this story by design adds nothing (JOURNEY_ROWS doesNotApply, the one list).
    const story = storyOfRun(this.journey, this.route, false);
    if (JOURNEY_ROWS.some((planned) => isRow(planned, { screen, rule }) && planned.doesNotApply?.when(story))) return;
    this.add(step, screen, rule, [cannotRun(why)]);
  }
  /** Why the run stopped before the end, in plain words, when it did: each row it never reached says so. */
  stoppedBecause = "";
  /** The route this story is followed by (set by the test), for the plan's applicability. */
  route: Route = "chat";
  /** The rows the plan lists that do not apply to this story by design (JOURNEY_ROWS), kept with the run's table. */
  notApplying: { row: string; to: string; why: string }[] = [];
  /**
   * The end of the story (owner, 18 Dec 2026): every planned row that applies and never ran is added as a FAIL, with the run's
   * last screen; the presses, counted, are one row whether or not one failed.
   */
  finishRows(route: Route, secondInGroup: boolean) {
    const story = storyOfRun(this.journey, route, secondInGroup);
    const presses = this.seen.pressSeconds?.length ?? 0;
    if (!this.rows.some((row) => row.rule.startsWith("(wait)"))) this.add(`T${this.journey.id}-wait`, "A wait on the page", "(wait) every wait ends in what it waited for", []);
    if (!this.rows.some((row) => row.rule.startsWith("(press)"))) this.add(`T${this.journey.id}-press`, "A press on the page", "(press) every press goes through", presses ? [] : [cannotRun("the run pressed nothing")]);
    const last = `the run's last screen was ${this.marks.at(-1)?.screen ?? "none"}${this.stoppedBecause ? ` (${this.stoppedBecause})` : ""}`;
    // A row the plan does not list could go missing unseen: one row, a FAIL naming each until it is planned.
    const unplanned = unplannedRows(JOURNEY_ROWS, this.rows).map((row) => `"${row.screen.slice(0, 80)}" "${row.rule.slice(0, 120)}" is not on the plan`);
    // A row the plan lists as not applying to this story that ran anyway: the list is wrong, and says so.
    for (const planned of JOURNEY_ROWS) if (planned.doesNotApply?.when(story) && this.rows.some((row) => isRow(planned, row))) unplanned.push(`"${planned.screen}" "${planned.rule}" ran, though the plan lists it as not applying to ${planned.doesNotApply.to}`);
    this.add(`T${this.journey.id}-plan`, "The plan", "(plan) every row is on JOURNEY_ROWS", unplanned);
    for (const row of rowsNeverRun(JOURNEY_ROWS, this.rows, story, last)) this.add(`T${this.journey.id}-plan`, row.screen, row.rule, [row.problem]);
    this.notApplying = doesNotApplyTo(JOURNEY_ROWS, story);
  }
  /**
   * A screen that is not the site's page (the owner, 27 Dec 2026, night, item 4: a downloaded PDF, drawn page by page): shown in
   * a tab of its own, screenshotted with the run's next step number and kept for the record only, its words as `text`.
   */
  async capture(screen: string, html: string, text: string): Promise<string> {
    const viewer = await this.page.context().newPage();
    try {
      await viewer.setContent(html, { waitUntil: "load" });
      this.n += 1;
      const step = `T${this.journey.id}-${String(this.n).padStart(2, "0")}`;
      await viewer.screenshot({ path: this.info.outputPath(`${step}.jpg`), fullPage: true, type: "jpeg", quality: 60 }).catch(() => {});
      this.screens.push({ step, screen, cards: [], ownClaimForms: [], text, bodyWithoutFooter: text, questions: [], emptyFields: [], console: [], fieldValues: [], flow: FLOW, lines: [], facts: [], otherPartyGiven: false, emptyBandPx: 0, filledButtons: [], agreementOnly: true, capturedOn: todayInOntario() } as SavedScreen);
      return step;
    } finally {
      await viewer.close().catch(() => {});
    }
  }
  /** One screen: settle, screenshot, save its visible text, and apply the per-screen rules (rules.ts screenRows). */
  async screen(screen: string, questions: string[] = [], captureOnly = false) {
    const { page, journey } = this;
    await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});
    await page.waitForTimeout(800);
    this.n += 1;
    const step = `T${journey.id}-${String(this.n).padStart(2, "0")}`;
    // A JPEG of every page, kept with the run (docs/status/live-run/, site owner 2 Dec 2026): 58 MB a run as PNG.
    await page.screenshot({ path: this.info.outputPath(`${step}.jpg`), fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
    const read = await page.evaluate(() => {
      const body = document.body.innerText;
      const footer = [...document.querySelectorAll("footer, [role=contentinfo]")].map((e) => (e as HTMLElement).innerText).join("\n");
      const emptyFields = [...document.querySelectorAll("input, textarea, select")].filter((e) => {
        const el = e as HTMLInputElement;
        const box = el.getBoundingClientRect();
        return box.width > 0 && box.height > 0 && !el.disabled && !["hidden", "checkbox", "radio", "submit", "button"].includes(el.type) && !el.value;
      }).map((e) => {
        const el = e as HTMLInputElement;
        // The box's own name first ("Plaintiff (you): Phone number"), so rule (k) can tell the person's details apart.
        const byFor = el.id ? document.querySelector(`label[for="${CSS.escape(el.id)}"]`)?.textContent : null;
        return (el.getAttribute("aria-label") || byFor || el.closest("label")?.textContent || el.placeholder || "").replace(/\s+/g, " ").trim();
      }).filter(Boolean);
      // What is typed in boxes (rule (p): the story shown again in an edit box is not in the page's text).
      const fieldValues = [...document.querySelectorAll("input, textarea")].map((e) => (e as HTMLInputElement).value ?? "").filter((v) => v.trim().length > 0);
      // The review's and the case page's lines by fact (rule (i) by fact, Chrome on #580 (A)). A case-file line is
      // display: contents, so its text is read from textContent when it has no box.
      const textOf = (e: Element) => (e as HTMLElement).innerText?.trim() || (e.textContent ?? "").trim();
      const lines = [...document.querySelectorAll("[data-testid=flow-review-line], [data-testid=case-file-line], [data-testid=case-file-extra-line], [data-testid=case-file-story-line]")].map((e) => ({ fact: e.getAttribute("data-fact") ?? "", text: textOf(e) }));
      // At phone size: how far the page runs past the screen's width, and each button, box or link cut off at its edge.
      const width = document.documentElement.clientWidth;
      const overflowPx = Math.max(0, document.documentElement.scrollWidth - width);
      const cutOff = [...document.querySelectorAll("button, a[href], input, select, textarea")].filter((e) => {
        const box = e.getBoundingClientRect();
        return box.width > 0 && box.height > 0 && (box.right > width + 1 || box.left < -1);
      }).map((e) => ((e as HTMLElement).innerText || e.getAttribute("aria-label") || (e as HTMLInputElement).placeholder || e.tagName).replace(/\s+/g, " ").trim().slice(0, 60));
      // The save band when it shows no words: how much room it still takes (item 1, 4 Dec 2026: an empty strip above page 2).
      const band = document.querySelector("[data-testid=intake-save-status]") as HTMLElement | null;
      const emptyBandPx = band && !band.innerText.trim() ? Math.round(band.getBoundingClientRect().height) : 0;
      // Every element that names its fact (data-fact), for the agreement check: its own words, and its claim or slot where it has one;
      // the other party's name alone is marked data-party-name (owner, 15 Dec 2026), the element the check reads the name from.
      const facts = [...document.querySelectorAll("[data-fact]")].map((e) => ({ fact: e.getAttribute("data-fact") ?? "", testid: e.getAttribute("data-testid") ?? undefined, claim: e.getAttribute("data-claim") ?? undefined, slot: e.getAttribute("data-slot") ?? undefined, ...(e.hasAttribute("data-party-name") ? { partyName: true } : {}), text: textOf(e).slice(0, 400) })).filter((e) => e.fact && e.text);
      // Each party's entry on page 1 (PartiesStep.tsx) is a card too: two neighbours share a postal code, one line in each
      // entry by design (paid run 51358604576: S3's and F-2's "Postal code: ... (from your story, not yet confirmed)").
      const cards = [...document.querySelectorAll('article[data-catalogue-form], article[data-testid="parties-party"]')].map((e) => (e as HTMLElement).innerText ?? "").filter((t) => t.trim().length > 0);
      const ownClaimForms = [...document.querySelectorAll('[data-testid="forms-tab-filled"][data-form="small-claims/10A"], [data-testid="together-form"][data-form="small-claims/10A"][open]')].map((e) => (e as HTMLElement).innerText ?? "").filter((t) => t.trim().length > 0);
      // Every filled button or link as drawn (site owner, 21 Dec 2026, decision 3: one per screen): seen on the screen, with a solid dark
      // or green fill and white words. A pressed choice is tinted, so it is not one; a closed fold's buttons have no box.
      const channels = (colour: string) => (colour.match(/[\d.]+/g) ?? []).map(Number);
      const filledButtons = [...document.querySelectorAll("button, a[href], [role=button]")].filter((e) => {
        const box = e.getBoundingClientRect();
        if (box.width <= 0 || box.height <= 0) return false;
        const style = getComputedStyle(e as HTMLElement);
        const [r, g, b, a = 1] = channels(style.backgroundColor);
        const [fr, fg, fb] = channels(style.color);
        return r !== undefined && a >= 0.5 && 0.299 * r + 0.587 * g + 0.114 * b < 140 && fr > 230 && fg > 230 && fb > 230;
      }).map((e) => ((e as HTMLElement).innerText || e.getAttribute("aria-label") || (e.getAttribute("data-testid") ? `[${e.getAttribute("data-testid")}]` : "") || e.outerHTML.slice(0, 120)).replace(/\s+/g, " ").trim().slice(0, 120));
      return { body, footer, emptyFields, fieldValues, lines, facts, overflowPx, cutOff, emptyBandPx, cards, ownClaimForms, filledButtons };
    }).catch(() => ({ filledButtons: undefined as string[] | undefined, body: "", footer: "", emptyFields: [] as string[], fieldValues: [] as string[], cards: [] as string[], ownClaimForms: [] as string[], lines: [] as { fact: string; text: string }[], facts: [] as { fact: string; testid?: string; claim?: string; slot?: string; text: string }[], overflowPx: 0, cutOff: [] as string[], emptyBandPx: 0 }));
    const saved: SavedScreen = { step, screen, cards: read.cards, ownClaimForms: read.ownClaimForms, text: read.body, bodyWithoutFooter: read.footer && read.body.includes(read.footer) ? read.body.replace(read.footer, "") : read.body, questions, emptyFields: read.emptyFields, console: this.console.splice(0), fieldValues: read.fieldValues, flow: FLOW, lines: read.lines, facts: read.facts, otherPartyGiven: this.given.some((g) => g.what === "The other party"), emptyBandPx: read.emptyBandPx, filledButtons: read.filledButtons, ...(captureOnly ? { agreementOnly: true } : {}), capturedOn: todayInOntario(), ...(PHONE ? { phone: { overflowPx: read.overflowPx, cutOff: read.cutOff } } : {}) };
    this.screens.push(saved);
    this.marks.push({ screen, at: Date.now() * 1000 });
    // A page captured only for the agreement check (agreement.ts) and the counter has no rule rows of its own.
    if (!captureOnly) this.rows.push(...screenRows(journey, saved));
    return { step, text: saved.text, lines: saved.lines ?? [] };
  }
  write(prefix: string, route: Route = "chat", repeat?: number) {
    const table = ["| Story | Step | Screen | Rule | PASS/FAIL | What was seen |", "|---|---|---|---|---|---|",
      ...this.rows.map((row) => `| ${this.journey.id} | ${row.step} | ${row.screen} | ${row.rule} | ${row.pass ? "PASS" : "FAIL"} | ${row.seen.replace(/\|/g, "\\|").replace(/\n/g, " ")} |`)].join("\n");
    this.seen.endedAt = Date.now();
    fs.writeFileSync(this.info.outputPath(`table-${prefix}.md`), table + "\n");
    fs.writeFileSync(this.info.outputPath(`screens-${prefix}.json`), JSON.stringify({ journey: this.journey.id, route, ...(repeat ? { repeat } : {}), marks: this.marks, screens: this.screens }, null, 1));
    fs.writeFileSync(this.info.outputPath(`run-${prefix}.json`), JSON.stringify({ journey: this.journey.id, route, given: this.given, seen: this.seen, rows: this.rows.filter((row) => !/^\((?:b|c|e|f|g|j)\)/.test(row.rule)) }, null, 1));
    fs.writeFileSync(this.info.outputPath(`saves-${prefix}.json`), JSON.stringify(this.saves, null, 1));
    // The rows left out of this story by design, and only those (JOURNEY_ROWS doesNotApply), beside its table.
    fs.writeFileSync(this.info.outputPath(`does-not-apply-${prefix}.md`), ["| Story | Row | Does not apply to | Why |", "|---|---|---|---|",
      ...this.notApplying.map((row) => `| ${this.journey.id} | ${row.row.replace(/\|/g, "\\|")} | ${row.to} | ${row.why} |`)].join("\n") + "\n");
    return table;
  }
}

/** What the plan's applicability is read from, for one story (its answer key and this run). */
function storyOfRun(journey: Journey, route: Route, secondInGroup: boolean): StoryOf {
  const key = keyFor(journey.id);
  return {
    id: journey.id,
    route,
    facts: {
      flow: FLOW,
      fresh: journey.fresh === true,
      start: journey.start,
      // The court office the story names (the story block's "office"): read from the story by code, never asked (H2).
      office: journey.office ?? "",
      otherParty: journey.stated.otherParty ?? "",
      ownDetails: Boolean(journey.answers?.ownDetails),
      parties: Boolean(journey.answers?.parties),
      eventDay: storyEventDayOf(journey.id),
      addsLog: addsLogEntry(journey.id),
      partShows: (key?.show ?? []).filter((each) => each.source === PART_WORDING_SOURCE).length,
      partNever: (key?.never ?? []).filter((each) => each.source === PART_WORDING_SOURCE).length,
      limitationOwnPassage: /assault|bankrupt|insolven|consumer proposal/i.test(journey.story),
      claimedAgainst: journey.claimedAgainst ?? "",
      phone: Boolean(PHONE),
      secondInGroup,
    },
  };
}

/**
 * The Parties step's own answers for a story that gives them (the owner's live test of L-1, 27 Dec 2026, items 1-3): whom the
 * claim is against (the "X of Y" question, its r. 5.06 (1) quote), "Is it incorporated?", Defendant 1's details typed, then
 * "Same address as Defendant 1" on the next defendant. Each is pressed as a person presses it and recorded as given; the rows
 * say whether the question showed once with its rule, whether each party is one entry, and whether the address was copied.
 */
async function answerParties(page: Page, run: Run, parties: NonNullable<NonNullable<Journey["answers"]>["parties"]>) {
  const step = page.getByTestId("parties-step").first();
  const id = `T${run.journey.id}-p1`;
  const others = () => step.locator("[data-testid=parties-party][data-party=other]");
  if (parties.against) {
    const question = step.getByTestId("parties-against");
    const count = await question.count().catch(() => 0);
    const rule = (await step.getByTestId("parties-against-rule").first().innerText().catch(() => "")).replace(/\s+/g, " ");
    run.add(id, "Page 1: parties", "(L-1 item 2) \"Who are you making the claim against?\" asked once, with the r. 5.06 (1) words", [
      ...(count !== 1 ? [`the question shows ${count} time(s)`] : []),
      ...(count && !/carries on business in a business name other than his or her own name/i.test(rule) ? [`its rule reads "${rule.slice(0, 160)}"`] : []),
    ]);
    if (count) {
      await run.screen("Page 1: who the claim is against");
      await press(run, step.getByTestId(`parties-against-${parties.against}`).first());
      await page.waitForTimeout(1_000);
    }
  }
  if (parties.incorporated) {
    // The choice is pressed, not typed: it is not a value a later page shows in these words, so it is not kept in run.given
    // (the "(i) kept" rows read the case page for each given value; the first L-1 live run called "unknown" missing there).
    const ask = step.getByTestId(`parties-incorporated-${parties.incorporated}`).first();
    const asked = await ask.isVisible().catch(() => false);
    run.add(id, "Page 1: parties", "(L-1 item 2) a business with no company word is asked \"Is it incorporated?\"", asked ? [] : ["the question did not show"]);
    if (asked) {
      await press(run, ask);
      await page.waitForTimeout(800);
    }
    const text = (await step.innerText().catch(() => "")).replace(/\s+/g, " ");
    run.add(id, "Page 1: parties", "(L-1 item 2) after \"I don't know\", no full legal name is asked", /full legal name/i.test(text) ? ["the Parties step still asks for a full legal name"] : []);
  }
  // Lane B's L-1 run of 28 Dec 2026 left Defendant 1's province and phone empty: the province is a picker (ProvincePicker, a
  // select, so an input locator never found it) and the phone sits behind "Add a phone number or email" (PartiesStep.tsx
  // OPTIONAL_GROUPS.contact), which this loop never pressed.
  for (const [detail, value] of Object.entries(parties.defendant1 ?? {})) {
    const entry = others().nth(0);
    const box = entry.locator(`[data-testid="parties-input-${detail}"]`).first();
    if (!(await box.isVisible().catch(() => false))) {
      const open = entry.locator('[data-testid="parties-optional-open"][data-group="contact"]').first();
      if (await open.isVisible().catch(() => false)) { await press(run, open); await page.waitForTimeout(600); }
    }
    if (!(await box.isVisible().catch(() => false)) || (await box.inputValue().catch(() => "x"))) continue;
    if ((await box.evaluate((element) => element.tagName).catch(() => "")) === "SELECT") {
      // Chosen, not typed: the case page shows the province's name, not the code given here, so it is not kept in run.given
      // (the "(i) kept" rows would look for "ON").
      await box.selectOption(value);
      await box.press("Tab");
      await page.waitForTimeout(600);
      continue;
    }
    await box.fill(value);
    await box.press("Tab");
    await page.waitForTimeout(600);
    run.given.push({ what: `Defendant 1 ${detail}`, value, where: "typed" });
  }
  if (parties.sameAddress) {
    const same = others().nth(1).getByTestId("parties-same-address").first();
    const offered = await same.isVisible().catch(() => false);
    if (offered) { await press(run, same); await page.waitForTimeout(800); }
    const street = parties.defendant1?.street ?? "";
    const copied = (await others().nth(1).innerText().catch(() => "")) + " " + (await others().nth(1).locator('input[data-testid="parties-input-street"]').inputValue().catch(() => ""));
    run.add(id, "Page 1: parties", "(L-1 item 3) \"Same address as Defendant 1\" is offered and copies the address", !offered ? ["the button did not show on Defendant 2"] : street && !copied.includes(street) ? ["Defendant 2 does not hold Defendant 1's street after the press"] : []);
  }
  for (const [detail, value] of Object.entries(parties.you ?? {})) {
    const box = step.locator(`[data-testid=parties-party][data-party=you] input[data-testid="parties-input-${detail}"]`).first();
    if (!(await box.isVisible().catch(() => false)) || (await box.inputValue().catch(() => "x"))) continue;
    await box.fill(value);
    await box.press("Tab");
    await page.waitForTimeout(600);
    run.given.push({ what: `Your ${detail}`, value, where: "typed" });
  }
  const names = await others().evaluateAll((entries) => entries.map((entry) => (entry as HTMLElement).innerText.replace(/\s+/g, " ").slice(0, 120)));
  run.add(id, "Page 1: parties", "(L-1 item 1) one entry per party on the other side, none blank", [
    ...(parties.otherCount !== undefined && names.length !== parties.otherCount ? [`${names.length} entries on the other side, expected ${parties.otherCount}`] : []),
  ]);
  await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});
  await run.screen("Page 1: parties answered");
}

/** The person's business or other name, typed in their own Parties box (E3). Recorded as given, so the (E3) row reads it. */
async function typeOwnBusinessName(page: Page, run: Run, value: string) {
  const you = page.locator("[data-testid=parties-party][data-party=you]").first();
  const kind = you.locator("[data-testid=parties-kind-person]").first();
  if (await kind.isVisible().catch(() => false)) { await kind.click(); await page.waitForTimeout(600); }
  // The story's own business name is a line on page 1 (owner, 21 Dec 2026): Change opens its box, as a person would.
  const change = you.locator("[data-testid=parties-detail-story][data-detail=alsoKnownAs] [data-testid=parties-story-change]").first();
  if (await change.isVisible().catch(() => false)) { await change.click(); await page.waitForTimeout(600); }
  const box = page.locator('input[data-testid="parties-input-alsoKnownAs"][aria-label*="(you):"]').first();
  const typed = await box.fill(value, { timeout: 15_000 }).then(() => box.press("Tab")).then(() => true, () => false);
  await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});
  if (typed) run.given.push({ what: "Your alsoKnownAs", value, where: "own" });
  run.add(`T${run.journey.id}-p1`, "Page 1: questions", "(E3) the business name typed on the Parties step", typed ? [] : ["the person's own \"Other name you use (also known as)\" box could not be typed"]);
}

/** (E1, round of 18 Dec 2026: "after choosing an office, no 'I'm not sure Saved'") A chosen office shows as "You chose" alone. */
async function officeChosenAlone(page: Page, run: Run, step: string, field: string) {
  const row = page.locator(`[data-testid=flow-question][data-question-id="${field}"]`).first();
  const came = await run.waited(row.getByTestId(`flow-answer-chosen-${field}`).first().waitFor({ state: "visible", timeout: 15_000 }), "the chosen office never showed as \"You chose\"");
  const unsure = await row.getByTestId(`flow-unsure-${field}`).count().catch(() => -1);
  const saved = await row.getByText(/^Saved$/).count().catch(() => -1);
  run.add(step, "Page 1: questions", "(E1) a chosen court office shows no \"I'm not sure\" or \"Saved\"", !came ? [cannotRun("the chosen office never showed")] : [...(unsure ? [`"I'm not sure" shows under the chosen office (${unsure})`] : []), ...(saved ? [`"Saved" shows under the chosen office (${saved})`] : [])]);
}

/**
 * (E1, round of 18 Dec 2026: "Province 'Change' opens a box") The person's own province, held from the home page, shows as a
 * kept line; its Change opens the box, typeable, with the cursor in it. Left unchanged, nothing is saved.
 */
async function provinceChangeOpens(page: Page, run: Run) {
  const you = page.locator("[data-testid=parties-party][data-party=you]").first();
  const change = you.locator("[data-testid=parties-detail-held][data-detail=province] [data-testid=parties-detail-change]").first();
  if (!(await change.isVisible().catch(() => false))) {
    run.cannot(`T${run.journey.id}-p1`, "Page 1: questions", "(E1) Change on your province opens its box with the cursor in it", "the person's own province showed no kept line with Change");
    return;
  }
  await press(run, change);
  const box = you.locator('[data-testid="parties-input-province"]').first();
  const came = await run.waited(box.waitFor({ state: "visible", timeout: 15_000 }), "the province box never opened after Change");
  await page.waitForTimeout(800);
  const still = came && (await box.isVisible().catch(() => false));
  const focused = still && (await box.evaluate((node) => node === document.activeElement).catch(() => false));
  const value = still ? await box.inputValue().catch(() => "") : "";
  run.add(`T${run.journey.id}-p1`, "Page 1: questions", "(E1) Change on your province opens its box with the cursor in it", !came ? [cannotRun("the province box never opened")] : [...(still ? [] : ["the province box opened and folded straight back"]), ...(still && !focused ? ["the cursor is not in the province box"] : []), ...(still && !value.trim() ? ["the province box opened empty, not with the province held"] : [])]);
  if (still) { await box.press("Tab").catch(() => {}); await page.waitForTimeout(600); }
}

/**
 * (E1, round of 18 Dec 2026: "name boxes before the account-email question") In the person's own entry, the account's
 * email is never offered above or without a place for their name: when the offer shows, a name box (or the name held)
 * shows before it. Read before the script answers "a person or a company?", where T1 showed the offer and no name box.
 */
async function nameBeforeAccountEmail(page: Page, run: Run) {
  const you = page.locator("[data-testid=parties-party][data-party=you]").first();
  if (!(await you.isVisible().catch(() => false))) {
    run.cannot(`T${run.journey.id}-p1`, "Page 1: questions", "(E1) your name boxes come before the account-email question", "page 1 showed no entry of the person's own");
    return;
  }
  const order = await you.evaluate((entry) => {
    const offer = entry.querySelector("[data-testid=parties-account-yes]");
    const name = entry.querySelector('input[data-testid="parties-input-firstName"], input[data-testid="parties-input-lastName"], input[data-testid="parties-input-companyName"], input[data-testid="parties-input-fullName"], [data-testid=parties-detail-held][data-detail=firstName], [data-testid=parties-detail-held][data-detail=lastName], [data-testid=parties-detail-held][data-detail=companyName]');
    return { offer: Boolean(offer), name: Boolean(name), nameFirst: Boolean(offer && name && (name.compareDocumentPosition(offer) & Node.DOCUMENT_POSITION_FOLLOWING)) };
  }).catch(() => null);
  run.add(`T${run.journey.id}-p1`, "Page 1: questions", "(E1) your name boxes come before the account-email question", !order ? [cannotRun("the person's own entry could not be read")]
    : !order.offer ? []
    : !order.name ? ["the account's email is offered while the entry shows no name box"]
    : order.nameFirst ? [] : ["the account's email is offered above the name boxes"]);
}

/** The person's own boxes, filled with made-up values where a screen asks them (rule (k)); only a story that says so. */
async function fillOwnDetails(page: Page, run: Run) {
  // The name boxes show only once "a person or a company?" is answered (Chrome on #580: story 8's own name was typed, the
  // script never answered this, so it never typed the name and never checked it).
  const kind = page.locator("[data-testid=parties-party][data-party=you] [data-testid=parties-kind-person]").first();
  if (await kind.isVisible().catch(() => false)) { await kind.click(); await page.waitForTimeout(600); }
  for (const [detail, value] of Object.entries(OWN_TEST_DETAILS)) {
    const box = page.locator(`input[data-testid="parties-input-${detail}"][aria-label*="(you):"]`).first();
    if (!(await box.isVisible().catch(() => false)) || (await box.inputValue().catch(() => "x"))) continue;
    await box.fill(value);
    await box.press("Tab");
    await page.waitForTimeout(600);
    if (!run.given.some((g) => g.where === "own" && g.what === `Your ${detail}`)) run.given.push({ what: `Your ${detail}`, value, where: "own" });
  }
  await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});
}

/**
 * A press as a person makes it. A control that is not on the page is not pressed (an optional control, as before); a
 * control that is on the page and does not press is reported as a failing row, never passed over (owner, 3 Dec 2026:
 * "make sure all your checks can see what a user can see"; sixteen presses here swallowed every failure).
 */
const PRESS_WAIT_MS = 45_000;
/** (C4) The day each owner story's "What happened, in order" must list (round of 15 Dec 2026): T1's transmission failure, T2's conference. */
function storyEventDayOf(id: string): string {
  return id === "T1" ? "2026-09-05" : id === "T2" ? "2027-02-09" : "";
}

/**
 * (C4) Page 2's "What happened, in order" (site owner, 16 Dec 2026): the day is listed with Change and Remove, no button
 * adds an event on its own, and "Yes, this is right" and nothing else confirms every event (each row then reads confirmed).
 */
async function confirmStoryEvents(run: Run, page: Page, day: string): Promise<string[]> {
  const section = page.getByTestId("story-events").first();
  if (!(await section.waitFor({ timeout: 30_000 }).then(() => true).catch(() => false))) return ['page 2 shows no "What happened, in order"'];
  const dates = await section.getByTestId("story-event").evaluateAll((rows) => rows.map((row) => row.getAttribute("data-date") ?? ""));
  const problems = dates.includes(day) ? [] : [`no event on ${day} (listed: ${dates.join(", ") || "none"})`];
  const rows = await section.getByTestId("story-event").count();
  if ((await section.getByTestId("story-event-change").count()) !== rows || (await section.getByTestId("story-event-remove").count()) !== rows) problems.push("a row has no Change or no Remove");
  if (await section.getByRole("button", { name: /Add (all )?to my timeline|Not right/ }).count()) problems.push("a per-event add button is still shown");
  if (!(await press(run, page.getByTestId("story-confirm-yes").first()))) return [...problems, '"Yes, this is right" could not be pressed'];
  await expect.poll(() => section.locator('[data-testid="story-event"][data-confirmed="no"]').count(), { timeout: 30_000, intervals: [1_000] }).toBe(0)
    .catch(() => problems.push('an event was still not confirmed 30 seconds after "Yes, this is right"'));
  if (await page.getByTestId("story-events-save-error").count()) problems.push(`the save failed: ${await page.getByTestId("story-events-save-error").first().innerText()}`);
  return problems;
}

/**
 * (story contacts, option A, site owner, 27 Dec 2026) L-1's story: "I texted him on October 2, October 8 and October 15".
 * Page 2's "What happened, in order" shows each of those three days with the contact tick on, in the log's own words.
 */
const STORY_CONTACT_DAYS = ["2026-10-02", "2026-10-08", "2026-10-15"];
/** L-1's "He replied once, on October 8, ...": the other side's reply (site owner, 28 Dec 2026, decision (b)). */
const REPLY_DAY = "2026-10-08";
async function storyContactTicks(page: Page, reply = false): Promise<string[]> {
  const section = page.getByTestId("story-events").first();
  if (!(await section.waitFor({ timeout: 30_000 }).then(() => true).catch(() => false))) return ['page 2 shows no "What happened, in order"'];
  const rows = await section.getByTestId("story-event").evaluateAll((nodes) => nodes.map((node) => ({
    date: node.getAttribute("data-date") ?? "",
    contact: (node.querySelector('[data-testid="story-event-contact"]')?.textContent ?? "").replace(/\s+/g, " ").trim(),
    ticked: (node.querySelector('[data-testid="story-event-contact-tick"]') as HTMLInputElement | null)?.checked ?? null,
  })));
  // (site owner, 28 Dec 2026, decision (b)) The other side's reply, "He replied once, on October 8": received, by text message.
  if (reply) return rows.some((row) => row.date === REPLY_DAY && row.ticked === true && /Received by text message/.test(row.contact)) ? [] : [`${formatForPerson(REPLY_DAY)}: no event with the contact tick on and "Received by text message" (${rows.filter((row) => row.date === REPLY_DAY).map((row) => row.contact || "no tick").join(" | ") || "no event that day"})`];
  return STORY_CONTACT_DAYS.flatMap((day) => {
    const ticked = rows.filter((row) => row.date === day && row.ticked === true && /Sent by text message/.test(row.contact));
    return ticked.length ? [] : [`${formatForPerson(day)}: no event with the contact tick on and "Sent by text message" (${rows.filter((row) => row.date === day).map((row) => row.contact || "no tick").join(" | ") || "no event that day"})`];
  });
}

/**
 * (C4 part 3) The Communication log entry T1 adds, as the person would (the log's own Add form): the Timeline's "What you
 * have recorded", the Case file and the Chronology must each show it (site owner's design, 15 Dec 2026). T1 only.
 */
/**
 * (A6, round of 18 Dec 2026) "Here is what we understood": every sentence is the story's own words. T1's reading said the
 * texts called the transmission fine (the ad and the bill of sale said it; the texts said "nope never"); T2's named no one,
 * though the story names the person suing. The name looked for is the one this run's story gives (its stated other party):
 * the owner's Chrome story named Grace Holt, the journeys document's T2 names Grace Whitfield, and a row pinned to "Holt"
 * failed a summary that named Grace Whitfield (batch live runs 50635676312 and 50635679774, 20 Dec 2026).
 */
/** The person suing as this run's story names them (its stated other party, a pattern of plain words): the full name and the
 *  surname, either of which names them in a summary. */
const storyNames = (run: Run): string[] => { const full = (run.journey.stated.otherParty ?? "").trim(); const last = full.split(/\s+/).pop() ?? ""; return [full, last].filter(Boolean); };
async function readingSummaryRows(page: Page, run: Run, id: string) {
  const summary = (await page.getByTestId("case-understanding-summary").innerText().catch(() => "")).replace(/\s+/g, " ").trim();
  if (id === "T1") {
    const wrong = summary.split(/(?<=[.!?])\s+/).filter((sentence) => /\btext/i.test(sentence) && /transmission/i.test(sentence) && /\b(?:fine|good|ok|okay|no (?:problems?|issues?))\b/i.test(sentence) && !/\b(?:ad|advert\w*|bill of sale)\b/i.test(sentence));
    run.add(`T${id}-p1`, "Page 1: Here is what we understood", "(A6) the summary never says the texts called the transmission fine", wrong.map((sentence) => `"${sentence}"`));
  }
  if (id === "T2") run.add(`T${id}-p1`, "Page 1: Here is what we understood", "(A6) the summary names the person suing, as the story does", storyNames(run).some((name) => summary.includes(name)) ? [] : [summary ? `the summary names no one the story names: "${summary.slice(0, 200)}"` : "no summary was shown"]);
}

const LOG_ENTRY = { day: "2026-09-21", summary: "TEST: they said they got my demand letter." } as const;
const addsLogEntry = (id: string) => id === "T1";

/**
 * A contact with the other side, added as a person does (BIG TEST 1, item 4: "One entry form ("Add something that happened")
 * with an optional "This was a contact with the other side" section"; the log's own form is deleted): on the Timeline, the
 * box ticked, received, by phone, the day picked, their words. Then the Communication log, a filter of the events, lists it.
 */
async function addLogEntry(run: Run, page: Page, caseId: string): Promise<string[]> {
  await page.goto(`/cases/${caseId}/timeline`);
  // The button shows once the Timeline has loaded its records: wait for it (live T1 on production, 27 Dec 2026, desktop and
  // phone: pressed the moment the page opened, it was not shown yet, and the row failed though TT1-19 shows the button).
  const addButton = page.getByRole("button", { name: "Add something that happened", exact: true }).first();
  await run.waited(addButton.waitFor({ state: "visible", timeout: 60_000 }), "the Timeline never showed \"Add something that happened\"");
  if (!(await press(run, addButton))) return ["the Timeline's \"Add something that happened\" could not be pressed"];
  await page.getByTestId("event-contact").check().catch(() => {});
  await page.getByTestId("event-contact-received").check().catch(() => {});
  await page.getByTestId("event-contact-method-phone").check().catch(() => {});
  await page.getByTestId("event-date").fill(LOG_ENTRY.day).catch(() => {});
  await page.getByTestId("event-description").fill(LOG_ENTRY.summary).catch(() => {});
  // The save's own answer, so a refused save says why (the route's 400s are not in the server log).
  const answer = page.waitForResponse((response) => response.url().includes("/api/cases/events") && response.request().method() === "POST", { timeout: 30_000 })
    .then(async (response) => `${response.status()} ${(await response.text().catch(() => "")).slice(0, 200)}`, () => "no save request was sent");
  if (!(await press(run, page.getByTestId("event-save").first()))) return ["the contact could not be saved"];
  const sent = await answer;
  // The saved row itself (the list reloads after a save), never the words still in the form's box.
  const onTimeline = await page.locator('[data-testid="recorded-event"][data-contact="true"]').filter({ hasText: LOG_ENTRY.summary }).first().waitFor({ timeout: 30_000 }).then(() => true).catch(() => false);
  await page.goto(`/cases/${caseId}/documents`);
  await page.getByRole("button", { name: "Communication log", exact: true }).click({ timeout: 30_000 }).catch(() => {});
  const saved = await page.getByTestId("communication-entry").filter({ hasText: LOG_ENTRY.summary }).first().waitFor({ timeout: 30_000 }).then(() => true).catch(() => false);
  await run.screen("Communication log after Add", [], true);
  return saved && onTimeline ? [] : [`the saved contact is not ${saved ? "on the Timeline" : "in the Communication log"} (save: ${sent})`];
}

async function press(run: Run, target: Locator): Promise<boolean> {
  if (!(await target.isVisible().catch(() => false))) return false;
  // Waits up to PRESS_WAIT_MS (45 s; owner round 4, 6 Dec 2026) so a slow reading under load is not scored as a failed press, and records
  // how long each press waited (run.seen.pressSeconds). A press over 15 s is logged as SLOW-PRESS: a page defect to measure, not a failure.
  const pressStarted = Date.now();
  const failed = await target.click({ timeout: PRESS_WAIT_MS }).then(() => "", (error: Error) => error.message.split("\n")[0].slice(0, 200));
  const waited = Math.round((Date.now() - pressStarted) / 100) / 10;
  (run.seen.pressSeconds ??= []).push(waited);
  if (waited > 15) console.log(`SLOW-PRESS story=${run.journey.id} seconds=${waited}`);
  if (failed) run.add(`T${run.journey.id}-press`, "A press on the page", "(press) every press goes through", [`${String(target).slice(0, 160)}: ${failed}`]);
  return !failed;
}

/**
 * (A1b, site owner, 23 Dec 2026) The drafted reasons on an opened Form 7A or 9A: "Draft the reasons on Form N as numbered
 * paragraphs" pressed as a person presses it, the draft read (numbered 1, 2, 3 ...; no word of law, no filing line or court
 * step; Form 7A's first paragraph names the other party the story names, and a paragraph claims the amount), then "Use these
 * reasons" pressed and the form's reasons box read: it must print the chosen paragraphs. A draft the code's check refused is
 * reported with the page's own words, as a failure: the paid run is where A1b is proven. The caller adds the row (its
 * screen and rule written out there); `cannot` says why the draft could not be asked for at all.
 */
async function draftedReasons(run: Run, page: Page, opened: Locator, form: "7A" | "9A", otherParty: string | undefined): Promise<{ step: string; problems: string[]; cannot?: string }> {
  const step = `T${run.journey.id}-reasons-${form}`;
  const button = opened.getByTestId("reasons-draft-button").first();
  const offered = opened.getByTestId("reasons-draft-offered").first();
  const note = opened.getByTestId("reasons-draft-note").first();
  if (!(await button.isVisible().catch(() => false))) {
    // The draft is asked for as the form opens; a refusal hides the button (item E, 29 Dec 2026), so its note is the failure.
    const said = (await note.innerText({ timeout: 1_000 }).catch(() => "")).trim();
    if (said) return { step, problems: [`no draft was offered: "${said}"`] };
    return { step, problems: [], cannot: "the opened form showed no \"Draft the reasons\" button" };
  }
  await press(run, button);
  await run.waited(Promise.any([offered.waitFor({ state: "visible", timeout: 150_000 }), note.waitFor({ state: "visible", timeout: 150_000 })]), `neither a draft nor a note showed within 150 s of pressing "Draft the reasons" on Form ${form}`);
  const paragraphs = (await opened.getByTestId("reasons-draft-paragraph").allInnerTexts().catch(() => [] as string[])).map((text) => text.replace(/\s+/g, " ").trim());
  const said = (await note.innerText({ timeout: 1_000 }).catch(() => "")).trim();
  const drafted = await run.screen(`Form ${form} reasons drafted`, paragraphs, true);
  const problems: string[] = [];
  if (!paragraphs.length) problems.push(`no draft was offered${said ? `: "${said}"` : " within 150 s"}`);
  paragraphs.forEach((text, index) => { if (!text.startsWith(`${index + 1}. `)) problems.push(`paragraph ${index + 1} is not numbered ${index + 1}: ${text.slice(0, 80)}`); });
  for (const text of paragraphs) {
    if (/\b(?:liab(?:le|ility)|breach(?:ed|es)?|negligen\w*|entitled|illegal\w*|unlawful\w*|wrongful\w*|guilty)\b/i.test(text)) problems.push(`a word of law: ${text.slice(0, 120)}`);
    if (/\bwant to file\b|\bnothing (?:has been )?filed\b|\bnot filed\b|\bwas served\b|\bsettlement conference\b|\bI filed\b/i.test(text)) problems.push(`a filing line or court step: ${text.slice(0, 120)}`);
  }
  if (form === "7A" && paragraphs.length) {
    if (otherParty && !new RegExp(otherParty, "i").test(paragraphs[0])) problems.push(`paragraph 1 does not name ${otherParty.replace(/\\/g, "")}: ${paragraphs[0].slice(0, 120)}`);
    if (!paragraphs.some((text) => /\b(?:I|We) claim \$/.test(text))) problems.push("no paragraph claims the amount");
  }
  if (paragraphs.length) {
    await press(run, opened.getByTestId("reasons-draft-use").first());
    const chosen = await opened.getByTestId("reasons-draft-chosen").first().waitFor({ state: "visible", timeout: 30_000 }).then(() => true, () => false);
    const box = form === "7A" ? "Reasons for claim and details" : "Reasons for disputing the claim and details";
    const printed = (await opened.locator(`[data-testid="form-box"][data-box="${box}"] [data-testid="form-box-value"]`).first().innerText({ timeout: 10_000 }).catch(() => "")).replace(/\s+/g, " ").trim();
    await run.screen(`Form ${form} with the drafted reasons chosen`, [printed], true);
    if (!chosen) problems.push("after \"Use these reasons\" the form did not say the drafted paragraphs are chosen");
    const second = (paragraphs[1] ?? paragraphs[0]).replace(/^\d+\.\s*/, "").slice(0, 40);
    if (!printed.startsWith("1. ") || !printed.includes(second)) problems.push(`the reasons box does not print the chosen paragraphs: "${printed.slice(0, 160)}"`);
  }
  return { step: drafted.step, problems };
}

/**
 * (E1, round of 18 Dec 2026: "the defendant shows 'A person (from your story)' with Change") After Yes on T1's "Jordan Pell",
 * Defendant 1's kind, which the story's name brought, shows as "A person" with "From your story" and Change.
 */
async function storyKindShown(page: Page, run: Run) {
  const other = page.locator("[data-testid=parties-party]:not([data-party=you])").first();
  const line = other.locator("[data-testid=parties-kind-from-story]").first();
  if (!(await other.isVisible().catch(() => false))) {
    run.cannot(`T${run.journey.id}-p1`, "Page 1: questions", "(E1) the defendant's kind shows as \"A person (from your story)\" with Change", "page 1 showed no other party");
    return;
  }
  const shown = (await line.innerText().catch(() => "")).replace(/\s+/g, " ").trim();
  const change = await line.locator("[data-testid=parties-kind-change]").count().catch(() => 0);
  run.add(`T${run.journey.id}-p1`, "Page 1: questions", "(E1) the defendant's kind shows as \"A person (from your story)\" with Change", !shown ? ["Defendant 1 shows no kind line"] : [
    ...(shown.startsWith(PARTY_KIND_WORDS.person) ? [] : [`the kind line reads "${shown.slice(0, 80)}"`]),
    ...(/from your story/i.test(shown) ? [] : ["the kind line does not say it is from the story"]),
    ...(change ? [] : ["the kind line has no Change"]),
  ]);
}

/**
 * (W3) THE OWNER'S LIVE-RUN RULE (21 Dec 2026, after production case c0fcf711 showed "Reading your story is taking longer than
 * expected, so these questions come from what you wrote" and an empty form): a run fails if page 1 ever shows the form
 * without the reading — the message that the reading did not come back, the old banner's words — or an empty party section
 * for a story that names the parties (every T story names the other side: a box asking the other side's name is empty).
 */
async function neverTheFormWithoutTheReading(page: Page, run: Run) {
  const stopped = await page.getByTestId("reading-stopped").count().catch(() => 0);
  const text = (await page.locator("body").innerText().catch(() => "")).replace(/\s+/g, " ");
  const banner = /taking longer than expected|come from what you wrote/i.exec(text)?.[0] ?? "";
  const step = page.getByTestId("parties-step").first();
  const nameAsked = await step.locator("[data-party=other] [data-testid=parties-detail-ask]").evaluateAll((nodes) =>
    nodes.map((node) => node.getAttribute("data-detail") ?? "").filter((detail) => ["fullName", "firstName", "lastName", "companyName"].includes(detail))).catch(() => [] as string[]);
  run.add(`T${run.journey.id}-p1`, "Page 1: questions", "(W3) never the form without the reading: no fallback, no empty party section", [
    ...(stopped ? ["page 1 shows the questions under the message that the reading did not come back"] : []),
    ...(banner ? [`page 1 says "${banner}"`] : []),
    ...(nameAsked.length ? [`the other side's name is asked empty (${[...new Set(nameAsked)].join(", ")}), though the story names them`] : []),
  ]);
}

/**
 * What each T story's own words give, by party (read from the stories in docs/acceptance/small-claims-journeys.md, never from
 * the code under test): "name" is the name boxes, "kind" is "a person or a company?", "alsoKnownAs" a business or other name.
 * T1: Jordan Pell ("a guy named"), "88 Barton Street East in Hamilton". T2: Grace Whitfield; the person's own business, "Ruiz
 * Landscaping". T3: "a company called Brightline Renovations". T4 and T5: every detail of both sides, T4's "TEST Kovac
 * Fencing", T5's "TEST Sophie Roy" (the married name) and "Rideau Auto Care" (the shop's name), T5's street with its apartment.
 */
const STORY_GIVES: Record<string, { you?: string[]; other?: string[] }> = {
  T1: { other: ["name", "kind", "street", "city"] },
  T2: { you: ["alsoKnownAs"], other: ["name", "kind"] },
  T3: { other: ["name", "kind"] },
  T4: { you: ["name", "kind", "street", "city", "province", "postalCode", "phone", "email"], other: ["name", "kind", "alsoKnownAs", "street", "city", "province", "postalCode", "phone", "email"] },
  T5: { you: ["name", "kind", "alsoKnownAs", "street", "city", "province", "postalCode", "phone", "email"], other: ["name", "kind", "alsoKnownAs", "street", "city", "province", "postalCode", "phone", "email"] },
  // BUILD-SPEC.md Appendix A, from each story's own words. "kind" only where the words say which ("I am an individual", "a
  // corporation", "Inc.", "two people"); the other side's entry is the first one the story names.
  "F-1": { you: ["name", "kind", "street", "city", "province", "postalCode", "phone", "email"], other: ["name", "kind", "street", "city", "province", "postalCode", "phone", "email"] },
  S1: { you: ["name", "street", "city", "province", "postalCode", "phone", "email"], other: ["name", "kind", "street", "city", "province", "postalCode", "phone", "email"] },
  S2: { you: ["name", "alsoKnownAs", "street", "city", "province", "postalCode", "phone", "email"], other: ["name", "kind", "street", "city", "province", "postalCode", "phone", "email"] },
  S3: { you: ["name", "street", "city", "province", "postalCode", "phone", "email"], other: ["name", "street", "city", "province", "postalCode", "phone"] },
  S4: { you: ["name", "street", "city", "province", "postalCode", "phone", "email"], other: ["name", "kind", "street", "city", "province", "postalCode", "phone", "email"] },
};
const NAME_BOXES = ["fullName", "firstName", "lastName", "companyName"];

/**
 * (p1-lines) THE OWNER'S DECISION OF 21 DEC 2026, after the live T5 test (page 1's entries looked empty): page 1 shows each value
 * the story gives as a line, "<label>: <value> (from your story, not yet confirmed)", and never an empty box asking for a
 * detail the story gave (name, street with its unit, city, province, postal code, phone, email, person or company, business
 * name). Read as soon as page 1 shows, before the script types anything. Fails on an empty box asking for one of the story's
 * details, on "a person or a company?" asked where the story says which, and on a detail the story gives that page 1 shows
 * nowhere (no line, nothing held).
 */
async function pageOneShowsTheStory(page: Page, run: Run) {
  const gives = STORY_GIVES[run.journey.id];
  const step = page.getByTestId("parties-step").first();
  if (!gives) return;
  if (!(await step.waitFor({ state: "visible", timeout: 30_000 }).then(() => true, () => false))) {
    run.cannot(`T${run.journey.id}-p1`, "Page 1: questions", "(p1-lines) page 1 shows each detail the story gives as a line, never an empty box asking for it", "page 1 showed no Parties step");
    return;
  }
  await page.waitForTimeout(1_500);
  const problems: string[] = [];
  for (const side of ["you", "other"] as const) {
    const details = gives[side] ?? [];
    if (!details.length) continue;
    const entry = step.locator(`[data-testid=parties-party][data-party=${side}]`).first();
    const who = side === "you" ? "your entry" : "the other side's entry";
    if (!(await entry.isVisible().catch(() => false))) { problems.push(`page 1 shows no ${who}`); continue; }
    const read = await entry.evaluate((node) => ({
      asked: [...node.querySelectorAll("[data-testid=parties-detail-ask]")].map((box) => ({ detail: box.getAttribute("data-detail") ?? "", empty: !((box.querySelector("input") as HTMLInputElement | null)?.value ?? "").trim() })),
      shown: [...node.querySelectorAll("[data-testid=parties-detail-story], [data-testid=parties-detail-held]")].map((line) => line.getAttribute("data-detail") ?? ""),
      kindAsked: Boolean(node.querySelector("[data-testid=parties-kind]")),
      kindShown: Boolean(node.querySelector("[data-testid=parties-kind-from-story]")),
    })).catch(() => null);
    if (!read) { problems.push(`${who} could not be read`); continue; }
    for (const detail of details) {
      const boxes = detail === "name" ? NAME_BOXES : [detail];
      if (detail === "kind") {
        if (read.kindAsked) problems.push(`${who} asks "a person or a company?", though the story says which`);
        continue;
      }
      const emptyAsk = read.asked.filter((box) => boxes.includes(box.detail) && box.empty).map((box) => box.detail);
      if (emptyAsk.length) problems.push(`${who} shows an empty box asking for ${[...new Set(emptyAsk)].join(", ")}, which the story gives`);
      else if (!read.shown.some((shown) => boxes.includes(shown))) problems.push(`${who} shows no line for ${detail === "name" ? "the name" : detail}, which the story gives`);
    }
  }
  run.add(`T${run.journey.id}-p1`, "Page 1: questions", "(p1-lines) page 1 shows each detail the story gives as a line, never an empty box asking for it", problems);
}

/**
 * (2) Page 1 asks only what the story did not answer (site owner's live test of 20 Dec 2026, T4, item 2): no value the story
 * gives is offered there with Yes / No / I'm not sure, and no "Your story also names". On T4, whose story gives every detail
 * of both parties, no box asks one of them and "a person or a company?" is not asked.
 */
async function pageOneOffersNothing(page: Page, run: Run) {
  const step = page.getByTestId("parties-step").first();
  const offered = await step.locator("[data-offer-choices]:has([data-testid=parties-offer-yes])").allInnerTexts().catch(() => [] as string[]);
  const others = await step.getByTestId("parties-story-others").count().catch(() => 0);
  run.add(`T${run.journey.id}-p1`, "Page 1: questions", "(2) page 1 offers no value the story gives, one line at a time", [
    ...offered.map((words) => `page 1 offers "${words.replace(/\s+/g, " ").trim().slice(0, 100)}"`),
    ...(others ? ['page 1 shows "Your story also names"'] : []),
  ]);
  if (run.journey.id !== "T4") return;
  if (!(await step.isVisible().catch(() => false))) {
    run.cannot(`T${run.journey.id}-p1`, "Page 1: questions", "(T4-2) page 1 asks no party detail the story gives", "page 1 showed no Parties step");
    return;
  }
  const given = new Set(["firstName", "lastName", "fullName", "companyName", "street", "city", "province", "postalCode", "phone", "email"]);
  const asked = await step.locator("[data-testid=parties-detail-ask]").evaluateAll((nodes) => nodes.map((node) => `${node.closest("[data-party]")?.getAttribute("data-party") ?? "?"}: ${node.getAttribute("data-detail") ?? "?"}`)).catch(() => [] as string[]);
  const kindAsked = await step.locator("[data-testid=parties-kind]").evaluateAll((nodes) => nodes.map((node) => node.closest("[data-party]")?.getAttribute("data-party") ?? "?")).catch(() => [] as string[]);
  run.add(`T${run.journey.id}-p1`, "Page 1: questions", "(T4-2) page 1 asks no party detail the story gives", [
    ...asked.filter((item) => given.has(item.split(": ")[1])).map((item) => `page 1 asks ${item}`),
    ...kindAsked.map((party) => `page 1 asks whether ${party === "you" ? "you are" : "the other side is"} a person or a company`),
  ]);
}

/** T4's details the story gives, by page 2's group (the site owner's expected values, 20 Dec 2026). */
const T4_GROUP_VALUES: Record<string, string[]> = {
  you: ["TEST Marcus Bell", "27 TEST Cedar Lane", "L4N 2K9", "705-555-0134", "marcus.bell@test-mail.example"],
  other: ["TEST Daniel Kovac", "TEST Kovac Fencing", "112 TEST Bayfield Street", "L4M 3B5", "705-555-0187", "dan@kovacfencing-test.example"],
  people: ["TEST Ravi Mehta", "TEST Laura Chen"],
};

/**
 * T4's Form 7A boxes after the one confirmation, the site owner's expected values (20 Dec 2026, item 4): plaintiff Bell /
 * TEST Marcus, 27 TEST Cedar Lane, Barrie, ON (or the form's own style), L4N 2K9, 705-555-0134, email; defendant as a person,
 * Kovac / TEST Daniel, 112 TEST Bayfield Street, Barrie, L4M 3B5, 705-555-0187, email; court Barrie, 75 Mulcaster Street;
 * principal 7,150.00; Courts of Justice Act ticked; interest from August 3, 2026.
 */
/**
 * THE LIMITATION MOMENT, ONE RULE (site owner, 20 Dec 2026, T4 round item 5): "Live rows: T1 counts from the sale date; T3 from
 * May 29, 2026; T4 from May 14, 2026 with the August 3 later-start line shown." Read from the one Counted from line under the
 * two-year deadline (app/_components/CountedFrom.tsx: data-day, and its later-start line's data-day).
 */
const LIMITATION_MOMENT: Record<string, { day: string; later?: string }> = {
  T1: { day: "2026-08-15" },
  T3: { day: "2026-05-29" },
  T4: { day: "2026-05-14", later: "2026-08-03" },
  // BUILD-SPEC.md Appendix A, each story's "limitation counted from" (the owner's expected values).
  "F-1": { day: "2026-07-31" },
  S1: { day: "2026-05-15" },
  S2: { day: "2026-04-30" },
  S4: { day: "2026-08-01" },
};
/**
 * THE COUNTED FROM LINE ONCE (the owner, 27 Dec 2026, night, item 2: "The limitation sentence shows once on the case page (the
 * next-step card), not also in 'Work out your dates'"; live L-1 showed it under the card and again under "Count my deadline").
 * Read after the run pressed "Count my deadline": no day is counted from in two visible Counted from lines.
 */
async function countedFromOnceRow(page: Page, run: Run, step: string) {
  const lines = page.getByTestId("counted-from");
  const days: string[] = [];
  for (let index = 0; index < (await lines.count()); index += 1) {
    const line = lines.nth(index);
    if (await line.isVisible().catch(() => false)) days.push((await line.getAttribute("data-day").catch(() => null)) ?? "no day");
  }
  const twice = [...new Set(days.filter((day, index) => days.indexOf(day) !== index))];
  run.add(step, "Case page", "(night 2) a Counted from line shows once on the case page", twice.map((day) => `counted from ${day} is shown ${days.filter((each) => each === day).length} times`));
}

/**
 * THE FILLED FORM'S OWN PDF (the owner, 27 Dec 2026, night, item 4: "open and screenshot Form 9A (S3) and Form 7A (L-1) PDFs"):
 * downloaded from the opened form as a person downloads it ("filled-form-download"), kept with the run, drawn page by page and
 * screenshotted as a screen of its own (Run.capture), and read: `filled` is what the site wrote in it (pdfPages.ts).
 */
/** The stories whose run presses "Check my case file" and builds the case strategy (each a model call; the owner named these). */
const CHECK_AND_STRATEGY: ReadonlySet<string> = new Set(["S3", "L-1"]);

async function filledPdf(run: Run, opened: Locator, form: string, testId = "filled-form-download"): Promise<{ step: string; filled: string; named: Record<string, string>; problem?: string }> {
  const fallback = `T${run.journey.id}-pdf-${form}`;
  const button = opened.locator(`[data-testid="${testId}"]`).first();
  if (!(await button.isVisible().catch(() => false))) return { step: fallback, filled: "", named: {}, problem: `Form ${form} shows no button to download the filled PDF` };
  const downloading = run.page.waitForEvent("download", { timeout: 120_000 });
  await press(run, button);
  const download = await downloading.catch((error: Error) => error);
  if (download instanceof Error) return { step: fallback, filled: "", named: {}, problem: `the filled Form ${form} PDF did not download within 2 minutes (${download.message.split("\n")[0].slice(0, 120)})` };
  const file = run.info.outputPath(`form-${form}.pdf`);
  await download.saveAs(file);
  const read = await readPdf(new Uint8Array(fs.readFileSync(file))).catch(() => null);
  if (!read) return { step: fallback, filled: "", named: {}, problem: `the downloaded Form ${form} could not be read as a PDF` };
  const step = await run.capture(`Form ${form} PDF`, pagesHtml(read.pages, `Form ${form}, the filled PDF as downloaded`), read.text);
  return { step, filled: read.filled, named: read.named };
}

/**
 * "CHECK MY CASE FILE" SHOWS WHAT IT FOUND (the owner's retest of test B, 27 Dec 2026, item 5: "shows nothing after running
 * (empty under 'Check again')"; seen live by the night bundle's item 4). Pressed as a person presses it, on the case page; after
 * it ran, the panel shows its list, "nothing more", or "nothing found", never nothing.
 */
async function caseCheckRow(page: Page, run: Run) {
  const panel = page.getByTestId("case-review").first();
  const button = panel.getByRole("button", { name: /Check my case file|Check again/ }).first();
  if (!(await press(run, button))) {
    run.cannot(`T${run.journey.id}-case-check`, "Check my case file", "(night 4) \"Check my case file\" shows what it found after running", "the case page shows no \"Check my case file\" button");
    return;
  }
  await run.waited(panel.getByRole("button", { name: "Check again" }).waitFor({ state: "visible", timeout: 120_000 }), "\"Check my case file\" was still checking after 2 minutes");
  await panel.scrollIntoViewIfNeeded().catch(() => {});
  const shown = await run.screen("Check my case file", [], true);
  const said = await panel.locator('li, [data-testid="case-review-nothing-more"], [data-testid="case-review-nothing-found"], [data-testid="case-review-covered"]').filter({ hasText: /\S/ }).count().catch(() => 0);
  const failedWords = (await panel.innerText().catch(() => "")).includes("could not run") ? ["the panel says the review could not run"] : [];
  run.add(shown.step, "Check my case file", "(night 4) \"Check my case file\" shows what it found after running", [...failedWords, ...(said ? [] : ["nothing shows under \"Check again\" after the check ran"])]);
}

/**
 * The words of the saved official texts (docs/sources/corpus), the dictionary a cut word is checked against: "element" is in
 * them, "elem" and "tha" are not. Read once.
 */
let corpusWords: Set<string> | null = null;
function wordsOfTheCorpus(): Set<string> {
  if (corpusWords) return corpusWords;
  const folder = path.join(process.cwd(), "docs/sources/corpus");
  // A word written at least three times: a typo or a word broken across a line in a saved text ("tha") is not a word.
  const counts = new Map<string, number>();
  for (const name of fs.readdirSync(folder).filter((each) => each.endsWith(".txt"))) for (const word of fs.readFileSync(path.join(folder, name), "utf8").toLowerCase().match(/[a-z]+/g) ?? []) counts.set(word, (counts.get(word) ?? 0) + 1);
  corpusWords = new Set([...counts].filter(([, count]) => count >= 3).map(([word]) => word));
  return corpusWords;
}

/**
 * A block's text that ends in the middle of a word ("you intend to rely on tha", "award her up to t", "each required elem."):
 * its last word is one letter other than "a" or "I", or only begins another word on the panel and is no word of the saved
 * official texts. The live S3 run of 27 Dec 2026 (night) flagged "... establish every element." under a rule without the
 * dictionary: "element" begins "elements", yet is a whole word.
 */
function cutMidWord(blocks: readonly string[]): string[] {
  // A section or rule reference ("s. 98", "ss. 3(1)–(2)", "r. 9.02 (1)", "O. Reg. 258/98") is not a word: live L-1 and S3
  // of 28 Dec 2026 flagged "... (Courts of Justice Act, s. 98)." and "... (Negligence Act, s. 3)." for their one-letter "s".
  const wordsOf = (text: string) => text.toLowerCase().replace(/\b(?:ss?|rr?|o\. reg)\.\s*[\d(][\d()./a-z–-]*/g, " ").match(/[a-z][a-z'’]*/g) ?? [];
  const inside = new Set(blocks.flatMap((block) => wordsOf(block).slice(0, -1)));
  const every = new Set(blocks.flatMap(wordsOf));
  return blocks.filter((block) => {
    const last = wordsOf(block).at(-1);
    if (!last || inside.has(last)) return false;
    if (last.length === 1) return last !== "a" && last !== "i";
    return !wordsOfTheCorpus().has(last.replace(/['’]s$/, "")) && [...every].some((word) => word !== last && word.startsWith(last));
  });
}

/**
 * CASE STRATEGY, BUILT AS A PERSON BUILDS IT (the owner's retest of test B, 27 Dec 2026, item 6: "no sentence or heading cut
 * mid-word ('you intend to rely on tha', 'award her up to t', 'each required elem.'); numbering in order with no repeats"; seen
 * live by the night bundle's item 4). "Build my case strategy" pressed on the case page; the built panel screenshotted.
 */
async function strategyRows(page: Page, run: Run) {
  const section = page.getByTestId("case-strategy").first();
  const build = section.getByRole("button", { name: "Build my case strategy" }).first();
  const neither = (step: string, why: string) => {
    run.cannot(step, "Case strategy", "(night 4) case strategy: no sentence or heading cut mid-word", why);
    run.cannot(step, "Case strategy", "(night 4) case strategy: its references numbered in order, none repeated", why);
  };
  if (!(await press(run, build))) {
    neither(`T${run.journey.id}-strategy`, "the case page shows no \"Build my case strategy\" button");
    return;
  }
  const panel = section.getByTestId("strategy-panel").first();
  await run.waited(panel.getByText(/Working through each side/).waitFor({ state: "hidden", timeout: 180_000 }), "the case strategy was still being built after 3 minutes");
  await section.scrollIntoViewIfNeeded().catch(() => {});
  const shown = await run.screen("Case strategy", [], true);
  if (!(await panel.getByTestId("checked-answer").count().catch(() => 0))) {
    const said = (await panel.innerText().catch(() => "")).replace(/\s+/g, " ").slice(-200);
    neither(shown.step, `the strategy built no answer: "${said}"`);
    return;
  }
  // Each statement without its reference numbers, and each heading.
  const blocks = (await panel.locator("h3, [data-testid=checked-answer] li > p").evaluateAll((nodes) => nodes.map((node) => {
    const copy = node.cloneNode(true) as HTMLElement;
    copy.querySelectorAll("sup").forEach((sup) => sup.remove());
    return (copy.textContent ?? "").replace(/\s+/g, " ").trim();
  })).catch(() => [] as string[])).filter(Boolean);
  run.add(shown.step, "Case strategy", "(night 4) case strategy: no sentence or heading cut mid-word", cutMidWord(blocks).map((block) => `"${block}"`));
  const numbers = (await panel.locator("[data-testid=checked-answer-references] li > span:first-child").allInnerTexts().catch(() => [] as string[])).map((text) => Number.parseInt(text, 10));
  run.add(shown.step, "Case strategy", "(night 4) case strategy: its references numbered in order, none repeated", numbers.every((n, index) => n === index + 1) ? [] : [`the references are numbered ${numbers.join(", ")}`]);
}

async function limitationMomentRows(page: Page, run: Run, step: string) {
  const want = LIMITATION_MOMENT[run.journey.id];
  if (!want) return;
  const line = page.getByTestId("counted-from").first();
  if (!(await line.isVisible().catch(() => false))) {
    run.cannot(step, "Case page", "(T4-5) the two years count from the act the claim is based on", "the page shows no Counted from line under a two-year deadline");
    if (want.later) run.cannot(step, "Case page", "(T4-5) a later day first found out is a later start, never counted", "the page shows no Counted from line");
    return;
  }
  const day = await line.getAttribute("data-day").catch(() => null);
  const words = ((await line.innerText().catch(() => "")) ?? "").replace(/\s+/g, " ").trim();
  run.add(step, "Case page", `(T4-5) the two years count from the act the claim is based on (${want.day})`, day === want.day ? [] : [`counted from ${day ?? "no day"}: "${words.slice(0, 160)}"`]);
  if (want.later) {
    const later = page.getByTestId("later-start").first();
    const laterDay = await later.getAttribute("data-day").catch(() => null);
    const laterWords = ((await later.innerText().catch(() => "")) ?? "").replace(/\s+/g, " ").trim();
    const right = laterDay === want.later && /^Your story says you first saw the problem on /.test(laterWords) && /We count from the earlier date so you don't miss it\.$/.test(laterWords);
    run.add(step, "Case page", `(T4-5) a later day first found out is a later start, never counted (${want.later})`, right ? [] : [laterDay ? `the later-start line gives ${laterDay}: "${laterWords.slice(0, 160)}"` : "no later-start line under the Counted from line"]);
  }
}

const T4_FORM_7A: [string, RegExp][] = [
  ["Plaintiff's last name or the company's name", /^Bell$/],
  ["First name of the Plaintiff", /^(?:TEST )?Marcus$/],
  ["Plaintiff's address (street number, apartment, unit number)", /^27 TEST Cedar Lane$/],
  ["Plaintiff's City/Town", /^Barrie$/],
  ["Plaintiff's province", /^(?:ON|Ont\.?|Ontario)$/],
  ["Plaintiff's postal code", /^L4N ?2K9$/],
  ["Plaintiff's phone number", /^\(?705\)?[ -]?555-0134$/],
  ["Plaintiff's email address", /^marcus\.bell@test-mail\.example$/],
  ["Defendant's last name or company's name", /^Kovac$/],
  ["Defendant's first name", /^(?:TEST )?Daniel$/],
  ["Defendant's address (street number, apartment, unit number)", /^112 TEST Bayfield Street$/],
  ["Defendant's City/Town", /^Barrie$/],
  ["Defendant's postal code", /^L4M ?3B5$/],
  ["Defendant's phone number", /^\(?705\)?[ -]?555-0187$/],
  ["Defendant's email address", /^dan@kovacfencing-test\.example$/],
  ["Small Claims Court", /Barrie/],
  ["Small Claims Court Address", /75 Mulcaster Street/],
  ["Principal amount claimed", /^7,150\.00$/],
  ["the Courts of Justice Act", /^Ticked$/],
  ["Start date for accruing prejudgement interest", /August 3, 2026|03\/08\/2026|2026-08-03|03-08-2026/],
];

/**
 * Page 2 before its one "Yes, this is right" (site owner's live test of 20 Dec 2026, T4, items 2 and 3). (y1): the story's other
 * side is on its line, waiting (page 1 no longer offers it). On T4: the groups in the owner's order, every detail in its group,
 * one Yes and no per-line choice; and the story's "Barrie" against the start's "Ottawa", asked in the owner's words, answered
 * "Barrie" as a person would.
 */
/** The screen's one filled button is `words` (site owner, 21 Dec 2026, decision 3: Overview "Go to your next step"; "Your case, together"
 *  "Yes, this is right"), read from the screen as captured at `step`. */
function onlyFilledButton(run: Run, step: string, words: string): string[] {
  const filled = run.screens.find((saved) => saved.step === step)?.filledButtons;
  if (filled === undefined) return [cannotRun("the page's buttons could not be measured")];
  return filled.length === 1 && filled[0] === words ? [] : [`filled: ${filled.length ? filled.map((each) => `"${each}"`).join(", ") : "none"}`];
}

async function pageTwoBeforeYes(page: Page, run: Run, step: string, route: Route) {
  // (B4b, option B, site owner, 27 Dec 2026) S3's "Your side of what happened" names no day page 2 lists as an event (the
  // arborist's June 2 inspection is its own event and its own evidence) and still gives the person's own account.
  if (run.journey.id === "S3" && route !== "stop-and-review") {
    const side = (await page.locator('[data-testid="flow-review-line"][data-fact~="responseFacts"] dd > span').first().innerText({ timeout: 10_000 }).catch(() => "")).replace(/\s+/g, " ").trim();
    const days = (await page.locator('[data-testid="story-event"]').evaluateAll((rows) => rows.map((row) => row.getAttribute("data-date") ?? "")).catch(() => [] as string[])).filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date));
    const repeated = days.map((date) => formatForPerson(date).replace(/^\w+, /, "").replace(/, \d{4}$/, "")).filter((day) => new RegExp(`\\b${day}(?!\\d)`).test(side));
    run.add(step, PAGE_TWO, "(B4b) \"Your side of what happened\" repeats no event page 2 lists", !side ? ['page 2 shows no "Your side of what happened"'] : repeated.length ? [`"${side.slice(0, 200)}" repeats ${repeated.join(", ")}, listed under "What happened, in order"`] : []);
  }
  const pattern = run.journey.stated.otherParty;
  if (pattern && route !== "stop-and-review") {
    const named = new RegExp(pattern, "i");
    const words = (await page.locator('[data-testid="flow-review-line"][data-fact="otherParty"] [data-party-name]').first().innerText({ timeout: 10_000 }).catch(() => "")).trim();
    run.add(step, PAGE_TWO, "(y1) other party offered", named.test(words) ? [] : [`the story names ${pattern}; page 2's other side reads "${words || "nothing"}"`]);
  }
  // (late night 1) L-1 asks for interest and names no agreed rate: the Courts of Justice Act from October 1, 2026 is suggested,
  // not yet confirmed, each line with its source under it (the owner, 27 Dec 2026, late night, decision 1).
  if (run.journey.id === "L-1") {
    const line = async (fact: string) => (await page.locator(`[data-testid="flow-review-line"][data-fact~="${fact}"]`).first().innerText({ timeout: 10_000 }).catch((error: Error) => `(no line: ${error.message.split("\n")[0].slice(0, 80)})`)).replace(/\s+/g, " ");
    const [under, from] = [await line("interestUnder"), await line("interestFrom")];
    const problems = [
      ...(/Courts of Justice Act/.test(under) && /not yet confirmed/i.test(under) && under.includes(INTEREST_SUGGESTED.under.quote) ? [] : [`"Interest claimed under" reads "${under.slice(0, 260)}"`]),
      ...(/October 1, 2026/.test(from) && from.includes(INTEREST_SUGGESTED.from.quote) ? [] : [`"Interest claimed from" reads "${from.slice(0, 260)}"`]),
    ];
    run.add(step, PAGE_TWO, "(late night 1) interest suggested: the Courts of Justice Act from October 1, 2026, not yet confirmed, each with its source", problems);
  }
  if (run.journey.id !== "T4") return;
  const groups = await page.getByTestId("together-group").evaluateAll((nodes) => nodes.map((node) => ({ id: node.getAttribute("data-group") ?? "", heading: (node.querySelector("h4")?.textContent ?? "").trim(), text: (node.textContent ?? "").replace(/\s+/g, " ") }))).catch(() => [] as { id: string; heading: string; text: string }[]);
  const order = TOGETHER_GROUPS.map((group) => group.id as string);
  const shown = groups.map((group) => group.id);
  const problems: string[] = [];
  if (shown.join(",") !== order.filter((id) => shown.includes(id)).join(",")) problems.push(`the groups are in the order ${shown.join(", ")}`);
  for (const group of TOGETHER_GROUPS) {
    const found = groups.find((item) => item.id === group.id);
    if (found && found.heading.toLowerCase() !== group.heading.toLowerCase()) problems.push(`the ${group.id} group is headed "${found.heading}"`);
  }
  for (const [id, values] of Object.entries(T4_GROUP_VALUES)) {
    const text = groups.find((group) => group.id === id)?.text ?? "";
    for (const value of values) if (!text.includes(value)) problems.push(`"${value}" is not in ${TOGETHER_GROUPS.find((group) => group.id === id)?.heading ?? id}`);
  }
  const nameLine = (await page.locator('[data-testid="flow-review-line"][data-fact="you:name"]').first().innerText().catch(() => "")).replace(/\s+/g, " ");
  if (/not known yet/i.test(nameLine)) problems.push(`"${nameLine.slice(0, 80)}"`);
  const yesCount = await page.getByTestId("story-confirm-yes").count();
  if (yesCount !== 1) problems.push(`${yesCount} "Yes, this is right" buttons`);
  const perLine = await page.locator('[data-testid=together-have] [data-testid$="-suggestion-yes"], [data-testid=together-have] [data-testid=parties-offer-yes]').count();
  if (perLine) problems.push(`${perLine} per-line Yes on page 2`);
  run.add(step, PAGE_TWO, "(T4-3) one confirmation, grouped, with one Yes", problems);
  // (T4-6) The source beside "told first" is the text the person sent, never the August 10 email; the source beside "What
  // was paid", when quoted, is whole payment sentences (the site owner's item 6, 20 Dec 2026). Each quote is read between
  // the page's curly quotes; a sentence is whole when it ends with its stop.
  const lineText = async (label: string) => (await page.locator('[data-testid="flow-review-line"]').filter({ hasText: label }).first().innerText({ timeout: 10_000 }).catch(() => "")).replace(/\s+/g, " ");
  const quotedIn = (text: string) => [...text.matchAll(/“([^”]+)”/g)].map((match) => match[1].trim());
  const told = await lineText(FLOW_ANSWER_LABELS.noticeToContractor);
  const paidLine = await lineText(UNDERSTOOD_EXTRA_LABELS.paymentHistory);
  const sources: string[] = [];
  if (!told) sources.push(`no "${FLOW_ANSWER_LABELS.noticeToContractor}" line on page 2`);
  else {
    if (!told.includes("I texted Daniel the same day with photos.")) sources.push(`"${FLOW_ANSWER_LABELS.noticeToContractor}" reads "${told.slice(0, 200)}"`);
    if (/August 10|emailed me/i.test(told)) sources.push(`"${FLOW_ANSWER_LABELS.noticeToContractor}" quotes the August 10 email`);
  }
  for (const quote of quotedIn(paidLine)) {
    if (!/[.!?]$/.test(quote)) sources.push(`"${UNDERSTOOD_EXTRA_LABELS.paymentHistory}" quotes a sentence cut short: "${quote.slice(-80)}"`);
    if (/signed a written quote|The quote says/i.test(quote)) sources.push(`"${UNDERSTOOD_EXTRA_LABELS.paymentHistory}" quotes a sentence that is not about paying`);
  }
  run.add(step, PAGE_TWO, "(T4-6) each source quote is the whole sentence that shows the value", sources);
  const ask = (await page.getByTestId("start-conflict-ask").first().innerText({ timeout: 10_000 }).catch(() => "")).trim();
  if (!ask) { run.add(step, PAGE_TWO, "(T4-3) the story and the start disagree on the city, and the person chooses", ["page 2 does not ask which city is right"]); return; }
  const choices = (await page.getByTestId("start-conflict-choice").allInnerTexts().catch(() => [] as string[])).map((words) => words.trim());
  const wanted = START_CONFLICT_ASK("Barrie", "Ottawa");
  const asked = [...(ask === wanted ? [] : [`it asks "${ask}", not "${wanted}"`]), ...(choices.join(" / ") === "Barrie / Ottawa" ? [] : [`the choices are ${choices.join(" / ") || "none"}`])];
  if (!(await press(run, page.locator('[data-testid="start-conflict-choice"][data-choice="story"]').first()))) { run.add(step, PAGE_TWO, "(T4-3) the story and the start disagree on the city, and the person chooses", [...asked, '"Barrie" could not be pressed']); return; }
  const city = page.locator('[data-testid="flow-review-line"][data-fact="you:city"]:not([data-conflict])').first();
  const chosen = await expect.poll(async () => (await city.innerText().catch(() => "")).includes("Barrie"), { timeout: 30_000, intervals: [1_000] }).toBe(true).then(() => true, () => false);
  run.add(step, PAGE_TWO, "(T4-3) the story and the start disagree on the city, and the person chooses", [...asked, ...(chosen ? [] : ['after "Barrie" was pressed, "Your city or town" does not read Barrie'])]);
}

/**
 * Page 2's one "Yes, this is right", pressed as a person presses it when it is still shown (C4 presses it first for T1 and
 * T2), then (y1): the other side's name is held, no longer waiting, and every later page reads it.
 */
async function pageTwoYes(page: Page, run: Run, step: string, route: Route) {
  const yes = page.getByTestId("story-confirm-yes").first();
  // A page with nothing waiting shows no Yes: nothing to finish, the row passes (it is planned for every story).
  if (!(await yes.isVisible().catch(() => false))) {
    run.add(step, PAGE_TWO, "(yes) \"Yes, this is right\" finishes", []);
    run.add(step, PAGE_TWO, "(y0) \"Confirmed\" and \"Go to your next step\" seen below the header", []);
  } else {
    await press(run, yes);
    // (y2) The Yes finished before the run goes on, as a person waits for it (main runs 50695286728 and 50695289464: since
    // #919 it saves the parties, then the events; T3 and T4 went to the case page at once, aborting the events' save, and the
    // case page read every fact "not yet confirmed"). Finished: its "confirmed" line, or no Yes left. The parties save's own
    // error is said as it is.
    const done = await expect.poll(async () => (await page.getByTestId("story-confirmed").isVisible().catch(() => false)) || !(await yes.isVisible().catch(() => false)), { timeout: 60_000, intervals: [1_000] }).toBe(true).then(() => true, () => false);
    // (y0) "Confirmed" and "Go to your next step" are SEEN: wholly inside the window and below the sticky header's bottom
    // edge, measured on the screen about 3 seconds after the press, with no reload and no scroll by the run (owner's live
    // Chrome test of 29 Dec 2026, item 2, screenshots 36, 119, 120: isVisible() was true while both lay under the header).
    if (!done || !(await page.getByTestId("story-confirmed").isVisible().catch(() => false))) run.add(step, PAGE_TWO, "(y0) \"Confirmed\" and \"Go to your next step\" seen below the header", ["\"Confirmed\" did not show after \"Yes, this is right\""]);
    else {
      await page.waitForTimeout(3_000);
      const seen = await page.evaluate(() => {
        const header = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
        return ["story-confirmed", "together-next-step"].map((id) => {
          const box = document.querySelector(`[data-testid="${id}"]`)?.getBoundingClientRect();
          return { id, top: box ? Math.round(box.top) : null, bottom: box ? Math.round(box.bottom) : null, header: Math.round(header), height: window.innerHeight };
        });
      }).catch(() => []);
      const hidden = seen.filter((s) => s.top === null || s.bottom === null || s.top < s.header || s.bottom > s.height);
      run.add(step, PAGE_TWO, "(y0) \"Confirmed\" and \"Go to your next step\" seen below the header", seen.length && !hidden.length ? [] : (hidden.length ? hidden : [{ id: "both", top: null, bottom: null, header: 0, height: 0 }]).map((s) => `"${s.id}" is not seen: top ${s.top}, bottom ${s.bottom}, header ends at ${s.header}, window ${s.height}`));
    }
    const saveError = (await page.getByTestId("together-parties-save-error").first().innerText().catch(() => "")).trim();
    run.add(step, PAGE_TWO, "(yes) \"Yes, this is right\" finishes", done && !saveError ? [] : [saveError ? `the parties did not save: "${saveError.slice(0, 160)}"` : '60 seconds after "Yes, this is right", it has not finished (no "confirmed" line, the Yes still shown)']);
  }
  const pattern = run.journey.stated.otherParty;
  if (!pattern || route === "stop-and-review") return;
  const named = new RegExp(pattern, "i");
  // Once confirmed, page 2 folds to "Confirmed" and one button (site owner, fix list of 22 Dec 2026, items 2 and 3): it folds
  // only when no line waits for its yes (CaseTogether.tsx `folded`), the other side's included, and the Overview holds the
  // facts from then on, where (y) and (y2) read the name on every later page (paid run 51220747902 read the folded page's
  // missing line as "nothing").
  const folded = await expect.poll(async () => (await page.locator('[data-testid="together-have"][data-folded="yes"]').count()) > 0, { timeout: 30_000, intervals: [1_000] }).toBe(true).then(() => true, () => false);
  // A folded page confirmed every line, the other side's included, so the name counts as given from here on and (y), (y2) and
  // (E7) read it on the later pages (the paid runs 51220747902 and 51220752083: returning here before recording it left every
  // story's (y) and (y2) as "never ran").
  const confirmed = folded && (await page.getByTestId("story-confirmed").isVisible().catch(() => false));
  if (folded) run.add(step, PAGE_TWO, "(y1) other party accepted", confirmed ? [] : ['page 2 folded with no "Confirmed" line']);
  const name = page.locator('[data-testid="flow-review-line"][data-fact="otherParty"] [data-party-name]').first();
  const held = folded ? confirmed : await expect.poll(async () => (await name.getAttribute("data-suggested").catch(() => "yes")) === null && named.test(await name.innerText().catch(() => "")), { timeout: 30_000, intervals: [1_000] }).toBe(true).then(() => true, () => false);
  const words = folded ? (await page.locator("main").innerText().catch(() => "")) : (await name.innerText().catch(() => "")).trim();
  if (!folded) run.add(step, PAGE_TWO, "(y1) other party accepted", held ? [] : [`30 seconds after "Yes, this is right", the other side's line reads "${words || "nothing"}"${(await name.getAttribute("data-suggested").catch(() => null)) ? ", still waiting" : ""}`]);
  if (held) {
    const value = named.exec(words)?.[0] ?? pattern;
    run.given.push({ what: "The other party", value, where: "chat-yes", facts: ["otherParty"] });
    // Whom the own claim is against, answered "The person suing me" on page 1 before this Yes confirmed the name (since #919),
    // shows as that name from now on (E7).
    for (const given of run.given) if (/suing me/i.test(given.value)) given.shownAs = [...new Set([...(given.shownAs ?? []), value])];
  }
}

/**
 * Page 1 of the two pages (site owner, 1 Dec 2026), "Your case": where the person is (the situation questions, answered by
 * the harness's handler as they show), the city and the story, Continue; then every question on the same page, each
 * answered as a person answers it (saved as typed: no Save button), and "Show me my case". Returns when it was pressed.
 * The stop-and-review route answers nothing but what "Show me my case" waits for, with "I'm not sure", and presses it.
 */
async function pageOne(page: Page, run: Run, route: Route): Promise<number> {
  const { journey } = run;
  const outcome = journey.answers?.outcome;
  const outcomeAsked = (q: string) => /\boutcome\b|asking the court|want the court|what do you want/i.test(q);
  await page.goto("/?path=small-claims");
  await expect(page.getByTestId("court-path-location-gate-ready")).toBeVisible({ timeout: 60_000 });
  // The first screen as the person first sees it: the one notice, and the first situation question (rules (j), (c)).
  await run.screen("Page 1: Your case");
  await page.getByLabel("City or municipality").fill(journey.city);
  await page.getByLabel(STORY_LABEL, { exact: true }).fill(journey.story);
  await page.getByTestId("read-story").click();
  const homeNotice = page.getByTestId("home-notice");
  if (await homeNotice.waitFor({ state: "visible", timeout: 10_000 }).then(() => true, () => false)) {
    await run.screen("Page 1: first-use notice");
    await homeNotice.getByTestId("acknowledgement-checkbox").check();
    await homeNotice.getByTestId("acknowledgement-continue").click();
  }
  // While the story is read, the line naming what is happening (finding 8), and how long the reading took, from the
  // press to the questions (the page's own time, not the model's alone).
  const readStarted = Date.now();
  const waiting = await page.getByTestId("read-progress").waitFor({ state: "visible", timeout: 5_000 }).then(() => true, () => false);
  if (waiting) await run.screen("Page 1: reading your story");
  // (W1) The owner's waiting line (20 Dec 2026), and under it a progress line from READING_STEPS (it moves by time).
  const waitingNote = waiting ? (await page.getByTestId("read-progress-note").innerText().catch(() => "")).trim() : "";
  const waitingStep = waiting ? (await page.getByTestId("read-progress-step").innerText().catch(() => "")).trim() : "";
  run.add(`T${journey.id}-p1`, "Page 1: reading your story", "(W1) the waiting line in the owner's words (READING_PROGRESS.reading), a progress line under it", [
    ...(waiting ? [] : ["no waiting line showed within 5 seconds of \"Read my story\""]),
    ...(waiting && waitingNote !== READING_PROGRESS.reading ? [`the waiting line says "${waitingNote}"`] : []),
    ...(waiting && !READING_STEPS.some((step) => step.words === waitingStep) ? [`the progress line under it says "${waitingStep}"`] : []),
  ]);
  // Every reading shows its card and it stays until Continue (round of 15 Dec 2026, E8): the story's person continues with
  // Small Claims, the court they chose.
  const card = page.getByTestId("case-understanding");
  // Page 1 waits up to READING_LAST_WAIT_MS (240 s) for the reading (site owner, 20 Dec 2026), so this waits a little longer.
  await run.waited(expect(card.or(page.getByTestId("case-questions")).first()).toBeVisible({ timeout: READING_LAST_WAIT_MS + 20_000 }), "neither the \"Here is what we understood\" card nor page 1's questions showed after the story was read");
  // (W2) The reading came back inside page 1's wait: its card shows, not the message page 1 shows when the reading did not
  // come back (T4's reading was cut off at the old 90 s on main runs 50704905045 and 50704908204; production case c0fcf711).
  {
    const cardShown = await card.isVisible().catch(() => false);
    const readFor = Math.round((Date.now() - readStarted) / 1000);
    const stoppedWhy = (await page.getByTestId("reading-stopped").count().catch(() => 0)) ? await page.getByTestId("reading-stopped").getAttribute("data-why").catch(() => "") : "";
    run.add(`T${journey.id}-p1`, "Page 1: reading your story", "(W2) the reading finishes within page 1's wait (4 minutes): its card shows", [
      ...(cardShown ? [] : [stoppedWhy ? `the reading did not come back: page 1 said so ("${stoppedWhy}") after ${readFor} s` : `no card after ${readFor} s`]),
      ...(cardShown && readFor * 1000 > READING_LAST_WAIT_MS ? [`the card showed after ${readFor} s, past page 1's wait`] : []),
    ]);
  }
  if (await card.isVisible().catch(() => false)) {
    await run.screen("Page 1: Here is what we understood");
    // E1 (round of 18 Dec 2026: "one Continue button (T1 saw 'Continue with Small Claims' and 'Continue' together)"): while
    // the card shows, its Continue is the only way on; the story form's own button is not drawn beside it.
    const formButton = await page.getByTestId("read-story").count();
    const cardWays = await card.getByTestId("case-understanding-continue-suggested").or(card.getByTestId("case-understanding-continue-chosen")).count();
    run.add(`T${journey.id}-p1`, "Page 1: Here is what we understood", "(E1) one Continue: the card's, not the story form's beside it", [
      ...(formButton ? ["the story form's \"Continue\" is drawn beside the card's"] : []),
      ...(cardWays ? [] : ["the card shows no way on"]),
    ]);
    // E8: the card waits for its Continue. Before the fix it was drawn and the questions opened about a second later.
    await page.waitForTimeout(3_000);
    const stayed = await card.isVisible().catch(() => false);
    run.add(`T${journey.id}-p1`, "Page 1: Here is what we understood", "(e8) the card stays until Continue", stayed ? [] : ["the card closed by itself within 3 seconds, before Continue was pressed"]);
    await readingSummaryRows(page, run, journey.id);
    await press(run, page.getByTestId("case-understanding-continue-chosen").or(page.getByTestId("case-understanding-continue-suggested")).first());
  } else {
    run.cannot(`T${journey.id}-p1`, "Page 1: Here is what we understood", "(e8) the card stays until Continue", "the \"Here is what we understood\" card never showed");
    run.cannot(`T${journey.id}-p1`, "Page 1: Here is what we understood", "(E1) one Continue: the card's, not the story form's beside it", "the \"Here is what we understood\" card never showed");
    if (journey.id === "T1") run.cannot(`T${journey.id}-p1`, "Page 1: Here is what we understood", "(A6) the summary never says the texts called the transmission fine", "the \"Here is what we understood\" card never showed");
    if (journey.id === "T2") run.cannot(`T${journey.id}-p1`, "Page 1: Here is what we understood", "(A6) the summary names the person suing, as the story does", "the \"Here is what we understood\" card never showed");
  }
  if (!(await visible(page, "case-questions", 120_000))) {
    run.add(`T${journey.id}-p1`, "Page 1", "reached", ["page 1's questions never showed under the story"]);
    return Date.now();
  }
  run.add(`T${journey.id}-p1`, "Page 1", "reached", []);
  run.seen.readSeconds = Math.round((Date.now() - readStarted) / 1000);
  await neverTheFormWithoutTheReading(page, run);
  await pageOneShowsTheStory(page, run);
  await run.screen("Page 1: questions", await page.getByTestId("flow-question").allInnerTexts().catch(() => []));
  if (journey.id === "T1" || journey.id === "T2") await nameBeforeAccountEmail(page, run);
  if (journey.answers?.ownDetails) await fillOwnDetails(page, run);
  // (E3, owner's round of 18 Dec 2026) T2's business name, typed on the Parties step as the owner did in Chrome ("Ruiz
  // Landscaping"); the (E3) row reads it on page 2, the case page and the Case file. A box that cannot be typed is a failure.
  if (journey.id === "T2") await typeOwnBusinessName(page, run, "TEST Ruiz Landscaping");
  if (journey.id === "T1" || journey.id === "T2") await provinceChangeOpens(page, run);
  await pageOneOffersNothing(page, run);
  if (journey.answers?.parties) await answerParties(page, run, journey.answers.parties);
  if (journey.id === "T1") await storyKindShown(page, run);
  // A question is open while it has no "Saved" line; one answered stays shown with its answer (it never jumps away).
  const open = () => page.getByTestId("flow-question").evaluateAll((rows) => rows.filter((row) => !row.querySelector("[data-testid^=answer-saved-], [data-testid^=answer-unsure-]")).map((row) => ({ field: row.getAttribute("data-question-id") ?? "", text: (row as HTMLElement).innerText, facts: (row.getAttribute("data-facts") ?? "").split(",").filter(Boolean), control: row.querySelector("[data-testid=court-office-choice]") ? "court-office" : row.querySelector("select") ? "select" : row.querySelector("[data-testid^=own-claim-]") ? "own-claim" : row.querySelector("input[type=text]") ? "date" : "text" }))).catch(() => [] as { field: string; text: string; facts: string[]; control: string }[]);
  const settle = async () => { await page.waitForTimeout(1_500); await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {}); };
  const unsureId = (field: string) => (field === "defendantsClaim" ? "own-claim-unsure" : `flow-unsure-${field}`);
  if (route === "stop-and-review") {
    // Only what the button waits for, "I'm not sure" on each (Chrome's second route, I1c: stop and go on).
    for (const { field, text, facts } of await open()) {
      if (!(await page.getByTestId("show-my-case-confirm").isDisabled().catch(() => false))) break;
      await press(run, page.getByTestId(unsureId(field)));
      run.given.push({ what: text.split("\n")[0].slice(0, 80), value: NOT_SURE, where: "unsure", facts });
      await page.waitForTimeout(300);
    }
  } else {
    // Every question answered as a person answers it (site owner, 29 Nov 2026): a question about what the story states gets
    // the story's own sentence; a Yes / No the story answers gets "Yes"; every other box gets "I do not know yet" typed; the
    // kind with no `kind` answer gets the first kind the reading offered, else "I'm not sure". Each answer is kept with the
    // facts its question asks (data-facts), so rule (i) looks for it on that fact's line. A question still open after its
    // answer was saved is asked again (rule (v)).
    const sentenceOf = (fact: string) => { const words = new RegExp(journey.stated[fact], "i"); return journey.story.split(/(?<=[.!?])\s+/).find((sentence) => words.test(sentence)); };
    const answered = new Map<string, string>();
    const give = (field: string, text: string) => { answered.set(field, text); run.answers.push({ kind: "answer", surface: "flow-question", id: field, screen: "/", text: text === NOT_SURE ? "unsure" : text, at: Date.now() * 1000 }); };
    // (A5, round of 18 Dec 2026) Every question page 1 asks about what the person wants, by the facts it asks.
    const wantAsked = new Map<string, string[]>();
    for (let round = 0; round < 4; round += 1) {
      const fields = await open();
      for (const item of fields) if (item.facts.some((fact) => fact === "wants" || fact === "outcome")) wantAsked.set(item.field, item.facts);
      const again = fields.filter((item) => answered.has(item.field));
      if (again.length) run.add(`T${journey.id}-q${round}`, "Page 1: questions", "(v) not asked again", again.map((item) => `asked again after "${answered.get(item.field)}": "${item.text.split("\n")[0].slice(0, 100)}"`));
      if (!fields.length) break;
      for (const { field, text, facts, control } of fields) {
        const first = text.split("\n")[0];
        const unsureButton = async () => {
          await press(run, page.getByTestId(unsureId(field)));
          run.given.push({ what: first.slice(0, 80), value: NOT_SURE, where: "unsure", facts });
          run.answers.push({ kind: "answer", surface: "flow-question", id: field, screen: "/", text: "unsure", at: Date.now() * 1000 });
        };
        if (answered.has(field)) { await unsureButton(); await page.waitForTimeout(400); continue; }
        // The story's own value for the question, by its words (ASKS) or, failing that, by the fact the question itself names
        // (data-facts): a question about a fact the story gives is answered with the story's sentence, never "I do not know yet"
        // (owner, 6 Dec 2026: the stories answer from the answer key's facts). Page-1 answers still come only from the story.
        const stated = Object.keys(journey.stated).find((fact) => ASKS[fact]?.test(first)) ?? Object.keys(journey.stated).find((fact) => facts.includes(fact));
        const against = (answerKey().stories[journey.id] as { factsGiven?: { page1?: { amountAgainst?: string } } } | undefined)?.factsGiven?.page1?.amountAgainst;
        const againstQuestion = Boolean(against) && facts.includes("amount") && /\bagainst you\b|\byou owe\b|\b(?:his|her|their|the other side's|the defendant's) claim\b/i.test(first);
        if (control === "own-claim") {
          // The person being sued is asked once whether they have their own claim (28 Nov 2026): yes, unless OWN_CLAIM=no or the
          // story makes no claim of its own (answers.ownClaim "no": paid run 51358604576, S3 answered Yes and its pages showed
          // "A claim of your own against TEST Paula Grant: Yes", which its story never says).
          const noOwnClaim = process.env.OWN_CLAIM === "no" || journey.answers?.ownClaim === "no";
          await press(run, page.getByTestId(noOwnClaim ? "own-claim-no" : "own-claim-yes"));
          give(field, noOwnClaim ? "No" : "Yes");
        } else if (control === "court-office" && (await page.locator("[data-testid=court-office-choice][data-mode=filed]").count()) > 0) {
          // (C3, round of 18 Dec 2026: "The person being sued gets the same court office chooser") Where a case already
          // started is: the official list, searched by the person's city, its first office chosen as a person picks it.
          const search = page.getByTestId("court-office-search").first();
          await search.fill(journey.city).catch(() => {});
          let option = page.getByTestId("court-office-option").first();
          if (!(await option.isVisible().catch(() => false))) { await search.fill("").catch(() => {}); option = page.getByTestId("court-office-option").first(); }
          const city = (await option.getAttribute("data-office").catch(() => null)) ?? "";
          const shown = await option.isVisible().catch(() => false);
          if (shown) { await press(run, option); run.given.push({ what: first.slice(0, 80), value: city, where: "choice", facts }); give(field, city); await officeChosenAlone(page, run, `T${journey.id}-q${round}`, field); }
          const chosen = shown ? await page.getByTestId(`flow-answer-chosen-${field}`).first().waitFor({ state: "visible", timeout: 15_000 }).then(() => true, () => false) : false;
          run.add(`T${journey.id}-q${round}`, "Page 1: questions", "(C3) the person sued chooses the court office from the official list", !shown ? ["the official list showed no office to choose"] : chosen ? [] : [`"${city}" was pressed but "You chose" never showed it`]);
          if (!shown) await unsureButton();
        } else if (control === "court-office") {
          // Where the person bringing the case will file (round of 10 Dec 2026, Part 4.6): the first office suggested, as a person
          // picks it, kept with the city it saved; none suggested, "I'm not sure". The suggestions are on the page-1 screen above.
          const suggested = page.getByTestId("court-office-choose").first();
          if (await suggested.isVisible().catch(() => false)) {
            // (H2, round of 15 Dec 2026: "The 59-office list folds behind 'Choose a different office' when an office is
            // suggested or chosen") With an office suggested, the official list is folded, closed, under the owner's words.
            const fold = page.getByTestId("court-office-different");
            const foldOpen = await fold.evaluate((el) => (el as HTMLDetailsElement).open).catch(() => null);
            const listShown = await page.getByTestId("court-office-list").isVisible().catch(() => false);
            const foldWords = (await fold.locator("summary").innerText().catch(() => "")).trim();
            run.add(`T${journey.id}-q${round}`, "Page 1: questions", `(H2) the office list folds under "${COURT_OFFICE_TO_FILE.different}" when an office is suggested`, [
              ...(foldOpen === null ? ["no fold over the official list though an office is suggested"] : foldOpen ? ["the fold over the official list is open on arrival"] : []),
              ...(listShown ? ["the 59-office list is shown open under the suggestion"] : []),
              ...(foldOpen !== null && foldWords !== COURT_OFFICE_TO_FILE.different ? [`the fold reads "${foldWords}"`] : []),
            ]);
            const city = (await suggested.getAttribute("data-office").catch(() => null)) ?? "";
            await press(run, suggested);
            run.given.push({ what: first.slice(0, 80), value: city, where: "choice", facts });
            give(field, city);
            await officeChosenAlone(page, run, `T${journey.id}-q${round}`, field);
          } else {
            run.cannot(`T${journey.id}-q${round}`, "Page 1: questions", `(H2) the office list folds under "${COURT_OFFICE_TO_FILE.different}" when an office is suggested`, "the court office question suggested no office, so the fold over the official list cannot be checked");
            await unsureButton();
          }
        } else if (outcome && outcomeAsked(text)) {
          await page.getByTestId(`flow-answer-${field}`).fill(outcome).catch(() => {});
          if (!run.given.some((g) => g.what === "Outcome")) run.given.push({ what: "Outcome", value: outcome, where: "typed", facts });
          give(field, outcome);
        } else if (field !== "sc-orient-dispute-category" && control === "select") {
          // A Yes / No the story answers: Yes. A choice of other words (whom the own claim is against): its first choice, as a
          // person picks it (a script defect on the preview, 1 Dec 2026: "Yes" is not one of them, so nothing was saved).
          const box = page.getByTestId(`flow-answer-${field}`);
          const choices = await box.locator("option").evaluateAll((options) => (options as HTMLOptionElement[]).map((option) => option.value).filter(Boolean)).catch(() => [] as string[]);
          // A yes/no the story must leave to the person (item 7's estimate question): the story's own answer from its key.
          const given = facts.map((fact) => journey.answers?.yesNo?.[fact]).find(Boolean);
          const pick = choices.includes("Yes") ? (given ?? (stated ? "Yes" : null)) : choices[0] ?? null;
          // Whom the own claim is against shows as that party's name (round of 15 Dec 2026, E7: "Who your own claim is against:
          // TEST Stoneline Concrete Ltd."), so "The person suing me" is kept when the other party's name is on the line.
          const shownAs = field === "sc-own-claim-against" && /suing me/i.test(pick ?? "") ? run.given.filter((g) => g.what === "The other party").map((g) => g.value) : undefined;
          if (pick) { await box.selectOption(pick).catch(() => {}); run.given.push({ what: first.slice(0, 80), value: pick, where: "choice", facts, ...(shownAs?.length ? { shownAs } : {}) }); give(field, pick); }
          else await unsureButton();
        } else if (field !== "sc-orient-dispute-category") {
          const words = (againstQuestion && against) || (stated && sentenceOf(stated)) || NOT_SURE;
          const box = page.getByTestId(`flow-answer-${field}`);
          // Typed as a person types, then the box is left (it saves as typed, and at once when left).
          await press(run, box);
          await page.keyboard.type(words).catch(() => {});
          await box.press("Tab").catch(() => {});
          run.given.push({ what: first.slice(0, 80), value: words, where: words === NOT_SURE ? "unsure" : "typed", facts });
          give(field, words);
        } else if (!(process.env.ANSWER_KIND || journey.answers?.kind)) {
          const offered = await page.getByTestId("flow-kinds-show-all").isVisible().catch(() => false);
          const box = page.getByTestId(`flow-answer-${field}`);
          const pick = offered ? await box.locator("option").evaluateAll((options) => (options as HTMLOptionElement[]).map((option) => ({ value: option.value, name: (option.textContent ?? "").trim() })).find((option) => option.value)).catch(() => undefined) : undefined;
          if (pick) { await box.selectOption(pick.value); run.given.push({ what: "Kind of claim", value: pick.name, where: "choice", facts, shownAs: kindShownAs(pick.value) }); give(field, "the kind"); }
          else await unsureButton();
        } else {
          const box = page.getByTestId(`flow-answer-${field}`);
          if (process.env.ANSWER_KIND) await box.selectOption(process.env.ANSWER_KIND);
          else {
            const wanted = journey.answers!.kind!.replace(/ -- /g, " — ");
            const find = () => box.locator("option").evaluateAll((options, name) => (options as HTMLOptionElement[]).find((option) => (option.textContent ?? "").replace(/ -- /g, " — ").trim() === name)?.value ?? "", wanted);
            let value = await find();
            // Not among the kinds that fit the story: "Show all kinds of claim", as a person would (a script defect on the
            // preview, 2 Dec 2026: story 13's kind was behind it, and the script stopped).
            if (!value && (await page.getByTestId("flow-kinds-show-all").isVisible().catch(() => false))) { await page.getByTestId("flow-kinds-show-all").click(); value = await find(); }
            if (!value) throw new Error(`the kind "${wanted}" is not in the list`);
            await box.selectOption(value);
            run.given.push({ what: "Kind of claim", value: wanted, where: "typed", facts, shownAs: kindShownAs(value) });
          }
          give(field, "the kind");
        }
        await page.waitForTimeout(400);
      }
      await settle();
      if (round === 0 && (await open()).length) await run.screen("Page 1: questions for the answers given", await page.getByTestId("flow-question").allInnerTexts().catch(() => []));
    }
    // (v) is a row even when no question came back (owner, 18 Dec 2026: a row is never left out because nothing failed).
    if (!run.rows.some((row) => row.rule.startsWith("(v) not asked again"))) run.add(`T${journey.id}-q`, "Page 1: questions", "(v) not asked again", []);
    // (A5, round of 18 Dec 2026: "What you want: asked once on page 1 when the story doesn't say, for both sides") T2's story
    // says nothing of what the person being sued wants: page 1 asks it once, as theirs (outcome), never the suing side's (wants).
    if (journey.id === "T2") {
      const asked = [...wantAsked.entries()];
      run.add(`T${journey.id}-q`, "Page 1: questions", "(A5) the person being sued is asked what they want, once", [
        ...(asked.some(([, facts]) => facts.includes("outcome")) ? [] : ["page 1 never asked what the person being sued wants"]),
        ...(asked.length > 1 ? [`asked in ${asked.length} questions: ${asked.map(([field]) => field).join(", ")}`] : []),
        ...asked.filter(([, facts]) => facts.includes("wants")).map(([field]) => `asked in the suing side's question ${field}`),
      ]);
    }
    // Still open after the last round: "I'm not sure" on each, so the run reaches page 2 (its rows already failed).
    for (const { field } of await open()) { await press(run, page.getByTestId(unsureId(field))); await page.waitForTimeout(300); }
  }
  // (7) Item 7 (site owner, 20 Dec 2026): "a fixture where the contractor quoted $5,000 and billed $6,200 is asked and, on
  // Yes, shown". Q1's story states the estimate, so the script answers the approved question Yes; page 2's key then holds the
  // point. T3's "never asked and never shown" is its neverShown list (the question's words and every name of the point).
  if (journey.id === "Q1") {
    const asked = run.given.filter((given) => /an estimate of the price/i.test(given.what));
    run.add(`T${journey.id}-q`, "Page 1: questions", "(7) the estimate question is asked once and answered Yes", asked.length === 1 && asked[0].value === "Yes" ? [] : [asked.length ? `asked ${asked.length} time(s), answered ${asked.map((given) => given.value).join(", ")}` : "the estimate question was never asked"]);
  }
  await settle();
  const done = await run.screen("Page 1: questions answered", await page.getByTestId("flow-question").allInnerTexts().catch(() => []));
  // Part 3.6, second part (round of 10 Dec 2026): B1's story says the neighbour's son did it, so the person suing is asked
  // for the parent's name on the other party's entry; D1's neighbour is not a child, so it is not.
  const asksParent = (await page.getByTestId("parties-child-parent").count()) > 0;
  if (journey.id === "B1") run.add(done.step, "Page 1: questions answered", "(3.6) the parent's name is asked", asksParent ? [] : ["the other party's entry does not ask for the parent's name"]);
  if (journey.id === "D1") run.add(done.step, "Page 1: questions answered", "(3.6) no parent's name for an adult", asksParent ? ["the other party's entry asks for a parent's name"] : []);
  // (t) Page 1 leads on: "Show me my case" is there and can be pressed once every question is answered or "I'm not sure".
  const show = page.getByTestId("show-my-case-confirm");
  const shown = await show.isVisible().catch(() => false);
  const enabled = shown && !(await show.isDisabled().catch(() => true));
  run.add(done.step, "Page 1: questions answered", "(t) next step reachable", !shown ? ["page 1 has no \"Show me my case\" button"] : !enabled ? [`"Show me my case" cannot be pressed: ${(await page.getByTestId("show-my-case-waits").innerText().catch(() => "no reason shown")).slice(0, 200)}`] : []);
  const pressedAt = Date.now();
  if (enabled) await press(run, show);
  // A save that fails says what failed and does not loop (site owner, 1 Dec 2026, finding 1).
  const failed = await page.getByTestId("show-my-case-error").waitFor({ state: "visible", timeout: 5_000 }).then(() => true, () => false);
  run.add(done.step, "Page 1: questions answered", "saved", !failed ? [] : [`"Show me my case" did not save: ${(await page.getByTestId("show-my-case-error").innerText().catch(() => "")).slice(0, 200)}`]);
  return pressedAt;
}

/** One story, start to end, in the signed-in account the page already has. */
async function follow(page: Page, run: Run, route: Route = "chat") {
  const { journey } = run;
  const id = journey.id;
  // The owner's forced failure (14 Dec 2026, round 3.5): in the stop-and-review play the story-fit request gets the answer
  // the route itself gives when the AI call fails or times out ({fit: null, skipped: "read-failed"}), so page 2 must show the
  // full list (checked where page 2 is read). Not request.abort(): a refused request is a console fault on the page, which
  // the run rightly counts as one (live run 49350887038, T8b-06 and T8b-17).
  let fitAsked = 0;
  if (route === "stop-and-review") {
    await page.route("**/api/case/story-fit", (request) => {
      fitAsked += 1;
      return request.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, fit: null, skipped: "read-failed" }) });
    });
  }
  const outcome = journey.answers?.outcome;
  const outcomeAsked = (q: string) => /\boutcome\b|asking the court|want the court|what do you want/i.test(q);
  await autoAnswerSituation(page, startAnswersOf(journey.start));
  // The home page's "Before you start" notice is read and answered here, as the person sees it, not by the harness's
  // stand-in (Chrome on #580 (G): "not a law firm" twice on the first intake screen; the stand-in ticked it unseen).
  await page.addInitScript((flag) => window.sessionStorage.setItem(flag, "1"), HOME_NOTICE_BY_SPEC);
  // The new Small Claims flow (SC_FLOW_V2 on) is two pages (site owner, 1 Dec 2026): page 1 here, page 2 below.
  const v2 = FLOW === "v2";
  let pressedAt = 0;
  if (v2) pressedAt = await pageOne(page, run, route);
  if (!v2) {
  // 1. Home: the city, the story, "Continue to Small Claims intake"; the reading card.
  await page.goto("/?path=small-claims");
  await expect(page.getByTestId("court-path-location-gate-ready")).toBeVisible({ timeout: 60_000 });
  await page.getByLabel("City or municipality").fill(journey.city);
  await page.getByLabel(STORY_LABEL, { exact: true }).fill(journey.story);
  await page.getByRole("button", { name: "Continue to Small Claims intake" }).click();
  const homeNotice = page.getByTestId("home-notice");
  if (await homeNotice.waitFor({ state: "visible", timeout: 10_000 }).then(() => true, () => false)) {
    await run.screen("Home: first-use notice");
    await homeNotice.getByTestId("acknowledgement-checkbox").check();
    await homeNotice.getByTestId("acknowledgement-continue").click();
  }
  const card = page.getByTestId("case-understanding");
  if (await visible(page, "case-understanding", 120_000)) {
    const asks = await card.locator("[data-testid=case-understanding-questions] li label > span").allInnerTexts().catch(() => []);
    await run.screen("Home: Here is what we understood", asks);
    // The outcome, in the story's own words, when the card asks it (rule (i): it is then kept everywhere).
    const outcomeBox = card.locator("[data-testid=case-understanding-questions] li").filter({ hasText: /outcome|asking the court|want/i }).locator("input").first();
    if (outcome && (await outcomeBox.isVisible().catch(() => false))) {
      await outcomeBox.fill(outcome);
      run.given.push({ what: "Outcome", value: outcome, where: "typed" });
      await press(run, page.getByTestId("case-understanding-update"));
      await page.waitForTimeout(3_000);
      await page.waitForLoadState("networkidle", { timeout: 60_000 }).catch(() => {});
      await run.screen("Home: after my answers", await card.locator("[data-testid=case-understanding-questions] li label > span").allInnerTexts().catch(() => []));
    }
    await press(run, page.getByTestId("case-understanding-continue-suggested").or(page.getByTestId("case-understanding-continue-chosen")).first());
  }
  await page.waitForURL(/\/builder\?.*intake=/, { timeout: 120_000 });
  // 2. Start: the first-use notice.
  for (let round = 0; round < 4; round++) {
    await page.waitForTimeout(1_500);
    const notice = page.getByTestId("acknowledgement-checkbox");
    if (!(await notice.isVisible().catch(() => false))) break;
    // The screen as the person first sees it, notice and all (Chrome on #580 (G): "not a law firm" twice on "Before you
    // start"; the script read the screen only after the notice was gone).
    if (round === 0) await run.screen("Builder: first-use notice");
    await notice.check().catch(() => {});
    await press(run, page.getByTestId("acknowledgement-continue"));
  }
  await run.screen("Builder: start");
  // Chrome's second route (I1c): straight to "Stop initial questions and review".
  if (route === "stop-and-review") await page.getByTestId("intake-start-review").filter({ visible: true }).first().click({ timeout: 30_000 }).catch(() => {});
  // 3. The chat, one screen per card or question.
  const choose = page.getByRole("button", { name: /Answer questions one at a time/ });
  if (route === "chat" && (await choose.first().isVisible({ timeout: 20_000 }).catch(() => false))) await choose.first().click();
  const send = page.getByTestId("guided-send-saved-story");
  if (route === "chat" && (await send.isVisible({ timeout: 10_000 }).catch(() => false))) await send.click();
  let last = "";
  for (let i = 0; route === "chat" && i < 25; i++) {
    const proposals = page.getByTestId("story-proposals");
    const suggestion = page.getByTestId("claim-type-suggestion");
    const question = page.locator("[data-testid=guided-message][data-from=assistant]").last();
    const finished = page.getByText("That's everything needed for now");
    await run.waited(expect(finished.or(proposals).or(suggestion).or(question).first()).toBeVisible({ timeout: 120_000 }), "the chat showed no next message, question or suggestion");
    await page.waitForTimeout(800);
    const phase = (await page.getByTestId("intake-review").getAttribute("data-phase").catch(() => null)) ?? "";
    if (/^(?:reviewing|user-confirmed)$/.test(phase) || (await finished.isVisible().catch(() => false))) break;
    if (await proposals.isVisible().catch(() => false)) {
      // Each card is a story-proposal-row (a script defect in the baseline read "li" and found none).
      const rows = await proposals.locator("[data-testid=story-proposal-row]").allInnerTexts().catch(() => []);
      await run.screen("Chat: from your story (Yes / No / I'm not sure)", rows);
      // (i): each value said Yes to is an answer the person gave.
      for (const row of rows) { const offered = offeredValue(row); if (offered.value) run.given.push({ what: offered.what, value: offered.value, where: "chat-yes" }); }
      await chooseOffers(proposals, "yes");
      await press(run, proposals.getByTestId("story-proposals-continue"));
      await page.waitForTimeout(2_000);
      continue;
    }
    if (await suggestion.isVisible().catch(() => false)) {
      await run.screen("Chat: kind of claim suggested");
      await press(run, suggestion.getByRole("button").first());
      continue;
    }
    const text = (await question.innerText().catch(() => "")).replace(/\s+/g, " ");
    if (!text || text === last) break;
    last = text;
    await run.screen("Chat: question", [text]);
    const qid = await question.getAttribute("data-question-id").catch(() => null);
    const box = qid ? page.locator(`[data-testid=guided-answer][data-question-id="${qid}"]`) : page.getByTestId("guided-answer").last();
    if (!(await box.isVisible({ timeout: 10_000 }).catch(() => false))) break;
    const before = await page.locator("[data-testid=guided-message]").count();
    const typeOutcome = Boolean(outcome && outcomeAsked(text.split(/Why we ask/i)[0]));
    await box.fill(typeOutcome ? outcome! : NOT_SURE);
    if (typeOutcome && !run.given.some((g) => g.where === "typed")) run.given.push({ what: "Outcome", value: outcome!, where: "typed" });
    await press(run, box.locator("xpath=..").getByRole("button", { name: "Send", exact: true }));
    await run.waited(expect.poll(() => page.locator("[data-testid=guided-message]").count(), { timeout: 120_000 }).toBeGreaterThan(before + 1), "the chat's reply never came");
  }
  // 4. The review: (i) every value said Yes to is in its summary.
  const panel = page.getByTestId("intake-review");
  if (await visible(page, "intake-review", 60_000)) {
    if ((await panel.getAttribute("data-phase")) === "collecting") await press(run, page.getByTestId("intake-start-review").filter({ visible: true }).first());
    await run.waited(expect(panel).toHaveAttribute("data-phase", /reviewing|user-confirmed/, { timeout: 60_000 }), "the review never opened: it stayed on collecting answers");
    const asks = await panel.locator("[data-testid=intake-initial-question]").allInnerTexts().catch(() => []);
    const review = await run.screen("Review", asks);
    run.add(review.step, "Review", "(i) kept", keptProblems(run.given.filter((g) => g.where === "chat-yes" || g.where === "typed"), review.text));
    // The person's own details, with made-up values, where the review asks them (rule (k)): story 8 only.
    if (journey.answers?.ownDetails) {
      for (const [detail, value] of Object.entries(OWN_TEST_DETAILS)) {
        const box = page.locator(`input[data-testid="parties-input-${detail}"][aria-label*="(you):"]`).first();
        if (!(await box.isVisible().catch(() => false)) || (await box.inputValue().catch(() => "x"))) continue;
        await box.fill(value);
        await box.press("Tab");
        await page.waitForTimeout(600);
        run.given.push({ what: `Your ${detail}`, value, where: "own" });
      }
      await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});
      if (run.given.some((g) => g.where === "own")) await run.screen("Review: my details entered");
    }
    await recordInitialUnknowns(page).catch(() => {});
    await tickIfAsked(page).catch(() => {});
    await press(run, page.getByTestId("intake-confirm"));
    await run.waited(expect(panel).toHaveAttribute("data-phase", "user-confirmed", { timeout: 90_000 }), "Confirm never confirmed the review");
    await run.screen("Confirmed");
  }
  }
  // 5. The next step: (m) how long it takes; in the two pages, page 2 ("Your case, together").
  const next = page.getByRole("button", { name: /^(Continue to your next steps|Show my next step)$/ }).first();
  const clicked = v2 || (await next.isVisible({ timeout: 10_000 }).catch(() => false));
  // The two pages: timed from "Show me my case" on page 1 (pageOne pressed it).
  if (!v2) { pressedAt = Date.now(); if (clicked) await next.click(); }
  const reached = v2 ? await visible(page, "sc-results", 300_000) : await visible(page, "completed-case-overview", 300_000);
  run.seen.nextSeconds = Math.round((Date.now() - pressedAt) / 1000);
  run.add(`T${id}-next`, "Next step", "reached", reached ? [] : ["the next-step overview never showed"]);
  run.add(`T${id}-next`, "Next step", "(m) quick", !clicked ? ["\"Show my next step\" was not shown"] : !reached ? ["never reached"] : run.seen.nextSeconds > QUICK_SECONDS ? [`${run.seen.nextSeconds} seconds (over ${QUICK_SECONDS})`] : []);
  if (!reached) return;
  // The story fit (site owner, 14 Dec 2026, round 3.5): page 2 asks once which library items fit the story and stores the
  // answer; the lists it fits are on the case page, under the next-step card, since the fix list of 22 Dec 2026 (items 2 and
  // 3). Page 2 says "reading" until the call answers, then "settled" (together-have data-story-fit).
  const storyFit = async () => (await page.getByTestId("together-have").first().getAttribute("data-story-fit").catch(() => null)) ?? "";
  if (v2) await run.waited(expect.poll(storyFit, { timeout: 60_000, intervals: [1_000] }).not.toBe("reading"), "page 2's story fit was still reading after 60 seconds");
  const together = await run.screen(v2 ? PAGE_TWO : "Next step", v2 ? await page.getByTestId("flow-review-line").allInnerTexts().catch(() => []) : []);
  if (v2 && (await page.getByTestId("together-have").count()) > 0) {
    run.add(together.step, PAGE_TWO, "(3.5) the story fit settles", (await storyFit()) === "reading" ? ["the story fit was still reading after 60 seconds"] : []);
    // (E9, round of 18 Dec 2026: "'Amount paid' → 'Amount paid for the car' (the kind's own word for the item)") T1's kind is
    // the used car bought privately: the amount paid's line names the car.
    if (id === "T1") {
      // Page 2 shows its labels in capitals (innerText gives "AMOUNT PAID FOR THE CAR", live run 50498903502), so the
      // label is compared without case.
      const paid = together.text.split("\n").map((line) => line.replace(/\s+/g, " ").trim()).find((line) => /^(?:Amount paid|Paid by|Paid to)\b/i.test(line));
      run.add(together.step, PAGE_TWO, "(E9) the amount paid names the item: \"Amount paid for the car\"", !paid ? [cannotRun("page 2 shows no amount paid line")] : paid.toLowerCase().startsWith("amount paid for the car") || /^Paid (?:by|to)\b/i.test(paid) ? [] : [`the line reads "${paid.slice(0, 80)}"`]);
    }
  } else if (v2) run.cannot(together.step, PAGE_TWO, "(3.5) the story fit settles", "page 2 showed no facts list (together-have), so the story fit cannot be read");
  if (v2) {
    // (i) on page 2, where the old review's lines now are: every answer given, on the line of its fact (Chrome on #580 (A), (B)).
    run.add(together.step, PAGE_TWO, "(i) kept", keptProblems(run.given.filter((g) => g.where === "typed" || g.where === "chat-yes"), together.text));
    run.add(together.step, PAGE_TWO, "(i) every answer on its line", answersShownProblems(run.given, together.lines, true));
    run.add(together.step, PAGE_TWO, "(one fact per line) the other party's address on its own line", await addressOwnLineProblems(page));
    // (C4) What happened, in order (site owner's design, 15 Dec 2026): page 2 lists the story's dated events the checked
    // reading kept, with Change and Remove; "Yes, this is right" and nothing else confirms them (site owner, 16 Dec 2026); the
    // Timeline and the Chronology show them (below).
    // (E5, round of 18 Dec 2026: "include the demand's payment deadline (T1 Sep 30: 'Deadline in the demand letter passed, not
    // paid')") Read from the screen as drawn, before "Yes, this is right".
    if (id === "T1") {
      const deadlineDay = formatForPerson("2026-09-30");
      run.add(together.step, PAGE_TWO, "(E5) the demand's payment deadline is one of the story's events", together.text.split("\n").some((line) => line.trim().startsWith(`${deadlineDay}:`)) ? [] : [`"What happened, in order" lists nothing on ${deadlineDay}`]);
    }
    run.add(together.step, PAGE_TWO, "(main) the one filled button is \"Yes, this is right\"", onlyFilledButton(run, together.step, STORY_CONFIRM_YES));
    await pageTwoBeforeYes(page, run, together.step, route);
    if (v2 && id === "L-1") run.add(together.step, PAGE_TWO, "(story contacts) the story's three texts are ticked as contacts on page 2", await storyContactTicks(page));
    if (v2 && id === "L-1") run.add(together.step, PAGE_TWO, "(28 Dec, b) the other side's October 8 reply is ticked as a contact, \"Received by text message\"", await storyContactTicks(page, true));
    if (storyEventDayOf(id)) run.add(together.step, PAGE_TWO, "(C4) the story's dated events, confirmed by Yes, this is right", await confirmStoryEvents(run, page, storyEventDayOf(id)));
    await pageTwoYes(page, run, together.step, route);
    const termsTwo = await termExplainedProblems(page);
    run.add(together.step, PAGE_TWO, `(F7) a legal term opens the glossary's own words beside it (${termsTwo.count} on the page)`, termsTwo.problems);
  }
  // (D) Page 2's deadlines, for the one-deadline check after the case pages.
  const deadlinePages: DeadlineMarks[] = [await deadlineMarksOf(page, v2 ? PAGE_TWO : "Next step")];
  const overviewUrl = page.url();
  // 6. Form 7A: (d) the count, (l) what the story covers, (h) the two buttons on every item.
  const section = page.getByTestId("statement-of-claim-surface").first();
  if (!v2 && (await section.isVisible({ timeout: 60_000 }).catch(() => false))) {
    const items = section.getByTestId("form7a-still-to-add");
    const count = await items.count();
    const checklist = await section.innerText();
    const stillToAdd = (await items.allInnerTexts().catch(() => [])).map((t) => t.split("\n")[0].trim());
    run.seen.stillToAdd = stillToAdd;
    run.seen.checklist = checklist;
    const heading = checklist.match(/(\d+) of (\d+) still to add/i);
    run.add(`T${id}-7a`, "Form 7A", "(d) counts match", heading && Number(heading[1]) !== count ? [`says "${heading[0]}" with ${count} item(s) shown`] : []);
    if (journey.notStillToAdd?.length) run.add(`T${id}-7a`, "Form 7A", "(l) checklist prefilled", prefilledProblems(journey, stillToAdd, checklist));
    for (let turn = 0; turn < count; turn++) {
      const item = items.first();
      if (!(await item.isVisible().catch(() => false))) break;
      const element = (await item.getAttribute("data-element")) ?? "?";
      const label = ((await item.innerText().catch(() => "")).split("\n")[0] ?? "").trim();
      if (turn % 2 === 0) {
        await item.locator("textarea").fill(TYPED);
        await item.getByRole("button", { name: "I have this", exact: true }).click();
        run.given.push({ what: `I have this: ${label}`, value: TYPED, where: "checklist-have" });
      } else {
        await item.getByRole("button", { name: "I don't have this", exact: true }).click();
        run.given.push({ what: `I don't have this: ${label}`, value: label, where: "checklist-not" });
      }
      await page.waitForTimeout(1_000);
      const stays = await section.locator(`[data-testid=form7a-still-to-add][data-element="${element}"]`).count();
      run.add(`T${id}-7a-${turn + 1}`, "Form 7A checklist", "(h) buttons work", stays ? [`"${turn % 2 === 0 ? "I have this" : "I don't have this"}" left ${element} on the list`] : []);
      if (stays) break;
    }
    await run.screen("Form 7A after the checklist");
  }
  // 7. The case page: (i) every answer is on it.
  const caseId = new URL(page.url()).searchParams.get("intake") ?? new URL(page.url()).searchParams.get("caseId");
  if (!caseId) {
    run.stoppedBecause = "the page's address carried no case id after page 2, so the case page could not be opened";
    return;
  }
  await page.goto(`/cases/${caseId}`);
  await run.waited(page.getByTestId("case-file").or(page.getByTestId("case-review")).first().waitFor({ timeout: 90_000 }), "the case page never showed");
  // The next-step card, the step's results and the evidence list are the case page's since the fix list of 22 Dec 2026 (items
  // 2 and 3): the step is read, the deadline counted, and the story fit's lists settle here, before the screen is read.
  if (v2) {
    // A case going whose person was not sure where it is: the step card reads the story to place it, and says so; the person
    // waits for the step, and so does the run (cause A, 3 Dec 2026).
    await run.waited(page.getByTestId("stage-reading-story").waitFor({ state: "hidden", timeout: 90_000 }), "the case page was still reading the story after 90 seconds");
    // A date the case holds (the day the claim was served) is counted when the person presses "Count my deadline", which
    // confirms it as the day of service (by mail it would count from a later day, r. 8.07). The person presses it; so does
    // the run, before the case page is read (2 Dec 2026: story 5's last day was never shown otherwise).
    const count = page.getByRole("button", { name: "Count my deadline" }).first();
    if (await count.isVisible().catch(() => false)) {
      await press(run, count);
      await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});
      await page.waitForTimeout(1_500);
    }
  }
  // The evidence list says "fitted" when the story fit page 2 stored is read, "full" when there is none (evidence-guidance); it
  // is drawn with the step card, so the run waits for the card. A case with no kind has no evidence list, which is right.
  const fitOnCase = async () => (await page.getByTestId("evidence-guidance").first().getAttribute("data-story-fit").catch(() => null)) ?? "";
  if (v2) await run.waited(page.getByTestId("stage-answer-panel").first().waitFor({ state: "visible", timeout: 90_000 }), "the case page never showed its next-step card");
  // The step's forms and fees as the case page's step card shows them, for the Forms tab rows (F) and the fee row below. The card's
  // forms block draws after the card itself: the paid run 51220747902 read T2's card before it and found no Form 13A, while the
  // screenshot of the same screen shows "The form: Form 13A". A step with no forms block is read as it is after 30 seconds.
  const cardDrawn = v2 && (await page.getByTestId("next-step-practical").first().waitFor({ state: "visible", timeout: 30_000 }).then(() => true, () => false));
  // No forms block after 30 seconds: the card names no form or fee, and the (F) rows compare the Forms tab with that.
  // The card itself can draw before its forms list: paid runs 51605406798 and 51605411395 (24 Dec 2026) read T2's card with
  // no form while the same screen's text, captured a moment later, shows "The form: Form 13A". So the forms are read again,
  // once a second for up to 15 seconds, until the card names one; a step with no form is read as it is after that.
  let caseFacts = cardDrawn ? await practicalFacts(page) : { forms: [], fees: [] };
  for (let waited = 0; cardDrawn && !caseFacts.forms.length && waited < 15; waited += 1) {
    await page.waitForTimeout(1_000);
    caseFacts = await practicalFacts(page);
  }
  const casePage = await run.screen("Case page");
  const casePageFees = await feeLinesOn(page);
  const casePageOwnFees = await ownStepFeesOn(page);
  // The fitted lists, on the case page under the step card (fix list of 22 Dec 2026, items 2 and 3; rows of round 3.5 and
  // the owner's rounds of 15, 17 and 18 Dec 2026).
  if (v2 && (await page.getByTestId("evidence-guidance").count()) > 0) {
    const fitState = await fitOnCase();
    // B1, the owner's live check: the call answers for a signed-in case with a kind (the evidence list is the fitted one).
    if (id === "B1") run.add(casePage.step, "Case page", "(3.5) the story fit is made", fitState === "fitted" ? [] : [`the page shows "${fitState || "no state"}", not a fitted list`]);
    // (B3, owner's round of 18 Dec 2026) Nothing in T2's story is about an estimate, so the fit drops that point. (B1, T1's
    // "sold as is", is read on the Case page: "What the other side may raise" is only in its strategy section, #932.)
    // The page's whole text, folded parts included: on a phone "The law for this kind of claim" is folded, so the screen's
    // visible text has no point under it (T1 reruns 50391130007 desktop PASS, 50391134302 phone: the fold's text was absent).
    // B3 is the stricter for it: the estimate point must not be on the page at all, folded or not.
    const caseText = await page.evaluate(() => document.body.textContent ?? "").catch(() => "");
    if (id === "T2") run.add(casePage.step, "Case page", "(B3) a point the story says nothing about (an estimate) is not shown", /more money is owed than the estimate/.test(caseText) ? [`"The contractor says more money is owed than the estimate" is on the case page (story fit: ${fitState || "no state"})`] : []);
    // The forced failure (the stop-and-review play: its story-fit call fails, above): the full list, never an empty one.
    // Only a case with a kind has a library list (its core elements show); with no kind there is nothing to fit, nothing is
    // asked and no evidence list shows, which is right (live run 49350887038: story 8 by stop-and-review, "Kind of claim: Not
    // known yet"). So with a kind the call must have been made, failed, and left every evidence item showing.
    if (route === "stop-and-review") {
      const hasKind = (await page.getByTestId("results-element").count()) > 0;
      const shownCategories = await page.getByTestId("evidence-category").count();
      run.add(casePage.step, "Case page", "(3.5) a failed story fit shows the full list", fitState !== "full"
        ? [`state "${fitState || "none"}", not the full list`]
        : hasKind && fitAsked === 0 ? ["the case has a kind but the story fit was never asked"]
        : hasKind && shownCategories === 0 ? ["the case has a kind but no evidence items show"]
        : []);
    }
  } else if (v2) {
    const why = "the case page showed no evidence list (evidence-guidance), so the story fit cannot be read";
    run.cannot(casePage.step, "Case page", "(3.5) the story fit is made", why);
    run.cannot(casePage.step, "Case page", "(3.5) a failed story fit shows the full list", why);
    run.cannot(casePage.step, "Case page", "(B3) a point the story says nothing about (an estimate) is not shown", why);
  }
  if (v2) {
    // (F2, owner 17 and 18 Dec 2026) "What you will need to show", grouped exactly as the one owner groups it for the page's
    // kind and side (claimGrounds.ts): the grounds under their line, each part right after its ground, then "You need these
    // whichever ground you use.", then "Other points that may come up"; the person being sued sees no line.
    const grounds = await groundsShown(page);
    if (!grounds) run.cannot(casePage.step, "Case page", "(F2) the separate grounds, as the one owner groups them", "the case page has no \"What you will need to show\" section to read");
    else run.add(casePage.step, "Case page", `(F2) the separate grounds, as the one owner groups them (kind ${grounds.kind || "none"}, ${grounds.grouped ? "grouped" : "one list"})`, grounds.problems);
  }
  let pressedKey: string | null = null;
  // What followed the press (T2 on the phone, 22 Dec 2026: the press was not kept after the reload, and the run could not say
  // whether a save was sent): the save's answer, and whether the button showed pressed.
  let pressSaved = "";
  let pressShown: string | null = null;
  // (h) in the new flow (Chrome on #580 (K)): the checklist with "I have this" / "I don't have this" must be there, so
  // rules (h) and (l) can be applied. It was skipped in the new flow, so a step with no checklist passed.
  if (v2) {
    const have = page.getByRole("button", { name: "I have this", exact: true });
    const kindChosen = run.given.some((given) => given.what === "Kind of claim");
    run.add(casePage.step, "Case page", "(h) checklist, or the line asking for the kind", checklistOrKindLine({ kindChosen, checklistShown: await have.first().isVisible().catch(() => false), text: await page.locator("body").innerText().catch(() => "") }));
    // (A4) T2, being sued over a patio, had one checklist item and nowhere to link her contract (round of 15 Dec 2026): the
    // kind's points she may raise are on the checklist, under their heading, each with the three buttons.
    if (id === "T2") {
      const points = page.getByTestId("results-checklist").getByTestId("results-raise");
      const count = await points.count();
      const names = (await points.locator("span.font-semibold").allInnerTexts().catch(() => [])).map((name) => name.trim());
      const problems: string[] = [];
      if (!(await page.getByTestId("results-raise-heading").isVisible().catch(() => false))) problems.push("no \"What you may be able to raise\" heading on the checklist");
      if (!count) problems.push("no point to raise on the checklist");
      for (let index = 0; index < count; index++) {
        const buttons = await points.nth(index).getByRole("button").allInnerTexts().catch((): string[] => []);
        for (const words of ["I have this", "I don't have this", "I'm not sure"]) if (!buttons.includes(words)) problems.push(`"${names[index] ?? index}" has no "${words}" button`);
      }
      run.add(casePage.step, `Case page: points to raise: ${names.join(" | ") || "none"}`, "(A4) the person being sued's points to raise are on the checklist, each with I have this / I don't have this / I'm not sure", problems);
    }
    // Pressed here, checked after the reload below (Chrome on #580 (K): saved and kept after a reload).
    const first = page.getByTestId("results-element").filter({ has: page.getByTestId("results-element-have") }).first();
    if (await first.isVisible().catch(() => false)) {
      pressedKey = await first.getAttribute("data-key");
      const saveAnswer = page.waitForResponse((response) => /\/api\/cases\/facts\b/.test(response.url()) && response.request().method() === "POST", { timeout: 20_000 }).then((response) => `the save answered ${response.status()}`, () => "no save was sent within 20 s of the press");
      await first.getByTestId("results-element-have").click();
      pressSaved = await saveAnswer;
      pressShown = await first.getByTestId("results-element-have").getAttribute("aria-pressed").catch(() => null);
      await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});
    }
  }
  run.add(casePage.step, "Case page", "(one fact per line) the other party's address on its own line", await addressOwnLineProblems(page));
  run.add(casePage.step, "Case page", "(main) the one filled button is \"Go to your next step\"", onlyFilledButton(run, casePage.step, GO_TO_NEXT_STEP));
  await limitationMomentRows(page, run, casePage.step);
  if (v2) await countedFromOnceRow(page, run, casePage.step);
  deadlinePages.push(await deadlineMarksOf(page, "Case page"));
  // "I don't know yet" is looked for by its line (shown as not known), not as the words typed.
  const words = run.given.filter((g) => g.where !== "unsure");
  run.add(casePage.step, "Case page", "(i) kept", keptProblems(words, casePage.text));
  run.add(casePage.step, "Case page", "(i) every answer on its line", answersShownProblems(run.given, casePage.lines, false));
  // (B1, owner's round of 18 Dec 2026) A point the story's own words raise is never filtered out: T1's seller says "sold as
  // is", so the point named for it stays after the story fit. "What the other side may raise" is only in the Case page's
  // strategy section (#932; BIG TEST 1 item 9), drawn from the same fitted list (scResults reads the saved fit).
  if (id === "T1") {
    const otherSide = await page.getByTestId("case-strategy-other-side").allInnerTexts().catch(() => [] as string[]);
    run.add(casePage.step, "Case page", "(B1) the point T1's story raises (\"sold as is\") stays after the fit", !otherSide.length
      ? ["the Case page's strategy section lists no point the other side may raise"]
      : otherSide.some((text) => /The seller says the vehicle was sold ["\u201c]as is["\u201d]/.test(text)) ? [] : [`the "sold as is" point is not in the strategy section (it lists: ${otherSide.map((text) => text.split("\n")[0]).join("; ").slice(0, 200)})`]);
  }
  // (w) The case page reads the same state as the results step (Chrome on #580 (J): "Your next step has not been shown
  // yet" on every case page after it had been shown).
  run.add(casePage.step, "Case page", "(w) next step shown", /has not been shown yet/i.test(casePage.text) ? ["says \"Your next step has not been shown yet\" after it was shown"] : []);
  // (E4, round of 18 Dec 2026: "Overview never re-asks 'Suggested step: Yes / No' once a step is chosen") A Small Claims
  // step is the person's on the Overview as on page 2 (caseStep.ts stepShownAsTheirs): "Your step:", never offered with Yes / No.
  const stepLine = await page.getByTestId("stage-answer-current").first().innerText().catch(() => "");
  const stepOffered = await page.getByTestId("stage-answer-use-suggestion").count();
  run.add(casePage.step, "Case page", "(E4) the step is yours: \"Your step:\", never \"Suggested step:\" with Yes / No", !stepLine ? [cannotRun("the case page shows no step line")] : [
    ...(/^\s*Your step:/i.test(stepLine) ? [] : [`the step line reads "${stepLine.replace(/\s+/g, " ").slice(0, 80)}"`]),
    ...(stepOffered ? ["the step is offered with Yes / No"] : []),
  ]);
  // The owner's 3.5 wording check (14 Dec 2026) is for page 2 and the case page: page 2 reads the whole answer key, and the
  // case page reads the key's part-wording items too (source "owner-14dec-part-wording": B1 names the ball part, no drone word).
  const partWording = keyFor(id);
  for (const item of (partWording?.show ?? []).filter((each) => each.source === PART_WORDING_SOURCE)) {
    run.add(casePage.step, "Case page", `(3.5) shows ${item.label}`, new RegExp(item.pattern, "i").test(casePage.text) ? [] : [`not on the case page (key: /${item.pattern}/)`]);
  }
  for (const item of (partWording?.never ?? []).filter((each) => each.source === PART_WORDING_SOURCE)) {
    const found = new RegExp(item.pattern, "i").exec(casePage.text);
    run.add(casePage.step, "Case page", `(3.5) never shows ${item.label}`, found ? [`shown: "${casePage.text.slice(Math.max(0, found.index - 60), found.index + 60).replace(/\s+/g, " ")}"`] : []);
  }
  // (F4, owner 17 and 18 Dec 2026) The full answer for the step, as the person reads it on the case page: for a story that
  // names no assault and no bankruptcy, no sexual-assault example, none of the s. 16 (1) (h.1), (h.2) sentences and no
  // receiver or trustee; wherever the fixed-sum admission passage shows, the s. 13 (8) sentence follows it
  // (stage-map/limitationSentences.ts, applied by the stage-answer route).
  const limitationAnswer = page.getByTestId("stage-answer-full").first();
  // A story naming an assault or a bankruptcy is on the plan's "does not apply" list (JOURNEY_ROWS); for any other story an
  // answer that is not shown is a FAIL (owner, 18 Dec 2026).
  const limitationShown = await limitationAnswer.isVisible().catch(() => false);
  if (!limitationShown) run.cannot(casePage.step, "Case page: the full answer for the step", "(F4) the limitation text chosen for this person", "the case page shows no full answer for the step (stage-answer-full)");
  if (!/assault|bankrupt|insolven|consumer proposal/i.test(run.journey.story) && limitationShown) {
    const said = ((await limitationAnswer.textContent().catch(() => "")) ?? "").replace(/\s+/g, " ");
    const problems: string[] = [];
    const assault = /[^.]*sexual (?:assault|misconduct)[^.]*\./i.exec(said);
    if (assault) problems.push(`shows "${assault[0].trim()}"`);
    for (const sentence of SEXUAL_MISCONDUCT_AND_ASSAULT_SENTENCES) if (said.includes(sentence)) problems.push(`shows "${sentence}"`);
    const receiver = /[^.]*(?:official receiver|bankruptcy trustee)[^.]*\./i.exec(said);
    if (receiver) problems.push(`shows "${receiver[0].trim()}" though the story names no bankruptcy`);
    const admission = /For a fixed sum/.test(said);
    if (admission && !said.includes(ACK_EVEN_IF_REFUSED)) problems.push(`the fixed-sum admission passage shows without "${ACK_EVEN_IF_REFUSED}"`);
    run.add(casePage.step, "Case page: the full answer for the step", `(F4) the limitation text chosen for this person (${admission ? "admission passage shown" : "no admission passage on this step"})`, problems);
  }
  // (F7) The full answer for the step, opened as a person opens it: its rule quotes explain their terms the same way.
  const fullAnswer = page.getByTestId("stage-answer-full").first();
  if (await fullAnswer.isVisible().catch(() => false)) {
    await fullAnswer.locator("summary").click().catch(() => {});
    const termsFull = await termExplainedProblems(page, fullAnswer);
    run.add(casePage.step, "Case page: the full answer for the step", `(F7) a legal term opens the glossary's own words beside it (${termsFull.count} in the answer)`, termsFull.problems);
    await fullAnswer.locator("summary").click().catch(() => {});
  } else run.cannot(casePage.step, "Case page: the full answer for the step", "(F7) a legal term opens the glossary's own words beside it", "the case page shows no full answer for the step (stage-answer-full)");
  // (night 4) "Check my case file" and the case strategy, pressed as a person presses them, for the owner's retest stories (the owner,
  // 27 Dec 2026, night, item 4: retest B items 5 and 6 seen live; L-1 too). Last on the case page: both change what it shows.
  if (v2 && CHECK_AND_STRATEGY.has(id)) {
    await caseCheckRow(page, run);
    await strategyRows(page, run);
  }
  // The forms page, then Back, then a refresh (the owner's Chrome script, 6 Dec 2026): the agreement check reads each (agreement.ts).
  await page.goto(`/cases/${caseId}/forms`);
  await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});
  // The forms tab fills in after the case loads: wait for its forms, as a person does, before it is read (its lines, or the
  // folded catalogue "All court forms" for a case with no step yet; fix list of 22 Dec 2026, item 3).
  await run.waited(page.getByTestId("forms-step-by-step").or(page.getByTestId("forms-all")).first().waitFor({ state: "visible", timeout: 30_000 }), "the Forms page never showed its forms");
  await page.waitForTimeout(1_500);
  const formsPage = await run.screen("Forms page", [], true);
  deadlinePages.push(await deadlineMarksOf(page, "Forms page"));
  // (fee) Every fee the case page shows is on the Forms page, the same amount (site owner, 15 Dec 2026: T2's "Filing a
  // defendant's claim: $108" was on page 2 only; agreement.ts feeLinesProblems). Page 2 shows no fee since the fix list of
  // 22 Dec 2026 (items 2 and 3): the step card is the case page's.
  run.add(formsPage.step, "Forms page", "(fee) the case page's fees, the same on the Forms page", feeLinesProblems(casePageFees, { "the Forms page": await feeLinesOn(page) }, "the case page"));
  await page.goBack().catch(() => {});
  await run.waited(page.getByTestId("case-file").or(page.getByTestId("case-review")).first().waitFor({ timeout: 90_000 }), "the case page never came back after Back");
  await run.screen("After Back", [], true);
  // 8. Reload: (i) still there after a page reload, on the case page and on the next-step page's checklist.
  // The next-step card's step is held back 4 s on this reload (site owner, 24 Dec 2026, item 3: "Loading…" sat above "What you
  // will need to show" after a reload in paid runs 51605406798, S4, and 51633902872, T5, only when the card was slower than the
  // page). The page is read the moment it shows: the card is on it, never a loading line above content already drawn.
  const STEP_ANSWER = "**/api/case/stage-answer";
  if (v2) await page.route(STEP_ANSWER, async (route) => { await new Promise((done) => setTimeout(done, 4_000)); await route.continue().catch(() => {}); });
  await page.reload();
  await run.waited(page.getByTestId("case-file").or(page.getByTestId("case-review")).first().waitFor({ timeout: 90_000 }), "the case page never came back after the reload");
  const atFirstShow = v2 ? await page.evaluate(() => document.body.innerText).catch(() => "") : "";
  if (v2) await page.unroute(STEP_ANSWER).catch(() => {});
  const reloaded = await run.screen("Case page after a reload");
  if (v2) run.add(reloaded.step, "Case page after a reload", "(loading) the next-step card loads with the page (its step held back 4 s)", atFirstShow.trim() ? loadingAboveContent(atFirstShow) : ["the page's words could not be read when it first showed"]);
  run.add(reloaded.step, "Case page after a reload", "(i) kept", keptProblems(words, reloaded.text));
  run.add(reloaded.step, "Case page after a reload", "(i) every answer on its line", answersShownProblems(run.given, reloaded.lines, false));
  // (h) "I have this", pressed on the case page's checklist, is still pressed after the reload (Chrome on #580 (K)).
  if (v2 && pressedKey) {
    const pressedAfter = page.locator(`[data-testid="results-element"][data-key="${pressedKey}"] [data-testid="results-element-have"]`).first();
    const kept = await expect.poll(async () => await pressedAfter.getAttribute("aria-pressed").catch(() => null), { timeout: 30_000, intervals: [1_000] }).toBe("true").then(() => true, () => false);
    run.add(reloaded.step, "Case page after a reload", "(h) checklist kept after a reload", kept ? [] : [`"I have this" was pressed on ${pressedKey} and is not shown pressed after the reload (after the press: ${pressSaved || "not recorded"}; the button showed pressed: ${pressShown ?? "not read"})`]);
  } else if (v2) run.cannot(reloaded.step, "Case page after a reload", "(h) checklist kept after a reload", "the case page had no checklist item with \"I have this\" to press, so keeping it after a reload cannot be checked");
  // 8b. The Forms tab: the same forms and fees as the case page's step card (rule (F)), and the same again after a reload.
  if (v2) {
    await page.goto(`/cases/${caseId}/forms`);
    await run.waited(page.getByTestId("forms-for-next-step").first().waitFor({ state: "visible", timeout: 60_000 }), "the Forms tab never showed the forms for the next step");
    const formsTab = await run.screen("Forms tab check");
    const onTab = await practicalFacts(page, "forms-for-next-step");
    run.add(formsTab.step, "Forms tab check", "(F) the step's forms and fee, as on the case page's step card", formsPageProblems(caseFacts, onTab));
    run.add(formsTab.step, "Forms tab check", "(item 3) one line per form, each form once, one open at a time", await formLineProblems(page));
    // (H) the catalogue under the card is open too, not the confirm-your-information gate (the Forms tab's own gate, FormsWorkspace).
    run.add(formsTab.step, "Forms tab check", "(H) the Forms tab's catalogue is not gated", (await page.getByTestId("forms-intake-gate").count()) > 0 ? ["the Forms tab shows its own intake gate (forms-intake-gate) after page 2 was shown"] : []);
    // (F6, round of 15 Dec 2026: "show the next one or two steps; judgment and enforcement steps fold ('Later steps')")
    // Under "Steps that usually come next": at most SOON_AHEAD steps, none a judgment or enforcement step (the live stories
    // are not at judgment), and any further step folded, closed, under "Later steps".
    {
      const soonSteps = await page.locator('[data-testid="forms-steps-next"] [data-testid="forms-step"]').evaluateAll((items) => items.map((item) => item.getAttribute("data-step") ?? ""));
      const laterSteps = await page.locator('[data-testid="forms-steps-later"] [data-testid="forms-step"]').evaluateAll((items) => items.map((item) => item.getAttribute("data-step") ?? ""));
      const laterOpen = await page.getByTestId("forms-steps-later").evaluate((el) => (el as HTMLDetailsElement).open).catch(() => false);
      const stepProblems = [
        ...(soonSteps.length > SOON_AHEAD ? [`${soonSteps.length} steps under "${FORMS_STEPS.next}" (at most ${SOON_AHEAD}): ${soonSteps.join(", ")}`] : []),
        ...soonSteps.filter((id) => JUDGMENT_AND_ENFORCEMENT.includes(id)).map((id) => `"${FORMS_STEPS.next}" shows a judgment or enforcement step: ${id}`),
        ...(laterSteps.length && laterOpen ? [`"${FORMS_STEPS.later}" is open on arrival`] : []),
      ];
      run.add(formsTab.step, "Forms tab check", `(F6) next ${soonSteps.length} step(s) [${soonSteps.join(", ")}]; ${laterSteps.length} under "${FORMS_STEPS.later}"`, stepProblems);
    }
    const savedBefore = (formsTab.text.match(/Saved to your case/g) ?? []).length;
    const unansweredBefore = (formsTab.text.match(/Select an answer/g) ?? []).length;
    await page.reload();
    await run.waited(page.getByTestId("forms-for-next-step").first().waitFor({ state: "visible", timeout: 60_000 }), "the Forms tab never showed the forms for the next step after the reload");
    const formsReloaded = await run.screen("Forms tab check after a reload");
    run.add(formsReloaded.step, "Forms tab check after a reload", "(F) the step's forms and fee, as on the case page's step card", formsPageProblems(caseFacts, await practicalFacts(page, "forms-for-next-step")));
    // (G) An answer saved on the Forms tab ("Saved to your case") is still answered after a reload (Chrome, 5 Nov: it came back as "Select an answer").
    const savedAfter = (formsReloaded.text.match(/Saved to your case/g) ?? []).length;
    const unansweredAfter = (formsReloaded.text.match(/Select an answer/g) ?? []).length;
    run.add(formsReloaded.step, "Forms tab check after a reload", "(G) saved answers kept after a reload", savedAfter < savedBefore || unansweredAfter > unansweredBefore ? [`before the reload: ${savedBefore} "Saved to your case", ${unansweredBefore} "Select an answer"; after: ${savedAfter} and ${unansweredAfter}`] : []);
    // (4.2/4.6) "Fill in Form 7A from my case" on the person's step, opened as a person opens it, and its court office, names and
    // amount read (site owner, 13 Dec 2026: "click 'Fill in Form 7A from my case' on T1 and read the opened form's court office,
    // names and amount"). Every journey whose step offers the button; captured for the record only (not an agreement step).
    // The visible one: an earlier step's copy sits in its folded list (live run of #794: T1's first match was hidden, so it was skipped).
    // (item 3) Opened from its one line (form-line, "Open"), as a person opens it.
    const fill7A = page.locator('[data-testid="form-line"][data-form="7A"] [data-testid="form-line-open"]:visible').first();
    if (await fill7A.isVisible().catch(() => false)) {
      await press(run, fill7A);
      const opened = page.locator('[data-testid="forms-tab-filled"][data-form="small-claims/7A"]:visible').first();
      const shown = await opened.waitFor({ state: "visible", timeout: 30_000 }).then(() => true, () => false);
      const boxOf = async (name: string) => (await opened.locator(`[data-testid="form-box"][data-box="${name}"] [data-testid="form-box-value"]`).first().innerText({ timeout: 5_000 }).catch(() => "")).trim();
      // A box the story gives but the person has not confirmed stays blank and says so (check 21): right, never a failure.
      const waits = async (name: string) => /not confirmed it yet/i.test(await opened.locator(`[data-testid="form-box"][data-box="${name}"]`).first().innerText({ timeout: 5_000 }).catch(() => ""));
      const formText = shown ? await opened.innerText().catch(() => "") : "";
      const filled = await run.screen("Form 7A from my case", [formText], true);
      const office = await boxOf("Small Claims Court");
      const picked = run.given.find((given) => /court office will you file/i.test(given.what) && given.where === "choice")?.value ?? "";
      // An office the story names is read by code and held on page 2 (BUILD-SPEC.md s. 3, item 1), confirmed by "Yes, this is
      // right", never asked on page 1: the office the form must show (paid run 51358604576: T4 showed Barrie, as its story says).
      const chosen = picked || journey.office || "";
      const defendant = [await boxOf("Defendant's first name"), await boxOf("Defendant's last name or company's name")].filter(Boolean).join(" ");
      const amount = await boxOf("Principal amount claimed");
      const problems = [
        ...(shown ? [] : ["the button did not open the filled Form 7A"]),
        ...(chosen && office !== chosen ? [`the court office box shows "${office || "nothing"}"; the office ${picked ? "chosen on page 1" : "the story names"} was ${chosen}`] : []),
        ...(!chosen && office ? [`the court office box shows "${office}" though no office was chosen on page 1 or named in the story`] : []),
        // The stop-and-review route never confirms the other party (pageOne), so its name boxes are rightly blank (check 21);
        // a filled box must still name the right person (live run 49201553087: story 8 by "stop-and-review").
        ...(journey.stated.otherParty && (defendant || (route !== "stop-and-review" && !(await waits("Defendant's last name or company's name")))) && !new RegExp(journey.stated.otherParty, "i").test(defendant) ? [`the defendant's name boxes show "${defendant || "nothing"}", not ${journey.stated.otherParty}`] : []),
        ...(journey.stated.amount && (amount || !(await waits("Principal amount claimed"))) && !new RegExp(journey.stated.amount).test(amount) ? [`the amount box shows "${amount || "nothing"}", not ${journey.stated.amount.replace(/\\/g, "")}`] : []),
      ];
      run.add(filled.step, "Form 7A from my case", "(4.2) the opened form's court office, names and amount", problems);
      // (T4-4) Carry-through after the one confirmation (site owner's live test of 20 Dec 2026, T4, item 4): every value T4's
      // story gave and page 2 confirmed is in its Form 7A box. A box that still waits for confirmation is a failure here.
      if (journey.id === "T4") {
        const carried: string[] = [];
        for (const [box, wanted] of T4_FORM_7A) {
          const value = await boxOf(box);
          if (!wanted.test(value)) carried.push(`"${box}" shows "${value || ((await waits(box)) ? "nothing (waits for confirmation)" : "nothing")}", wanted ${wanted.source.replace(/\\/g, "")}`);
        }
        // "Also known as" as in Big Test 1 item 1: the value, or blank with the other name to write by hand.
        const alsoKnown = (await opened.locator('[data-testid="form-box"][data-box="Any other names the plaintiff is known by"]').first().innerText({ timeout: 5_000 }).catch(() => "")).replace(/\s+/g, " ");
        if (!/TEST Kovac Fencing/.test(alsoKnown)) carried.push(`"Also known as" reads "${alsoKnown.slice(0, 160) || "nothing"}", without TEST Kovac Fencing`);
        run.add(filled.step, "Form 7A from my case", "(T4-4) Form 7A carries the parties, court office, amount and interest T4's story gave", carried);
      }
      // (A1b) Last on this form: the chosen draft changes only the reasons boxes, read above as the code built them.
      if (shown) {
        const reasons7A = await draftedReasons(run, page, opened, "7A", journey.stated.otherParty);
        if (reasons7A.cannot) run.cannot(reasons7A.step, "Form 7A drafted reasons", "(A1b) Form 7A's reasons drafted as numbered paragraphs, chosen, and printed on the form", reasons7A.cannot);
        else run.add(reasons7A.step, "Form 7A drafted reasons", "(A1b) Form 7A's reasons drafted as numbered paragraphs, chosen, and printed on the form", reasons7A.problems);
        // (night 1, 4) The filled PDF itself, after the reasons were chosen: its reasons end with the claim ("I claim $X." or
        // "I claim $X, worked out as follows: ..."), and with more than one defendant they say "the defendants", never "the
        // defendant" (the owner, 27 Dec 2026, night, items 1 and 4; live L-1 printed neither).
        const pdf7A = await filledPdf(run, opened, "7A");
        const several = journey.answers?.parties?.against === "both";
        if (pdf7A.problem) {
          run.cannot(pdf7A.step, "Form 7A PDF", "(night 1) the downloaded Form 7A's reasons open their last paragraph with the claim (\"I claim $X\")", pdf7A.problem);
          if (several) run.cannot(pdf7A.step, "Form 7A PDF", "(night 1) with more than one defendant, the downloaded Form 7A's reasons say \"the defendants\", never \"the defendant\"", pdf7A.problem);
          if (journey.id === "L-1") run.cannot(pdf7A.step, "Form 7A PDF", "(late night 1) the downloaded Form 7A ticks \"the Courts of Justice Act\" from October 1, 2026, and its reasons end \"I claim $4,500.00.\"", pdf7A.problem);
        } else {
          // (late night 1) L-1's confirmed interest: the Act ticked, the start date October 1, 2026, the agreement unticked, and the
          // reasons end with the claim, its "plus interest" sentence left out (the owner, 27 Dec 2026, late night, decision 1).
          if (journey.id === "L-1") {
            const named = pdf7A.named;
            const filledText = pdf7A.filled.replace(/\s+/g, " ");
            run.add(pdf7A.step, "Form 7A PDF", "(late night 1) the downloaded Form 7A ticks \"the Courts of Justice Act\" from October 1, 2026, and its reasons end \"I claim $4,500.00.\"", [
              ...(named["the Courts of Justice Act"] === "ticked" ? [] : [`"the Courts of Justice Act" is ${named["the Courts of Justice Act"] === undefined ? "not on the PDF" : "not ticked"}`]),
              ...(named["Start date for accruing prejudgement interest"] === "October 1, 2026" ? [] : [`the start date reads "${named["Start date for accruing prejudgement interest"] ?? "(no box)"}"`]),
              ...(named["an agreement at the rate of"] ? ['"an agreement at the rate of" is ticked'] : []),
              ...(/I claim \$4,500\.00\.(?! I want)/.test(filledText) && !/plus interest/i.test(filledText) ? [] : [`the reasons' end: "${filledText.slice(-200)}"`]),
            ]);
          }
          run.add(pdf7A.step, "Form 7A PDF", "(night 1) the downloaded Form 7A's reasons open their last paragraph with the claim (\"I claim $X\")", /\b(?:I|We) claim \$[\d,]+\.\d{2}(?:\.|, worked out as follows:)/.test(pdf7A.filled) ? [] : [`no "I claim $X" in the PDF's reasons: "${pdf7A.filled.replace(/\s+/g, " ").slice(-240)}"`]);
          if (several) {
            const single = pdf7A.filled.replace(/\s+/g, " ").match(/[^.]*\bthe defendant\b(?!s)[^.]*\./gi) ?? [];
            run.add(pdf7A.step, "Form 7A PDF", "(night 1) with more than one defendant, the downloaded Form 7A's reasons say \"the defendants\", never \"the defendant\"", single.map((sentence) => `"${sentence.trim().slice(0, 160)}"`));
          }
        }
        // (batch 28 Dec, 7) Form 1A, as the form requires: Form 7A has one box for each side's first party, so L-1's second
        // defendant goes on Form 1A, downloaded beside Form 7A ("filled-form-1a-download"), drawn and read box by box.
        if (journey.id === "L-1") {
          const pdf1A = await filledPdf(run, opened, "1A", "filled-form-1a-download");
          if (pdf1A.problem) run.cannot(pdf1A.step, "Form 1A PDF", "(batch 28 Dec, 7) Form 7A comes with Form 1A, and the downloaded Form 1A lists Defendant No. 2, TEST Brightline Renovations, with its address", pdf1A.problem);
          else {
            const named = pdf1A.named;
            const want: [string, string][] = [["Defendant 1", "ticked"], ["Defendant number 1", "2"], ["Last name or name of company 1", "TEST Brightline Renovations"], ["Address (street number, apartment, unit) 1", "310 TEST Industrial Avenue, Unit 4"], ["City/Town 1", "Ottawa"], ["Postal code 1", "K1G 0Z4"], ["Plaintiff 1", ""], ["Last name or name of company 2", ""]];
            run.add(pdf1A.step, "Form 1A PDF", "(batch 28 Dec, 7) Form 7A comes with Form 1A, and the downloaded Form 1A lists Defendant No. 2, TEST Brightline Renovations, with its address", want.filter(([box, value]) => (named[box] ?? "(no box)") !== value).map(([box, value]) => `"${box}" reads "${named[box] ?? "(no box)"}", wanted "${value}"`));
          }
        }
      } else {
        if (journey.id === "L-1") run.cannot(`T${id}-pdf-1A`, "Form 1A PDF", "(batch 28 Dec, 7) Form 7A comes with Form 1A, and the downloaded Form 1A lists Defendant No. 2, TEST Brightline Renovations, with its address", "Form 7A did not open");
        run.cannot(`T${id}-reasons-7A`, "Form 7A drafted reasons", "(A1b) Form 7A's reasons drafted as numbered paragraphs, chosen, and printed on the form", "Form 7A did not open");
        if (journey.id === "L-1") run.cannot(`T${id}-pdf-7A`, "Form 7A PDF", "(late night 1) the downloaded Form 7A ticks \"the Courts of Justice Act\" from October 1, 2026, and its reasons end \"I claim $4,500.00.\"", "Form 7A did not open");
      }
    } else {
      if (journey.id === "L-1") run.cannot(`T${id}-pdf-7A`, "Form 7A PDF", "(late night 1) the downloaded Form 7A ticks \"the Courts of Justice Act\" from October 1, 2026, and its reasons end \"I claim $4,500.00.\"", "the Forms tab showed no Form 7A line with Open");
      if (journey.id === "L-1") run.cannot(`T${id}-pdf-1A`, "Form 1A PDF", "(batch 28 Dec, 7) Form 7A comes with Form 1A, and the downloaded Form 1A lists Defendant No. 2, TEST Brightline Renovations, with its address", "the Forms tab showed no Form 7A line with Open");
      run.cannot(`T${id}-forms`, "Form 7A from my case", "(4.2) the opened form's court office, names and amount", "the Forms tab showed no Form 7A line with Open for a person starting a claim");
      run.cannot(`T${id}-reasons-7A`, "Form 7A drafted reasons", "(A1b) Form 7A's reasons drafted as numbered paragraphs, chosen, and printed on the form", "the Forms tab showed no Form 7A line with Open");
      if (journey.id === "T4") run.cannot(`T${id}-forms`, "Form 7A from my case", "(T4-4) Form 7A carries the parties, court office, amount and interest T4's story gave", "the Forms tab showed no Form 7A line with Open");
    }
    // (T4-4) Form 13A lists the witness the story names and page 2 confirmed (TEST Ravi Mehta), opened as a person opens it:
    // from the step's forms, or from "Later steps" opened first.
    if (journey.id === "T4") {
      const fill13A = page.locator('[data-testid="form-line"][data-form="13A"] [data-testid="form-line-open"]');
      if (!(await fill13A.first().isVisible().catch(() => false))) await page.locator('[data-testid="forms-steps-later"] > summary').first().click().catch(() => {});
      const button13A = fill13A.locator("visible=true").first();
      if (await button13A.isVisible().catch(() => false)) {
        await press(run, button13A);
        const opened13A = page.locator('[data-testid="forms-tab-filled"][data-form="small-claims/13A"]:visible').first();
        const shown13A = await opened13A.waitFor({ state: "visible", timeout: 30_000 }).then(() => true, () => false);
        const text13A = shown13A ? (await opened13A.innerText().catch(() => "")).replace(/\s+/g, " ") : "";
        const form13A = await run.screen("Form 13A from my case", [text13A], true);
        run.add(form13A.step, "Form 13A from my case", "(T4-4) Form 13A lists the witness T4's story names", shown13A ? (text13A.includes("TEST Ravi Mehta") ? [] : ["Form 13A does not list TEST Ravi Mehta"]) : ["the button did not open the filled Form 13A"]);
      } else run.cannot(`T${id}-forms`, "Form 13A from my case", "(T4-4) Form 13A lists the witness T4's story names", "the Forms tab showed no Form 13A line with Open, in the step's forms or under \"Later steps\"");
    }
    // (B1) One court office on every form (round of 15 Dec 2026): T2's Form 10A said "not held in the case record" while her
    // Form 13A filled London from the same case. Both opened as a person opens them; both name boxes must say the same, and,
    // when page 1 was given an office, that office. (The journey's story never says where the claim was filed, so page 1 is
    // answered "I'm not sure" here, as the owner's rule for page-1 answers has it, and both boxes are blank with the same
    // reason: live runs 49687746847 / 49687750844, which pinned "London" and failed. London, as the owner typed it in her
    // Chrome test, is checked by the evidence run, whose T2 holds that answer.)
    // (A1b) The person being sued: Form 9A, opened from its one line, its reasons drafted, chosen and printed.
    // S3 too (the owner, 27 Dec 2026, night, item 4: "screenshot Form 9A (S3)", so retest B item 2 is seen live).
    if (journey.id === "T2" || journey.id === "S3") {
      const pdfCannot = (step: string, why: string) => {
        if (journey.id !== "S3") return;
        run.cannot(step, "Form 9A PDF", "(night 4) the downloaded Form 9A prints the plaintiff's claim as the plaintiff's (\"The plaintiff claims $X\")", why);
        run.cannot(step, "Form 9A PDF", "(night 4) the downloaded Form 9A says the person owes nothing once", why);
      };
      const button9A = page.locator('[data-testid="form-line"][data-form="9A"] [data-testid="form-line-open"]:visible').first();
      if (await press(run, button9A)) {
        const opened9A = page.locator('[data-testid="forms-tab-filled"][data-form="small-claims/9A"]:visible').first();
        if (await opened9A.waitFor({ state: "visible", timeout: 30_000 }).then(() => true, () => false)) {
          const reasons9A = await draftedReasons(run, page, opened9A, "9A", undefined);
          if (reasons9A.cannot) run.cannot(reasons9A.step, "Form 9A drafted reasons", "(A1b) Form 9A's reasons drafted as numbered paragraphs, chosen, and printed on the form", reasons9A.cannot);
          else run.add(reasons9A.step, "Form 9A drafted reasons", "(A1b) Form 9A's reasons drafted as numbered paragraphs, chosen, and printed on the form", reasons9A.problems);
          // (night 4) The filled PDF itself, after the reasons were chosen (retest B item 2: "what the plaintiff claims stays the
          // plaintiff's claim ... Don't say 'I owe nothing' twice"). S3's story says what is claimed from Daniel; T2's does not.
          if (journey.id === "S3") {
            const pdf9A = await filledPdf(run, opened9A, "9A");
            if (pdf9A.problem) pdfCannot(pdf9A.step, pdf9A.problem);
            else {
              const said = pdf9A.filled.replace(/\s+/g, " ");
              run.add(pdf9A.step, "Form 9A PDF", "(night 4) the downloaded Form 9A prints the plaintiff's claim as the plaintiff's (\"The plaintiff claims $X\")", /\bThe plaintiffs? claims? \$[\d,]+/.test(said) ? [] : [`no "The plaintiff claims $X" in the PDF's reasons: "${said.slice(0, 240)}"`]);
              const owesNothing = said.match(/[^.]*\b(?:do not|don't|dont|never)\b[^.]*\bowe\b[^.]*\.|[^.]*\bowe (?:her |him |them |the plaintiffs? )?nothing\b[^.]*\./gi) ?? [];
              run.add(pdf9A.step, "Form 9A PDF", "(night 4) the downloaded Form 9A says the person owes nothing once", owesNothing.length > 1 ? owesNothing.map((sentence) => `"${sentence.trim().slice(0, 160)}"`) : []);
            }
          }
        } else {
          run.cannot(`T${id}-reasons-9A`, "Form 9A drafted reasons", "(A1b) Form 9A's reasons drafted as numbered paragraphs, chosen, and printed on the form", "Form 9A did not open");
          pdfCannot(`T${id}-reasons-9A`, "Form 9A did not open");
        }
      } else {
        run.cannot(`T${id}-reasons-9A`, "Form 9A drafted reasons", "(A1b) Form 9A's reasons drafted as numbered paragraphs, chosen, and printed on the form", "the Forms tab showed no Form 9A line with Open");
        pdfCannot(`T${id}-reasons-9A`, "the Forms tab showed no Form 9A line with Open");
      }
    }
    if (journey.id === "T2") {
      const offices: string[] = [];
      const names: string[] = [];
      const problems: string[] = [];
      const officeGiven = run.given.find((given) => given.facts?.includes("courtLocation") && given.value !== NOT_SURE)?.value ?? "";
      for (const form of ["10A", "13A"]) {
        // (item 3) Opened from its one line ("Open"), as a person opens it on the Forms tab since the fix list of 22 Dec 2026; the
        // paid run 51220747902 looked for the old "Fill in Form N from my case" button there, while T2's screenshot shows both
        // lines with Open under "Your step now".
        const button = page.locator(`[data-testid="form-line"][data-form="${form}"] [data-testid="form-line-open"]:visible`).first();
        if (!(await button.isVisible().catch(() => false))) { problems.push(`no Form ${form} line with Open on the Forms tab`); continue; }
        await press(run, button);
        const opened = page.locator(`[data-testid="forms-tab-filled"][data-form="small-claims/${form}"]:visible`).first();
        if (!(await opened.waitFor({ state: "visible", timeout: 30_000 }).then(() => true, () => false))) { problems.push(`Form ${form} did not open`); continue; }
        const name = (await opened.locator('[data-testid="form-box"][data-box="Name of Small Claims Court"]').first().innerText({ timeout: 5_000 }).catch(() => "")).replace(/\s+/g, " ").trim();
        offices.push(`${form}: ${name || "nothing"}`);
        names.push(name);
        if (officeGiven && (!name.toLowerCase().includes(officeGiven.toLowerCase()) || /not held/i.test(name))) problems.push(`Form ${form}'s court office box shows "${name || "nothing"}", not ${officeGiven} (given on page 1)`);
      }
      if (names.length === 2 && names[0].replace(/^[^:]*:\s*/, "") !== names[1].replace(/^[^:]*:\s*/, "")) problems.push(`Forms 10A and 13A show different court offices ("${names[0]}" / "${names[1]}")`);
      const forms = await run.screen("Forms 10A and 13A from my case", [offices.join("; ")], true);
      run.add(forms.step, `Court office: ${offices.join("; ") || "none read"}`, `(B1) one court office on every form: T2's Forms 10A and 13A show the same office${officeGiven ? `, ${officeGiven} as given on page 1` : ""}`, problems);
    }
  }
  // (C4 part 3) T1 adds a Communication log entry, then the Case file, the Timeline and the Chronology must show it.
  const logProblems = v2 && addsLogEntry(id) ? await addLogEntry(run, page, caseId) : null;
  // The case file page: visited so the counter records what it asks (it is not a table step).
  await page.goto(`/cases/${caseId}/case-file`);
  await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});
  const caseFile = await run.screen("Case file page", [], true);
  deadlinePages.push(await deadlineMarksOf(page, "Case file page"));
  // (D1) Round of 15 Dec 2026: "After confirmation no line says 'story says' or 'not confirmed'" (T2's Case file showed
  // "Amount: $12,000 (the story says: …; not confirmed yet)" after "Yes, this is right").
  if (v2 && storyEventDayOf(id)) {
    const fileText = await page.locator("main").first().innerText({ timeout: 10_000 }).catch(() => "");
    const notes = fileText.split("\n").filter((line) => /the story says|not (?:yet )?confirmed/i.test(line));
    run.add(caseFile.step, "Case file page", "(D1) after \"Yes, this is right\", no line says \"the story says\" or \"not confirmed\"", notes.map((line) => line.replace(/\s+/g, " ").slice(0, 200)));
  }
  // (D2) Round of 15 Dec 2026: the Case file is the whole case on one page: it prints every fact line the case page lists
  // (court office, claim number, both parties and addresses, the own claim and whom it is against, the conference with its
  // time), the case page's own lines without their links (CaseFactsPanel printed). Every link is left out, the quiet line's
  // own "Add it" too (batch live runs 50635676312 and 50635679774: "Outcome you want Not known yet. Add it" was printed as
  // "Outcome you want Not known yet." and counted as missing).
  if (v2) {
    const plain = (text: string) => text.replace(/\s+/g, " ").replace(/\s*(?:Change|Add it later|Add it with your next step|See your next step|Add it)\s*$/i, "").trim();
    const printedLines = new Set(caseFile.lines.map((line) => plain(line.text)));
    const notPrinted = casePage.lines.map((line) => plain(line.text)).filter((text) => text && !printedLines.has(text));
    run.add(caseFile.step, "Case file page", "(D2) every fact line the case page lists is on the Case file", notPrinted.map((text) => text.slice(0, 160)));
    // (A5, site owner, 20 Dec 2026) What the person being sued wants "comes only from their answer": one line, "Outcome you
    // want", never a "What you want" read from the story beside it (batch live runs 50635676312 and 50635679774).
    if (id === "T2") {
      const wantLines = (lines: { fact: string; text: string }[]) => lines.filter((line) => line.fact === "wants" || line.fact === "outcome").map((line) => plain(line.text));
      run.add(caseFile.step, "Case file page", "(A5) one line says what the person being sued wants", ([["Case page", casePage], ["Case file page", caseFile]] as const).flatMap(([name, screen]) => {
        const shown = wantLines(screen.lines);
        return shown.length > 1 || shown.some((text) => /^What you want\b/.test(text)) ? [`${name}: ${shown.join(" | ")}`] : [];
      }));
    }
    // (D2 part 2) The fee, one short line each from the same owner (site owner, 16 Dec 2026: "Filing fee: $108", not the whole
    // "What it costs" block): each is how one of the case page's own fee items starts (its label and amount, without the source),
    // one for each, and nothing else of the block (no source, no waiver, no notes).
    const fileFees = await ownStepFeesOn(page, '[data-testid="case-file-fees"]');
    const feeProblems = [
      ...(fileFees.length !== casePageOwnFees.length ? [`the Case file lists ${fileFees.length} fee line(s), the case page ${casePageOwnFees.length}`] : []),
      ...fileFees.filter((line) => !casePageOwnFees.some((card) => card.startsWith(line))).map((line) => `"${line}" is not how a case page fee item starts`),
      ...fileFees.filter((line) => !/^[^:]+: \$[0-9][0-9,]*(?:\.[0-9]{2})?$/.test(line)).map((line) => `"${line.slice(0, 120)}" is more than a label and an amount`),
    ];
    run.add(caseFile.step, "Case file page", "(D2) the fee is one short line each from the same owner, as the case page lists it", feeProblems);
  }
  // (P) Part 1.4, round of 10 Dec 2026: "What happened, in your words: … Not recorded." while the story was saved, and no
  // amount. Every journey saves a story, so the page shows it; and an amount the case page shows is on this page too (both
  // read the one record, shownCaseFileOfMaster).
  const storyShown = (await page.getByTestId("case-file-story").first().innerText({ timeout: 10_000 }).catch(() => "")).trim();
  run.add(caseFile.step, "Case file page", "(P) the saved story is shown", !storyShown || /^Not recorded\.?$/i.test(storyShown) ? [`"What happened, in your words" shows "${storyShown || "nothing"}" for a saved story`] : []);
  const figures = (text: string) => [...text.matchAll(/\$\s?(\d[\d,]*(?:\.\d{2})?)/g)].map((found) => found[1].replace(/,/g, "").replace(/\.00$/, ""));
  const caseAmounts = figures(casePage.lines.filter((line) => line.fact.split(" ").includes("amount")).map((line) => line.text).join(" "));
  const fileAmounts = figures((await page.locator('[data-testid="case-file-facts"] [data-fact~="amount"]').allInnerTexts().catch(() => [])).join(" "));
  const missing = caseAmounts.filter((amount) => !fileAmounts.includes(amount));
  run.add(caseFile.step, "Case file page", "(P) every amount the case page shows", missing.length ? [`the case page shows ${missing.join(", $")}; the Case file page shows ${fileAmounts.length ? `${fileAmounts.join(", $")}` : "no amount"}`] : []);
  if (logProblems) {
    run.add(caseFile.step, "Communication log", "(C4) a Communication log entry is added through the log's Add", logProblems);
    const fileRows = await page.getByTestId("case-file-communication").allInnerTexts().catch(() => [] as string[]);
    run.add(caseFile.step, "Case file page", "(C4) the Communication log entry is in the Case file", fileRows.some((row) => row.includes(LOG_ENTRY.summary) && row.includes(formatForPerson(LOG_ENTRY.day))) ? [] : [`The Communication log section has no log entry on ${formatForPerson(LOG_ENTRY.day)} (${fileRows.join(" | ") || "none"})`]);
  }
  // (story contacts, option A) The three texts ticked on page 2 are Communication log entries after "Yes, this is right".
  if (v2 && id === "L-1") {
    const fileRows = await page.getByTestId("case-file-communication").allInnerTexts().catch(() => [] as string[]);
    const missing = STORY_CONTACT_DAYS.filter((day) => !fileRows.some((row) => row.includes(formatForPerson(day)) && /text message/i.test(row)));
    run.add(caseFile.step, "Case file page", "(28 Dec, b) the other side's October 8 reply is in the Case file's Communication log, received by text message", fileRows.some((row) => row.includes(formatForPerson(REPLY_DAY)) && /Received by text message/i.test(row)) ? [] : [`no "Received by text message" logged on ${formatForPerson(REPLY_DAY)} (${fileRows.map((row) => row.replace(/\s+/g, " ").slice(0, 80)).join(" | ") || "the log is empty"})`]);
    run.add(caseFile.step, "Case file page", "(story contacts) the story's three texts are in the Case file's Communication log", missing.map((day) => `no text message logged on ${formatForPerson(day)} (${fileRows.map((row) => row.replace(/\s+/g, " ").slice(0, 80)).join(" | ") || "the log is empty"})`));
  }
  // (E7) The court office the person chose is on the Case file with its address from the courts' own list (round of 18 Dec
  // 2026, E7: "Case file: court office address").
  // A story that names its office has it read, never asked (build spec s. 3): the office is then the story's own (its block's
  // `office`, the owner's expected value).
  const officeCity = v2 ? (run.given.find((g) => g.where === "choice" && smallClaimsOfficeOf(g.value))?.value ?? run.journey.office) : undefined;
  const office = officeCity ? smallClaimsOfficeOf(officeCity) : null;
  if (office) {
    const address = office.address.join(", ");
    const onFile = caseFile.text.replace(/\s+/g, " ");
    run.add(caseFile.step, "Case file page", "(E7) the chosen court office's address is on the Case file", onFile.includes(CASE_FILE_DETAIL_LABELS.officeAddress) && onFile.includes(address.replace(/\s+/g, " ")) ? [] : [`the Case file does not show "${CASE_FILE_DETAIL_LABELS.officeAddress}" with "${address}" for the office in ${office.city}`]);
  }
  // No office chosen: the row is not added, and the plan (journeyRows.ts) makes it a FAIL for a story it applies to.
  // (D) The Timeline's Deadlines and the dashboard's card for this case, then one deadline on every page (round of 10 Dec
  // 2026, 1.1: T1's Timeline said "No deadlines can be worked out yet" under a header giving August 15, 2028).
  await page.goto(`/cases/${caseId}/timeline`);
  // (C4) The story's events confirmed on page 2 are in "What you have recorded" (T1: September 5).
  if (v2 && storyEventDayOf(id)) {
    const shown = formatForPerson(storyEventDayOf(id));
    await run.waited(page.getByTestId("recorded-event").filter({ hasText: shown }).first().waitFor({ timeout: 30_000 }), "the Timeline never showed the story's event");
    const recorded = await page.getByTestId("recorded-event").allInnerTexts().catch(() => [] as string[]);
    run.add(caseFile.step, "Timeline", "(C4) the story's events are on the Timeline", recorded.some((row) => row.includes(shown)) ? [] : [`"What you have recorded" has nothing on ${shown} (${recorded.map((row) => row.replace(/\s+/g, " ").slice(0, 80)).join(" | ") || "empty"})`]);
  }
  if (logProblems) {
    // A contact is an event (BIG TEST 1, item 4): one list, the contact marked as one.
    await run.waited(page.locator('[data-testid="recorded-event"][data-contact="true"]').first().waitFor({ timeout: 30_000 }), "the Timeline never showed the Communication log entry");
    const logged = await page.locator('[data-testid="recorded-event"][data-contact="true"]').allInnerTexts().catch(() => [] as string[]);
    run.add(caseFile.step, "Timeline", "(C4) the Communication log entry is on the Timeline", logged.some((row) => row.includes(LOG_ENTRY.summary) && row.includes(formatForPerson(LOG_ENTRY.day))) ? [] : [`"What you have recorded" has no log entry on ${formatForPerson(LOG_ENTRY.day)} (${logged.join(" | ") || "none"})`]);
    // One list in date order, oldest first (BIG TEST 1, item 4: "Every list on every page is oldest first"; eventsOldestFirst).
    const rows = await page.locator('[data-testid="recorded-event"], [data-testid="recorded-communication"]').allInnerTexts().catch(() => [] as string[]);
    const days = rows.map((row) => row.match(/(January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}/)?.[0]).filter((day): day is string => Boolean(day));
    const outOfOrder = days.filter((day, index) => index > 0 && Date.parse(day) < Date.parse(days[index - 1]));
    run.add(caseFile.step, "Timeline", "(C4) \"What you have recorded\" is in date order, oldest first, contacts among the events", days.length >= 2 && !outOfOrder.length ? [] : [`the list's days in order: ${days.join(" | ") || "none read"}`]);
  }
  await page.getByRole("button", { name: "Deadlines", exact: true }).click({ timeout: 30_000 }).catch(() => {});
  // Its answer, whichever it is: counted deadlines, the "If … is right" line, or the empty line (shown only once loaded).
  await run.waited(page.locator('[data-testid="timeline-deadline"], [data-testid="timeline-no-deadlines"], [data-testid="if-right-deadline"]').first().waitFor({ timeout: 30_000 }), "the Timeline's Deadlines never showed a deadline, the \"If ... is right\" line or the empty line");
  await run.screen("Timeline deadlines", [], true);
  deadlinePages.push(await deadlineMarksOf(page, "Timeline deadlines"));
  await page.goto("/dashboard");
  // Only the case updated last leads the page; the rest are folded under "Your other cases" (L28). Another run's case, or
  // the person's own, updated after this one puts this card in the fold, so open it as a person would: Lane B's round on
  // 688b7fa8b (28 Dec 2026, S3 and L-1 at once) timed out here on a card that was there, folded (read on production).
  const dashboardCard = page.locator(`[data-testid="dashboard-case"][href*="${caseId}"]`).first();
  await run.waited(dashboardCard.waitFor({ state: "attached", timeout: 30_000 }), "the dashboard never listed this case's card, folded or not");
  if (await dashboardCard.evaluate((card) => Boolean(card.closest("details:not([open])"))).catch(() => false)) await page.getByTestId("dashboard-other-cases").locator("summary").first().click().catch(() => {});
  await run.waited(dashboardCard.waitFor({ timeout: 30_000 }), "the dashboard never showed this case's card");
  deadlinePages.push(await deadlineMarksOf(page, "Dashboard", `[data-testid="dashboard-case"][href*="${caseId}"]`));
  run.add(caseFile.step, "Case file page", "(D) one deadline on every page", deadlineProblems(deadlinePages));
  // (E3, owner's round of 18 Dec 2026) The business name typed on the Parties step is on page 2, the case page and the Case file
  // (T2's "Ruiz Landscaping" was held and shown on none of them). Only where the run typed it.
  const business = run.given.find((g) => g.where === "own" && g.what === "Your alsoKnownAs")?.value;
  if (business) {
    const flat = (text: string) => text.replace(/\s+/g, " ");
    const missingOn = ([[PAGE_TWO, together.text], ["Case page", casePage.text], ["Case file page", caseFile.text]] as const).filter(([, text]) => !flat(text).includes(business)).map(([where]) => where);
    run.add(caseFile.step, "Case file page", "(E3) the business name is on page 2, the case page and the Case file", missingOn.map((where) => `"${business}" is not on ${where}`));
  } else run.cannot(caseFile.step, "Case file page", "(E3) the business name is on page 2, the case page and the Case file", "the business name was never typed, so E3 cannot be read");
  await draftsOpen(page, run, caseId);
  await page.goto(overviewUrl);
  if (await visible(page, v2 ? "sc-results" : "completed-case-overview", 120_000)) {
    const back = await page.getByTestId("statement-of-claim-surface").first().getByTestId("form7a-still-to-add").allInnerTexts().catch(() => []);
    const answered = run.given.filter((g) => g.where !== "chat-yes").map((g) => g.what.replace(/^I (?:have|don't have) this: /, ""));
    const reloadedOverview = await run.screen("Next step after a reload");
    run.add(reloadedOverview.step, "Next step after a reload", "(i) kept", answered.filter((label) => back.some((row) => row.split("\n")[0].trim() === label)).map((label) => `"${label}" is back on "still to add"`));
  } else {
    const why = "the next-step page did not come back after the reload";
    run.cannot(`T${id}-reload`, "Next step after a reload", "(i) kept", why);
  }
  // (E2, owner's round of 18 Dec 2026: "'Change' on 'Their address' opens in place (T1 jumped to the top of page 1)") Change on
  // page 2's "Their address" lands on the other party's own entry on page 1, on screen. Last, as it leaves page 2. Only where
  // the story gives the other party's address (T1, T2): with none, page 2 holds no "Their address" to change (T3).
  if (v2 && (id === "T1" || id === "T2" || id === "T4")) {
    await page.goto(overviewUrl);
    // "Change" shows once the address is held: an address offered from the story ("— Is this right?", T1 and T2) is first
    // accepted with "Yes", as a person does before changing it (branch run 50447635928: offered, never held, no Change).
    const offered = page.getByTestId("other-party-address-suggestion-yes").first();
    if (await offered.waitFor({ state: "visible", timeout: 30_000 }).then(() => true, () => false)) await press(run, offered);
    // Page 2 folds once confirmed (site owner, fix list of 22 Dec 2026, items 2 and 3), and the case details on the case page
    // hold "Their address" with its Change from then on (CaseFilePanel.tsx, the same change path to page 1's entry); the paid
    // runs 51220747902 and 51220752083 looked for page 2's Change on the folded page and found none.
    const foldedNow = (await page.locator('[data-testid="together-have"][data-folded="yes"]').count()) > 0;
    if (foldedNow) await page.goto(`/cases/${caseId}`);
    const change = foldedNow ? page.locator('[data-testid="other-party-address-line"] [data-testid="case-file-change"]').first() : page.getByTestId("flow-review-change-their-address").first();
    if (!(await change.waitFor({ state: "visible", timeout: 90_000 }).then(() => true, () => false))) {
      run.cannot(`T${id}-e2`, "Page 1 after Change on Their address", "(E2) Change on \"Their address\" lands on the other party's entry", "page 2 shows no held \"Their address\" with Change, even after its offer was accepted, so it cannot be pressed");
    } else {
      await press(run, change);
      const entry = page.locator("#q-other-party");
      const came = await run.waited(entry.waitFor({ state: "visible", timeout: 90_000 }), "page 1 never showed the other party's entry after Change on \"Their address\"");
      await page.waitForTimeout(2_000);
      const box = came ? await entry.evaluate((node) => { const r = node.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), height: window.innerHeight, scrolled: Math.round(window.scrollY) }; }).catch(() => null) : null;
      const landed = await run.screen(CHANGE_ADDRESS);
      run.add(landed.step, "Page 1 after Change on Their address", "(E2) Change on \"Their address\" lands on the other party's entry", !box ? [cannotRun("the other party's entry could not be measured")] : box.top < box.height && box.bottom > 0 ? [] : [`the other party's entry is off screen (its top at ${box.top} px of ${box.height}; page scrolled ${box.scrolled} px)`]);
    }
  }
}

/**
 * (D) Every kind of draft opens (owner's Chrome tests, 10 Dec 2026, round 0.1: every draft crashed on create and on open,
 * "Cannot access 'ep' before initialization"). Each "Start a draft" button the page offers this case is pressed, its editor
 * must open with no crash, and then each saved draft is opened again from "Your drafts". No AI is called: drafts are built
 * in the browser from the case.
 */
const CRASH = /Application error|client-side exception|Cannot access '[^']*' before initialization|Something went wrong/i;
async function draftsOpen(page: Page, run: Run, caseId: string) {
  const problems: string[] = [];
  const list = async () => {
    await page.goto(`/cases/${caseId}/drafts`);
    return page.getByTestId("draft-start").first().waitFor({ state: "visible", timeout: 60_000 }).then(() => true, () => false);
  };
  const opened = async (what: string) => {
    const editor = await page.getByTestId("draft-editor").first().waitFor({ state: "visible", timeout: 30_000 }).then(() => true, () => false);
    const body = await page.locator("body").innerText().catch(() => "");
    const crash = body.match(CRASH)?.[0];
    if (crash || !editor) problems.push(`${what}: ${crash ? `crashed ("${crash}")` : "the draft did not open"}`);
  };
  if (!(await list())) {
    const body = await page.locator("body").innerText().catch(() => "");
    const why = `the drafts page showed no "Start a draft" button${CRASH.test(body) ? ` (crashed: "${body.match(CRASH)?.[0]}")` : ""}`;
    run.add(`T${run.journey.id}-drafts`, "Drafts: each kind opened", "(D) every draft kind opens", [why]);
    // The rows read from the drafts still run, as FAILs saying why (owner, 18 Dec 2026).
    run.cannot(`T${run.journey.id}-drafts`, "Drafts: what each is made of", "(A2) the drafts are made from the record", why);
    run.cannot(`T${run.journey.id}-drafts`, "Drafts offered: none", "(A3) the drafts for the person's side and step", why);
    if (run.journey.id === "T1" || run.journey.id === "T2") run.cannot(`T${run.journey.id}-drafts`, "Drafts: the court office and claim number parts", "(A4) the Form 7A draft has its court office part, the Form 10A draft its claim number", why);
    run.cannot(`T${run.journey.id}-drafts`, "Drafts: the affidavit outline's statements", "(A2) the affidavit outline states each dated exhibit and runs no headline into its words", why);
    return;
  }
  // Chronology and the affidavit outline wait for the case's timeline (disabled until it loads): every kind is waited for,
  // and one still not pressable is a failure, never skipped (the first live run of #723 passed with two kinds unpressed).
  await run.waited(page.waitForFunction(() => Array.from(document.querySelectorAll('[data-testid="draft-start"]')).every((button) => !(button as HTMLButtonElement).disabled), undefined, { timeout: 30_000 }), "a draft's start button stayed disabled");
  const titles = (await page.getByTestId("draft-start").evaluateAll((buttons) => buttons.map((b) => ({ title: (b.querySelector("p")?.textContent ?? "").trim(), words: (b.textContent ?? "").trim(), disabled: (b as HTMLButtonElement).disabled })))).filter((b) => b.title);
  // (A2) What each draft is made of (round of 15 Dec 2026): read from the editor's own boxes (inputs and textareas, which
  // innerText leaves out).
  const fromRecord: string[] = [];
  const contents: string[] = [];
  // (A4, owner's round of 18 Dec 2026) The Form 7A draft's court office part and the Form 10A draft's claim number part.
  const formParts: string[] = [];
  const formsSeen = new Set<string>();
  // (A2, owner's round of 18 Dec 2026) The affidavit outline: each dated exhibit it refers to is in "What happened", and no
  // statement runs a log entry's headline into its words (T2: "Received from TEST Grace Whitfield by email Grace emailed…").
  const affidavit: string[] = [];
  let affidavitOpened = false;
  for (const { title, words, disabled } of titles) {
    if (disabled) { problems.push(`${title}: its start button stayed disabled`); continue; }
    if (!(await list())) { problems.push(`${title}: the drafts page did not come back`); continue; }
    await page.getByTestId("draft-start").filter({ hasText: title }).first().click({ timeout: 30_000 }).catch((error: Error) => problems.push(`${title}: the start button did not press (${error.message.split("\n")[0].slice(0, 120)})`));
    await opened(`start "${title}"`);
    const parts = await page.getByTestId("draft-editor").first().evaluate((editor) => Array.from(editor.querySelectorAll("ol > li")).map((item) => ({
      heading: (item.querySelector('input[aria-label^="Heading for part"]') as HTMLInputElement | null)?.value ?? "",
      text: (item.querySelector("textarea") as HTMLTextAreaElement | null)?.value ?? "",
    }))).catch(() => [] as { heading: string; text: string }[]);
    contents.push(`${title}: ${parts.map((part) => `[${part.heading}] ${part.text.replace(/\s+/g, " ").slice(0, 160)}`).join(" ")}`);
    for (const part of parts) {
      const all = `${part.heading}\n${part.text}`;
      if (/\.(pdf|jpe?g|png|heic|docx?)\b/i.test(all)) fromRecord.push(`${title}: a file name ("${all.match(/[^\s]+\.(pdf|jpe?g|png|heic|docx?)\b/i)?.[0]}")`);
      // A label is empty when nothing follows it: the last line, or followed by a blank line or another label. A heading with its
      // items on the lines under it is not ("The evidence you said you have:" then one item a line, the owner's item 7 of 27 Dec
      // 2026, #954; the first live S3 run on production called it empty).
      const label = (line: string | undefined) => /^[A-Z][^:]{2,40}:\s*$/.test((line ?? "").trim());
      const lines = part.text.split("\n");
      const empty = lines.find((line, index) => label(line) && (!(lines[index + 1] ?? "").trim() || label(lines[index + 1])));
      if (empty) fromRecord.push(`${title}: a line with nothing after its label ("${empty.trim()}")`);
    }
    for (const [form, heading] of [["Form 7A", "Court office"], ["Form 10A", "Claim number"]] as const) {
      if (!title.includes(form)) continue;
      formsSeen.add(form);
      if (!parts.find((part) => part.heading === heading)?.text.trim()) formParts.push(`${title}: no "${heading}" part, or an empty one`);
    }
    if (/^Affidavit outline$/i.test(title)) {
      affidavitOpened = true;
      const happened = parts.find((part) => /What happened/i.test(part.heading))?.text ?? "";
      const referred = parts.find((part) => /Documents you refer to/i.test(part.heading))?.text ?? "";
      for (const line of referred.split("\n").filter((each) => /\b(?:19|20)\d{2}\b/.test(each))) {
        const exhibit = line.match(/Exhibit \d+[A-Z]?\b/)?.[0];
        if (exhibit && !happened.includes(exhibit)) affidavit.push(`"${exhibit}" (dated) is not in What happened`);
      }
      // A headline is a capital after the way it was sent ("by email Smith Renovations ..."). Only the words "by email" are read
      // in either case: with the whole pattern case-blind, [A-Z] took any letter, and T5's own sentence "by email and by
      // registered mail asking them to pay" failed as a headline (live run 50717188929, 21 Dec 2026).
      const runTogether = happened.match(/\b[Bb][Yy] (?:[Ee]mail|EMAIL|[Tt]ext message|[Pp]hone call|[Ll]etter|[Mm]ail|[Cc]ourier)\s+[A-Z][^\n]{0,40}/)?.[0];
      if (runTogether) affidavit.push(`a headline runs into its words: "${runTogether}"`);
    }
    if (/^Chronology$/i.test(title) && storyEventDayOf(run.journey.id)) {
      // (C4) The story's events confirmed on page 2 are in the Chronology, on their day in the court's words (no weekday).
      const day = formatForCourt(storyEventDayOf(run.journey.id));
      if (!parts.some((part) => part.heading.includes(day))) fromRecord.push(`Chronology: nothing on ${day} (C4)`);
    }
    if (/^Chronology$/i.test(title) && addsLogEntry(run.journey.id)) {
      // (C4 part 3) The Communication log entry T1 added is in the Chronology, on its day in the court's words.
      const day = formatForCourt(LOG_ENTRY.day);
      if (!parts.some((part) => part.heading.includes(day) && part.text.includes(LOG_ENTRY.summary))) fromRecord.push(`Chronology: no Communication log entry on ${day} (C4 part 3)`);
    }
    if (/^Chronology$/i.test(title)) {
      const said = Number(words.match(/(\d+) items?\b/)?.[1] ?? NaN);
      if (Number.isFinite(said) && said > 0 && said !== parts.length) fromRecord.push(`Chronology: the button said ${said}, the draft shows ${parts.length}`);
    }
    if (/^Your story$/i.test(title)) {
      const wants = parts.find((part) => /What you want/i.test(part.heading))?.text.trim() ?? "";
      if ((run.journey.id === "T1" || run.journey.id === "T2") && !wants) fromRecord.push("Your story: \"What you want\" is empty");
      const who = parts.find((part) => /Who is involved/i.test(part.heading))?.text ?? "";
      if (run.journey.id === "T2" && !/Stoneline/i.test(who)) fromRecord.push(`Your story: "Who is involved" leaves out Stoneline (${who.replace(/\s+/g, " ").slice(0, 200)})`);
    }
  }
  // Each saved draft, opened again from the list (the crash was on open as well as on create).
  if (await list()) {
    const saved = await page.getByTestId("case-draft").count();
    for (let i = 0; i < saved; i += 1) {
      if (i > 0 && !(await list())) break;
      await page.getByTestId("case-draft").nth(i).click({ timeout: 30_000 }).catch(() => {});
      await opened(`open saved draft ${i + 1} of ${saved}`);
    }
    const started = titles.filter((b) => !b.disabled).length;
    if (saved < started) problems.push(`${started} drafts started, ${saved} on "Your drafts"`);
  } else problems.push("the drafts page did not come back to open the saved drafts again");
  await list();
  const shown = await run.screen("Drafts: each kind opened", [], true);
  run.add(shown.step, "Drafts: each kind opened", "(D) every draft kind opens", problems);
  run.add(shown.step, `Drafts: what each is made of -- ${contents.join(" || ").slice(0, 2500)}`, "(A2) the drafts are made from the record: no file name, no empty line, the count is what the Chronology shows, what they want and every party", fromRecord);
  // (A3) The drafts for the person's side and step (round of 15 Dec 2026; recordDrafts.ts stepDraftsOf): T2, being sued
  // with her settlement conference set and her own claim said yes to, is offered the witness list and the Defendant's
  // Claim; T1, who brings the case, is never offered a Defendant's Claim.
  const perStep: string[] = [];
  const offered = titles.map((b) => b.title);
  const has = (form: string) => offered.some((title) => title.includes(form));
  if (run.journey.id === "T2") for (const form of ["List of Proposed Witnesses (Form 13A)", "Defendant’s Claim (Form 10A)"]) if (!has(form)) perStep.push(`T2 is not offered "${form}" (offered: ${offered.join(", ")})`);
  if (run.journey.id === "T1" && has("Form 10A")) perStep.push(`T1, who brings the case, is offered a Defendant's Claim (offered: ${offered.join(", ")})`);
  run.add(shown.step, `Drafts offered: ${offered.join(", ")}`, "(A3) the drafts for the person's side and step: T2's witness list (Form 13A) and own claim (Form 10A)", perStep);
  if (run.journey.id === "T1" || run.journey.id === "T2") {
    const wanted = run.journey.id === "T1" ? "Form 7A" : "Form 10A";
    if (!formsSeen.has(wanted)) formParts.push(`no ${wanted} draft was opened (offered: ${offered.join(", ")})`);
    run.add(shown.step, "Drafts: the court office and claim number parts", "(A4) the Form 7A draft has its court office part, the Form 10A draft its claim number", formParts);
  }
  if (!affidavitOpened) affidavit.push(`the affidavit outline was not opened (offered: ${offered.join(", ")})`);
  run.add(shown.step, "Drafts: the affidavit outline's statements", "(A2) the affidavit outline states each dated exhibit and runs no headline into its words", affidavit);
}

/** The stated facts a page may not ask again once the story has given them (the Parties offer of the other party is how the name is taken, so it is not one). */
const STORY_STATED_FACTS = ["amount", "whenHappened", "servedDate", "wants", "evidence"];
// The doc's stories and a fresh story given to this run only (rules.ts runStoriesOf; site owner, 22 Dec 2026, F-1).
const ALL = runStoriesOf(fs.readFileSync(path.join(process.cwd(), DOC), "utf8"));
const ONLY = (process.env.STORIES ?? "").split(",").map((s) => s.trim()).filter(Boolean);
const chosen = ALL.filter((j) => !ONLY.length || ONLY.includes(j.id));
// The runs and their accounts: one copy, in rules.ts (the report fails any run that saved no screens).
const groups = storyGroups(chosen, FLOW, process.env.ROUTES);

// The stories run side by side (site owner, 28 Nov 2026), each group in its own account: `--workers=4`. The spend cap is the
// server's (AI_SPEND_CAP_USD, one ledger), so it holds whatever the number of workers.
test.describe.configure({ mode: "parallel" });

/**
 * Real AI once per round, recorded answers for loops (site owner, 28 Nov 2026). ACCEPTANCE_AI=record keeps the story
 * reading's answer for each story and route in ACCEPTANCE_AI_DIR; ACCEPTANCE_AI=replay answers from there, and a story with
 * no recording fails by name, never calls the AI. Unset: real AI, nothing kept. The stories are made up.
 */
const AI_MODE = process.env.ACCEPTANCE_AI ?? "";
const AI_DIR = process.env.ACCEPTANCE_AI_DIR ?? "";
async function recordedReading(page: Page, key: string, address: string) {
  if (!AI_MODE) return;
  if (!AI_DIR) throw new Error("ACCEPTANCE_AI needs ACCEPTANCE_AI_DIR");
  let call = 0;
  await page.unroute("**/api/case/understand").catch(() => {});
  await page.route("**/api/case/understand", async (intercepted) => {
    const file = path.join(AI_DIR, `${key}-${++call}.json`);
    if (AI_MODE === "replay") {
      if (!fs.existsSync(file)) return intercepted.fulfill({ status: 599, contentType: "application/json", body: JSON.stringify({ error: `no recorded reading: ${path.basename(file)}` }) });
      const kept = JSON.parse(fs.readFileSync(file, "utf8")) as { status: number; body: string };
      return intercepted.fulfill({ status: kept.status, contentType: "application/json", body: kept.body });
    }
    // This handler was added after ownVisitor's, so it runs first and ownVisitor's never sees this request: send the story's address here.
    const response = await intercepted.fetch({ headers: { ...intercepted.request().headers(), "x-forwarded-for": address }, timeout: 120_000 });
    const body = await response.text();
    fs.mkdirSync(AI_DIR, { recursive: true });
    fs.writeFileSync(file, JSON.stringify({ status: response.status(), body }));
    return intercepted.fulfill({ response, body });
  });
}

/** Same story, same questions (owner, 2 Dec 2026, item 1): LIVE_REPEAT=3 runs every story three times, each in its own account. */
const REPEAT = Math.max(1, Number(process.env.LIVE_REPEAT || 1));
/**
 * Each story is its own visitor, as each real person is. The site allows 30 readings per visitor per clock hour
 * (src/lib/security/aiRateLimit.ts VISITOR_LIMITS.understand), and a visitor is the address in x-forwarded-for. On the
 * runner every story came from one address, so a full run (31 stories) that fell inside one clock hour had its 31st
 * reading refused: story B1, the last to start, stalled at "Reading your story" in every such run on 11 Dec 2026
 * (48825260485, 48838250190, 48842233770, 48843048827) and passed in the runs that crossed an hour (48796025281,
 * 48807471193) and alone (48847849137). Each story (and each LIVE_REPEAT run of it) now sends its own address from the
 * three documentation ranges of RFC 5737 (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24): 762 distinct addresses, then
 * they repeat. On a Vercel preview the platform sets the header itself, so nothing changes there. Only the site's own
 * /api/ requests carry it (never Supabase or other origins, where it would add a CORS preflight). Playwright runs the
 * newest route handler first, so recordedReading (added later, for /api/case/understand) sets the address itself in
 * record mode; replay never reaches the server.
 */
const DOCUMENTATION_RANGES = ["198.51.100", "203.0.113", "192.0.2"];
const storyAddress = (index: number, repeat: number) => {
  const n = (repeat - 1) * groups.length + index;
  return `${DOCUMENTATION_RANGES[Math.floor(n / 254) % DOCUMENTATION_RANGES.length]}.${(n % 254) + 1}`;
};
async function ownVisitor(page: Page, baseURL: string | undefined, address: string) {
  const origin = baseURL ? new URL(baseURL).origin : "";
  await page.route(
    (url) => Boolean(origin) && url.origin === origin && url.pathname.startsWith("/api/"),
    (route) => route.fallback({ headers: { ...route.request().headers(), "x-forwarded-for": address } }),
  );
}
for (let repeat = 1; repeat <= REPEAT; repeat += 1) for (const [groupIndex, { journeys: group, route }] of groups.entries()) {
  test(`acceptance: Small Claims ${group.map((j) => `story ${j.id} (${j.name})`).join(" then ")}${route === "chat" ? "" : ` by "${route}"`}${REPEAT > 1 ? ` [run ${repeat}]` : ""}`, async ({ page, baseURL }, info) => {
    test.setTimeout(1_200_000 * group.length);
    const address = storyAddress(groupIndex, repeat);
    await ownVisitor(page, baseURL, address);
    // LIVE_PROD=1 (site owner, 27 Dec 2026): the owner's own production test account, signed in on the site's sign-in page;
    // never created or deleted here (harness/prodTestAccount.ts).
    const userId = isProdRun() ? (await signInProdTestAccount(page), "") : await authenticateRealTestUser(page, { realCases: true });
    const runs: Run[] = [];
    // THE ASKED-TWICE COUNTER (site owner, Round 18, Job 4c): every question shown on every page this story visits is recorded by the
    // same recorder the carry and matrix runs use (harness/askOnce.ts); at the end of each story, every fact asked again after the
    // person gave it is counted and written to asked-twice-<story>.json, which liveTable.ts totals.
    const asked = await recordAsks(page);
    const askedAt = new Map<string, number>();
    try {
      for (const journey of group) {
        const run = new Run(page, journey, info);
        runs.push(run);
        askedAt.set(journey.id, asked.length);
        // Each story's own recorded reading: story 8 before 8b's second route reads as story 8 always does.
        await recordedReading(page, `${journey.id}-${STOP_AND_REVIEW.includes(journey.id) ? route : "chat"}`, address);
        const finishStory = () => {
          const mine = [...asked.slice(askedAt.get(journey.id) ?? 0), ...run.answers] as typeof asked;
          // The facts the story itself states (the answer key's stated facts) are given before any page asks: a later question for one is a repeat.
          const repeats = factsAskedTwice(mine, startAnswersOf(journey.start), Object.keys(journey.stated).filter((fact) => STORY_STATED_FACTS.includes(fact)));
          const label = `${journey.id}${route === "chat" ? "" : `-${route}`}${REPEAT > 1 ? `-r${repeat}` : ""}`;
          const shown = (item: { surface: string; id: string; screen: string; text: string; at?: number }) => ({ surface: item.surface, id: item.id, screen: item.screen, text: item.text, at: item.at });
          fs.writeFileSync(info.outputPath(`asked-events-${label}.json`), JSON.stringify(mine.map((item) => ({ kind: item.kind, surface: item.surface, id: item.id, screen: item.screen, text: String(item.text).slice(0, 120), facts: item.kind === "ask" ? factsOfAsk(item) : undefined })), null, 1));
          fs.writeFileSync(info.outputPath(`asked-twice-${label}.json`), JSON.stringify({ journey: journey.id, route, count: repeats.length, questionsSeen: mine.filter((item) => item.kind === "ask").length, repeats: repeats.map((each) => ({ fact: each.fact, given: shown(each.given), asks: each.asks.map(shown) })) }, null, 1));
        };
        run.route = route;
        try {
          await follow(page, run, route);
          run.add(`T${journey.id}-stop`, "The run", "finished", []);
        } catch (error) {
          // The first line and the locator Playwright was waiting for (27 Dec 2026: "locator.click: Timeout 45000ms exceeded" alone
          // did not say which button, and the run had stopped before its first screen).
          const message = String((error as Error).message ?? error).replace(/\x1b\[[0-9;]*m/g, "");
          const waitingFor = /waiting for (.+)/.exec(message)?.[1]?.trim() ?? "";
          const why = `${message.split("\n")[0]}${waitingFor ? ` (waiting for ${waitingFor})` : ""}`.slice(0, 300);
          run.stoppedBecause = `the run stopped: ${why}`;
          run.add(`T${journey.id}-stop`, "The run", "finished", [`stopped: ${why}`]);
        }
        finishStory();
      }
      if (runs.length === 2) {
        const [first, second] = runs;
        // A new case never takes anything from another case (site owner, 10 Dec 2026, round 0.2).
        second.add(`T${second.journey.id}-k`, `Same account as story ${first.journey.id}`, "(k) nothing from another case", carriedFromCaseProblems(OWN_TEST_DETAILS, second.screens));
        second.seen = { ...second.seen, ...{ firstAsked: ownDetailsAsked(first.screens) } } as Run["seen"];
      }
    } finally {
      const failed: string[] = [];
      // (owner, 18 Dec 2026) A row that applies and never ran is a FAIL, and the rows left out by design are listed: for each story
      // run, the second of a two-story run being the only one (k) applies to. A story of the group that never started fails too.
      for (const [index, run] of runs.entries()) run.finishRows(route, group.length === 2 && index === 1);
      for (const journey of group.slice(runs.length)) failed.push(`story ${journey.id}: ${cannotRun("it never started, so none of its rows ran")}`);
      for (const run of runs) {
        const table = run.write(`${route === "chat" ? run.journey.id : `${run.journey.id}-${route}`}${REPEAT > 1 ? `-r${repeat}` : ""}`, route, REPEAT > 1 ? repeat : undefined);
        await info.attach(`table-story-${run.journey.id}.md`, { body: table, contentType: "text/markdown" });
        failed.push(...run.rows.filter((row) => !row.pass).map((row) => `${row.step} ${row.screen} ${row.rule}: ${row.seen}`));
      }
      if (userId) await deleteHarnessUser(userId).catch(() => {});
      expect(failed, `${group.map((j) => `story ${j.id}`).join(" and ")}: every step passes the acceptance script`).toEqual([]);
    }
  });
}
