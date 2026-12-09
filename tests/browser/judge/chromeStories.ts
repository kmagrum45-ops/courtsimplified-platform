/**
 * THE JUDGE'S DRIVER (site owner, Round 22 Part A, 8 Dec 2026): the owner's Chrome script (chrome-check-6dec.md), run by a
 * browser the way he runs it in Chrome, so that page readers can judge each page as he does.
 *
 * What it does: one fresh staging account, signed up through the preview's own form, then the ten stories one after the
 * other in ONE tab (the owner's way: one tab, signed in, never signed out, each story a new intake). For each story: the
 * start questions as the script answers them, the story pasted, page 1's questions answered from the story only ("I'm
 * not sure" where it is silent), "Show me my case", page 2, "Open your case page", the Forms tab, Back, Forward, a
 * refresh; story C also changes the stage to "A trial is coming up" on the case page and goes Back twice to page 2.
 *
 * What it saves, for every row: the page's whole visible text (document.body.innerText, once the page has settled:
 * network idle and no "Reading your story" line) and the page cut into 1280 x 1000 slices with 100 px overlap (a
 * whole-page screenshot shrinks the words until they cannot be read). <out>/<story>/<nn>-<row>.txt and
 * <nn>-<row>-s<k>.png, an index.md per story naming each row, its address and its files, and debug/ shots of every
 * action. It never reads data-fact or any other tag to judge: the readers read what a person reads. Each reply of the AI
 * reading (/api/case/understand) is saved as debug/understand-<n>.json, with its kinds in order and its stated facts in
 * the index's notes (site owner, 8 Dec 2026), so a kind or a fact on a page can be traced to the reading.
 *
 * What failure it exists to catch: none by itself. It is the readers' eyes. A driver that answers differently from
 * the script, or captures a page before it settles, makes the readers judge a page the owner never saw.
 *
 * Run (from the repository root; never against production; the preview's gate value is read from .env.local inside the
 * script and never printed):
 *   npx tsx tests/browser/judge/chromeStories.ts <preview URL> <output folder> [story ids, e.g. 1,5,C]
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { chromium, type Locator, type Page } from "@playwright/test";
import { STORIES, type JudgeStory } from "./stories";

const BASE = (process.argv[2] ?? "").replace(/\/$/, "");
const OUT = process.argv[3] ?? "";
const ONLY = (process.argv[4] ?? "").split(",").map((s) => s.trim()).filter(Boolean);
if (!BASE || !OUT) throw new Error("usage: npx tsx tests/browser/judge/chromeStories.ts <preview URL> <output folder> [story ids]");
if (/courtsimplified\.(?:ca|com)\b/i.test(BASE) && !/vercel\.app/i.test(BASE)) throw new Error("refusing: the judge runs only on a preview (vercel.app)");

const ENV_FILE = process.env.JUDGE_ENV_FILE ?? "C:/Users/kmagr/courtsimplified/.env.local";
/** The preview's gate value, read here and only here; never printed, never written. */
function gateValue(): string {
  const env = fs.readFileSync(ENV_FILE, "utf8");
  const value = /^PREVIEW_SITE_ACCESS_PASSWORD=(.*)$/m.exec(env)?.[1]?.trim().replace(/^"|"$/g, "") ?? "";
  if (!value) throw new Error("no PREVIEW_SITE_ACCESS_PASSWORD in the env file");
  return value;
}

const VIEW = { width: 1280, height: 1000 };
const SLICE = 1000;
const STEP = 900;

type RowLog = { n: number; row: string; label: string; url: string; text: string; slices: string[]; note?: string };

