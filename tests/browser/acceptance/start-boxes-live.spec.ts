/**
 * THE "CASE STAGE" BOX OF THE CIVIL AND FAMILY INTAKE, LIVE (site owner, 5 Dec 2026: "hold #651 until you show me its live check
 * for the three intake boxes").
 *
 * #651 (option (a), rows 18 to 20 of #649's places list): where the start answers hold the person's step, a step whose title
 * states a time ("Served with a statement of claim, time to defend running") is named by the person's own question for it, which
 * states no time and so cannot disagree with the next-step card's dates.
 *
 * Against a Vercel preview with the real AI, signed in with a real staging account (realTestSession.ts refuses production), one
 * made-up person each, served with papers, who picks the running step at the start:
 *   civil    a Statement of Claim (civil-14A), step civil:defendant:served-defence-period-running
 *   family   an Application (family-8),        step family:respondent:served-time-to-answer-running
 * On the builder, the intake's box [data-testid=stage-from-start] must read the step's own question and must not say the time is
 * running. Each page is screenshotted. <output>/start-boxes.md has one row per court: what was seen, PASS or FAIL.
 *
 * The third box (the review list's "Case stage" answer) is reached by pressing "Stop initial questions and review" (the review
 * opens once the story and the city are recorded) and read from [data-testid=intake-entry][data-field=caseStage]; it is also
 * checked by the terminal suite test:time-ran-out (every step on the map) and test:case-words.
 *
 * Run: PLAYWRIGHT_BASE_URL=<preview> npx playwright test tests/browser/acceptance/start-boxes-live.spec.ts
 * (scripts/browser/liveRun.sh LIVE_SPEC=start-boxes sets the gate password and the staging keys.)
 */
import fs from "node:fs";
import { expect, test } from "@playwright/test";
import { STORY_LABEL } from "../../../src/lib/case-system/copy/storyGuidance";
import { findStage } from "../../../src/lib/case-system/stage-map/stageMap";
import { authenticateRealTestUser } from "../harness/intakeDriver";
import { deleteHarnessUser } from "../harness/realTestSession";
import { autoAnswerSituation, type SituationAnswers } from "../harness/situation";

