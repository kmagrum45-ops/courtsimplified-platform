/**
 * TWO CASES IN ONE TAB: BACK, FORWARD AND REFRESH SHOW EACH CASE'S OWN PAGE (site owner, Round 3 stage A, 3 Dec 2026).
 *
 * The owner's Chrome run of stories 1 to 11 on main 1a3ba7ab found, with ONE tab open and never signing out:
 *   A1  Back from page 2 opened ANOTHER story's page 1 (story 1's defendant and story), or "Another tab changed this
 *       intake", after which the tab could not leave ("Leave site?" every time);
 *   A2  after a refresh of page 1, questions already answered showed "Not sure yet (not asked again)" or were gone;
 *   A3  "Plaintiff 1: a person or a company?" answered itself in story 4 with story 3's answer.
 * The live run never saw them because it starts every story with a typed address (a full page load) and never presses
 * Back, Forward or refresh.
 *
 * THE PERMANENT CHECK (owner, round 4, 6 Dec 2026, A1): the default chains are the owner's own Chrome sequence, in one tab, never
 * signing out: Home, story 1 to page 2, Home, story 2 to page 1 and page 2, Back, Forward, refresh ("1:2"); then stories 8b, 10
 * and 11 in the same way ("8b:10:11"). It must pass on main; run it by hand on a preview of main and of any PR that touches the
 * intake, the tab copy or the start/home links (it makes real AI calls, so it is in notInCi.json, not in every pull request).
 *
 * Steps, in one tab and one account, for each chain "A:B:..." (STORY_CHAINS, default "1:2,8b:10:11"; stories from
 * docs/acceptance/small-claims-journeys.md): story A to page 2; then story B from Home, by the links a person clicks (the
 * logo, Small Claims, start), to page 2. On B:
 *   - before touching anything, the person's own "a person or a company?" is asked, not answered (A3);
 *   - Back: page 1 shows B's own other party and story, every answer B gave, and no banner (A1, A2);
 *   - Back again, Forward twice: at each, no banner and no other story's names; page 1 shows B's own answers (A1);
 *   - Back to page 1 and refresh: every question shown before the refresh is shown again with the same answer (A2);
 *   - the logo: the browser goes Home, with no "Leave site?" box (A1, story 8b).
 * Every page is screenshotted; <output>/back-forward-<A>-<B>.md has one row per step (the liveRun.sh LIVE_SPEC table).
 *
 * A3: "a person or a company?" is never carried from another case (site owner, 3 Dec 2026, replacing that part of rule
 * (k) of 30 Nov 2026): every story after the first must show it asked for the person's own entry. The first story answers
 * "A person", so a carry would show.
 *
 * WHAT FAILURE THIS CATCHES: one case's tab copy read for another case (Back, Forward or refresh showing the wrong story or
 * a lost answer), a stale copy taken for another tab, and a page that will not let the person leave.
 *
 * Run: LIVE_SPEC=back-forward bash scripts/browser/liveRun.sh <preview> <out dir> "" <env file>
 */
import fs from "node:fs";
import path from "node:path";
import { expect, test, type Dialog, type Page } from "@playwright/test";
import { STORY_LABEL } from "../../../src/lib/case-system/copy/storyGuidance";
import { COURT_PAGE_START } from "../../../src/lib/case-system/copy/flowCopy";
import { authenticateRealTestUser } from "../harness/intakeDriver";
import { deleteHarnessUser } from "../harness/realTestSession";
import { autoAnswerSituation, startAnswersOf } from "../harness/situation";
import { DOC, journeysOf, STOP_AND_REVIEW, type Journey } from "./rules";
import { cannotRun, waitedFor } from "./rowLedger";