class StoryRun {
  rows: RowLog[] = [];
  notes: string[] = [];
  /** The start questions the site asked (their data-question), for the check against the script's list. */
  asked = new Set<string>();
  n = 0;
  debugN = 0;
  dir: string;
  /**
   * The script's start questions against the site's (Chrome on #705: "Has anything been filed?" was never asked in stories
   * 1, Civil and Family; the served stories were asked one more, "Has anything else happened since you were served?").
   * Written as findings in the index, for the readers and the judge: a reader sees only pages, not the script.
   */
  scriptCheck() {
    const NAMES: Record<string, string> = { where: "Where are you with this?", started: "Did you start the case, or are you responding to it?", papers: "Which papers?", received: "What day did you get them?", filed: "Has anything been filed?", stage: "Which step? / Has anything else happened since you were served?", court: "Which court is it in?" };
    for (const q of this.story.scripted) if (!this.asked.has(q)) this.note(`SCRIPT CHECK: the script's start question "${NAMES[q] ?? q}" was never asked`);
    for (const q of this.asked) if (!this.story.scripted.includes(q)) this.note(`SCRIPT CHECK: a start question not in the script was asked: "${NAMES[q] ?? q}"`);
  }
  constructor(readonly page: Page, readonly story: JudgeStory) {
    this.dir = path.join(OUT, story.id);
    fs.mkdirSync(path.join(this.dir, "debug"), { recursive: true });
  }
  private readings = 0;
  /**
   * Each reply of the AI reading (/api/case/understand), saved whole in debug/ (not given to the readers), with its kinds
   * in order, its stated facts and its missing ids written to the index's notes. Site owner, 8 Dec 2026 (B0 answer 5): the
   * order of kinds must be visible, so the kind shown on every page can be traced to the reading that chose it.
   */
  recordReading(body: string) {
    this.readings += 1;
    fs.writeFileSync(path.join(this.dir, "debug", `understand-${this.readings}.json`), body);
    let parsed: unknown = null;
    try { parsed = JSON.parse(body); } catch { this.note(`reading ${this.readings}: reply was not JSON (${body.length} characters)`); return; }
    // The first object holding the key, searched breadth first (the reply nests the reading under its own keys).
    const found = (key: string): unknown => {
      const queue: unknown[] = [parsed];
      while (queue.length) {
        const item = queue.shift();
        if (!item || typeof item !== "object") continue;
        if (key in (item as Record<string, unknown>)) return (item as Record<string, unknown>)[key];
        queue.push(...Object.values(item as Record<string, unknown>));
      }
      return undefined;
    };
    const stated = found("stated");
    const facts = Array.isArray(stated) ? stated.map((entry) => `${(entry as { fact?: string }).fact}=${JSON.stringify((entry as { value?: string }).value)}`).join("; ") : "none";
    this.note(`reading ${this.readings} (debug/understand-${this.readings}.json): kinds in order ${JSON.stringify(found("kinds") ?? null)}; stated: ${facts}; missing: ${JSON.stringify(found("missing") ?? null)}`);
  }
  note(line: string) {
    this.notes.push(line);
    console.log(`[${this.story.id}] ${line}`);
  }
  /** A small shot of the page after an action, for finding where a driver went wrong (not given to the readers). */
  async debug(what: string) {
    this.debugN += 1;
    const file = path.join(this.dir, "debug", `${String(this.debugN).padStart(3, "0")}-${what.replace(/[^a-z0-9]+/gi, "-").slice(0, 60)}.jpg`);
    await this.page.screenshot({ path: file, type: "jpeg", quality: 40 }).catch(() => {});
  }
  /** One row: settle, then the visible text and the slices. `row` is the owner's row name (Page 1, Page 2, ...). */
  async capture(row: string, label: string, note?: string) {
    await settle(this.page);
    this.n += 1;
    const base = `${String(this.n).padStart(2, "0")}-${label}`;
    const text = await this.page.evaluate(() => document.body.innerText).catch(() => "");
    fs.writeFileSync(path.join(this.dir, `${base}.txt`), `URL: ${this.page.url().replace(BASE, "")}\nROW: ${row}\n\n${text}`);
    const height = await this.page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)).catch(() => VIEW.height);
    const slices: string[] = [];
    for (let y = 0, k = 1; y < height; y += STEP, k += 1) {
      const file = `${base}-s${k}.png`;
      await this.page.screenshot({ path: path.join(this.dir, file), fullPage: true, clip: { x: 0, y, width: VIEW.width, height: Math.min(SLICE, height - y) } }).catch(() => {});
      slices.push(file);
      if (y + SLICE >= height) break;
    }
    this.rows.push({ n: this.n, row, label, url: this.page.url().replace(BASE, ""), text: `${base}.txt`, slices, note });
    this.note(`captured ${row} (${label}) at ${this.page.url().replace(BASE, "")}: ${text.length} characters, ${slices.length} slices`);
  }
  writeIndex() {
    const lines = [
      `# Story ${this.story.id}: ${this.story.name}`, "",
      `Court: ${this.story.court}. City: ${this.story.city}.`, "",
      "## Rows", "", "| # | Row | Capture | Address | Text | Slices | Note |", "|---|---|---|---|---|---|---|",
      ...this.rows.map((r) => `| ${r.n} | ${r.row} | ${r.label} | ${r.url} | ${r.text} | ${r.slices.length} (${r.slices[0] ?? "-"} ...) | ${r.note ?? ""} |`),
      "", "## What the driver did", "", ...this.notes.map((l) => `- ${l}`), "",
      ...(this.story.expected?.length ? ["## What PASS needs (mark each met / not met, with the quoted words)", "", ...this.story.expected.map((e) => `- ${e}`), ""] : []),
    ];
    fs.writeFileSync(path.join(this.dir, "index.md"), lines.join("\n"));
  }
}

const isVisible = (loc: Locator) => loc.first().isVisible().catch(() => false);

/** The page has settled: network idle, and no "Reading your story" / "reading" progress line on the screen. */
async function settle(page: Page) {
  await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});
  const busy = page.locator('[data-testid="read-progress"], [data-testid="stage-reading-story"], [role="status"]:has-text("Reading your story")');
  for (let i = 0; i < 120 && (await isVisible(busy)); i += 1) await page.waitForTimeout(1_000);
  await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});
  await page.waitForTimeout(1_500);
}

