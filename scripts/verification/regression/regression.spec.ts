/**
 * THE REGRESSION RUN (site owner, 29 Dec 2026, the regression gate). Lane B's independent tester: it runs the owner's
 * reported failures as he ran them, on https://www.courtsimplified.com, with the production test account.
 *
 *   bash scripts/verification/regression/run.sh <out dir> [desktop|phone] [run file, default ownerRun.ts]
 *
 * What it does, and what it never does:
 *   - signs in on the site's own gate and sign-in pages (no screenshot there; the values are never logged or printed);
 *   - for each story, loads its start page ONCE; from then on it only clicks, types, ticks, chooses, uploads, downloads and
 *     waits on what is visible, in the run file's order. It never goes to an address and never goes Back; it reloads only in
 *     a step the run file check allows (a line the owner saw after a reload, as its story's last step);
 *   - uploads real files from disk (the owner's own test documents), through the visible button's file chooser;
 *   - after each step takes two numbered screenshots, what is on the screen (the window, the sticky header where the person
 *     sees it) and the whole page; a downloaded PDF is drawn page by page as numbered pictures;
 *   - writes the report: one row per owner line, with the screenshots that show it, for Lane B to judge BY EYE. It marks
 *     nothing PASS: a line it reached says "TO JUDGE", a step whose action failed says what failed and the story's later
 *     steps say "NOT REACHED", and a line in the run file's notRun says "NOT RUN" with the reason.
 * It answers no notice or question by itself (no locator handler, no stand-in script): what a person clicks is in the steps.
 * It imports the PDF drawing (tests/browser/harness/pdfPages.ts) read-only and nothing else of the site's tests.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test, type Locator, type Page } from "@playwright/test";

import { refuseCanliiContent } from "../../../src/lib/canlii/canliiCore";
import { readPdf } from "../../../tests/browser/harness/pdfPages";
import { FILE_DIRS, LIST_STORY, filterRun, isWholeRun, listStoryText, parseLineList, runFileProblems, runFilterFromEnv, stepCount, type Action, type RunFile, type Target } from "./lines";
import { OWNER_RUN } from "./ownerRun";

/** The owner (29 Dec 2026): never the bare domain, which redirects and drops the site-access cookie. */
const SITE = "https://www.courtsimplified.com";
const ACTION_WAIT_MS = 60_000;

test.use({ trace: "off", screenshot: "off", video: "off", navigationTimeout: 120_000, actionTimeout: ACTION_WAIT_MS, acceptDownloads: true });

