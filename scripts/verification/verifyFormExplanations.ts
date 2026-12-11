/**
 * Every official form is in the guide, explained from the rules that name it,
 * and the rule quotes are still the regulation's own words.
 *
 * COSTS NOTHING. Reads the vendored regulations and the guide; no model call.
 *
 * WHAT FAILURE THIS CATCHES:
 *   - formRuleIndex.json drifting from the regulation text (a re-vendored
 *     regulation adds, drops or retitles a form, or changes a rule's words):
 *     the index is rebuilt in memory from the corpus and compared;
 *   - a rule quote that is not in the regulation, word for word, or that does
 *     not name its form: by number, or by its title in a rule where an earlier
 *     subrule names the number (owner, 11 Dec 2026: r. 20.02 (4) and Form 20L),
 *     with a negative control for each way a title link can be wrong;
 *   - a title link kept where its words are only part of another form's longer
 *     title, or where the rule names another form with the same title; a link
 *     left out without a reason, or a title link missing from the index (the
 *     suite finds every one itself: the index is complete, owner 11 Dec 2026);
 *     the forms guide showing more than three quotes or a title link before a
 *     link by number; each with a negative control;
 *   - a rule quote that is part of a provision, not the whole of it (owner,
 *     11 Dec 2026), with a negative control: the old 420-character cut of
 *     r. 11.2.01 (1) is caught;
 *   - a current form with no explanation, or an explanation for a form that
 *     is not in the table of forms (a typo or a revoked form);
 *   - an explanation that uses a number its sources do not contain (a
 *     deadline or amount written from memory), is longer than 50 words,
 *     speaks to the reader as "you", or uses advice or grading words;
 *   - an explanation missing from the content inventory, which would make
 *     the output guard blank it on screen.
 *   - a form's "details" (the full why-and-when text the site owner approved,
 *     11 Dec 2026) that break any of the same rules, at up to 150 words (the
 *     summary stays at 50), with negative controls for each kind of problem.
 *
 * Run: node --import tsx scripts/verification/verifyFormExplanations.ts
 * Rebuild the index after re-vendoring: node --import tsx scripts/forms/buildFormRuleIndex.ts
 */

import { readFileSync } from "node:fs";
import path from "node:path";

import {
  buildIndex,
  FORM_SOURCES,
  formsInList,
  ruleOf,
  ruleProvisions,
  titlePhrase,
  type FormMention,
  type TitleLinkLeftOut,
} from "../forms/buildFormRuleIndex";
import { FORM_COURTS, FORM_GUIDE, formGuideEntry, GUIDE_QUOTES } from "../../src/lib/content-library/forms/formGuide";
import { FORM_DETAILS, FORM_SUMMARIES } from "../../src/lib/content-library/forms/formSummaries";
import { checkUserContent } from "../../src/lib/content-library/outputGuard";

let failures = 0;
function check(name: string, ok: boolean, detail?: string): void {
  if (ok) console.log(`pass  ${name}`);
  else {
    failures += 1;
    console.log(`FAIL  ${name}${detail ? `\n      ${detail}` : ""}`);
  }
}

const ROOT = process.cwd();
type IndexRow = { number: string; title: string; revoked: boolean; mentions: FormMention[] };
const committed = JSON.parse(
  readFileSync(path.join(ROOT, "src/lib/content-library/forms/formRuleIndex.json"), "utf8"),
) as { forms: Record<string, IndexRow[]>; titleLinksLeftOut?: TitleLinkLeftOut[] };
const rebuiltLeftOut: TitleLinkLeftOut[] = [];
const rebuilt = buildIndex(ROOT, rebuiltLeftOut);

check(
  "the committed index matches the regulations as vendored (rebuild with scripts/forms/buildFormRuleIndex.ts)",
  JSON.stringify(committed.forms) === JSON.stringify(rebuilt) &&
    JSON.stringify(committed.titleLinksLeftOut) === JSON.stringify(rebuiltLeftOut),
);

