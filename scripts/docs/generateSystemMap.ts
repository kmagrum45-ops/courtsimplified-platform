/**
 * THE SYSTEM MAP, GENERATED (site owner, 29 Dec 2026, step A of the memory work: "a GENERATED map (script, rebuilt in CI
 * on every PR; never hand-written) ... for every case-record fact: files that WRITE it, READ it ... where it is stored";
 * the three goals: "forms get filled in right and questions are not repeated and the site understands the stories").
 *
 * Writes docs/system-map.md (plain words, one section per fact) and docs/system-map.json (the same, for a machine). Built
 * only from what the code already declares, so it cannot drift from it:
 *   - the fields (scripts/verification/boxMap/fields.ts FIELDS): where each is stored, where it comes from, where it is
 *     confirmed, what shows when it is empty;
 *   - the form boxes (src/lib/case-system/forms/maps FORM_MAPS): each box and the fact it reads, through fieldOfFact;
 *   - the page lines (PAGE_BOXES): which page draws which field, and the shared function that draws it;
 *   - the places a fact is asked, offered or confirmed, and what stops it being asked again (caseFile/factPlaces.ts);
 *   - what the stories state that their saved readings did not capture (savedReadings/storyFactsMisses.json, check 12).
 * Then the three goals' lists of what is wrong today: goal 1, a form box blank because the record does not hold its fact,
 * or reading a fact no field owns, or reading more than one place; goal 2, a place that asks or offers a fact another place
 * already has (test:fact-places violationsOf); goal 3, a fact a story states that its reading did not capture.
 *
 * Run: npm run docs:system-map (writes both files; they are not committed, like SITE_MAP.md's generated part, so no form PR
 * fails on a stale copy). CI runs npm run test:system-map on every PR: it rebuilds the map, writes it to the job summary,
 * and fails on (step B of the memory work, 29 Dec 2026): a Small Claims box whose fact no field owns (a new box nobody
 * placed in the map); a Small Claims box reading two stores that is not on scripts/docs/systemMapKnown.json with its
 * reason, or a listed one that no longer does (shrink-only); any place asking or offering a fact another place already
 * has (goal 2, 0 today). Goal 3's misses are guarded by test:saved-readings check 12 (shrink-only).
 * No AI call, no network. States no law.
 */
import fs from "node:fs";
import path from "node:path";
import { FIELDS, fieldOfFact, PAGE_BOXES, PAGE_TITLES } from "../verification/boxMap/fields";
import { FORM_MAPS, neededFacts } from "../../src/lib/case-system/forms/maps";
import { FACT_PLACES, HELD_BY_READER } from "../../src/lib/case-system/caseFile/factPlaces";
import { SLOT_FACTS } from "../../src/lib/case-system/caseFile/slotFacts";
import { heldFile, violationsOf } from "../verification/verifyFactPlaces";

const MD = path.join("docs", "system-map.md");
const JSON_OUT = path.join("docs", "system-map.json");
const MISSES = path.join("scripts", "verification", "savedReadings", "storyFactsMisses.json");
/** The Small Claims boxes known to read two stores, each with its reason (step B: shrink-only). */
const KNOWN = path.join("scripts", "docs", "systemMapKnown.json");
const check = process.argv.includes("--check");

type Box = { form: string; court: string; box: string; fact: string; field: string; stores: string[] };

/**
 * The stores a box's fact string names. "defendants[0].lastName | defendants[0].companyName" is one store (the party, as a
 * person or a company); "plaintiffs[0].street | ownClaim.party.street" is two. A raw answer named beside an owner in words
 * ("the claim number (claimNumberOf) | answers[...]") is the question that feeds that owner, so it is the same store.
 */
