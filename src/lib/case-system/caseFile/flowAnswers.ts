/**
 * THE QUESTIONS PAGE'S ANSWERS WITH NO SLOT OF THEIR OWN, READ ONCE (site owner, 29 Nov 2026, findings A and B; the fact
 * matrix, test:fact-matrix). Whether the claim was served, the date on the issued claim, what was said and who heard it,
 * when the work was to be finished, whether the contractor was told, the facts disputed, what is accepted as owed: kept
 * by question id in the record's answers (caseFile.ts file.answers), and shown nowhere until now. The review
 * (flow/reviewLines.ts) and the case page (storyLines.ts heldExtraLines) both draw them from here, so every screen shows
 * the same lines.
 *
 * A line is the person's words, or NOT known yet: "I'm not sure" (the record's unknownQuestions), an answer emptied (the
 * question's answer held as ""), or "I do not know yet" typed in its box. Pure. States no law.
 */
import { SLOT_FACTS, type CaseFile } from "./caseFile";
import { FLOW_QUESTIONS } from "./missingFacts";
import { CLAIM_NUMBER_ISSUED_QUESTION, CLAIM_NUMBER_QUESTION, claimNumberOf } from "./claimNumber";
import { AMOUNT_PAID_BY, AMOUNT_PAID_BY_YOU, AMOUNT_PAID_FOR, AMOUNT_PAID_TO_YOU, KIND_ITEM_WORDS, COURT_OFFICE_TO_FILE, FLOW_ANSWER_LABELS, NOT_KNOWN_YET, UNDERSTOOD_EXTRA_LABELS } from "../copy/flowCopy";
import { STATED_EXTRAS, extraAnswerId, storyReadOf } from "../flow/storyStated";
import { sentences } from "../sentences";
import { amountNumber, dollarFiguresIn } from "../format/dollarFigures";
import { isRealIsoDate, formatForPerson } from "../dates";
import { formatRecordedAmount } from "../format/recordedAmount";
import { asLine } from "./asLine";
import { QUESTION_BANK } from "../intake/questionBank";
import { COURT_OFFICE_QUESTION, courtOfficeOf } from "./courtCity";
import { otherPartyOf } from "./otherParty";
import { choosesOfficeToFile, contextOfFile } from "./factRegistry";
import { ownClaimAgainstOf } from "../parties/ownClaimParty";

/** An answer as every screen writes it: a full date in the one date format ("April 15, 2026", never "2026-04-15"), and a
 *  plain amount in the one amount format (full review of 3 Dec 2026, I). Anything else is the person's own words. */
function shownWords(words: string, question: string): string {
  if (isRealIsoDate(words)) return formatForPerson(words);
  // A line of its own begins with a capital (asLine.ts, item 2 of 4 Dec 2026).
  return question === "sc-own-claim-amount" ? formatRecordedAmount(words) || words : asLine(words);
}

export type FlowAnswerLine = { fact: string; label: string; words: string; notKnown: boolean };

/** Words a person types for "I don't know": kept as not known, never as an answer of those words. */
export const NOT_KNOWN_WORDS = /^\s*(?:i\s+do\s+not\s+know(?:\s+yet)?|i\s+don'?t\s+know(?:\s+yet)?|i'?m\s+not\s+sure|not\s+sure(?:\s+yet)?|unknown|no\s+idea)\s*[.!]?\s*$/i;

/** A stated extra (what was paid, what was tried, the finish date) as the record holds it: its words, "not known yet"
 *  ("not sure", emptied, or "I do not know yet" typed), or null when nothing is held. One reading for every screen. */
export function extraHeld(record: CaseFile, fact: (typeof STATED_EXTRAS)[number]): { words: string; notKnown: boolean } | null {
  const id = extraAnswerId(fact);
  const answer = record.answers?.[id];
  const unsure = record.unknownQuestions?.includes(id) ?? false;
  if (answer === undefined && !unsure) return null;
  const words = typeof answer === "string" ? answer.trim() : "";
  const notKnown = unsure || !words || NOT_KNOWN_WORDS.test(words);
  return { words: notKnown ? NOT_KNOWN_YET : shownWords(words, id), notKnown };
}

