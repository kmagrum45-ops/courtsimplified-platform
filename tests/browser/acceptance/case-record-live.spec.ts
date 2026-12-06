/**
 * THE CASE RECORD EXISTS FROM THE FIRST QUESTION, LIVE (site owner, Round 18, rule R2 and Job 2, 6 Dec 2026).
 *
 * Against a Vercel preview with a real staging account (a fresh user, deleted afterwards; realTestSession.ts refuses production),
 * no AI and nothing typed: the person arrives at the first question (/?path=small-claims, the story box and the questions
 * before it) and the spec then reads the staging `cases` table with the service role, by that user's id. The row must already
 * exist, with its checkpoint, BEFORE anything has been typed and before any reading ran (R2: "created when a signed-in person
 * first arrives at the first question, not 400 ms after the first change").
 * Output: <output>/case-record.md, one row per check: what was seen, PASS or FAIL.
 *
 * WHAT FAILURE THIS CATCHES: a case that does not exist until the person types (today: created by IntakeRecovery.tsx flush, after the
 * first touched change), so every page before that, and the AI, has no record to read.
 *
 * Run: LIVE_SPEC=case-record bash scripts/browser/liveRun.sh <preview> <out> "" .env.local
 */
import fs from "node:fs";
import { expect, test } from "@playwright/test";
import { STORY_LABEL } from "../../../src/lib/case-system/copy/storyGuidance";
import { authenticateRealTestUser } from "../harness/intakeDriver";
import { deleteHarnessUser, harnessAdmin } from "../harness/realTestSession";

test.use({ trace: "off", screenshot: "off", navigationTimeout: 120_000, actionTimeout: 45_000,
  ...(process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? { extraHTTPHeaders: { "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET, "x-vercel-set-bypass-cookie": "true" } } : {}) });

const rows: string[] = [];

test("a signed-in person at the first question already has a case row, before typing", async ({ page }) => {
  test.setTimeout(300_000);
  const userId = await authenticateRealTestUser(page, { realCases: true });
  try {
    const aiCalls: string[] = [];
    page.on("request", (request) => { if (/\/api\/(case\/understand|classify-court-path|intake\/)/.test(request.url())) aiCalls.push(request.url()); });
    await page.goto("/?path=small-claims", { waitUntil: "domcontentloaded" });
    // The first question: the first-use notice, the situation questions, or the story box, whichever the page opens with.
    await expect(page.getByLabel(STORY_LABEL, { exact: true }).or(page.getByTestId("situation-questions")).or(page.getByTestId("acknowledgement-checkbox")))
      .toBeVisible({ timeout: 90_000 });
    // Past the 400 ms the old save waited after a first change, and past a slow network: still nothing typed.
    await page.waitForTimeout(5_000);
    const admin = harnessAdmin();
    const { data, error } = await admin.from("cases").select("id, created_at, master_result").eq("user_id", userId);
    expect(error, "the staging query itself works").toBeNull();
    const found = data ?? [];
    const withCheckpoint = found.filter((row) => (row.master_result as { intakeCheckpoint?: unknown } | null)?.intakeCheckpoint);
    rows.push(`| record | /?path=small-claims, nothing typed | rows for this user: ${found.length}; with a checkpoint: ${withCheckpoint.length}; AI calls so far: ${aiCalls.length} | ${found.length === 1 && withCheckpoint.length === 1 ? "PASS" : "FAIL"} | R2: one row, with its checkpoint, before the first change and before any reading |`);
    expect(found.length, "one case row exists before anything is typed").toBe(1);
    expect(withCheckpoint.length, "and it holds its checkpoint").toBe(1);
  } finally {
    fs.mkdirSync(test.info().outputDir, { recursive: true });
    fs.writeFileSync(test.info().outputPath("case-record.md"), rows.join("\n") + "\n");
    await deleteHarnessUser(userId);
  }
});
