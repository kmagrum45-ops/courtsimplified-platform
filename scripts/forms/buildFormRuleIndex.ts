/**
 * Builds src/lib/content-library/forms/formRuleIndex.json: every form in the
 * official table of forms of the three court rules, with the rule text that
 * names it.
 *
 *   node --import tsx scripts/forms/buildFormRuleIndex.ts
 *
 * WHY (2026-09-30). The forms page listed 356 forms from the database, and its
 * "purpose" column repeated the title for every one of them. The regulations
 * themselves say what each form is for: the rule that calls for "a defence
 * (Form 9A)" is the explanation of Form 9A. This reads the three vendored
 * regulations (docs/sources/corpus, e-Laws copies; see manifest.json) and
 * records, for each form in each regulation's own TABLE OF FORMS, every rule
 * provision that names it, verbatim and whole (from 11 Dec 2026; before, the
 * sentence around the form's name, cut to 420 characters), up to three a form.
 * Every provision that names the form by its title, in a rule where an earlier
 * subrule names its number (r. 20.02 (4) and Form 20L; owner, 11 Dec 2026), is
 * linked too, after those: not capped, so the index is complete. A title link
 * is left out, with its reason in `titleLinksLeftOut`, when its words are only
 * part of another form's longer title in the quote, when the rule names another
 * form with the very same title, or when a read-through doubted it
 * (DOUBTED_TITLE_LINKS). How many quotes the forms guide SHOWS is decided in
 * src/lib/content-library/forms/formGuide.ts (GUIDE_QUOTES), not here.
 *
 * Nothing here is written by hand or by a model. test:form-explanations checks
 * that every quote is still in the corpus and names its form, by number or by
 * that title rule.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";

type Court = "small-claims" | "civil" | "family";

const SOURCES: Record<Court, { file: string; citation: string; url: string; formsPage: string }> = {
  "small-claims": {
    file: "docs/sources/corpus/oreg-258-98-small-claims-rules.txt",
    citation: "Rules of the Small Claims Court, O. Reg. 258/98",
    url: "https://www.ontario.ca/laws/regulation/980258",
    formsPage: "https://ontariocourtforms.on.ca/en/rules-of-the-small-claims-court-forms/",
  },
  civil: {
    file: "docs/sources/corpus/rules-of-civil-procedure.txt",
    citation: "Rules of Civil Procedure, R.R.O. 1990, Reg. 194",
    url: "https://www.ontario.ca/laws/regulation/900194",
    formsPage: "https://ontariocourtforms.on.ca/en/rules-of-civil-procedure-forms/",
  },
  family: {
    file: "docs/sources/corpus/family-law-rules.txt",
    citation: "Family Law Rules, O. Reg. 114/99",
    url: "https://www.ontario.ca/laws/regulation/990114",
    formsPage: "https://ontariocourtforms.on.ca/en/family-law-rules-forms/",
  },
};

/**
 * A rule that names the form. `byName` is set when the provision names it in words only (the form's own title, e.g.
 * "the notice of default of payment"), linked because an earlier subrule of the same rule names its number (r. 20.02 (3)
 * names Form 20L; r. 20.02 (4) says what follows "the notice of default of payment"). Owner, 11 Dec 2026.
 */
export type FormMention = { rule: string; quote: string; byName?: string };
export type IndexedForm = {
  court: Court;
  number: string;
  title: string;
  dateOfForm: string;
  revoked: boolean;
  mentions: FormMention[];
};

