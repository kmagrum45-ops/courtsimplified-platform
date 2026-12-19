/**
 * THE COURT OFFICE, THE SAME WORDS ON EVERY PAGE, LIVE (Round 20, fact "court office"; places list
 * docs/status/places/fix-court-office-one-owner.md).
 *
 * Story 5 (served as a defendant, docs/acceptance/small-claims-journeys.md), a fresh staging account, the real AI. On page 1 the
 * court office question ("Which Small Claims court office is the claim filed at?") is answered "Ottawa Small Claims Court" (words
 * that name a saved court city); every other question is answered as the back-and-forward spec does. Then, as properties:
 *   - page 2: the "Court office where the claim is filed" line shows the same words as the next-step card's office ("Ottawa"),
 *     and the filled Form 9A's "Small Claims Court" box holds them (never "not held in the case record yet");
 *   - the saved case page: the same line, the same words, and the card names the same office;
 *   - the Forms tab: its "Forms for your next step" card names the same office, never "It is not recorded here yet".
 * One row per page, PASS or FAIL. Rows are FAIL when a page shows the office in other words, or says it is not recorded / not
 * held while the case holds it.
 *
 * WHAT FAILURE THIS CATCHES: the line showing the person's raw words while the card shows the city; the Defence's court box and
 * the Forms tab's card saying the office is not recorded while the same case names it on page 2.
 *
 * Run: LIVE_SPEC=court-office bash "$TEMP/liveq.sh" <preview> <out dir> "" <env file>
 */
import fs from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { STORY_LABEL } from "../../../src/lib/case-system/copy/storyGuidance";
import { authenticateRealTestUser } from "../harness/intakeDriver";
import { deleteHarnessUser } from "../harness/realTestSession";
import { autoAnswerSituation, startAnswersOf } from "../harness/situation";
import { DOC, journeysOf } from "./rules";
import { cannotRun, waitedFor } from "./rowLedger";

