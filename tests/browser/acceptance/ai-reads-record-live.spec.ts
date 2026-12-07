/**
 * THE STORY READING READS THE SAVED CASE, NEVER THE BROWSER'S FACTS, LIVE (owner's Round 20, rule R5, 7 Dec 2026; stream (b)).
 *
 * Against a Vercel preview with a real staging account (a fresh user, deleted afterwards; realTestSession.ts refuses production) and
 * the real AI: the person arrives at the first question (/?path=small-claims), which creates their case row (R2). The spec then writes
 * a made-up story and the person's side ("I was served": responding) into that row's checkpoint with the staging service role, as the
 * page's save would, and calls the story reading (/api/case/understand) with the person's own session, twice:
 *   A. with only the case id: the reading must read the SAVED story (a canoe) and the SAVED side (responding);
 *   B. with the case id plus a different story (a piano) and side (bringing), as a page holding other facts would send them: the route
 *      must turn the browser's facts down (400), never read them.
 * Output: <output>/ai-reads-record.md, one row per check: what was seen, PASS or FAIL.
 *
 * WHAT FAILURE THIS CATCHES: an AI route that takes the case's facts from the request body (main before 7 Dec: the page sent story, city,
 * court, answers and side, and the reading read those), so the AI and the pages could hold two different stories or sides.
 *
 * Run: LIVE_SPEC=ai-reads-record bash "$TEMP/liveq.sh" <preview> <out> "" .env.local
 */
import fs from "node:fs";
import { expect, test } from "@playwright/test";
import { STORY_LABEL } from "../../../src/lib/case-system/copy/storyGuidance";
import { authenticateRealTestUser } from "../harness/intakeDriver";
import { deleteHarnessUser, harnessAdmin } from "../harness/realTestSession";

test.use({ trace: "off", screenshot: "off", navigationTimeout: 120_000, actionTimeout: 45_000,
  ...(process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? { extraHTTPHeaders: { "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET, "x-vercel-set-bypass-cookie": "true" } } : {}) });

const SAVED_STORY = "Made up for a test: in March 2026 I sold my red canoe to a neighbour for $1,800. He took the canoe and never paid. Last week he served me with a claim saying the canoe was damaged.";
const BROWSER_STORY = "Made up for a test: I lent my cousin $4,200 in May 2026 to buy a piano and she has not paid any of it back.";
const rows: string[] = [];

test("the story reading reads the saved case's story and side, and turns down facts the browser sends", async ({ page }) => {
  test.setTimeout(420_000);
  const userId = await authenticateRealTestUser(page, { realCases: true });
  try {
    await page.goto("/?path=small-claims", { waitUntil: "domcontentloaded" });
    await expect(page.getByLabel(STORY_LABEL, { exact: true }).or(page.getByTestId("situation-questions")).or(page.getByTestId("acknowledgement-checkbox")))
      .toBeVisible({ timeout: 90_000 });
    await page.waitForTimeout(5_000);

    // The saved case: its story and the person's side, written into the checkpoint the page created.
    const admin = harnessAdmin();
    const { data, error } = await admin.from("cases").select("id, master_result").eq("user_id", userId);
    expect(error, "the staging query itself works").toBeNull();
    expect((data ?? []).length, "one case row exists at the first question").toBe(1);
    const row = data![0] as { id: string; master_result: Record<string, unknown> };
    const checkpoint = (row.master_result.intakeCheckpoint ?? {}) as Record<string, unknown>;
    const sections = (checkpoint.sections ?? {}) as Record<string, unknown>;
    const master = { ...row.master_result, intakeCheckpoint: { ...checkpoint, sections: { ...sections,
      story: { text: SAVED_STORY, location: { province: "Ontario", city: "Kingston" } },
      situation: { record: { where: "served", started: "them" } } } } };
    const written = await admin.from("cases").update({ master_result: master }).eq("id", row.id);
    expect(written.error, "the saved case was written").toBeNull();

    const token = await page.evaluate(() => {
      for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index) ?? "";
        if (key.endsWith("-auth-token")) { try { return (JSON.parse(localStorage.getItem(key) ?? "{}") as { access_token?: string }).access_token ?? ""; } catch { return ""; } }
      }
      return "";
    });
    expect(token, "the person's own session").not.toBe("");
    const ask = async (data: Record<string, unknown>) => {
      const response = await page.request.post("/api/case/understand", { data, headers: { authorization: `Bearer ${token}` }, timeout: 280_000, failOnStatusCode: false });
      const body = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string; skipped?: string; understanding?: { side?: string | null; summary?: string } };
      return { status: response.status(), body };
    };

    // A. Only the case id: the saved story and side.
    const a = await ask({ caseId: row.id });
    const summaryA = (a.body.understanding?.summary ?? "").replace(/\s+/g, " ").replace(/\|/g, "/");
    const okA = a.status === 200 && Boolean(a.body.understanding) && a.body.understanding?.side === "responding" && /canoe/i.test(summaryA) && !/piano/i.test(summaryA);
    rows.push(`| A | { caseId } only | ${a.status}; side ${a.body.understanding?.side ?? "-"}; ${a.body.error ?? a.body.skipped ?? ""} summary: ${summaryA.slice(0, 220)} | ${okA ? "PASS" : "FAIL"} | the reading reads the SAVED story (canoe) and side (responding) |`);

    // B. The browser's own facts beside the case id: turned down, never read.
    const b = await ask({ caseId: row.id, story: BROWSER_STORY, city: "Ottawa", chosenCourt: "small-claims", situation: { side: "bringing" } });
    const summaryB = (b.body.understanding?.summary ?? "").replace(/\s+/g, " ").replace(/\|/g, "/");
    const okB = b.status === 400 && !b.body.understanding;
    rows.push(`| B | { caseId, story (piano), side bringing } | ${b.status}; side ${b.body.understanding?.side ?? "-"}; ${b.body.error ?? b.body.skipped ?? ""} summary: ${summaryB.slice(0, 220)} | ${okB ? "PASS" : "FAIL"} | facts the browser sends are turned down, never read |`);

    expect(okA, "A: the reading reads the saved case").toBe(true);
    expect(okB, "B: the browser's facts are turned down").toBe(true);
  } finally {
    fs.mkdirSync(test.info().outputDir, { recursive: true });
    fs.writeFileSync(test.info().outputPath("ai-reads-record.md"), ["| check | sent | seen | result | rule |", "|---|---|---|---|---|", ...rows].join("\n") + "\n");
    await deleteHarnessUser(userId);
  }
});
