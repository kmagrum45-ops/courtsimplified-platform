import { sentences as splitSentences } from "./sentences";
import { formatAmount } from "./format/recordedAmount";
/**
 * THE AMOUNT OFFERED AS "THE AMOUNT CLAIMED", READ FROM THE STORY (#470 re-test).
 *
 * One reading for every place that offers an amount from the story (the review
 * panel's suggestion, the guided civil question, the Small Claims form's own
 * box), so they cannot disagree. Each amount is read with the part of its
 * sentence it sits in, not the sentence as a whole:
 *
 *   "I paid $2,000 and $6,000 is still owed"      -> $6,000 (the $2,000 was paid)
 *   "charged me a $3,800 fee and did $2,500 of damage" -> $2,500 (a fee is not the claim)
 *   "a deck for $8,000 ... I paid $2,000"          -> nothing: the price and a payment,
 *                                                     and no amount owed, so it is asked
 *
 * The rule: an amount the story says is owed, claimed or the damage is offered.
 * Without one, a story that names a single amount (not a fee) offers that one --
 * "I paid a contractor $9,000 and he never came back" is what is being claimed.
 * Anything else is unclear and nothing is offered: the question is asked
 * instead. An amount already paid, a fee and a price are never offered over an
 * amount owed or claimed.
 *
 * Before, one reader took the first amount in each sentence (so "I paid $2,000
 * and $6,000 is still owed" gave $2,000) and the Small Claims form took the
 * first dollar amount in the whole story ($8,000, the deck's price).
 *
 * Pure: no I/O. Practical reading, not law: it only proposes an answer the
 * person confirms or changes (CLAUDE.md s. 4).
 */

export type ClaimAmount = { value: string; quote: string };

type Kind = "against" | "owed" | "claim" | "damage" | "fee" | "rent" | "paid" | "price" | "plain";

const MONEY = /\$\s?\d[\d,]*(?:\.\d{2})?|\b\d{1,3}(?:,\d{3})+(?:\.\d{2})?\b|\b\d+(?:\.\d+)?\s?k\b|\b\d{3,7}\s?dollars\b|\b(?:for|owe[sd]?|of|paid|lent|worth|costs?|claim(?:ing)?)\s+\$?(?:\d{1,3}(?:,\d{3})+|\d{3,7})(?:\.\d{2})?\b|\b\d{4,7}\b/gi;

// What a part of a sentence says about its amount (the first that fits).
const KINDS: [Kind, RegExp][] = [
  // A claim the other side makes against the person ("serves him with a claim for $3,200",
  // "is suing me for $6,000") is never the person's own amount (messy pack case 19).
  // Also what they say the person owes ("says I owe $4,200", "I disagree that I owe $4,200", "wants me to pay $4,200"):
  // the claim against them, never their own amount (Chrome milestone test of #550, S6).
  ["against", /\b(?:serve[sd]? (?:me|him|her|them|us) with (?:a|their|his|her) claim|su(?:e|es|ed|ing) (?:me|him|her|us)\b|claim(?:s|ed)? against (?:me|him|her|us)\b|(?:says?|said|saying|claims?|claimed|claiming|alleges?|alleged|alleging|insists?) (?:that )?(?:i|we) owe\b|(?:disagree|dispute|deny|denied) (?:that )?(?:i|we) owe\b|wants? (?:me|us) to pay\b|\b(?:she|he|they) (?:claims?|claimed|is claiming|are claiming)\b)/i],
  ["owed", /\b(?:invoiced?|billed|still owe[sd]?|owe[sd]?|owing|is owed|are owed|outstanding|unpaid|balance|remaining|left to pay|still due|never paid (?:me|us)|(?:didn'?t|did not|won'?t|will not|refuses? to|refused to) pay (?:me|us)(?: back)?)\b/i],
  // "I think about $75,000" after "I want to sue …" is the amount they put on the claim (Charter re-test).
  ["claim", /\b(?:claim(?:ing|ed)?|su(?:e|ing) (?:\w+ )?for|(?:I|we)(?: sued| have sued| am suing| are suing|'m suing|’m suing)\b|(?:want(?:s|ed)?|get|recover) [^.]{0,30}?\bback|money back|lost|total|i think (?:it'?s |it is )?(?:about|around|roughly))\b/i],
  // A fee before the damage: "a $3,800 repair fee" is a fee (#470 re-test).
  ["fee", /\bfees?\b|\bcharge[sd]?\b|\binterest\b|\bfines?\b|\bpenalt(?:y|ies)\b|\bcommission\b/i],
  ["damage", /\bdamage[sd]?\b|\brepair\w*\b|\breplac\w*\b|\bestimate[sd]?\b/i],
  // A rent or wage is a rate, never the claim on its own (#471 re-test: "Use $1,800" was the
  // monthly rent); rent still owed is read above, as owed.
  ["rent", /\b(?:rent|per month|a month|monthly|per week|a week|weekly|per hour|an hour|hourly|salary|wages?)\b/i],
  ["paid", /\b(?:already paid|paid (?:me |us )?back|repaid|refund(?:ed)?|returned|gave (?:me |us )?back|paid|deposit)\b/i],
  ["price", /\b(?:for|quoted?|price[sd]?|contract(?:ed)?|agreed|cost)\b/i],
];
const WORTH =/\bworth\b|\bvalued?\b|\bvalue of\b/i;
const HARMED = /\b(?:broke|broken|break|damag\w*|destroy\w*|ruin\w*|smash\w*|crack\w*|stole|stolen|lost|missing)\b/i;
// What the person says they claim or want back comes first ("I owe $500 ... I want the
// $1,800 back"), then what is owed, then the damage.
const CLAIMABLE: Kind[] = ["claim", "owed", "damage"];

