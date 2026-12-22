/**
 * THE AGREEMENT CHECK: the owner's Chrome table, automated (site owner, 6 Dec 2026, Round 20 "the memory job").
 *
 * What it checks: for each Small Claims story, for each of nine facts (side, other party, key date or deadline, "Where you are",
 * court office, amount, kind of claim, form(s), fee), the words each of six steps shows (Page 1, Page 2, the saved case page, the
 * forms page, after Back, after a refresh), and marks every cell as the owner does in docs/status/chrome-check-6dec.md:
 *   SAME, DIFFERENT (both wordings), ASKED AGAIN (which question; read from the asked-twice counter), WRONG (the answer key's value;
 *   a fact the story gave and a page shows as "Not known yet" is WRONG too), or "not shown" (counted apart, never a failure).
 * A fact's words come from the page's own data-fact attribute where it has one (the fact jobs add them; data-fact wins), else from
 * the saved page's labelled lines and the page's text (heuristics, below). The check asserts a property (the same words for the
 * same fact on every page, nothing contradicting the story), never today's values: an improvement can only lower its counts.
 *
 * What failure it exists to catch: "fixed" claimed while the person's pages still disagree. Chrome on main f866bbe3 found the amount
 * as $1,800 on page 2 and $3,000 elsewhere, the day served "Not known yet" on the case page and asked again on page 2; no suite saw it.
 *
 * Pure (no browser, no site): small-claims-journeys.spec.ts saves the pages (SavedScreen) and the screen marks; liveTable.ts calls
 * writeAgreement over the saved run; test:agreement-table checks the classifier on synthetic pages.
 */
import fs from "node:fs";
import path from "node:path";
import { STORY_NOT_CONFIRMED, STORY_OFFERED, STORY_SAYS, WORKED_OUT_FROM, WORKED_OUT_NOT_CONFIRMED } from "../../../src/lib/case-system/copy/flowCopy";
import { CLAIM_TYPES } from "../../../src/lib/case-system/intake/claimTypes";
import { kindShownAs } from "./rules";

export const AGREEMENT_FACTS = ["side", "otherParty", "date", "where", "office", "amount", "kind", "form", "fee"] as const;
export type AgreementFact = (typeof AGREEMENT_FACTS)[number];
export const AGREEMENT_STEPS = ["Page 1", "Page 2", "Case page", "Forms page", "After Back", "After refresh"] as const;
export type AgreementStep = (typeof AGREEMENT_STEPS)[number];
export const FACT_HEADINGS: Record<AgreementFact, string> = { side: "Side", otherParty: "Other party", date: "Key date or deadline", where: "\"Where you are\"", office: "Court office", amount: "Amount", kind: "Kind of claim", form: "Form(s)", fee: "Fee" };

/** The step a saved screen's name stands for in the owner's table (null: a screen the table does not read). */
export function stepOfScreen(screen: string): AgreementStep | null {
  if (screen === "Page 1: questions answered") return "Page 1";
  if (screen === "Next step: Your case, together") return "Page 2";
  if (screen === "Case page") return "Case page";
  if (screen === "Forms page") return "Forms page";
  if (screen === "After Back") return "After Back";
  if (screen === "Case page after a reload") return "After refresh";
  return null;
}
/** The step an ask belongs to by the name of the screen captured right after it (Page 1's earlier screens are Page 1). */
export function stepOfMark(screen: string): AgreementStep | null {
  return stepOfScreen(screen) ?? (screen.startsWith("Page 1") ? "Page 1" : null);
}

export type SavedFacts = { step?: string; screen: string; text: string; lines?: { fact: string; text: string }[]; facts?: { fact: string; testid?: string; claim?: string; slot?: string; partyName?: boolean; text: string }[]; fieldValues?: string[] };
/** One fact's words on one page, by slot (a fact with one value has the slot ""; a date has "served", "deadline", "happened", "issued"). */
export type Shown = Record<string, string>;

