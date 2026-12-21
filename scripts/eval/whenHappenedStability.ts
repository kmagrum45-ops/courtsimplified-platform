/**
 * "When it happened", read N times from the same story (site owner, 16 Dec 2026): the limitation deadline counts from this
 * date, so it must not depend on the run. On main run 49915045826, T1's reading gave "When it happened" as September 5, 2026
 * (the breakdown) instead of August 15, 2026 (the sale), which would put the deadline three weeks LATER than the safe date.
 *
 * For each story (T1, T2, B1 of docs/acceptance/small-claims-journeys.md), the real page-1 reading is run N times: the same
 * call the site makes (understandCase, intakeOnly, the strongest model at the code's own settings), its input built by the
 * route's own builder (understandInputOfSavedCase) from a saved case holding the story, its city, the Small Claims court and
 * the start answers the live run gives (tests/browser/harness/situation.ts startAnswersOf). Two values per run:
 *   - the reading's own: its `whenHappened`, kept only if the checks keep it (readingStated.ts checkedStated), in its words;
 *   - the HELD day: the "When it happened" slot the case file holds from that reading (flow/storyStated.ts withStoryStated,
 *     the one setter: the checks, the rules reader where the reading gives none, and the earlier claim event,
 *     caseFile/limitationStart.ts). The deadline counts from the held day.
 * Also recorded: the story's dated events the reading gave and kept (C4), each with its quote and its claimBasis mark.
 *
 * FAILS (exit 1) when any run of a story with a `latest` day HOLDS a later day, or none: for T1, anything after
 * August 15, 2026 is later than the sale the claim is based on. A date earlier than the act is not a failure here (it is
 * reported); a later one moves the deadline past the safe date.
 *
 * ALSO FAILS when a run leaves out a day the story's events must give (`eventDays`): T1's demand deadline, September 30,
 * 2026 (site owner's round of 18 Dec 2026, E5: "include the demand's payment deadline (T1 Sep 30)"). It was an event in
 * 3 of the first 5 live runs after #894 (PR #896's two runs had none), so it is counted here, every run, as a number.
 *
 * COSTS MONEY: one reading call per run (N x 3 by default). Nothing runs without --confirm. No database is touched: run it
 * with AI_CALL_LOG=off and a placeholder Supabase address, and only the OpenAI key from the environment.
 *
 *   AI_CALL_LOG=off node --import tsx scripts/eval/whenHappenedStability.ts --confirm --runs 10 --out <dir>  (T1, T2, B1, T3, T4, T5)
 *   ... --ids T1
 *   node --import tsx scripts/eval/whenHappenedStability.ts --show-input   (free: prints each story's input, calls nothing)
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { understandCase, understandInputOfSavedCase } from "../../src/lib/case-system/understanding/understandCase";
import { checkedStated, heldValueOf } from "../../src/lib/case-system/caseFile/readingStated";
import { checkedEvents } from "../../src/lib/case-system/caseFile/storyEvents";
import { caseFileOfMaster } from "../../src/lib/case-system/caseFile/caseFileOfMaster";
import { withStoryStated } from "../../src/lib/case-system/flow/storyStated";
import { parseDate } from "../../src/lib/case-system/dates";

type Journey = { id: string; city: string; start: string; story: string };

/** The day each story's claim is based on, and the latest a reading may give (owner, 16 Dec 2026). */
const EXPECTED: Record<string, { day: string; latest: string; eventDays?: string[] }> = {
  T1: { day: "2026-08-15", latest: "2026-08-15", eventDays: ["2026-09-30"] },
  T2: { day: "2026-07", latest: "2026-07-31" },
  B1: { day: "2026-07-13", latest: "2026-07-13" },
  // One rule for every story (site owner, 20 Dec 2026, T4 round item 5): T3 from the finish date that passed, T4 from the day
  // the fence was finished, its August 3 (the day it fell) a later start only. Run with --ids T1,T2,B1,T3,T4.
  T3: { day: "2026-05-29", latest: "2026-05-29" },
  T4: { day: "2026-05-14", latest: "2026-05-14" },
  // T5 (site owner, 21 Dec 2026): "limitation counted from September 16, 2026 (work done), September 30 shown as a possible
  // later start". Stage 1's fast reading is held to T1 to T5 (owner: "The 10-run reading check on T1, T2, T3, T4, T5 must agree").
  T5: { day: "2026-09-16", latest: "2026-09-16" },
};

const arg = (name: string) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);

function journeys(): Journey[] {
  const doc = readFileSync(path.join(process.cwd(), "docs/acceptance/small-claims-journeys.md"), "utf8");
  return [...doc.matchAll(/```json\n([\s\S]*?)\n```/g)].flatMap((block) => {
    try { const parsed = JSON.parse(block[1]); return Array.isArray(parsed) ? parsed : [parsed]; } catch { return []; }
  }).filter((entry): entry is Journey => typeof entry?.id === "string" && typeof entry?.story === "string");
}