const TOKEN = String.raw`\d+[A-Z]?(?:\.\d+)*[A-Z]?(?:\.\d+)?`;
const MENTION = new RegExp(String.raw`Forms?\s+(${TOKEN}(?:\s*(?:,|or|and|to)\s*${TOKEN})*)`, "g");
const MAX_MENTIONS = 3;
const MIN_TITLE_WORDS = 3;
// One amendment-history citation ("O. Reg. 78/06, s. 20 (1)", "R.R.O. 1990, Reg. 194, r. 14.03 (1)"), and the run of
// them that ends a provision, with the heading of the next provision that the e-Laws text prints after it
// ("... O. Reg. 393/09, s. 4 (2). Financial Statement", "... s. 12. RULE 74.1 SMALL ESTATES ...", "... served outside
// Canada or U.S.A."): a heading has no full stop except inside a number or after a single capital. Citations are joined
// by ";" and sometimes by "," ("r. 60.08 (4), O. Reg. 535/92"); one is printed "O Reg." (family r. 14 (6)).
// A run straight after "Revoked:" belongs to the revoked clause it dates ("3., 4. Revoked: O. Reg. 393/09, s. 11 (3).")
// and stays: it is part of the provision's text.
const HISTORY_ITEM = String.raw`(?:O\.?\s*Reg\.|R\.R\.O\.\s*1990,\s*Reg\.)\s*\d+(?:\/\d+)?(?:,\s*(?:r|rr|s|ss)\.\s*(?:[\d.()\s,-]|\band\b|\bto\b)*)?`;
const HISTORY_RUN = String.raw`${HISTORY_ITEM}(?:\s*[;,]?\s*${HISTORY_ITEM})*\.?`;
const HEADING = String.raw`(?:[^.]|(?<=\d)\.(?=\d)|(?<=\b[A-Z])\.)*`;
const TRAILING_HISTORY = new RegExp(String.raw`(?<!Revoked:\s*)\s*${HISTORY_RUN}(?:\s+${HEADING})?$`);
// Revoked subrules printed on one line after the provision ("(2.1), (2.2) Revoked: O. Reg. 249/21, s. 7 (2).") are not
// provision headings, so the e-Laws text runs them on into the provision before them (r. 11.03 (2)): they are dropped.
const TRAILING_REVOKED_SUBRULES = new RegExp(String.raw`\s+\(\d+(?:\.\d+)*\)(?:\s*(?:,|to|-)\s*\(\d+(?:\.\d+)*\))*\s+Revoked:\s*${HISTORY_RUN}(?:\s+${HEADING})?$`);

function tableOfForms(text: string): { body: string; rows: Omit<IndexedForm, "court" | "mentions">[] } {
  const heads = [...text.matchAll(/^\s{10,}table of forms\s*$/gim)];
  const at = heads[heads.length - 1].index!;
  const rows: Omit<IndexedForm, "court" | "mentions">[] = [];
  let current: (typeof rows)[number] | null = null;
  for (const line of text.slice(at).split("\n").slice(1)) {
    if (!line.startsWith("|")) {
      if (rows.length > 5 && line.trim()) break;
      continue;
    }
    const cells = line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());
    const [number, title = "", date = ""] = cells;
    if (/^form/i.test(number) || /^number$/i.test(number)) continue;
    if (number) {
      current = { number, title, dateOfForm: date, revoked: false };
      rows.push(current);
    } else if (current) {
      current.title = `${current.title} ${title}`.trim();
      current.dateOfForm = `${current.dateOfForm} ${date}`.trim();
    }
  }
  for (const row of rows) {
    row.revoked = /^revoked/i.test(row.title) || /^revoked/i.test(row.number);
    row.title = row.title.replace(/\s+/g, " ");
    row.dateOfForm = row.dateOfForm.replace(/\s+/g, " ");
  }
  return { body: text.slice(0, at), rows };
}

/**
 * Splits the regulation into provisions, each labelled with its rule number
 * ("r. 9.01", "r. 10 (1)", "r. 14.01 (2)"). A provision runs from one rule or
 * subrule marker to the next.
 */