const UNKNOWN = /^(?:not known yet|not given|not recorded|not answered|not shown|i'?m not sure|i do not know yet|unknown)\b|\bnot recorded here yet\b/i;
export const isUnknown = (words: string) => UNKNOWN.test(words.trim());
const squash = (text: string) => text.replace(/\s+/g, " ").trim();
const MONTH = "(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sept?(?:ember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)";
const DATE_WORDS = new RegExp(`\\b${MONTH}\\.? \\d{1,2},? \\d{4}\\b|\\b\\d{1,2} ${MONTH}\\.? \\d{4}\\b|\\b\\d{4}-\\d{2}-\\d{2}\\b`, "i");
const MONTH_NAMES = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** A date in words as an ISO day; null when the words hold no full day. */
export function isoOfDate(words: string): string | null {
  const iso = /\b(\d{4})-(\d{2})-(\d{2})\b/.exec(words);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const mdy = new RegExp(`\\b(${MONTH})\\.? (\\d{1,2})(?:st|nd|rd|th)?,? (\\d{4})\\b`, "i").exec(words);
  const dmy = new RegExp(`\\b(\\d{1,2}) (${MONTH})\\.? (\\d{4})\\b`, "i").exec(words);
  const parts = mdy ? { m: mdy[1], d: mdy[2], y: mdy[3] } : dmy ? { m: dmy[2], d: dmy[1], y: dmy[3] } : null;
  const month = parts ? MONTH_NAMES.indexOf(parts.m.slice(0, 3).toLowerCase()) : -1;
  return parts && month >= 0 ? `${parts.y}-${String(month + 1).padStart(2, "0")}-${parts.d.padStart(2, "0")}` : null;
}
const moneyOf = (words: string): string[] => [...words.matchAll(/\$\s?(\d[\d,]*)(?:\.(\d\d))?/g)].map((m) => `${m[1].replace(/,/g, "")}${m[2] && m[2] !== "00" ? `.${m[2]}` : ""}`);

/** The words a labelled line holds: its label (first line) and its "Change" / "Add it" control taken off. */
export function lineValue(text: string): string {
  const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);
  const body = lines.length > 1 ? lines.slice(1) : lines;
  return squash(body.join(" ").replace(/\s*(?:Change|Add it)\s*$/i, "").replace(/\.\s*Add it\b/i, ".")).replace(/\s*Change$/i, "");
}

/** Which labelled-line facts of the saved pages feed which table fact (and which slot). */
const LINE_FACT: Record<string, [AgreementFact, string]> = {
  side: ["side", ""], otherParty: ["otherParty", ""], amount: ["amount", ""], claimKind: ["kind", ""], kindOfClaim: ["kind", ""],
  "sc-court-office": ["office", ""], courtOffice: ["office", ""], stage: ["where", ""], step: ["where", ""],
  servedDate: ["date", "served"], "sc-date-defendants-claim-served": ["date", "served"], whenHappened: ["date", "happened"], "sc-date-claim-issued": ["date", "issued"],
  form: ["form", ""], fee: ["fee", ""],
};
/** The fact streams' data-fact names: the value element carries its fact (and data-claim / data-slot where it has two). */
const WHOLE_VALUE_TESTIDS = /^(?:flow-review-line|case-file-line|case-file-extra-line|case-file-story-line)$/;
const NOT_A_VALUE_TESTIDS = /^(?:change-answer|not-answered-yet|stage-not-answered-yet|understood-line|draft-out-of-date-fact|intake-entry-held)$/;

