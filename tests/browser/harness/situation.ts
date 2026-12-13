/**
 * Answers the situation questions (step 2) that now come before the story in every area:
 * where the person is, whether they started a case already going, which papers and the
 * day, whether anything was filed, and the court when asked. One helper, so every spec
 * that starts an intake answers them the same way.
 */
import { expect, type Page } from "@playwright/test";

export type SituationAnswers = {
  /** "countered": "I started the case and the other side has made a claim against me" (the plaintiff served with a defendant's claim). */
  where: "starting" | "served" | "going" | "countered";
  started?: "me" | "them";
  /** "<court>-<form number>" (e.g. "small-claims-7A"), "other" or "not-sure". */
  papers?: string;
  /** The day typed, e.g. "October 6, 2026", or "unknown". */
  receivedOn?: string;
  filed?: "nothing" | "something";
  court?: "small-claims" | "civil" | "family";
  /** For a case already going: the stage map step (its id), or "not-sure" (the default). */
  stage?: string;
};

export const STARTING_NOTHING_FILED: SituationAnswers = { where: "starting", filed: "nothing" };

/**
 * The start answers the acceptance doc's `start` names (docs/acceptance/small-claims-journeys.md): "nothing-filed",
 * "served:<papers>:<day>[:<step>]" (the step the case has reached since, e.g. "defendant:awaiting-settlement-conference";
 * none: "Nothing else yet"), "going:<step>" and "counterclaimed" (the plaintiff served with the other side's claim). The one
 * copy: the live run and the back-and-forward chains both read it.
 */