test.use({ trace: "off", screenshot: "off", navigationTimeout: 120_000, actionTimeout: 45_000,
  ...(process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? { extraHTTPHeaders: { "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET, "x-vercel-set-bypass-cookie": "true" } } : {}) });

type Case = { court: "civil" | "family"; city: string; story: string; start: SituationAnswers; step: string };
const CASES: Case[] = [
  { court: "civil", city: "Ottawa", step: "civil:defendant:served-defence-period-running",
    story: "On November 2, 2026 I was served with a Statement of Claim by Test Riley Okafor, who says I owe $40,000 under a written loan agreement. I do not agree that I owe it.",
    start: { where: "served", court: "civil", papers: "civil-14A", receivedOn: "November 2, 2026", stage: "civil:defendant:served-defence-period-running" } },
  { court: "family", city: "Ottawa", step: "family:respondent:served-time-to-answer-running",
    story: "On November 2, 2026 I was served with an Application by my spouse Test Casey Morin. We separated in June and have two children, ages 6 and 9. I want to answer it.",
    start: { where: "served", court: "family", papers: "family-8", receivedOn: "November 2, 2026", stage: "family:respondent:served-time-to-answer-running" } },
];
const SAYS_TIME = /\b(?:still running|time to (?:defend|answer)(?: still)? running|response time running|missed|expired)\b/i;

for (const one of CASES) {
  test(`start boxes live: ${one.court}`, async ({ page }, info) => {
    test.setTimeout(600_000);
    const outDir = info.outputPath("");
    fs.mkdirSync(outDir, { recursive: true });
    const stage = findStage(one.step);
    const want = stage?.userQuestion ?? "";
    const rows: string[] = [];
    const failed: string[] = [];
    if (!stage || !want) failed.push(`the step ${one.step} is not on the map`);
    const userId = await authenticateRealTestUser(page, { realCases: true });
    try {
      await autoAnswerSituation(page, one.start);
      await page.goto(`/?path=${one.court}`);
      await expect(page.getByTestId("court-path-location-gate-ready")).toBeVisible({ timeout: 60_000 });
      await page.getByLabel("City or municipality").fill(one.city);
      await page.getByLabel(STORY_LABEL, { exact: true }).fill(one.story);
      await page.getByTestId("read-story").click();
      const notice = page.getByTestId("home-notice");
      if (await notice.waitFor({ state: "visible", timeout: 10_000 }).then(() => true, () => false)) {
        await notice.getByTestId("acknowledgement-checkbox").check();
        await notice.getByTestId("acknowledgement-continue").click();
      }
      const card = page.getByTestId("case-understanding").or(page.getByTestId("court-path-suggestion")).first();
      await card.waitFor({ state: "visible", timeout: 180_000 }).catch(() => failed.push("the reading never showed"));
      const go = page.getByTestId("case-understanding-continue-chosen").or(page.getByTestId("case-understanding-continue-suggested")).or(page.getByTestId("court-path-suggestion-keep")).first();
      await go.click({ timeout: 30_000 }).catch(() => failed.push("no button to continue"));
      await page.waitForURL(/\/builder/, { timeout: 120_000 }).catch(() => failed.push("the builder never opened"));
      // The "Case stage" box is in the whole-form view; the one-question-at-a-time view (the default) does not show it.
      await page.getByText("Show the whole form instead").first().click({ timeout: 60_000 }).catch(() => failed.push("no way to open the whole form"));
      const box = page.getByTestId("stage-from-start").first();
      const shown = await box.waitFor({ state: "visible", timeout: 90_000 }).then(() => true, () => false);
      const words = shown ? (await box.innerText()).replace(/\s+/g, " ").trim() : "";
      await page.screenshot({ path: `${outDir}/${one.court}-builder.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
      const problems = [
        ...(shown ? [] : ["the intake's \"Case stage\" box never showed"]),
        ...(shown && !words.includes(want) ? [`the box does not read the person's own question: "${words.slice(0, 160)}"`] : []),
        ...(shown && SAYS_TIME.test(words.replace(want, "")) ? [`the box states a time: "${words.slice(0, 160)}"`] : []),
      ];
      rows.push(`| ${one.court} | the intake's "Case stage" box [image](${one.court}-builder.jpg) | ${words.replace(/\|/g, "/").slice(0, 200)} | ${problems.length ? "FAIL" : "PASS"} | ${problems.join("; ").replace(/\|/g, "/")} |`);
      failed.push(...problems);

      // The third box: the review list's "Case stage" answer. "Stop initial questions and review" opens the review once the story and
      // the city are recorded (canReview); its entry for the stage is [data-testid=intake-entry][data-field=caseStage].
      const review = page.getByTestId("intake-start-review");
      let reviewWords = "";
      let reviewShown = false;
      if (await review.isVisible().catch(() => false)) {
        await review.click({ timeout: 30_000 }).catch(() => failed.push("the review button did not press"));
        const entry = page.locator('[data-testid="intake-entry"][data-field="caseStage"]').first();
        reviewShown = await entry.waitFor({ state: "visible", timeout: 90_000 }).then(() => true, () => false);
        reviewWords = reviewShown ? (await entry.innerText()).replace(/\s+/g, " ").trim() : "";
        await page.screenshot({ path: `${outDir}/${one.court}-review.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
      }
      const reviewProblems = [
        ...(reviewShown ? [] : ["the review list's \"Case stage\" entry never showed"]),
        ...(reviewShown && !reviewWords.includes(want) ? [`the review list does not read the person's own question: "${reviewWords.slice(0, 160)}"`] : []),
        ...(reviewShown && SAYS_TIME.test(reviewWords.replace(want, "")) ? [`the review list states a time: "${reviewWords.slice(0, 160)}"`] : []),
      ];
      rows.push(`| ${one.court} | the review list's "Case stage" answer [image](${one.court}-review.jpg) | ${reviewWords.replace(/\|/g, "/").slice(0, 200)} | ${reviewProblems.length ? "FAIL" : "PASS"} | ${reviewProblems.join("; ")} |`);
      failed.push(...reviewProblems);
    } finally {
      fs.writeFileSync(`${outDir}/start-boxes-${one.court}.md`, rows.join("\n") + "\n");
      await deleteHarnessUser(userId).catch(() => {});
    }
    expect(failed, `${one.court}: the stage box names the step by the person's own question`).toEqual([]);
  });
}
