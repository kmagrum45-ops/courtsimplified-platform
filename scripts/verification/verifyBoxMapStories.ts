/**
 * THE BOX MAP'S FREE CHECK: EVERY BOX WHOSE ANSWER IS IN THE STORY IS FILLED, WITH THE STORY'S VALUE, ON EVERY PAGE AND FORM
 * THAT HAS THAT BOX (owner's standing job for Lane B, 27 Dec 2026, Part 1 item 4). No AI call: each page is rebuilt from the
 * saved real readings (scripts/verification/savedReadings/pages.ts, the same builder test:saved-readings uses), for the
 * stories F-1, S1, S2, S3 (Daniel), S4 and T5, every saved reading of each.
 *
 * What each story itself says is in boxMap/storyFacts.ts (copied word for word from the story). Where each value must appear
 * comes from the box map (boxMap/fields.ts): every page line whose label is that field's box (page 1, "Your case, together",
 * the Overview, the Case file), and every box of every Small Claims form map whose fact is that field. A page "has the box"
 * when the box map gives the page a line for that field; a form's box is checked:
 *   - on a form of the case's step (the forms the Forms tab offers): it must hold the story's value, and a blank box is a FAIL
 *     (the row shows the box's own reason);
 *   - on any other Small Claims form: a value it fills must be the story's value (a blank box there is not checked).
 * Values are compared after evening out spaces, commas, capitals and "Ontario"/"ON"; phone numbers by their digits; amounts
 * by their figure. A first-name and a last-name box are read together as one name.
 *
 * Output: one row per story, place and box: expected, shown (per reading where they differ), PASS or FAIL; then the facts a
 * page shows twice (the same line twice on one page). Exit 1 on any FAIL.
 *
 * Self-test (negative control): S3's page 1 with its claim number line taken out is reported FAIL for the claim number (the
 * owner's example of a failure it must catch: "S3's claim number SC-26-00412 is on Form 9A but missing as a 'from your story'
 * line on page 1").
 *
 * WHAT FAILURE THIS CATCHES: a value the story gives that a page or a form leaves out, or shows differently from another
 * page (a lost party detail, a claim number on the form but not on page 1, a further party missing from Form 1A).
 *
 * Run: node --import tsx scripts/verification/verifyBoxMapStories.ts [--report docs/spec/box-map/results.md]
 */
import fs from "node:fs";
import assert from "node:assert/strict";
import { savedStories } from "./savedReadings/savedCase";
import { pageViews, type PageViews } from "./savedReadings/pages";
import { STORY_FACTS, type StoryFacts, type StoryParty } from "./boxMap/storyFacts";
import { fieldOfFact, pageBoxOf, PAGE_BOXES, PAGE_ONE_DRAWS, type MapPage } from "./boxMap/fields";
import { FORM_MAPS } from "../../src/lib/case-system/forms/maps";
import { fillForm, type BoxResult, type FormContext } from "../../src/lib/case-system/forms/formMap";
import { formContextOf } from "../../src/lib/case-system/forms/formContext";
import { additionalParties, form1ACopies } from "../../src/lib/case-system/forms/maps/form1A";
import { readCheckpoint } from "../../src/lib/case-system/intakeCheckpoint";

// ---- Comparing values

// A quote mark around words ('TEST Sophie Roy') is not part of them; one inside a word (O'Brien) is.
const norm = (text: string): string => ` ${text.toLowerCase().replace(/[’‘]/g, "'").replace(/\bontario\b/g, "on").replace(/(^|\s)'|'(?=\s|$)/g, "$1 ").replace(/[,.;:()"“”]/g, " ").replace(/\s+/g, " ").trim()} `;
const digits = (text: string): string => text.replace(/\D/g, "");
const figures = (text: string): number[] => [...text.matchAll(/\$?\s?(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d\d))?/g)].map((found) => Number(found[1].replace(/,/g, "")) + (found[2] ? Number(found[2]) / 100 : 0));

