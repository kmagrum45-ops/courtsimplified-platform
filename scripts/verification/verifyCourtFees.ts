/**
 * THE COURT FEES HAVE ONE OWNER, BY DATE (site owner, 28 Dec 2026, legal content fixes, Job 1: "one owner (amount, start,
 * end, source, pinpoint), and a guard"; "the date that decides the fee is the day in Ontario time (America/Toronto)";
 * tests that December 31, 2026 gives the old amounts and January 1, 2027 the new ones, all three courts, both sides).
 *
 * What it asserts, with no browser, model, database or network:
 *   1. THE OWNER (src/lib/content-library/courtFees.ts): every fee's periods meet without a gap or an overlap, the last
 *      runs on with no end, each period's amount is in its own quote, and each quote is word for word in its saved source
 *      (docs/sources/corpus);
 *   2. THE DAY: on December 31, 2026 every fee of every step's card (every step, the person bringing the case and the
 *      person answering it, Small Claims, Civil and Family, the folded fees and the notice step's claim fees) is the old
 *      amount and says the new one is coming ("From <day>: $N.", quoting the amending regulation); on January 1, 2027 it
 *      is the new amount and says nothing is coming. Every court and both sides are reached (a step with fees in each);
 *   3. ONTARIO'S DAY, NOT THE SERVER'S: 04:59 UTC on January 1, 2027 is still December 31 in Toronto, so the old fee;
 *      05:00 UTC is January 1, so the new one;
 *   4. THE GUIDE: every fee the court fees guide names is in the owner, and the guide's paragraphs type no fee amount;
 *   5. THE GUARD: no string shown on the site (app/ and src/: string literals, template text and JSX text in .ts/.tsx, and
 *      every string of a .json) states a dollar amount that the three fee regulations set (O. Reg. 332/16, 293/92 and
 *      417/95 and their January 1, 2027 amendments, O. Reg. 409/26, 407/26 and 408/26) next to a fee word, outside the
 *      owner. A string that must stay is listed below with its reason; a listed string that no longer exists fails, so
 *      the list only shrinks. Self-tests: a typed fee is caught; "$35,000" and "$6.30" are not amounts of the list;
 *   6. ONE LINE: a fee reads as a line only through courtFees.ts feeLineParts (a full stop between the amount and a coming
 *      change; nothing after the amount without one), and no screen under app/ writes a fee's label, amount or change
 *      itself (Lane B's live run of 29 Dec 2026: the Case file read "$108 From Friday, January 1, 2027: $117.").
 *
 * WHAT FAILURE THIS CATCHES: a fee typed into a page, a card or a published answer, which keeps showing the 2026 amount
 * after January 1, 2027 (the change that made this owner), or a fee picked by the server's clock instead of Ontario's.
 *
 * Run: npm run test:court-fees
 */
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import {
  FEES_CHANGE_ON,
  FEE_ITEMS,
  FEE_ITEM_BY_ID,
  feeChangeWords,
  feeLineParts,
  feeOn,
  type Fee,
} from "../../src/lib/content-library/courtFees";
import { STEP_PRACTICAL, claimAfterNotice, practicalFor, type PracticalCourt } from "../../src/lib/content-library/nextStepPractical";
import { todayInOntario } from "../../src/lib/case-system/dates";
import { topicGuide } from "../../src/lib/content-library/guides/topicGuides";

const ROOT = process.cwd();
let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
};
const flat = (text: string) => text.replace(/\s+/g, " ");
const corpus = (id: string) => flat(fs.readFileSync(path.join(ROOT, "docs", "sources", "corpus", `${id}.txt`), "utf8"));

const FEE_REGULATIONS: readonly string[] = ["oreg-332-16-small-claims-fees", "oreg-293-92-superior-court-fees", "oreg-417-95-family-court-fees", "oreg-409-26-small-claims-fees-2027", "oreg-407-26-superior-court-fees-2027", "oreg-408-26-family-court-fees-2027"];
const OLD_DAY = "2026-12-31";
const NEW_DAY = FEES_CHANGE_ON;
const dayBefore = (day: string) => {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
};

