/**
 * THE ACCEPTANCE SCRIPT, RE-CHECKED OFFLINE (site owner, 27 Nov 2026): every rule applied again to the screens a run
 * saved (screens-<story>.json, run-<story>.json), with no browser and no AI. So a rule change, or a story's expectations
 * changed in docs/acceptance/small-claims-journeys.md, is measured on the last run's screens at no cost.
 *
 * Re-checked from the saved text: (a), (b), (c), (e), (f), (g), (j), (n), (o), (p), (q) on every screen
 * (rules.ts screenRows); (i) on the review, the case page and the reloaded case page; (k) between stories 8 and 8b;
 * (l) from the saved checklist; (m) from the saved seconds; (r) when two or more folders are given, the "Here is what
 * we understood" labels of each story compared across them. Carried as recorded (about what a click did, which text
 * cannot replay): reached, (d), (h), the (i) row for the reloaded checklist, and a run that stopped.
 *
 * Every story, or the count fails (site owner, 1 Dec 2026): with --expect-every-story, each run the spec makes (rules.ts
 * storyGroups, read with the same switches NEXT_PUBLIC_SC_FLOW_V2 and ROUTES) that saved no screens is a FAIL row of its
 * own, so a runner that never started can no longer leave its stories out of a table that reads "0 FAIL" (#599's CI replay,
 * attempt 1: stories 5, 6, 7 and 9 absent, "1,090 rows, 0 FAIL").
 *
 * Run: npx tsx tests/browser/acceptance/reevaluate.ts <results folder> [<more folders> ...] [--out <table.md>] [--expect-every-story]
 */
import fs from "node:fs";
import path from "node:path";
import { answersShownProblems, DOC, expectedRuns, journeysOf, missingRuns, keptProblems, labelsStableProblems, ownAsksProblems, ownDetailsAgain, prefilledProblems, QUICK_SECONDS, screenRows, understoodLabels, type Given, type Row, type SavedScreen } from "./rules";

const EXPECT_ALL = "--expect-every-story";
const expectAll = process.argv.includes(EXPECT_ALL);
const args = process.argv.slice(2).filter((a) => a !== EXPECT_ALL);
const outAt = args.indexOf("--out");
const out = outAt >= 0 ? args[outAt + 1] : (args.length === 2 && args[1].endsWith(".md") ? args[1] : undefined);
const folders = args.filter((a, i) => a !== "--out" && i !== outAt + 1 && !(a === out));
if (!folders.length) { console.error("usage: reevaluate.ts <results folder> [<more folders>] [--out <table.md>]"); process.exit(2); }
const journeys = journeysOf(fs.readFileSync(DOC, "utf8"));
const filesIn = (folder: string, name: RegExp): string[] => fs.readdirSync(folder, { recursive: true, encoding: "utf8" }).filter((f) => name.test(path.basename(f))).map((f) => path.join(folder, f));

type Saved = { journey: string; route?: string; screens: SavedScreen[] };
type Recorded = { journey: string; route?: string; given: Given[]; seen: { nextSeconds?: number; stillToAdd?: string[]; checklist?: string }; rows: Row[] };
/** A run of one story by one route, in one folder. */
type One = { folder: string; key: string; journey: string; route: string; screens: SavedScreen[]; run?: Recorded };
const all: One[] = [];
for (const folder of folders) {
  const runs = new Map<string, Recorded>();
  for (const file of filesIn(folder, /^run-.+\.json$/)) runs.set(path.basename(file).replace(/^run-|\.json$/g, ""), JSON.parse(fs.readFileSync(file, "utf8")));
  for (const file of filesIn(folder, /^screens-.+\.json$/)) {
    const key = path.basename(file).replace(/^screens-|\.json$/g, "");
    const saved = JSON.parse(fs.readFileSync(file, "utf8")) as Saved;
    all.push({ folder, key, journey: saved.journey, route: saved.route ?? "chat", screens: saved.screens, run: runs.get(key) });
  }
}