type Detail = "name" | "street" | "city" | "province" | "postalCode" | "phone" | "email" | "alsoKnownAs" | "claimNumber" | "courtOffice" | "amount";

/** Does the shown text hold the expected value (whole words, after evening out)? */
function holds(detail: Detail, shown: string, expected: string): boolean {
  if (detail === "phone") return digits(shown).includes(digits(expected));
  if (detail === "amount") { const want = figures(expected)[0]; return figures(shown).some((figure) => figure === want); }
  return norm(shown).includes(norm(expected));
}

// ---- The story's facts as checkable items

type Who = { kind: "you" } | { kind: "other"; index: number } | { kind: "further"; index: number } | { kind: "people"; index: number } | { kind: "case" };
type Item = { detail: Detail; field: string; who: Who; party?: StoryParty; personName?: string; value: string };

const PARTY_DETAILS: readonly [keyof StoryParty, Detail, string][] = [
  ["name", "name", "party.name"], ["street", "street", "party.street"], ["city", "city", "party.city"], ["province", "province", "party.province"],
  ["postalCode", "postalCode", "party.postalCode"], ["phone", "phone", "party.phone"], ["email", "email", "party.email"], ["alsoKnownAs", "alsoKnownAs", "party.alsoKnownAs"],
];

function itemsOf(facts: StoryFacts): Item[] {
  const items: Item[] = [];
  const party = (who: Who, story: StoryParty) => { for (const [key, detail, field] of PARTY_DETAILS) if (story[key]) items.push({ detail, field, who, party: story, value: String(story[key]) }); };
  party({ kind: "you" }, facts.you);
  facts.yours.forEach((story, index) => party({ kind: "further", index }, story));
  facts.others.forEach((story, index) => party({ kind: "other", index }, story));
  facts.people.forEach((person, index) => {
    items.push({ detail: "name", field: "people", who: { kind: "people", index }, personName: person.name, value: person.name });
    if (person.street) items.push({ detail: "street", field: "people", who: { kind: "people", index }, personName: person.name, value: person.street });
    if (person.phone) items.push({ detail: "phone", field: "people", who: { kind: "people", index }, personName: person.name, value: person.phone });
  });
  if (facts.claimNumber) items.push({ detail: "claimNumber", field: "claimNumber", who: { kind: "case" }, value: facts.claimNumber });
  if (facts.courtOffice) items.push({ detail: "courtOffice", field: "courtOffice", who: { kind: "case" }, value: facts.courtOffice });
  if (facts.amount) items.push({ detail: "amount", field: "amount", who: { kind: "case" }, value: facts.amount });
  return items;
}

const whoWords = (item: Item, facts: StoryFacts): string => {
  const who = item.who;
  if (who.kind === "you") return "you";
  if (who.kind === "other") return facts.others.length > 1 ? `other party ${who.index + 1} (${item.party?.name})` : "the other party";
  if (who.kind === "further") return `also on your side (${item.party?.name})`;
  if (who.kind === "people") return `${facts.people[who.index].role} (${item.personName})`;
  return "the case";
};
const DETAIL_WORDS: Record<Detail, string> = { name: "name", street: "street address", city: "city", province: "province", postalCode: "postal code", phone: "phone", email: "email", alsoKnownAs: "other name", claimNumber: "claim number", courtOffice: "court office", amount: "amount" };

// ---- Pages

type Line = { label: string; value: string };
const linesOf = (text: string): Line[] => text.split("\n").map((line) => { const at = line.indexOf(": "); return at > 0 ? { label: line.slice(0, at), value: line.slice(at + 2) } : { label: "", value: line }; }).filter((line) => line.label);

const ADDRESS_DETAILS: ReadonlySet<Detail> = new Set(["street", "city", "province", "postalCode"]);
const PAGES: readonly MapPage[] = ["page1", "page2", "overview", "caseFile"];

