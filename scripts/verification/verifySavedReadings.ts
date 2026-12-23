/**
 * THE FREE REGRESSION CHECK: EVERY PAGE REBUILT FROM SAVED REAL READINGS, NO AI CALL (build spec s. 12; site owner,
 * 22 Dec 2026: "on every change, rebuild every page from saved readings with no AI calls; fail if anything that passed
 * before now fails").
 *
 * For each story of the set (scripts/verification/fixtures/saved-readings: T1 to T5 and F-1 with the paid run's real
 * readings, desktop and phone; S1 to S4 with none yet), the case is saved the way the browser saves it
 * (savedReadings/savedCase.ts: the home page's save, page 1's writes through the one writer, "Show me my case", page 2's one
 * "Yes, this is right"), and each page's values are built by the same shared functions the page renders from
 * (savedReadings/pages.ts). Each expected value of the story (savedReadings/expected.ts) is looked for in each place it must
 * appear: one row per value and place, PASS or FAIL.
 *
 *   1. A row that passed before must still pass. The rows that pass are kept in fixtures/saved-readings/baseline.json; a row
 *      in it that now fails fails this suite. A row that passes and is not in it yet is reported as new and fails nothing
 *      (run with --update to keep it). Improvements never fail; only a lost pass does.
 *   2. Every page is drawn and holds something, and no press is refused (a refused "Show me my case" is a FAIL row).
 *   3. Self-test: a baseline naming a row that fails today is caught (negative control), so the comparison is real.
 * S1 to S4 have no reading yet: a value only the AI reading gives is "for the paid run", never PASS or FAIL.
 *
 * WHAT FAILURE THIS CATCHES: a change that makes any page worse for a story the site already handles: a lost step (the paid
 * run of 22 Dec 2026 on 821f422eb: no step for any case starting a claim), a lost party detail, a box no longer filled, a
 * question asked again, a deadline counted from another day. With no browser and no AI: seconds, free, on every change.
 *
 * Run: npm run test:saved-readings [-- --update] [-- --report <file.md>]
 */
import fs from "node:fs";
import path from "node:path";
import { savedStories, SAVED_READINGS_DIR } from "./savedReadings/savedCase";
import { pageViews, type PageViews } from "./savedReadings/pages";
import { EXPECTED, type Expect } from "./savedReadings/expected";

type Row = { key: string; story: string; reading: string; what: string; place: string; status: "PASS" | "FAIL" | "PAID RUN"; seen: string };
const BASELINE = path.join(SAVED_READINGS_DIR, "baseline.json");
const args = process.argv.slice(2);
const update = args.includes("--update");
const reportAt = args.indexOf("--report") >= 0 ? args[args.indexOf("--report") + 1] : null;

function placeHolds(views: PageViews, place: string, pattern: string): { ok: boolean; seen: string } {
  const re = new RegExp(pattern, "is");
  if (place === "notAsked") {
    const asked = views.page1.split("\n").filter((line) => line.startsWith("asks: "));
    const hit = asked.find((line) => re.test(line));
    return { ok: !hit, seen: hit ?? "not asked" };
  }
  if (place === "step") return { ok: re.test(views.step), seen: views.step || "(no step)" };
  if (place.startsWith("form:")) {
    const [, form, box] = place.split(":");
    const entries = Object.entries(views.forms).filter(([key]) => (form === "1A" ? key.startsWith("1A-") : key.startsWith(`${form}:`)) && (!box || new RegExp(`^${form}:${box}$`).test(key)));
    const hit = entries.find(([, value]) => re.test(value));
    return { ok: Boolean(hit), seen: hit ? `${hit[0]} = ${hit[1].slice(0, 80)}` : entries.length ? `no box holds it (${entries.length} boxes filled)` : "no box of this form filled" };
  }
  const text = views[place as "page1" | "page2" | "overview" | "events" | "deadline"] ?? "";
  const line = text.split("\n").find((each) => re.test(each));
  return { ok: Boolean(line) || re.test(text), seen: line ? line.slice(0, 120) : text ? "not on this page" : "(the page is empty)" };
}