// ---- 1. The owner.
console.log("\n1. The owner: periods, amounts and quotes");
{
  const gaps: string[] = [];
  for (const item of FEE_ITEMS) {
    const periods = item.periods;
    if (!periods.length) gaps.push(`${item.id}: no period`);
    if (periods[0] && periods[0].from !== null) gaps.push(`${item.id}: the first period has a start`);
    if (periods.at(-1) && periods.at(-1)!.until !== null) gaps.push(`${item.id}: the last period has an end`);
    for (let index = 1; index < periods.length; index++) {
      const before = periods[index - 1];
      const after = periods[index];
      if (!after.from || before.until !== dayBefore(after.from)) gaps.push(`${item.id}: period ${index} starts ${after.from}, the one before ends ${before.until}`);
    }
  }
  check(`every fee's periods (${FEE_ITEMS.length} fees) meet without a gap or an overlap, and the last has no end`, FEE_ITEMS.length > 0 && gaps.length === 0, gaps.join("; "));
  const substituted = FEE_ITEMS.filter((item) => item.periods.some((period) => period.from === NEW_DAY));
  check("every fee has a period from January 1, 2027 (O. Reg. 407/26, 408/26 and 409/26 substitute every paragraph the site quotes, some with the same amount)", substituted.length === FEE_ITEMS.length, FEE_ITEMS.filter((item) => !substituted.includes(item)).map((item) => item.id).join(", "));
  const wrongAmount = FEE_ITEMS.flatMap((item) => item.periods.filter((period) => !period.cite.quote.includes(`$${period.amount}`)).map((period) => `${item.id} from ${period.from ?? "the start"}`));
  check("each period's amount is in its own quote", wrongAmount.length === 0, wrongAmount.join(", "));
  const missing: string[] = [];
  const texts = new Map<string, string>();
  for (const item of FEE_ITEMS) {
    for (const period of item.periods) {
      const id = period.cite.sourceId;
      if (!texts.has(id)) texts.set(id, corpus(id));
      for (const run of period.cite.quote.split(" ... ")) if (!texts.get(id)!.includes(flat(run))) missing.push(`${item.id} (${id} ${period.cite.pinpoint}): "${run.slice(0, 80)}"`);
    }
  }
  check("every quote is word for word in its saved source", missing.length === 0, missing.join("\n      "));
  const newSources = new Set(FEE_ITEMS.flatMap((item) => item.periods.filter((period) => period.from === NEW_DAY).map((period) => period.cite.sourceId)));
  check("the new amounts quote the amending regulations only", [...newSources].every((id) => /^oreg-40[789]-26-/.test(id)) && newSources.size === 3, [...newSources].join(", "));
  const commencement = ["oreg-409-26-small-claims-fees-2027", "oreg-407-26-superior-court-fees-2027", "oreg-408-26-family-court-fees-2027"].filter((id) => !corpus(id).includes("on the later of January 1, 2027 and the day this Regulation is filed"));
  check("each amending regulation comes into force on the later of January 1, 2027 and its filing day", commencement.length === 0, commencement.join(", "));
}