type Run = { run: number; shown: string | null; iso: string | null; precision: string | null; raw: string | null; rejected: string | null; start: string | null; startFrom: string | null; events: string[]; given?: string[]; error?: string };

const ID = "11111111-1111-4111-8111-111111111111";
/** Each run's seconds, "<story>:<run>". */
const seconds = new Map<string, number>();

/** The saved case the live run has when page 1 asks for the reading: the story, the city and the start answers (startAnswersOf). */
function savedCaseOf(journey: Journey) {
  const [where, papers, day, ...stage] = journey.start.split(":");
  const record = where === "served"
    ? { where: "served", started: "them", court: "small-claims", papers, receivedOn: day, ...(stage.length ? { stage: stage.join(":") } : {}) }
    : { where: "starting", filed: "nothing", court: "small-claims" };
  return {
    courtPath: "small-claims",
    intakeCheckpoint: { version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: journey.story, location: { province: "Ontario", city: journey.city } }, situation: { record }, home: {} } },
  };
}

async function readOnce(journey: Journey, run: number): Promise<Run> {
  try {
    const input = understandInputOfSavedCase(savedCaseOf(journey), "small-claims");
    if (!input) throw new Error("the saved case gives the reading nothing to read");
    const began = Date.now();
    const result = await understandCase(input, { intakeOnly: true });
    // Page 1 waits 90 s for the reading (HomeLocationGate.tsx READING_LIMIT_MS): T4's ran past it on main runs 50695286728
    // and 50695289464, so each run's time is recorded.
    seconds.set(`${journey.id}:${run}`, Math.round((Date.now() - began) / 1000));
    if (result.status !== "understood") return { run, shown: null, iso: null, precision: null, raw: null, rejected: null, start: null, startFrom: null, events: [], error: result.status };
    const stated = result.understanding.stated ?? [];
    const raw = stated.find((entry) => entry.fact === "whenHappened") ?? null;
    const check = checkedStated(stated, journey.story);
    const kept = check.kept.find((entry) => entry.fact === "whenHappened") ?? null;
    const shown = kept ? heldValueOf(kept, journey.story) : null;
    const parsed = shown ? parseDate(shown) : null;
    const events = checkedEvents(result.understanding.events, journey.story);
    // The held day: the case file the saved case gives, with this reading added by the one setter (as page 2 reads it).
    const reading = { facts: [], matterTitles: [], stated, missing: result.understanding.missing ?? [], events: result.understanding.events ?? [] };
    const file = withStoryStated(caseFileOfMaster(savedCaseOf(journey), "small-claims"), { story: journey.story, reading, signedIn: true });
    const slot = file.whenHappened;
    const heldValue = slot?.state === "answered" && typeof slot.value === "string" ? slot.value : null;
    const held = heldValue ? parseDate(heldValue) : null;
    return {
      run, shown, iso: parsed?.iso ?? null, precision: parsed?.precision ?? null,
      raw: raw ? `${raw.value} | "${raw.quote}"` : null,
      rejected: check.rejected.find((entry) => entry.fact === "whenHappened")?.why ?? null,
      start: held ? lastDayOf(held.iso, held.precision) : null,
      startFrom: heldValue ? `${heldValue} | "${slot?.source?.kind === "story" ? slot.source.quote : ""}"` : null,
      events: events.map((event) => `${event.date}${event.claimBasis ? " [basis]" : ""}${event.act ? ` [${event.act}${event.approximate ? ", approximate" : ""}]` : ""} ${event.label} | "${event.quote}"`),
      // What the reading itself returned, before page 2's checks keep or drop each one (to tell "never given" from "dropped").
      given: (Array.isArray(result.understanding.events) ? result.understanding.events : []).map((event) => { const e = (event ?? {}) as Record<string, unknown>; return `${String(e.date)} ${String(e.label)} | "${String(e.quote)}"`; }),
    };
  } catch (error) {
    return { run, shown: null, iso: null, precision: null, raw: null, rejected: null, start: null, startFrom: null, events: [], error: (error as Error).message.slice(0, 200) };
  }
}

/** A run's day as the last day it could mean ("2026-07" -> "2026-07-31"), to compare with `latest`. */
const lastDayOf = (iso: string, precision: string | null) => {
  if (precision === "month") { const [y, m] = iso.split("-").map(Number); return `${iso.slice(0, 7)}-${String(new Date(Date.UTC(y, m, 0)).getUTCDate()).padStart(2, "0")}`; }
  if (precision === "year") return `${iso.slice(0, 4)}-12-31`;
  return iso;
};