async function signUp(page: Page): Promise<string> {
  const email = `courtsimplified.harness+judge.${Date.now()}.${crypto.randomBytes(4).toString("hex")}@example.test`;
  const password = `${crypto.randomBytes(18).toString("base64url")}Aa1!`;
  await page.goto("/login");
  await page.getByRole("button", { name: "Create Account", exact: true }).click();
  await page.locator("input[type=email]").fill(email);
  await page.locator("input[type=password]").fill(password);
  await page.getByRole("button", { name: "Create Secure Account" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/login"), { timeout: 60_000 });
  return email;
}

/** The start questions, answered as the script says, by their visible words. Returns when none is shown. */
async function answerStart(run: StoryRun) {
  const { page, story } = run;
  const gate = page.getByTestId("situation-questions");
  for (let turn = 0; turn < 12; turn += 1) {
    if (!(await isVisible(gate))) return;
    const question = (await gate.first().getAttribute("data-question").catch(() => null)) ?? "";
    const heading = ((await gate.first().locator("h2").first().innerText().catch(() => "")) || "").trim();
    const pick = async (words: RegExp | undefined, fallback: RegExp) => {
      const options = gate.first().locator('[data-testid="situation-option"], [data-testid="situation-paper"]');
      const all = await options.allInnerTexts();
      let at = words ? all.findIndex((t) => words.test(t.trim())) : -1;
      // A scripted answer that is not offered stops the story: falling back to "I'm not sure" answered differently from the
      // script without saying so (the first run of 8 Dec 2026, the papers of stories 5, 17, 24 and 14).
      if (words && at < 0) throw new Error(`start question "${heading}": the script's answer ${words} is not offered (${all.map((t) => t.trim().split("\n")[0].slice(0, 50)).join(" | ")})`);
      if (at < 0) at = all.findIndex((t) => fallback.test(t.trim()));
      if (at < 0) throw new Error(`start question "${heading}": no option matches (${all.map((t) => t.trim().slice(0, 50)).join(" | ")})`);
      run.note(`start question "${heading}" -> "${all[at].trim().split("\n")[0].slice(0, 90)}"`);
      // A person clicks where the button IS when they aim (Chrome on #705, story 1: "my first click on the start question
      // landed on a different choice after the page moved"). Playwright waits for a still button, so it never mis-clicks;
      // instead the button's place is measured from the moment it is shown for 3 s, and any move is written down.
      const target = options.nth(at);
      const places: { ms: number; y: number }[] = [];
      const started = Date.now();
      for (let i = 0; i < 12; i += 1) {
        const box = await target.boundingBox().catch(() => null);
        if (box) places.push({ ms: Date.now() - started, y: Math.round(box.y) });
        await page.waitForTimeout(250);
      }
      const ys = places.map((p) => p.y);
      if (ys.length && Math.max(...ys) - Math.min(...ys) > 4) {
        run.note(`LAYOUT SHIFT: on "${heading}", the button "${all[at].trim().split("\n")[0].slice(0, 60)}" moved ${Math.max(...ys) - Math.min(...ys)} px within 3 s of being shown (${places.map((p) => `${p.ms} ms: y=${p.y}`).join(", ")}); a click aimed at it as it appeared would land elsewhere`);
        await run.debug(`layout-shift-${question}`);
      }
      await target.click();
    };
    const NOT_SURE = /^I'm not sure/;
    run.asked.add(question);
    if (question === "where") await pick(story.start.where, /^$/);
    else if (question === "started") await pick(story.start.started, /^I started it$/);
    else if (question === "papers") await pick(story.start.papers, NOT_SURE);
    else if (question === "received") {
      if (!story.start.received || story.start.received === "unknown") {
        run.note(`start question "${heading}" -> "I don't know the date"`);
        await gate.getByTestId("situation-date-unknown").click();
      } else {
        run.note(`start question "${heading}" -> typed "${story.start.received}"`);
        await gate.getByTestId("situation-date-input").fill(story.start.received);
        await gate.getByTestId("situation-date-save").click();
      }
    } else if (question === "filed") await pick(story.start.filed, /^No, nothing yet$/);
    else if (question === "court") {
      const option = gate.first().locator(`[data-testid="situation-option"][data-value="${story.court}"]`);
      run.note(`start question "${heading}" -> ${story.court}`);
      await option.click();
    } else if (question === "stage") await pick(story.start.stage, NOT_SURE);
    else throw new Error(`unknown start question ${question}: "${heading}"`);
    await run.debug(`start-${question}`);
    for (let i = 0; i < 30; i += 1) {
      await page.waitForTimeout(500);
      const now = (await isVisible(gate)) ? await gate.first().getAttribute("data-question").catch(() => null) : "done";
      if (now !== question) break;
    }
  }
}

/** "Before you start": ticked and continued with the owner's OK. */
async function passNotice(run: StoryRun) {
  const { page } = run;
  const box = page.getByTestId("acknowledgement-checkbox");
  if (!(await isVisible(box))) return false;
  await run.capture("Page 1", "notice", "the \"Before you start\" notice, before it was ticked");
  await box.first().check().catch(() => box.first().click());
  await page.getByTestId("acknowledgement-continue").first().click();
  run.note("\"Before you start\" ticked and continued (owner's OK)");
  await page.waitForTimeout(1_500);
  return true;
}

/** Small Claims page 1's questions: every open one answered from the story, the key, or "I'm not sure". */
async function answerQuestions(run: StoryRun) {
  const { page, story } = run;
  // The parties: the other side the story names, offered "From your story": Yes (the owner's way). Your own party: a person.
  const ownKind = page.locator('[data-testid="parties-party"][data-party="you"] [data-testid="parties-kind-person"]');
  if (await isVisible(ownKind)) { await ownKind.first().click(); run.note("your own party: \"A person\""); await page.waitForTimeout(800); }
  for (let i = 0; i < 4; i += 1) {
    const yes = page.locator('[data-testid="parties-party"]:not([data-party="you"]) [data-testid="parties-offer-yes"]');
    if (!(await isVisible(yes))) break;
    const what = (await page.locator('[data-testid="parties-party"]:not([data-party="you"]) [data-testid="parties-offer-yes-what"]').first().innerText().catch(() => "")).trim();
    await yes.first().click();
    run.note(`the other party offered "${what}": Yes`);
    await page.waitForTimeout(1_200);
  }
  const answered = new Set<string>();
  for (let round = 0; round < 6; round += 1) {
    const open = await page.getByTestId("flow-question").evaluateAll((rows) => rows
      .filter((row) => !row.querySelector('[data-testid^="answer-saved-"], [data-testid^="answer-unsure-"], [data-testid^="flow-answer-chosen-"]'))
      .map((row) => ({ field: row.getAttribute("data-question-id") ?? "", text: ((row as HTMLElement).innerText ?? "").split("\n")[0], select: Boolean(row.querySelector("select")), own: Boolean(row.querySelector('[data-testid^="own-claim-"]')) })));
    const fresh = open.filter((q) => !answered.has(q.field));
    for (const q of open.filter((q) => answered.has(q.field))) run.note(`page 1 still shows "${q.text.slice(0, 100)}" open after it was answered`);
    if (!fresh.length) break;
    for (const q of fresh) {
      answered.add(q.field);
      const unsure = async (why: string) => {
        const button = page.getByTestId(q.own ? "own-claim-unsure" : `flow-unsure-${q.field}`);
        await button.first().click().catch(() => {});
        run.note(`page 1 "${q.text.slice(0, 110)}" -> I'm not sure (${why})`);
      };
      if (q.own) { await unsure("the story does not say"); continue; }
      const box = page.getByTestId(`flow-answer-${q.field}`).first();
      const typed = story.typed?.find((t) => t.question.test(q.text));
      // The page's own offer of the story's words ("From your story: '...' Use these words"): taken, as a person answering
      // from the story takes it (and recorded, so the reader sees the question was asked with an offer, not blank).
      const useOffer = page.getByTestId(`flow-use-offer-${q.field}`);
      if (await isVisible(useOffer)) {
        const offered = ((await page.getByTestId(`flow-offer-${q.field}`).first().innerText().catch(() => "")) || "").replace(/\s+/g, " ").slice(0, 200);
        await useOffer.first().click();
        run.note(`page 1 "${q.text.slice(0, 110)}" -> the page's offer taken: "${offered}"`);
        await page.waitForTimeout(700);
        continue;
      }
      if (q.select) {
        const options = await box.locator("option").evaluateAll((os) => (os as HTMLOptionElement[]).map((o) => ({ value: o.value, label: (o.textContent ?? "").trim() })).filter((o) => o.value));
        // The kind by its question's words only (a court office list is long too, and is not the kind).
        const isKind = /kind of (?:dispute|claim)|what kind/i.test(q.text);
        let choice = isKind && story.kind ? options.find((o) => story.kind!.test(o.label)) : undefined;
        const chosenRule = !isKind ? story.choose?.find((c) => c.question.test(q.text)) : undefined;
        if (chosenRule) choice = options.find((o) => chosenRule.option.test(o.label));
        if (isKind && story.kind && !choice && (await isVisible(page.getByTestId("flow-kinds-show-all")))) {
          await page.getByTestId("flow-kinds-show-all").first().click();
          await page.waitForTimeout(600);
          const all = await box.locator("option").evaluateAll((os) => (os as HTMLOptionElement[]).map((o) => ({ value: o.value, label: (o.textContent ?? "").trim() })).filter((o) => o.value));
          choice = all.find((o) => story.kind!.test(o.label));
          if (choice) run.note("the kind was behind \"Show all kinds of claim\"");
        }
        if (choice) {
          await box.selectOption(choice.value);
          run.note(`page 1 "${q.text.slice(0, 110)}" -> chose "${choice.label}" (offered: ${options.map((o) => o.label).join(" | ").slice(0, 400)})`);
        } else await unsure(isKind ? `the kinds offered: ${options.map((o) => o.label).join(" | ").slice(0, 400)}` : "the story does not say");
      } else if (typed) {
        await box.click();
        await page.keyboard.type(typed.answer);
        await box.press("Tab");
        run.note(`page 1 "${q.text.slice(0, 110)}" -> typed "${typed.answer}" (from the story)`);
      } else await unsure("the story does not say");
      await page.waitForTimeout(700);
    }
    await page.waitForTimeout(1_500);
    await page.waitForLoadState("networkidle", { timeout: 20_000 }).catch(() => {});
  }
}

/** Small Claims: page 1 (start questions, story, questions) to page 2. */
async function smallClaimsToPageTwo(run: StoryRun) {
  const { page, story } = run;
  await page.goto(`/?path=${story.court}`);
  await page.getByTestId("court-path-location-gate-ready").or(page.getByTestId("situation-questions")).first().waitFor({ timeout: 60_000 });
  if (await isVisible(page.getByTestId("unsaved-case-discard"))) run.note("an \"unsaved case\" box was shown at the start");
  await answerStart(run);
  await page.getByLabel("City or municipality").fill(story.city);
  await page.getByLabel(/story|what happened/i).first().fill(story.story);
  await run.debug("story-typed");
  await page.getByTestId("read-story").click();
  await page.waitForTimeout(1_500);
  await passNotice(run);
  // A start question shown only after Continue (none in the script; answered from the story).
  await answerStart(run);
  const questions = page.getByTestId("case-questions");
  const card = page.getByTestId("case-understanding");
  const suggestion = page.getByTestId("court-path-suggestion").or(page.getByTestId("court-path-several-matters")).or(page.getByTestId("court-path-out-of-scope"));
  await questions.or(card).or(suggestion).first().waitFor({ timeout: 240_000 }).catch(() => run.note("nothing appeared within 240 s of Continue"));
  await settle(page);
  if (await isVisible(card)) {
    await run.capture("Page 1", "reading-card");
    await page.getByTestId("case-understanding-continue-chosen").or(page.getByTestId("case-understanding-continue-suggested")).first().click();
    run.note("the reading card: continued in the court chosen");
  }
  if (await isVisible(page.getByTestId("court-path-suggestion-keep"))) {
    await run.capture("Page 1", "court-suggestion");
    await page.getByTestId("court-path-suggestion-keep").click();
    run.note(`a court suggestion: kept ${story.court}`);
  }
  await questions.first().waitFor({ timeout: 120_000 });
  await settle(page);
  await run.capture("Page 1", "questions");
  await answerQuestions(run);
  await settle(page);
  await run.capture("Page 1", "questions-answered");
  const show = page.getByTestId("show-my-case-confirm");
  if (await show.first().isDisabled().catch(() => true)) {
    const waits = (await page.getByTestId("show-my-case-waits").innerText().catch(() => "")).trim();
    run.note(`"Show me my case" could not be pressed: ${waits}`);
    throw new Error(`"Show me my case" disabled: ${waits}`);
  }
  await show.first().click();
  run.note("\"Show me my case\" pressed");
  await page.getByTestId("sc-results").waitFor({ timeout: 300_000 });
  await settle(page);
  await run.capture("Page 2", "page2");
  // Not pressed by default: the script does not press it, and pressing it saves the step (the smoke run of 8 Dec showed the
  // forms page and the case page then read differently from the owner's). JUDGE_COUNT_DEADLINE=1 presses it, as a variant.
  const count = page.getByRole("button", { name: "Count my deadline" });
  if (await isVisible(count)) run.note("page 2 shows \"Count my deadline\" (not pressed: the script does not press it)");
  if (process.env.JUDGE_COUNT_DEADLINE === "1" && (await isVisible(count))) {
    await count.first().click();
    run.note("page 2: \"Count my deadline\" pressed (to see the last day, as a person would)");
    await run.capture("Page 2", "page2-deadline-counted");
  }
  // The filled Form 7A, opened as a person opens it (its summary "Form 7A, filled in from your case"), and captured as its
  // own row: the court location's name and address boxes and the Claim No. are read there (story B0, owner 8 Dec 2026).
  if (run.story.form7aView) {
    const summary = page.locator("details summary").filter({ hasText: /Form 7A, filled in from your case/i }).filter({ visible: true });
    if (await isVisible(summary)) {
      await summary.first().click();
      await page.waitForTimeout(1_500);
      await run.capture("Form 7A view", "form7a-view", "page 2's \"Form 7A, filled in from your case\" opened; read the court location name and address boxes and the Claim No. box");
      const form = summary.first().locator("xpath=..");
      fs.writeFileSync(path.join(run.dir, "form7a-view-only.txt"), (await form.innerText().catch(() => "")) + "\n");
      run.note("the opened Form 7A's own text is also in form7a-view-only.txt");
    } else run.note("page 2 has no \"Form 7A, filled in from your case\" to open");
  }
}

/** Civil and Family: the reading card on page 1, then the builder's own questions and review, to the next-step page. */
async function otherCourtToPageTwo(run: StoryRun) {
  const { page, story } = run;
  await page.goto(`/?path=${story.court}`);
  // Civil and Family ask the start questions first, before the story box is drawn (the first run of 8 Dec 2026 waited for
  // the box and stopped).
  await page.getByTestId("court-path-location-gate-ready").or(page.getByTestId("situation-questions")).first().waitFor({ timeout: 60_000 });
  await answerStart(run);
  await page.getByTestId("court-path-location-gate-ready").waitFor({ timeout: 60_000 });
  await page.getByLabel("City or municipality").fill(story.city);
  await page.getByLabel(/story|what happened/i).first().fill(story.story);
  await page.getByTestId("read-story").click();
  await page.waitForTimeout(1_500);
  await passNotice(run);
  const card = page.getByTestId("case-understanding");
  const keep = page.getByTestId("court-path-suggestion-keep");
  await card.or(keep).first().waitFor({ timeout: 240_000 }).catch(() => run.note("no reading card within 240 s"));
  await settle(page);
  if (await isVisible(keep)) {
    await run.capture("Page 1", "court-suggestion");
    await keep.first().click();
    run.note(`a court suggestion: kept ${story.court}`);
  } else {
    await run.capture("Page 1", "reading-card");
    await page.getByTestId("case-understanding-continue-chosen").or(page.getByTestId("case-understanding-continue-suggested")).first().click();
    run.note("the reading card: continued in the court chosen");
  }
  await page.waitForURL(/\/builder/, { timeout: 120_000 });
  let lastState = "";
  let same = 0;
  let reviewCaptured = false;
  let questionsCaptured = false;
  let doneCaptured = false;
  let reviewConfirmed = false;
  for (let step = 0; step < 200; step += 1) {
    await page.waitForTimeout(1_200);
    await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});
    if (await isVisible(page.getByTestId("completed-case-overview"))) break;
    const state = await page.evaluate(() => document.body.innerText.length + ":" + (document.querySelector('[data-testid="guided-form-question"]')?.getAttribute("data-key") ?? "") + ":" + (document.querySelector('[data-testid="intake-review"]')?.getAttribute("data-phase") ?? ""));
    same = state === lastState ? same + 1 : 0;
    lastState = state;
    // "Working out your next step ... This usually takes one to three minutes": waited for, as a person waits (the second
    // run of 8 Dec 2026 called it stuck after 30 s).
    if (await isVisible(page.getByText(/Working out your next step/i).filter({ visible: true }))) { same = 0; await page.waitForTimeout(3_000); continue; }
    if (same > 25) { await run.debug("stuck"); throw new Error("the Civil/Family intake did not move on for 30 s"); }
    if (await isVisible(page.getByTestId("acknowledgement-checkbox"))) { await passNotice(run); continue; }
    if (await isVisible(page.getByTestId("situation-questions"))) { await answerStart(run); continue; }
    const province = page.getByLabel("Province or territory");
    const gateGo = page.getByRole("button", { name: /^Continue with (?:Civil|Family) questions$/ });
    if ((await isVisible(gateGo)) && (await gateGo.first().isEnabled().catch(() => false))) {
      if (await isVisible(province)) await province.first().selectOption("Ontario").catch(() => {});
      const city = page.getByLabel("City or municipality");
      if ((await isVisible(city)) && !(await city.first().inputValue().catch(() => ""))) await city.first().fill(story.city);
      await gateGo.first().click();
      run.note("the builder's location gate: Continue");
      await run.debug("location-gate");
      continue;
    }
    // The review ("Review your initial case information") comes first: the guided form's last button stays on the page
    // behind it, and the first run of 8 Dec 2026 pressed that button again and again instead (the phase attribute was read
    // from a different element). The review is known by its own visible Continue.
    const confirm = page.getByTestId("intake-confirm").filter({ visible: true });
    if (await isVisible(confirm)) {
      if (!reviewCaptured) { await run.capture("Page 1", "review"); reviewCaptured = true; }
      const offerYes = page.locator('[data-testid="review-offer-choices"] [data-use-suggestion]').filter({ visible: true });
      if (await isVisible(offerYes)) {
        const what = ((await offerYes.first().locator("xpath=ancestor::*[@data-testid='review-offer-choices']/..").innerText().catch(() => "")) || "").replace(/\s+/g, " ").slice(0, 200);
        await offerYes.first().click();
        run.note(`review: an offer from the story: Yes ("${what}")`);
        continue;
      }
      const ownKind = page.locator('[data-testid="parties-party"][data-party="you"] [data-testid="parties-kind-person"]').filter({ visible: true });
      if (await isVisible(ownKind)) { await ownKind.first().click(); run.note("review: your own party: \"A person\""); continue; }
      const tick = page.getByTestId("intake-review-acknowledgement").filter({ visible: true });
      if ((await isVisible(tick)) && !(await tick.first().isChecked().catch(() => true))) { await tick.first().check(); run.note("review: acknowledgement ticked"); continue; }
      if (await confirm.first().isEnabled().catch(() => false)) {
        await run.capture("Page 1", "review-before-continue");
        await confirm.first().click();
        reviewConfirmed = true;
        run.note("review: Continue");
        await page.waitForTimeout(3_000);
        continue;
      }
      const needs = ((await page.getByTestId("intake-confirm-needs").first().innerText().catch(() => "")) || "").trim();
      run.note(`review: Continue cannot be pressed yet: ${needs}`);
    }
    const fromStory = page.getByTestId("guided-form-from-story-yes");
    const question = page.getByTestId("guided-form-question");
    if (await isVisible(question)) {
      if (!questionsCaptured) { await run.capture("Page 1", "builder-questions"); questionsCaptured = true; }
      const key = (await question.first().getAttribute("data-key").catch(() => "")) ?? "";
      const words = ((await question.first().innerText().catch(() => "")) || "").replace(/\s+/g, " ").slice(0, 160);
      if (await isVisible(fromStory)) {
        await fromStory.first().click();
        run.note(`question "${key}" offered from the story: Yes ("${words}")`);
      } else if (key === "facts") {
        const box = question.first().getByRole("textbox");
        if (!(await box.first().inputValue().catch(() => ""))) await box.first().fill(story.story);
        await question.getByTestId("guided-form-next").first().click();
        run.note("question \"facts\": the story");
      } else {
        await question.getByTestId("guided-form-skip").first().click();
        run.note(`question "${key}" -> Skip, I'm not sure ("${words}")`);
      }
      await run.debug(`guided-${key}`);
      continue;
    }
    const done = page.getByTestId("guided-form-done").filter({ visible: true });
    if (!reviewConfirmed && (await isVisible(done)) && (await done.first().isEnabled().catch(() => false))) {
      if (!doneCaptured) { await run.capture("Page 1", "builder-questions-done"); doneCaptured = true; }
      await done.first().click();
      run.note("\"nothing left to ask\": pressed its button");
      continue;
    }
    const phase = (await page.locator('[data-testid="intake-review"]').filter({ visible: true }).first().getAttribute("data-phase").catch(() => null)) ?? "";
    const next = page.getByRole("button", { name: /^(?:Continue to your next steps|Show my next step)$/ });
    if ((await isVisible(next)) && (await next.first().isEnabled().catch(() => false))) {
      await next.first().click();
      run.note(`pressed "${(await next.first().innerText().catch(() => "")).trim()}"`);
      await run.debug("next-steps");
      continue;
    }
    const startReview = page.getByTestId("intake-start-review");
    if (phase === "collecting" && (await isVisible(startReview))) { await startReview.first().click(); run.note("pressed the review button"); continue; }
  }
  await page.getByTestId("completed-case-overview").waitFor({ timeout: 300_000 });
  await settle(page);
  await run.capture("Page 2", "page2");
}

