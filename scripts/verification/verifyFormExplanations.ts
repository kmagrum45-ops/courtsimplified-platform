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

import { buildIndex, FORM_SOURCES, formsInList, ruleOf, ruleProvisions, titlePhrase } from "../forms/buildFormRuleIndex";
import { FORM_COURTS, FORM_GUIDE, formGuideEntry } from "../../src/lib/content-library/forms/formGuide";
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
const committed = JSON.parse(
  readFileSync(path.join(ROOT, "src/lib/content-library/forms/formRuleIndex.json"), "utf8"),
) as { forms: unknown };
const rebuilt = buildIndex(ROOT);

check(
  "the committed index matches the regulations as vendored (rebuild with scripts/forms/buildFormRuleIndex.ts)",
  JSON.stringify(committed.forms) === JSON.stringify(rebuilt),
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
  for (const entry of entries) {
    for (const rule of entry.rules) {
      const whole = notWhole(rule.rule, rule.quote, corpus);
      if (whole) cut.push(`${court} Form ${entry.number} ${rule.rule}: ${whole}`);
      const inCorpus = corpus.includes(rule.quote);
      const byName = (rule as { byName?: string }).byName;
      const named = byName !== undefined
        ? byNameProblem(entry.number, entry.officialTitle, rule, provs)
        : formsNamedIn(rule.quote).has(entry.number) ? null : "does not name the form";
      if (byName !== undefined) titleLinks += 1;
      if (!inCorpus || named) {
        quoteProblems += 1;
        if (quoteProblems <= 5)
          console.log(`      ${court} Form ${entry.number} ${rule.rule}: ${inCorpus ? named : "not in the regulation"}`);
      }
    }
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