// ---- 2. December 31, 2026 and January 1, 2027, every step, both sides, all three courts.
console.log("\n2. The old amounts on December 31, 2026, the new ones on January 1, 2027");
{
  const courtOf = (stepId: string): PracticalCourt => (stepId.startsWith("civil:") ? "civil" : stepId.startsWith("family:") ? "family" : "small-claims");
  const reached = new Set<string>();
  const wrong: string[] = [];
  const expect = (where: string, fee: Fee, day: string) => {
    const item = FEE_ITEM_BY_ID[fee.id];
    const period = item.periods.find((each) => (each.from === null || each.from <= day) && (each.until === null || day <= each.until))!;
    if (fee.amount !== period.amount || fee.cite !== period.cite) wrong.push(`${where} ${fee.id} on ${day}: $${fee.amount}, expected $${period.amount}`);
    const next = item.periods.find((each) => each.from !== null && each.from > day && each.amount !== period.amount);
    if (next && (!fee.changes || fee.changes.amount !== next.amount || fee.changes.cite !== next.cite || !feeChangeWords(fee)?.includes(`$${next.amount}`))) wrong.push(`${where} ${fee.id} on ${day}: the coming $${next.amount} is not said`);
    if (!next && fee.changes) wrong.push(`${where} ${fee.id} on ${day}: says a change is coming, none is`);
  };
  for (const stepId of Object.keys(STEP_PRACTICAL)) {
    const court = courtOf(stepId);
    for (const responding of [false, true]) {
      for (const day of [OLD_DAY, NEW_DAY]) {
        const view = practicalFor(stepId, court, "", responding, "", "", { today: day });
        if (!view) continue;
        const shown = [...view.fees, ...view.otherFees, ...(view.feesIfClaimed?.fees ?? [])];
        if (shown.length) reached.add(`${court} ${responding ? "answering" : "bringing"}`);
        for (const fee of shown) expect(`${stepId} (${responding ? "answering" : "bringing"})`, fee, day);
      }
    }
    // The notice step's claim fees: the amount of the day, and before the change its own line quoting the amending regulation.
    for (const day of [OLD_DAY, NEW_DAY]) {
      const lines = claimAfterNotice(stepId, court, null, "", "", day);
      for (const line of lines.filter((each) => FEE_REGULATIONS.includes(each.cite.sourceId))) {
        const item = FEE_ITEMS.find((each) => each.periods.some((period) => period.cite === line.cite));
        if (!item) { wrong.push(`${stepId} notice line on ${day}: "${line.say}" quotes no fee period`); continue; }
        const period = item.periods.find((each) => each.cite === line.cite)!;
        const current = (period.from === null || period.from <= day) && (period.until === null || day <= period.until);
        if (current && line.say !== `${item.label}: $${period.amount}.`) wrong.push(`${stepId} notice on ${day}: "${line.say}"`);
        if (!current && (day >= NEW_DAY || !line.say.includes(`$${period.amount}`))) wrong.push(`${stepId} notice on ${day}: "${line.say}" is not the day's`);
      }
    }
  }
  check("every fee on every step's card is the day's amount, and says the coming one before the change", wrong.length === 0, wrong.slice(0, 12).join("\n      "));
  const needed = ["small-claims", "civil", "family"].flatMap((court) => [`${court} bringing`, `${court} answering`]);
  check(`all three courts and both sides are reached (${reached.size} of ${needed.length})`, needed.every((each) => reached.has(each)), needed.filter((each) => !reached.has(each)).join(", "));
  // The two days side by side, for the report: one fee of each court, both days.
  for (const id of ["sc-defence", "sc-claim", "civ-defence", "civ-claim", "fam-answer", "fam-application"]) {
    const before = feeOn(id, OLD_DAY)!;
    const after = feeOn(id, NEW_DAY)!;
    check(`${id}: $${before.amount} on December 31, 2026 (with "${feeChangeWords(before)}"), $${after.amount} on January 1, 2027 (nothing coming)`, before.amount !== after.amount && before.changes?.amount === after.amount && !after.changes);
  }
}