test.use({ trace: "off", screenshot: "off", navigationTimeout: 120_000, actionTimeout: 45_000,
  ...(process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? { extraHTTPHeaders: { "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET, "x-vercel-set-bypass-cookie": "true" } } : {}) });

const ALL = journeysOf(fs.readFileSync(path.join(process.cwd(), DOC), "utf8"));
/** Stories run one after another in ONE tab and account (STORY_CHAINS, e.g. "1:2:3:4,8:8b:9:10:11"; the owner ran 1 to 11 so). */
const CHAINS = (process.env.STORY_CHAINS || "1:2,8b:10:11").split(",").map((chain) => chain.trim().split(":").filter(Boolean)).filter((chain) => chain.length >= 1);
const BANNER = /Another tab changed this intake/i;


/** A story's other party as the page shows it: the stated name, else its first capitalised words in the story. */
// The name as a whole word: story 2's "Alex" is not the "Alexandria Courthouse" in the list of court offices (#858's first
// desktop run failed story 1 on that office's name, not on a name from story 2).
const wholeName = (name: string) => `(?<![A-Za-z0-9])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![A-Za-z0-9])`;
const partyOf = (journey: Journey) => {
  const name = journey.stated.otherParty ?? journey.story.match(/\b[A-Z][a-z]+ Test[a-z]+\b/)?.[0] ?? null;
  return new RegExp(name ? wholeName(name) : "^$", "i");
};

type Answer = { id: string; value: string; status: string };
type PageOne = { story: string; parties: string; answers: Answer[] };

async function readPageOne(page: Page): Promise<PageOne> {
  return page.evaluate(() => {
    const story = (Array.from(document.querySelectorAll("textarea")).find((box) => box.value.length > 40)?.value ?? "");
    const parties = (document.querySelector("#q-parties") as HTMLElement | null)?.innerText ?? "";
    const answers = Array.from(document.querySelectorAll("[data-testid=flow-question]")).map((row) => {
      const control = row.querySelector("[data-testid^=flow-answer-]");
      // A chosen drop-down answer is shown as its words with Change (CaseQuestions.tsx flow-answer-chosen-*): read as shown.
      const value = control instanceof HTMLSelectElement ? (control.selectedOptions[0]?.textContent ?? "").trim() : control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement ? control.value.trim() : (control?.textContent ?? "").trim();
      const status = row.querySelector("[data-testid^=answer-saved-]") ? "saved" : row.querySelector("[data-testid^=answer-unsure-]") ? "not sure" : row.querySelector("[aria-pressed=true]") ? "chosen" : "open";
      return { id: row.getAttribute("data-question-id") ?? "", value, status };
    });
    return { story, parties, answers };
  });
}

/** Every answer `before` held is shown again in `after`, the same. */
function answersKept(before: Answer[], after: Answer[]): string[] {
  const now = new Map(after.map((answer) => [answer.id, answer]));
  return before.filter((answer) => answer.status !== "open").flatMap((answer) => {
    const shown = now.get(answer.id);
    if (!shown) return [`"${answer.id}" (${answer.status}: ${answer.value.slice(0, 40) || "-"}) is gone`];
    if (shown.status !== answer.status || shown.value !== answer.value) return [`"${answer.id}" was ${answer.status}: "${answer.value.slice(0, 40)}", now ${shown.status}: "${shown.value.slice(0, 40)}"`];
    return [];
  });
}

/** Starts a story; from Home, returns what the Small Claims page's way in got wrong (H1), else nothing. */
async function startStory(page: Page, journey: Journey, fromHome: boolean): Promise<string[]> {
  await autoAnswerSituation(page, startAnswersOf(journey.start));
  const wayIn: string[] = [];
  if (fromHome) {
    // As a person goes: the logo, then Small Claims, then its start (each a link on the page, no typed address).
    await page.locator("header a[href='/']").first().click();
    await page.waitForURL((url) => url.pathname === "/" && !url.search.includes("path="), { timeout: 60_000 });
    await page.locator("a[href='/small-claims']").first().click();
    await page.waitForURL((url) => url.pathname === "/small-claims", { timeout: 60_000 });
    // (H1, round of 15 Dec 2026) One way into the case, worded for both sides; the second "Continue to ... Intake" is gone.
    const links = await page.locator("main a[href='/?path=small-claims']").allInnerTexts().catch(() => [] as string[]);
    if (links.length !== 1) wayIn.push(`the Small Claims page has ${links.length} links into a case, not one (${links.join(" | ")})`);
    if (!links.some((text) => text.trim() === COURT_PAGE_START["small-claims"])) wayIn.push(`its way in does not read "${COURT_PAGE_START["small-claims"]}" (${links.join(" | ")})`);
    await page.locator("a[href='/?path=small-claims']").first().click();
  } else await page.goto("/?path=small-claims");
  await expect(page.getByTestId("court-path-location-gate-ready")).toBeVisible({ timeout: 60_000 });
  await page.getByLabel("City or municipality").fill(journey.city);
  await page.getByLabel(STORY_LABEL, { exact: true }).fill(journey.story);
  await page.getByTestId("read-story").click();
  const notice = page.getByTestId("home-notice");
  if (await notice.waitFor({ state: "visible", timeout: 10_000 }).then(() => true, () => false)) {
    await notice.getByTestId("acknowledgement-checkbox").check();
    await notice.getByTestId("acknowledgement-continue").click();
  }
  const card = page.getByTestId("case-understanding");
  await expect(card.or(page.getByTestId("case-questions")).first()).toBeVisible({ timeout: 180_000 });
  // The reading's card can stay beside the questions with no continue button (the journeys spec's own .catch).
  if (await card.isVisible().catch(() => false)) await page.getByTestId("case-understanding-continue-chosen").or(page.getByTestId("case-understanding-continue-suggested")).first().click({ timeout: 10_000 }).catch(() => {});
  await expect(page.getByTestId("case-questions")).toBeVisible({ timeout: 120_000 });
  return wayIn;
}

/** Every open question answered: a choice gets "Yes" or its first option, a date box a date, a text box its own words. */
async function answerAll(page: Page, failed: string[]) {
  const settle = async () => { await page.waitForTimeout(1_200); await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {}); };
  // The questions draw a moment after their heading (a script defect on the first run, 3 Dec 2026: none were answered).
  await waitedFor(failed, page.getByTestId("flow-question").first().waitFor({ state: "visible", timeout: 60_000 }), `page 1's questions never showed`);
  await settle();
  for (let round = 0; round < 4; round += 1) {
    const open = await page.locator("[data-testid=flow-question]:not(:has([data-testid^=answer-saved-])):not(:has([data-testid^=answer-unsure-]))").evaluateAll((rows) => rows.map((row) => ({
      id: row.getAttribute("data-question-id") ?? "",
      control: row.querySelector("select") ? "select" : row.querySelector("[data-testid^=own-claim-]") ? "own-claim" : row.querySelector("input[type=text]") ? "date" : "text",
    })));
    if (!open.length) break;
    for (const { id, control } of open) {
      const box = page.getByTestId(`flow-answer-${id}`);
      if (control === "own-claim") await page.getByTestId("own-claim-no").click().catch(() => {});
      else if (control === "select") {
        const choices = await box.locator("option").evaluateAll((options) => (options as HTMLOptionElement[]).map((option) => option.value).filter(Boolean)).catch(() => [] as string[]);
        const pick = choices.includes("Yes") ? "Yes" : choices[0];
        if (pick) await box.selectOption(pick).catch(() => {}); else await page.getByTestId(`flow-unsure-${id}`).click().catch(() => {});
      } else {
        await box.click().catch(() => {});
        await page.keyboard.type(control === "date" ? "May 20, 2026" : `Test answer for ${id}`).catch(() => {});
        await box.press("Tab").catch(() => {});
      }
      await page.waitForTimeout(400);
    }
    await settle();
  }
  for (const id of await page.locator("[data-testid=flow-question]:not(:has([data-testid^=answer-saved-])):not(:has([data-testid^=answer-unsure-]))").evaluateAll((rows) => rows.map((row) => row.getAttribute("data-question-id") ?? ""))) {
    await page.getByTestId(id === "defendantsClaim" ? "own-claim-unsure" : `flow-unsure-${id}`).click().catch(() => {});
    await page.waitForTimeout(300);
  }
  await settle();
}

/** The "stop and review" route: "I'm not sure" on each open question only until "Show me my case" can be pressed. */
async function answerOnlyNeeded(page: Page, failed: string[]) {
  await waitedFor(failed, page.getByTestId("flow-question").first().waitFor({ state: "visible", timeout: 60_000 }), `page 1's questions never showed`);
  for (let round = 0; round < 30; round += 1) {
    if (!(await page.getByTestId("show-my-case-confirm").isDisabled().catch(() => false))) break;
    const id = await page.locator("[data-testid=flow-question]:not(:has([data-testid^=answer-saved-])):not(:has([data-testid^=answer-unsure-]))").first().getAttribute("data-question-id").catch(() => null);
    if (!id) break;
    await page.getByTestId(id === "defendantsClaim" ? "own-claim-unsure" : `flow-unsure-${id}`).click().catch(() => {});
    await page.waitForTimeout(400);
  }
  await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});
}

async function toPageTwo(page: Page) {
  const show = page.getByTestId("show-my-case-confirm");
  if (!(await expect(show).toBeEnabled({ timeout: 60_000 }).then(() => true, () => false))) throw new Error(`"Show me my case" cannot be pressed: ${(await page.getByTestId("show-my-case-waits").innerText().catch(() => "no reason shown")).slice(0, 200)}`);
  await show.click();
  await expect(page.getByTestId("together-heading")).toBeVisible({ timeout: 180_000 });
}

for (const chain of CHAINS) {
  const stories = chain.map((id) => ALL.find((journey) => journey.id === id));
  const label = chain.join("-");
  test(`back and forward live: stories ${chain.join(" then ")}`, async ({ page }, info) => {
    // A story missing from the stories file is a FAIL, never a skip (owner, 18 Dec 2026): none of its rows could run.
    expect(chain.filter((_, index) => !stories[index]), `stories of ${label} not in ${DOC}, so their rows cannot run`).toEqual([]);
    test.setTimeout(900_000 * chain.length);
    const outDir = info.outputPath("");
    fs.mkdirSync(outDir, { recursive: true });
    const rows: string[] = [];
    const failed: string[] = [];
    const dialogs: string[] = [];
    // A "Leave site?" box (beforeunload) is recorded and then accepted, so the run goes on and the row still fails.
    page.on("dialog", (dialog: Dialog) => { dialogs.push(`${dialog.type()}: ${dialog.message()}`); void dialog.accept().catch(() => {}); });
    let n = 0;
    const row = async (name: string, problems: string[], seen?: string) => {
      n += 1;
      await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});
      const shot = `bf-${label}-${String(n).padStart(2, "0")}.jpg`;
      // A tab Back has taken off the site (the blank tab the first story was opened from, "about:blank") is not a page of
      // ours: no screenshot is saved, so the phone-width check (scripts/browser/phoneWidths.ts) measures only the site's pages
      // (#858's phone runs: the blank tab drew 981 px wide, on a phone, in both chains).
      const onSite = !page.url().startsWith("about:");
      if (onSite) await page.screenshot({ path: `${outDir}/${shot}`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
      const words = (seen ?? `${new URL(page.url()).pathname}${new URL(page.url()).search} ${(await page.locator("main, body").first().innerText().catch(() => "")).replace(/\s+/g, " ").replace(/^[\s\S]*?Log out\s*/, "").slice(0, 160)}`).replace(/\|/g, "/");
      rows.push(`| stories ${chain.join(" then ")} | ${name} ${onSite ? `[image](${shot})` : `(${page.url()}: not a page of the site, no image)`} | ${words} | ${problems.length ? "FAIL" : "PASS"} | ${problems.join("; ").replace(/\|/g, "/")} |`);
      failed.push(...problems.map((problem) => `${name}: ${problem}`));
    };
    const userId = await authenticateRealTestUser(page, { realCases: true });
    try {
      for (const [at, story] of (stories as Journey[]).entries()) {
        // Another story's other party, never shown while this one is open; a name this story's own words also hold (story 8b's
        // "Alex Testwood" and story 2's "Alex"; stories 1 and 9's "Fakebuild") is not another story's.
        const others = ALL.filter((journey) => journey.id !== story.id && journey.stated.otherParty).map((journey) => ({ id: journey.id, party: partyOf(journey) })).filter((other) => !other.party.test(story.story));
        /** What any page may never show: the banner, or another story's other party. */
        const neverProblems = async () => {
          const text = await page.locator("body").innerText().catch(() => "");
          const values = await page.evaluate(() => Array.from(document.querySelectorAll("textarea, input")).map((box) => (box as HTMLInputElement).value).join(" ")).catch(() => "");
          return [
            ...(BANNER.test(text) ? ["shows \"Another tab changed this intake\" with one tab open"] : []),
            ...others.filter((other) => other.party.test(`${text} ${values}`)).map((other) => `shows story ${other.id}'s other party (${other.party.source})`),
          ];
        };
        /** This story's page 1: its own other party and story, and (when given) the answers it held. */
        const ownPageOne = async (held?: Answer[]) => {
          if (!(await page.getByTestId("case-questions").isVisible().catch(() => false))) return [cannotRun(`page 1's questions did not show, so story ${story.id}'s own page 1 cannot be read`)];
          const now = await readPageOne(page);
          return [
            ...(!partyOf(story).test(`${now.parties} ${now.story}`) ? [`page 1 does not show story ${story.id}'s other party (${partyOf(story).source})`] : []),
            ...(!now.story.includes(story.story.slice(0, 40)) ? [`the story box holds "${now.story.slice(0, 60)}", not story ${story.id}'s`] : []),
            ...(held ? answersKept(held, now.answers) : []),
          ];
        };
        const onPageOne = async () => (await page.getByTestId("case-questions").isVisible().catch(() => false)) ? [] : ["page 1's questions did not show"];

        // The first story by its address; every later one from Home, by the links a person clicks.
        const wayIn = await startStory(page, story, at > 0);
        await page.waitForTimeout(2_000);
        if (at > 0) {
          await row(`Story ${story.id}: the Small Claims page's one way in (H1)`, wayIn, `"${COURT_PAGE_START["small-claims"]}"`);
          // A3: the person's own "a person or a company?" is asked here, never answered from the case before (site owner, 3 Dec).
          const kind = (await page.locator("#q-parties").innerText().catch(() => "")).replace(/\s+/g, " ");
          const asked = await page.locator("[data-testid=parties-party][data-party=you] [data-testid=parties-kind]").first().isVisible().catch(() => false);
          await row(`Story ${story.id}: page 1 before any answer (A3)`, asked ? [] : ["the person's own \"a person or a company?\" is not asked: answered from another case"], `parties: ${kind.slice(0, 300)}`);
        } else {
          // The person says they are a person (story 3 in the owner's Chrome run), so A3 has an answer to carry.
          await page.locator("[data-testid=parties-party][data-party=you] [data-testid=parties-kind-person]").first().click({ timeout: 15_000 }).catch(() => {});
        }
        // Story 8b is the owner's "stop and review" route (rules.ts STOP_AND_REVIEW): only what "Show me my case" waits for,
        // each "I'm not sure"; every other story answers every question.
        if (STOP_AND_REVIEW.includes(story.id)) await answerOnlyNeeded(page, failed); else await answerAll(page, failed);
        const answered = await readPageOne(page);
        await row(`Story ${story.id}: page 1 answered (${answered.answers.filter((a) => a.status !== "open").length} answers)`, [...(await neverProblems()), ...(await ownPageOne())]);
        await toPageTwo(page);
        await row(`Story ${story.id}: page 2`, await neverProblems());

        // A1: Back once, to this story's page 1.
        await page.goBack();
        await waitedFor(failed, expect(page.getByTestId("case-questions").or(page.getByText(BANNER)).first()).toBeVisible({ timeout: 120_000 }), `Back never showed story ${story.id}'s page 1`);
        await page.waitForTimeout(2_000);
        await row(`Story ${story.id}: Back (page 1)`, [...(await neverProblems()), ...(await ownPageOne(answered.answers)), ...(await onPageOne())]);

        // Back again, then Forward twice.
        await page.goBack();
        await page.waitForTimeout(3_000);
        await row(`Story ${story.id}: Back again`, [...(await neverProblems()), ...(await ownPageOne(answered.answers))]);
        await page.goForward();
        await page.waitForTimeout(3_000);
        await waitedFor(failed, expect(page.getByTestId("case-questions")).toBeVisible({ timeout: 60_000 }), `Forward never showed story ${story.id}'s page 1`);
        await row(`Story ${story.id}: Forward (page 1)`, [...(await neverProblems()), ...(await ownPageOne(answered.answers)), ...(await onPageOne())]);
        await page.goForward();
        await waitedFor(failed, expect(page.getByTestId("together-heading")).toBeVisible({ timeout: 120_000 }), `the second Forward never showed story ${story.id}'s page 2`);
        await page.waitForTimeout(2_000);
        await row(`Story ${story.id}: Forward again (page 2)`, [...(await neverProblems()), ...(!(await page.getByTestId("together-heading").isVisible().catch(() => false)) ? ["page 2 did not show"] : [])]);

        // A2: Back to page 1, then refresh it.
        await page.goBack();
        await waitedFor(failed, expect(page.getByTestId("case-questions")).toBeVisible({ timeout: 120_000 }), `Back never showed story ${story.id}'s page 1 before the refresh`);
        await page.waitForTimeout(2_000);
        const before = await readPageOne(page);
        await page.reload();
        await waitedFor(failed, expect(page.getByTestId("case-questions")).toBeVisible({ timeout: 120_000 }), `story ${story.id}'s page 1 never came back after the refresh`);
        await page.waitForTimeout(3_000);
        const after = await readPageOne(page);
        await row(`Story ${story.id}: page 1 refreshed (${before.answers.filter((a) => a.status !== "open").length} answers before)`, [...(await neverProblems()), ...(await ownPageOne(answered.answers)), ...answersKept(before.answers, after.answers), ...(await onPageOne())]);

        // The owner's 8b moves after the Back: "Show me my case" again must open page 2 (it did nothing, even after
        // "Retry saving intake"), and a typed address must be reached with no "Leave site?" (they all failed).
        const pressed = await toPageTwo(page).then(() => "", (error: Error) => error.message.split("\n")[0].slice(0, 160));
        await row(`Story ${story.id}: "Show me my case" after Back and refresh`, [...(await neverProblems()), ...(pressed ? [`page 2 did not open: ${pressed}`] : [])]);
        const typedBefore = dialogs.length;
        await page.goto("/dashboard").catch(() => {});
        const typed = await page.waitForURL((url) => url.pathname === "/dashboard", { timeout: 30_000 }).then(() => true, () => false);
        await row(`Story ${story.id}: a typed address (My cases)`, [...(typed ? [] : [`the typed address was not reached (still at ${page.url()})`]), ...dialogs.slice(typedBefore).map((box) => `"Leave site?" box: ${box}`)]);

        // The logo: Home, with no "Leave site?".
        const boxesBefore = dialogs.length;
        await page.locator("header a[href='/']").first().click();
        const home = await page.waitForURL((url) => url.pathname === "/", { timeout: 30_000 }).then(() => true, () => false);
        await row(`Story ${story.id}: the logo`, [...(home ? [] : [`the logo did not reach Home (still at ${page.url()})`]), ...dialogs.slice(boxesBefore).map((box) => `"Leave site?" box: ${box}`)]);
      }
    } catch (error) {
      await row("The run", [`stopped: ${String((error as Error).message ?? error).split("\n")[0].slice(0, 200)}`]);
    } finally {
      fs.writeFileSync(`${outDir}/back-forward-${label}.md`, `${rows.join("\n")}\n`);
      await deleteHarnessUser(userId).catch(() => {});
    }
    expect([...failed, ...dialogs.map((box) => `a dialog during the run: ${box}`)], `stories ${chain.join(" then ")}: Back, Forward and refresh show each case's own page`).toEqual([]);
  });
}