/** The lines of a page that are this item's box; null when the page has no such box (the box map gives it none). */
function boxLines(page: MapPage, lines: readonly Line[], item: Item): Line[] | null {
  const fits = (label: string) => {
    const box = pageBoxOf(page, label);
    if (!box) return false;
    if (item.field === "people") return box.field === "people";
    if (box.field === item.field) return true;
    return ADDRESS_DETAILS.has(item.detail) && box.detail === "address";
  };
  const has = (pred: (label: string) => boolean) => PAGE_BOXES.some((box) => box.pages.includes(page) && (box.field === item.field || (ADDRESS_DETAILS.has(item.detail) && box.detail === "address")) && pred(box.label.source));
  const who = item.who;
  const name = item.party?.name ?? item.personName ?? "";
  const named = (line: Line) => norm(line.value).includes(norm(name));
  const ofName = (line: Line) => / of (.+)$/.exec(line.label)?.[1]?.trim() === name;
  if (who.kind === "case") {
    if (!has(() => true)) return null;
    return lines.filter((line) => fits(line.label));
  }
  if (who.kind === "people") {
    if (!PAGE_BOXES.some((box) => box.pages.includes(page) && box.field === "people")) return null;
    return lines.filter((line) => fits(line.label) && named(line));
  }
  if (who.kind === "you") {
    if (!has((source) => source.startsWith("^you ") || source.startsWith("^Your ") || source.startsWith("^Other name you use"))) return null;
    return lines.filter((line) => fits(line.label) && pageBoxOf(page, line.label)?.who === "you");
  }
  if (page === "page1") {
    // Each party's own numbered lines: "other:<n> street" (n from 1), "yours:<n> street" (n from 2: the person is 1).
    const prefix = who.kind === "other" ? `other:${who.index + 1} ` : `yours:${who.index + 2} `;
    return lines.filter((line) => line.label.startsWith(prefix) && fits(line.label));
  }
  if (page === "page2") {
    if (who.kind === "other" && who.index === 0) return lines.filter((line) => fits(line.label) && pageBoxOf(page, line.label)?.who === "other");
    if (item.detail === "alsoKnownAs") return null;
    return lines.filter((line) => /^Also (named|on your side)$/.test(line.label) && named(line));
  }
  // The Overview and the Case file: the other parties' names on one line; each party's details under its own name when there
  // are several ("Address of <name>"), else the one other party's "Their ..." lines.
  if (item.detail === "name") return lines.filter((line) => (line.label === "otherParty" || line.label === "Plaintiff" || ofName(line)) && named(line));
  const own = lines.filter((line) => ofName(line) && fits(line.label));
  if (own.length || lines.some(ofName)) return own;
  if (who.kind === "other" && who.index === 0) return lines.filter((line) => fits(line.label) && pageBoxOf(page, line.label)?.who === "other");
  return [];
}

// ---- Forms

type FormCheck = { form: string; box: string; shown: string; blank: boolean; step: boolean; detail: Detail; expected: string; group?: string };

function partyFor(facts: StoryFacts, kind: "plaintiff" | "defendant", index: number): StoryParty | undefined {
  const mine = [facts.you, ...facts.yours];
  const plaintiffs = facts.side === "bringing" ? mine : facts.others;
  const defendants = facts.side === "bringing" ? facts.others : mine;
  return (kind === "plaintiff" ? plaintiffs : defendants)[index];
}

const shownOf = (result: BoxResult): { shown: string; blank: boolean } =>
  result.state === "filled" ? { shown: String(result.value), blank: false }
    : result.state === "blank" ? { shown: `(blank: ${result.why})`, blank: true }
    : { shown: `(${result.state}: ${result.what})`, blank: true };

