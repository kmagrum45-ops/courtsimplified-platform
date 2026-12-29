/**
 * THE BOX MAP'S FREE CHECK: EVERY BOX WHOSE ANSWER IS IN THE STORY IS FILLED, WITH THE STORY'S VALUE, ON EVERY PAGE AND FORM
 * THAT HAS THAT BOX (owner's standing job for Lane B, 27 Dec 2026, Part 1 item 4). No AI call: each page is rebuilt from the
 * saved real readings (scripts/verification/savedReadings/pages.ts, the same builder test:saved-readings uses), for the
 * stories F-1, S1, S2, S3 (Daniel), S4, T5 and L-1, every saved reading of each.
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
 * The parties as a whole (owner, 27 Dec 2026, story L-1): on every page and form, exactly as many parties on the other side
 * as the story names (a third defendant after confirming is a FAIL); each one a person or a business as the story makes clear
 * (page 1's name line, the form's name boxes); and no page asking for the full legal name of a business whose incorporation
 * the story does not know. The reasons on a form are numbered 1 to n, their paragraphs in date order, with no phone, email or
 * postal code. Form 9A page 3's "Reasons for disagreeing", on the person sued's step form, is filled and never the reasons
 * again: no reasons paragraph word for word, and "See paragraph(s) N above" only for paragraphs the reasons have (the owner's
 * item 2 of 28 Dec 2026). A value the person types on page 1 that the story does not write is listed as "checked live only".
 *
 * Before and after "Yes, this is right" (the owner's rule of 28 Dec 2026, corrected the same day: "every party detail the
 * story gives or the test types fills EVERY place the box map says requires it ... with the same value, before and after
 * 'Yes, this is right', and is never asked for again once given. Nothing is added to pages the box map doesn't list"): page 1
 * and page 2 are the case before Yes, the Overview and the Case file after it, and each box of a step form that holds a
 * party detail is checked on both: after Yes it holds the value; before Yes it holds the value or the box map's own waiting
 * words for a value the story gives and the person has not confirmed (FORM_BOX_WHY.storyNotConfirmed, the section 4 rule),
 * never "Missing" or "not given". Stories: F-1, S1 to S4, T5, L-1 and M-1 (the owner's Chrome test of 28 Dec 2026, a
 * company whose address and email the story writes in one block after its name). On main before the fix, M-1 had 31 FAIL
 * rows (the reading's checker refused the whole block as "the person's own address").
 *
 * Output: one row per story, place and box: expected, shown (per reading where they differ), PASS or FAIL; then the facts a
 * page shows twice (the same line twice on one page). A story with no saved reading yet is one FAIL row. Exit 1 on any FAIL.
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
import { buildSavedCase, savedStories } from "./savedReadings/savedCase";
import { FORM_BOX_WHY } from "../../src/lib/case-system/copy/formBoxCopy";
import { type PageViews } from "./savedReadings/pages";
import { boxMapViews, AGAINST_LABEL, LISTED_LABEL } from "./boxMap/views";
import { STORY_FACTS, type StoryFacts, type StoryParty } from "./boxMap/storyFacts";
import { fieldOfFact, pageBoxOf, PAGE_BOXES, type MapPage } from "./boxMap/fields";
import { FORM_MAPS } from "../../src/lib/case-system/forms/maps";
import { fillForm, type BoxResult, type FormContext } from "../../src/lib/case-system/forms/formMap";
import { formContextOf } from "../../src/lib/case-system/forms/formContext";
import { additionalParties, form1ACopies } from "../../src/lib/case-system/forms/maps/form1A";
import { readCheckpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { partyName } from "../../src/lib/case-system/parties/parties";

// ---- Comparing values

// A quote mark around words ('TEST Sophie Roy') is not part of them; one inside a word (O'Brien) is.
const norm = (text: string): string => ` ${text.toLowerCase().replace(/[’‘]/g, "'").replace(/\bontario\b/g, "on").replace(/(^|\s)'|'(?=\s|$)/g, "$1 ").replace(/[,.;:()"“”]/g, " ").replace(/\s+/g, " ").trim()} `;
const digits = (text: string): string => text.replace(/\D/g, "");
const figures = (text: string): number[] => [...text.matchAll(/\$?\s?(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d\d))?/g)].map((found) => Number(found[1].replace(/,/g, "")) + (found[2] ? Number(found[2]) / 100 : 0));

type Detail = "name" | "street" | "city" | "province" | "postalCode" | "phone" | "email" | "alsoKnownAs" | "claimNumber" | "courtOffice" | "amount" | "kind" | "count" | "reasons" | "disagree";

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

/**
 * A party as page 1 first draws it: a value the person types on page 1 (StoryParty.notInStory) is not one of page 1's story
 * entries, so page 1 makes no row for it (listed under "Checked live only", for the live tester). The saved case holds the
 * typed answer (the saved reading's `given`, applied by savedCase.ts), so page 2, the Overview, the Case file and the forms
 * check it.
 */
export function visibleOf(party: StoryParty): StoryParty {
  const out: StoryParty = { ...party };
  for (const key of party.notInStory ?? []) delete out[key];
  return out;
}

/** "<story>: <who> <detail> = <value>" for every value typed on page 1, for the report. */
function typedOnPageOne(facts: StoryFacts): string[] {
  const all = [{ who: "you", party: facts.you }, ...facts.yours.map((party) => ({ who: `also on your side (${party.name})`, party })), ...facts.others.map((party, index) => ({ who: facts.others.length > 1 ? `other party ${index + 1} (${party.name})` : "the other party", party }))];
  const typed = all.flatMap(({ who, party }) => (party.notInStory ?? []).map((key) => `${facts.id}: ${who} ${DETAIL_WORDS[key as Detail] ?? key} = ${String(party[key])}`));
  const asked = (facts.askedOnPageOne ?? []).map((key) => `${facts.id}: the case ${DETAIL_WORDS[key]} = ${String(facts[key])} (asked and answered on page 1; later pages are checked)`);
  return [...typed, ...asked];
}