/** The case page from page 2: "Open your case page", as the owner opened it. */
async function openCasePage(run: StoryRun, caseId: string) {
  const { page } = run;
  const link = page.getByRole("link", { name: /Open your case page/i }).or(page.getByRole("button", { name: /Open your case page/i }));
  if (await isVisible(link)) { await link.first().click(); run.note("page 2: \"Open your case page\" pressed"); }
  else { run.note("page 2 has no \"Open your case page\": the case page opened by its address"); await page.goto(`/cases/${caseId}`); }
  await page.waitForURL(/\/cases\/[^/]+$/, { timeout: 60_000 }).catch(() => {});
  await page.getByTestId("case-file").or(page.getByTestId("case-review")).first().waitFor({ timeout: 90_000 }).catch(() => run.note("the case page's case file did not show in 90 s"));
}

async function openFormsTab(run: StoryRun, caseId: string) {
  const { page } = run;
  const tab = page.locator(`a[href$="/cases/${caseId}/forms"]`).filter({ visible: true });
  if (await isVisible(tab)) { await tab.first().click(); run.note("the case's Forms tab pressed"); }
  else { run.note("no Forms tab link seen: the forms page opened by its address"); await page.goto(`/cases/${caseId}/forms`); }
  await page.waitForURL(/\/forms$/, { timeout: 60_000 }).catch(() => {});
  await page.getByText(/Forms for your next step|official forms/i).first().waitFor({ timeout: 60_000 }).catch(() => {});
}

