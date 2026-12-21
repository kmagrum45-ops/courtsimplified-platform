/**
 * THE PERSON CHANGES THE STORY OR AN ANSWER AFTER THE FIRST READING, LIVE (site owner, 2 Dec 2026, "before the new flow goes
 * live", item 4: "A typed answer always beats a fact read from the story; a changed story re-reads and keeps typed answers;
 * nothing is asked twice and nothing typed is lost.").
 *
 * Against a Vercel preview with the real AI, signed in with a real staging account (realTestSession.ts refuses production):
 *   1. the kitchen deposit story (docs/acceptance/small-claims-journeys.md, story 1) is read, and page 1's questions open;
 *   2. the first open text question is answered in the person's own words (TYPED);
 *   3. the story gets a new sentence that states that fact another way (photos of the empty kitchen), and is read again;
 * then, and again after a reload:
 *   - the typed answer is still the answer, word for word (a typed answer beats a fact read from the story);
 *   - no question answered before is open again (nothing asked twice);
 *   - page 2's "What we have" shows the typed words for that fact.
 * Each page is screenshotted; <output>/story-change.md has one row per page: what was seen, PASS or FAIL.
 *
 * WHAT FAILURE THIS CATCHES: a second reading of a changed story overwriting or dropping what the person typed, or asking
 * again what they had answered.
 *
 * Run: LIVE_SPEC=story-change bash scripts/browser/liveRun.sh <preview> <out>
 */
import fs from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { STORY_LABEL } from "../../../src/lib/case-system/copy/storyGuidance";
import { authenticateRealTestUser } from "../harness/intakeDriver";
import { deleteHarnessUser } from "../harness/realTestSession";
import { DOC, journeysOf } from "./rules";
import { waitedFor } from "./rowLedger";