/** Every table fact the page shows, with its words: data-fact elements first (they win), then labelled lines, then the text. */
export function extractFacts(page: SavedFacts): Partial<Record<AgreementFact, Shown>> {
  const out: Partial<Record<AgreementFact, Shown>> = {};
  const set = (fact: AgreementFact, slot: string, words: string, force = false) => {
    const value = squash(words);
    if (!value) return;
    const shown = (out[fact] ??= {});
    if (force || !(slot in shown)) shown[slot] = value;
  };
  const wins = new Set<string>();
  // The other party's name from its own marked element (data-party-name; owner, 15 Dec 2026), never from a whole line that
  // also holds their address or a question (T1's page 2 read "Jordan Pell Is this right? 88 Barton Street East ..." as the
  // name). A page with no marked name element reads its line, as before.
  const nameMarked = (page.facts ?? []).some((element) => element.fact === "otherParty" && element.partyName);
  for (const element of page.facts ?? []) {
    if (NOT_A_VALUE_TESTIDS.test(element.testid ?? "")) continue;
    if (nameMarked && element.fact === "otherParty" && !element.partyName) continue;
    const mapped = LINE_FACT[element.fact] ?? (/^dates?$/.test(element.fact) ? (["date", element.slot || "deadline"] as [AgreementFact, string]) : null);
    if (!mapped) continue;
    const slot = mapped[0] === "amount" && element.claim ? element.claim : element.slot || mapped[1];
    const words = WHOLE_VALUE_TESTIDS.test(element.testid ?? "") ? lineValue(element.text) : element.text;
    wins.add(`${mapped[0]}|${slot}`);
    set(mapped[0], slot, words, true);
  }
  for (const line of page.lines ?? []) {
    const mapped = LINE_FACT[line.fact];
    if (mapped && !wins.has(`${mapped[0]}|${mapped[1]}`)) set(mapped[0], mapped[1], lineValue(line.text));
  }
  const text = page.text.replace(/^[\s\S]*?\nLog out\s*\n/, "").replace(/\nCourtSimplified\s*\n+Built for self-represented[\s\S]*$/, "");
  const has = (fact: AgreementFact, slot = "") => Boolean(out[fact] && slot in out[fact]!);
  const grab = (fact: AgreementFact, slot: string, pattern: RegExp, group = 1) => { if (!has(fact, slot)) { const m = pattern.exec(text); if (m && m[group]) set(fact, slot, m[group]); } };
  // Page 2 and the case page, as the person reads them.
  const banner = /You['’]re (suing|being sued)[^\n·]*/.exec(text);
  if (!has("side") && banner) set("side", "", banner[0]);
  grab("side", "", /\n(?:Your side)\n([^\n]+)/);
  grab("where", "", /Where you are:\s*([^\n]+)/i);
  grab("where", "", /\nWhere the case is\n([^\n]+)/i);
  grab("otherParty", "", /(?:THE OTHER PARTY|The other party)\n([^\n]+)/);
  grab("amount", "", /\n(?:AMOUNT|Amount)\n(\$[\d,]+(?:\.\d\d)?)/);
  grab("kind", "", /(?:KIND OF CLAIM|Kind of claim)\n([^\n]+)/);
  grab("office", "", /(?:COURT OFFICE WHERE THE CLAIM IS FILED|Court office where the claim is filed)\n([^\n]+)/);
  if (!has("office")) { const m = /Your court office is[^\n]*?\./.exec(text); if (m) set("office", "", m[0]); }
  grab("date", "served", /\nDay you got the papers\n([^\n]+)/);
  grab("date", "happened", /(?:WHEN IT HAPPENED|When it happened)\n([^\n]+)/);
  if (!has("date", "deadline")) {
    for (const line of text.split("\n")) {
      // The date AFTER the deadline words: "If August 15, 2026 is right, your deadline is August 15, 2028" names the story's
      // day first (round of 10 Dec 2026, 1.1: T1's Forms page was read as "August 15, 2026", a deadline it never showed).
      // A line with the date only before the words ("March 3, 2028: The general deadline ...", the Case file's layout) still
      // gives that date (review of #727).
      const words = /\b(?:last day|deadline|due on|must be filed by|ends? on)\b/i.exec(line);
      const found = words ? DATE_WORDS.exec(line.slice(words.index)) ?? DATE_WORDS.exec(line) : null;
      if (found) { set("date", "deadline", found[0]); break; }
    }
  }
  // The form and the fee of the step ("The form" and "What it costs" on the next-step page).
  grab("form", "", /\nThe form\s*\n+\s*(Form [0-9A-Z.]+\s*[—–-]\s*[^\n]*?)(?:PDF|Word|\n|$)/);
  // The forms page names the forms that apply; on any other page a form code in the text is a question's or a card's, not the step's form.
  if (!has("form") && page.screen === "Forms page") { const m = /\bForm \d{1,3}[A-Z]?(?:\.\d+)?\b/.exec(text); if (m) set("form", "", m[0]); }
  grab("fee", "", /\nWhat it costs\s*\n+([^\n]*\$[\d,.]+[^\n]*)/);
  if (!has("fee")) { const m = /\bfee [^\n$]{0,60}\$[\d,.]+[^\n]*/i.exec(text); if (m) set("fee", "", m[0]); }
  // A form view's own boxes (the forms page): a money value typed in a box is the amount shown there.
  if (!has("amount")) { const money = (page.fieldValues ?? []).find((value) => /^\$?\s?\d[\d,]*(?:\.\d\d)?$/.test(value.trim())); if (money) set("amount", "", /^\$/.test(money.trim()) ? money.trim() : `$${money.trim()}`); }
  return out;
}

/** One fee line as a page shows it ("Filing a defendant's claim: $108", its source after it left off), or null without an amount. */
export function feeLineOf(words: string): { label: string; amount: string } | null {
  const m = /^\s*([^$]*?)\s*:?\s*\$\s?([\d,]+(?:\.\d\d)?)/.exec(squash(words));
  return m ? { label: m[1].replace(/:\s*$/, "").trim(), amount: m[2].replace(/,/g, "").replace(/\.00$/, "") } : null;
}

/**
 * THE FEE ON EVERY PAGE, a PASS/FAIL row (site owner, 15 Dec 2026: "The fee is one of the nine facts with one owner: "Filing a
 * defendant's claim: $108" must show on the case page and the Forms page exactly as on page 2 ... add the fee to the
 * cross-page check (same value on every page)"; T2's case page and Forms page showed none, two MISSING cells counted and
 * passed). The table above counts a fee cell; this fails the run. Each page's fee lines are every element with data-fee
 * (the step's own fees and another step's, as the own claim's card): every line page 2 shows is on the case page and on the
 * Forms page, under the same words, with the same amount.
 */
export function feeLinesProblems(pageTwo: readonly string[], others: Readonly<Record<string, readonly string[]>>, baseName = "page 2"): string[] {
  const read = (lines: readonly string[]) => lines.map(feeLineOf).filter((line): line is { label: string; amount: string } => line !== null);
  const key = (label: string) => label.toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, " ");
  const problems: string[] = [];
  for (const [name, lines] of Object.entries(others)) {
    const there = read(lines);
    for (const fee of read(pageTwo)) {
      const same = there.filter((other) => key(other.label) === key(fee.label));
      if (!same.length) problems.push(`${name} does not show "${fee.label}: $${fee.amount}" (${baseName} does)`);
      else if (!same.some((other) => other.amount === fee.amount)) problems.push(`${name} shows "${fee.label}: $${same[0].amount}", ${baseName} "$${fee.amount}"`);
    }
  }
  return problems;
}