// ---- 3. Ontario's day.
console.log("\n3. Ontario's day picks the fee, never the server's clock");
{
  const lastOld = todayInOntario(new Date("2027-01-01T04:59:00Z"));
  const firstNew = todayInOntario(new Date("2027-01-01T05:00:00Z"));
  check("04:59 UTC on January 1, 2027 is December 31 in Toronto: the old defence fee", lastOld === OLD_DAY && feeOn("sc-defence", lastOld)!.amount === FEE_ITEM_BY_ID["sc-defence"].periods[0].amount);
  check("05:00 UTC on January 1, 2027 is January 1 in Toronto: the new defence fee", firstNew === NEW_DAY && feeOn("sc-defence", firstNew)!.amount === FEE_ITEM_BY_ID["sc-defence"].periods.at(-1)!.amount);
  const owner = fs.readFileSync(path.join(ROOT, "src", "lib", "content-library", "courtFees.ts"), "utf8");
  check("the owner takes the day from todayInOntario, never new Date() or Date.now()", /todayInOntario\(\)/.test(owner) && !/new Date\(\)|Date\.now\(\)/.test(owner));
}

// ---- 4. The guide.
console.log("\n4. The court fees guide names its fees by id");
{
  const guide = topicGuide("court-fees");
  const ids = (guide?.sections ?? []).flatMap((section) => section.fees ?? []);
  const unknown = ids.filter((id) => !FEE_ITEM_BY_ID[id]);
  check(`every fee the guide names (${ids.length}) is in the owner`, ids.length > 0 && unknown.length === 0, unknown.join(", "));
  const guideOnly = FEE_ITEMS.filter((item) => item.guide && !ids.includes(item.id)).map((item) => item.id);
  check("every guide-only fee of the owner is named by the guide", guideOnly.length === 0, guideOnly.join(", "));
  const page = fs.readFileSync(path.join(ROOT, "app", "guides", "[id]", "page.tsx"), "utf8");
  // The page must be drawn on the day it is seen: any kept copy (revalidate, force-static) is served stale to the first
  // visitor after it expires, so a quiet night would show December 31's fees on January 1.
  check("the guide page shows each fee from the owner as of the day, with its source, and is drawn on every visit (never a kept copy)", /feeOn\(id\)/.test(page) && /feeLine\(fee\)/.test(page) && /<FeeSource cite=\{fee\.cite\}/.test(page) && /<FeeSource cite=\{fee\.changes\.cite\}/.test(page) && /export const dynamic = "force-dynamic"/.test(page) && !/export const revalidate\s*=/.test(page) && !/force-static/.test(page));
}

// ---- 5. The guard.
console.log("\n5. No fee amount typed outside the owner");
/** Every whole-dollar amount the three fee regulations and their amendments set, and every amount of the owner. */
const REGULATION_AMOUNTS = new Set<number>([
  ...FEE_REGULATIONS.flatMap((id) => [...corpus(id).matchAll(/\$(\d+)(?![\d,.]\d)/g)].map((found) => Number(found[1]))),
  ...FEE_ITEMS.flatMap((item) => item.periods.map((period) => period.amount)),
]);
const FEE_WORD = /\b(fees?|costs?|pays?|paid|charges?|filing)\b/i;
/** A dollar amount of the list, as a whole number: not "$35,000", not "$6.30". */
function typedFeeAmounts(text: string): number[] {
  if (!FEE_WORD.test(text)) return [];
  return [...text.matchAll(/\$\s?(\d+)(?![\d]|[,.]\d)/g)].map((found) => Number(found[1])).filter((amount) => REGULATION_AMOUNTS.has(amount));
}

/**
 * Strings that state such an amount and stay, each with its reason: the amount is not a court fee of the three
 * regulations, it only has the same number. The key is "file :: words in the string". A listed key that matches nothing
 * fails, so the list only shrinks.
 */