test.use({ trace: "off", screenshot: "off", navigationTimeout: 120_000, actionTimeout: 45_000,
  ...(process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? { extraHTTPHeaders: { "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET, "x-vercel-set-bypass-cookie": "true" } } : {}) });

const ALL = journeysOf(fs.readFileSync(path.join(process.cwd(), DOC), "utf8"));
const OFFICE_QUESTION = "sc-court-office";
const TYPED = "Ottawa Small Claims Court";
const CITY = "Ottawa";
const norm = (s: string) => s.replace(/\s+/g, " ").trim();
const NOT_RECORDED = /not recorded here yet|not held in the case record/i;

async function answerAll(page: Page, failed: string[]) {
  const settle = async () => { await page.waitForTimeout(1_200); await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {}); };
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
        await page.keyboard.type(id === OFFICE_QUESTION ? TYPED : control === "date" ? "November 10, 2026" : `Test answer for ${id}`).catch(() => {});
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

/** The office line's words (page 2's review line or the case page's line): the value after its label. */
async function officeLine(page: Page): Promise<string | null> {
  const line = page.locator(`[data-fact="${OFFICE_QUESTION}"]`).first();
  if (!(await line.isVisible().catch(() => false))) return null;
  const text = norm(await line.innerText().catch(() => ""));
  return norm(text.replace(/^Court office where the claim is filed:?/i, "").replace(/\bChange\b.*$/i, ""));
}
/** The next-step card's office sentence, or null when the card shows none. */
async function cardOffice(page: Page): Promise<string | null> {
  for (const id of ["next-step-court-office", "next-step-court-office-unknown"]) {
    const el = page.getByTestId(id).first();
    if (await el.isVisible().catch(() => false)) return norm(await el.innerText().catch(() => ""));
  }
  return null;
}

test("court office live: story 5 with the office answered, the same words on page 2, the case page and the Forms tab", async ({ page }, info) => {
  test.setTimeout(900_000);
  const journey = ALL.find((story) => story.id === "5");
  if (!journey) throw new Error(`story 5 is not in ${DOC}`);
  const outDir = info.outputPath("");
  fs.mkdirSync(outDir, { recursive: true });
  const rows: string[] = [];
  const failed: string[] = [];
  let n = 0;
  const row = async (name: string, problems: string[], seen: string) => {
    n += 1;
    const shot = `court-office-${String(n).padStart(2, "0")}.jpg`;
    await page.screenshot({ path: `${outDir}/${shot}`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
    rows.push(`| story 5, office "${TYPED}" | ${name} [image](${shot}) | ${seen.replace(/\|/g, "/").slice(0, 220)} | ${problems.length ? "FAIL" : "PASS"} | ${problems.join("; ").replace(/\|/g, "/")} |`);
    failed.push(...problems.map((problem) => `${name}: ${problem}`));
  };
  const userId = await authenticateRealTestUser(page, { realCases: true });
  try {
    await autoAnswerSituation(page, startAnswersOf(journey.start));
    await page.goto("/?path=small-claims");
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
    if (await card.isVisible().catch(() => false)) await page.getByTestId("case-understanding-continue-chosen").or(page.getByTestId("case-understanding-continue-suggested")).first().click({ timeout: 10_000 }).catch(() => {});
    await expect(page.getByTestId("case-questions")).toBeVisible({ timeout: 120_000 });
    await answerAll(page, failed);
    const asked = await page.locator(`[data-question-id="${OFFICE_QUESTION}"]`).count();
    const show = page.getByTestId("show-my-case-confirm");
    await expect(show).toBeEnabled({ timeout: 60_000 });
    await show.click();
    await expect(page.getByTestId("together-heading")).toBeVisible({ timeout: 180_000 });
    await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});

    // Page 2.
    {
      const line = await officeLine(page);
      const office = await cardOffice(page);
      const box = page.locator('[data-testid=filled-form-9a] [data-testid=form-box][data-box="Small Claims Court"]').first();
      const boxState = await box.getAttribute("data-state").catch(() => null);
      const boxText = norm(await box.textContent().catch(() => "") ?? "");
      const problems: string[] = [];
      if (!asked) problems.push("page 1 never asked the court office question (the run cannot give it)");
      if (line !== CITY) problems.push(`the office line says "${line ?? "(not shown)"}", not "${CITY}"`);
      // The card not showing its office is a FAIL saying so, never a pass (owner, 18 Dec 2026: a row that cannot run is a FAIL).
      if (!office) problems.push(cannotRun("the next-step card shows no court office sentence, so it cannot be compared"));
      else if (NOT_RECORDED.test(office) || !office.includes(CITY)) problems.push(`the card's office says "${office}"`);
      if (boxState !== "filled" || !boxText.includes(CITY)) problems.push(`Form 9A's court box is "${boxText || "(not shown)"}" (${boxState ?? "no state"})`);
      await row("page 2", problems, `line: ${line ?? "-"} / card: ${office ?? "-"} / Form 9A box: ${boxText || "-"}`);
    }
    // The saved case page, by the case id in page 2's address (as the journeys spec reaches it).
    const caseId = new URL(page.url()).searchParams.get("intake") ?? new URL(page.url()).searchParams.get("caseId");
    if (!caseId) {
      await row("case page", ["page 2's address names no case (intake or caseId)"], "-");
    } else {
      await page.goto(`/cases/${caseId}`);
      const tick = page.getByTestId("acknowledgement-checkbox");
      if (await tick.waitFor({ state: "visible", timeout: 15_000 }).then(() => true, () => false)) { await tick.check(); await page.getByTestId("acknowledgement-continue").click(); }
      await waitedFor(failed, page.locator(`[data-fact="${OFFICE_QUESTION}"]`).first().waitFor({ state: "visible", timeout: 90_000 }), `the case page never showed the court office line`);
      await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});
      {
        const line = await officeLine(page);
        const office = await cardOffice(page);
        const problems: string[] = [];
        if (line !== CITY) problems.push(`the office line says "${line ?? "(not shown)"}", not "${CITY}"`);
        if (!office) problems.push(cannotRun("the case page's next-step card shows no court office sentence, so it cannot be compared"));
        else if (NOT_RECORDED.test(office) || !office.includes(CITY)) problems.push(`the card's office says "${office}"`);
        await row("case page", problems, `line: ${line ?? "-"} / card: ${office ?? "-"}`);
      }
      await page.goto(`/cases/${caseId}/forms`);
      // A confirmed case opens behind its review gate ("Your information is confirmed", layout.tsx case-show-next-step), which
      // shows "What we have so far": the line is what the person sees there; the Forms tab's own card only when it is shown.
      await waitedFor(failed, page.getByTestId("forms-for-next-step").or(page.getByTestId("case-show-next-step")).first().waitFor({ state: "visible", timeout: 90_000 }), `the Forms tab never showed the forms for the next step, or the confirmed case's card`);
      await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});
      {
        const gated = await page.getByTestId("case-show-next-step").isVisible().catch(() => false);
        const line = await officeLine(page);
        const office = gated ? null : await cardOffice(page);
        const problems: string[] = [];
        // Off the review gate the Forms tab shows its card, not the line (by design): the line is read where it shows.
        if (line !== null && line !== CITY) problems.push(`the office line says "${line}", not "${CITY}"`);
        if (!gated && !office) problems.push("the Forms tab's card shows no court office");
        else if (office && (NOT_RECORDED.test(office) || !office.includes(CITY))) problems.push(`the Forms tab's card says "${office}"`);
        if (gated && line === null) problems.push("behind the review gate, and no office line shown");
        await row("forms page", problems, `${gated ? "behind the review gate / " : ""}line: ${line ?? "-"} / card: ${office ?? "-"}`);
      }
    }
  } finally {
    fs.writeFileSync(`${outDir}/court-office.md`, `${rows.join("\n")}\n`);
    await deleteHarnessUser(userId).catch(() => {});
  }
  expect(failed, "the court office is the same words on every page, and never 'not recorded' while the case holds it").toEqual([]);
});