/** The role a side's words stand for, used only against the answer key (never to call two wordings the same). */
export function roleOfSide(words: string): string {
  return /plaintiff|started this case|suing|bringing|claimant/i.test(words) ? "bringing" : /defendant|being sued|responding|served/i.test(words) ? "responding" : "";
}

/**
 * The site's note beside a value read from the story is not the value: "$12,500 (from your story, not yet confirmed: “I want my
 * $12,500 deposit back …”)" shows the amount $12,500 once. Read with its note, the quote's own figures made it "$12,500+$12,500"
 * and 85 amount cells WRONG on 61c9dce6 (full run 48382773729) with the right amount on every page. The notes' openings come from
 * the site's own words (copy/flowCopy.ts), so a change of wording changes this too.
 */
const STORY_NOTE_OPENINGS = [STORY_NOT_CONFIRMED("").slice(0, -1), WORKED_OUT_NOT_CONFIRMED.slice(0, -1), WORKED_OUT_FROM("").split("“")[0], STORY_SAYS("").split("“")[0], STORY_OFFERED("").slice(0, -1)];
export function withoutStoryNote(words: string): string {
  const at = Math.min(...STORY_NOTE_OPENINGS.map((opening) => words.indexOf(opening)).filter((index) => index >= 0));
  if (!Number.isFinite(at)) return words;
  const close = words.lastIndexOf(")");
  return close > at ? `${words.slice(0, at)}${words.slice(close + 1)}`.replace(/\s+/g, " ").trim() : words.slice(0, at).trim();
}

/** The comparison form of words, by fact: amounts by their digits, dates by their day, sides by their role, the rest by their letters. */
export function normalize(fact: AgreementFact, rawWords: string): string {
  const words = withoutStoryNote(rawWords);
  if (isUnknown(words)) return "unknown";
  if (fact === "amount" || fact === "fee") { const money = moneyOf(words); return money.length ? money.sort().join("+") : squash(words).toLowerCase(); }
  if (fact === "date") return isoOfDate(words) ?? squash(words).toLowerCase().replace(/[.,]/g, "");
  // STRICT (owner, 7 Dec 2026): "Person bringing the claim", "Prospective plaintiff" and "Bringing the case" are DIFFERENT words for one role. Only the key looks at the role (roleOfSide).
  if (fact === "side") return squash(words).toLowerCase().replace(/[^p{L}p{N} ]/gu, "").trim();
  if (fact === "form") return (/\bForm\s*([0-9A-Z.]+)/i.exec(words)?.[1] ?? squash(words)).toLowerCase();
  return squash(words).toLowerCase().replace(/ -- /g, " — ").replace(/[^\p{L}\p{N}$ —]/gu, "").replace(/\s+/g, " ").trim();
}