function itemsOf(facts: StoryFacts, page: MapPage): Item[] {
  const items: Item[] = [];
  const party = (who: Who, all: StoryParty) => {
    const story = page === "page1" ? visibleOf(all) : all; for (const [key, detail, field] of PARTY_DETAILS) if (story[key]) items.push({ detail, field, who, party: story, value: String(story[key]) }); };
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
const DETAIL_WORDS: Record<Detail, string> = { name: "name", street: "street address", city: "city", province: "province", postalCode: "postal code", phone: "phone", email: "email", alsoKnownAs: "business name or other name", claimNumber: "claim number", courtOffice: "court office", amount: "amount", kind: "person or business", count: "number of parties", reasons: "reasons", disagree: "why you disagree" };

// ---- Pages

type Line = { label: string; value: string };
const linesOf = (text: string): Line[] => text.split("\n").map((line) => { const at = line.indexOf(": "); return at > 0 ? { label: line.slice(0, at), value: line.slice(at + 2) } : { label: "", value: line }; }).filter((line) => line.label);

const ADDRESS_DETAILS: ReadonlySet<Detail> = new Set(["street", "city", "province", "postalCode"]);
/** A party's own details (the owner's rule of 28 Dec 2026 is about these), as the form checks name them. */
const PARTY_DETAIL_WORDS: ReadonlySet<Detail> = new Set(["name", "street", "city", "province", "postalCode", "phone", "email", "alsoKnownAs"]);
const PAGES: readonly MapPage[] = ["page1", "page2", "overview", "caseFile"];

/** A page 2 party line's own name: the first of its details (boxMap/views.ts "Other party listed"). */
const firstName = (line: Line) => norm(line.value.split(", ")[0] ?? "");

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
    const own = lines.filter((line) => line.label.startsWith(prefix) && fits(line.label));
    // A business page 1 first names only in the "X of Y" question (L-1's TEST Brightline Renovations): that line is its name.
    if (!own.length && who.kind === "other" && item.detail === "name") {
      const asked = lines.filter((line) => line.label === AGAINST_LABEL && norm(line.value.split(" | ")[1] ?? "") === norm(name));
      if (asked.length) return asked;
    }
    return own;
  }
  if (page === "page2") {
    // Parties the record already holds (answered on page 1, as L-1's "sue both"): each one's own line, its name first.
    const listed = lines.filter((line) => line.label === LISTED_LABEL);
    if (who.kind === "other" && listed.length) return listed.filter((line) => firstName(line) === norm(name));
    if (who.kind === "other" && who.index === 0) return lines.filter((line) => fits(line.label) && pageBoxOf(page, line.label)?.who === "other");
    if (item.detail === "alsoKnownAs") return null;
    return lines.filter((line) => /^Also (named|on your side)$/.test(line.label) && named(line));
  }
  // The Overview and the Case file: the other parties' names on one line; each party's details under its own name when there
  // are several ("Address of <name>"), else the one other party's "Their ..." lines.
  if (item.detail === "name") return lines.filter((line) => (line.label === "otherParty" || line.label === "Plaintiff" || ofName(line)) && named(line));
  // With several other parties, each one's address is "Their address: <name>: <address>" (storyLines.ts heldOtherAddresses,
  // since #992): that party's own line, its name taken off. Before, these read as "(no line)" for F-1, S1 and L-1.
  if (who.kind === "other" && ADDRESS_DETAILS.has(item.detail)) {
    const theirs = lines.filter((line) => line.label === "Their address" && line.value.startsWith(`${name}: `));
    if (theirs.length) return theirs.map((line) => ({ label: line.label, value: line.value.slice(name.length + 2) }));
  }
  const own = lines.filter((line) => ofName(line) && fits(line.label));
  if (own.length || lines.some(ofName)) return own;
  if (who.kind === "other" && who.index === 0) return lines.filter((line) => fits(line.label) && pageBoxOf(page, line.label)?.who === "other");
  return [];
}

// ---- Forms

/**
 * `pass`, when set, is the check's own verdict (kind, count, reasons), not a comparison of shown with expected. `decide`, when
 * set, is a question for the owner: the row is listed under "Owner to decide", neither PASS nor FAIL.
 */
type FormCheck = { form: string; box: string; shown: string; blank: boolean; step: boolean; detail: Detail; expected: string; group?: string; pass?: boolean; decide?: string };

/**
 * The owner's date-order rule was stated for Form 7A's reasons (L-1). A defence (Form 9A, 10A) follows the owner's approved
 * A1 frames: who I am, what I accept or deny, the plaintiff's claim, then the defendant's own account; whether the claim's
 * paragraph may come before an earlier dated account is put to the owner (Lane A, 27 Dec 2026). Numbering and contact
 * details stay a FAIL on every form.
 */
const DATE_ORDER_RULE_FORMS: ReadonlySet<string> = new Set(["7A"]);
const DEFENCE_ORDER_QUESTION = "Owner to decide: may a defence's paragraph restating the plaintiff's claim come before the defendant's own earlier dated account? (the date-order rule was stated for Form 7A)";

