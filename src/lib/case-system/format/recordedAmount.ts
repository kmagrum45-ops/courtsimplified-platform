/**
 * Formats a money amount the user typed, for display only.
 *
 * COSTS NOTHING. Pure string work, no API call, no legal judgment.
 *
 * THE RULE: FORMAT WHAT IS UNAMBIGUOUS, RETURN THE REST UNTOUCHED.
 *
 * A user types "10000.00", "$10,000", "10,000.00" or "about ten grand plus
 * costs". The first three are the same number written three ways and should
 * all render as `$10,000` (on a court form, `10,000.00`). The fourth is not a number and must be shown
 * back exactly as typed.
 *
 * The temptation is to pull the digits out of anything and format those. That
 * would turn "about $10,000 plus costs" into "$10,000" — dropping "about"
 * and "plus costs", which changes what the user said about their own claim.
 * Display formatting must never remove a qualifier. So the parse is
 * deliberately strict: the WHOLE string, once currency symbols, separators and
 * surrounding whitespace are removed, must be a plain number. Anything else is
 * returned verbatim.
 *
 * This is not a judgment about the amount, its reasonableness, or whether it
 * is within any monetary limit. It is digits and separators.
 */

/** Canadian dollars, two decimals, grouped — the format a court form uses (formatAmountForForm). */
const FORMATTER = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
  currencyDisplay: "symbol",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const WHOLE_DOLLARS = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
  currencyDisplay: "symbol",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/**
 * THE ONE WAY A SCREEN WRITES AN AMOUNT (full review of 3 Dec 2026, I: "$3,200" beside "$12,500.00" on the same page):
 * grouped, with cents only when there are cents. "$12,500", "$1,850.50". Every screen's amount goes through this; a court
 * form's box keeps its two decimals (formatAmountForForm). test:ui-faults fails on a screen formatter of its own.
 */
export function formatAmount(value: number): string {
  const cents = Math.round(value * 100);
  return cents % 100 === 0 ? WHOLE_DOLLARS.format(cents / 100) : FORMATTER.format(cents / 100);
}

/** A court form's amount box: always two decimals ("12,500.00" in the box, without the "$" the form prints itself). */
export function formatAmountForForm(raw: unknown): string {
  const value = parseRecordedAmount(raw);
  return value === null ? (typeof raw === "string" ? raw.trim() : "") : FORMATTER.format(value);
}

/**
 * The strict shape: optional leading `$`, digits with optional thousands
 * separators (comma or space), optional decimal part of one or two digits.
 * Anything outside this — words, ranges, "plus costs", "approx" — fails.
 */
const PLAIN_AMOUNT = /^\$?\s*(\d{1,3}(?:[, ]\d{3})*|\d+)(?:\.(\d{1,2}))?$/;

/**
 * Parses a recorded amount to a number, or null when the string is not a
 * plain amount. Exported so callers can branch on "is this a bare number"
 * without re-implementing the test.
 */
/**
 * A single trailing period is sentence punctuation, not part of the number.
 *
 * "$2,800." is what a person types at the end of a sentence, and the strict
 * parse rejected it — `(?:\.(\d{1,2}))?` needs digits after the dot. That sent
 * a perfectly plain amount down the same path as "about $540", which is the
 * opposite of the distinction this file exists to draw.
 *
 * Stripping it is NOT the qualifier-deleting move this file forbids. Removing
 * "about" or "plus costs" changes what the user said about their claim;
 * removing a full stop changes nothing a reader could disagree with. The
 * difference is that one carries meaning and the other carries punctuation.
 *
 * Deliberately ONE period, and only at the end. "1.5.0" stays unparseable,
 * "$10,000.50" is untouched because its period is followed by digits, and
 * "..." loses one dot and still fails.
 */
function stripTrailingPeriod(text: string): string {
  return text.endsWith(".") ? text.slice(0, -1).trimEnd() : text;
}

const UNITS: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
  twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
};

