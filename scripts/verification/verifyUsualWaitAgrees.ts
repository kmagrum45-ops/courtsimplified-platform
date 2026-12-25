/**
 * "THIS IS TAKING LONGER THAN USUAL" IS NEVER SAID BEFORE THE USUAL TIME THE SAME PAGE STATES (Chrome check of #547 at
 * 0e0f7e9, G4: the warning appeared at about 50 s while the line above said "This usually takes one to three minutes").
 *
 * What it checks:
 *   1. every "usually takes A to B minutes" the site says (app/, src/) is no longer than the warning's time;
 *   2. the warning's time (AnalysisProgress.tsx SLOW_AFTER_MS) is at least the end of that usual time;
 *   3. every file that says "taking longer than usual" takes its time from the one shared value (usualWait.ts);
 *   4. page 1's reading note ends before its own "taking longer than usual", which comes before page 1 stops waiting;
 *   5. every saved paid-run reading (fixtures/saved-readings, readSeconds) took no longer than the usual time page 1 states.
 *
 * WHAT FAILURE THIS CATCHES: a page saying a wait is longer than usual while still inside the usual time it states.
 *
 * Run: npm run test:usual-wait-agrees
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};

const ROOT = join(__dirname, "..", "..");
const files = (dir: string): string[] =>
  readdirSync(join(ROOT, dir)).flatMap((name) => {
    const path = join(dir, name);
    if (name === "node_modules" || name.startsWith(".")) return [];
    return statSync(join(ROOT, path)).isDirectory() ? files(path) : /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
const sources = [...files("app"), ...files("src")].map((file) => ({ file: relative(ROOT, join(ROOT, file)).split("\\").join("/"), text: readFileSync(join(ROOT, file), "utf8") }));

const WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, ten: 10 };
const stated = sources.flatMap(({ file, text }) =>
  [...text.matchAll(/usually takes (\w+) to (\w+) minutes/gi)].map((match) => ({ file, minutes: WORDS[match[2].toLowerCase()] ?? Number(match[2]) })),
);
// The shared value's own words count too (usualWait.ts USUAL_WAIT_WORDS).
const longest = Math.max(...stated.map((entry) => entry.minutes)) * 60_000;

const progress = readFileSync(join(ROOT, "app/builder/_components/AnalysisProgress.tsx"), "utf8");
const shared = (() => {
  try { return readFileSync(join(ROOT, "app/_components/usualWait.ts"), "utf8"); } catch { return ""; }
})();
const sharedMs = /USUAL_WAIT_MAX_MS = (\d+) \* 60_000/.exec(shared);
const literal = /const SLOW_AFTER_MS = ([\d_]+);/.exec(progress);
const slowAfter = literal ? Number(literal[1].replace(/_/g, "")) : /const SLOW_AFTER_MS = USUAL_WAIT_MAX_MS;/.test(progress) && sharedMs ? Number(sharedMs[1]) * 60_000 : NaN;

check(`setup: the usual time is stated (${stated.length} places, up to ${longest / 60_000} minutes)`, stated.length > 0 && Number.isFinite(longest));
check(`1-2. "taking longer than usual" waits at least the usual time stated (${slowAfter / 1000} s >= ${longest / 1000} s)`, slowAfter >= longest, `warning at ${slowAfter / 1000} s`);
const warners = sources.filter(({ file, text }) => file !== "app/_components/usualWait.ts" && /taking longer than usual/i.test(text));
const unshared = warners.filter(({ text }) => !/usualWait/.test(text)).map(({ file }) => file);
check(`3. every page saying "taking longer than usual" takes its time from usualWait.ts (${warners.length} files)`, warners.length > 0 && unshared.length === 0, unshared.join(", "));

// 4. Page 1's reading wait (site owner, 20 Dec 2026; settles Big Test 1 item 8): the note's longest time ("up to two minutes
// for a long story") ends before page 1 says it is taking longer than usual (usualWait.ts READING_SLOW_AFTER_MS), which comes
// before the page stops waiting (READING_LAST_WAIT_MS); the note's usual time is shorter than its longest; page 1 and the one
// progress line take both times from usualWait.ts, never a number of their own; and the server lets page 1's one reading call
// run at least as long as the page waits, inside the route's own limit (T4's reading was cut off at the old 90 s on main runs
// 50704905045 and 50704908204, and the server's 140 s would have ended a reading the page still waited for).
{
  const ms = (name: string) => { const found = new RegExp(`export const ${name} = ([\\d_]+);`).exec(shared); return found ? Number(found[1].replace(/_/g, "")) : NaN; };
  const slowMs = ms("READING_SLOW_AFTER_MS");
  const lastMs = ms("READING_LAST_WAIT_MS");
  const copy = sources.find(({ file }) => file === "src/lib/case-system/copy/flowCopy.ts")?.text ?? "";
  const note = /reading: "(Reading your story\.[^"]*)"/.exec(copy)?.[1] ?? "";
  const SPAN: Record<string, number> = { "a minute": 60, "about a minute": 60, "under a minute": 60, "a minute and a half": 90, "two minutes": 120, "three minutes": 180 };
  const usual = /usually takes ([a-z ]+?)(?:,| and| to|\.$)/.exec(note)?.[1] ?? "";
  // "This usually takes under a minute." (item 9 of 24 Dec 2026) states one time: its longest is that time.
  const upTo = /up to ([a-z ]+?)(?: for a long story)?\.$/.exec(note)?.[1] ?? usual;
  check(`4. page 1's note ends before "taking longer than usual" (up to ${upTo || "?"} = ${SPAN[upTo] ?? "?"} s; the line at ${slowMs / 1000} s)`, Number.isFinite(slowMs) && SPAN[upTo] * 1000 <= slowMs, note);
  check(`4. the note's usual time is no longer than its longest (${usual || "?"} <= ${upTo || "?"})`, (SPAN[usual] ?? Infinity) <= (SPAN[upTo] ?? 0), note);
  // 5. The usual time is from measured times (the owner's live test of T5, 24 Dec 2026, item 9): every saved paid-run reading
  // (fixtures/saved-readings, readSeconds) took no longer than the usual time the note states.
  const savedDir = join(ROOT, "scripts/verification/fixtures/saved-readings");
  const measured = readdirSync(savedDir).filter((name) => name.endsWith(".json") && name !== "baseline.json")
    .flatMap((name) => ((JSON.parse(readFileSync(join(savedDir, name), "utf8")) as { readings?: { readSeconds?: number }[] }).readings ?? []).map((reading) => reading.readSeconds))
    .filter((seconds): seconds is number => typeof seconds === "number");
  check(`5. every measured reading is inside the usual time stated (${measured.length} readings, slowest ${Math.max(...measured)} s <= ${SPAN[usual] ?? "?"} s)`, measured.length > 0 && measured.every((seconds) => seconds <= (SPAN[usual] ?? 0)), note);
  check(`4. "taking longer than usual" comes before page 1 stops waiting (${slowMs / 1000} s < ${lastMs / 1000} s)`, slowMs < lastMs);
  const gate = sources.find(({ file }) => file === "app/_components/HomeLocationGate.tsx")?.text ?? "";
  const line = sources.find(({ file }) => file === "app/_components/ReadingProgress.tsx")?.text ?? "";
  check("4. page 1 waits READING_LAST_WAIT_MS and the progress line says the slow line at READING_SLOW_AFTER_MS, both from usualWait.ts, no number of their own",
    /from "\.\/usualWait"/.test(gate) && /READING_LAST_WAIT_MS\) \?\? true/.test(gate) && !/const READING_LIMIT_MS/.test(gate) && /from "\.\/usualWait"/.test(line) && /elapsed >= READING_SLOW_AFTER_MS/.test(line));
  const engine = sources.find(({ file }) => file === "src/lib/case-system/understanding/understandCase.ts")?.text ?? "";
  const route = sources.find(({ file }) => file === "app/api/case/understand/route.ts")?.text ?? "";
  const serverMs = (() => { const found = /export const INTAKE_READING_TIME_MS = ([\d_]+);/.exec(engine); return found ? Number(found[1].replace(/_/g, "")) : NaN; })();
  const routeS = Number(/export const maxDuration = (\d+);/.exec(route)?.[1] ?? NaN);
  check(`4. the server lets page 1's reading run as long as the page waits, inside the route's limit (${lastMs / 1000} s <= ${serverMs / 1000} s < ${routeS} s)`,
    lastMs <= serverMs && serverMs < routeS * 1000 && /understandMs: INTAKE_READING_TIME_MS/.test(route));
}

console.log(failures ? `\n${failures} check(s) failed.` : "\nNo page says a wait is longer than usual before the usual time it states.");
process.exit(failures ? 1 : 0);
