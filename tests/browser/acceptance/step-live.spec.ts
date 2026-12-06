/**
 * THE CASE OF "ONE OWNER OF THE STEP THE PERSON PICKED", LIVE (PR #655): conference at the start, trial confirmed later.
 *
 * A case already going, started by the person, at "Settlement conference scheduled" (start answers), and later "a trial is
 * coming up" confirmed (position.confirmedStage = "trial"). Before #655 the case page kept the start step by hand, with no
 * check that it agrees with the stage confirmed since, so the next-step card still followed the CONFERENCE step. Now
 * chosenStepIn (caseStep.ts) drops a start step that the later stage contradicts.
 *
 * Step ids used (src/lib/case-system/stage-map/stageMap.ts), and why: the start step is "plaintiff:awaiting-settlement-conference"
 * (a plaintiff step, so stageChoices for side "bringing" in small-claims offers it, and broadStageOfStep reads "conference" in its
 * id); the confirmed stage is "trial", which disagrees with "conference". The trial step the card must follow is
 * "plaintiff:trial-date-set" ("Trial scheduled", the plaintiff's step for a confirmed trial).
 *
 * THE LIMIT: the case is SEEDED through the service role (the start answers, the position and the guidance revision), not
 * reached by a person's path through the pages. It proves how the case page reads such a case, not that the path produces it.
 *
 * Against a Vercel preview with a real staging account (realTestSession.ts refuses production). Each row is FAIL when the page
 * shows the conference step's words or lacks the trial step's. <output>/step-*.md has the rows. Run through
 * scripts/browser/liveRun.sh with LIVE_SPEC=step.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";
import { authenticateRealTestUser } from "../harness/intakeDriver";
import { deleteHarnessUser, refuseProduction } from "../harness/realTestSession";
import { findStage } from "../../../src/lib/case-system/stage-map/stageMap";

test.use({ trace: "off", screenshot: "off", navigationTimeout: 120_000, actionTimeout: 45_000,
  ...(process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? { extraHTTPHeaders: { "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET, "x-vercel-set-bypass-cookie": "true" } } : {}) });

const CONFERENCE_STEP = "plaintiff:awaiting-settlement-conference";
const TRIAL_STEP = "plaintiff:trial-date-set";
const norm = (s: string) => s.replace(/\s+/g, " ").trim();

test("step live: conference at the start, trial confirmed later, the case page follows the trial step", async ({ page }, info) => {
  test.setTimeout(300_000);
  const outDir = info.outputPath("");
  fs.mkdirSync(outDir, { recursive: true });
  const conference = findStage(CONFERENCE_STEP);
  const trial = findStage(TRIAL_STEP);
  if (!conference || !trial) throw new Error("the steps are not on the stage map");
  const userId = await authenticateRealTestUser(page, { realCases: true });
  const failed: string[] = [];
  let words = "";
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
    refuseProduction(url);
    const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY as string, { auth: { persistSession: false, autoRefreshToken: false } });
    const caseId = crypto.randomUUID();
    const revision = crypto.randomUUID();
    const { error } = await admin.from("cases").insert({
      id: caseId, user_id: userId, court_path: "small-claims", title: "Step live case", status: "active", current_stage: "trial",
      master_result: {
        courtPath: "small-claims", province: "Ontario",
        intakeCheckpoint: {
          version: 1, courtPath: "small-claims", flowId: caseId, revision,
          sections: { situation: { record: { where: "going", started: "me", court: "small-claims", courtFrom: "choice", stage: CONFERENCE_STEP } } },
        },
        workflowStatus: { intakeCompleted: true, intakeReview: { version: 1, reviewedRevision: revision, confirmedRevision: revision } },
        guidanceInputRevision: revision,
        position: { confirmedStage: "trial", confirmedStageAt: new Date().toISOString() },
      },
    });
    if (error) throw new Error(`could not seed the case: ${error.message}`);
    await page.goto(`/cases/${caseId}`);
    const tick = page.getByTestId("acknowledgement-checkbox");
    if (await tick.waitFor({ state: "visible", timeout: 20_000 }).then(() => true, () => false)) {
      await tick.check();
      await page.getByTestId("acknowledgement-continue").click();
    }
    const body = page.locator("body");
    const sawTrial = await page.getByText(`Where you are: ${trial.title}`, { exact: false }).first().waitFor({ state: "visible", timeout: 90_000 }).then(() => true, () => false);
    await page.waitForTimeout(3_000);
    words = norm(await body.innerText().catch(() => ""));
    await page.screenshot({ path: `${outDir}/step-case-page.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
    // The next-step card says "Where you are: <the step's title>" and "Suggested step: <its question>". The page's top line
    // (situationLine) says "now: “<the step's question>”". Both must name the step the one owner gives (the trial step):
    // the page must never show two different steps (owner, round 10, 6 Dec 2026).
    const cardTrial = words.includes(`Where you are: ${trial.title}`);
    const cardConference = words.includes(`Where you are: ${conference.title}`) || words.includes(`Suggested step: ${conference.userQuestion}`);
    if (cardConference) failed.push(`the next-step card follows the CONFERENCE step ("Where you are: ${conference.title}")`);
    if (!cardTrial) failed.push(`the next-step card does not say "Where you are: ${trial.title}"`);
    const topLine = norm(await page.getByTestId("situation-line").first().innerText().catch(() => ""));
    const topNow = /now: “([^”]*)”/.exec(topLine)?.[1] ?? "";
    if (!topLine) failed.push("the page's top line (situation-line) is not shown");
    if (topLine.includes(`now: “${conference.userQuestion}”`)) failed.push(`the top line still says the CONFERENCE step ("now: “${conference.userQuestion}”") beside a card that says another`);
    if (topNow !== trial.userQuestion) failed.push(`the top line's "now:" is "${topNow || "(none)"}", not the trial step's question "${trial.userQuestion}"`);
    const hit = words.indexOf("Where you are:");
    words = `${topLine.slice(0, 150)} || ${hit >= 0 ? words.slice(hit, hit + 100) : words.slice(0, 100)}`;
  } finally {
    fs.writeFileSync(`${outDir}/step-case-page.md`, `| small claims, start at "${conference.title}", trial confirmed later | the case page's next step [image](step-case-page.jpg) | ${words.replace(/\|/g, "/").slice(0, 200)} | ${failed.length ? "FAIL" : "PASS"} | ${failed.join("; ").replace(/\|/g, "/")} |\n`);
    await deleteHarnessUser(userId).catch(() => {});
  }
  expect(failed, "the case page follows the trial step, not the conference step picked at the start").toEqual([]);
});
