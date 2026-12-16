/**
 * THE EVENING CASE OF "ONE OWNER OF DATES", LIVE (PR #654).
 *
 * The Timeline page's "Key dates in your case" list marks a date "Coming up" when it is after today. Before #654 the page took
 * today as the UTC day; Toronto is UTC-5 in December, so from 7 pm Toronto time the UTC day is already tomorrow and a date
 * that really is tomorrow was not marked "Coming up". Now today is todayInOntario().
 *
 * Against a Vercel preview, signed in with a real staging account (realTestSession.ts refuses production), one case is made
 * with a settlement conference dated Toronto-tomorrow (2026-12-07), and the BROWSER clock is fixed to 21:00 Toronto time on
 * 2026-12-06 (02:00 UTC on 2026-12-07, so the browser's UTC day is the 7th). The Timeline page must show that date's entry
 * with the words "Coming up". The row is FAIL on a build that reads the UTC day and PASS on one that reads Toronto's.
 *
 * <output>/dates.md has the row: what was seen, PASS or FAIL. Run through scripts/browser/liveRun.sh with LIVE_SPEC=dates.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";
import { authenticateRealTestUser } from "../harness/intakeDriver";
import { deleteHarnessUser, refuseProduction } from "../harness/realTestSession";
import { togetherHref } from "../../../src/lib/case-system/flow/pageAddress";
import { formatForPerson } from "../../../src/lib/case-system/dates";

test.use({ trace: "off", screenshot: "off", navigationTimeout: 120_000, actionTimeout: 45_000,
  ...(process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? { extraHTTPHeaders: { "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET, "x-vercel-set-bypass-cookie": "true" } } : {}) });

const QUESTION_ID = "sc-date-settlement-conference";
const TOMORROW = "2026-12-07"; // Toronto-tomorrow of the browser's 21:00 on 2026-12-06
const BROWSER_NOW = "2026-12-07T02:00:00Z"; // 21:00 in Toronto (UTC-5) on the 6th

test("dates live: an event dated Toronto-tomorrow is Coming up in the evening", async ({ page }, info) => {
  test.setTimeout(300_000);
  const outDir = info.outputPath("");
  fs.mkdirSync(outDir, { recursive: true });
  const userId = await authenticateRealTestUser(page, { realCases: true });
  const failed: string[] = [];
  let words = "";
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
    refuseProduction(url);
    const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY as string, { auth: { persistSession: false, autoRefreshToken: false } });
    // A confirmed case with its next steps made, as the case pages require (guidanceIsCurrent): the intake checkpoint, its review
    // marked confirmed, and the guidance made for that revision. Seeded because the evening clock is the only thing under test.
    const caseId = crypto.randomUUID();
    const revision = crypto.randomUUID();
    const { data, error } = await admin.from("cases").insert({
      id: caseId, user_id: userId, court_path: "small-claims", title: "Dates live case", status: "active", current_stage: "already-started",
      master_result: {
        courtPath: "small-claims", province: "Ontario",
        intakeCheckpoint: { version: 1, courtPath: "small-claims", flowId: caseId, revision, sections: {} },
        workflowStatus: { intakeCompleted: true, intakeReview: { version: 1, reviewedRevision: revision, confirmedRevision: revision } },
        guidanceInputRevision: revision,
        position: { dateAnswers: { [QUESTION_ID]: TOMORROW } },
      },
    }).select("id").single();
    if (error || !data?.id) throw new Error(`could not seed the case: ${error?.message ?? "no row"}`);
    await page.clock.setFixedTime(new Date(BROWSER_NOW));
    await page.goto(`/cases/${data.id}/timeline`);
    const tick = page.getByTestId("acknowledgement-checkbox");
    if (await tick.waitFor({ state: "visible", timeout: 20_000 }).then(() => true, () => false)) {
      await tick.check();
      await page.getByTestId("acknowledgement-continue").click();
    }
    const keyDates = page.getByTestId("timeline-key-dates");
    const shown = await keyDates.waitFor({ state: "visible", timeout: 90_000 }).then(() => true, () => false);
    if (!shown) failed.push("the Key dates list never showed");
    const entry = keyDates.locator("li").filter({ hasText: "December 7, 2026" }).first();
    words = shown ? ((await entry.innerText({ timeout: 10_000 }).catch(() => "")) || (await keyDates.innerText())).replace(/\s+/g, " ").trim() : "";
    await page.screenshot({ path: `${outDir}/dates-timeline.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
    if (shown && !words.includes("Coming up")) failed.push(`the entry dated tomorrow (Toronto) is not marked "Coming up": "${words.slice(0, 160)}"`);
  } finally {
    const row = `| evening 21:00 Toronto, event dated ${TOMORROW} | the Timeline's Key dates [image](dates-timeline.jpg) | ${words.replace(/\|/g, "/").slice(0, 200)} | ${failed.length ? "FAIL" : "PASS"} | ${failed.join("; ").replace(/\|/g, "/")} |`;
    fs.writeFileSync(`${outDir}/dates-evening.md`, row + "\n");
    await deleteHarnessUser(userId).catch(() => {});
  }
  expect(failed, "a date that is tomorrow in Toronto is Coming up at 9 pm Toronto").toEqual([]);
});

/**
 * The case page's "Deadline" row (CaseFilePanel, from caseDeadlines): a saved civil case at the step "served, time to defend
 * running", served on 2 Nov 2026 (twenty days, so the day has passed). The row must show the counted day and say "That date has
 * already passed." Seeded the same way as above, with the step saved on the case (position.stepId) and the date it counts from.
 */