export type KeyValues = Partial<Record<string, string>>;
/** What the answer key holds for a story (factsGiven.page1, docs/acceptance/answer-key.json) plus the key's own deadline pattern. */
export type StoryKey = { given: KeyValues; deadlinePattern?: string };
export type Mark = "SAME" | "DIFFERENT" | "WRONG" | "MISSING" | "ASKED AGAIN" | "not shown";

/**
 * MISSING (owner, 7 Dec 2026): a fact the person gave (the answer key holds it) or the site holds (another page shows it) that a page is
 * REQUIRED to show and does not. Page 2 and the saved case page show all nine facts ("Not known yet" is allowed only when the person never
 * gave the fact: WRONG otherwise); the forms page shows side, other party, amount, court office, form(s) and fee. A cell of any other page
 * stays "not shown", counted apart. A PR that lowers DIFFERENT or WRONG by removing a fact from a page raises MISSING.
 */
export const REQUIRED_FACTS: Partial<Record<AgreementStep, readonly AgreementFact[]>> = {
  "Page 2": AGREEMENT_FACTS, "Case page": AGREEMENT_FACTS, "Forms page": ["side", "otherParty", "amount", "office", "form", "fee"],
};

export type Cell = { mark: Mark; text: string; slots: Record<string, { mark: Mark; shown: string | null; note: string }> };

const keyOf = (fact: AgreementFact, slot: string, key: StoryKey): { value: string; matches: (words: string) => boolean } | null => {
  const g = key.given;
  const text = (v?: string) => (v ? normalize("otherParty", v) : "");
  if (fact === "side" && g.side) return { value: g.side, matches: (w) => roleOfSide(w) === g.side };
  if (fact === "otherParty" && g.otherParty) return { value: g.otherParty, matches: (w) => { const a = text(w), b = text(g.otherParty); return a.includes(b) || b.includes(a); } };
  if (fact === "amount") { const v = slot === "against" ? g.amountAgainst : g.amount; return v ? { value: v, matches: (w) => normalize("amount", w) === normalize("amount", v) } : null; }
  // The key holds the library name; a combined kind is shown by the part the story names, or by its approved neutral name
  // (caseFile/kindShown.ts; site owner, round 3.5). Either is the key's kind (rules.ts kindShownAs, the one list); another
  // kind's name is still WRONG.
  if (fact === "kind" && g.kind) {
    const names = [g.kind, ...CLAIM_TYPES.filter((claimType) => text(claimType.name) === text(g.kind)).flatMap((claimType) => kindShownAs(claimType.id))];
    return { value: g.kind, matches: (w) => names.some((name) => { const a = text(w), b = text(name); return a.includes(b) || b.includes(a); }) };
  }
  if (fact === "date" && slot === "served" && g.servedDate) return { value: g.servedDate, matches: (w) => normalize("date", w) === normalize("date", g.servedDate!) };
  if (fact === "date" && slot === "happened" && g.whenHappened) return { value: g.whenHappened, matches: (w) => { const a = normalize("date", w), b = normalize("date", g.whenHappened!); return a === b || a.includes(b) || b.includes(a); } };
  if (fact === "date" && slot === "deadline" && key.deadlinePattern) return { value: `/${key.deadlinePattern}/`, matches: (w) => new RegExp(key.deadlinePattern!, "i").test(w) };
  return null;
};
const SEVERITY: Record<Mark, number> = { "not shown": 0, SAME: 1, DIFFERENT: 2, MISSING: 2.5, WRONG: 3, "ASKED AGAIN": 4 };

/**
 * The owner's table for one story: pages by step, the asks the counter found (`asked`: for each step, the table facts asked
 * again there, with the question), and the story's key. Returns the cells by step and fact.
 */