function provisions(body: string, court: Court): { rule: string; text: string }[] {
  const out: { rule: string; text: string }[] = [];
  let rule = "";
  let current: { rule: string; lines: string[] } | null = null;
  // Rule numbers differ by regulation. The Small Claims and civil rules
  // number every rule with a two-digit part ("9.01", "14.03", "4.05.1",
  // "2.1.01", "24.1.09"); a number without one ("5.1 (7)") is a numbered
  // paragraph inside a rule and produced 12 wrong civil labels (audit
  // 2026-09-30). The family rules number rules as integers or "1.2", often
  // with a full stop ("13.  (1)").
  const ruleNumber = court === "family" ? String.raw`\d+(?:\.\d+)?\.?` : String.raw`\d+(?:\.\d)?\.\d{2}(?:\.\d+)*`;
  // Real rule and subrule headings in these e-Laws texts are indented six
  // spaces (seven for some, e.g. "(3.1)"); the look-alikes that mislabelled
  // quotes sit at 0 or 4 (a cross-reference such as "    15.01 (2) granting
  // it leave..." at the start of a wrapped line).
  const ruleWithSub = new RegExp(String.raw`^ {6,7}(${ruleNumber})\s+\((\d+(?:\.\d+)*)\)\s`);
  // A rule heading with no subrule ("9.01  A defendant ..."). The family
  // rules keep the pattern that worked before: a bare "1." there is a list item.
  const ruleOnly = new RegExp(String.raw`^ {6,7}(${court === "family" ? String.raw`\d+\.\d+(?:\.\d+)?` : String.raw`\d+(?:\.\d)?\.\d{2}(?:\.\d+)*`})\s{2,}\S`);
  // Subrules can be "(5.0.2)" (family r. 13); "(5.1)"-only matching mislabelled them.
  // A subrule heading is "(9)" followed by two or more spaces. A wrapped line
  // that happens to begin with a cross-reference -- "       (3.1) or (3.2) in
  // Form 16B" -- has one, and was read as subrule (3.1) (2026-09-30: Form 74.47
  // was labelled r. 74.18 (3.1) instead of (9)).
  const subOnly = /^ {6,7}\((\d+(?:\.\d+)*)\)\s{2,}\S/;
  const flush = () => {
    if (current) out.push({ rule: current.rule, text: current.lines.join(" ").replace(/\s+/g, " ").trim() });
  };
  // Rule numbers only move forward through a regulation. A "number" that
  // jumps backwards, or far ahead, is a numbered paragraph inside a rule
  // ("1.1 The notice of motion shall be in Form 37A." inside rule 61), not a
  // new rule, and must not relabel what follows.
  let major = 0;
  const plausible = (candidate: string) => {
    const next = Number.parseInt(candidate, 10);
    return major === 0 || (next >= major && next <= major + 6);
  };
  for (const line of body.split("\n")) {
    let label: string | null = null;
    let m = line.match(ruleWithSub);
    if (m && plausible(m[1])) {
      rule = m[1].replace(/\.$/, "");
      major = Number.parseInt(rule, 10);
      label = `r. ${rule} (${m[2]})`;
    } else if ((m = line.match(ruleOnly)) && plausible(m[1])) {
      rule = m[1].replace(/\.$/, "");
      major = Number.parseInt(rule, 10);
      label = `r. ${rule}`;
    } else if (rule && (m = line.match(subOnly))) {
      label = `r. ${rule} (${m[1]})`;
    }
    if (label) {
      flush();
      current = { rule: label, lines: [line] };
    } else if (current) {
      current.lines.push(line);
    }
  }
  flush();
  return out;
}

/**
 * The whole provision that names the form, verbatim (whitespace collapsed), without the amendment history that ends it
 * (owner, 11 Dec 2026: "the index quotes the WHOLE provision, not a cut-off part"). Until then a quote was the sentence
 * around the mention, cut to 420 characters, so r. 11.2.01 (1) stopped at "1." and a form's explanation could not cite
 * the rest of its own rule. A history note inside a provision (a clause amended on its own) is kept: only the run at the
 * end is dropped, so the quote stays one unbroken piece of the regulation.
 */
function wholeProvision(text: string): string {
  // Repeated: the revoked subrules sit between two runs of history (r. 11.03 (2)).
  let quote = text.trim();
  for (let previous = ""; previous !== quote; ) {
    previous = quote;
    quote = quote.replace(TRAILING_HISTORY, "").replace(TRAILING_REVOKED_SUBRULES, "").trim();
  }
  return quote;
}

/**
 * The form numbers a "Form 8, 8A or 8B.1" / "Forms 64B to 64D" list names.
 * "to" is a range: 64B to 64D is 64B, 64C and 64D.
 */
export function formsInList(list: string): string[] {
  const parts = list.match(new RegExp(`${TOKEN}|\\bto\\b`, "g")) || [];
  const out: string[] = [];
  for (let i = 0; i < parts.length; i += 1) {
    if (parts[i] === "to" && out.length && parts[i + 1]) {
      const from = out[out.length - 1].match(/^(.*?)([A-Z])$/);
      const to = parts[i + 1].match(/^(.*?)([A-Z])$/);
      if (from && to && from[1] === to[1]) {
        for (let code = from[2].charCodeAt(0) + 1; code < to[2].charCodeAt(0); code += 1) {
          out.push(from[1] + String.fromCharCode(code));
        }
      }
      continue;
    }
    out.push(parts[i]);
  }
  return out;
}