function storesOf(fact: string): string[] {
  const stores = [...new Set(fact.split("|").map((alternative) => {
    const text = alternative.trim();
    const match = /^(\w+\[\d+\])/.exec(text) ?? /^(answers\["[^"]+"\])/.exec(text) ?? /^(ownClaim\.party)/.exec(text);
    return match ? match[1] : text.replace(/\s*\(the only \w+\)$/, "");
  }))];
  const owner = stores.some((store) => !/^(\w+\[\d+\]|answers\[|ownClaim\.party)/.test(store));
  return owner ? stores.filter((store) => !store.startsWith("answers[")) : stores;
}

function formBoxes(): Box[] {
  return FORM_MAPS.flatMap((map) => Object.entries(map.boxes).flatMap(([box, entry]) => {
    if (entry.kind !== "fill") return [];
    const field = fieldOfFact(entry.fact);
    return [{ form: map.number, court: map.court, box, fact: entry.fact, field: field.field, stores: storesOf(entry.fact) }];
  }));
}

type Needed = { court: string; fact: string; boxes: number; forms: string[] };
function grouped(rows: { court: string; fact: string; form: string }[]): Needed[] {
  const out = new Map<string, Needed>();
  for (const row of rows) {
    const key = `${row.court}|${row.fact}`;
    const hit = out.get(key) ?? { court: row.court, fact: row.fact, boxes: 0, forms: [] };
    hit.boxes += 1;
    if (!hit.forms.includes(row.form)) hit.forms.push(row.form);
    out.set(key, hit);
  }
  return [...out.values()].sort((a, b) => a.court.localeCompare(b.court) || b.boxes - a.boxes || a.fact.localeCompare(b.fact));
}

function build() {
  const boxes = formBoxes();
  const sc = boxes.filter((box) => box.court === "small-claims");
  const blank = neededFacts();
  const courtOf = new Map(FORM_MAPS.map((m) => [m.id, m.court] as const));
  const formNumber = new Map(FORM_MAPS.map((m) => [m.id, m.number] as const));
  const places = FACT_PLACES.flatMap((place) => place.facts.map((row) => ({ place: place.id, name: place.name, at: place.at, fact: row.fact as string, kind: row.kind, courts: [...row.courts], gate: row.gate.by === "own-copy" ? `own copy (${row.gate.copy})` : row.gate.by })));
  const repeats = violationsOf(FACT_PLACES, heldFile()).map((v) => ({ court: v.court, fact: v.fact, place: v.place, other: v.other, why: v.why }));
  const misses = (JSON.parse(fs.readFileSync(MISSES, "utf8")) as { misses: string[] }).misses.map((line) => {
    const [story, reading, at, value] = line.split(" | ");
    return { story, reading, at, value, kind: at.startsWith("contact:") ? "contact" : at.startsWith("amount.part") ? "amount part" : at.startsWith("amount.") ? "amount" : at.startsWith("event:") ? "event" : at.startsWith("person:") ? "person" : "party" };
  });
  const facts = FIELDS.map((field) => ({
    id: field.id, what: field.what, stored: field.record, comesFrom: field.source, confirmed: field.confirmed, whenEmpty: field.empty,
    formBoxes: sc.filter((box) => box.field === field.id).map((box) => `${box.form}: ${box.box}`),
    pageLines: PAGE_BOXES.filter((line) => line.field === field.id).map((line) => `${line.pages.map((page) => PAGE_TITLES[page] ?? page).join(", ")}: ${line.drawnBy}`),
  }));
  const caseFacts = [...new Set([...SLOT_FACTS, ...Object.keys(HELD_BY_READER), ...places.map((row) => row.fact)])].sort().map((fact) => ({
    fact, heldBy: (SLOT_FACTS as readonly string[]).includes(fact) ? "a case-file slot (caseFile.ts caseFileOf)" : HELD_BY_READER[fact as keyof typeof HELD_BY_READER] ? `caseFile.ts ${HELD_BY_READER[fact as keyof typeof HELD_BY_READER]}` : "not held by the case file",
    places: places.filter((row) => row.fact === fact).map((row) => `${row.kind} at ${row.name} (${row.at}; ${row.courts.join(", ")}; stopped by: ${row.gate})`),
  }));
  const goal1 = {
    blankForLackOfFact: grouped(blank.map((row) => ({ court: courtOf.get(row.form) ?? "?", fact: row.fact, form: formNumber.get(row.form) ?? row.form }))),
    smallClaimsBoxNoField: sc.filter((box) => box.field === "unmapped").map((box) => `${box.form}: ${box.box} (${box.fact})`),
    smallClaimsBoxReadsTwoPlaces: grouped(sc.filter((box) => box.stores.length > 1).map((box) => ({ court: box.court, fact: box.stores.join("  OR  "), form: box.form }))),
    otherCourtsNotYetMapped: boxes.filter((box) => box.court !== "small-claims").length,
  };
  return { facts, caseFacts, goal1, goal2: repeats, goal3: misses, counts: { formBoxes: boxes.length, smallClaimsBoxes: sc.length, places: places.length } };
}

function markdown(map: ReturnType<typeof build>): string {
  const list = (items: string[], none = "None.") => (items.length ? items.map((item) => `- ${item}`) : [none]);
  const byKind = (kind: string) => map.goal3.filter((miss) => miss.kind === kind);
  return [
    "# The system map",
    "",
    "Generated by `npm run docs:system-map` from the code (scripts/docs/generateSystemMap.ts), never by hand, and rebuilt by CI on",
    "every pull request (the job summary of `test:system-map`). Before any fix, look up the fact here, list every place that writes",
    "and reads it, and change them together.",
    "",
    `${map.facts.length} fields, ${map.counts.formBoxes} filled form boxes (${map.counts.smallClaimsBoxes} Small Claims), ${map.counts.places} places a fact is asked, offered or confirmed.`,
    "",
    "## What is wrong today, by goal",
    "",
    "### Goal 1: forms filled in right (each box from the one stored fact)",
    "",
    `**Boxes left blank because the case record does not hold their fact**, by court and the fact they need (${map.goal1.blankForLackOfFact.reduce((n, row) => n + row.boxes, 0)} boxes, ${map.goal1.blankForLackOfFact.length} facts). Many are the person's own choice or sworn evidence, filled by hand on purpose; each still needs a place in the record before the form can carry it:`,
    "",
    ...["small-claims", "civil", "family"].flatMap((court) => { const rows = map.goal1.blankForLackOfFact.filter((row) => row.court === court); return rows.length ? [`- ${court} (${rows.reduce((n, row) => n + row.boxes, 0)} boxes):`, ...rows.map((row) => `  - ${row.boxes} on ${row.forms.join(", ")}: ${row.fact}`)] : []; }),
    "",
    `**Small Claims boxes reading a fact no field owns** (${map.goal1.smallClaimsBoxNoField.length}):`,
    "",
    ...list(map.goal1.smallClaimsBoxNoField),
    "",
    `**Small Claims boxes that read a fact from more than one store** (${map.goal1.smallClaimsBoxReadsTwoPlaces.reduce((n, row) => n + row.boxes, 0)} boxes): each needs its code read to say whether it is one fact kept twice (a break) or a choice between two parties:`,
    "",
    ...list(map.goal1.smallClaimsBoxReadsTwoPlaces.map((row) => `${row.boxes} on ${row.forms.join(", ")}: ${row.fact}`)),
    "",
    `Civil and Family boxes (${map.goal1.otherCourtsNotYetMapped}) are not yet mapped to fields: the box map covers Small Claims.`,
    "",
    "### Goal 2: questions not repeated",
    "",
    `**A place that asks or offers a fact another place already has** (test:fact-places; ${map.goal2.length}):`,
    "",
    ...list(map.goal2.map((v) => `${v.court}: ${v.fact} at ${v.place} (also at ${v.other}): ${v.why}`)),
    "",
    "### Goal 3: the site understands the stories",
    "",
    `**What a story states that its saved reading did not capture into its fact** (test:saved-readings check 12; ${map.goal3.length} across the saved readings):`,
    "",
    ...["contact", "amount part", "amount", "person", "party", "event"].flatMap((kind) => (byKind(kind).length ? [`- ${kind} (${byKind(kind).length}):`, ...byKind(kind).map((miss) => `  - ${miss.story} (${miss.reading}): ${miss.at} = ${miss.value}`)] : [])),
    "",
    "## Each field: where it is stored, where it comes from, who reads it",
    "",
    ...map.facts.flatMap((fact) => [
      `### ${fact.id}: ${fact.what}`,
      "",
      `- Stored: ${fact.stored}`,
      `- Comes from: ${fact.comesFrom}`,
      `- Confirmed: ${fact.confirmed}`,
      `- When empty: ${fact.whenEmpty}`,
      `- Small Claims form boxes (${fact.formBoxes.length}): ${fact.formBoxes.join("; ") || "none"}`,
      `- Page lines (${fact.pageLines.length}): ${fact.pageLines.join("; ") || "none"}`,
      "",
    ]),
    "## Each case fact: where it is asked, offered or confirmed",
    "",
    ...map.caseFacts.flatMap((fact) => [`### ${fact.fact}`, "", `- Held by: ${fact.heldBy}`, ...list(fact.places, "- Never asked, offered or confirmed on a screen."), ""]),
  ].join("\n");
}

const map = build();
const md = `${markdown(map)}\n`;
const json = `${JSON.stringify(map, null, 2)}\n`;
fs.writeFileSync(MD, md);
fs.writeFileSync(JSON_OUT, json);
if (check && process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
console.log(`system map: ${map.facts.length} fields, ${map.caseFacts.length} case facts; goal 1: ${map.goal1.blankForLackOfFact.length} facts leave boxes blank, ${map.goal1.smallClaimsBoxNoField.length} with no field, ${map.goal1.smallClaimsBoxReadsTwoPlaces.reduce((n, row) => n + row.boxes, 0)} boxes reading two stores; goal 2: ${map.goal2.length}; goal 3: ${map.goal3.length}`);
if (check) {
  let failed = 0;
  const say = (ok: boolean, pass: string, fail: string) => {
    console.log(ok ? `PASS system map: ${pass}` : `FAIL system map: ${fail}`);
    if (!ok) failed += 1;
  };
  const unowned = map.goal1.smallClaimsBoxNoField;
  say(unowned.length === 0, "every Small Claims box reads a fact a field owns", `${unowned.length} Small Claims box(es) read a fact no field owns; add it to scripts/verification/boxMap/fields.ts:\n${unowned.join("\n")}`);
  // Step B of the memory work (site owner, 29 Dec 2026: "each fact exactly ONE storage place ... a new fact or reader must
  // appear in the regenerated map or the PR fails"). A box reading a fact from two stores is on the known list, each with
  // its reason, or the PR fails; a listed box that no longer reads two stores fails until its line is deleted (shrink-only).
  const known = (JSON.parse(fs.readFileSync(KNOWN, "utf8")) as { twoStores: { box: string; why: string }[] }).twoStores;
  const twoNow = formBoxes().filter((box) => box.court === "small-claims" && box.stores.length > 1).map((box) => `${box.form}: ${box.box} | ${box.stores.join("  OR  ")}`);
  const fresh = twoNow.filter((key) => !known.some((entry) => entry.box === key));
  const gone = known.filter((entry) => !twoNow.includes(entry.box)).map((entry) => entry.box);
  say(fresh.length === 0, `every Small Claims box reading two stores is known, with its reason (${twoNow.length}, ${KNOWN})`, `${fresh.length} new Small Claims box(es) read a fact from two stores; keep the fact in one store, or add the box to ${KNOWN} with why it is a choice and not one fact kept twice:\n${fresh.join("\n")}`);
  say(gone.length === 0, "the known list holds only boxes that still read two stores", `${gone.length} listed box(es) now read one store; delete their lines from ${KNOWN}:\n${gone.join("\n")}`);
  say(known.every((entry) => entry.why.trim().length > 0), "every known two-store box says why", `a line in ${KNOWN} has no reason`);
  // Goal 2 is clear today: no place asks or offers a fact another place already has. It stays clear (test:fact-places keeps
  // the places themselves; this keeps the map's count at 0).
  say(map.goal2.length === 0, "no place asks or offers a fact another place already has (goal 2: 0)", `${map.goal2.length} place(s) ask or offer a fact another place already has:\n${map.goal2.map((v) => `${v.court}: ${v.fact} at ${v.place} (also at ${v.other})`).join("\n")}`);
  process.exit(failed ? 1 : 0);
}