const lines = ["| Story | Step | Screen | Rule | PASS/FAIL | What was seen |", "|---|---|---|---|---|---|"];
let fails = 0;
const many = folders.length > 1;
for (const one of all.sort((a, b) => a.key.localeCompare(b.key, "en", { numeric: true }) || a.folder.localeCompare(b.folder))) {
  const journey = journeys.find((j) => j.id === one.journey);
  if (!journey) continue;
  const { run, screens } = one;
  const rows: Row[] = [];
  const row = (step: string, screen: string, rule: string, problems: string[]) => rows.push({ step, screen, rule, pass: problems.length === 0, seen: problems.join("; ").slice(0, 600) || "ok" });
  for (const saved of screens) {
    if (saved.agreementOnly) continue; // captured for the agreement check and the counter only (agreement.ts)
    rows.push(...screenRows(journey, saved));
    // Page 2 of the two pages ("Next step: Your case, together") holds the old review's lines, and is checked as it was.
    const reviewLike = saved.screen === "Review" || saved.screen === "Next step: Your case, together";
    if (run && (reviewLike || /^(Case page|Case page after a reload)$/.test(saved.screen))) {
      // (i) on that screen counts what had been given before it (the review: the chat's answers and the typed outcome).
      const given = reviewLike ? run.given.filter((g) => g.where === "chat-yes" || g.where === "typed") : run.given.filter((g) => g.where !== "unsure");
      row(saved.step, saved.screen, "(i) kept", keptProblems(given, saved.text));
      // Every answer on the line of its fact (Chrome on #580 (A), (B)).
      if (saved.lines) row(saved.step, saved.screen, "(i) every answer on its line", answersShownProblems(reviewLike ? run.given.filter((g) => g.where !== "own") : run.given, saved.lines, reviewLike));
    }
  }
  if (run) {
    // Also the new flow's own recorded rows: (t), and its (i) on the review (made live before the person confirmed).
    for (const recorded of run.rows) if (/^(reached|finished|\(d\)|\(h\)|\(t\)|\(v\)|\(w\))/.test(recorded.rule) || (recorded.rule === "(i) kept" && recorded.screen === "Next step after a reload")) rows.push(recorded);
    if (run.seen.nextSeconds !== undefined) row(`T${journey.id}-next`, "Next step", "(m) quick", run.seen.nextSeconds > QUICK_SECONDS ? [`${run.seen.nextSeconds} seconds (over ${QUICK_SECONDS})`] : []);
    if (journey.notStillToAdd?.length && run.seen.checklist !== undefined) row(`T${journey.id}-7a`, "Form 7A", "(l) checklist prefilled", prefilledProblems(journey, run.seen.stillToAdd ?? [], run.seen.checklist));
  }
  if (journey.id === "8b") {
    const eight = all.find((o) => o.folder === one.folder && o.journey === "8" && o.route === one.route);
    if (eight) row("T8b-k", "Same account as story 8", "(k) account details once", ownDetailsAgain(eight.screens, screens));
    // Zero times in the second case, offers included (Chrome on #580 (D)); on both routes (L).
    if (eight) row("T8b-k0", "Same account as story 8", "(k) own details asked zero times", ownAsksProblems([...new Set(screens.flatMap((s) => s.ownAsks ?? []))]));
  }
  // (r): every run of the same story (any route, any folder) shows the same "Here is what we understood" labels on the
  // builder (Chrome on #580 (E): story 8b's KIND OF CLAIM on run 1 only). Checked once per story, on its first run. It
  // looked only for a screen named "Here is what we understood", which the new flow's "New flow: Understood" is not.
  // The two pages (1 Dec 2026) have no Understood screen: page 2's lines hold the answers given too, and the routes answer
  // different questions, so there the same story is compared by the same route (in another round), never across routes.
  const understoodShown = (o: One) => o.screens.some((s) => /^New flow: Understood$|^Here is what we understood/.test(s.screen));
  const twins = all.filter((o) => o.journey === one.journey && (understoodShown(one) || o.route === one.route));
  if (twins.length > 1 && twins[0] === one) {
    // The two pages have no Understood screen: page 2's lines, by the facts they hold, are what every run must show alike.
    const labels = (o: One) => { const understood = o.screens.find((s) => /^New flow: Understood$|^Here is what we understood/.test(s.screen)); if (understood) return understoodLabels(understood.text); return (o.screens.find((s) => s.screen === "Next step: Your case, together")?.lines ?? []).filter((line) => !/\bNot known yet\b/.test(line.text)).map((line) => line.fact); };
    // Only lines holding a value: the routes answer different questions "I don't know yet", which page 2 lists as not known.
    row(`T${journey.id}-r`, "Here is what we understood, every run", "(r) labels stable", labelsStableProblems(twins.map(labels)));
  }
  const tag = `${journey.id}${one.route === "chat" ? "" : ` (${one.route})`}${many ? ` [run ${folders.indexOf(one.folder) + 1}]` : ""}`;
  for (const r of rows) { if (!r.pass) fails += 1; lines.push(`| ${tag} | ${r.step} | ${r.screen} | ${r.rule} | ${r.pass ? "PASS" : "FAIL"} | ${r.seen.replace(/\|/g, "\\|").replace(/\n/g, " ")} |`); }
}
if (expectAll) {
  // One FAIL row per expected run that saved nothing, in every folder given.
  const expected = expectedRuns(journeys, process.env.NEXT_PUBLIC_SC_FLOW_V2 === "on" ? "v2" : "old", process.env.ROUTES);
  for (const folder of folders) {
    for (const run of missingRuns(expected, all.filter((one) => one.folder === folder))) {
      fails += 1;
      const tag = `${run.journey}${run.route === "chat" ? "" : ` (${run.route})`}${many ? ` [run ${folders.indexOf(folder) + 1}]` : ""}`;
      lines.push(`| ${tag} | T${run.journey}-saved | Saved screens | every story saved | FAIL | no saved screens for this run: its runner did not record it (see that shard's log) |`);
    }
  }
}
const table = lines.join("\n") + "\n";
if (out) fs.writeFileSync(out, table); else process.stdout.write(table);
console.error(`${lines.length - 2} rows, ${fails} FAIL`);