/** The form numbers a provision names ("Form 20L", "Forms 64B to 64D"), leaving out another regulation's forms. */
function numbersNamedIn(quote: string): Set<string> {
  const named = new Set<string>();
  for (const match of quote.matchAll(MENTION)) {
    // "Form 4 in Ontario Regulation 167/97" is another regulation's form,
    // not this one's Form 4 (audit 2026-09-30, family r. 13 (5.1)).
    const after = quote.slice(match.index! + match[0].length, match.index! + match[0].length + 40);
    if (/^\s*(?:in|of|under|to)\s+(?:Ontario\s+)?Regulation\b/i.test(after)) continue;
    for (const number of formsInList(match[1])) named.add(number);
  }
  return named;
}

/** "r. 20.02 (4)" -> "r. 20.02": the rule a provision belongs to. */
export const ruleOf = (label: string) => label.replace(/\s*\([^)]*\)$/, "");

/**
 * The form's title as words in a rule ("NOTICE OF DEFAULT OF PAYMENT" -> "notice of default of payment"), or null when
 * it is too short to mean only this form (a one- or two-word title such as "AFFIDAVIT" or "CONSENT" is used for many
 * things in a rule).
 */
export function titlePhrase(title: string): string | null {
  const phrase = title.replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
  return phrase.split(" ").length >= MIN_TITLE_WORDS ? phrase : null;
}

/**
 * Provisions that name the form by its title only, in a rule where an earlier subrule names its number (owner, 11 Dec
 * 2026: r. 20.02 (4) governs Form 20L, "the notice of default of payment" that r. 20.02 (3) names as Form 20L). Quoted
 * whole, like every other quote; `byName` records the words that link it, so the check can confirm them.
 */
function namedByTitle(
  court: Court,
  row: { number: string; title: string },
  context: TitleContext,
  leftOut: TitleLinkLeftOut[],
): FormMention[] {
  const { provs, quotes, numberedAt, phrases, namedInRule } = context;
  const phrase = titlePhrase(row.title);
  const numbered = numberedAt.get(row.number) || [];
  if (!phrase || !numbered.length) return [];
  // Another form's longer title that holds these words ("consent motion to change" holds "motion to change"): the words
  // inside it name that form, not this one.
  const longer = [...phrases.entries()].filter(([number, other]) => number !== row.number && other !== phrase && other.includes(phrase));
  // Another form with the very same title words ("notice of garnishment": family 29A and 29B).
  const same = [...phrases.entries()].filter(([number, other]) => number !== row.number && other === phrase).map(([number]) => number);
  const out: FormMention[] = [];
  provs.forEach((prov, at) => {
    if (numbered.includes(at) || out.some((m) => m.rule === prov.rule)) return;
    const earlier = numbered.some((before) => before < at && ruleOf(provs[before].rule) === ruleOf(prov.rule));
    const text = quotes[at].toLowerCase();
    if (!earlier || !text.includes(phrase)) return;
    const note = (reason: string) => leftOut.push({ court, number: row.number, rule: prov.rule, byName: phrase, reason });
    const inLonger = longer.filter(([, other]) => text.includes(other));
    if (!inLonger.reduce((rest, [, other]) => rest.split(other).join(" "), text).includes(phrase)) {
      note(`the words are only part of the title of Form ${inLonger.map(([number]) => number).join(", Form ")}`);
      return;
    }
    const twin = same.filter((number) => namedInRule.get(ruleOf(prov.rule))?.has(number));
    if (twin.length) {
      note(`${ruleOf(prov.rule)} also names Form ${twin.join(", Form ")}, whose title is the same words, so the words do not say which form`);
      return;
    }
    const doubt = DOUBTED_TITLE_LINKS[`${court} ${row.number} ${prov.rule}`] ?? DOUBTED_TITLE_LINKS[`${court} ${row.number}`];
    if (doubt) {
      note(doubt);
      return;
    }
    out.push({ rule: prov.rule, quote: quotes[at], byName: phrase });
  });
  return out;
}

/** A title link the index leaves out, and why (owner, 11 Dec 2026: "leave those out with the reason"). */
export type TitleLinkLeftOut = { court: Court; number: string; rule: string; byName: string; reason: string };

type TitleContext = {
  provs: { rule: string }[];
  quotes: string[];
  numberedAt: Map<string, number[]>;
  phrases: Map<string, string>;
  namedInRule: Map<string, Set<string>>;
};

/**
 * Title links left out on a read-through (11 Dec 2026), where the title words are used for something other than this
 * form. Key: "<court> <form>" for every link of the form, or "<court> <form> <rule>" for one link.
 */