test("dates live: the case page's Deadline row", async ({ page }, info) => {
  test.setTimeout(300_000);
  const outDir = info.outputPath("");
  fs.mkdirSync(outDir, { recursive: true });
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
      id: caseId, user_id: userId, court_path: "civil", title: "Dates live deadline case", status: "active", current_stage: "already-started",
      master_result: {
        courtPath: "civil", province: "Ontario",
        intakeCheckpoint: { version: 1, courtPath: "civil", flowId: caseId, revision, sections: {} },
        workflowStatus: { intakeCompleted: true, intakeReview: { version: 1, reviewedRevision: revision, confirmedRevision: revision } },
        guidanceInputRevision: revision,
        position: { stepId: "civil:defendant:served-defence-period-running", stepChosenAt: new Date().toISOString(), dateAnswers: { "sc-date-claim-served": "2026-11-02" } },
      },
    });
    if (error) throw new Error(`could not seed the case: ${error.message}`);
    await page.goto(`/cases/${caseId}`);
    const tick = page.getByTestId("acknowledgement-checkbox");
    if (await tick.waitFor({ state: "visible", timeout: 20_000 }).then(() => true, () => false)) {
      await tick.check();
      await page.getByTestId("acknowledgement-continue").click();
    }
    const row = page.getByTestId("case-file-deadline").first();
    const shown = await row.waitFor({ state: "visible", timeout: 90_000 }).then(() => true, () => false);
    words = shown ? (await row.innerText()).replace(/\s+/g, " ").trim() : (await page.locator("body").innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 160);
    await page.screenshot({ path: `${outDir}/dates-deadline.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
    if (!shown) failed.push("no Deadline row on the case page");
    else if (!words.includes("That date has already passed.")) failed.push(`the Deadline row does not say the date has passed: "${words.slice(0, 160)}"`);
  } finally {
    fs.writeFileSync(`${outDir}/dates-deadline.md`, `| civil, served 2026-11-02, step served-defence-period-running | the case page's Deadline row [image](dates-deadline.jpg) | ${words.replace(/\|/g, "/").slice(0, 200)} | ${failed.length ? "FAIL" : "PASS"} | ${failed.join("; ").replace(/\|/g, "/")} |\n`);
    await deleteHarnessUser(userId).catch(() => {});
  }
  expect(failed, "the case page shows the Deadline row, past date said").toEqual([]);
});

/**
 * Every date the case holds on the Timeline's "Key dates" (round of 10 Dec 2026, Part 1.2). T2's case: a defendant served on
 * 13 Nov 2026 (saved on the step page) who answered on Page 1 the date on the issued claim (6 Nov), the day the defence was filed
 * (2 Dec) and the settlement conference (9 Feb 2027). Before the fix the list showed only the day served; the case held the other
 * three as answers in the case file, the days its deadlines are counted from. Each must be listed once, and the conference with
 * the time it was given with, "at 1:30 p.m." (Part 1.2, second half: "Hold the conference time and show it").
 */