/** Story C: "Where your case is -> Change this" -> "A trial is coming up" -> "Use this", then Yes on a suggested step. */
async function switchToTrial(run: StoryRun) {
  const { page } = run;
  const change = page.getByTestId("stage-confirmed").getByRole("button", { name: "Change this" });
  if (!(await isVisible(change))) { run.note("story C: no \"Change this\" under \"Where your case is\" on the case page"); return; }
  await change.first().click();
  const select = page.getByTestId("stage-select").first();
  await select.waitFor({ timeout: 15_000 });
  const options = await select.locator("option").evaluateAll((os) => (os as HTMLOptionElement[]).map((o) => ({ value: o.value, label: (o.textContent ?? "").trim() })));
  const trial = options.find((o) => /^A trial is coming up$/i.test(o.label)) ?? options.find((o) => /trial/i.test(o.label));
  if (!trial) throw new Error(`story C: no trial choice (${options.map((o) => o.label).join(" | ")})`);
  await select.selectOption(trial.value);
  await page.getByTestId("stage-confirm").first().click();
  run.note(`story C: "Change this" -> "${trial.label}" -> "Use this"`);
  await settle(page);
  await run.capture("Case page", "case-after-change");
  // A suggested step offered after the change ("Suggested step: I have a trial date ..."): Yes, as the owner pressed it.
  // The innermost box holding both the words "Suggested step: ... trial ..." and a Yes button (the first run of 8 Dec 2026
  // looked for the words in the Yes button's nearest box only, missed them, and never pressed Yes).
  const box = page.locator("section, div").filter({ hasText: /Suggested step:[^\n]*trial/i }).filter({ has: page.getByRole("button", { name: "Yes", exact: true }) }).last();
  if (await isVisible(box)) {
    const words = ((await box.innerText().catch(() => "")) || "").replace(/\s+/g, " ").slice(0, 200);
    await box.getByRole("button", { name: "Yes", exact: true }).first().click();
    run.note(`story C: Yes on "${words}"`);
    await settle(page);
    await run.capture("Case page", "case-after-yes");
  } else run.note("story C: no \"Suggested step\" about the trial offered after the change");
}