/**
 * An amount written wholly in words ("twenty five hundred", "one thousand two hundred and
 * fifty dollars"), as a number; null for anything else (#477 re-test: "twenty five hundred"
 * was kept as words). Same rule as digits: the whole text must be the amount, so "about
 * three thousand" stays as typed.
 */
function amountInWords(text: string): number | null {
  const tokens = text.toLowerCase().replace(/-/g, " ").replace(/\s+dollars?$/, "").split(/\s+/).filter((token) => token && token !== "and");
  if (!tokens.length) return null;
  let total = 0;
  let current = 0;
  let any = false;
  for (const token of tokens) {
    if (token in UNITS) { current += UNITS[token]; any = true; }
    else if (token === "hundred") { current = (current || 1) * 100; any = true; }
    else if (token === "thousand") { total += (current || 1) * 1000; current = 0; any = true; }
    else if (token === "million") { total += (current || 1) * 1_000_000; current = 0; any = true; }
    else return null;
  }
  return any ? total + current : null;
}

export function parseRecordedAmount(raw: unknown): number | null {
  if (typeof raw !== "string") return null;

  const trimmed = stripTrailingPeriod(raw.trim());
  if (!trimmed) return null;

  const match = PLAIN_AMOUNT.exec(trimmed.replace(/\s+dollars?$/i, ""));
  if (!match) return amountInWords(trimmed);

  const whole = match[1].replace(/[, ]/g, "");
  const fraction = match[2] || "0";

  const value = Number(`${whole}.${fraction}`);
  return Number.isFinite(value) ? value : null;
}

/**
 * The display string for a recorded amount.
 *
 * Returns `$10,000` for "10000.00", "$10,000" and "10,000.00" alike (formatAmount: cents only when there are cents), and
 * returns the user's own text unchanged for anything it cannot parse as a
 * plain number. Never returns an empty string for a non-empty input.
 *
 * A saved number is a recorded amount too: a document's amount (workspace_documents.amount, numeric) reaches the page as
 * a JSON number, 9800, and is written "$9,800" (round of 15 Dec 2026, G2; live run 50093718536 showed it as "" when only
 * text was read).
 */
export function formatRecordedAmount(raw: unknown): string {
  if (typeof raw === "number") return Number.isFinite(raw) ? formatAmount(raw) : "";
  if (typeof raw !== "string") return "";

  const trimmed = raw.trim();
  if (!trimmed) return "";

  const value = parseRecordedAmount(trimmed);
  return value === null ? trimmed : formatAmount(value);
}

/**
 * A plain sum followed only by costs or interest ("$2,400 plus my costs", "1500 and interest"): the sum, and those words
 * kept apart as a note (site owner, 17 Nov 2026; Chrome milestone pass 2, finding 10, S3: "$2,400 plus my costs" was kept
 * as the amount with its words, and Form 7A said the amount was missing). The words are never dropped: the note travels
 * with the sum (caseFile.ts slotText shows both). Anything else around the number keeps the whole text as typed:
 * "about $10,000 plus costs" (the sum is not plain), "10000 CAD plus interest" (nor this).
 */
export function amountWithCostsNote(raw: unknown): { amount: number; note: string } | null {
  if (typeof raw !== "string") return null;
  const text = stripTrailingPeriod(raw.trim());
  const match = /^(.*?)\s*,?\s+(plus|and|\+)\s+((?:(?:my|the|all|court|legal|filing|any)\s+)*(?:costs?|interest|fees?|expenses)(?:\s+(?:and|&)\s+(?:(?:my|the|all|court|legal|filing|any)\s+)*(?:costs?|interest|fees?|expenses))*)$/i.exec(text);
  if (!match) return null;
  const amount = parseRecordedAmount(match[1]);
  return amount === null ? null : { amount, note: `${match[2].toLowerCase() === "+" ? "plus" : match[2].toLowerCase()} ${match[3]}` };
}