test("dates live: the Timeline's key dates list every date the case holds (T2)", async ({ page }, info) => {
  test.setTimeout(300_000);
  const outDir = info.outputPath("");
  fs.mkdirSync(outDir, { recursive: true });
  const userId = await authenticateRealTestUser(page, { realCases: true });
  const failed: string[] = [];
  let words = "";
  const seenConference: Record<string, string> = {};
  const WANT = ["November 6, 2026", "November 13, 2026", "December 2, 2026", "February 9, 2027"];
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
    refuseProduction(url);
    const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY as string, { auth: { persistSession: false, autoRefreshToken: false } });
    const caseId = crypto.randomUUID();
    const revision = crypto.randomUUID();
    const { error } = await admin.from("cases").insert({
      id: caseId, user_id: userId, court_path: "small-claims", title: "Dates live key dates case", status: "active", current_stage: "responding",
      master_result: {
        courtPath: "small-claims", province: "Ontario",
        intakeCheckpoint: { version: 1, courtPath: "small-claims", flowId: caseId, revision, sections: {
          situation: { record: { where: "served", court: "small-claims" } },
          // C4: T2's story gives when the patio work happened (July 2026 in the story; a full day here so it is a key date).
          builder: { initialAnswers: { "case-date-act-or-omission": "July 15, 2026", "sc-date-claim-issued": "November 6, 2026", "sc-date-defence-filed": "December 2, 2026", "sc-date-settlement-conference": "February 9, 2027 at 1:30 p.m." } },
        } },
        workflowStatus: { intakeCompleted: true, intakeReview: { version: 1, reviewedRevision: revision, confirmedRevision: revision } },
        guidanceInputRevision: revision,
        position: { dateAnswers: { "sc-date-claim-served": "2026-11-13" } },
      },
    });
    if (error) throw new Error(`could not seed the case: ${error.message}`);
    await page.goto(`/cases/${caseId}/timeline`);
    const tick = page.getByTestId("acknowledgement-checkbox");
    if (await tick.waitFor({ state: "visible", timeout: 20_000 }).then(() => true, () => false)) {
      await tick.check();
      await page.getByTestId("acknowledgement-continue").click();
    }
    const keyDates = page.getByTestId("timeline-key-dates");
    const shown = await keyDates.waitFor({ state: "visible", timeout: 90_000 }).then(() => true, () => false);
    if (!shown) failed.push("the Key dates list never showed");
    words = shown ? (await keyDates.innerText()).replace(/\s+/g, " ").trim() : "";
    await page.screenshot({ path: `${outDir}/dates-keydates.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
    for (const day of WANT) {
      const count = words.split(day).length - 1;
      if (count !== 1) failed.push(`"${day}" is listed ${count} times (want once)`);
    }
    if (!words.includes("February 9, 2027 at 1:30 p.m.")) failed.push("the conference time 1:30 p.m. is not shown beside its day");
    // C4 (round of 15 Dec 2026): a key date's name is plain and the same for both sides (StageAnswerPanel.tsx keyDateLabel).
    if (!words.includes(`${formatForPerson("2026-07-15")}: When it happened`)) failed.push(`the act or omission is not named "When it happened"`);
    if (/On what day did the thing your claim is about happen/i.test(words)) failed.push("a key date is named by the suing side's question");
    // C2 (site owner, 16 Dec 2026): a screen writes each day with its weekday, from the one owner (dates.ts formatForPerson).
    for (const iso of ["2026-11-06", "2026-12-02", "2027-02-09"]) {
      if (!words.includes(formatForPerson(iso))) failed.push(`"${formatForPerson(iso)}" (with its weekday) is not shown`);
    }
    // C3 (round of 15 Dec 2026): "The settlement conference shows with its time wherever its date shows (Overview, Timeline,
    // Forms, Case file)." On each page the conference's day is shown at least once, and every time it is shown it is
    // "Tuesday, February 9, 2027 at 1:30 p.m." (formatForPerson and the held time), never the day alone.
    const WITH_TIME = `${formatForPerson("2027-02-09")} at 1:30 p.m.`;
    for (const [tab, href] of [["Overview", `/cases/${caseId}`], ["Forms", `/cases/${caseId}/forms`], ["Case file", `/cases/${caseId}/case-file`], ["Timeline", `/cases/${caseId}/timeline`]] as const) {
      await page.goto(href);
      const day = page.getByText("February 9, 2027").first();
      const seenDay = await day.waitFor({ state: "visible", timeout: 90_000 }).then(() => true, () => false);
      const text = seenDay ? (await page.locator("main").first().innerText()).replace(/\s+/g, " ") : "";
      await page.screenshot({ path: `${outDir}/dates-conference-${tab.toLowerCase().replace(/\s+/g, "-")}.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
      const days = text.split("February 9, 2027").length - 1;
      const timed = text.split(WITH_TIME).length - 1;
      seenConference[tab] = `${days} shown, ${timed} with the time`;
      if (!days) failed.push(`${tab}: the conference's day is not shown`);
      else if (timed !== days) failed.push(`${tab}: the conference's day is shown ${days} time(s), ${timed} as "${WITH_TIME}"`);
    }
  } finally {
    fs.writeFileSync(`${outDir}/dates-keydates.md`, `| small-claims, defendant: issued 6 Nov, served 13 Nov, defence 2 Dec, conference 9 Feb 2027 at 1:30 p.m. | the Timeline's Key dates [image](dates-keydates.jpg) | ${words.replace(/\|/g, "/").slice(0, 400)}; the conference (C3): ${Object.entries(seenConference).map(([tab, seen]) => `${tab} ${seen}`).join(", ")} | ${failed.length ? "FAIL" : "PASS"} | ${failed.join("; ").replace(/\|/g, "/")} |\n`);
    await deleteHarnessUser(userId).catch(() => {});
  }
  expect(failed, "the Timeline lists every date the case holds, each once").toEqual([]);
});