// ---- Reasons: numbered 1 to n, paragraphs in date order, no phone, email or postal code (owner, 27 Dec 2026, for L-1; held
// to every story, as a court document is written).

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
// A date, with or without its year ("October 1 to October 14, 2026": the first takes the next year the paragraph writes).
const DATE = /\b(January|February|March|April|May|June|July|August|September|October|November|December) (\d{1,2})(?:, (\d{4}))?\b/gi;
// The closing paragraph that says what the person asks for is not an event: its dates (interest "from July 31, 2026") are
// not part of the order.
const ASKS_FOR = /^\d+\.\s+(?:I|We|The plaintiffs?|The defendants?)\s+(?:want|claim|ask)/i;
const PHONE = /\b\d{3}[-. ]\d{3}[-. ]\d{4}\b/;
const EMAIL = /\b[\w.+-]+@[\w-]+\.[\w.-]+\b/;
const POSTAL_CODE = /\b[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z] ?\d[ABCEGHJ-NPRSTV-Z]\d\b/i;

/** What is wrong with a reasons text; empty when it is numbered 1..n, its paragraphs' first full dates in order, and it holds no contact detail. */
export function reasonsProblems(text: string): string[] {
  const problems: string[] = [];
  const paragraphs = text.split(/\n(?=\d+\.\s)/).map((each) => each.trim()).filter(Boolean);
  const numbers = paragraphs.map((each) => Number(/^(\d+)\.\s/.exec(each)?.[1] ?? NaN));
  const unnumbered = numbers.findIndex((number, index) => number !== index + 1);
  if (unnumbered >= 0) problems.push(`not numbered 1 to ${paragraphs.length} (paragraph ${unnumbered + 1} starts "${paragraphs[unnumbered].slice(0, 30)}")`);
  let last: { when: number; words: string } | null = null;
  for (const paragraph of paragraphs) {
    if (ASKS_FOR.test(paragraph)) continue;
    const dates = [...paragraph.matchAll(DATE)];
    const firstAt = dates.findIndex((each) => each[3] || dates.slice(dates.indexOf(each) + 1).some((later) => later[3]));
    if (firstAt < 0) continue;
    const found = dates[firstAt];
    const year: number = Number(found[3] ?? dates.slice(firstAt + 1).find((later) => later[3])?.[3]);
    const when: number = year * 10000 + (MONTHS.indexOf(found[1].toLowerCase()) + 1) * 100 + Number(found[2]);
    if (last && when < last.when) problems.push(`not in date order ("${found[0]}" after "${last.words}")`);
    last = { when, words: found[0] };
  }
  for (const [name, pattern] of [["a phone number", PHONE], ["an email address", EMAIL], ["a postal code", POSTAL_CODE]] as const) {
    const found = pattern.exec(text);
    if (found) problems.push(`holds ${name} ("${found[0]}")`);
  }
  return problems;
}

/**
 * What is wrong with Form 9A page 3's "Reasons for disagreeing" text, given the form's reasons (the owner's item 2 of 28 Dec
 * 2026, #990: it never repeats the reasons; when all of it is already told it says "See paragraph(s) N above"). Empty when
 * it repeats no paragraph of the reasons word for word, every paragraph it points to is one of the reasons' paragraphs, and
 * it holds no phone, email or postal code.
 */