export function classify(pages: Partial<Record<AgreementStep, Partial<Record<AgreementFact, Shown>>>>, asked: Partial<Record<AgreementStep, Partial<Record<AgreementFact, string[]>>>>, key: StoryKey): Record<AgreementStep, Record<AgreementFact, Cell>> {
  const result = {} as Record<AgreementStep, Record<AgreementFact, Cell>>;
  for (const step of AGREEMENT_STEPS) result[step] = {} as Record<AgreementFact, Cell>;
  for (const fact of AGREEMENT_FACTS) {
    const slots = [...new Set(AGREEMENT_STEPS.flatMap((step) => Object.keys(pages[step]?.[fact] ?? {})))];
    // The reference words of each slot: the majority of the values that are known (and match the key where it has one).
    const reference = new Map<string, string>();
    for (const slot of slots) {
      const k = keyOf(fact, slot, key);
      const known = AGREEMENT_STEPS.map((step) => pages[step]?.[fact]?.[slot]).filter((words): words is string => Boolean(words) && !isUnknown(words!) && (!k || k.matches(words!)));
      const votes = new Map<string, number>();
      for (const words of known) votes.set(normalize(fact, words), (votes.get(normalize(fact, words)) ?? 0) + 1);
      const best = [...votes.entries()].sort((a, b) => b[1] - a[1] || known.findIndex((w) => normalize(fact, w) === a[0]) - known.findIndex((w) => normalize(fact, w) === b[0]))[0];
      if (best) reference.set(slot, known.find((words) => normalize(fact, words) === best[0])!);
    }
    for (const step of AGREEMENT_STEPS) {
      const cellSlots: Cell["slots"] = {};
      for (const slot of slots) {
        const words = pages[step]?.[fact]?.[slot];
        if (!words) continue;
        const k = keyOf(fact, slot, key);
        const ref = reference.get(slot);
        let mark: Mark = "SAME";
        let note = "";
        if (k && (isUnknown(words) || !k.matches(words))) { mark = "WRONG"; note = `key: ${k.value}`; }
        else if (!isUnknown(words) && ref && normalize(fact, words) !== normalize(fact, ref)) { mark = "DIFFERENT"; note = `other pages: ${ref}`; }
        else if (isUnknown(words) && ref) { mark = "DIFFERENT"; note = `other pages: ${ref}`; }
        cellSlots[slot] = { mark, shown: words, note };
      }
      // MISSING: a required page that shows none of the words of a fact the person gave, or another page shows, or (a date) a given day it leaves out.
      const givenSlots = fact === "date" ? [...(key.given.servedDate ? ["served"] : []), ...(key.given.whenHappened ? ["happened"] : [])] : keyOf(fact, "", key) ? [""] : [];
      const heldElsewhere = AGREEMENT_STEPS.some((other) => other !== step && Object.values(pages[other]?.[fact] ?? {}).some((words) => !isUnknown(words)));
      const absent = (slot: string) => !cellSlots[slot];
      const missing = REQUIRED_FACTS[step]?.includes(fact) === true && (fact === "date" ? givenSlots.some(absent) || (!givenSlots.length && heldElsewhere && !Object.keys(cellSlots).length) : givenSlots.length ? givenSlots.some(absent) : heldElsewhere && !Object.keys(cellSlots).length);
      const asks = asked[step]?.[fact] ?? [];
      let mark: Mark = Object.values(cellSlots).reduce<Mark>((worst, each) => (SEVERITY[each.mark] > SEVERITY[worst] ? each.mark : worst), "not shown");
      if (missing && SEVERITY[mark] < SEVERITY.MISSING) mark = "MISSING";
      if (asks.length) mark = "ASKED AGAIN";
      const shownWords = Object.entries(cellSlots).map(([slot, each]) => `${slot ? `${slot}: ` : ""}"${each.shown}"${each.mark === "SAME" ? "" : ` (${each.mark}${each.note ? `; ${each.note}` : ""})`}`);
      const missingSlots = missing ? (fact === "date" ? givenSlots.filter(absent) : [""]) : [];
      const text = mark === "MISSING" ? `MISSING (${missingSlots.map((slot) => slot || "the fact").join(", ")} not shown${shownWords.length ? `; shown: ${shownWords.join("; ")}` : ""})` : mark === "not shown" ? "not shown" : [mark === "ASKED AGAIN" ? `ASKED AGAIN (${asks.slice(0, 2).join(" / ").slice(0, 120)})` : "", ...(mark === "ASKED AGAIN" && !shownWords.length ? [] : shownWords)].filter(Boolean).join("; ");
      result[step][fact] = { mark, text: mark === "SAME" ? `SAME ${shownWords.join("; ")}` : text, slots: cellSlots };
    }
  }
  return result;
}