/**
 * Every deadline still to come, soonest first (round of 15 Dec 2026, C1). T2's shape: being sued, the defence filed 5 days ago,
 * a claim of her own (Form 10A, due 20 days after the defence), and the settlement conference 60 days away (its disclosure
 * deadline 14 days before it). The own claim's deadline comes first; before the fix the Overview's "Your next step" showed the
 * step's later one first and the own claim's below it, and the Case file listed them in that order. Days are counted from
 * today, so the case stays upcoming whenever the run is.
 */
test("dates live: the case's deadlines soonest first, on Your next step and the Case file (T2's shape)", async ({ page }, info) => {
  test.setTimeout(300_000);
  const outDir = info.outputPath("");
  fs.mkdirSync(outDir, { recursive: true });
  const userId = await authenticateRealTestUser(page, { realCases: true });
  const failed: string[] = [];
  const seen: Record<string, string> = {};
  const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
  const ascending = (list: string[]) => list.every((date, index) => index === 0 || list[index - 1] <= date);
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
    refuseProduction(url);
    const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY as string, { auth: { persistSession: false, autoRefreshToken: false } });
    const caseId = crypto.randomUUID();
    const revision = crypto.randomUUID();
    const { error } = await admin.from("cases").insert({
      id: caseId, user_id: userId, court_path: "small-claims", title: "Dates live soonest first case", status: "active", current_stage: "responding",
      master_result: {
        courtPath: "small-claims", province: "Ontario",
        intakeCheckpoint: { version: 1, courtPath: "small-claims", flowId: caseId, revision, sections: {
          situation: { record: { where: "served", court: "small-claims" } },
          // The city page 1 always asks: without it page 2 draws nothing (builder/page.tsx: confirmedLocation; runs
          // 49809681155, 49809686808 showed a blank page 2).
          story: { text: "TEST I was served with a claim about a patio and filed my defence.", location: { province: "Ontario", city: "Toronto" } },
          builder: { initialAnswers: { defendantsClaim: "Yes", "sc-date-claim-issued": day(-40), "sc-date-defence-filed": day(-5), "sc-date-settlement-conference": day(60) } },
        } },
        workflowStatus: { intakeCompleted: true, intakeReview: { version: 1, reviewedRevision: revision, confirmedRevision: revision } },
        // The step whose own deadline is the conference disclosure, as in test:sc-results-every-kind item 9 (runs 49751652853,
        // 49751656832: without it the case stood at a step whose only counted deadline was the own claim's).
        position: { stepId: "defendant:awaiting-settlement-conference", dateAnswers: { "sc-date-claim-served": day(-30) }, service: {} },
      },
    });
    if (error) throw new Error(`could not seed the case: ${error.message}`);
    await page.goto(`/cases/${caseId}`);
    const tick = page.getByTestId("acknowledgement-checkbox");
    if (await tick.waitFor({ state: "visible", timeout: 20_000 }).then(() => true, () => false)) {
      await tick.check();
      await page.getByTestId("acknowledgement-continue").click();
    }
    const list = page.getByTestId("upcoming-deadlines");
    const shown = await list.waitFor({ state: "visible", timeout: 90_000 }).then(() => true, () => false);
    const upcoming = shown ? await page.getByTestId("upcoming-deadline").evaluateAll((rows) => rows.map((row) => row.getAttribute("data-deadline") ?? "")) : [];
    seen["Your next step"] = shown ? (await list.innerText()).replace(/\s+/g, " ").trim() : "not shown";
    await page.screenshot({ path: `${outDir}/dates-soonest-overview.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
    if (upcoming.length < 2) failed.push(`"Your next step" lists ${upcoming.length} upcoming deadline(s), want both (${seen["Your next step"]})`);
    if (!ascending(upcoming)) failed.push(`"Your next step" is not soonest first (${upcoming.join(", ")})`);
    await page.goto(`/cases/${caseId}/case-file`);
    const fileList = page.getByTestId("case-file-deadlines");
    const fileShown = await fileList.waitFor({ state: "visible", timeout: 90_000 }).then(() => true, () => false);
    const onFile = fileShown ? await fileList.getByTestId("case-file-deadline").evaluateAll((rows) => rows.map((row) => row.getAttribute("data-deadline") ?? "")) : [];
    seen["Case file"] = fileShown ? (await fileList.innerText()).replace(/\s+/g, " ").trim() : "not shown";
    await page.screenshot({ path: `${outDir}/dates-soonest-case-file.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
    if (onFile.length < 2) failed.push(`the Case file lists ${onFile.length} deadline(s), want both (${seen["Case file"]})`);
    if (!ascending(onFile)) failed.push(`the Case file is not soonest first (${onFile.join(", ")})`);
    // Page 2 (owner, 16 Dec 2026, part of C1): its "Your next step" lists the same, from the saved case.
    await page.goto(togetherHref({ caseId, flowId: null }, "small-claims"));
    const twoList = page.getByTestId("upcoming-deadlines");
    const twoShown = await twoList.waitFor({ state: "visible", timeout: 90_000 }).then(() => true, () => false);
    const onTwo = twoShown ? await twoList.getByTestId("upcoming-deadline").evaluateAll((rows) => rows.map((row) => row.getAttribute("data-deadline") ?? "")) : [];
    seen["Page 2"] = twoShown ? (await twoList.innerText()).replace(/\s+/g, " ").trim() : "not shown";
    await page.screenshot({ path: `${outDir}/dates-soonest-page-two.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
    if (onTwo.length < 2) failed.push(`page 2's "Your next step" lists ${onTwo.length} upcoming deadline(s), want both (${seen["Page 2"]})`);
    if (!ascending(onTwo)) failed.push(`page 2 is not soonest first (${onTwo.join(", ")})`);
    if (JSON.stringify(onTwo) !== JSON.stringify(upcoming)) failed.push(`page 2's list (${onTwo.join(", ")}) is not the Overview's (${upcoming.join(", ")})`);
  } finally {
    const row = Object.entries(seen).map(([key, value]) => `${key}: ${value}`).join("; ").replace(/\|/g, "/");
    fs.writeFileSync(`${outDir}/dates-soonest.md`, `| small-claims, defendant: defence filed 5 days ago, own claim yes, conference in 60 days | Your next step [image](dates-soonest-overview.jpg), Case file [image](dates-soonest-case-file.jpg), page 2 [image](dates-soonest-page-two.jpg) | ${row.slice(0, 900)} | ${failed.length ? "FAIL" : "PASS"} | ${failed.join("; ").replace(/\|/g, "/")} |\n`);
    await deleteHarnessUser(userId).catch(() => {});
  }
  expect(failed, "every deadline still to come is listed soonest first").toEqual([]);
});

/**
 * No step chosen (owner, 16 Dec 2026): the Forms tab's "Missing information" is never blank. It says "Choose your step to
 * see which form boxes are missing", its first words the link to the Overview's step. A saved case with its situation
 * confirmed and no step: before the fix the panel was not drawn at all. No model is called.
 */
test("dates live: the Forms tab with no step chosen says to choose the step", async ({ page }, info) => {
  test.setTimeout(240_000);
  const outDir = info.outputPath("");
  fs.mkdirSync(outDir, { recursive: true });
  const userId = await authenticateRealTestUser(page, { realCases: true });
  const failed: string[] = [];
  const seen: Record<string, string> = {};
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
    refuseProduction(url);
    const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY as string, { auth: { persistSession: false, autoRefreshToken: false } });
    const caseId = crypto.randomUUID();
    const revision = crypto.randomUUID();
    const { error } = await admin.from("cases").insert({
      id: caseId, user_id: userId, court_path: "small-claims", title: "Dates live no step case", status: "active", current_stage: "responding",
      master_result: {
        courtPath: "small-claims", province: "Ontario",
        intakeCheckpoint: { version: 1, courtPath: "small-claims", flowId: caseId, revision, sections: {
          situation: { record: { where: "served", court: "small-claims" } },
          builder: { initialAnswers: { "sc-date-claim-issued": "2026-11-01" } },
        } },
        workflowStatus: { intakeCompleted: true, intakeReview: { version: 1, reviewedRevision: revision, confirmedRevision: revision } },
      },
    });
    if (error) throw new Error(`could not seed the case: ${error.message}`);
    await page.goto(`/cases/${caseId}/forms`);
    const tick = page.getByTestId("acknowledgement-checkbox");
    if (await tick.waitFor({ state: "visible", timeout: 20_000 }).then(() => true, () => false)) {
      await tick.check();
      await page.getByTestId("acknowledgement-continue").click();
    }
    const panel = page.getByTestId("forms-missing-no-step");
    const shown = await panel.waitFor({ state: "visible", timeout: 90_000 }).then(() => true, () => false);
    seen["Missing information"] = shown ? (await panel.innerText()).replace(/\s+/g, " ").trim() : `not shown (gate: ${await page.getByTestId("case-intake-gate").isVisible().catch(() => false)})`;
    const href = shown ? (await panel.locator("a").first().getAttribute("href")) ?? "" : "";
    seen["Link"] = href || "none";
    await page.screenshot({ path: `${outDir}/dates-no-step-forms.jpg`, fullPage: true, type: "jpeg", quality: 45 }).catch(() => {});
    if (!shown) failed.push(`"Missing information" says nothing with no step chosen (${seen["Missing information"]})`);
    else if (seen["Missing information"] !== "Choose your step to see which form boxes are missing.") failed.push(`its words are not the owner's (${seen["Missing information"]})`);
    if (shown && href !== `/cases/${caseId}#next-heading`) failed.push(`"Choose your step" does not link to the step (${href})`);
  } finally {
    const row = Object.entries(seen).map(([key, value]) => `${key}: ${value}`).join("; ").replace(/\|/g, "/");
    fs.writeFileSync(`${outDir}/dates-no-step.md`, `| small-claims, being sued, no step chosen | Forms tab [image](dates-no-step-forms.jpg) | ${row.slice(0, 600)} | ${failed.length ? "FAIL" : "PASS"} | ${failed.join("; ").replace(/\|/g, "/")} |\n`);
    await deleteHarnessUser(userId).catch(() => {});
  }
  expect(failed, "with no step chosen, the Forms tab says to choose it").toEqual([]);
});