export function savedReadingRows(): Row[] {
  const rows: Row[] = [];
  for (const story of savedStories()) {
    const expected: Expect[] = EXPECTED[story.id] ?? [];
    const readings = story.readings.length ? story.readings : [null];
    for (const reading of readings) {
      const name = reading?.reading ?? "none";
      const { views } = pageViews(story, reading);
      const row = (what: string, place: string, status: Row["status"], seen: string) => rows.push({ key: `${story.id}|${name}|${what}|${place}`, story: story.id, reading: name, what, place, status, seen });
      for (const page of ["page1", "page2", "overview"] as const) row(`${page} is drawn and holds the story's facts`, page, views[page].trim() ? "PASS" : "FAIL", views[page].trim() ? "drawn" : "(empty)");
      row("every press goes through (Show me my case, Yes)", "presses", views.refused.length ? "FAIL" : "PASS", views.refused.join("; ") || "ok");
      for (const item of expected) for (const place of item.places) {
        if (item.reading && !reading) { row(item.what, place, "PAID RUN", "needs the AI reading"); continue; }
        const { ok, seen } = placeHolds(views, place, item.pattern);
        row(item.what, place, ok ? "PASS" : "FAIL", seen);
      }
    }
  }
  return rows;
}

function main() {
  const rows = savedReadingRows();
  const baseline: string[] = fs.existsSync(BASELINE) ? (JSON.parse(fs.readFileSync(BASELINE, "utf8")) as { passing: string[] }).passing : [];
  const now = new Map(rows.map((row) => [row.key, row]));
  const lostOf = (kept: readonly string[]) => kept.filter((key) => now.get(key)?.status === "FAIL");
  const lost = lostOf(baseline);
  const gone = baseline.filter((key) => !now.has(key));
  const fresh = rows.filter((row) => row.status === "PASS" && !baseline.includes(row.key));
  let failures = 0;
  const say = (ok: boolean, name: string, detail = "") => { console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`); if (!ok) failures += 1; };

  // Per story, the count.
  for (const story of [...new Set(rows.map((row) => row.story))]) {
    const mine = rows.filter((row) => row.story === story);
    console.log(`      ${story}: ${mine.filter((r) => r.status === "PASS").length} PASS, ${mine.filter((r) => r.status === "FAIL").length} FAIL, ${mine.filter((r) => r.status === "PAID RUN").length} for the paid run`);
  }
  say(lost.length === 0, `1. every row that passed before still passes (${baseline.length} kept passes)`, lost.map((key) => `${key} -> ${now.get(key)?.seen}`).join("\n      "));
  if (gone.length) console.log(`      note: ${gone.length} kept passes name a row no longer checked (dropped on --update): ${gone.slice(0, 5).join("; ")}`);
  if (fresh.length) console.log(`      ${fresh.length} rows pass that are not kept yet (run with --update to keep them)`);
  say(rows.some((row) => row.story === "F-1"), "2. the set includes every story with a saved reading (F-1 present)");

  // 3. Self-test: a kept pass that fails today is caught.
  const failingToday = rows.find((row) => row.status === "FAIL");
  const passingToday = rows.find((row) => row.status === "PASS");
  if (failingToday && passingToday) say(lostOf([passingToday.key, failingToday.key]).join() === failingToday.key, "3. negative control: a planted kept pass that fails today is named, and one that passes is not", failingToday.key);

  if (update) {
    const keep = [...new Set([...baseline.filter((key) => now.get(key)?.status === "PASS"), ...fresh.map((row) => row.key)])].sort();
    if (lost.length) console.log(`      --update: ${lost.length} lost passes are NOT dropped silently; fix them, or remove them by hand with the reason in the commit`);
    fs.writeFileSync(BASELINE, `${JSON.stringify({ note: "Rows of test:saved-readings that pass. A row here that fails fails the suite. Written by npm run test:saved-readings -- --update (adds passes; never drops a lost one).", passing: [...new Set([...keep, ...lost])].sort() }, null, 2)}\n`);
    console.log(`      baseline written: ${keep.length + lost.length} rows`);
  }
  if (reportAt) {
    const table = ["| Story | Reading | Value | Place | Result | Seen |", "|---|---|---|---|---|---|", ...rows.map((row) => `| ${row.story} | ${row.reading} | ${row.what.replace(/\|/g, "/")} | ${row.place} | ${row.status} | ${row.seen.replace(/\|/g, "/").replace(/\n/g, " ")} |`)];
    fs.writeFileSync(reportAt, `${table.join("\n")}\n`);
    console.log(`      report: ${reportAt}`);
  }
  console.log(failures ? `\n${failures} check(s) failed.` : "\nAll saved-readings checks passed.");
  process.exit(failures ? 1 : 0);
}

if (process.argv[1] && /verifySavedReadings\.ts$/.test(process.argv[1])) main();