export function startAnswersOf(start: string): SituationAnswers {
  const [where, a, b, ...rest] = start.split(":");
  if (where === "served") return { where: "served", court: "small-claims", papers: a, receivedOn: b ? new Date(`${b}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "unknown", ...(rest.length ? { stage: rest.join(":") } : {}) };
  if (where === "counterclaimed") return { where: "countered", court: "small-claims" };
  if (where === "going") return { where: "going", court: "small-claims", started: "me", stage: [a, b].filter(Boolean).join(":") };
  return { ...STARTING_NOTHING_FILED, court: "small-claims" };
}

/** The situation that fits a side: bringing a case with nothing filed, or served with papers not named. */
export function situationForSide(side: "plaintiff" | "defendant" | "applicant" | "respondent" | "bringing" | "responding", papers?: string, receivedOn?: string): SituationAnswers {
  return side === "defendant" || side === "respondent" || side === "responding"
    ? { where: "served", papers: papers ?? "not-sure", receivedOn: receivedOn ?? "unknown" }
    : STARTING_NOTHING_FILED;
}

/**
 * One answerer at a time per page. A spec's own call clicks an option; Playwright first runs the locator handler
 * (autoAnswerSituation), which answered that question and the next ones, and then the click went on, by the same value,
 * to whichever question now showed it ("not-sure" is a value of more than one question): the same story was given
 * different start answers in different runs (matrix stability, 25 Nov 2026, civil-lien-on-title: "Did you start the
 * case?" then the stage in one run, the papers and their day in another). The handler now does nothing while a call is
 * answering.
 */
const ANSWERING = new WeakSet<Page>();
/** Answers each situation question shown until there are none. Does nothing when none is shown. */
export async function answerSituation(page: Page, answers: SituationAnswers = STARTING_NOTHING_FILED): Promise<void> {
  ANSWERING.add(page);
  try { await answerSituationNow(page, answers); } finally { ANSWERING.delete(page); }
}
async function answerSituationNow(page: Page, answers: SituationAnswers): Promise<void> {
  const gate = page.getByTestId("situation-questions");
  for (let turn = 0; turn < 12; turn += 1) {
    if (!(await gate.isVisible().catch(() => false))) return;
    const question = await gate.getAttribute("data-question");
    // The page's own answerer (autoAnswerSituation's locator handler) may answer the same
    // question first: a click whose button has moved on is not waited for; the question is read again.
    const moved = async () => (await gate.isVisible().catch(() => false)) ? (await gate.getAttribute("data-question").catch(() => null)) !== question : true;
    const option = (value: string) => {
      const target = gate.locator(`[data-testid="situation-option"][data-value="${value}"], [data-testid="situation-paper"][data-value="${value}"]`).first();
      return { click: async () => { try { await target.click({ timeout: 5_000 }); } catch (error) { if (!(await moved())) throw error; } }, isVisible: () => target.isVisible() };
    };
    if (question === "where") await option(answers.where).click();
    else if (question === "started") await option(answers.started ?? "me").click();
    else if (question === "papers") {
      const value = answers.papers ?? "not-sure";
      if (!(await option(value).isVisible()) && (await gate.getByTestId("situation-papers-other-courts").isVisible())) await gate.getByTestId("situation-papers-other-courts").click();
      await option(value).click();
    } else if (question === "received") {
      if (!answers.receivedOn || answers.receivedOn === "unknown") await gate.getByTestId("situation-date-unknown").click();
      else {
        await gate.getByTestId("situation-date-input").fill(answers.receivedOn);
        await gate.getByTestId("situation-date-save").click();
      }
    } else if (question === "filed") await option(answers.filed ?? "nothing").click();
    else if (question === "court") await option(answers.court ?? "small-claims").click();
    // Served: "Nothing else yet" unless a step is given (conference audit, 2026-10-26).
    else if (question === "stage") {
      // One step at a time (round of 10 Dec 2026, 3.8): with a step already set, only it shows; another is one click away.
      const value = answers.stage ?? (answers.where === "served" ? "just-served" : "not-sure");
      if (!(await option(value).isVisible()) && (await gate.getByTestId("situation-stage-other").isVisible().catch(() => false))) await gate.getByTestId("situation-stage-other").click();
      await option(value).click();
    }
    else throw new Error(`unknown situation question: ${question}`);
    // The next question, or the page behind them.
    await expect.poll(async () => (await gate.isVisible().catch(() => false)) ? await gate.getAttribute("data-question") : "done", { timeout: 15_000 }).not.toBe(question);
  }
}

const ANSWERS = new WeakMap<Page, SituationAnswers | false>();
const REGISTERED = new WeakSet<Page>();

/**
 * Answers the situation questions whenever they appear on this page (a Playwright
 * locator handler), with these answers, or the page's earlier ones. `false` leaves
 * them for the spec to answer itself. grantSiteAccess sets the default once; a spec
 * or openBuilder sets its own before navigating.
 */
export async function autoAnswerSituation(page: Page, answers: SituationAnswers | false = STARTING_NOTHING_FILED, keepEarlier = false): Promise<void> {
  if (!(keepEarlier && ANSWERS.has(page))) ANSWERS.set(page, answers);
  if (REGISTERED.has(page)) return;
  REGISTERED.add(page);
  await acceptHomeNoticeAsAPerson(page);
  await page.addLocatorHandler(page.getByTestId("situation-questions"), async () => {
    const chosen = ANSWERS.get(page);
    if (chosen && !ANSWERING.has(page)) await answerSituation(page, chosen);
  }, { noWaitAfter: true });
}

/** Set in sessionStorage by a spec that answers the home page's notice itself (home-notice.spec.ts). */
export const HOME_NOTICE_BY_SPEC = "cs-test-home-notice-by-spec";

/**
 * A STAND-IN, listed in reports: the home page's "Before you start" notice (shown at Continue since 15 Nov 2026, before
 * the story is read) ticked and continued as a person would, by a script in the page, so the specs that start on the home
 * page go on as before. Only the home page's notice ([data-testid=home-notice]); the builder's is left to each spec. A
 * script, not a locator handler: many specs wait for the address after Continue, and a handler runs only before actions.
 * A spec that checks the notice itself sets HOME_NOTICE_BY_SPEC first.
 */
async function acceptHomeNoticeAsAPerson(page: Page): Promise<void> {
  await page.addInitScript((flag) => {
    const press = () => {
      if (window.sessionStorage.getItem(flag) === "1") return;
      const notice = document.querySelector('[data-testid="home-notice"]');
      const box = notice?.querySelector<HTMLInputElement>('[data-testid="acknowledgement-checkbox"]');
      const go = notice?.querySelector<HTMLButtonElement>('[data-testid="acknowledgement-continue"]');
      if (!box || !go) return;
      if (!box.checked) box.click();
      else if (!go.disabled) go.click();
    };
    const start = () => new MutationObserver(press).observe(document.body, { subtree: true, childList: true, attributes: true });
    if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
  }, HOME_NOTICE_BY_SPEC);
}

/** The answers this page's situation questions are given (autoAnswerSituation), or the default. */
export function situationAnswersFor(page: Page): SituationAnswers {
  return ANSWERS.get(page) || STARTING_NOTHING_FILED;
}

/**
 * Gets past what now comes first on a page that starts an intake: the first-use notice
 * (builder only, when not yet given) and the situation questions, answered with this
 * page's answers. For specs that check the page right after landing, where the locator
 * handler (which runs before actions, not assertions) has not fired yet.
 */
export async function passSituationGate(page: Page): Promise<void> {
  const notice = page.getByTestId("acknowledgement-checkbox");
  const gate = page.getByTestId("situation-questions");
  const page_ = page.getByTestId("intake-review");
  await expect(notice.or(gate).or(page_).first()).toBeVisible({ timeout: 60_000 });
  if (await notice.isVisible()) {
    await notice.check();
    await page.getByTestId("acknowledgement-continue").click();
    await expect(gate.or(page_).first()).toBeVisible({ timeout: 60_000 });
  }
  if (await gate.isVisible()) await answerSituation(page, situationAnswersFor(page));
}