async function runStory(run: StoryRun) {
  const { page, story } = run;
  if (story.court === "small-claims") await smallClaimsToPageTwo(run);
  else await otherCourtToPageTwo(run);
  const pageTwo = new URL(page.url());
  const caseId = pageTwo.searchParams.get("caseId") ?? pageTwo.searchParams.get("intake") ?? "";
  if (!caseId) throw new Error(`no case id in page 2's address ${pageTwo.pathname}${pageTwo.search}`);
  run.note(`page 2's address: ${pageTwo.pathname}${pageTwo.search}`);
  run.scriptCheck();
  await openCasePage(run, caseId);
  await run.capture("Case page", "case");
  if (story.switchToTrial) await switchToTrial(run);
  await openFormsTab(run, caseId);
  await run.capture("Forms page", "forms");
  await page.goBack();
  await page.getByTestId("case-file").or(page.getByTestId("case-review")).first().waitFor({ timeout: 90_000 }).catch(() => {});
  await run.capture("After Back", "after-back");
  await page.goForward();
  await page.waitForURL(/\/forms$/, { timeout: 60_000 }).catch(() => run.note("Forward did not return to the forms page"));
  await page.reload();
  await page.getByText(/Forms for your next step|official forms/i).first().waitFor({ timeout: 60_000 }).catch(() => {});
  await run.capture("After a refresh", "after-refresh");
  if (story.switchToTrial) {
    await page.goBack();
    await page.waitForTimeout(1_500);
    await page.goBack();
    await page.waitForURL(/\/builder/, { timeout: 60_000 }).catch(() => run.note("Back twice did not reach page 2"));
    await page.getByTestId("sc-results").waitFor({ timeout: 120_000 }).catch(() => {});
    await run.capture("Page 2 after the change", "page2-after-change-back");
    await page.reload();
    await page.getByTestId("sc-results").waitFor({ timeout: 120_000 }).catch(() => {});
    await run.capture("Page 2 after the change", "page2-after-change-refresh");
    // The person looks for a way to change the step from page 2: the "Change" on the line at the top (Chrome on #705: it
    // goes back to the start questions, not the stage choice). Pressed last, and only captured: nothing is answered.
    const change = page.getByTestId("situation-change").filter({ visible: true });
    if (await isVisible(change)) {
      await change.first().click();
      await page.waitForTimeout(2_000);
      await run.capture("Page 2: the header's Change", "page2-header-change", "the person pressed \"Change\" on the line at the top of page 2, looking for where to change the step; nothing was answered after it");
    } else run.note("page 2 after the change: no \"Change\" on the line at the top");
  }
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const context = await browser.newContext({ baseURL: BASE, viewport: VIEW });
  await context.addCookies([{ name: "cs_site_access", value: gateValue(), domain: new URL(BASE).hostname, path: "/", httpOnly: true, secure: true, sameSite: "Lax" }]);
  const page = await context.newPage();
  page.setDefaultTimeout(45_000);
  const consoleErrors: string[] = [];
  page.on("pageerror", (e) => consoleErrors.push(`unhandled: ${e.message.slice(0, 200)}`));
  page.on("dialog", (d) => { consoleErrors.push(`dialog: ${d.type()} "${d.message().slice(0, 120)}"`); void d.accept(); });
  const email = await signUp(page);
  console.log(`signed up a fresh staging account: ${email}`);
  const summary: string[] = [`Preview: ${BASE}`, `Account left on staging: ${email}`, `Started: ${new Date().toISOString()}`, ""];
  // The reading's replies go to the story being run (B0 answer 5).
  let current: StoryRun | null = null;
  page.on("response", (response) => {
    if (new URL(response.url()).pathname !== "/api/case/understand") return;
    const run = current;
    void response.text().then((body) => run?.recordReading(body)).catch((error) => run?.note(`reading reply not read: ${String(error).slice(0, 120)}`));
  });
  for (const story of STORIES.filter((s) => !ONLY.length || ONLY.includes(s.id))) {
    const run = new StoryRun(page, story);
    current = run;
    const started = Date.now();
    try {
      await runStory(run);
      summary.push(`- story ${story.id}: ${run.rows.length} rows captured in ${Math.round((Date.now() - started) / 1000)} s`);
    } catch (error) {
      const message = String((error as Error).message ?? error).split("\n")[0].slice(0, 300);
      run.note(`STOPPED: ${message}`);
      await run.debug("stopped");
      await run.capture("Stopped", "stopped", message).catch(() => {});
      summary.push(`- story ${story.id}: STOPPED after ${run.rows.length} rows: ${message}`);
    }
    if (consoleErrors.length) run.note(`page errors or dialogs: ${consoleErrors.splice(0).join(" / ")}`);
    run.writeIndex();
  }
  summary.push("", `Ended: ${new Date().toISOString()}`);
  fs.writeFileSync(path.join(OUT, "run.md"), summary.join("\n") + "\n");
  console.log(summary.join("\n"));
  await browser.close();
})();