function readAccount(): { email: string; password: string } {
  const file = process.env.PROD_TEST_ENV || path.join(os.homedir(), ".courtsimplified", ".env.test.local");
  const values: Record<string, string> = {};
  if (fs.existsSync(file)) {
    for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
      const match = /^\s*(PROD_TEST_EMAIL|PROD_TEST_PASSWORD)\s*=\s*(.*)$/.exec(line);
      if (match) values[match[1]] = match[2].trim().replace(/^["']|["']$/g, "");
    }
  }
  if (!values.PROD_TEST_EMAIL || !values.PROD_TEST_PASSWORD) throw new Error("the production test account file has no PROD_TEST_EMAIL or PROD_TEST_PASSWORD");
  return { email: values.PROD_TEST_EMAIL, password: values.PROD_TEST_PASSWORD };
}

/** The site's own gate and sign-in form, as a person fills them. Nothing is screenshotted here. */
async function signIn(page: Page): Promise<void> {
  const gate = process.env.SITE_ACCESS_PASSWORD || "";
  if (!gate) throw new Error("SITE_ACCESS_PASSWORD is not set: run through scripts/verification/regression/run.sh");
  const { email, password } = readAccount();
  await page.goto("/site-access?next=/login", { waitUntil: "domcontentloaded" });
  await page.getByPlaceholder("Site access password").fill(gate);
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/site-access"), { timeout: 30_000 });
  if (!new URL(page.url()).pathname.startsWith("/login")) await page.goto("/login", { waitUntil: "domcontentloaded" });
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await page.getByRole("button", { name: "Login", exact: true }).last().click();
  await page.waitForURL((url) => !url.pathname.startsWith("/login"), { timeout: 60_000 });
}

function locate(base: Page | Locator, target: Target): Locator {
  const root = target.within ? locate(base, target.within) : base;
  let found: Locator;
  if ("role" in target) found = root.getByRole(target.role, { name: target.name, exact: target.exact ?? false });
  else if ("text" in target) found = root.getByText(target.text, { exact: target.exact ?? false });
  else if ("label" in target) found = root.getByLabel(target.label, { exact: target.exact ?? false });
  else if ("placeholder" in target) found = root.getByPlaceholder(target.placeholder);
  else if ("testidStart" in target) found = root.locator(`[data-testid^="${target.testidStart}"]`);
  else {
    const [name, value] = Object.entries(target.attr ?? {})[0] ?? [];
    found = name ? root.locator(`[data-testid="${target.testid}"][${name}="${value}"]`) : root.getByTestId(target.testid);
  }
  return found.filter({ visible: true }).nth(target.nth ?? 0);
}

function describe(target: Target): string {
  if ("role" in target) return `${target.role} "${target.name}"`;
  if ("text" in target) return `text "${target.text}"`;
  if ("label" in target) return `box labelled "${target.label}"`;
  if ("placeholder" in target) return `box "${target.placeholder}"`;
  if ("testidStart" in target) return `test id starting ${target.testidStart}`;
  return `test id ${target.testid}`;
}

function filesFor(dir: string, files: string[]): string[] {
  const folder = process.env[FILE_DIRS[dir]] || "";
  return files.map((name) => path.join(folder, name));
}

/** The owner's story text, from the saved fixture of his case or his own text in the list (never copied into the run file). */
const SAVED_STORIES = "scripts/verification/fixtures/saved-readings";
function storyText(id: string): string {
  // His 29 Dec texts, word for word from the list.
  if (id.startsWith(LIST_STORY)) return listStoryText(fs.readFileSync(path.resolve(runFile.list), "utf8"), id.slice(LIST_STORY.length));
  const file = path.resolve(SAVED_STORIES, `${id}.json`);
  const story = fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")) as { story?: unknown }).story : undefined;
  if (typeof story !== "string" || !story.trim()) throw new Error(`no saved story text for ${id} (${SAVED_STORIES}/${id}.json)`);
  return story;
}

function actionWords(action: Action): string {
  if ("click" in action) return `click ${describe(action.click)}`;
  if ("clickIfShown" in action) return `click ${describe(action.clickIfShown)} if shown`;
  if ("waitForAny" in action) return `wait for any of ${action.waitForAny.targets.map(describe).join(", ")}`;
  if ("check" in action) return `tick ${describe(action.check)}`;
  if ("type" in action) return `type ${action.type.story ? `the saved ${action.type.story} story` : `${(action.type.text ?? "").length} characters`} into ${describe(action.type.into)}`;
  if ("waitFor" in action) return `wait for ${describe(action.waitFor)}`;
  if ("choose" in action) return `choose "${action.choose.option}" in ${describe(action.choose.from)}`;
  if ("download" in action) return `download ${action.download.name} with ${describe(action.download.button)}`;
  if ("reload" in action) return "reload";
  if ("answer" in action) return `answer page 1's questions (${action.answer.rules.length} rule(s))`;
  return `upload ${action.upload.files.length} file(s)${action.upload.button ? ` with ${describe(action.upload.button)}` : ""}`;
}

/**
 * The site's own "still working" lines (every "…" status the pages draw: Loading…, Saving…, Counting your deadline…, a file's
 * "uploading…", and the rest). The run of 30 Dec took pictures while they showed: the case page and Timeline as "Loading…", the
 * Documents page with all 8 files "uploading…", Count my deadline as "Counting your deadline…", a tab as "Checking your
 * sign-in…", so 20 lines could not be judged. A picture is taken once none is visible, or after SETTLE_SECONDS with the line
 * still showing named in the step's note: a page stuck on one is then the site's fault, seen. A document's "Not read yet" (the
 * Documents table's status cell) counts too: run 2b's Documents and Case file pictures came 4 and 19 s after the uploads, before
 * the reads finished; a later look showed every one "Text read".
 */
const BUSY_LINE = /^(Loading|Saving|Saving intake|Saving your review|Preparing|Preparing your case file|Uploading|Updating|Opening|Opening your case|Opening your cases|Opening your intake|Counting your deadline|Working out your deadlines|Checking your sign-in|Checking your session|Reading the text|Removing)…$|\buploading…$|(^|\t)Not read yet$/i;
const SETTLE_SECONDS = 90;
const PART_HEIGHT = 2400;
async function busyLines(page: Page): Promise<string[]> {
  const text = await page.evaluate(() => document.body.innerText).catch(() => "");
  return text.split("\n").map((line) => line.trim()).filter((line) => BUSY_LINE.test(line));
}
async function settle(page: Page): Promise<string> {
  const until = Date.now() + SETTLE_SECONDS * 1000;
  let busy = await busyLines(page);
  while (busy.length && Date.now() < until) { await page.waitForTimeout(500); busy = await busyLines(page); }
  return busy.length ? `still showing ${[...new Set(busy)].map((line) => `"${line}"`).join(", ")} after ${SETTLE_SECONDS} s` : "";
}

/** Does one action; a download returns the pictures it saved. */
async function act(page: Page, action: Action, outDir: string, base: string, root: Page | Locator = page): Promise<string[]> {
  if ("click" in action) { await locate(root, action.click).click(); return []; }
  if ("waitForAny" in action) {
    const ms = (action.waitForAny.timeoutSeconds ?? 60) * 1000;
    await Promise.any(action.waitForAny.targets.map((target) => locate(root, target).waitFor({ state: "visible", timeout: ms })));
    return [];
  }
  if ("clickIfShown" in action) {
    const target = locate(root, action.clickIfShown);
    if (await target.waitFor({ state: "visible", timeout: (action.clickIfShown.seconds ?? 5) * 1000 }).then(() => true, () => false)) await target.click();
    return [];
  }
  if ("check" in action) { await locate(root, action.check).check(); return []; }
  if ("type" in action) {
    const box = locate(root, action.type.into);
    if (action.type.ifShownSeconds !== undefined && !(await box.waitFor({ state: "visible", timeout: action.type.ifShownSeconds * 1000 }).then(() => true, () => false))) return [];
    await box.fill(action.type.text ?? storyText(action.type.story ?? ""));
    return [];
  }
  if ("waitFor" in action) { await locate(root, action.waitFor).waitFor({ state: "visible", timeout: (action.waitFor.timeoutSeconds ?? 60) * 1000 }); return []; }
  if ("reload" in action) { await page.reload({ waitUntil: "domcontentloaded" }); return []; }
  if ("answer" in action) {
    const SAVED = "[data-testid^=answer-saved-], [data-testid^=answer-unsure-]";
    for (let round = 0; round < (action.answer.rounds ?? 6); round += 1) {
      const rows = page.getByTestId("flow-question");
      const open: { id: string; first: string }[] = [];
      for (let i = 0; i < (await rows.count()); i += 1) {
        const row = rows.nth(i);
        if (!(await row.isVisible().catch(() => false)) || (await row.locator(SAVED).count())) continue;
        open.push({ id: (await row.getAttribute("data-question-id")) ?? "", first: ((await row.innerText().catch(() => "")).split("\n")[0] ?? "").trim() });
      }
      if (!open.length) return [];
      for (const question of open) {
        const rule = action.answer.rules.find((candidate) => new RegExp(candidate.when, "i").test(question.first));
        if (!rule) throw new Error(`page 1 asked "${question.first.slice(0, 160)}", which the run file does not answer`);
        const row = page.locator(`[data-testid="flow-question"][data-question-id="${question.id}"]`).first();
        for (const inner of rule.do) await act(page, inner, outDir, base, row);
        await row.locator(SAVED).first().waitFor({ state: "attached", timeout: 15_000 }).catch(() => {});
      }
    }
    return [];
  }
  if ("choose" in action) {
    const box = locate(root, action.choose.from);
    // A drop-down is chosen as a person does: into the box, the choice, then out of it. selectOption alone never focuses the
    // box (proven 30 Dec: only "change" fires, no focus, no blur), so a box that saves when it is left (ProvincePicker's
    // onBlur) never saved: L-1's Defendant 1 province stayed an open picker, and Form 7A said "Missing: the defendant's province".
    if (await box.evaluate((el) => el.tagName === "SELECT").catch(() => false)) {
      await box.focus();
      await box.selectOption({ label: action.choose.option });
      await box.blur();
      return [];
    }
    await box.click();
    await page.getByRole("option", { name: action.choose.option }).filter({ visible: true }).first().click();
    return [];
  }
  if ("download" in action) {
    const waiting = page.waitForEvent("download", { timeout: 120_000 });
    // A click that fails leaves this wait running; unhandled, its time-out 120 s later failed the whole test and lost the
    // report (run of 30 Dec: L-1's Form 1A button was not there, and the run died during M-1). The step still fails on the click.
    waiting.catch(() => {});
    await locate(root, action.download.button).click();
    const download = await waiting;
    const saved = path.join(outDir, `${base}-${action.download.name}${path.extname(download.suggestedFilename()) || ".pdf"}`);
    await download.saveAs(saved);
    if (!saved.toLowerCase().endsWith(".pdf")) return [path.basename(saved)];
    const read = await readPdf(new Uint8Array(fs.readFileSync(saved)));
    return [path.basename(saved), ...read.pages.map((jpg, n) => {
      const file = `${base}-${action.download.name}-p${n + 1}.jpg`;
      fs.writeFileSync(path.join(outDir, file), jpg);
      return file;
    })];
  }
  const paths = filesFor(action.upload.dir, action.upload.files);
  if (action.upload.button) {
    const chooser = page.waitForEvent("filechooser", { timeout: ACTION_WAIT_MS });
    chooser.catch(() => {}); // the same as the download's wait: never left unhandled when the click fails
    await locate(root, action.upload.button).click();
    await (await chooser).setFiles(paths);
    return [];
  }
  await locate(root, action.upload.into!).locator('input[type="file"]').first().setInputFiles(paths);
  return [];
}

interface StepRow { n: number; story: string; id: string; shows: string[]; look: string; shots: string[]; note: string; state: "TO JUDGE" | "FAIL (could not run)" | "NOT REACHED"; url: string; fullLoads: number; text: string }

const runPath = process.env.REGRESSION_RUN || "";
// The owner's run (ownerRun.ts), unless REGRESSION_RUN names another run file (JSON).
const wholeRun: RunFile = runPath && fs.existsSync(runPath) ? JSON.parse(fs.readFileSync(runPath, "utf8")) : OWNER_RUN;
// A shorter run (REGRESSION_STORIES, REGRESSION_NO_STRATEGY): the lines it leaves out are reported as NOT RUN with the reason.
const runFilter = runFilterFromEnv(process.env);
const runFile: RunFile = filterRun(wholeRun, runFilter);
const lines = runFile.list && fs.existsSync(path.resolve(runFile.list)) ? parseLineList(fs.readFileSync(path.resolve(runFile.list), "utf8")) : {};

test("regression lines, as the owner ran them", async ({ page }, info) => {
  const problems = runFileProblems(runFile, lines);
  if (problems.length) throw new Error(`the run file ${runPath || "ownerRun.ts"} cannot be run:\n${problems.join("\n")}`);
  if ((process.env.PLAYWRIGHT_BASE_URL || "").replace(/\/$/, "") !== SITE) throw new Error(`the regression run is for ${SITE} only`);
  const missing = runFile.stories.flatMap((story) => story.steps.flatMap((step) => step.actions.flatMap((action) =>
    "upload" in action ? filesFor(action.upload.dir, action.upload.files).filter((file) => !fs.existsSync(file)) : [])));
  if (missing.length) throw new Error(`files to upload are missing:\n${missing.join("\n")}`);
  test.setTimeout(stepCount(runFile) * 300_000 + 600_000);

  const outDir = process.env.REGRESSION_OUT || info.outputPath("regression");
  fs.mkdirSync(outDir, { recursive: true });
  await signIn(page);

  const rows: StepRow[] = [];
  let n = 0;
  let fullLoads = 0;
  page.on("load", () => { fullLoads += 1; });
  for (const story of runFile.stories) {
    let stopped = "";
    // The story's one page load. After it, only what is on the screen. (Its address is on the site; a CanLII one is refused.)
    refuseCanliiContent(new URL(story.start, SITE).href);
    await page.goto(story.start, { waitUntil: "domcontentloaded" });
    for (const step of story.steps) {
      n += 1;
      const base = `${String(n).padStart(3, "0")}-${step.id.replace(/[^A-Za-z0-9-]/g, "_")}`;
      const row: StepRow = { n, story: story.name, id: step.id, shows: step.shows, look: step.look ?? "", shots: [], note: "", state: "TO JUDGE", url: "", fullLoads: 0, text: "" };
      rows.push(row);
      if (stopped) { row.state = "NOT REACHED"; row.note = stopped; continue; }
      const loadsBefore = fullLoads;
      for (const [k, action] of step.actions.entries()) {
        try { row.shots.push(...(await act(page, action, outDir, base))); }
        catch (error) {
          row.state = "FAIL (could not run)";
          row.note = `action ${k + 1}, ${actionWords(action)}: ${String((error as Error).message).split("\n")[0].slice(0, 240)}`;
          stopped = `step ${step.id} could not run its action ${k + 1}`;
          break;
        }
      }
      if (!step.shotNow) {
        await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
        if (row.state === "TO JUDGE") { const stuck = await settle(page); if (stuck) row.note = stuck; }
      }
      row.fullLoads = fullLoads - loadsBefore;
      row.url = new URL(page.url()).pathname;
      for (const [kind, fullPage] of [["screen", false], ["page", true]] as const) {
        const file = `${base}-${kind}.jpg`;
        await page.screenshot({ path: path.join(outDir, file), fullPage, type: "jpeg", quality: 60 }).then(() => row.shots.unshift(file), () => {});
      }
      // A tall page also in parts of PART_HEIGHT, top to bottom: the run of 30 Dec's strategy and case pages were 6,700 to
      // 15,000 px tall and could not be read as one picture.
      const { width, height } = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight })).catch(() => ({ width: 0, height: 0 }));
      if (height > PART_HEIGHT * 1.25) {
        for (let top = 0, k = 1; top < height; top += PART_HEIGHT, k += 1) {
          const file = `${base}-page-part${k}.jpg`;
          await page.screenshot({ path: path.join(outDir, file), fullPage: true, clip: { x: 0, y: top, width, height: Math.min(PART_HEIGHT, height - top) }, type: "jpeg", quality: 60 }).then(() => row.shots.push(file), () => {});
        }
      }
      row.text = await page.evaluate(() => document.body.innerText).catch(() => "");
    }
  }

  const cell = (value: string) => value.replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ");
  const lineIds = Object.keys(lines);
  const lineRows = lineIds.map((id) => {
    const line = lines[id];
    const notRun = runFile.notRun?.[id];
    const steps = rows.filter((row) => row.shows.includes(id));
    const reached = steps.filter((row) => row.state === "TO JUDGE");
    const state = notRun ? `NOT RUN: ${notRun}` : !reached.length ? "NOT REACHED" : reached.length < steps.length ? "TO JUDGE (some steps not reached)" : "TO JUDGE";
    const where = steps.map((row) => `#${row.n} ${row.id}${row.look ? ` (${row.look})` : ""}${row.state === "TO JUDGE" ? "" : ` ${row.state}`}`).join("; ");
    return `| ${id} | ${cell(line.pass)} | ${cell(where) || "-"} | ${cell(state)} |`;
  });
  const report = [
    `# Regression run`,
    ``,
    `- Site: ${SITE}, commit ${process.env.REGRESSION_COMMIT || "(not given)"}`,
    `- Viewport: ${process.env.LIVE_VIEWPORT === "phone" ? "phone" : "desktop"}`,
    `- Run file: ${path.basename(runPath)} (lines from ${runFile.list})`,
    `- Lines: ${lineIds.length} (${Object.keys(runFile.notRun ?? {}).length} not run); steps: ${rows.length}`,
    `- Stories typed: ${runFile.stories.map((story) => `${story.name} (${story.textFrom})`).join("; ")}`,
    `- Filter: ${isWholeRun(runFilter) ? "none (the whole run)" : `stories ${runFilter.stories?.length ? runFilter.stories.join(", ") : "all"}; no case strategy for ${runFilter.noStrategy?.length ? runFilter.noStrategy.join(", ") : "none"}`}`,
    `- Spend: ${process.env.REGRESSION_SPEND || "not measured"}`,
    ``,
    `Every verdict is Lane B's, by eye, from the screenshots. "TO JUDGE" means the runner reached the line; it is not a pass.`,
    ``,
    `## Lines`,
    ``,
    `| Line | What must be visible | Steps (screenshots NNN-*) | Runner |`,
    `|---|---|---|---|`,
    ...lineRows,
    ``,
    `## Steps`,
    ``,
    `| # | Step | Shows | Files | Page | Runner |`,
    `|---|---|---|---|---|---|`,
    ...rows.map((row) => `| ${row.n} | ${row.story} ${row.id} | ${row.shows.join(", ") || "-"} | ${row.shots.join(", ")} | ${cell(`${row.url}${row.fullLoads ? `; ${row.fullLoads} full page load(s)` : ""}`)} | ${cell(`${row.state}${row.note ? `: ${row.note}` : ""}`)} |`),
    ``,
  ];
  fs.writeFileSync(path.join(outDir, "report.md"), report.join("\n"));
  fs.writeFileSync(path.join(outDir, "screens-regression.json"), JSON.stringify(rows.map((row) => ({ step: `${String(row.n).padStart(3, "0")}-${row.id}`, ...row })), null, 2));
});