/** The stated extras shown with the story's own sentence beside them (site owner, 9 Dec 2026, decision 1: "Amount paid"). */
const WITH_SOURCE: ReadonlySet<string> = new Set(["amountPaid"]);
/**
 * The story's sentence a figure was read from, for the extras shown with their source (the amount paid: story 26's
 * "$3,000" is the deposit the person paid, story b0's "$2,000" the deposit the person received). Read through the one
 * owner of what the story states (storyReadOf), so it stays after the person's answer is saved. Null when there is none.
 */
export function extraSourceOf(record: CaseFile, fact: (typeof STATED_EXTRAS)[number]): string | null {
  if (!WITH_SOURCE.has(fact)) return null;
  const story = (record.storyText || record.savedStory || "").trim();
  const read = (storyReadOf(record) as Partial<Record<string, { value: string | string[]; quote: string }>>)[fact];
  const quote = read?.quote?.trim();
  if (!story || !quote) return null;
  // Only while the figure held is the one the story gave: a figure the person changed is theirs, and the story's sentence
  // would show the old one beside it (everywhere review of #715, 9 Dec 2026: "$1,500 (the story says: ... $3,000 ...)").
  const held = record.answers?.[extraAnswerId(fact)];
  if (typeof held === "string" && held.trim() && amountNumber(held) !== amountNumber(Array.isArray(read?.value) ? read!.value.join(" ") : read?.value ?? "")) return null;
  const plain = (text: string) => text.toLowerCase().replace(/\s+/g, " ").trim();
  return sentences(story).map((sentence) => sentence.trim()).find((sentence) => plain(sentence).includes(plain(quote).slice(0, 40))) ?? null;
}

/**
 * WHO PAID WHOM, FROM THE QUOTE (site owner, 9 Dec 2026, item 2: story 14's "My insurance paid $1,000" was shown as money the
 * person paid; and the decision after it). The clause of the quote that holds the paying word: its subject is the payer.
 * "I" or "we": the person paid ("Paid by you"). Someone paying "me" or "us", or "I was paid": paid to the person ("Paid to
 * you"). A named payer: a third party, in the story's own words from the person's side ("my insurance" -> "your insurer"),
 * never the person's own payment. Null when the quote does not say who paid whom ("She paid $500 toward the bill", "$1,200
 * paid", "They never paid me"): the label stays "Amount paid".
 */