export function disagreeProblems(text: string, reasons: string): string[] {
  const problems: string[] = [];
  const paragraphs = reasons.split(/\n(?=\d+\.\s)/).map((each) => each.trim().replace(/^\d+\.\s+/, "")).filter(Boolean);
  const said = norm(text);
  for (const [index, paragraph] of paragraphs.entries()) {
    if (norm(paragraph).trim().split(" ").length >= 6 && said.includes(norm(paragraph))) problems.push(`repeats paragraph ${index + 1} of the reasons ("${paragraph.slice(0, 40)}")`);
  }
  for (const found of text.matchAll(/\bparagraphs?\s+((?:\d+(?:\s*(?:,|and|to|-)\s*)?)+)/gi)) {
    for (const number of found[1].match(/\d+/g) ?? []) if (Number(number) < 1 || Number(number) > paragraphs.length) problems.push(`points to paragraph ${number}, but the reasons have ${paragraphs.length}`);
  }
  for (const [name, pattern] of [["a phone number", PHONE], ["an email address", EMAIL], ["a postal code", POSTAL_CODE]] as const) {
    const found = pattern.exec(text);
    if (found) problems.push(`holds ${name} ("${found[0]}")`);
  }
  return problems;
}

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
    const names = new Map<string, { parts: { order: number; text: string; blank: boolean; box: string; raw: string }[]; party: StoryParty }>();
    for (const result of results) {
      const entry = boxes[result.box];
      if (!entry || entry.kind !== "fill" || !entry.fact) continue;
      const fact = fieldOfFact(entry.fact);
      const { shown, blank } = shownOf(result);
      // A by-hand line naming the value counts as shown (Form 7A's shared "Also known as": the exact words to write).
      const push = (detail: Detail, expected: string, group?: string) => checks.push({ form: formLabel, box: result.box, shown, blank: blank && !(result.state === "blank" && holds(detail, result.why, expected)), step, detail, expected, ...(group ? { group } : {}) });
      if (fact.field === "reasons") {
        // Only the reasons text itself (the "additional pages attached" tick reads the same fact).
        if (blank || result.state !== "filled" || typeof result.value !== "string") continue;
        const problems = reasonsProblems(shown);
        const orderOnly = problems.length > 0 && problems.every((each) => each.startsWith("not in date order"));
        checks.push({ form: formLabel, box: result.box, shown: problems.length ? problems.join("; ") : `${shown.split(/\n(?=\d+\.\s)/).length} numbered paragraphs, in date order, no contact details`, blank: false, step, detail: "reasons", expected: "numbered 1 to n, in date order, no phone, email or postal code", pass: !problems.length, ...(orderOnly && !DATE_ORDER_RULE_FORMS.has(number) ? { decide: DEFENCE_ORDER_QUESTION } : {}) });
      } else if (fact.field === "responseFacts") {
        // Form 9A page 3 on the person sued's step form: filled, and never the reasons again (disagreeProblems).
        if (!step || facts.side !== "responding") continue;
        const reasons = results.find((each) => { const own = boxes[each.box]; return own?.fact && fieldOfFact(own.fact).field === "reasons" && each.state === "filled" && typeof each.value === "string"; });
        const reasonsText = reasons?.state === "filled" ? String(reasons.value) : "";
        const problems = blank ? [`blank: ${shown}`] : disagreeProblems(shown, reasonsText);
        checks.push({ form: formLabel, box: result.box, shown: problems.length ? problems.join("; ") : shown, blank, step, detail: "disagree", expected: "filled; repeats no paragraph of the reasons; points only to paragraphs the reasons have; no phone, email or postal code", pass: !problems.length });
      } else if (fact.field === "claimNumber" && facts.claimNumber) push("claimNumber", facts.claimNumber);
      else if (fact.field === "courtOffice" && facts.courtOffice) push("courtOffice", facts.courtOffice);
      else if (fact.field === "amount" && facts.amount) push("amount", facts.amount);
      else if (fact.field === "people" && fact.party.kind === "people") {
        const person = witnesses[fact.party.index];
        if (!person) continue;
        if (fact.detail === "name") push("name", person.name);
        if (fact.detail === "address" && person.street) push("street", person.street);
        if (fact.detail === "phone" && person.phone) push("phone", person.phone);
      } else if (fact.field === "party.alsoKnownAs" && entry.fact.includes(" | ")) {
        // Form 7A's one shared "Also known as" box (plaintiffs[0] | defendants[0]): each side's other name is written by hand,
        // the plaintiff's on this box's line and the defendant's as the note on the defendant's name box (form7A.ts; the
        // owner's item 7 of 24 Dec 2026). Each side's other name the story gives must be written in one of them.
        const notes = results.map((each) => each.note ?? "").filter(Boolean).join(" ");
        for (const alternative of entry.fact.split(" | ")) {
          const alt = fieldOfFact(alternative.trim());
          const side = alt.party.kind;
          const party = side === "plaintiff" || side === "defendant" ? partyFor(facts, side, alt.party.index) : undefined;
          if (!party?.alsoKnownAs) continue;
          const written = result.state === "blank" && holds("alsoKnownAs", `${result.why} ${notes}`, party.alsoKnownAs);
          checks.push({ form: formLabel, box: `${result.box} (${side})`, shown: written ? `${shown} ${notes}`.trim() : shown, blank: blank && !written, step, detail: "alsoKnownAs", expected: party.alsoKnownAs });
        }
      } else if (fact.field.startsWith("party.")) {
        const kind = fact.party.kind;
        const found = kind === "plaintiff" || kind === "defendant" ? partyFor(facts, kind, fact.party.index)
          : kind === "additional" ? additional[partyOffset + fact.party.index]
          : kind === "you" ? facts.you : undefined;
        const story = found;
        if (kind === "plaintiffs" || kind === "defendants") {
          const side = facts.side === "bringing" === (kind === "plaintiffs") ? [facts.you, ...facts.yours] : facts.others;
          for (const each of side) push("name", each.name);
          continue;
        }
        if (!story) continue;
        if (fact.field === "party.name" && ["firstName", "secondName", "lastName"].includes(fact.detail ?? "")) {
          const key = `${formLabel}|${fact.party.kind}|${"index" in fact.party ? fact.party.index : ""}`;
          const held = names.get(key) ?? { parts: [], party: story };
          held.parts.push({ order: ["firstName", "secondName", "lastName"].indexOf(fact.detail ?? ""), text: blank ? "" : shown, blank, box: result.box, raw: shown });
          names.set(key, held);
          continue;
        }
        if (fact.detail === "contactBlock") { push("name", story.name); if (story.street) push("street", story.street); if (story.phone) push("phone", story.phone); continue; }
        if (fact.detail === "addressAndPhone") { if (story.street) push("street", story.street); if (story.phone) push("phone", story.phone); continue; }
        const detail = ({ "party.name": "name", "party.street": "street", "party.city": "city", "party.province": "province", "party.postalCode": "postalCode", "party.phone": "phone", "party.email": "email", "party.alsoKnownAs": "alsoKnownAs" } as Record<string, Detail>)[fact.field];
        const value = detail ? story[detail as keyof StoryParty] : undefined;
        if (typeof value !== "string") continue;
        if (detail && value) push(detail, value);
      }
    }
    // A name split across a first-name and a last-name box: read together.
    for (const held of names.values()) {
      const parts = held.parts.sort((a, b) => a.order - b.order);
      const joined = parts.map((part) => part.text).filter(Boolean).join(" ");
      const allBlank = parts.every((part) => part.blank);
      // All blank: the reason of the box the name goes in, never a box the form does not use for this party (a company's
      // first-name box, "Not used for a company.").
      const reason = (parts.find((part) => !/^\(blank: Not used\b/.test(part.raw)) ?? parts[0]).raw;
      checks.push({ form: formLabel, box: parts.map((part) => part.box).join(" + "), shown: joined || reason || "(blank)", blank: allBlank, step, detail: "name", expected: held.party.name });
      // A person or a business, by how the name sits in its boxes: a company's whole name in the last-name box and no first
      // name; a person's first name in its own box.
      if (held.party.kind && !allBlank) {
        const first = parts.find((part) => part.order === 0);
        const lastPart = parts.find((part) => part.order === 2);
        const pass = held.party.kind === "company"
          ? !!lastPart && holds("name", lastPart.text, held.party.name) && (!first || first.blank)
          : !!first && !first.blank;
        const shownKind = parts.map((part) => `${["first", "second", "last"][part.order]}: ${part.text || "(blank)"}`).join(" / ");
        checks.push({ form: formLabel, box: parts.map((part) => part.box).join(" + "), shown: shownKind, blank: false, step, detail: "kind", expected: `${held.party.kind} (${held.party.name})`, pass });
      }
    }
  };
  for (const map of FORM_MAPS.filter((each) => each.court === "small-claims" && each.number !== "1A")) fill(map.number, map.number, fillForm(map, ctx), map.boxes as never, 0);
  // Form 1A: the copies Form 7A carries for further parties (pages.ts does the same), three to a copy.
  const form1A = FORM_MAPS.find((each) => each.id === "small-claims/1A");
  if (form1A && stepForms.has("7A")) form1ACopies(additionalParties(ctx.plaintiffs, ctx.defendants)).forEach((copy, index) => {
    // Checked as part of Form 7A, the step form it goes with.
    fill(`1A copy ${index + 1}`, "7A", fillForm(form1A, { ...ctx, additional: copy }), form1A.boxes as never, index * 3);
  });
  // How many parties every form is filled from (Form 7A's boxes, then Form 1A's copies): exactly the story's, no more.
  const mine = 1 + facts.yours.length;
  const wanted = { plaintiffs: facts.side === "bringing" ? mine : facts.others.length, defendants: facts.side === "bringing" ? facts.others.length : mine };
  for (const list of ["plaintiffs", "defendants"] as const) {
    const names = ctx[list].map((party) => partyName(party) || "(no name)");
    checks.push({ form: "7A + 1A (every form's parties)", box: list, shown: `${names.length}: ${names.join("; ")}`, blank: false, step: stepForms.has("7A") || stepForms.has("9A") || stepForms.has("10A"), detail: "count", expected: String(wanted[list]), pass: names.length === wanted[list] });
  }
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