/**
 * "I want $7,150", "I want my $4,500", "we want our $9,000 back", "I still want the $500": the figure right after "want".
 * Never one followed by "for" or "in": "I want $5,000 for pain and suffering" names one item of the claim, not its total
 * (test:offers-one-source S1, where $450 of wages and $18.45 of medicine are claimed too).
 */
const WANTED = /\b(?:I|we)\s+(?:(?:still|just|only)\s+)?want\s+(?:back\s+)?(?:(?:my|our|the)\s+)?\$\s?(\d[\d,]*(?:\.\d{2})?)(?![\d.,]*\d)(?!\s+(?:for|in)\b)/i;
/** "I want back what it costs me beyond the $10,000 I didn't pay, which is $9,700": the figure after "which is". */
const WANTED_WHICH_IS = /\b(?:I|we)\s+want\b[^.!?]*?\bwhich is\s+\$\s?(\d[\d,]*(?:\.\d{2})?)/i;

const BOUNDARY = /[,;:]|\b(?:and|but|while|although|though|then|so|which|because)\b/gi;

function sentences(story: string): string[] {
  return splitSentences(story);
}

/** The part of the sentence an amount sits in: from the boundary before it to the one after. */
function clauseAround(sentence: string, start: number, end: number): string {
  let from = 0;
  let to = sentence.length;
  for (const boundary of sentence.matchAll(BOUNDARY)) {
    const at = boundary.index ?? 0;
    if (at + boundary[0].length <= start) from = at + boundary[0].length;
    else if (at >= end) { to = at; break; }
  }
  return sentence.slice(from, to);
}

type Mention = ClaimAmount & { number: number; kind: Kind };

