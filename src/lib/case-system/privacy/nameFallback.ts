/**
 * THE CONSERVATIVE NAME FALLBACK (site owner, 25 Nov 2026: "behind the pattern-based name hiding, add a conservative
 * fallback: any capitalised two-word sequence not on an allowlist (courts, places, months, legal terms) is hidden before
 * text goes to the AI").
 *
 * The pattern-based reader (app/builder/_components/storyAnswers.ts STORY_NAME_PATTERNS) finds a name by the words
 * around it ("my friend Alex", "Jordan Testowner says"), and a name written in a way no pattern knows goes to the model
 * as typed. This runs after it, on the same words: every run of two or more capitalised words ("Quorra Blissett",
 * "Fakebuild Contracting") is hidden unless one of its words is on the allowlist below. It errs towards hiding: a
 * business, a product or a street name may be hidden too (the false positives across the story pack are listed by
 * scripts/privacy/nameFallbackReport.ts); a hidden word is put back in whatever the model answers, so the person never
 * sees a label.
 *
 * Pure: no AI, no network. Checked by test:story-names-never-sent (a name no pattern knows is hidden on every AI route;
 * nothing on the allowlist is hidden).
 */

import { MONTH_NAMES_PATTERN, WEEKDAY_NAMES_PATTERN } from "../dates";
import { endsWithCompanyAbbreviation } from "../sentences";

/** Words that make a capitalised run not a person's name. Lower case; matched whole, one word at a time. */
export const FALLBACK_ALLOWLIST: Readonly<Record<string, readonly string[]>> = {
  "courts and tribunals": [
    "court", "courts", "small", "claims", "superior", "divisional", "family", "appeal", "appeals", "supreme", "tribunal", "tribunals",
    "board", "landlord", "tenant", "human", "rights", "labour", "relations", "registrar", "clerk", "judge", "justice", "justices",
    "master", "associate", "deputy", "enforcement", "office", "registry", "courthouse",
  ],
  "legal terms": [
    "plaintiff", "plaintiffs", "defendant", "defendants", "applicant", "applicants", "respondent", "respondents", "claim", "statement",
    "defence", "defense", "reply", "motion", "order", "orders", "notice", "affidavit", "form", "forms", "act", "acts", "rules", "rule",
    "regulation", "regulations", "schedule", "section", "subsection", "legal", "aid", "law", "laws", "society", "lawyer", "paralegal",
    "police", "crown", "attorney", "general", "service", "services", "limitations", "construction", "residential", "tenancies",
    "divorce", "evidence", "interest", "children's", "child", "support", "guidelines", "settlement", "conference", "trial", "hearing",
    "judgment", "judgement", "default", "garnishment", "writ", "seizure", "sale", "lien", "liens", "parenting", "custody", "access",
    "equalization", "property", "spousal", "marriage", "contract", "agreement", "invoice", "receipt", "demand", "letter", "exhibit",
    // Since single capitalised words are hidden too (1 Dec 2026): the court words a story writes on their own.
    "answer", "answers", "application", "applications", "charter", "summons", "endorsement", "factum", "province", "provincial",
  ],
  "places": [
    "ontario", "canada", "canadian", "quebec", "québec", "manitoba", "saskatchewan", "alberta", "british", "columbia", "nova",
    "scotia", "new", "brunswick", "prince", "edward", "island", "newfoundland", "labrador", "yukon", "nunavut", "northwest",
    "territories", "toronto", "ottawa", "mississauga", "brampton", "hamilton", "london", "markham", "vaughan", "kitchener",
    "windsor", "burlington", "oshawa", "barrie", "catharines", "cambridge", "kingston", "guelph", "waterloo", "pickering",
    "niagara", "falls", "sarnia", "peterborough", "north", "south", "east", "west", "bay", "sault", "ste", "marie", "sudbury",
    "thunder", "gatineau", "montreal", "montréal", "vancouver", "calgary", "edmonton", "winnipeg", "halifax", "gta", "region",
    "county", "city", "town", "township", "village", "street", "road", "avenue", "drive", "crescent", "boulevard", "lane", "way",
    "place", "square", "park", "highway", "parkway", "trail", "united", "states", "usa", "america", "americas",
    // Ontario's other court towns (1 Dec 2026, single words hidden too): a courthouse's town is not a person.
    "brockville", "belleville", "cornwall", "pembroke", "timmins", "oakville", "whitby", "ajax", "orillia", "owen", "sound", "woodstock",
    "stratford", "chatham", "simcoe", "lindsay", "cobourg", "napanee", "perth", "kenora", "brantford", "welland", "milton", "newmarket",
  ],
  // How money and messages moved, in a story's own words (1 Dec 2026, single words hidden too): never a person.
  "payments and platforms": [
    "interac", "e-transfer", "visa", "mastercard", "paypal", "facebook", "marketplace", "kijiji", "whatsapp", "instagram", "google",
    "amazon", "uber", "internet", "bank", "email", "text",
  ],
  // The month and weekday names are dates.ts's own (the one place a month list may live: test:shared-behaviour).
  "months and days": [
    ...MONTH_NAMES_PATTERN.split("|"), ...WEEKDAY_NAMES_PATTERN.split("|"),
    "christmas", "easter", "thanksgiving", "boxing", "day", "year", "eve", "holiday",
  ],
  "titles": ["mr", "mrs", "ms", "miss", "mx", "dr", "sir", "madam", "honourable", "hon"],
  "words that start a sentence": [
    "i", "in", "on", "at", "by", "for", "from", "to", "of", "with", "after", "before", "during", "since", "until", "when", "while",
    "if", "as", "the", "a", "an", "my", "our", "your", "their", "his", "her", "its", "this", "that", "these", "those", "there", "here",
    "then", "now", "so", "but", "and", "or", "yes", "no", "please", "also", "last", "next", "every", "each", "some", "all", "both",
    "we", "he", "she", "they", "it", "you", "me", "us", "them", "what", "who", "which", "where", "why", "how", "today", "yesterday",
    "tomorrow", "dear", "hi", "hello", "thanks", "thank", "ok", "okay", "because", "although", "however", "meanwhile", "finally",
    "first", "second", "third", "not", "never", "always", "just", "still", "only", "even", "about", "around", "over", "under",
    "into", "out", "up", "down", "is", "was", "are", "were", "has", "had", "have", "did", "do", "does", "can", "could", "will",
    "would", "should", "may", "might", "must", "let", "got", "went", "paid", "sent", "said", "told", "asked", "lent", "hired",
  ],
};