// The same reading of "Form 8, 8A or 8B.1" lists that the generator uses.
const TOKEN = String.raw`\d+[A-Z]?(?:\.\d+)*[A-Z]?(?:\.\d+)?`;
function formsNamedIn(text: string): Set<string> {
  const named = new Set<string>();
  const lists = new RegExp(String.raw`Forms?\s+(${TOKEN}(?:\s*(?:,|or|and|to)\s*${TOKEN})*)`, "g");
  for (const match of text.matchAll(lists)) for (const token of formsInList(match[1])) named.add(token);
  return named;
}

const ADVICE = /\b(you|your|should|ought|important|best|strong|weak|chance|recommend|advisable|win|lose)\b/i;
// The summary is one sentence; the details are the full why-and-when text (site owner, 11 Dec 2026).
const SUMMARY_WORDS = 50;
const DETAILS_WORDS = 150;

/** What is wrong with an explanation, or null: a number its sources lack, too many words, advice words, not inventoried. */
function textProblem(text: string, sources: string, maxWords: number): string | null {
  const strayNumbers = (text.match(/\d+(?:[.,]\d+)*/g) || []).filter((n) => !sources.includes(n));
  const words = text.split(/\s+/).filter(Boolean).length;
  return strayNumbers.length
    ? `numbers not in its sources: ${strayNumbers.join(", ")}`
    : words > maxWords
      ? `${words} words`
      : ADVICE.test(text)
        ? `advice or grading word: ${text.match(ADVICE)![0]}`
        : !checkUserContent(text).allowed
          ? "not in the content inventory"
          : null;
}

/**
 * A quote is the whole provision (owner, 11 Dec 2026): it opens with the provision's own label ("11.2.01 (1)",
 * "10. (1)", "(10)", "9.01"), and in the regulation what comes straight after it is the provision's amendment history
 * ("O. Reg. …", "R.R.O. …") or the next provision's label ("(2)", "9.02"), never more of the same provision. Before, a
 * quote was the sentence around the form's name cut to 420 characters, which could stop mid-rule (r. 11.2.01 (1)
 * stopped at "satisfied: 1."), so an explanation could not cite the rest of its own rule.
 */