test.use({ trace: "off", screenshot: "off", navigationTimeout: 120_000, actionTimeout: 45_000,
  ...(process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? { extraHTTPHeaders: { "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET, "x-vercel-set-bypass-cookie": "true" } } : {}) });

const STORY = journeysOf(fs.readFileSync(path.join(process.cwd(), DOC), "utf8")).find((journey) => journey.id === "1")!;
const TYPED = "In my own words: the signed quote and the bank receipt for the deposit.";
const ADDED = " I also have photos of the empty kitchen.";

/** The questions page's rows: each question's id, its first line, whether it holds a saved answer, and its box's value. */
async function rows(page: Page) {
  return page.getByTestId("flow-question").evaluateAll((items) => items.map((item) => {
    const box = item.querySelector("textarea, input[type=text], select") as HTMLTextAreaElement | HTMLInputElement | HTMLSelectElement | null;
    return { id: item.getAttribute("data-question-id") ?? "", text: (item as HTMLElement).innerText.split("\n")[0], saved: Boolean(item.querySelector("[data-testid^=answer-saved-], [data-testid^=answer-unsure-]")), value: box?.value ?? "", kind: box?.tagName.toLowerCase() ?? "" };
  })).catch(() => [] as { id: string; text: string; saved: boolean; value: string; kind: string }[]);
}

async function shot(page: Page, outDir: string, n: number, name: string, problems: string[], lines: string[]) {
  await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});
  const file = `story-change-${String(n).padStart(2, "0")}.jpg`;
  await page.screenshot({ path: path.join(outDir, file), fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
  const text = (await page.locator("body").innerText().catch(() => "")).replace(/\s+/g, " ");
  lines.push(`| story change | ${name} [image](${file}) | ${text.replace(/^[\s\S]*?Log out\s*/, "").slice(0, 200).replace(/\|/g, "/")} | ${problems.length ? "FAIL" : "PASS"} | ${problems.join("; ").replace(/\|/g, "/")} |`);
}

test("the story changes after the first reading, live", async ({ page }, info) => {
  test.setTimeout(900_000);
  const outDir = info.outputPath("");
  fs.mkdirSync(outDir, { recursive: true });
  const lines: string[] = [];
  const failed: string[] = [];
  const userId = await authenticateRealTestUser(page, { realCases: true });
  try {
    await page.goto("/?path=small-claims");
    await expect(page.getByTestId("court-path-location-gate-ready")).toBeVisible({ timeout: 60_000 });
    await page.getByLabel("City or municipality").fill(STORY.city);
    await page.getByLabel(STORY_LABEL, { exact: true }).fill(STORY.story);
    await page.getByTestId("read-story").click();
    const notice = page.getByTestId("home-notice");
    if (await notice.waitFor({ state: "visible", timeout: 10_000 }).then(() => true, () => false)) {
      await notice.getByTestId("acknowledgement-checkbox").check();
      await notice.getByTestId("acknowledgement-continue").click();
    }
    await page.getByTestId("flow-question").first().waitFor({ state: "visible", timeout: 260_000 }); // page 1 waits up to 240 s for the reading (usualWait.ts READING_LAST_WAIT_MS)
    // 2. The first open text question, answered in the person's own words.
    const first = (await rows(page)).find((row) => !row.saved && row.kind === "textarea");
    if (!first) throw new Error("page 1 asked no open text question to answer");
    const box = page.getByTestId(`flow-answer-${first.id}`);
    await box.click();
    await page.keyboard.type(TYPED);
    await box.press("Tab");
    await page.getByTestId(`answer-saved-${first.id}`).waitFor({ state: "visible", timeout: 30_000 }).catch(() => failed.push("the typed answer was never saved"));
    const answeredBefore = (await rows(page)).filter((row) => row.saved).map((row) => row.id);
    await shot(page, outDir, 1, `Page 1: typed "${first.text.slice(0, 60)}"`, [], lines);
    // 3. The story changes and is read again.
    const story = page.getByLabel(STORY_LABEL, { exact: true });
    await story.fill(STORY.story + ADDED);
    await page.getByTestId("read-story").click();
    await page.waitForTimeout(2_000);
    await waitedFor(failed, page.getByTestId("read-story").waitFor({ state: "detached", timeout: 260_000 }), `the changed story was still being read after page 1's wait (4 minutes, usualWait.ts READING_LAST_WAIT_MS)`);
    await page.waitForLoadState("networkidle", { timeout: 60_000 }).catch(() => {});
    const check = async (when: string) => {
      const now = await rows(page);
      const mine = now.find((row) => row.id === first.id);
      return [
        ...(mine && mine.value.trim() !== TYPED ? [`${when}: the typed answer became "${mine.value.slice(0, 80)}"`] : []),
        ...(mine && !mine.saved ? [`${when}: the typed answer is no longer saved`] : []),
        ...answeredBefore.filter((id) => now.some((row) => row.id === id && !row.saved)).map((id) => `${when}: asked again: ${id}`),
      ];
    };
    const afterRead = await check("after the second reading");
    await shot(page, outDir, 2, "Page 1 after the story changed and was read again", afterRead, lines);
    failed.push(...afterRead);
    await page.reload();
    await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});
    await waitedFor(failed, page.getByTestId("flow-question").first().waitFor({ state: "visible", timeout: 60_000 }), `page 1's questions never came back after the reload`);
    const keptStory = await story.inputValue().catch(() => "");
    const afterReload = [...(await check("after a reload")), ...(keptStory.includes(ADDED.trim()) ? [] : ["the changed story was not kept"])];
    await shot(page, outDir, 3, "Page 1 after a reload", afterReload, lines);
    failed.push(...afterReload);
    // Page 2: the typed words on "What we have".
    for (const row of await rows(page)) if (!row.saved) await page.getByTestId(`flow-unsure-${row.id}`).click().catch(() => {});
    await page.getByTestId("show-my-case-confirm").click({ timeout: 30_000 }).catch(() => failed.push("\"Show me my case\" could not be pressed"));
    await page.waitForLoadState("networkidle", { timeout: 60_000 }).catch(() => {});
    await page.waitForTimeout(3_000);
    const together = await page.locator("body").innerText().catch(() => "");
    const pageTwo = together.includes(TYPED) ? [] : ["page 2's \"What we have\" does not show the typed words"];
    await shot(page, outDir, 4, "Page 2: Your case, together", pageTwo, lines);
    failed.push(...pageTwo);
  } finally {
    fs.writeFileSync(path.join(outDir, "story-change.md"), lines.join("\n") + "\n");
    await deleteHarnessUser(userId).catch(() => {});
  }
  expect(failed, "the story changes: the typed answer kept, nothing asked twice, nothing lost").toEqual([]);
});
