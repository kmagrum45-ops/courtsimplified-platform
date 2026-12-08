/**
 * THE ONE READER OF DOLLAR FIGURES (site owner's memory job, round 20, 7 Dec 2026; places list
 * docs/status/places/fix-amount-one-reader.md).
 *
 * Before: five readers, each with a pattern of its own for the dollar figures in a text (utils.extractDollarAmounts, the consistency
 * check's statedDollarFigures, the court-path classifier's own list of stated amounts, the law-advice dollars(), the story answers'
 * onlyDollarAmount, the analysis's extractMoneyAmounts), and a dozen one-line parsers of an amount's words. They disagreed on what
 * counts as a figure ("5,000" bare or only after a "$"; "k" and "thousand"), and one joined the digits of "$5,000 and $450" into
 * 5,000,450. Now every figure of the claim is read here:
 *
 *   dollarFiguresIn(text, { bare, units })  every dollar figure in a text, in order, once each, with its value;
 *   amountNumber(words)                      an amount a person typed or the case holds, as a number: the strict parse of
 *                                            format/recordedAmount.ts parseRecordedAmount, else the one figure written in it, else null;
 *   figureValue(digits, unit)                the value of digits and an optional unit (k, thousand, million).
 *
 * What each figure IS (the person's own claim, the claim against them, a payment, a fee) is claimAmount.ts's job (moneyMentions: the one
 * reader of roles), which builds on figures read the same way. Pure. States no law.
 */
import { parseRecordedAmount } from "./recordedAmount";

export type DollarFigure = { /** The figure as written ("$5,000", "$12k"). */ text: string; /** Its value in dollars. */ value: number; /** Where it starts in the text. */ index: number };

/** A "$" figure: "$5,000", "$ 4000.50", "$12k", "$2 million". Digits, optional cents, an optional unit. */
const WITH_DOLLAR_SIGN = /\$\s?(\d{1,3}(?:,\d{3})+|\d+)(\.\d{1,2})?(?:\s*(k|thousand|million)\b)?/gi;
/** A number with or without a "$" ("85000" is 85,000: the comma group is required for the first branch, so un-comma'd numbers fall through). */
const ANY_NUMBER = /\$?\s?[0-9]{1,3}(?:,[0-9]{3})+(?:\.[0-9]{2})?|\$?\s?[0-9]+(?:\.[0-9]{2})?/g;

/** The value of the digits (commas allowed) and an optional unit. */
export function figureValue(digits: string, unit?: string): number {
  let value = Number(digits.replace(/,/g, ""));
  const u = (unit || "").toLowerCase();
  if (u === "k" || u === "thousand") value *= 1_000;
  if (u === "million") value *= 1_000_000;
  return value;
}

/**
 * Every dollar figure in a text, in order, positive and finite only.
 *   bare   also read numbers with no "$" (the limit checks: "85000"); off, only "$" figures count (a date's "2026" is not money).
 *   units  read "k", "thousand" and "million" after a "$" figure ("$12k" is 12,000); off, "$12k" is 12.
 */
export function dollarFiguresIn(text: string | null | undefined, options: { bare?: boolean; units?: boolean } = {}): DollarFigure[] {
  const source = String(text ?? "");
  const found: DollarFigure[] = [];
  if (options.bare) {
    for (const match of source.matchAll(ANY_NUMBER)) found.push({ text: match[0], value: Number(match[0].replace(/[^0-9.]/g, "")), index: match.index ?? 0 });
  } else {
    for (const match of source.matchAll(WITH_DOLLAR_SIGN)) found.push({ text: match[0], value: figureValue(match[1] + (match[2] ?? ""), options.units ? match[3] : undefined), index: match.index ?? 0 });
  }
  return found.filter((figure) => Number.isFinite(figure.value) && figure.value > 0);
}

/**
 * An amount a person typed or the case holds, as a number: a plain amount ("$12,500", "12500.00") through the strict parser; words around
 * one figure ("about $10,000 plus costs") give that one figure; two or more figures, or none, give null (which one is unclear).
 */
export function amountNumber(words: unknown): number | null {
  const strict = parseRecordedAmount(words);
  if (strict !== null) return strict;
  if (typeof words !== "string") return null;
  const figures = dollarFiguresIn(words);
  return figures.length === 1 ? figures[0].value : null;
}