/** Every box of every Small Claims form whose field the story gives, with what it holds. */
function formChecks(facts: StoryFacts, ctx: FormContext, stepForms: ReadonlySet<string>): FormCheck[] {
  const checks: FormCheck[] = [];
  const witnesses = facts.people.filter((person) => person.role !== "contact");
  const additional = (() => {
    const mine = facts.yours;
    const extraPlaintiffs = facts.side === "bringing" ? mine : facts.others.slice(1);
    const extraDefendants = facts.side === "bringing" ? facts.others.slice(1) : mine;
    return [...extraPlaintiffs, ...extraDefendants];
  })();
  const fill = (formLabel: string, number: string, results: BoxResult[], boxes: Record<string, { kind: string; fact?: string }>, partyOffset: number) => {
    const step = stepForms.has(number);
    const names = new Map<string, { parts: { order: number; text: string; blank: boolean; box: string }[]; party: StoryParty }>();
    for (const result of results) {
      const entry = boxes[result.box];
      if (!entry || entry.kind !== "fill" || !entry.fact) continue;
      const fact = fieldOfFact(entry.fact);
      const { shown, blank } = shownOf(result);
      // A by-hand line naming the value counts as shown (Form 7A's shared "Also known as": the exact words to write).
      const push = (detail: Detail, expected: string, group?: string) => checks.push({ form: formLabel, box: result.box, shown, blank: blank && !(result.state === "blank" && holds(detail, result.why, expected)), step, detail, expected, ...(group ? { group } : {}) });
      if (fact.field === "claimNumber" && facts.claimNumber) push("claimNumber", facts.claimNumber);
      else if (fact.field === "courtOffice" && facts.courtOffice) push("courtOffice", facts.courtOffice);
      else if (fact.field === "amount" && facts.amount) push("amount", facts.amount);
      else if (fact.field === "people" && fact.party.kind === "people") {
        const person = witnesses[fact.party.index];
        if (!person) continue;
        if (fact.detail === "name") push("name", person.name);
        if (fact.detail === "address" && person.street) push("street", person.street);
        if (fact.detail === "phone" && person.phone) push("phone", person.phone);
      } else if (fact.field.startsWith("party.")) {
        const kind = fact.party.kind;
        const story = kind === "plaintiff" || kind === "defendant" ? partyFor(facts, kind, fact.party.index)
          : kind === "additional" ? additional[partyOffset + fact.party.index]
          : kind === "you" ? facts.you : undefined;
        if (kind === "plaintiffs" || kind === "defendants") {
          const side = facts.side === "bringing" === (kind === "plaintiffs") ? [facts.you, ...facts.yours] : facts.others;
          for (const each of side) push("name", each.name);
          continue;
        }
        if (!story) continue;
        if (fact.field === "party.name" && ["firstName", "secondName", "lastName"].includes(fact.detail ?? "")) {
          const key = `${formLabel}|${fact.party.kind}|${"index" in fact.party ? fact.party.index : ""}`;
          const held = names.get(key) ?? { parts: [], party: story };
          held.parts.push({ order: ["firstName", "secondName", "lastName"].indexOf(fact.detail ?? ""), text: blank ? "" : shown, blank, box: result.box });
          names.set(key, held);
          continue;
        }
        if (fact.detail === "contactBlock") { push("name", story.name); if (story.street) push("street", story.street); if (story.phone) push("phone", story.phone); continue; }
        if (fact.detail === "addressAndPhone") { if (story.street) push("street", story.street); if (story.phone) push("phone", story.phone); continue; }
        const detail = ({ "party.name": "name", "party.street": "street", "party.city": "city", "party.province": "province", "party.postalCode": "postalCode", "party.phone": "phone", "party.email": "email", "party.alsoKnownAs": "alsoKnownAs" } as Record<string, Detail>)[fact.field];
        const value = detail ? story[detail as keyof StoryParty] : undefined;
        if (detail && value) push(detail, value);
      }
    }
    // A name split across a first-name and a last-name box: read together.
    for (const held of names.values()) {
      const parts = held.parts.sort((a, b) => a.order - b.order);
      const joined = parts.map((part) => part.text).filter(Boolean).join(" ");
      const allBlank = parts.every((part) => part.blank);
      checks.push({ form: formLabel, box: parts.map((part) => part.box).join(" + "), shown: joined || parts[0].text || "(blank)", blank: allBlank, step, detail: "name", expected: held.party.name });
    }
  };
  for (const map of FORM_MAPS.filter((each) => each.court === "small-claims" && each.number !== "1A")) fill(map.number, map.number, fillForm(map, ctx), map.boxes as never, 0);
  // Form 1A: the copies Form 7A carries for further parties (pages.ts does the same), three to a copy.
  const form1A = FORM_MAPS.find((each) => each.id === "small-claims/1A");
  if (form1A && stepForms.has("7A")) form1ACopies(additionalParties(ctx.plaintiffs, ctx.defendants)).forEach((copy, index) => {
    // Checked as part of Form 7A, the step form it goes with.
    fill(`1A copy ${index + 1}`, "7A", fillForm(form1A, { ...ctx, additional: copy }), form1A.boxes as never, index * 3);
  });
  return checks;
}