function notWhole(rule: string, quote: string, corpus: string): string | null {
  const label = rule.match(/^r\. (\S+?)(?: \((\S+)\))?$/);
  if (!label) return `label "${rule}" not read`;
  const [, num, sub] = label;
  const opens = sub ? [`${num} (${sub})`, `${num}. (${sub})`, `(${sub})`] : [num, `${num}.`];
  if (!opens.some((open) => quote.startsWith(`${open} `))) return `does not open with its label: "${quote.slice(0, 40)}"`;
  const at = corpus.indexOf(quote);
  if (at < 0) return "not in the regulation";
  const after = corpus.slice(at + quote.length, at + quote.length + 40);
  if (!/^ (?:O\.? ?Reg\.|R\.R\.O\.|\(\d|\d+(?:\.\d+)*\.? )/.test(after)) return `the provision goes on after it: "…${quote.slice(-30)}|${after}"`;
  return null;
}

/**
 * A quote linked by the form's title, not its number (owner, 11 Dec 2026: r. 20.02 (4) governs Form 20L, "the notice of
 * default of payment" that r. 20.02 (3) names as Form 20L). It holds only if the quote contains the form's own title
 * words, does not name the form's number (that would be a link by number), and an earlier provision of the same rule
 * names the number, read here with this suite's own reading of "Form 20L".
 */
function byNameProblem(
  number: string,
  officialTitle: string,
  rule: { rule: string; quote: string; byName?: string },
  provs: { rule: string; quote: string }[],
): string | null {
  const phrase = titlePhrase(officialTitle);
  if (!phrase || rule.byName !== phrase) return `linked by "${rule.byName}", not the form's title`;
  if (!rule.quote.toLowerCase().includes(phrase)) return `does not contain "${phrase}"`;
  if (formsNamedIn(rule.quote).has(number)) return "names the form by number, so it is not a link by title";
  const at = provs.findIndex((prov) => prov.rule === rule.rule && prov.quote === rule.quote);
  if (at < 0) return "not a provision of the rules";
  const earlier = provs.slice(0, at).some((prov) => ruleOf(prov.rule) === ruleOf(rule.rule) && formsNamedIn(prov.quote).has(number));
  return earlier ? null : `no earlier provision of ${ruleOf(rule.rule)} names Form ${number}`;
}

/**
 * The two ways a title link that passes the three checks can still not mean this form (11 Dec 2026): the words are
 * only part of another form's longer title in the quote ("consent motion to change" holds "motion to change"), or the
 * rule names another form whose title is the very same words ("notice of garnishment", family 29A and 29B, both named
 * in r. 29). `phrases` is every form's title words in the court; read here from the guide's own titles.
 */
function precisionProblem(
  number: string,
  rule: { rule: string; quote: string },
  phrases: Map<string, string>,
  provs: { rule: string; quote: string }[],
): string | null {
  const phrase = phrases.get(number);
  if (!phrase) return "the form has no title words";
  const text = rule.quote.toLowerCase();
  const longer = [...phrases].filter(([other, words]) => other !== number && words !== phrase && words.includes(phrase) && text.includes(words));
  if (!longer.reduce((rest, [, words]) => rest.split(words).join(" "), text).includes(phrase))
    return `the words are only part of the title of Form ${longer.map(([other]) => other).join(", Form ")}`;
  const inRule = provs.filter((prov) => ruleOf(prov.rule) === ruleOf(rule.rule));
  const twins = [...phrases]
    .filter(([other, words]) => other !== number && words === phrase && inRule.some((prov) => formsNamedIn(prov.quote).has(other)))
    .map(([other]) => other);
  return twins.length ? `${ruleOf(rule.rule)} also names Form ${twins.join(", Form ")}, whose title is the same words` : null;
}

/** The guide shows too many, a quote the index lacks, a title link before a link by number, or leaves a number link out. */
function shownWrong(shown: FormMention[], all: FormMention[]): boolean {
  const firstTitle = shown.findIndex((rule) => rule.byName);
  return (
    shown.length > GUIDE_QUOTES ||
    shown.length !== Math.min(GUIDE_QUOTES, all.length) ||
    shown.some((rule) => !all.some((one) => one.rule === rule.rule && one.quote === rule.quote)) ||
    (firstTitle >= 0 && shown.slice(firstTitle).some((rule) => !rule.byName)) ||
    shown.filter((rule) => !rule.byName).length !== Math.min(GUIDE_QUOTES, all.filter((rule) => !rule.byName).length)
  );
}

for (const court of FORM_COURTS) {
  const corpus = readFileSync(path.join(ROOT, FORM_SOURCES[court].file), "utf8").replace(/\s+/g, " ");
  const provs = ruleProvisions(court, ROOT);
  const entries = FORM_GUIDE[court];
  check(`${court}: the guide lists forms`, entries.length > 0);

  let quoteProblems = 0;
  let summaryProblems = 0;
  let detailsProblems = 0;
  let unnamed = 0;
  let titleLinks = 0;
  const cut: string[] = [];
  const shownProblems: string[] = [];
  const rows = committed.forms[court].filter((row) => !row.revoked);
  const phrases = new Map<string, string>();
  for (const entry of entries) {
    const phrase = titlePhrase(entry.officialTitle);
    if (phrase) phrases.set(entry.number, phrase);
  }
  for (const entry of entries) {
    // Every link the index holds (owner, 11 Dec 2026: the index is complete), not only the ones the guide shows.
    const all = rows.find((row) => row.number === entry.number)?.mentions ?? [];
    for (const rule of all) {
      const whole = notWhole(rule.rule, rule.quote, corpus);
      if (whole) cut.push(`${court} Form ${entry.number} ${rule.rule}: ${whole}`);
      const inCorpus = corpus.includes(rule.quote);
      const named = rule.byName !== undefined
        ? byNameProblem(entry.number, entry.officialTitle, rule, provs) ?? precisionProblem(entry.number, rule, phrases, provs)
        : formsNamedIn(rule.quote).has(entry.number) ? null : "does not name the form";
      if (rule.byName !== undefined) titleLinks += 1;
      if (!inCorpus || named) {
        quoteProblems += 1;
        if (quoteProblems <= 5)
          console.log(`      ${court} Form ${entry.number} ${rule.rule}: ${inCorpus ? named : "not in the regulation"}`);
      }
    }
    // What the guide shows: at most GUIDE_QUOTES, each one of the index's links, the links by number first.
    const shown = entry.rules as FormMention[];
    if (shownWrong(shown, all))
      shownProblems.push(`Form ${entry.number}: shows ${shown.map((rule) => `${rule.rule}${rule.byName ? " (title)" : ""}`).join(", ")}`);
    if (entry.rules.length === 0) unnamed += 1;

    const sources = `${entry.officialTitle} ${entry.rules.map((rule) => rule.quote).join(" ")}`;
    const problem = !entry.summary ? "no explanation" : textProblem(entry.summary, sources, SUMMARY_WORDS);
    if (problem) {
      summaryProblems += 1;
      if (summaryProblems <= 5) console.log(`      ${court} Form ${entry.number}: ${problem}`);
    }
    // The why-and-when details (site owner, 11 Dec 2026), where a form has them: checked exactly like the summary.
    const detailsProblem = entry.details ? textProblem(entry.details, sources, DETAILS_WORDS) : null;
    if (detailsProblem) {
      detailsProblems += 1;
      if (detailsProblems <= 5) console.log(`      ${court} Form ${entry.number} details: ${detailsProblem}`);
    }
  }
  check(`${court}: every form's details (where it has them) are sourced and plain`, detailsProblems === 0, `${detailsProblems} problem(s)`);
  const detailsOrphans = Object.keys(FORM_DETAILS[court]).filter((number) => !entries.some((entry) => entry.number === number));
  check(`${court}: no details for a form that is not in the table of forms`, detailsOrphans.length === 0, detailsOrphans.join(", "));
  check(
    `${court}: every rule quote is in the regulation and names its form, by number or (${titleLinks} of them) by title in a rule whose earlier subrule names the number`,
    quoteProblems === 0,
    `${quoteProblems} problem(s)`,
  );
  check(`${court}: every rule quote is the whole provision, from its label to its end`, cut.length === 0, cut.slice(0, 5).join("\n      "));
  check(
    `${court}: the forms guide shows at most ${GUIDE_QUOTES} quotes a form, the links by number first, then by title`,
    shownProblems.length === 0,
    shownProblems.slice(0, 5).join("\n      "),
  );
  // A title link left out (owner, 11 Dec 2026: "leave those out with the reason"): it has a reason, it is not in the
  // index, and it passes the three checks, so it is a real link left out on purpose and not one that never existed.
  const leftOut = (committed.titleLinksLeftOut ?? []).filter((link) => link.court === court);
  const leftOutProblems = leftOut.flatMap((link) => {
    const entry = entries.find((one) => one.number === link.number);
    const prov = provs.find((one) => one.rule === link.rule);
    const all = rows.find((row) => row.number === link.number)?.mentions ?? [];
    if (!entry || !prov) return [`Form ${link.number} ${link.rule}: no such form or provision`];
    if (link.reason.trim().length < 20) return [`Form ${link.number} ${link.rule}: no reason`];
    if (all.some((rule) => rule.rule === link.rule)) return [`Form ${link.number} ${link.rule}: left out, yet in the index`];
    const base = byNameProblem(link.number, entry.officialTitle, { rule: link.rule, quote: prov.quote, byName: link.byName }, provs);
    return base ? [`Form ${link.number} ${link.rule}: not a title link at all (${base})`] : [];
  });
  check(
    `${court}: each of the ${leftOut.length} title links left out has its reason, is not in the index, and passes the three checks`,
    leftOutProblems.length === 0,
    leftOutProblems.slice(0, 5).join("\n      "),
  );
  // The index is complete (owner, 11 Dec 2026: "keep every link that passes the three checks"): this suite finds every
  // title link itself, over every provision, and each one is in the index or left out with its reason. A cap, or a link
  // dropped without a reason, fails here.
  const accounted = new Set([
    ...rows.flatMap((row) => row.mentions.filter((rule) => rule.byName).map((rule) => `${row.number} ${rule.rule}`)),
    ...leftOut.map((link) => `${link.number} ${link.rule}`),
  ]);
  const unaccounted: string[] = [];
  let candidates = 0;
  for (const entry of entries) {
    const phrase = phrases.get(entry.number);
    if (!phrase) continue;
    const seen = new Set<string>();
    for (const prov of provs) {
      if (seen.has(prov.rule) || !prov.quote.toLowerCase().includes(phrase)) continue;
      if (byNameProblem(entry.number, entry.officialTitle, { ...prov, byName: phrase }, provs)) continue;
      seen.add(prov.rule);
      candidates += 1;
      if (!accounted.has(`${entry.number} ${prov.rule}`)) unaccounted.push(`Form ${entry.number} ${prov.rule}`);
    }
  }
  check(
    `${court}: every one of the ${candidates} title links that pass the three checks is in the index or left out with its reason`,
    unaccounted.length === 0 && candidates === accounted.size,
    `${unaccounted.length} missing: ${unaccounted.slice(0, 5).join(", ")}; ${accounted.size} accounted for`,
  );
  if (court === "small-claims") {
    const quote = formGuideEntry("small-claims", "11.2A")?.rules.find((rule) => rule.rule === "r. 11.2.01 (1)")?.quote ?? "";
    const oldCut = quote.slice(0, quote.indexOf("satisfied: 1.") + "satisfied: 1.".length);
    check("negative control: the old cut of r. 11.2.01 (1) (\"… satisfied: 1.\") is caught as part of a provision", oldCut.length > 20 && notWhole("r. 11.2.01 (1)", oldCut, corpus) !== null);
    // The owner's case, and the three ways a title link can be wrong.
    const form20L = formGuideEntry("small-claims", "20L");
    const link = form20L?.rules.find((rule) => rule.rule === "r. 20.02 (4)") as { rule: string; quote: string; byName?: string } | undefined;
    check("Form 20L is linked to r. 20.02 (4) by its title (\"notice of default of payment\")", link?.byName === "notice of default of payment");
    const title = form20L?.officialTitle ?? "";
    const own = { rule: "r. 20.02 (4)", quote: provs.find((prov) => prov.rule === "r. 20.02 (4)")?.quote ?? "", byName: "notice of default of payment" };
    const numbered = { rule: "r. 20.02 (3)", quote: provs.find((prov) => prov.rule === "r. 20.02 (3)")?.quote ?? "", byName: "notice of default of payment" };
    const from = provs.findIndex((prov) => prov.rule === "r. 20.02 (4)");
    const reasons = [
      byNameProblem("20L", title, own, provs),
      byNameProblem("20M", "AFFIDAVIT OF DEFAULT OF PAYMENT", { ...own, byName: "affidavit of default of payment" }, provs),
      byNameProblem("20L", title, numbered, provs),
      byNameProblem("20L", title, own, provs.slice(from)),
    ];
    check(
      "negative control: a title link is caught when the quote lacks the title, when it names the number, or when no earlier subrule of its rule names the form",
      reasons[0] === null && /does not contain/.test(reasons[1] ?? "") && /names the form by number/.test(reasons[2] ?? "") &&
        /no earlier provision/.test(reasons[3] ?? ""),
      reasons.map((reason) => reason ?? "ok").join(" | "),
    );
  }
  if (court === "family") {
    // The two precision rules, on the cases that made them, and a link they must not touch.
    const quoteOf = (rule: string) => ({ rule, quote: provs.find((prov) => prov.rule === rule)?.quote ?? "" });
    const reasons = [
      precisionProblem("15", quoteOf("r. 15 (18)"), phrases, provs),
      precisionProblem("29A", quoteOf("r. 29 (2)"), phrases, provs),
      precisionProblem("14", quoteOf("r. 38 (51)"), phrases, provs),
    ];
    check(
      "negative control: \"motion to change\" inside \"consent motion to change\" (r. 15 (18)) and \"notice of garnishment\" in r. 29 (which names 29A and 29B) are caught; r. 38 (51)'s \"notice of motion\" (Form 14, r. 38 (50)) is not",
      /only part of the title of Form 15C/.test(reasons[0] ?? "") && /also names Form 29B/.test(reasons[1] ?? "") && reasons[2] === null,
      reasons.map((reason) => reason ?? "ok").join(" | "),
    );
    // The display rule: a title link shown before a link by number, or a fourth quote, is caught.
    const all = rows.find((row) => row.number === "15")?.mentions ?? [];
    const numberLinks = all.filter((rule) => !rule.byName);
    const titleLinksOf15 = all.filter((rule) => rule.byName);
    check(
      "negative control: the guide showing a title link before a link by number, or four quotes, is caught",
      numberLinks.length >= 1 && titleLinksOf15.length >= 2 &&
        shownWrong([titleLinksOf15[0], ...numberLinks].slice(0, GUIDE_QUOTES), all) &&
        shownWrong([...numberLinks, ...titleLinksOf15].slice(0, GUIDE_QUOTES + 1), all) &&
        !shownWrong([...numberLinks, ...titleLinksOf15].slice(0, GUIDE_QUOTES), all),
    );
  }
  check(`${court}: every form has a sourced, plain explanation`, summaryProblems === 0, `${summaryProblems} problem(s)`);
  // A few civil forms are named in no rule; each is shown with an honest note.
  // The property: nearly every form is grounded in a rule.
  check(`${court}: at least 95% of forms are named in a rule`, unnamed / entries.length <= 0.05, `${unnamed} unnamed`);

  const listed = new Set(entries.map((entry) => entry.number));
  const orphans = Object.keys(FORM_SUMMARIES[court]).filter((number) => !listed.has(number));
  check(`${court}: no explanation for a form that is not in the table of forms`, orphans.length === 0, orphans.join(", "));
}

check("lookup accepts 'Form 7A', '7a' and ' 7A '", formGuideEntry("small-claims", "Form 7A")?.number === "7A" &&
  formGuideEntry("small-claims", "7a")?.number === "7A" && formGuideEntry("small-claims", " 7A ")?.number === "7A");
check("a range names every form in it", formsInList("64B to 64D, 64G").join(",") === "64B,64C,64D,64G");
check("lookup refuses an unknown court", formGuideEntry("criminal", "1") === null);

// Negative controls for the details check: each kind of problem is caught (so the details check above cannot pass by accident).
{
  const inventoried = FORM_DETAILS["small-claims"]["18A"] ?? "";
  check("details: an approved text is in the content inventory and passes", inventoried !== "" && textProblem(inventoried, "10", DETAILS_WORDS) === null);
  check("negative control: details over 150 words are caught", textProblem(`${"word ".repeat(151)}`, "", DETAILS_WORDS) === "151 words");
  check("negative control: a number not in the sources is caught", textProblem(inventoried.replace("10 days", "12 days"), "10", DETAILS_WORDS)?.startsWith("numbers not in its sources: 12") === true);
  check("negative control: details speaking to the reader as \"you\" are caught", /advice/.test(textProblem("Used when you want a witness.", "", DETAILS_WORDS) ?? ""));
  check("negative control: details that are not in the content inventory are caught", textProblem("A sentence no inventory holds.", "", DETAILS_WORDS) === "not in the content inventory");
}

console.log("");
console.log(failures === 0 ? "All checks passed." : `${failures} check(s) FAILED.`);
process.exitCode = failures === 0 ? 0 : 1;