async function main() {
  if (process.argv.includes("--show-input")) { for (const journey of journeys().filter((one) => (arg("--ids") ?? "T1,T2,B1,T3,T4,T5").split(",").includes(one.id))) console.log(journey.id, JSON.stringify(understandInputOfSavedCase(savedCaseOf(journey), "small-claims"), null, 1)); return; }
  if (!process.argv.includes("--confirm")) { console.log("Costs money (one reading call per run). Run with --confirm."); return; }
  const runs = Number(arg("--runs") ?? 10);
  const ids = (arg("--ids") ?? "T1,T2,B1,T3,T4,T5").split(",");
  const out = arg("--out") ?? "when-happened-report";
  mkdirSync(out, { recursive: true });
  const chosen = journeys().filter((journey) => ids.includes(journey.id));
  const results: Record<string, Run[]> = {};
  // The stories in parallel, each one's runs one after another.
  await Promise.all(chosen.map(async (journey) => {
    results[journey.id] = [];
    for (let run = 1; run <= runs; run++) {
      const one = await readOnce(journey, run);
      results[journey.id].push(one);
      console.log(`${journey.id} run ${run} (${seconds.get(`${journey.id}:${run}`) ?? "-"} s): reading ${one.shown ?? "none"} (${one.iso ?? "-"}) held ${one.start ?? "-"} events ${one.events.map((event) => event.slice(0, 10)).join(",") || "none"}${one.error ? ` ERROR ${one.error}` : ""}`);
    }
  }));
  const lines: string[] = ["# When it happened: stability of the reading", "", `Runs per story: ${runs}.`, ""];
  let failed = 0;
  for (const journey of chosen) {
    const expected = EXPECTED[journey.id];
    const list = results[journey.id];
    const counts = new Map<string, number>();
    for (const one of list) counts.set(one.iso ?? "none", (counts.get(one.iso ?? "none") ?? 0) + 1);
    const later = expected ? list.filter((one) => !one.start || one.start > expected.latest) : [];
    const readLater = expected ? list.filter((one) => !one.iso || lastDayOf(one.iso, one.precision) > expected.latest) : [];
    const heldCounts = new Map<string, number>();
    for (const one of list) heldCounts.set(one.startFrom?.split(" | ")[0] ?? "none", (heldCounts.get(one.startFrom?.split(" | ")[0] ?? "none") ?? 0) + 1);
    if (later.length) failed++;
    // Each day the story's events must give, counted over the runs (E5): any run without it fails the check.
    const eventLines = (expected?.eventDays ?? []).map((day) => {
      const given = list.filter((one) => one.events.some((event) => event.startsWith(day))).length;
      if (given < list.length) failed++;
      const missing = list.filter((one) => !one.events.some((event) => event.startsWith(day))).map((one) => { const raw = (one.given ?? []).filter((event) => event.startsWith(day)); return `run ${one.run}: ${raw.length ? `given but dropped by the checks: ${raw.join(" / ")}` : "never given"}`; });
      return `- An event on ${day} (every run must give it): ${given} of ${list.length} runs${given < list.length ? ` -- LEFT OUT (${missing.join("; ")})` : ""}`;
    });
    lines.push(`## ${journey.id} (the claim is based on ${expected?.day ?? "?"})`, "", `- The reading's own "When it happened": ${[...counts].map(([iso, count]) => `${iso} x${count}`).join(", ")} (later than ${expected?.latest} or none: ${readLater.length})`, `- HELD (what the deadline counts from): ${[...heldCounts].map(([value, count]) => `${value} x${count}`).join(", ")}`, `- Runs HOLDING a day later than ${expected?.latest}, or none: ${later.length}`, ...eventLines, "", "| Run | Reading's own (kept) | Read | Held (last day it can mean) | Rejected | Model's value and quote |", "|---|---|---|---|---|---|");
    for (const one of list) lines.push(`| ${one.run} | ${one.shown ?? "none"} | ${one.iso ?? "-"} | ${one.start ?? "-"}${one.startFrom ? ` (${one.startFrom.replace(/\|/g, "/")})` : ""} | ${one.rejected ?? ""} | ${(one.raw ?? one.error ?? "").replace(/\|/g, "/")} |`);
    lines.push("");
  }
  writeFileSync(path.join(out, "when-happened.md"), lines.join("\n"));
  writeFileSync(path.join(out, "when-happened.json"), JSON.stringify(results, null, 2));
  console.log(`\nReport: ${path.join(out, "when-happened.md")}`);
  if (failed) { console.log(`${failed} story(ies) held a day later than the act the claim is based on, or none, or left out an event every run must give.`); process.exit(1); }
}

void main();