// ---- Rows

type Row = { story: string; place: string; box: string; expected: string; shown: Map<string, string[]>; pass: boolean[] };

function addRow(rows: Map<string, Row>, story: string, place: string, box: string, expected: string, reading: string, shown: string, pass: boolean) {
  const key = `${story}|${place}|${box}|${expected}`;
  const row: Row = rows.get(key) ?? { story, place, box, expected, shown: new Map<string, string[]>(), pass: [] };
  row.shown.set(shown, [...(row.shown.get(shown) ?? []), reading]);
  row.pass.push(pass);
  rows.set(key, row);
}


function pageRows(rows: Map<string, Row>, facts: StoryFacts, views: PageViews, reading: string) {
  for (const page of PAGES) {
    const lines = linesOf(String(views[page as keyof PageViews] ?? "")).filter((line) => page !== "page1" || PAGE_ONE_DRAWS.test(line.label));
    for (const item of itemsOf(facts)) {
      const found = boxLines(page, lines, item);
      if (found === null) continue;
      const pass = found.some((line) => holds(item.detail, line.value, item.value));
      const shown = found.length ? [...new Set(found.map((line) => `${line.label}: ${line.value}`))].join(" | ") : "(no line)";
      addRow(rows, facts.id, page, `${whoWords(item, facts)}: ${DETAIL_WORDS[item.detail]}`, item.value, reading, shown, pass);
    }
  }
}

/** The same line twice on one page (Part 1 item 3: "every fact shown twice on one page"). */
function shownTwice(views: PageViews): string[] {
  const out: string[] = [];
  for (const page of PAGES) {
    const seen = new Map<string, number>();
    for (const line of String(views[page as keyof PageViews] ?? "").split("\n").map((each) => each.trim()).filter(Boolean)) seen.set(line, (seen.get(line) ?? 0) + 1);
    for (const [line, count] of seen) if (count > 1) out.push(`${page}: "${line.slice(0, 140)}" x${count}`);
  }
  return out;
}

const cell = (text: string) => text.replace(/\|/g, "\\|").replace(/\n/g, " / ");

