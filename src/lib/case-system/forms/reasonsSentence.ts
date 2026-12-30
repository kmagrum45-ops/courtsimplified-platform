/**
 * THE ONE CLEANING OF THE PERSON'S OWN SENTENCE FOR THE REASONS ON FORM 7A OR 9A. Every sentence of the person's that the
 * reasons print goes through here: the code's reasons (forms/claimReasons.ts ownParagraphsOf and the amount paragraph) and
 * a sentence the drafted reasons put back (forms/reasonsDraft.ts checkedReasonsDraft; the site owner, 29 Dec 2026, item E,
 * option A: "The restored sentence goes through the same cleaning as the reasons (contact details removed: addresses,
 * phones, emails, postal codes; capital at the start, full stop at the end)").
 *
 * What it does, in order:
 *   - a party's address block written inside the sentence is taken out (parties.ts withoutContactBlocks: "TEST Rideau
 *     Movers Inc., 2250 TEST Walkley Road, Unit 6, Ottawa, Ontario K1G 3T4, email ..., gave me" reads "TEST Rideau Movers
 *     Inc. gave me"); a street told as part of what happened ("to move me from 77 TEST Bank Street, Unit 3, to my new
 *     home") is not an address block and stays, as it always has in the reasons;
 *   - any phone number, email or postal code still in it is taken out, with the comma piece that holds it, or with the
 *     word naming it ("phone", "email", "at");
 *   - each full day is written as a court writes it (storyEvents.ts withCourtDates);
 *   - `named` (the caller's own change to the words, claimReasons.ts defendantNamed) is applied;
 *   - a capital to start and a full stop to end (asSentence).
 * The words between are the person's. Pure.
 */
import { contactValuesIn, withoutContactBlocks } from "../parties/parties";
import { withCourtDates } from "../caseFile/storyEvents";
import { dollarFiguresIn } from "../format/dollarFigures";
import { formatForCourt, isRealIsoDate } from "../dates";

/** A sentence opening on the moment of the sentence before it ("That day", "That night", "The same day", "Later that day"). */
export const SAME_MOMENT = /^\s*(?:(?:later|earlier)\s+)?(?:that|the same)\s+(?:day|night|morning|afternoon|evening)\b/i;
export const opensOnMoment = (sentence: string): boolean => SAME_MOMENT.test(sentence);

/**
 * A sentence opening on the moment before it, given that moment's day when what was before it is not printed beside it
 * (site owner, live test of 29 Dec 2026, item 6, R44: "every fact keeps its date (August 14 on the wind warning and the
 * windstorm)"). `day` is the full day ("2026-08-14") of the person's sentence before it; with none, the sentence is
 * unchanged (no day is guessed). "That night there was ..." reads "On the night of August 14, 2026, there was ...";
 * "That day" and "The same day" read "On August 14, 2026,"; "Later that day" reads "Later on August 14, 2026,". The words
 * after the opening are the person's.
 */
export function withMomentDay(sentence: string, day: string | null | undefined): string {
  if (!day || !isRealIsoDate(day)) return sentence;
  const opening = /^\s*(?:(later|earlier)\s+)?(?:that|the same)\s+(day|night|morning|afternoon|evening)\b,?\s*/i.exec(sentence);
  if (!opening) return sentence;
  const when = formatForCourt(day);
  const unit = opening[2].toLowerCase();
  const lead = opening[1] ? `${opening[1][0].toUpperCase()}${opening[1].slice(1).toLowerCase()} on ${when}` : unit === "day" ? `On ${when}` : `On the ${unit} of ${when}`;
  return `${lead}, ${sentence.slice(opening[0].length)}`;
}

/** A capital to start and a full stop to end; the words between are the person's. */
export function asSentence(text: string): string {
  const trimmed = text.trim().replace(/\bi\b/g, "I");
  if (!trimmed) return "";
  const capital = trimmed[0].toUpperCase() + trimmed.slice(1);
  return /[.!?]["'”’)\]]*$/.test(capital) ? capital : `${capital}.`;
}

/** A phone number, an email or a postal code (a street is told as part of what happened, and stays). */
const contactsIn = (text: string): string[] => contactValuesIn(text).filter((each) => each.kind !== "street address").map((each) => each.value);

const escaped = (words: string): string => words.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The sentence without any phone number, email or postal code: the comma piece holding one, else the value and its label. */
export function withoutContactValues(sentence: string): string {
  if (!contactsIn(sentence).length) return sentence;
  const pieces = sentence.split(/,\s+/);
  const kept = pieces.length > 2 ? pieces.filter((piece, at) => at === 0 || !contactsIn(piece).length) : pieces;
  let out = kept.join(", ");
  for (const value of contactsIn(out)) {
    out = out.replace(new RegExp(`(?:\\s*\\b(?:at|by|on|phone|cell|tel\\.?|telephone|email|e-mail|fax|postal code)\\b)*\\s*${escaped(value)}`, "i"), "");
  }
  return out.replace(/\s+([,.;:!?])/g, "$1").replace(/,\s*,/g, ",").replace(/\s{2,}/g, " ").trim();
}

/** The person saying what they ask for ("I want", "I am claiming"), never a letter that asked ("asking for $4,500"). */
export const ASKS = /\b(?:I|we)\s+(?:(?:just\s+|only\s+|really\s+)?want|would like|am claiming|are claiming|claim|am asking for|are asking for|am seeking|are seeking|seek)\b/i;

/**
 * Whether the person's sentence asks for the amount the record holds, by its figures: the amount itself, or figures that add
 * up to it ("I want $1,959.99: $640.00 for the overcharge, $420.00 for the dresser and $899.99 for the TV"). Form 7A's
 * amount paragraph prints it (claimReasons.ts amountSentence), never the paragraphs of what happened.
 */
export function asksForTheAmount(sentence: string, amount: number | null): boolean {
  if (amount === null || !ASKS.test(sentence)) return false;
  const figures = dollarFiguresIn(sentence).map((figure) => Math.round(figure.value * 100));
  const cents = Math.round(amount * 100);
  return figures.includes(cents) || (figures.length > 1 && figures.reduce((sum, value) => sum + value, 0) === cents);
}

/** The person's sentence as the reasons print it (see the header). */
export function reasonsSentenceOf(sentence: string, named: (words: string) => string = (words) => words): string {
  return asSentence(named(withCourtDates(withoutContactValues(withoutContactBlocks(sentence)))));
}