/**
 * Case facts page 1 must NOT show (site owner, 27 Dec 2026, through Lane A): "Amount: keep it on page 2 only. Page 1 shows
 * who and which case (parties, claim number, court office); the money is shown and confirmed on page 2, so it isn't shown
 * twice." The row passes when no page 1 line holds the story's amount.
 */
const NOT_ON_PAGE_ONE: ReadonlySet<Detail> = new Set<Detail>(["amount"]);

/**
 * The question for the owner when a party's other name is also a party in its own right (L-1: TEST Mike Doyle uses the
 * business name TEST Brightline Renovations, which the owner also sued as Defendant 2), and a page after Yes does not draw the
 * other name under the person: neither PASS nor FAIL.
 */
const OTHER_NAME_ALSO_A_PARTY_QUESTION =
  "The owner's L-1 order: Defendant 1 is \"TEST Mike Doyle, a person, using the business name TEST Brightline Renovations (r. 5.06(1))\"; TEST Brightline Renovations is also Defendant 2. This page lists both defendants, each with an address and phone, but does not show \"Business name or other name they use: TEST Brightline Renovations\" under TEST Mike Doyle. Should it?";

type OwnerRows = { rows: Map<string, Row>; questions: Map<string, string> };

function pageRows(rows: Map<string, Row>, facts: StoryFacts, views: PageViews, reading: string, owner?: OwnerRows) {
  for (const page of PAGES) {
    const lines = linesOf(String(views[page as keyof PageViews] ?? ""));
    for (const item of itemsOf(facts, page)) {
      // A case fact page 1 asked (StoryFacts.askedOnPageOne) is drawn there as a question, not a "from your story" line.
      if (page === "page1" && item.who.kind === "case" && (facts.askedOnPageOne ?? []).some((key) => key === item.detail)) continue;
      const found = boxLines(page, lines, item);
      if (found === null) continue;
      if (page === "page1" && item.who.kind === "case" && NOT_ON_PAGE_ONE.has(item.detail)) {
        const shownThere = found.filter((line) => holds(item.detail, line.value, item.value));
        const shown = shownThere.length ? [...new Set(shownThere.map((line) => `${line.label}: ${line.value}`))].join(" | ") : "(none)";
        addRow(rows, facts.id, page, `${whoWords(item, facts)}: ${DETAIL_WORDS[item.detail]} (page 2 only)`, `not on page 1 (${item.value} is shown and confirmed on page 2)`, reading, shown, !shownThere.length);
        continue;
      }
      const pass = found.some((line) => holds(item.detail, line.value, item.value));
      const shown = found.length ? [...new Set(found.map((line) => `${line.label}: ${line.value}`))].join(" | ") : "(no line)";
      const box = `${whoWords(item, facts)}: ${DETAIL_WORDS[item.detail]}`;
      const otherNameIsAParty = item.detail === "alsoKnownAs" && item.who.kind === "other" && facts.others.some((party) => norm(party.name) === norm(item.value));
      if (!pass && owner && otherNameIsAParty && (page === "overview" || page === "caseFile")) {
        addRow(owner.rows, facts.id, page, box, item.value, reading, shown, false);
        owner.questions.set(`${facts.id}|${page}|${box}|${item.value}`, OTHER_NAME_ALSO_A_PARTY_QUESTION);
        continue;
      }
      addRow(rows, facts.id, page, box, item.value, reading, shown, pass);
    }
  }
}

/**
 * The other side's parties on each page, as a whole (owner, 27 Dec 2026, L-1: "exactly two defendants on every page and
 * form"; each defendant's kind):
 *   - how many: page 1's numbered "other:<n>" lines, as page 1 first draws them, plus one when page 1 asks the Parties step's
 *     "X of Y" question (parties.ts againstQuestionOf: the story's person with a business name, which "both" makes two
 *     parties) and the business it names is one of the story's parties; "Your case, together"'s "The other party" line, its
 *     "Also named" lines and the parties the record already holds ("Other party listed"), each name once; the Overview's and
 *     the Case file's "otherParty" line ("A; B"); each draft's "Defendant" lines (the person's side or the other, as the
 *     story's side makes the defendants);
 *   - person or business: page 1's name line for that party (companyName, or a person's name);
 *   - for a business whose incorporation the story does not know: no line on page 1 or "Your case, together" asks for a
 *     legal name.
 */
