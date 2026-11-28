/**
 * THE ACCEPTANCE SCRIPT'S RULES ON THE RESULTS STEP OF EVERY SMALL CLAIMS KIND, BOTH SIDES (site owner, 28 Nov 2026).
 *
 * The ten acceptance stories reach a few kinds of claim; 8 of their 11 runs once showed no catalogue text at all, because
 * the script answered "I'm not sure" to the kind, so "3 failing rows" said nothing about the other kinds. This runs the
 * same rules (tests/browser/acceptance/rules.ts, never a copy) with no browser and no AI on what the results step and the
 * Forms step's evidence list draw for every Small Claims kind, for the person suing and for the person being sued:
 *   1. rule (f): no sentence of 60+ characters twice, and no source twice in the one source list (one section cited by
 *      different statements is allowed: each statement keeps its own source);
 *   2. rule (c): none of the strings no screen may show;
 *   3. every kind is read for both sides and draws something, with at least one source (a kind that draws nothing would
 *      pass 1 and 2 by being empty);
 *   4. the known list (four rows, 28 Nov 2026, each the script misreading ordinary words, waiting on the owner, who alone
 *      changes the rules) only shrinks: a row not on it fails, and a listed row that no longer fails must be deleted;
 *   5. self-tests: a planted repeated sentence, a planted source twice and a planted forbidden string each fail.
 *
 * Failure it exists to catch: catalogue text that repeats, or shows a raw value, on a kind no acceptance story reaches.
 */
import { CLAIM_TYPES } from "../../src/lib/case-system/intake/claimTypes";
import { caseFileOf } from "../../src/lib/case-system/caseFile/caseFile";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { evidenceForRecord, scResults } from "../../src/lib/case-system/results/scResults";
import { drawnDash } from "../../src/lib/case-system/copy/drawnText";
import { duplicatesOn, forbiddenOn, NEVER_SHOWN_ANYWHERE } from "../../tests/browser/acceptance/rules";

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
}

const ID = "00000000-0000-4000-8000-000000000001";
const SIDES = {
  suing: { where: "starting", court: "small-claims" },
  "being sued": { where: "served", court: "small-claims", papers: "small-claims-7A", receivedOn: "2026-11-10" },
} as const;

/** What the step draws, as a screen's text: each line's name and words, then the one source list. */
function drawn(kind: string, situation: object): { results: string; forms: string; sources: number; lines: number } {
  const record = caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { situation: { record: { ...situation, courtFrom: "choice" } }, builder: { initialAnswers: { "sc-orient-dispute-category": kind } } } } as unknown as Checkpoint);
  const r = scResults(record);
  const lines = [...r.deadlines.map((line) => line.name || line.text), ...[...r.elements, ...r.considerations, ...r.notes].flatMap((line) => [line.name, line.text])].filter(Boolean);
  const results = drawnDash([...lines, "Sources", ...r.sources.map((source) => `${source.url}${source.verifiedAt ? ` (verified ${source.verifiedAt})` : ""}`), "CourtSimplified"].join("\n"));
  const forms = drawnDash(evidenceForRecord(record).flatMap((category) => [`${category.name}: ${category.why}`, category.examples.join(" · ")]).join("\n"));
  return { results, forms, sources: r.sources.length, lines: lines.length };
}
const problemsOn = (text: string) => [...duplicatesOn(text), ...forbiddenOn(text, NEVER_SHOWN_ANYWHERE).map((words) => `shows "${words.trim()}"`)];

/** Rows the rules flag that are ordinary words. Only the owner changes the rules; this list only shrinks. */
const KNOWN: Record<string, { problem: string; why: string }> = {
  "suing|sc-claim-wrongful-dismissal": { problem: 'shows "null"', why: 'the legal words "null and void"' },
  "suing|sc-claim-unpaid-severance": { problem: 'shows "null"', why: 'the legal words "null and void"' },
  "suing|sc-claim-partnership-or-joint-venture-breakup": { problem: 'shows "undefined"', why: 'the Partnerships Act words "an undefined time"' },
  "suing|sc-claim-consumer-protection-act-issue": { problem: '2x sentence: "18(15) a court may disregard the notice requirement if it is in the interest of justice to do so."', why: 'two different sentences share a clause; the script splits at "s. 18(15)"' },
};
const kinds = CLAIM_TYPES.filter((type) => type.courtArea === "small-claims");
check("every Small Claims kind is read", kinds.length > 100, String(kinds.length));
const stillKnown = new Set<string>();
for (const [side, situation] of Object.entries(SIDES)) {
  const bad: string[] = [], empty: string[] = [];
  for (const type of kinds) {
    const screen = drawn(type.id, situation);
    const all = [...problemsOn(screen.results), ...problemsOn(screen.forms).map((problem) => `Forms: ${problem}`)];
    const known = KNOWN[`${side}|${type.id}`];
    if (known && all.includes(known.problem)) stillKnown.add(`${side}|${type.id}`);
    const problems = all.filter((problem) => problem !== known?.problem);
    if (problems.length) bad.push(`${type.id}: ${problems.join("; ").slice(0, 300)}`);
    if (!screen.lines || !screen.sources) empty.push(type.id);
  }
  console.log(`      ${side}: ${kinds.length} kinds, ${bad.length} with a new failing row, ${[...stillKnown].filter((key) => key.startsWith(`${side}|`)).length} on the known list`);
  check(`the person ${side}: rules (c) and (f) pass on every kind`, bad.length === 0, bad.join("\n      "));
  check(`the person ${side}: every kind draws something, with a source`, empty.length === 0, empty.join(", "));
}

const gone = Object.keys(KNOWN).filter((key) => !stillKnown.has(key));
check("every row on the known list still fails (delete one that no longer does)", gone.length === 0, gone.join(", "));
const long = "Under the rule, the person who was served has a set number of days to answer the claim.";
check("self-test: a sentence drawn twice fails", problemsOn(`${long}\nOther words.\n${long}`).length > 0);
check("self-test: a source twice in the list fails", problemsOn("Sources\nhttps://www.ontario.ca/laws/x\nhttps://www.ontario.ca/laws/x (verified 2026-10-07)\nCourtSimplified").length > 0);
check("self-test: a raw value fails", problemsOn("The amount is undefined.").length > 0);
check("self-test: one section cited by two statements passes", problemsOn("The duty is in s. 3(1).\nThe limits on s. 3(1) follow.").length === 0);

if (failures) { console.log(`\n${failures} check(s) failed.`); process.exit(1); }
console.log("\nThe results step of every Small Claims kind, both sides: every check passed.");