async function main() {
  const reportAt = process.argv.includes("--report") ? process.argv[process.argv.indexOf("--report") + 1] : null;
  const stories = savedStories();
  const rows = new Map<string, Row>();
  const twice = new Map<string, Set<string>>();

  // Self-test first: the owner's example of a failure (S3's page 1 without its claim number line) is caught.
  {
    const s3 = stories.find((story) => story.id === "S3")!;
    const facts = STORY_FACTS.find((each) => each.id === "S3")!;
    const { views } = pageViews(s3, s3.readings[0] ?? null);
    const cut = { ...views, page1: views.page1.split("\n").filter((line) => !line.startsWith("Claim number:")).join("\n") };
    const test = new Map<string, Row>();
    pageRows(test, facts, cut, "self-test");
    const row = [...test.values()].find((each) => each.place === "page1" && each.expected === "SC-26-00412");
    assert.ok(row && row.pass.every((pass) => !pass), "self-test: S3's page 1 without its claim number line must be a FAIL");
    console.log("PASS  self-test: S3's page 1 without \"Claim number: SC-26-00412\" is reported FAIL");
  }

  for (const facts of STORY_FACTS) {
    const story = stories.find((each) => each.id === facts.id);
    if (!story) throw new Error(`no saved story ${facts.id}`);
    story.readings.forEach((reading, index) => {
      const label = `r${index + 1}${reading.platform ? ` ${reading.platform}` : ""}`;
      const { built, views } = pageViews(story, reading);
      pageRows(rows, facts, views, label);
      for (const line of shownTwice(views)) { const set = twice.get(facts.id) ?? new Set(); set.add(line); twice.set(facts.id, set); }
      const stepForms = new Set(Object.keys(views.forms).map((key) => key.split(":")[0].replace(/-\d+$/, "")));
      const ctx = formContextOf(readCheckpoint(built.master.intakeCheckpoint, "small-claims"), built.master);
      for (const check of formChecks(facts, ctx, stepForms)) {
        if (check.blank && !check.step) continue;
        const pass = !check.blank && holds(check.detail, check.shown, check.expected);
        addRow(rows, facts.id, `form ${check.form}${check.step ? " (step form)" : ""}`, check.box, check.expected, label, check.shown, pass);
      }
    });
  }

  const all = [...rows.values()];
  const failed = all.filter((row) => row.pass.some((pass) => !pass));
  const shownWords = (row: Row) => row.shown.size === 1 ? [...row.shown.keys()][0] : [...row.shown].map(([shown, readings]) => `${readings.join(",")}: ${shown}`).join(" || ");
  const resultWords = (row: Row) => row.pass.every(Boolean) ? "PASS" : row.pass.some(Boolean) ? `FAIL (${row.pass.filter((pass) => !pass).length} of ${row.pass.length} readings)` : "FAIL";

  for (const row of failed) console.log(`FAIL  ${row.story} | ${row.place} | ${row.box} | expected "${row.expected}" | shown ${shownWords(row).slice(0, 200)}`);
  console.log(`\n${all.length} rows: ${all.length - failed.length} PASS, ${failed.length} FAIL; ${[...twice.values()].reduce((sum, set) => sum + set.size, 0)} lines shown twice on one page`);

  if (reportAt) {
    const out: string[] = [
      "# Box map check: first results",
      "",
      `Generated by \`node --import tsx scripts/verification/verifyBoxMapStories.ts --report ${reportAt}\` (no AI calls: the saved real readings). Do not edit by hand.`,
      "",
      `Stories: ${STORY_FACTS.map((facts) => `${facts.id} (${stories.find((each) => each.id === facts.id)?.readings.length ?? 0} readings)`).join(", ")}. ${all.length} rows: **${all.length - failed.length} PASS, ${failed.length} FAIL**.`,
      "",
      "A row is one story, place and box. \"Shown\" lists what each saved reading shows when they differ (r1, r2, ...). A form of the case's step is marked \"(step form)\": a blank box there is a FAIL. On any other form only a filled value is compared.",
      "",
      "## FAIL rows",
      "",
      "| Story | Page or form | Box | Expected | Shown | Result |",
      "|---|---|---|---|---|---|",
      ...failed.map((row) => `| ${row.story} | ${row.place} | ${cell(row.box)} | ${cell(row.expected)} | ${cell(shownWords(row))} | ${resultWords(row)} |`),
      "",
      "## Facts shown twice on one page",
      "",
      "The same line twice on one page, as the page's own shared functions build it (pages.ts). To be confirmed on screen.",
      "",
      ...[...twice].flatMap(([story, lines]) => [...lines].map((line) => `- ${story}: ${cell(line)}`)),
      "",
      "## Every row",
      "",
      "| Story | Page or form | Box | Expected | Shown | Result |",
      "|---|---|---|---|---|---|",
      ...all.map((row) => `| ${row.story} | ${row.place} | ${cell(row.box)} | ${cell(row.expected)} | ${cell(shownWords(row))} | ${resultWords(row)} |`),
      "",
    ];
    fs.writeFileSync(reportAt, out.join("\n"));
    console.log(`report: ${reportAt}`);
  }
  if (failed.length) process.exitCode = 1;
}

void main();