/** The table fact a counter fact (askOnce.ts factsOfAsk) belongs to; null when the table has no column for it. */
export function tableFactOfAsked(fact: string): AgreementFact | null {
  if (fact === "side") return "side";
  if (fact === "otherParty" || fact === "otherPartyLastName") return "otherParty";
  if (/^(?:servedDate|whenHappened|dateInOwnSentence|sc-date-.+|dates?|deadline)$/.test(fact)) return "date";
  if (fact === "stage" || fact === "step") return "where";
  if (fact === "sc-court-office" || fact === "courtOffice" || fact === "filedWhere") return "office";
  if (fact === "amount") return "amount";
  if (fact === "claimKind" || fact === "kindOfClaim") return "kind";
  if (fact === "form") return "form";
  if (fact === "fee") return "fee";
  return null;
}

export type SavedRunFile = { journey: string; route?: string; repeat?: number; marks?: { screen: string; at: number }[]; screens: (SavedFacts & { step: string })[] };
export type AskedTwiceFile = { journey: string; repeats?: { fact: string; asks: { at?: number; text: string }[] }[] };

/** The asks the counter found, by the table step whose capture followed them. */
export function askedBySteps(marks: { screen: string; at: number }[], repeats: NonNullable<AskedTwiceFile["repeats"]>): Partial<Record<AgreementStep, Partial<Record<AgreementFact, string[]>>>> {
  const out: Partial<Record<AgreementStep, Partial<Record<AgreementFact, string[]>>>> = {};
  const ordered = [...marks].sort((a, b) => a.at - b.at);
  for (const repeat of repeats) {
    const fact = tableFactOfAsked(repeat.fact);
    if (!fact) continue;
    for (const ask of repeat.asks) {
      if (ask.at === undefined) continue;
      const mark = ordered.find((each) => each.at >= ask.at!);
      const step = mark ? stepOfMark(mark.screen) : null;
      if (!step) continue;
      const list = ((out[step] ??= {})[fact] ??= []);
      list.push(`${repeat.fact}: ${ask.text.slice(0, 80)}`);
    }
  }
  return out;
}

/** One story's table from its saved run, its counter file and its key. */
export function storyTable(run: SavedRunFile, twice: AskedTwiceFile | null, key: StoryKey) {
  const pages: Partial<Record<AgreementStep, Partial<Record<AgreementFact, Shown>>>> = {};
  for (const screen of run.screens) {
    const step = stepOfScreen(screen.screen);
    if (step) pages[step] = extractFacts(screen);
  }
  return classify(pages, askedBySteps(run.marks ?? [], twice?.repeats ?? []), key);
}

export type StoryResult = { story: string; name: string; table: Record<AgreementStep, Record<AgreementFact, Cell>> };
const COUNTED: Mark[] = ["DIFFERENT", "WRONG", "MISSING", "ASKED AGAIN"];
export function totals(results: StoryResult[]) {
  const byFact = Object.fromEntries(AGREEMENT_FACTS.map((fact) => [fact, 0])) as Record<AgreementFact, number>;
  const byStory: Record<string, number> = {};
  const marks = { DIFFERENT: 0, WRONG: 0, MISSING: 0, "ASKED AGAIN": 0 };
  let notShown = 0;
  let cells = 0;
  for (const result of results) {
    byStory[result.story] = 0;
    for (const step of AGREEMENT_STEPS) for (const fact of AGREEMENT_FACTS) {
      const cell = result.table[step][fact];
      cells += 1;
      if (cell.mark === "not shown") notShown += 1;
      if (COUNTED.includes(cell.mark)) { marks[cell.mark as keyof typeof marks] += 1; byFact[fact] += 1; byStory[result.story] += 1; }
    }
  }
  const total = marks.DIFFERENT + marks.WRONG + marks.MISSING + marks["ASKED AGAIN"];
  return { total, marks, byFact, byStory, notShown, cells };
}
export function summaryLine(results: StoryResult[]): string {
  const t = totals(results);
  return `AGREEMENT CELLS: total ${t.total} (different ${t.marks.DIFFERENT}, wrong ${t.marks.WRONG}, missing ${t.marks.MISSING}, asked again ${t.marks["ASKED AGAIN"]}); not shown ${t.notShown} of ${t.cells}; by fact ${AGREEMENT_FACTS.map((fact) => `${fact}:${t.byFact[fact]}`).join(" ")}`;
}

