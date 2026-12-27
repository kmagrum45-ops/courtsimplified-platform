/**
 * EVERY LIST OF THE CASE'S EVENTS OLDEST FIRST (site owner's fix list of 22 Dec 2026, item 12: "every list oldest first,
 * everywhere (timeline, log, case file, chronology, exhibits)"; places list docs/status/places/fix-oldest-first.md). T5's
 * Timeline listed what was recorded newest first while page 2's "What happened, in order" was oldest first.
 *
 * What it asserts, with no network:
 *   1. caseEventAdapter.ts eventsOldestFirst (the events route gives every screen its rows in it: the Timeline, the Case
 *      file's steps and log, the drafts): oldest day first, undated last; two events on one day in the order they were
 *      saved (created_at); a month before the days in it is never asserted, only kept apart by its own string;
 *   2. PROPERTY: no ordering newest first of dated rows anywhere in app/ or src/ but the ones named below, each with why it
 *      is not a list of what happened. A new one fails until it is oldest first or named here with its reason;
 *   3. self-test: the scan catches a newest-first sort and a descending database order, and passes an oldest-first one.
 *
 * WHAT FAILURE THIS CATCHES: a list of the case's events, log entries, chronology or exhibits shown newest first.
 *
 * Run: npm run test:oldest-first
 */
import fs from "node:fs";
import path from "node:path";
import { eventsOldestFirst } from "../../src/lib/case-system/events/caseEventAdapter";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
};

// 1. The one order, from the rows as the table holds them (newest saved first).
type Ev = { id: string; occurred_at_normalized: string | null; created_at: string };
const asTheTableGivesThem: Ev[] = [
  { id: "oct20-saved-second", occurred_at_normalized: "2026-10-20", created_at: "2026-12-02T10:00:00Z" },
  { id: "undated", occurred_at_normalized: null, created_at: "2026-12-01T12:00:00Z" },
  { id: "oct20-saved-first", occurred_at_normalized: "2026-10-20", created_at: "2026-12-01T11:00:00Z" },
  { id: "sep14", occurred_at_normalized: "2026-09-14", created_at: "2026-12-01T10:00:00Z" },
  { id: "oct01", occurred_at_normalized: "2026-10-01", created_at: "2026-12-01T09:00:00Z" },
];
const order = eventsOldestFirst(asTheTableGivesThem).map((event) => event.id);
check("1. oldest day first, undated last, two on one day in the order they were saved", JSON.stringify(order) === JSON.stringify(["sep14", "oct01", "oct20-saved-first", "oct20-saved-second", "undated"]), JSON.stringify(order));

// 2. No other newest-first ordering of dated rows.
const NEWEST_FIRST = /ascending: false|b\.[a-zA-Z_.]*(?:date|Date|day|Day|At|_at|occurred|On)[a-zA-Z_]*\)?\.localeCompare\(a\.|(?:day|date|Date|At|_at|On)[a-zA-Z]* < b\.[a-zA-Z_.]* \? 1 : -1/;
const KEPT: Record<string, string> = {
  "app/api/cases/events/route.ts": "the events route's rows, newest saved first: data, not a list on screen; suggestedDatesFromEvents takes the latest record of each kind, and eventsOldestFirst orders what it gives every screen",
  "app/api/cases/chat/route.ts": "fetches the latest chat messages; shown oldest first (its own sort, line 44)",
  "app/api/cases/route.ts": "the person's cases, most recently worked on first: a list of cases, not of what happened in one",
  "app/dashboard/page.tsx": "the person's cases, most recently worked on first: a list of cases, not of what happened in one",
  "src/lib/case-system/drafts/caseDrafts.ts": "the person's saved drafts, most recently changed first: documents being written, not what happened",
  "src/lib/supabase/serverAuth.ts": "reads the latest row of a lookup",
};
const root = process.cwd();
const files: string[] = [];
const walk = (dir: string) => {
  for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const rel = path.posix.join(dir, entry.name);
    if (entry.isDirectory()) walk(rel);
    else if (/\.tsx?$/.test(entry.name)) files.push(rel);
  }
};
walk("app");
walk("src");
const found = files.filter((file) => fs.readFileSync(path.join(root, file), "utf8").split("\n").some((line) => NEWEST_FIRST.test(line)));
const unnamed = found.filter((file) => !KEPT[file]);
check("2. PROPERTY: nothing in app/ or src/ orders dated rows newest first but the ones named with their reason", !unnamed.length, unnamed.join(", "));
const stale = Object.keys(KEPT).filter((file) => !found.includes(file));
check("2. every one named still orders newest first (a name with nothing left to excuse is taken off)", !stale.length, stale.join(", "));

// 3. Self-test.
check("3. self-test: the scan catches a newest-first sort and a descending order, and passes an oldest-first one", NEWEST_FIRST.test("rows.sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))") && NEWEST_FIRST.test(".order(\"created_at\", { ascending: false })") && NEWEST_FIRST.test("a.day < b.day ? 1 : -1") && !NEWEST_FIRST.test("a.day < b.day ? -1 : 1") && !NEWEST_FIRST.test("a.date.localeCompare(b.date)"));

console.log(failed ? `\n${failed} check(s) failed` : "\nAll oldest-first checks passed");
process.exit(failed ? 1 : 0);