/** `toYou`: the sentence says the named payer paid the person ("My insurer paid me $1,000", "Bob paid me $500"). */
export type Payer = { who: "you" } | { who: "to-you" } | { who: "other"; words: string; toYou?: true };
const PAYING = /\b(?:paid|pays|pay|repaid|gave|give|sent|send|e-?transferred|transferred|deposited|covered|reimbursed|refunded|returned)\b/gi;
// Words that make the paying word a promise, a duty or a wish, not a payment: "to pay", "would pay", "supposed to be
// paid", "she'll pay", "he'd pay" (with "pay", not "paid": "he'd paid" is "he had paid").
const NOT_A_PAYMENT = /(?:\b(?:to(?:\s+be)?|would|will|should|could|can|must|might|may|shall)|'ll)\s*$/i;
// "pay" as a noun: "my pay was cut", "a week's pay".
const PAY_AS_NOUN = /(?:\b(?:my|your|our|his|her|their|its|the|a|of)|'s)\s*$/i;
// A payment the clause denies: "never paid", "did not pay", "can't pay", "refuses to pay"; nobody paid.
const DENIED = /\b(?:never|not|didn'?t|doesn'?t|don'?t|hasn'?t|haven'?t|hadn'?t|won'?t|wouldn'?t|can'?t|cannot|couldn'?t|refuses?|refused)\s*$/i;
const NOBODY = /^(?:nobody|no one|no-one|neither|none)\b/i;
// Words between the payer and the paying word that are not the payer: "she only paid", "the client has paid", "she's paid".
const BETWEEN = /\s*(?:\b(?:only|also|finally|partly|partially|already|just|eventually|then|later|even|still|actually|ultimately|immediately|originally|initially|recently|has|have|had|did|does|do)|'s|'ve|'d)\s*$/i;
const PASSIVE = /\b(?:was|were|been|got|get|gets|getting|is|are|be)\s*$/i;
const FIRST_PERSON = /(?:^|\s)(?:i|we|me|us)$/i;
const OTHER_SIDE_PRONOUN = /(?:^|\s)(?:he|she|they|him|her|them|it|someone|somebody)$/i;
/** The payer's words from the person's side: "my insurance" is "your insurer" (the site owner's word, 9 Dec 2026). */
function payerWords(subject: string): string | null {
  // A short phrase that begins with its own word ("the insurance company of the other driver") is the payer whole.
  const whole = /^(?:my|our|his|her|their|its|the|a|an)\s/i.test(subject) && subject.split(/\s+/).length <= 7 ? subject : null;
  const phrase = whole ?? subject.match(/\b(?:my|our|his|her|their|its|the|a|an)\s+[\w'&.-]+(?:\s+[\w'&.-]+){0,2}$/i)?.[0]
    ?? subject.match(/(?:[A-Z][\w'&.-]*\s+){0,2}[A-Z][\w'&.-]*$/)?.[0];
  if (!phrase) return null;
  const words = phrase.replace(/^(?:my|our)\b/i, "your").replace(/^(?:his|her|their|its|the|a|an)\b/i, (word) => word.toLowerCase());
  return words.replace(/^(\w+) insurance(?: company)?$/i, "$1 insurer");
}
/** One paying word's reading: who paid, or "none" when it is no payment, or "skip" when it names no payer. */
function payingWordOf(clause: string, at: number, length: number): Payer | "none" | "skip" {
  const before = clause.slice(0, at);
  const word = clause.slice(at, at + length).toLowerCase();
  if (NOT_A_PAYMENT.test(before) || (/^pay$/.test(word) && /'d\s*$/i.test(before))) return "skip";
  if (/^pay$/.test(word) && PAY_AS_NOUN.test(before)) return "skip";
  const after = clause.slice(at + length).trim();
  const pieces = before.split(/,|\b(?:and|so|then|because|when|after|before|that|which)\b/i).map((piece) => piece.trim());
  // "I hired them in May and paid them": the paying word shares the clause's own subject.
  let subject = pieces[pieces.length - 1] || pieces.find((piece) => /[a-z]/i.test(piece)) || "";
  while (BETWEEN.test(subject)) subject = subject.replace(BETWEEN, "");
  // "They never paid me", "I didn't get paid", "Nobody paid me": no payment.
  if (NOBODY.test(subject) || DENIED.test(subject.replace(PASSIVE, "").trim())) return "skip";
  // "$1,000 was paid by my insurance", "$500 was paid by me", "I was paid $500 by her": the passive's payer is after "by".
  if (PASSIVE.test(subject)) {
    if (/\b(?:i|we)\b/i.test(subject)) return { who: "to-you" };
    const by = after.match(/\bby\s+((?:my|our|his|her|their|its|the|a|an)\s+[\w'&.-]+(?:\s+[\w'&.-]+){0,2}|[\w'&.-]+)/i)?.[1]?.replace(/[.,;:!?]+$/, "");
    if (!by) return "skip";
    if (/^(?:me|us)$/i.test(by)) return { who: "you" };
    subject = by;
  }
  // No word before it ("$1,200 paid"): it names no payer.
  if (!/[a-z]/i.test(subject.replace(/\$?\d[\d,.]*/g, ""))) return "skip";
  if (FIRST_PERSON.test(subject) || /^(?:i|we)\b/i.test(subject)) return { who: "you" };
  // "paid me $500", "returned $500 to me" (before the next joining word).
  const toYou = /^(?:me|us)\b/i.test(after) || /^[^,;]*?\bto\s+(?:me|us)\b/i.test(after.split(/\b(?:after|before|because|when|and|but|so|then|which|that)\b/i)[0]);
  // "She paid $500 toward the bill": the other side paid, but the sentence does not say whom; "she paid me": to the person.
  if (OTHER_SIDE_PRONOUN.test(subject)) return toYou ? { who: "to-you" } : "none";
  // A named payer, a third party or the other side by name: which is the label's to say (amountPaidLabel).
  const words = payerWords(subject);
  return words ? { who: "other", words, ...(toYou ? { toYou: true as const } : {}) } : "none";
}
export function payerOf(quote: string): Payer | null {
  // The quote's sentences through the one splitter (sentences.ts), each cut at its joining words into clauses.
  const clauses = sentences(quote).flatMap((sentence) => sentence.split(/,\s*(?:and|but|then|so)\b|\b(?:and then|but)\b/i));
  // Every paying word, with whether money follows it before the next joining word ("She gave me a receipt after I paid
  // $1,000": the receipt is not the payment, the $1,000 is).
  const readings = clauses.flatMap((clause) => [...clause.matchAll(PAYING)].map((found) => {
    const at = found.index ?? 0;
    const following = clause.slice(at + found[0].length).split(/\b(?:after|before|because|when|and|but|so|then|which|that|once|until)\b/i)[0];
    return { reading: payingWordOf(clause, at, found[0].length), money: dollarFiguresIn(following, { bare: true }).length > 0 };
  })).filter((each) => each.reading !== "skip");
  const chosen = readings.find((each) => each.money) ?? readings[0];
  return !chosen || chosen.reading === "none" || chosen.reading === "skip" ? null : chosen.reading;
}

/**
 * The amount paid's label, by the direction its sentence gives (site owner's decision of 9 Dec 2026, #715), always with the
 * sentence beside it: the other side paid the person, "Paid to you" (story b0); the person paid, "Paid by you" (story 26);
 * a third party paid, "Paid by your insurer" (the payer the sentence names; never the person's own payment); the
 * direction not clear from the sentence, "Amount paid". With no sentence shown (the person changed the figure), "Amount paid".
 * "Amount paid" names the kind's item where the kind has a word for it: "Amount paid for the car" (round of 18 Dec 2026, E9).
 */
export function amountPaidLabel(record: CaseFile): string {
  const source = extraSourceOf(record, "amountPaid");
  const read = (storyReadOf(record) as Partial<Record<string, { quote: string }>>).amountPaid;
  const payer = source && read?.quote ? payerOf(read.quote) : null;
  // The other party named ("Dana paid $500", "Fakebuild Inc. refunded $300") is the other side, never a third party.
  // Through the one owner of the other party (otherParty.ts otherPartyOf: the parties record, a name typed only on the
  // Parties step included, or the story's words for them), and the story's own reading of them.
  const held = otherPartyOf(record);
  const readOther = (storyReadOf(record) as Partial<Record<string, { value: unknown }>>).otherParty?.value;
  const otherName = [...held.names, held.described, Array.isArray(readOther) ? readOther.join(" ") : typeof readOther === "string" ? readOther : ""].join(" ").toLowerCase();
  // A word of their own names them ("Bob", "client"), never a word every phrase has ("your", "the", "name not given").
  const plainWords = new Set(["your", "his", "her", "their", "its", "the", "and", "name", "not", "given", "company", "inc", "ltd"]);
  const otherWords = new Set(otherName.split(/[^a-z0-9'-]+/).filter((word) => word.length > 2 && !plainWords.has(word)));
  const isOtherSide = (words: string) => words.toLowerCase().split(/[^a-z0-9'-]+/).some((word) => otherWords.has(word));
  if (payer?.who === "to-you") return AMOUNT_PAID_TO_YOU;
  if (payer?.who === "you") return AMOUNT_PAID_BY_YOU;
  if (payer?.who === "other") {
    // A third party, whether or not it paid the person ("My insurer paid me $1,000"): never the person's own payment.
    if (!isOtherSide(payer.words)) return AMOUNT_PAID_BY(payer.words);
    // The other side by name: "Bob paid me $500" is paid to the person; with no "me", whom it paid is not clear.
    if (payer.toYou) return AMOUNT_PAID_TO_YOU;
  }
  const kind = record.claimKind?.value;
  const item = typeof kind === "string" ? KIND_ITEM_WORDS[kind] : undefined;
  return item ? AMOUNT_PAID_FOR(item) : UNDERSTOOD_EXTRA_LABELS.amountPaid;
}

/** A stated extra's label on every screen (the one place: page 2, the case page and the Forms page). */
export const extraLabelOf = (record: CaseFile, fact: (typeof STATED_EXTRAS)[number]): string => (fact === "amountPaid" ? amountPaidLabel(record) : UNDERSTOOD_EXTRA_LABELS[fact]);

/**
 * Page 1's lines for what the story already gave (the owner's retest of test B, 27 Dec 2026, item 3: "the claim number shows
 * as a 'from your story' line (it showed only from page 2)"): page 2's own lines (flowAnswerLines) still waiting for its one
 * confirmation (storyPendingAnswers), the claim number first. Page 1 never asks them; page 2 confirms them.
 *
 * Only which case it is (site owner, 27 Dec 2026, on bundle 2: "Page 1 shows who and which case (parties, claim number,
 * court office); the money is shown and confirmed on page 2, so it isn't shown twice"): the claim number and the court
 * office. The parties are page 1's Parties step. Any other answer, money above all, is page 2's alone.
 */
export function pageOneStoryLines(record: CaseFile | null | undefined): FlowAnswerLine[] {
  const pending = record?.storyPendingAnswers ?? {};
  const lines = flowAnswerLines(record).filter((line) => PAGE_ONE_STORY_IDS.has(line.fact) && pending[line.fact] && !line.notKnown && line.words.trim());
  return [...lines.filter((line) => CLAIM_NUMBER_IDS.has(line.fact)), ...lines.filter((line) => !CLAIM_NUMBER_IDS.has(line.fact))];
}
const CLAIM_NUMBER_IDS = new Set<string>([CLAIM_NUMBER_QUESTION, CLAIM_NUMBER_ISSUED_QUESTION]);
/** Which case it is, the only story answers page 1 shows (the owner's decision above). */
export const PAGE_ONE_STORY_IDS: ReadonlySet<string> = new Set<string>([...CLAIM_NUMBER_IDS, COURT_OFFICE_QUESTION]);

/**
 * A page-1 answer's label: the approved one (FLOW_ANSWER_LABELS, by its fact, then by its question), else the question's own
 * words (as page 1 asked them, when given, else the question bank's), never an internal name (site owner, 28 Dec 2026, item 1: live L-1 showed "letterCancelled" and "startDateWritten").
 * test:page-one-labels checks every page-1 question has one or the other.
 */
export function flowAnswerLabel(fact: string | undefined, question: string, askedWords?: string): string {
  return (fact ? FLOW_ANSWER_LABELS[fact] : undefined) ?? FLOW_ANSWER_LABELS[question] ?? (askedWords?.trim() || undefined) ?? QUESTION_BANK.find((each) => each.id === question)?.text ?? "";
}

/** The Questions page's no-slot answers the record holds, in the page's order. */
export function flowAnswerLines(record: CaseFile | null | undefined): FlowAnswerLine[] {
  if (!record) return [];
  const extras = new Set<string>(STATED_EXTRAS.map((fact) => extraAnswerId(fact)));
  return FLOW_QUESTIONS.flatMap(({ fact, question }): FlowAnswerLine[] => {
    if ((SLOT_FACTS as readonly string[]).includes(fact) || extras.has(question)) return [];
    const label = flowAnswerLabel(fact, question);
    // The court office in the owner's words (courtCity.ts courtOfficeOf), the same words the next-step card names.
    if (question === COURT_OFFICE_QUESTION) {
      const office = courtOfficeOf(record);
      if (!office.held) return [];
      // Before anything is filed, the office the person will file at (Part 4.6), never "where the claim is filed".
      return [{ fact: question, label: choosesOfficeToFile(contextOfFile(record)) ? COURT_OFFICE_TO_FILE.label : label, words: office.notKnown ? NOT_KNOWN_YET : asLine(office.words), notKnown: office.notKnown }];
    }
    // The claim number through its one owner (claimNumber.ts claimNumberOf): each side is asked its own question (B2).
    if (fact === "courtFileNumber") {
      const number = claimNumberOf(record);
      if (!number.held) return [];
      return [{ fact: number.question, label, words: number.notKnown ? NOT_KNOWN_YET : number.words, notKnown: number.notKnown }];
    }
    // Whom the person's own claim is against, by name (round of 15 Dec 2026, E7: "Who your own claim is against: TEST
    // Stoneline Concrete Ltd.", never "Someone else"), from the one reader; the choice's words while no name is held.
    if (question === "sc-own-claim-against") {
      const named = ownClaimAgainstOf(record)?.name;
      if (named) return [{ fact: question, label, words: named, notKnown: false }];
    }
    const answer = record.answers?.[question];
    const unsure = record.unknownQuestions?.includes(question) ?? false;
    if (answer === undefined && !unsure) return [];
    const words = typeof answer === "string" ? answer.trim() : "";
    const notKnown = unsure || !words || NOT_KNOWN_WORDS.test(words);
    return [{ fact: question, label, words: notKnown ? NOT_KNOWN_YET : shownWords(words, question), notKnown }];
  });
}