const cellText = (text: string) => text.replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();
export function renderAgreement(results: StoryResult[]): string {
  const t = totals(results);
  const out: string[] = ["# The agreement check (the owner's Chrome table, automated)", "", summaryLine(results), "",
    "Each cell: SAME, DIFFERENT (both wordings), ASKED AGAIN (which question, from the asked-twice counter), WRONG (the answer key's value) or not shown (counted apart). MISSING: a fact the person gave (or another page shows) that Page 2, the case page or the forms page must show and does not. One mark per cell; ASKED AGAIN first, then WRONG, then MISSING, then DIFFERENT.", "",
    "## Cells by fact", "", "| Fact | DIFFERENT / WRONG / ASKED AGAIN cells |", "|---|---|", ...AGREEMENT_FACTS.map((fact) => `| ${FACT_HEADINGS[fact]} | ${t.byFact[fact]} |`), "",
    "## Cells by story", "", "| Story | Cells |", "|---|---|", ...results.map((result) => `| ${cellText(result.name)} | ${t.byStory[result.story]} |`), "", `**TOTAL: ${t.total}**`, ""];
  for (const result of results) {
    out.push(`## Story ${cellText(result.name)}`, "", `| Step | ${AGREEMENT_FACTS.map((fact) => FACT_HEADINGS[fact]).join(" | ")} |`, `|---|${AGREEMENT_FACTS.map(() => "---").join("|")}|`);
    for (const step of AGREEMENT_STEPS) out.push(`| ${step} | ${AGREEMENT_FACTS.map((fact) => cellText(result.table[step][fact].text)).join(" | ")} |`);
    out.push("");
  }
  return out.join("\n");
}

/** The key names a harness answer of "I'm not sure" takes off the key: the fact (by its recorder name) is not one the person gave. */
const KEY_OF_FACT: Record<string, string[]> = { claimKind: ["kind"], amount: ["amount", "amountAgainst"], whenHappened: ["whenHappened"], servedDate: ["servedDate"], otherParty: ["otherParty"], side: ["side"] };
export function withoutUnsure(key: StoryKey, unsureFacts: readonly string[]): StoryKey {
  const given = { ...key.given };
  for (const fact of unsureFacts) for (const name of KEY_OF_FACT[fact] ?? []) delete given[name];
  return { ...key, given, ...(unsureFacts.includes("servedDate") ? { deadlinePattern: undefined } : {}) };
}

/** Reads every saved run in `files` (screens-*.json, asked-twice-*.json), applies the key, writes agreement.md and agreement.json to `outDir`; returns the summary line. */
export function writeAgreement(files: string[], outDir: string, keyFor: (story: string) => StoryKey, nameOf: (story: string) => string): { line: string; results: StoryResult[] } {
  const results: StoryResult[] = [];
  const screensFiles = files.filter((file) => /screens-.+\.json$/.test(path.basename(file))).sort((a, b) => path.basename(a).localeCompare(path.basename(b), "en", { numeric: true }));
  for (const file of screensFiles) {
    const run = JSON.parse(fs.readFileSync(file, "utf8")) as SavedRunFile;
    const label = path.basename(file).replace(/^screens-/, "").replace(/\.json$/, "");
    const twiceFile = files.find((each) => path.basename(each) === `asked-twice-${label}.json` && path.dirname(each) === path.dirname(file));
    // What the harness answered "I'm not sure" to on page 1 (run-<story>.json `given`, where "unsure"): the person has NOT given those facts, so
    // "Not known yet" is right on every later page and the key's value does not apply (owner, 7 Dec 2026: stories 8 and 8b by stop-and-review).
    const runFile = files.find((each) => path.basename(each) === `run-${label}.json` && path.dirname(each) === path.dirname(file));
    const given = runFile ? ((JSON.parse(fs.readFileSync(runFile, "utf8")) as { given?: { where?: string; facts?: string[] }[] }).given ?? []) : [];
    const unsure = [...new Set(given.filter((entry) => entry.where === "unsure").flatMap((entry) => entry.facts ?? []))];
    const twice = twiceFile ? (JSON.parse(fs.readFileSync(twiceFile, "utf8")) as AskedTwiceFile) : null;
    results.push({ story: label, name: `${nameOf(run.journey)}${run.route && run.route !== "chat" ? ` (${run.route})` : ""}${run.repeat ? ` run ${run.repeat}` : ""}`, table: storyTable(run, twice, withoutUnsure(keyFor(run.journey), unsure)) });
  }
  const line = summaryLine(results);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "agreement.md"), renderAgreement(results) + "\n");
  fs.writeFileSync(path.join(outDir, "agreement.json"), JSON.stringify({ line, totals: totals(results), stories: results.map((result) => ({ story: result.story, name: result.name, cells: result.table })) }, null, 1));
  return { line, results };
}