const DOUBTED_TITLE_LINKS: Record<string, string> = {
  "civil 14B":
    '"statement of claim" is also the title of Forms 14A and 14D; in r. 64.03 (12), (18) and 64.04 (9) the words name ' +
    "the pleading in a foreclosure or sale action, not Form 14B (and r. 64.04 is about sale actions)",
  "civil 14E r. 14.05 (3)":
    '"a proceeding properly commenced by a notice of application" (clause (g)) means any notice of application, and ' +
    "r. 14.05 (1) names five forms for one (2.2B, 14E, 14E.1, 68A, 73A)",
};

export function buildIndex(root = process.cwd(), leftOut: TitleLinkLeftOut[] = []): Record<Court, IndexedForm[]> {
  const result = {} as Record<Court, IndexedForm[]>;
  for (const court of Object.keys(SOURCES) as Court[]) {
    const text = readFileSync(path.join(root, SOURCES[court].file), "utf8");
    const { body, rows } = tableOfForms(text);
    const provs = provisions(body, court);
    // A form is named by the provision itself, not by the next provision's heading that the e-Laws text prints after
    // it: family r. 13 (1.1) was credited with Form 13.1 from the heading "Form 13.1 for property claim …" (11 Dec 2026).
    const quotes = provs.map((prov) => wholeProvision(prov.text));
    const mentions = new Map<string, FormMention[]>();
    // Every provision that names each form by number, in order (not capped: the name links below need them all).
    const numberedAt = new Map<string, number[]>();
    provs.forEach((prov, at) => {
      const quote = quotes[at];
      for (const number of numbersNamedIn(quote)) {
        numberedAt.set(number, [...(numberedAt.get(number) || []), at]);
        const list = mentions.get(number) || [];
        if (list.length >= MAX_MENTIONS || list.some((m) => m.rule === prov.rule)) continue;
        list.push({ rule: prov.rule, quote });
        mentions.set(number, list);
      }
    });
    const phrases = new Map<string, string>();
    for (const row of rows) {
      const phrase = row.revoked ? null : titlePhrase(row.title);
      if (phrase) phrases.set(row.number, phrase);
    }
    const namedInRule = new Map<string, Set<string>>();
    for (const [number, ats] of numberedAt) {
      for (const at of ats) {
        const rule = ruleOf(provs[at].rule);
        namedInRule.set(rule, new Set([...(namedInRule.get(rule) || []), number]));
      }
    }
    const context: TitleContext = { provs, quotes, numberedAt, phrases, namedInRule };
    result[court] = rows.map((row) => ({
      court,
      ...row,
      mentions: row.revoked ? [] : [...(mentions.get(row.number) || []), ...namedByTitle(court, row, context, leftOut)],
    }));
  }
  return result;
}

export const FORM_SOURCES = SOURCES;

/** Every provision of a court's rules, in order, each quoted whole: what test:form-explanations reads a title link against. */
export function ruleProvisions(court: Court, root = process.cwd()): { rule: string; quote: string }[] {
  const text = readFileSync(path.join(root, SOURCES[court].file), "utf8");
  return provisions(tableOfForms(text).body, court).map((prov) => ({ rule: prov.rule, quote: wholeProvision(prov.text) }));
}

if (process.argv[1] && process.argv[1].endsWith("buildFormRuleIndex.ts")) {
  const titleLinksLeftOut: TitleLinkLeftOut[] = [];
  const index = buildIndex(process.cwd(), titleLinksLeftOut);
  const out = path.join(process.cwd(), "src/lib/content-library/forms/formRuleIndex.json");
  mkdirSync(path.dirname(out), { recursive: true });
  writeFileSync(
    out,
    JSON.stringify(
      { generatedAt: new Date().toISOString().slice(0, 10), sources: SOURCES, forms: index, titleLinksLeftOut },
      null,
      1,
    ) + "\n",
  );
  for (const [court, forms] of Object.entries(index)) {
    const live = forms.filter((f) => !f.revoked);
    const titled = live.flatMap((f) => f.mentions.filter((m) => m.byName));
    console.log(
      `${court}: ${live.length} forms, ${live.filter((f) => f.mentions.length).length} named in a rule; ` +
        `${titled.length} title links, ${titleLinksLeftOut.filter((l) => l.court === court).length} left out`,
    );
  }
  console.log(`written to ${path.relative(process.cwd(), out)}`);
}