const ALLOWED = new Set(Object.values(FALLBACK_ALLOWLIST).flat());

/** A capitalised word: an upper-case letter then lower-case letters (apostrophes and hyphens inside). Not all capitals. */
const WORD = "\\p{Lu}\\p{Ll}+(?:[-'’]\\p{L}+)*";
/** Two or more capitalised words in a row, separated by single spaces. */
const RUN = new RegExp(`(?<![\\p{L}\\p{N}])${WORD}(?:\\s${WORD})+(?![\\p{L}\\p{N}])`, "gu");

/** A word is allowed when it, or it without a trailing possessive, is on the allowlist. */
export function allowedWord(word: string): boolean {
  const plain = word.toLowerCase().replace(/[’']s$/, "");
  return ALLOWED.has(plain) || ALLOWED.has(word.toLowerCase());
}

/**
 * Every stretch of two or more capitalised words with none of them on the allowlist, each once, longest first (so "Mary
 * Ann Quill" is hidden whole, before any part of it). A run is split at its allowed words: in "Then Quorra Blissett
 * took", "Then" is allowed and "Quorra Blissett" is still hidden; "Superior Court" and "Ottawa Ontario" leave nothing.
 */
export function fallbackNames(text: string): string[] {
  const found = new Set<string>();
  for (const match of text.matchAll(RUN)) {
    let stretch: string[] = [];
    const keep = () => { if (stretch.length >= 2) found.add(stretch.join(" ").replace(/[’']s$/, "")); stretch = []; };
    for (const word of match[0].split(/\s/)) {
      if (allowedWord(word)) keep();
      else stretch.push(word);
    }
    keep();
  }
  for (const name of singleNames(text)) found.add(name);
  // A business name ending in an abbreviation keeps its period where the text writes one (round of 15 Dec 2026, E3: T2's
  // "Stoneline Concrete Ltd." went to the model as "[name 1]." and came back as "Stoneline Concrete Ltd"). Longest first,
  // so the name with its period is labelled before the name without it, and each comes back as written. Which endings take
  // a period is the sentence splitter's one list (sentences.ts endsWithCompanyAbbreviation), never a second copy here.
  for (const name of [...found]) {
    if (endsWithCompanyAbbreviation(`${name}.`) && new RegExp(`(?<![\\p{L}\\p{N}])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\.`, "u").test(text)) found.add(`${name}.`);
  }
  return [...found].sort((a, b) => b.length - a.length);
}

/** A capitalised word anywhere: an upper-case letter then lower-case letters (apostrophes and hyphens inside). */
const ONE_WORD = new RegExp(`(?<![\\p{L}\\p{N}'’])${WORD}(?![\\p{L}\\p{N}])`, "gu");
/** Where a sentence, a line, a quote or a bracket starts: a word there is capitalised for that reason alone. */
const STARTS = /(?:^|[.!?;:]["”’)]?\s+|\n\s*|["“‘(]\s*)$/u;

/**
 * A FIRST NAME ON ITS OWN (site owner's acceptance story 11, 1 Dec 2026): "Rebecca sent my uncle Nick messages ... about my
 * niece Mackenzie ... and Rebecca did not file a defence" sent "Rebecca" and "Mackenzie" to the model as typed: a run of two
 * capitalised words was the fallback's only shape. Now a single capitalised word that is not on the allowlist, written inside
 * a sentence (never only as its first word, where any word is capitalised), is hidden too, everywhere it appears. It errs
 * towards hiding, as the run rule does: a brand or a town not on the allowlist is hidden as well, and put back in the answer.
 */
function singleNames(text: string): string[] {
  // A word inside a run of capitalised words is the run rule's ("Canada Post", "Small Claims Court"): it decides there, with
  // the allowlist, whether the run is a name.
  const inRuns = [...text.matchAll(RUN)].map((run) => [run.index ?? 0, (run.index ?? 0) + run[0].length] as const);
  const found = new Set<string>();
  for (const match of text.matchAll(ONE_WORD)) {
    const at = match.index ?? 0;
    const word = match[0].replace(/[’']s$/, "");
    if (allowedWord(word) || word.length < 2 || inRuns.some(([from, to]) => at >= from && at < to)) continue;
    if (STARTS.test(text.slice(Math.max(0, at - 4), at))) continue;
    found.add(word);
  }
  return [...found];
}