function partyRows(rows: Map<string, Row>, facts: StoryFacts, views: PageViews, reading: string) {
  const others = facts.others.length;
  const pageOne = linesOf(views.page1);
  const pageTwo = linesOf(views.page2);
  const count = (place: string, shown: string[]) =>
    addRow(rows, facts.id, place, `the other side: ${DETAIL_WORDS.count}`, String(others), reading, `${shown.length}: ${shown.join("; ")}`, shown.length === others);
  const entries = [...new Set(pageOne.map((line) => /^other:(\d+) /.exec(line.label)?.[1]).filter((each): each is string => !!each))].map((n) => `other:${n}`);
  const against = pageOne.find((line) => line.label === AGAINST_LABEL);
  const business = against?.value.split(" | ")[1] ?? "";
  if (against && facts.others.some((party) => norm(party.name) === norm(business))) {
    const shown = [...entries, `the "X of Y" question (${against.value})`];
    addRow(rows, facts.id, "page1", `the other side: ${DETAIL_WORDS.count} (as first drawn: entries, and the "X of Y" question)`, String(others), reading, `${shown.length}: ${shown.join("; ")}`, shown.length === others);
  } else count("page1", entries);
  const pageTwoNames = new Map<string, string>();
  for (const line of pageTwo) {
    if (line.label === "The other party" || line.label === "Also named" || line.label === LISTED_LABEL) {
      const shownName = line.value.split(",")[0].trim();
      if (!pageTwoNames.has(norm(shownName))) pageTwoNames.set(norm(shownName), shownName);
    }
  }
  count("page2", [...pageTwoNames.values()]);
  for (const page of ["overview", "caseFile"] as const) {
    const line = linesOf(views[page]).find((each) => each.label === "otherParty");
    count(page, line ? line.value.split("; ").map((each) => each.trim()).filter(Boolean) : []);
  }
  // Drafts: "<draft>: Defendant 1: <name>" / "<draft>: Defendant: <name>"; each draft that names defendants names them all.
  const defendants = facts.side === "bringing" ? others : 1 + facts.yours.length;
  const perDraft = new Map<string, string[]>();
  for (const raw of String(views.drafts ?? "").split("\n")) {
    const found = /^([\w-]+): Defendant(?: \d+)?: (.+)$/.exec(raw.trim());
    if (found) perDraft.set(found[1], [...(perDraft.get(found[1]) ?? []), found[2]]);
  }
  for (const [draft, names] of perDraft) addRow(rows, facts.id, `drafts ${draft}`, `defendants: ${DETAIL_WORDS.count}`, String(defendants), reading, `${names.length}: ${names.join("; ")}`, names.length === defendants);

  facts.others.forEach((party, index) => {
    const own = pageOne.filter((line) => line.label.startsWith(`other:${index + 1} `));
    const nameLines = own.filter((line) => /^other:\d+ (companyName|fullName|firstName|lastName)$/.test(line.label));
    if (party.kind && nameLines.length) {
      const company = nameLines.some((line) => line.label.endsWith(" companyName"));
      const pass = party.kind === "company" ? company : !company;
      addRow(rows, facts.id, "page1", `${facts.others.length > 1 ? `other party ${index + 1} (${party.name})` : "the other party"}: ${DETAIL_WORDS.kind}`, party.kind, reading, nameLines.map((line) => `${line.label}: ${line.value}`).join(" | "), pass);
    }
    if (party.incorporated === "unknown") {
      const demands = [...pageOne.map((line) => ({ page: "page1", line })), ...pageTwo.map((line) => ({ page: "page2", line }))].filter(({ line }) => /legal name/i.test(`${line.label} ${line.value}`));
      addRow(rows, facts.id, "page1 + page2", `other party ${index + 1} (${party.name}): no full legal name demanded (incorporation not known)`, "no line asks for its legal name", reading, demands.length ? demands.map(({ page, line }) => `${page} ${line.label}: ${line.value}`).join(" | ") : "(none)", !demands.length);
    }
  });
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
  const toDecide = new Map<string, Row>();
  const questions = new Map<string, string>();
  const twice = new Map<string, Set<string>>();

  // Self-test first: the owner's example of a failure (S3's page 1 without its claim number line) is caught.
  {
    const s3 = stories.find((story) => story.id === "S3")!;
    const facts = STORY_FACTS.find((each) => each.id === "S3")!;
    const { views } = boxMapViews(s3, s3.readings[0] ?? null);
    const cut = { ...views, page1: views.page1.split("\n").filter((line) => !line.startsWith("Claim number:")).join("\n") };
    const test = new Map<string, Row>();
    pageRows(test, facts, cut, "self-test");
    const row = [...test.values()].find((each) => each.place === "page1" && each.expected === "SC-26-00412");
    assert.ok(row && row.pass.every((pass) => !pass), "self-test: S3's page 1 without its claim number line must be a FAIL");
    console.log("PASS  self-test: S3's page 1 without \"Claim number: SC-26-00412\" is reported FAIL");

    // The count of lines shown twice counts the page's own lines (review of 28 Dec 2026: the Overview is built from the rows the
    // panel draws, caseFile/caseFilePanelLines.ts, so an answer drawn once is counted once). A line the page drew twice is named.
    const firstLine = views.overview.split("\n").find((line) => line.trim() && !line.startsWith("step:"))!;
    const planted = shownTwice({ ...views, overview: `${views.overview}\n${firstLine}` });
    assert.ok(planted.some((line) => line.startsWith("overview:") && line.includes(firstLine.trim().slice(0, 40))), "self-test: a line the Overview draws twice must be counted");
    console.log("PASS  self-test: a line the Overview draws twice is counted as shown twice");

    // A third defendant after confirming (the L-1 failure the owner reported) is a FAIL on the page that shows it.
    const s1 = stories.find((story) => story.id === "S1")!;
    const s1Facts = STORY_FACTS.find((each) => each.id === "S1")!;
    const s1Views = boxMapViews(s1, s1.readings[0] ?? null).views;
    const extra = { ...s1Views, overview: s1Views.overview.replace(/^otherParty: (.*)$/m, "otherParty: $1; TEST Extra Party") };
    const counted = new Map<string, Row>();
    partyRows(counted, s1Facts, extra, "self-test");
    const countRow = [...counted.values()].find((each) => each.place === "overview" && each.box.endsWith(DETAIL_WORDS.count));
    assert.ok(countRow && countRow.pass.every((pass) => !pass), "self-test: a third other party on the Overview must be a FAIL");
    console.log("PASS  self-test: S1's Overview with a third other party is reported FAIL");

    // A business shown on page 1 as a person is a FAIL.
    const asPerson = { ...s1Views, page1: s1Views.page1.replace(/^other:1 companyName: /m, "other:1 fullName: ") };
    const kinds = new Map<string, Row>();
    partyRows(kinds, s1Facts, asPerson, "self-test");
    const kindRow = [...kinds.values()].find((each) => each.place === "page1" && each.box.endsWith(DETAIL_WORDS.kind) && each.expected === "company");
    assert.ok(kindRow && kindRow.pass.every((pass) => !pass), "self-test: S1's company shown on page 1 as a person must be a FAIL");
    console.log("PASS  self-test: S1's company shown on page 1 as a person is reported FAIL");

    // The amount shown on page 1 is a FAIL (site owner, 27 Dec 2026: the amount is page 2 only).
    const withAmount = { ...s1Views, page1: `${s1Views.page1}\namount: $9,000` };
    const amounts = new Map<string, Row>();
    pageRows(amounts, s1Facts, withAmount, "self-test");
    const amountRow = [...amounts.values()].find((each) => each.place === "page1" && each.box.includes(DETAIL_WORDS.amount));
    assert.ok(amountRow && amountRow.pass.every((pass) => !pass), "self-test: S1's amount shown on page 1 must be a FAIL");
    console.log("PASS  self-test: S1's amount shown on page 1 is reported FAIL");

    // L-1's second defendant missing from page 2 (the owner's L-1 failure) is a FAIL on the count and on its name.
    const l1 = stories.find((story) => story.id === "L-1");
    const l1Facts = STORY_FACTS.find((each) => each.id === "L-1")!;
    if (l1) {
      const l1Views = boxMapViews(l1, l1.readings[0] ?? null).views;
      const dropped = { ...l1Views, page2: l1Views.page2.split("\n").filter((line) => !line.startsWith(`${LISTED_LABEL}: TEST Brightline Renovations`)).join("\n") };
      const l1Rows = new Map<string, Row>();
      partyRows(l1Rows, l1Facts, dropped, "self-test");
      pageRows(l1Rows, l1Facts, dropped, "self-test");
      const l1Count = [...l1Rows.values()].find((each) => each.place === "page2" && each.box.endsWith(DETAIL_WORDS.count));
      const l1Name = [...l1Rows.values()].find((each) => each.place === "page2" && each.expected === "TEST Brightline Renovations" && each.box.endsWith(": name"));
      assert.ok(l1Count && l1Count.pass.every((pass) => !pass) && l1Name && l1Name.pass.every((pass) => !pass), "self-test: L-1's page 2 without its second defendant must be a FAIL");
      console.log("PASS  self-test: L-1's page 2 without TEST Brightline Renovations is reported FAIL (count and name)");
    }

    // Reasons out of number, out of date order, or holding a phone, email or postal code are each reported.
    assert.deepEqual(reasonsProblems("1. On March 2, 2026, we met.\n2. On April 1, 2026, I paid.").length, 0);
    assert.ok(reasonsProblems("1. On April 1, 2026, I paid.\n3. On May 1, 2026, nothing.").some((each) => each.startsWith("not numbered")));
    assert.ok(reasonsProblems("1. On April 1, 2026, I paid.\n2. On March 2, 2026, we met.").some((each) => each.startsWith("not in date order")));
    assert.ok(reasonsProblems("1. I live at 42 Road, Ottawa K2K 1R3, phone 613-555-0148, a@b.example.").length === 3);
    console.log("PASS  self-test: reasons out of number, out of date order, or with a phone, email or postal code are reported");

    // Form 9A page 3 that repeats a reasons paragraph, or points to one the reasons do not have, is reported.
    const REASONS = "1. I am TEST Daniel Wong, the defendant.\n2. On June 2, 2026, an arborist inspected my maple tree and wrote that it was healthy.";
    assert.deepEqual(disagreeProblems("See paragraph 2 above.", REASONS), []);
    assert.ok(disagreeProblems("On June 2, 2026, an arborist inspected my maple tree and wrote that it was healthy.", REASONS).some((each) => each.startsWith("repeats paragraph 2")));
    assert.ok(disagreeProblems("See paragraphs 2 and 3 above.", REASONS).some((each) => each.startsWith("points to paragraph 3")));
    console.log("PASS  self-test: Form 9A page 3 repeating the reasons, or pointing past them, is reported");
  }

  for (const facts of STORY_FACTS) {
    const story = stories.find((each) => each.id === facts.id);
    if (!story) {
      // A story whose saved reading is not on this branch yet (L-1 until Lane A's fixture lands): a FAIL, never a quiet skip.
      addRow(rows, facts.id, "every page and form", "saved reading", `scripts/verification/fixtures/saved-readings/${facts.id}.json`, "-", "(no saved reading yet)", false);
      continue;
    }
    story.readings.forEach((reading, index) => {
      const label = `r${index + 1}${reading.platform ? ` ${reading.platform}` : ""}`;
      const { built, views } = boxMapViews(story, reading);
      pageRows(rows, facts, views, label, { rows: toDecide, questions });
      partyRows(rows, facts, views, label);
      for (const line of shownTwice(views)) { const set = twice.get(facts.id) ?? new Set(); set.add(line); twice.set(facts.id, set); }
      const stepForms = new Set(Object.keys(views.forms).map((key) => key.split(":")[0].replace(/-\d+$/, "")));
      const ctx = formContextOf(readCheckpoint(built.master.intakeCheckpoint, "small-claims"), built.master);
      for (const check of formChecks(facts, ctx, stepForms)) {
        if (check.blank && !check.step) continue;
        const pass = check.pass ?? (!check.blank && holds(check.detail, check.shown, check.expected));
        const place = `form ${check.form}${check.step ? " (step form)" : ""}`;
        if (check.decide) { addRow(toDecide, facts.id, place, check.box, check.expected, label, check.shown, false); questions.set(`${facts.id}|${place}|${check.box}|${check.expected}`, check.decide); continue; }
        addRow(rows, facts.id, place, check.box, check.expected, label, check.shown, pass);
      }
      // BEFORE "Yes, this is right" (the owner's rule of 28 Dec 2026: "with the same value, before and after"): each box of a
      // step form that holds a party detail holds its value, or the box map's own waiting words for a value the story gives
      // and the person has not confirmed yet (boxMap/fields.ts PARTY_EMPTY; formMap.ts, FORM_BOX_WHY.storyNotConfirmed: the
      // section 4 rule). Never "Missing" or "not given": a detail the story gives or the person typed is never asked again.
      const before = buildSavedCase(story, reading, { confirm: false });
      const ctxBefore = formContextOf(readCheckpoint(before.master.intakeCheckpoint, "small-claims"), before.master);
      for (const check of formChecks(facts, ctxBefore, stepForms)) {
        if (!check.step || !PARTY_DETAIL_WORDS.has(check.detail) || check.pass !== undefined || check.decide) continue;
        const waits = check.shown === `(blank: ${FORM_BOX_WHY.storyNotConfirmed})`;
        addRow(rows, facts.id, `form ${check.form} (step form, before Yes)`, check.box, check.expected, label, check.shown, waits || (!check.blank && holds(check.detail, check.shown, check.expected)));
      }
    });
  }

  const all = [...rows.values()];
  const failed = all.filter((row) => row.pass.some((pass) => !pass));
  const shownWords = (row: Row) => row.shown.size === 1 ? [...row.shown.keys()][0] : [...row.shown].map(([shown, readings]) => `${readings.join(",")}: ${shown}`).join(" || ");
  const resultWords = (row: Row) => row.pass.every(Boolean) ? "PASS" : row.pass.some(Boolean) ? `FAIL (${row.pass.filter((pass) => !pass).length} of ${row.pass.length} readings)` : "FAIL";

  const decide = [...toDecide.values()];
  const question = (row: Row) => questions.get(`${row.story}|${row.place}|${row.box}|${row.expected}`) ?? "";
  for (const row of failed) console.log(`FAIL  ${row.story} | ${row.place} | ${row.box} | expected "${row.expected}" | shown ${shownWords(row).slice(0, 200)}`);
  for (const row of decide) console.log(`OWNER ${row.story} | ${row.place} | ${row.box} | shown ${shownWords(row).slice(0, 200)} | ${question(row)}`);
  console.log(`\n${all.length} rows: ${all.length - failed.length} PASS, ${failed.length} FAIL; ${decide.length} for the owner to decide; ${[...twice.values()].reduce((sum, set) => sum + set.size, 0)} lines shown twice on one page`);

  if (reportAt) {
    const out: string[] = [
      "# Box map check: first results",
      "",
      `Generated by \`node --import tsx scripts/verification/verifyBoxMapStories.ts --report ${reportAt}\` (no AI calls: the saved real readings). Do not edit by hand.`,
      "",
      `Stories: ${STORY_FACTS.map((facts) => `${facts.id} (${stories.find((each) => each.id === facts.id)?.readings.length ?? 0} readings)`).join(", ")}. ${all.length} rows: **${all.length - failed.length} PASS, ${failed.length} FAIL**; ${decide.length} for the owner to decide.`,
      "",
      "A row is one story, place and box. \"Shown\" lists what each saved reading shows when they differ (r1, r2, ...). A form of the case's step is marked \"(step form)\": a blank box there is a FAIL. On any other form only a filled value is compared.",
      "",
      "## FAIL rows",
      "",
      "| Story | Page or form | Box | Expected | Shown | Result |",
      "|---|---|---|---|---|---|",
      ...failed.map((row) => `| ${row.story} | ${row.place} | ${cell(row.box)} | ${cell(row.expected)} | ${cell(shownWords(row))} | ${resultWords(row)} |`),
      "",
      "## Owner to decide",
      "",
      "Rows the check neither passes nor fails, because the rule they would break is a question for the owner.",
      "",
      "| Story | Page or form | Box | Shown | Question |",
      "|---|---|---|---|---|",
      ...(decide.length ? decide.map((row) => `| ${row.story} | ${row.place} | ${cell(row.box)} | ${cell(shownWords(row))} | ${cell(question(row))} |`) : ["| (none) | | | | |"]),
      "",
      "## Checked live only",
      "",
      "Values the person types on page 1 that the story text does not write. The saved reading does not hold them, so this free check cannot see them; the live tester (Part 2) checks them on courtsimplified.com.",
      "",
      ...(STORY_FACTS.flatMap(typedOnPageOne).map((line) => `- ${cell(line)}`).concat(STORY_FACTS.some((facts) => typedOnPageOne(facts).length) ? [] : ["- (none)"])),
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