/** Every amount of money in the story, with its sentence and what its part of the sentence says it is. */
export function moneyMentions(story: string): Mention[] {
  const found: Mention[] = [];
  for (const sentence of sentences(story)) {
    for (const match of sentence.matchAll(MONEY)) {
      const digits = match[0].replace(/[^\d.k]/gi, "");
      const number = /k$/i.test(digits) ? Number(digits.slice(0, -1)) * 1000 : Number(digits);
      if (!Number.isFinite(number) || number <= 0) continue;
      // "badges 4471 and 5520", "unit 1204", "file no. 4471": a number that names something, not money
      // (Charter re-test 2026-10-26: the officers' badge numbers were read as $4,471 and $5,520).
      if (/^\d+$/.test(match[0].trim()) && /\b(?:badges?|badge numbers?|numbers?|no\.?|unit|apt\.?|apartment|suite|file|room|#)\s*(?:\d+\s*(?:,|and|&)\s*)*$/i.test(sentence.slice(0, match.index ?? 0))) continue;
      // "claim number SC-26-00412", "file CV-25-1234/B": a bare number joined by "-" or "/" to the letters or digits around
      // it is part of a reference, and one written with a leading zero is never money (build spec Appendix A, S3: the claim
      // number was offered as an amount of $412).
      if (/^\d+$/.test(match[0].trim()) && (/^0/.test(match[0].trim()) || /[\p{L}\d][-/]$/u.test(sentence.slice(0, match.index ?? 0)) || /^[-/][\p{L}\d]/u.test(sentence.slice((match.index ?? 0) + match[0].length)))) continue;
      // "in 2022", "since 2019": a year, not money.
      if (number >= 1900 && number <= 2100 && !/[$,]|dollars/i.test(match[0])) continue;
      const start = match.index ?? 0;
      const clause = clauseAround(sentence, start, start + match[0].length);
      const read = KINDS.find(([, test]) => test.test(clause))?.[0] ?? "plain";
      // What something lost or broken was worth is the damage ("They broke my table and TV,
      // worth $2,500 together", #470 re-test), never a price or a payment.
      const kind: Kind = (read === "plain" || read === "price") && WORTH.test(clause) && HARMED.test(sentence) ? "damage" : read;
      found.push({ value: formatAmount(number), quote: sentence, number, kind });
    }
  }
  return found;
}

/** The amount to offer as the amount claimed, with the sentence it came from, or null when the story leaves it unclear. */
export function claimAmountFromStory(story: string): ClaimAmount | null {
  // What they say they want as one sum of two amounts ("a refund of $450 plus the $1,200 he
  // paid to replace it"): the total, offered with their words (#477 re-test, case 19: no
  // one-click amount). Only "plus", said as what they want: an "and" may list prices.
  for (const sentence of sentences(story)) {
    const sum = /\b(?:want(?:s|ed)?|claim(?:s|ing)?|asking for|seek(?:s|ing)?|sue (?:\w+ )?for)\b[^.]*?\$\s?(\d[\d,]*(?:\.\d{2})?)\s+plus\s+(?:the\s+|another\s+)?\$\s?(\d[\d,]*(?:\.\d{2})?)/i.exec(sentence);
    if (!sum) continue;
    const total = Number(sum[1].replace(/,/g, "")) + Number(sum[2].replace(/,/g, ""));
    if (Number.isFinite(total) && total > 0) return { value: formatAmount(total), quote: sentence };
  }
  // What the person says they want, in their own words: "I want $7,150: $6,900 to rebuild the fence and $250 for the
  // removal", "I want my $4,500", "We want our $9,000 back", "I want back what it costs me beyond the $10,000 I didn't
  // pay, which is $9,700" (story-proof replay, 31 Dec 2026: with no AI reading, code offered T4's "I paid $8,400 in
  // total", T1's $4,350 repair and T5's $420 rental as the amount claimed). Only "I" or "we": what someone else wants is
  // not the person's claim. After the "plus" sum above, so "I want $450 plus the $1,200 ..." is still the total.
  for (const sentence of sentences(story)) {
    const wanted = WANTED.exec(sentence) ?? WANTED_WHICH_IS.exec(sentence);
    const number = wanted ? Number(wanted[1].replace(/,/g, "")) : Number.NaN;
    if (Number.isFinite(number) && number > 0) return { value: formatAmount(number), quote: sentence };
  }
  // What they claim as a list, each amount with what it is for ("I want to claim $5,000 for pain and suffering, $450 in
  // lost wages and $18.45 for medicine"): the total, offered with their words (Chrome's forms test on #550, 14 Nov 2026;
  // rule 8). Only after a claim verb, and only when every amount in the rest of the sentence says what it is for: a list
  // of prices or payments ("I paid $1,200 for the table and $300 for the delivery") is not added.
  for (const sentence of sentences(story)) {
    const claimed = /\b(?:want(?:s|ed)? to claim|claim(?:s|ing)?|am claiming|asking for|seek(?:s|ing)?)\b(.*)$/i.exec(sentence);
    if (!claimed) continue;
    const rest = claimed[1];
    const all = rest.match(/\$\s?\d/g) ?? [];
    const items = [...rest.matchAll(/\$\s?(\d[\d,]*(?:\.\d{2})?)\s+(?:for|in)\s+[^$]+?(?=\s*,\s*(?:and\s+)?\$|\s+and\s+\$|\s*[.!]?\s*$)/gi)];
    if (items.length < 2 || items.length !== all.length) continue;
    const numbers = items.map((item) => item[1].replace(/,/g, ""));
    const total = numbers.reduce((sum, value) => sum + Number(value), 0);
    if (Number.isFinite(total) && total > 0) return { value: formatAmount(total), quote: sentence };
  }
  // The person's OWN claim: an amount the other side claims against them is never counted here (story 26: "I sued ... for $3,000 ... his
  // Defendant's Claim saying I owe him $1,800" read as two amounts, so the own $3,000 was unclear; amounts.ts claimsOfStory reads the other one).
  const mentions = moneyMentions(story).filter((mention) => mention.kind !== "against");
  const distinct = (list: Mention[]) => [...new Set(list.map((mention) => mention.number))];
  for (const kind of CLAIMABLE) {
    const said = mentions.filter((mention) => mention.kind === kind);
    if (said.length === 0) continue;
    // Two different amounts both said to be owed (or both damage): which one is unclear.
    if (distinct(said).length > 1) return null;
    return { value: said[0].value, quote: said[0].quote };
  }
  // No amount said to be owed, claimed or damage: only a story with one amount, not a fee.
  const only = distinct(mentions);
  if (only.length !== 1) return null;
  const first = mentions[0];
  // Only an amount the story says nothing about: never a rent, fee, price or amount already
  // paid as a one-click amount (#471 re-test); those are asked instead.
  return first.kind === "plain" ? { value: first.value, quote: first.quote } : null;
}