const FEDERAL = "the federal divorce fee, set by the Government of Canada, not by the three Ontario fee regulations";
const ALLOWED: Readonly<Record<string, string>> = {
  "src/lib/content-library/nextStepPractical.ts :: A divorce claim also needs the federal government's $10 fee.": FEDERAL,
  "src/lib/content-library/nextStepPractical.ts :: must include the federal government’s $10 fee": FEDERAL,
  "src/lib/content-library/guides/court-fees.json :: must include the federal government’s $10 fee": FEDERAL,
  "src/lib/content-library/forms/formRuleIndex.json :: less $10 for the cost of making each payment": "the garnishee's deduction for each payment, Rules of Civil Procedure r. 60.08 (11), quoted; not a court fee",
  "src/lib/content-library/guides/enforcing-a-judgment.json :: less $10 for the cost of making each payment": "the garnishee's deduction for each payment, Rules of Civil Procedure r. 60.08 (11), quoted; not a court fee",
  "src/lib/content-library/glossary/glossaryEntries.json :: Service is capped at $60 per person served": "the limit on costs of service, Rules of the Small Claims Court r. 19.01 (3); not a court fee",
};
const allowedKey = (file: string, text: string) => Object.keys(ALLOWED).find((key) => key.startsWith(`${file} :: `) && text.includes(key.slice(file.length + 4)));

function stringsOfTs(file: string, source: string): string[] {
  const kind = file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, kind);
  const out: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) out.push(node.text);
    else if (ts.isTemplateExpression(node)) out.push([node.head.text, ...node.templateSpans.map((span) => span.literal.text)].join(" ${} "));
    else if (ts.isJsxText(node)) out.push(node.text);
    else if (ts.isJsxElement(node)) {
      // The text of an element and of every element inside it, as one line ("Filing: <strong>$77</strong>").
      const texts: string[] = [];
      const gather = (child: ts.Node) => { if (ts.isJsxText(child)) texts.push(child.text); ts.forEachChild(child, gather); };
      ts.forEachChild(node, gather);
      const text = texts.join(" ");
      if (text.trim()) out.push(text);
    }
    ts.forEachChild(node, visit);
  };
  visit(tree);
  return out;
}
function stringsOfJson(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) for (const each of value) stringsOfJson(each, out);
  else if (value && typeof value === "object") for (const each of Object.values(value)) stringsOfJson(each, out);
  return out;
}
const OWNER = "src/lib/content-library/courtFees.ts";
function filesUnder(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) { if (!["node_modules", ".next"].includes(entry.name)) out.push(...filesUnder(rel)); }
    else if (/\.(tsx?|json)$/.test(entry.name) && !/\.d\.ts$/.test(entry.name)) out.push(rel);
  }
  return out;
}
{
  // Self-tests first: the scanner catches a typed fee, and leaves other dollar figures alone.
  check("self-test: \"Filing a defence costs $77.\" is a typed fee", typedFeeAmounts("Filing a defence costs $77.").includes(77));
  check("self-test: \"$35,000\" and \"$6.30\" are not fee amounts of the list", typedFeeAmounts("The fee limit is $35,000 and a copy fee is $6.30.").length === 0);
  check("self-test: an amount with no fee word is not read as a fee", typedFeeAmounts("She lent him $77 in May.").length === 0);
  check("self-test: the regulations' amounts are read from the saved text (the old $77 and the new $83 defence fees)", REGULATION_AMOUNTS.has(77) && REGULATION_AMOUNTS.has(83));
  check("self-test: a JSX line split by an element is read whole", stringsOfTs("x.tsx", "const a = <p>Filing a defence: <strong>$77</strong></p>;").some((text) => typedFeeAmounts(text).includes(77)));

  const hits: string[] = [];
  const usedAllowed = new Set<string>();
  for (const file of [...filesUnder("app"), ...filesUnder("src")]) {
    if (file === OWNER) continue;
    const source = fs.readFileSync(path.join(ROOT, file), "utf8");
    if (!source.includes("$")) continue;
    let strings: string[];
    try {
      strings = file.endsWith(".json") ? stringsOfJson(JSON.parse(source)) : stringsOfTs(file, source);
    } catch {
      continue;
    }
    for (const text of strings) {
      const amounts = typedFeeAmounts(text);
      if (!amounts.length) continue;
      const allowed = allowedKey(file, text);
      if (allowed) { usedAllowed.add(allowed); continue; }
      hits.push(`${file}: $${amounts.join(", $")} in "${flat(text).slice(0, 110)}"`);
    }
  }
  check("no string on the site types a fee amount of the three fee regulations outside courtFees.ts", hits.length === 0, hits.slice(0, 25).join("\n      ") + (hits.length > 25 ? `\n      ... and ${hits.length - 25} more` : ""));
  const stale = Object.keys(ALLOWED).filter((key) => !usedAllowed.has(key));
  check("every listed exception still exists (the list only shrinks)", stale.length === 0, stale.join("; "));
}

// 6. ONE LINE (Lane B's live run of 29 Dec 2026, rule D2: the Case file read "Filing a claim (most people): $108 From Friday,
// January 1, 2027: $117."): a fee reads as a line only through feeLineParts, whose amount ends with a full stop exactly when
// a change follows; no screen under app/ writes a fee's label and amount, or the change's words, itself.
{
  const coming = feeOn("sc-claim", "2026-12-31");
  const after = feeOn("sc-claim", "2027-01-01");
  const joined = (fee: Fee) => { const line = feeLineParts(fee); return `${line.label}${line.amount}${line.end}${line.change ? ` ${line.change}` : ""}`; };
  check("6a. a fee with a change coming reads with a full stop between the amount and the change", Boolean(coming) && /: \$\d+\. From [A-Z][a-z]+day, January 1, 2027: \$\d+\.$/.test(joined(coming as Fee)), coming ? joined(coming) : "no fee sc-claim on Dec 31");
  check("6b. with no change coming, the amount ends the line, with nothing after it", Boolean(after) && /: \$\d+$/.test(joined(after as Fee)), after ? joined(after) : "no fee sc-claim on Jan 1");
  const walk = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? walk(path.join(dir, entry.name)) : /\.tsx?$/.test(entry.name) ? [path.join(dir, entry.name)] : []));
  const COPY = /\bfee\.label\}?\s*:|\bfee\.amount\}|\bfeeChangeWords\(/;
  const copies = walk("app").filter((file) => COPY.test(fs.readFileSync(file, "utf8"))).map((file) => file.split(path.sep).join("/"));
  check("6c. no screen writes a fee's label, amount or change itself (each reads courtFees.ts feeLineParts)", copies.length === 0, copies.join(", "));
  // Negative control: the Case file's old line is caught.
  check("6d. negative control: the Case file's old copy is caught", COPY.test("{fee.label}: <strong>${fee.amount}</strong>{feeChangeWords(fee)}"));
  // 6e. The owner's R94 (29 Dec 2026): "fees show today's amount plus 'From Friday, January 1, 2027: $X.' before that day",
  // on every fee line, the Case file's too (the full run of 30 Dec showed it "$108" alone). Every screen's fee line in the
  // card and the Case file is NextStepPractical.tsx FeeLine, which draws the change with its source; none draws only the
  // label and the amount from feeLineParts.
  const card = fs.readFileSync("app/_components/NextStepPractical.tsx", "utf8");
  const caseFile = fs.readFileSync("app/cases/[id]/case-file/page.tsx", "utf8");
  const SHORT = /\{line\.label\}\s*<strong>\{line\.amount\}<\/strong>\s*<\/li>/;
  check("6e. the card's FeeLine draws the coming change with its source", /export function FeeLine\b[\s\S]{0,600}\{line\.change\}[\s\S]{0,80}<Source cite=\{fee\.changes\.cite\}/.test(card));
  check("6e. the Case file draws each fee with the card's FeeLine (the change shows there too)", /data-fact="fee"[^>]*>\s*<FeeLine fee=\{fee\} \/>/.test(caseFile) && !SHORT.test(caseFile));
  check("6e. negative control: the Case file's label-and-amount line is caught", SHORT.test("{line.label}<strong>{line.amount}</strong></li>"));
}

if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\nThe court fees have one owner, picked by the day in Ontario: every check passed.");
