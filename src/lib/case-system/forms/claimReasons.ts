/**
 * FORM 7A'S REASONS FOR CLAIM, AS NUMBERED PARAGRAPHS (site owner, 20 Dec 2026: the A1 frames approved with changes a-g,
 * A1a built by code now; 23 Dec 2026: "proper numbered paragraphs like a lawyer would do ... it uses their story to itemize
 * it properly without putting in new information").
 *
 * What the reasons must hold, from the official text:
 *   - O. Reg. 258/98, r. 7.01 (2) 1 (docs/sources/corpus/oreg-258-98-small-claims-rules.txt): "in concise and non-technical
 *     language", "The full names of the parties", "The nature of the claim, with reasonable certainty and detail, including
 *     the date, place and nature of the occurrences on which the claim is based", "The amount of the claim and the relief
 *     requested";
 *   - Form 7A's own box (SCR 7.01-7A, docs/sources/forms/scr-7a-aug22-en-fil.pdf): "Explain what happened, including where
 *     and when. Then explain how much money you are claiming".
 *
 * Built by code from the case record, every word the person's own or the approved frame's, nothing added:
 *   1.      the parties, by their confirmed names (frame 1; change f for several on a side): "I am ...", "The defendant is
 *           ...", and "I dealt with {contact}, {title}." for a confirmed contact person;
 *   2 to n. the person's own sentences, in the order they wrote them, none reworded. Left out only: the site's questions
 *           and what formContext.ts reasonsOf leaves out, and a sentence that only gives a party's details (where they
 *           live, their phone, that they are over 18 or have no lawyer: onlyPartyDetails), which Form 7A's party boxes
 *           carry. The person's sentences asking for the amount and the interest move to the last paragraph. A new
 *           paragraph starts at a sentence naming a new day, or after five sentences naming none. Three tidy-ups only,
 *           none adding a fact: a full day written in words is written as a court writes it ("August 15, 2026"); "a
 *           company called X" or "a guy named X" for the one defendant reads "the defendant" (paragraph 1 names them);
 *           each sentence starts with a capital and ends with a full stop;
 *   last.   the amount, always opened by the claim (the owner, 27 Dec 2026, night, item 1): "I claim {amount}." (frame 7),
 *           or "I claim {amount}, worked out as follows: ..." with the code's calculation lines when the person's own
 *           sentence gives the amount's parts (codeCalculationOf); then the person's own sentence asking for it ("I want
 *           ...", moved here from where they wrote it) only when it says more: other relief, or amounts the claim does not
 *           write, or interest that Form 7A's interest box does not yet carry (the owner, 27 Dec 2026, night, decision 1:
 *           the interest goes in the form's box and the costs are in its printed words; change e's sentence is retired).
 *           Several defendants: a drafted "the defendant" reads the name of the one who did it, from the person's own
 *           sentence it tells, else "the defendants" (forSeveralByActor; the owner, 28 Dec 2026, item 1).
 *
 * A filing line ("I want to file in Ottawa", "I have not filed anything yet") that names no day and no amount is left out
 * too (owner, 23 Dec 2026: "No filing lines"; reasonsDraft.ts isCourtStep).
 *
 * THE DRAFTED REASONS (A1b, owner 23 Dec 2026): once the person chose a draft (forms/reasonsDraft.ts; drafted by
 * POST /api/case/reasons-draft, chosen on the filled form, ReasonsDraft.tsx), and only while it is for these reasons and this
 * amount (chosenDraftOf), Form 7A prints: the parties (as above), the draft's checked paragraphs (the agreement and its
 * payment terms, the payments, what went wrong in date order, what was not finished and what has problems, the demand and
 * the reply, the cost to fix; each day with its year from the confirmed events), the amount paragraph with the code's
 * calculation lines ("I claim $X, worked out as follows: ..."), the person's own amount and interest sentences and change
 * e's, then the documents paragraph (frame 8, the numbered exhibits). Form 9A (defenceParagraphsOf) prints the parties, what
 * they accept and what they ask for (their own answers only), the draft's paragraphs of what happened, and the documents.
 * 9A's change g (the points they raise, each in their own words; site owner, 24 Dec 2026): their own sentence denying they
 * owe any of it, once confirmed (forms/admission.ts denialInOwnWords), after what happened. The points' own wording is the
 * site's and is never printed. Without a chosen draft the person being sued keeps their own words (formContext.ts
 * reasonsOf), as before.
 *
 * Pure. States no law and judges nothing (CLAUDE.md s. 3).
 */
import { formatAmountForForm } from "../format/recordedAmount";
import { monthNumber, WEEKDAY_NAMES_PATTERN } from "../dates";
import { dollarFiguresIn } from "../format/dollarFigures";
import { amountBreakdownOf, differenceOf } from "../caseFile/amounts";
import { formStoryReadOf } from "./mapHelpers";
import { knownSideOf, respondsToTheCase } from "../caseFile/caseFile";
import { daysWithYearsIn, daysWrittenIn } from "../caseFile/storyEvents";
import { opensWithPronoun } from "../caseFile/eventSentences";
import { contactValuesIn, partyName, peopleOf, personName, storySentences, type Party } from "../parties/parties";
import type { FormContext } from "./formMap";
import { ASKS, asksForTheAmount, asSentence, opensOnMoment, reasonsSentenceOf, withMomentDay } from "./reasonsSentence";
import { claimReported, contentWordsOf, heldReasonsDraft, isCourtStep, toldSentenceOf, withoutRestated, type ReasonsDraft, type ReasonsForm } from "./reasonsDraft";
import { amountClaimedAgainst, deniesOwing, denialInOwnWords, responseOf } from "./admission";

/** Undated sentences a paragraph holds before the next starts a new one, so no paragraph runs on. */
const MOST_UNDATED = 5;

/** "A, B and C". */
const listed = (names: readonly string[]): string => (names.length < 2 ? names[0] ?? "" : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);

/** A party that is a company, by its record: the court calls it by its name, never "I". */
const isCompany = (party: Party): boolean => party.kind === "company" || (!!party.details.companyName && party.kind !== "person");

/** A name as the end of a sentence: "Inc." keeps its one full stop. */
const ending = (name: string): string => (/[.!?]$/.test(name) ? name : `${name}.`);

/**
 * Paragraph 1: who the parties are, by their confirmed names; a side with no confirmed name is left out. The contact
 * person is named here only when the person's own sentences do not already name them (`told`: the paragraphs after).
 */
function partiesParagraph(ctx: FormContext, told: string): string {
  const plaintiffs = ctx.plaintiffs.map((party) => ({ party, name: partyName(party) })).filter((each) => each.name);
  const defendants = ctx.defendants.map(partyName).filter(Boolean);
  const people = peopleOf(ctx.file.parties.people, ["contact"]).map((person) => ({ name: personName(person), title: (person.details.title ?? "").trim() })).filter((person) => person.name && !normalWords(told).includes(normalWords(person.name)));
  const several = ctx.plaintiffs.length > 1;
  const sentences: string[] = [];
  const own = plaintiffs.find((each) => each.party.you);
  if (several && plaintiffs.length) sentences.push(`We are ${ending(listed(plaintiffs.map((each) => each.name)))}`);
  else if (own && !isCompany(own.party)) sentences.push(`I am ${ending(own.name)}`);
  else if (plaintiffs.length) sentences.push(`The plaintiff is ${ending(plaintiffs[0].name)}`);
  if (defendants.length) sentences.push(defendants.length > 1 ? `The defendants are ${ending(listed(defendants))}` : `The defendant is ${ending(defendants[0])}`);
  if (people.length) sentences.push(`${several ? "We" : "I"} dealt with ${ending(listed(people.map((person) => (person.title ? `${person.name}, ${person.title}` : person.name))))}`);
  return sentences.join(" ");
}

// The days a sentence writes, and its full days as a court writes them, are the story events' owner's (caseFile/
// storyEvents.ts daysWrittenIn, withCourtDates). A day written without its year keeps the person's words: the year is the
// confirmed event's, and a form does not read the case's saved events list (the events the reading gave are offers until
// page 2's Yes saves them; flowCaseFile.ts).
const daysNamed = daysWrittenIn;

/** How the person described the one defendant before naming them ("a company called", "a guy named"). */
const DESCRIBED_AS = /\b(?:a|an|this|some|one)\s+(?:guy|man|woman|lady|person|company|business|contractor|firm|dealer|seller|landlord|tenant|shop|store|garage|mechanic|builder|renovator|roofer|plumber|electrician)\s+(?:named|called)\s+$/i;

/** "a company called X" for the one defendant, as "the defendant": paragraph 1 names them. */
function defendantNamed(sentence: string, ctx: FormContext): string {
  if (ctx.defendants.length !== 1) return sentence;
  const name = partyName(ctx.defendants[0]);
  if (!name) return sentence;
  const variants = [...new Set([name, name.replace(/,?\s+(?:inc|ltd|limited|corp|corporation|co|llc)\.?$/i, "")])].filter(Boolean);
  for (const variant of variants) {
    const at = sentence.toLowerCase().indexOf(variant.toLowerCase());
    if (at <= 0) continue;
    const before = sentence.slice(0, at);
    const described = DESCRIBED_AS.exec(before);
    if (described) return `${before.slice(0, described.index)}the defendant${sentence.slice(at + variant.length)}`;
  }
  return sentence;
}

/** The money figures a sentence writes, as numbers, read by the one reader (format/dollarFigures.ts). */
const figuresIn = (sentence: string): number[] => dollarFiguresIn(sentence).map((figure) => figure.value);

/**
 * The person's last sentence asking for the amount the record holds, by its figures (reasonsSentence.ts asksForTheAmount,
 * which the drafted reasons' check reads too). It goes to the amount paragraph, where it explains the amount. None, -1.
 */
function amountSentence(ctx: FormContext, sentences: readonly string[]): number {
  for (let at = sentences.length - 1; at >= 0; at -= 1) if (asksForTheAmount(sentences[at], ctx.amount)) return at;
  return -1;
}

/** The person's sentence asking for the amount says nothing more than the amount ("I want my $4,500."). */
const onlyTheAmount = (sentence: string): boolean => figuresIn(sentence).length === 1 && sentence.trim().split(/\s+/).length <= 5;

/**
 * The story's facts that are only a party's details (the person's own: "your" and a detail; the other side's: "otherParty"
 * and a detail, never "otherParty", their name, which the claim's own sentence may give; and whether a party is under 18):
 * Form 7A's party boxes carry them, never the reasons.
 */
const isPartyDetailFact = (fact: string): boolean => /^(?:your|otherParty)[A-Z]/.test(fact) || fact === "partyIsMinor";
/** The checked reading's facts that are the interest claimed: the amount paragraph takes the sentence that gives them. */
const INTEREST_FACTS: ReadonlySet<string> = new Set(["interestFrom", "interestUnder", "interestRate"]);

const normalWords = (text: string): string => text.replace(/\s+/g, " ").trim().toLowerCase();

/**
 * The facts the story was read to state, by the sentence each was read from: the one reader of what the story states
 * (flow/storyStated.ts storyReadOf: the checked reading first, for a signed-in person only, then the rules). Used only to
 * leave out a sentence that gives nothing but a party's details; no value of it fills anything.
 */
function factsBySentence(ctx: FormContext, sentences: readonly string[]): string[][] {
  if (!(ctx.held ?? ctx.file).storyText?.trim()) return sentences.map(() => []);
  const read = Object.entries(formStoryReadOf(ctx));
  return sentences.map((sentence) => {
    const words = normalWords(sentence);
    return read.filter(([, entry]) => { const quote = normalWords(entry?.quote ?? ""); return Boolean(quote) && (quote.includes(words) || words.includes(quote)); }).map(([fact]) => fact);
  });
}

/** A confirmed party's address, phone or email, as written: a sentence that gives one gives party details. */
function heldContactWords(ctx: FormContext): string[] {
  return [...ctx.plaintiffs, ...ctx.defendants].flatMap((party) => [party.details.street, party.details.postalCode, party.details.phone, party.details.email]).map((value) => normalWords(value ?? "")).filter((value) => value.length >= 5);
}

/**
 * A sentence that only gives a party's details (where they live, their phone, that they are over 18, that they have no
 * lawyer): every fact the checked reading read from it is a party's detail, or it writes a confirmed party's address, phone
 * or email, or any phone number, email or postal code at all (the one contact reader, parties.ts contactValuesIn); and it
 * names no day and no amount, so it tells nothing that happened ("On April 6, 2026, I signed a quote ... at 27 Cedar Lane
 * for $8,400" stays). Paid run 51605406798 (24 Dec 2026): with the parties not yet confirmed, F-1's "Brandon's phone is
 * 613-555-0156 and his email is ...", and T5's witness's "address is ... and her phone is ...", were printed in Form 7A's
 * reasons. Contact details go in the party boxes, never in the reasons.
 */
/**
 * A sentence about the person themselves only: over 18, an individual, no lawyer (the owner's live tests of 27 Dec 2026, item
 * 3). Tested on one sentence (sentences.ts splits the text), so it reads to the sentence's end.
 */
const ABOUT_THEMSELVES = /^\s*(?:i am|i'm|we are)\b.*\b(?:over 18|over the age of 18|an adult|an individual|not a business|(?:have|has) no lawyer|(?:do not|don't|dont) have a lawyer|no lawyer|represent(?:ing)? (?:myself|ourselves))\b/i;
function onlyPartyDetails(sentence: string, facts: readonly string[], contact: readonly string[]): boolean {
  if (daysNamed(sentence).size || figuresIn(sentence).length) return false;
  if (ABOUT_THEMSELVES.test(sentence)) return true;
  if (facts.length && facts.every(isPartyDetailFact)) return true;
  if (contactValuesIn(sentence).some((each) => each.kind !== "street address")) return true;
  const words = normalWords(sentence);
  return contact.some((value) => words.includes(value));
}

/**
 * The reasons as numbered paragraphs, one per line, for the person bringing the claim; anyone else, or a record whose side
 * is not known, keeps the person's own words (formContext.ts reasonsOf), as before.
 */
export function claimReasonsOf(ctx: FormContext): string {
  const numbered = (paragraphs: readonly string[]) => paragraphs.map((paragraph, index) => `${index + 1}. ${paragraph}`).join("\n");
  if (knownSideOf(ctx.file) === "bringing") return numbered(claimParagraphsOf(ctx));
  // The person being sued: the defence's paragraphs, drafted (A1b) once they chose one, else built by code from their own
  // sentences, as Form 7A's are (the owner's live tests of 27 Dec 2026, item 3); with neither, their own words.
  if (!respondsToTheCase(ctx.file)) return ctx.reasons;
  const defence = defenceParagraphsOf(ctx);
  const built = defence.length ? defence : defenceCodeParagraphsOf(ctx);
  return built.length ? numbered(built) : ctx.reasons;
}

/** The draft the person chose for this form (forms/reasonsDraft.ts), only while it is still for these reasons and this amount. */
export function chosenDraftOf(ctx: FormContext, form: ReasonsForm): ReasonsDraft | null {
  return heldReasonsDraft(ctx.file.reasonsDraft, form, ctx.reasons, draftAmountOf(ctx, form));
}

/** The amount a drafted reasons is made and checked against: Form 7A's claim; Form 9A's, the amount claimed against them. */
export function draftAmountOf(ctx: FormContext, form: ReasonsForm): number | null {
  return form === "9A" ? amountClaimedAgainst(ctx) : ctx.amount;
}

/** "The documents I rely on are attached: ..." as the draft holds it, for the last paragraph (frame 8). */
const documentsOf = (draft: ReasonsDraft | null): string[] => (draft?.documents.trim() ? [draft.documents.trim()] : []);

/**
 * The amount paragraph with the code's calculation lines (frame 7; owner, 23 Dec 2026: "the calculation lines done by CODE
 * from confirmed amounts"): "I claim $9,700.00, worked out as follows: Cost to finish and repair (...): $19,700.00. Less the
 * unpaid contract balance: $10,000.00. Amount claimed: $9,700.00."
 */
function calculatedAmount(ctx: FormContext, calculation: ReasonsDraft["calculation"]): string {
  const money = (value: number) => formatAmountForForm(String(value));
  const capital = (words: string) => words.charAt(0).toUpperCase() + words.slice(1);
  // A line whose amount is a part the person's brackets explain as a difference says it (amounts.ts differenceOf; the owner's
  // round of 25 Dec 2026, item 6(a): "Work I never agreed to ($2,140 charged less the $680 estimate): $1,460.00").
  const parts = amountBreakdownOf(ctx.file);
  const explained = (line: ReasonsDraft["calculation"][number]) => {
    const part = parts.find((each) => Math.round(each.amount * 100) === Math.round(line.amount * 100));
    const difference = part ? differenceOf(part) : null;
    return difference ? `${line.label} (${difference})` : line.label;
  };
  const lines = calculation.map((line) => (line.less ? `Less ${explained(line).charAt(0).toLowerCase()}${explained(line).slice(1)}: ${money(line.amount)}.` : `${capital(explained(line))}: ${money(line.amount)}.`));
  const we = ctx.plaintiffs.length > 1;
  return `${we ? "We" : "I"} claim ${money(ctx.amount as number)}, worked out as follows: ${lines.join(" ")} Amount claimed: ${money(ctx.amount as number)}.`;
}

/**
 * The code's own calculation lines, with no draft chosen (the owner, 27 Dec 2026, night, item 1: "an 'I claim $X, worked out
 * as follows:' paragraph with the code's calculation lines"): the parts of the confirmed amount the person's own sentence gives
 * (amounts.ts amountBreakdownOf: two or more "$N for <what>" that add up to it, to the cent), each in their words without the
 * "for" and a leading "the", "a", "an" or "my" ("$165 for the tow" is "Tow: $165.00."). None when the record gives no parts.
 */
function codeCalculationOf(ctx: FormContext): ReasonsDraft["calculation"] {
  if (ctx.amount === null) return [];
  const parts = amountBreakdownOf(ctx.file);
  const cents = (value: number) => Math.round(value * 100);
  if (parts.length < 2 || parts.reduce((sum, part) => sum + cents(part.amount), 0) !== cents(ctx.amount)) return [];
  return parts.map((part) => ({ label: part.words.replace(/^for\s+/i, "").replace(/^(?:the|a|an|my)\s+/i, "").trim(), amount: part.amount, less: false })).filter((line) => line.label);
}

/**
 * Several defendants (or, on Form 9A, several plaintiffs): a drafted paragraph's "the defendant" reads "the defendants" (change
 * f of 20 Dec 2026; the owner, 27 Dec 2026, night, item 1: live L-1 printed "the defendant" for TEST Mike Doyle and TEST
 * Brightline Renovations), with its "was", "is" and "has" made to agree and "the defendant's" as "the defendants'".
 */
function forSeveral(paragraph: string, party: "defendant" | "plaintiff"): string {
  // Any "the <word>", its "'s" and a following "was", "is" or "has"; changed only when the word is this party's (a word naming
  // the party in the plural, "the defendants", is another word and stays). Not a reading of the side: the side is known.
  const agree: Record<string, string> = { was: "were", is: "are", has: "have" };
  return paragraph.replace(/\b([Tt])he ([a-z]+)(['’]s\b)?(?: (was|is|has)\b)?/g, (whole: string, t: string, word: string, owns?: string, verb?: string) => (word !== party ? whole : `${t}he ${party}s${owns ? "'" : ""}${verb ? ` ${agree[verb]}` : ""}`));
}

/** He, him, his, she, her: one person. */
const ONE_PERSON = /\b(?:he|him|his|himself|she|her|hers|herself)\b/i;

/** A party's names as the person may write them: the full name, a person's last name, a company's name without "Inc.". */
function namesOf(party: Party): string[] {
  const full = partyName(party);
  if (!full) return [];
  const last = party.kind === "person" ? (party.details.lastName ?? "").trim() : "";
  const bare = full.replace(/,?\s+(?:inc|ltd|limited|corp|corporation|co|llc)\.?$/i, "");
  return [...new Set([full, bare, last].filter((name) => name.length >= 3))];
}

const writesName = (sentence: string, name: string): boolean => new RegExp(`(?:^|[^\\p{L}])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`, "iu").test(sentence);

/**
 * WHO DID IT, FROM THE PERSON'S OWN SENTENCE (the owner, 28 Dec 2026, item 1: "Who did it is taken from the event ('TEST Mike
 * Doyle replied', never 'the defendants replied' for one person's act)"). With several on the other side, the one of them the
 * person's own sentence that a drafted sentence tells (reasonsDraft.ts toldSentenceOf) is about: the one it names, or, naming
 * none, the one person among them when it says he, him, his, she or her (L-1: "He replied once, on October 8, ..." is TEST
 * Mike Doyle's, TEST Brightline Renovations being a business). Naming a person "of" a company they also name, it is the
 * person's ("I hired TEST Mike Doyle of TEST Brightline Renovations": TEST Mike Doyle's; the owner, 28 Dec 2026, decision (a)).
 * Null when it names more than one otherwise, or none and no one person.
 */
function actorOf(own: string | null, others: readonly Party[]): Party | null {
  if (!own) return null;
  const named = namedIn(own, others);
  if (named.length > 1) {
    const ofCompany = named.filter((person) => person.kind === "person" && named.some((company) => company !== person && company.kind === "company" && namesOf(person).some((name) => namesOf(company).some((business) => writesName(own, `${name} of ${business}`)))));
    return ofCompany.length === 1 ? ofCompany[0] : null;
  }
  if (named.length) return named[0];
  const people = others.filter((party) => party.kind === "person" && partyName(party));
  return people.length === 1 && ONE_PERSON.test(own) ? people[0] : null;
}

/** Words never read as a first name: the months and the days, which a sentence writes with a capital (the one date reader's names). */
const WEEKDAY = new RegExp(`^(?:${WEEKDAY_NAMES_PATTERN})$`, "i");
const notAFirstName = (word: string): boolean => monthNumber(word) !== null || WEEKDAY.test(word);

/**
 * A person's first name as a sentence may write it alone ("Gary replied on June 3", S1; "Brandon texted me", F-1): each word of
 * their first name of three letters or more, with a capital and lower case letters (never an all-capitals marker such as the
 * test stories' "TEST", a month or a day). Matched with its capital only, and only when no one else on that side shares it.
 */
function firstNamesOf(party: Party, others: readonly Party[]): string[] {
  if (party.kind !== "person") return [];
  const words = (one: Party) => (one.kind === "person" ? (one.details.firstName ?? "").split(/\s+/).filter((word) => /^\p{Lu}\p{Ll}{2,}$/u.test(word) && !notAFirstName(word)) : []);
  return words(party).filter((word) => !others.some((one) => one !== party && words(one).includes(word)));
}

const writesFirstName = (sentence: string, name: string): boolean => new RegExp(`(?:^|[^\\p{L}])${name}(?![\\p{L}])`, "u").test(sentence);

/** The parties a sentence names, by any of their names (a person's first name alone too: firstNamesOf). */
const namedIn = (own: string, others: readonly Party[]): Party[] => others.filter((party) => namesOf(party).some((name) => writesName(own, name)) || firstNamesOf(party, others).some((name) => writesFirstName(own, name)));

/** A sentence about more than one of them ("They never replied", F-1). */
const SEVERAL = /\b(?:they|them|their|theirs|themselves|both)\b/i;

/**
 * The actor of a told sentence that names none of them and says no he or she ("We signed a written quote."): the actor of the
 * person's sentence just before it, that one sentence only ("I hired TEST Mike Doyle of TEST Brightline Renovations ...";
 * the owner, 28 Dec 2026, decision (a)). "We" is never read as one of them: S1's "we signed a contract" is the Porters'.
 */
function actorOfTold(told: string, others: readonly Party[], reasons: string): Party | null {
  // A sentence saying "they", "them" or "both" tells several of them, even when it names one ("Brandon texted me: '...' On
  // ..., I sent them a demand letter", F-1, one sentence to storySentences): never one person's act.
  if (SEVERAL.test(told)) return null;
  const actor = actorOf(told, others);
  if (actor || namedIn(told, others).length || ONE_PERSON.test(told)) return actor;
  const own = storySentences(reasons).map((each) => each.trim()).filter(Boolean);
  const at = own.indexOf(told);
  return at > 0 ? actorOf(own[at - 1], others) : null;
}

/**
 * Several on the other side: each drafted sentence's "the defendant" (or "the plaintiff") reads the name of the one of them who
 * did it (actorOf), else "the defendants" (forSeveral). A sentence with no such words is as drafted.
 */
function forSeveralByActor(paragraph: string, party: "defendant" | "plaintiff", others: readonly Party[], reasons: string): string {
  const single = new RegExp(`\\b([Tt])he ${party}(?!s)(['’]s)?\\b`, "g");
  // A frame's own sentence that tells none of the person's words ("The defendant did not reply.") goes on from the sentence
  // before it: L-1's "I sent TEST Mike Doyle a demand letter ... The defendant did not reply." is TEST Mike Doyle's.
  let before: Party | null = null;
  return storySentences(paragraph).map((sentence) => {
    const told = toldSentenceOf(sentence, reasons);
    const one = told ? actorOfTold(told, others, reasons) : before;
    before = one;
    if (!new RegExp(`\\b[Tt]he ${party}\\b`).test(sentence)) return sentence;
    return one ? sentence.replace(single, (_whole: string, _t: string, owns?: string) => `${partyName(one)}${owns ? "'s" : ""}`) : forSeveral(sentence, party);
  }).join(" ");
}

// Change e's sentence ("I also claim interest under the Courts of Justice Act and my costs.") is no longer printed (the owner,
// 27 Dec 2026, night, decision 1): Form 7A's interest box and its own printed words claim the interest and the costs.

/** The person's words ask for interest (prejudgment or postjudgment). */
const asksInterest = (words: string): boolean => /\binterest\b/i.test(words);

/**
 * The person's words ask for relief other than money, interest and costs: something given back or handed over ("the return
 * of my ring", "give me back my trailer"), told in a part of the sentence that names no amount. The money is the claim's
 * amount, the interest goes in Form 7A's box and the costs are in its printed words; anything else stays in their words.
 */
function asksOtherRelief(words: string): boolean {
  return words.split(/,|;|\band\b|\bplus\b/i).some((part) => !figuresIn(part).length && /\b(?:return(?:ed)?|give (?:me |us )?back|hand(?:ed)? (?:me |us )?back|deliver(?:ed)?|possession)\b/i.test(part));
}

/**
 * Form 9A's paragraphs once the person chose a drafted defence (A1b; the 9A frames approved on 20 Dec 2026): who the parties
 * are, what they accept (their own answer only), what happened (the draft), what they ask for (their own answer only), the
 * documents. Change g (site owner, 24 Dec 2026): their own confirmed sentence denying they owe any of it, after what happened,
 * word for word, unless the draft already holds it. No draft chosen, none.
 */
export function defenceParagraphsOf(ctx: FormContext): string[] {
  const draft = chosenDraftOf(ctx, "9A");
  if (!draft) return [];
  // The plaintiff's claim as theirs (the owner's retest of test B, 27 Dec 2026, item 2): a draft that already says it as the
  // plaintiff's (a sentence with the amount claimed and "says", "claims", "is suing me" ...) prints as drafted; otherwise a
  // drafted sentence restating the plaintiff's words as the person's own goes, and the claim prints as the plaintiff's.
  const claimed = claimedAgainstOf(ctx);
  const reported = !claimed || claimReported(draft.paragraphs, claimed.amount);
  const own = ctx.plaintiffs.length > 1 ? draft.paragraphs.map((paragraph) => forSeveralByActor(paragraph, "plaintiff", ctx.plaintiffs, ctx.reasons)) : draft.paragraphs;
  const paragraphs = reported ? own : own.map((paragraph) => withoutRestated(paragraph, claimed.said)).filter(Boolean);
  return [defencePartiesSentence(ctx), acceptedSentence(ctx), reported ? "" : claimed.paragraph, ...paragraphs, raisedSentence(ctx, paragraphs.join(" ")), askedSentence(ctx), ...documentsOf(draft)].filter(Boolean);
}

/**
 * FORM 9A'S "WHY I/WE DISAGREE" BOX WITHOUT WHAT THE REASONS ALREADY SAY (the owner, 28 Dec 2026, item 2: live S3's box
 * repeated paragraphs 3 and 4 word for word). The person's confirmed answer (`answer`), sentence by sentence: a sentence is
 * left out when each part of it (split at ";", "," and "and") is told in one of the reasons' numbered paragraphs, or in two
 * next to each other (80% of its words longer than three letters in them; R55, 30 Dec 2026). What is left prints in their words; when nothing is left, the box points
 * to the paragraphs that tell it ("See paragraphs 3 and 4 above."). Nothing is reworded and nothing added.
 */
const WHOLE_SENTENCE_WORDS = 5;
export function whyDisagreeOf(ctx: FormContext, answer: string): string {
  const words = answer.trim();
  if (!words || !respondsToTheCase(ctx.file)) return words;
  const defence = defenceParagraphsOf(ctx);
  const paragraphs = (defence.length ? defence : defenceCodeParagraphsOf(ctx)).map((paragraph) => new Set(contentWordsOf(paragraph)));
  if (!paragraphs.length) return words;
  const where = new Set<number>();
  const untold = storySentences(words).filter((sentence) => {
    const parts = sentence.split(/;|,\s*(?:and\s+)?|\s+and\s+/i).map(contentWordsOf).filter((part) => part.length >= 2);
    if (!parts.length) return true;
    const tells = (held: (word: string) => boolean, part: string[]) => part.filter(held).length / part.length >= 0.8;
    // Told in one paragraph, or in two next to each other that tell it together (Lane B's regression of 30 Dec 2026, S3, R55:
    // "an Environment Canada wind warning on the night the branch fell" is paragraph 5's warning that night and paragraph 4's
    // branch that fell, so the sentence printed again). Never two paragraphs apart, never three.
    const homes = parts.map((part): number[] => {
      const one = paragraphs.findIndex((held, at) => at > 0 && tells((word) => held.has(word), part));
      if (one >= 0) return [one];
      const pair = paragraphs.findIndex((held, at) => at > 1 && tells((word) => held.has(word) || paragraphs[at - 1].has(word), part));
      return pair >= 0 ? [pair - 1, pair] : [];
    });
    if (homes.some((home) => !home.length)) {
      // The whole sentence told in one paragraph, though a short part of it is said another way (R55, regression run reg7 of
      // 1 Jan 2027, S3: "An arborist had inspected the tree on June 2, 2026 and written that it was healthy." printed again
      // under paragraph 3's "... inspected my maple tree and wrote that it was healthy": the part "written that it was
      // healthy" is 2 of 3 words there, the whole sentence 7 of 8). Only a sentence of WHOLE_SENTENCE_WORDS words or more, at
      // the same 80%, so a short one is never taken as told by a loose match.
      const whole = contentWordsOf(sentence);
      const one = whole.length >= WHOLE_SENTENCE_WORDS ? paragraphs.findIndex((held, at) => at > 0 && tells((word) => held.has(word), whole)) : -1;
      if (one < 0) return true;
      where.add(one + 1);
      return false;
    }
    homes.flat().forEach((home) => where.add(home + 1));
    return false;
  });
  if (untold.length) return untold.map((sentence) => asSentence(sentence)).join(" ");
  const numbers = [...where].sort((a, b) => a - b).map(String);
  return numbers.length === 1 ? `See paragraph ${numbers[0]} above.` : `See paragraphs ${listed(numbers)} above.`;
}

/** The words a claim is said with ("She claims", "is suing me for", "sued me for"). */
const CLAIM_WORD = /\b(?:claims?|claiming|(?:is|are) suing (?:me|us)|sued (?:me|us)|suing (?:me|us)|(?:is|are) asking (?:me |us )?for)\b/i;
/** What follows the amount and gives the plaintiff's reason ("because ...", "saying ..."). */
const SAID_AFTER = /\b(?:because|saying(?: that)?|claiming(?: that)?|alleging(?: that)?)\s+(.+?)\s*[.!]?$/i;
const sameMoney = (a: number, b: number) => Math.round(a * 100) === Math.round(b * 100);

/**
 * The person's sentence saying what is claimed from them (a claim word and the amount claimed against them; forms/admission.ts
 * amountClaimedAgainst), printed as the plaintiff's claim, never as the person's own statement (the owner's retest of test B,
 * 27 Dec 2026, item 2: "The plaintiff claims $3,200, saying that a branch from my maple tree fell on her garage roof on August
 * 14, 2026." for "She claims $3,200 because a branch ..."). The amount as they wrote it; their words after "because" or
 * "saying", as written. Null when no sentence says it. The one owner, for both of Form 9A's paths.
 */
export function claimedAgainstOf(ctx: FormContext): { index: number; amount: number; said: string; paragraph: string } | null {
  const amount = amountClaimedAgainst(ctx);
  if (amount === null) return null;
  const sentences = storySentences(ctx.reasons);
  for (const [index, sentence] of sentences.entries()) {
    // Said of the plaintiff, the claim word before the amount ("She claims $3,200", "is suing me for $12,000"), the one amount
    // in it: "I paid $2,000 up front and I do not agree that I owe the $3,200 they claim" is the person's own (test:form-maps).
    const figures = dollarFiguresIn(sentence);
    const figure = figures.length === 1 && sameMoney(figures[0].value, amount) ? figures[0] : undefined;
    if (!figure || !CLAIM_WORD.test(sentence.slice(0, figure.index))) continue;
    const after = sentence.slice(sentence.indexOf(figure.text) + figure.text.length);
    const said = SAID_AFTER.exec(after.trim())?.[1]?.trim() ?? "";
    const who = ctx.plaintiffs.length > 1 ? "The plaintiffs claim" : "The plaintiff claims";
    return { index, amount, said, paragraph: `${who} ${figure.text}${said ? `, saying that ${said}` : ""}.` };
  }
  return null;
}


/** Frame 1 of 9A: who the parties are, by their confirmed names. */
function defencePartiesSentence(ctx: FormContext): string {
  const own = ctx.defendants.map((party) => ({ party, name: partyName(party) })).filter((each) => each.name);
  const plaintiffs = ctx.plaintiffs.map(partyName).filter(Boolean);
  const parties: string[] = [];
  if (own.length > 1) parties.push(`We are ${listed(own.map((each) => each.name))}, the defendants.`);
  else if (own.length && !isCompany(own[0].party)) parties.push(`I am ${own[0].name}, the defendant.`);
  else if (own.length) parties.push(`The defendant is ${ending(own[0].name)}`);
  if (plaintiffs.length) parties.push(plaintiffs.length > 1 ? `The plaintiffs are ${ending(listed(plaintiffs))}` : `The plaintiff is ${ending(plaintiffs[0])}`);
  return parties.join(" ");
}

/**
 * FORM 9A'S REASONS BUILT BY CODE, until the person chooses a drafted one (the owner's live tests of 27 Dec 2026, item 3: "the
 * same as Form 7A: numbered paragraphs from the confirmed record, no phone, email, postal code, 'over 18' or lawyer status").
 * The 9A frames approved on 20 Dec 2026, every other word the person's own: who the parties are (frame 1); what they accept,
 * from their own answer only (frame 2); their own sentences of what happened, in their order, a new paragraph at a sentence
 * naming a new day (as Form 7A's, ownParagraphsOf), leaving out a sentence giving only party details or about themselves, a
 * court step or filing line, what they ask for and their sentence denying they owe any of it; that sentence, in their own
 * words, after what happened (change g); what they ask for (frame 4). Live S3 (case 5cd2d7a9) printed the story as written,
 * "I am over 18 and have no lawyer." and the plaintiff's phone and postal code among it.
 */
export function defenceCodeParagraphsOf(ctx: FormContext): string[] {
  const sentences = storySentences(ctx.reasons);
  const facts = factsBySentence(ctx, sentences);
  const contact = heldContactWords(ctx);
  // A court step is never in a defence's reasons, dated or not (the 9A frame of 20 Dec 2026: "Court steps ('I was served',
  // 'I filed') are never included"; live S3: "On November 2, 2026, I was handed a Plaintiff's Claim ...").
  // The sentence saying what is claimed from them prints as the plaintiff's claim, never among their own (item 2 of 27 Dec 2026).
  const claimed = claimedAgainstOf(ctx);
  const leaveOut = (sentence: string) => ASKS.test(sentence) || deniesOwing(sentence) || isCourtStep(sentence);
  const told = ownParagraphsOf(ctx, sentences, facts, contact, (index) => index === claimed?.index || leaveOut(sentences[index]));
  if (!told.length) return [];
  return [defencePartiesSentence(ctx), acceptedSentence(ctx), claimed?.paragraph ?? "", ...told, raisedSentence(ctx, told.join(" ")), askedSentence(ctx)].filter(Boolean);
}

/** Change g: the person's own confirmed words denying they owe any of it, as they wrote them, unless the draft already holds them. */
function raisedSentence(ctx: FormContext, told: string): string {
  // Their own sentence denying it: the one the reading's "Nothing" was read from, or, when their confirmed answer is a denial in
  // their own words ("I don't think I owe her anything"; live S3, 27 Dec 2026), that sentence of theirs.
  const held = denialInOwnWords(ctx.file);
  const own = !held && responseOf(ctx).said === "none" ? storySentences(ctx.reasons).find(deniesOwing) : undefined;
  const denial = held ?? (own ? { words: own, confirmed: true } : null);
  if (!denial?.confirmed || normalWords(told).includes(normalWords(denial.words))) return "";
  // "I owe nothing" once (the owner's retest of test B, 27 Dec 2026, item 2): frame 2 already says "I do not accept that I owe
  // any of the amount claimed.", so their own denial prints only when it says more, naming someone else (T2: "I think if anyone
  // owes her it's Stoneline, not me.").
  if (acceptedSentence(ctx) === NOTHING_ACCEPTED && !NAMES_SOMEONE.test(denial.words.replace(/^\W*\w+/, ""))) return "";
  return asSentence(denial.words);
}

const NOTHING_ACCEPTED = "I do not accept that I owe any of the amount claimed.";
/** A capitalised word that is not "I": the denial names someone ("Stoneline"). */
const NAMES_SOMEONE = /\b(?!I\b)[A-Z][A-Za-z'’.-]+/;

/** Words that take back what a figure says ("I don't owe the $500"): no "I accept" is read from them. */
const DENIES = /\b(?:no|not|don't|dont|never|nothing|none|dispute|deny|refuse)\b/i;

/** Frame 2 of 9A, from the person's own answer only (forms/admission.ts): "I do not accept ..." / "I accept that I owe {amount} of the {amount} claimed." */
function acceptedSentence(ctx: FormContext): string {
  const response = responseOf(ctx);
  if (response.said === "none") return NOTHING_ACCEPTED;
  const claimed = amountClaimedAgainst(ctx);
  if (response.said === "part" && claimed !== null) return `I accept that I owe ${formatAmountForForm(String(response.amount))} of the ${formatAmountForForm(String(claimed))} claimed.`;
  if (response.said !== "words" || claimed === null || DENIES.test(response.words)) return "";
  const figures = figuresIn(response.words);
  return figures.length === 1 && figures[0] < claimed ? `I accept that I owe ${formatAmountForForm(String(figures[0]))} of the ${formatAmountForForm(String(claimed))} claimed.` : "";
}

/** Frame 4 of 9A, from the person's own answer to "What do you want to happen with the claim against you?" only. */
function askedSentence(ctx: FormContext): string {
  const slot = ctx.file.outcome;
  const words = slot?.state === "answered" && typeof slot.value === "string" ? slot.value : "";
  if (!words.trim()) return "";
  if (/\bdismiss/i.test(words)) return "I ask that the claim be dismissed.";
  if (/\btime to pay\b|\binstal+ments?\b|\bpayment plan\b|\bterms of payment\b/i.test(words)) return "I ask for time to pay, on the terms set out on this form.";
  const figures = figuresIn(words);
  return /\b(?:only|part)\b/i.test(words) && figures.length === 1 ? `I ask to pay only ${formatAmountForForm(String(figures[0]))}.` : "";
}

/**
 * The paragraphs, unnumbered: the parties, what happened, the amount. Nothing held, none. With a drafted claim the person
 * chose (A1b, forms/reasonsDraft.ts), what happened is the draft's paragraphs, the amount paragraph carries the code's
 * calculation lines when the draft has them, and the documents paragraph ends it.
 */
export function claimParagraphsOf(ctx: FormContext): string[] {
  const sentences = storySentences(ctx.reasons);
  const askedAt = amountSentence(ctx, sentences);
  const facts = factsBySentence(ctx, sentences);
  const contact = heldContactWords(ctx);
  const interestAt = ctx.amount === null ? -1 : facts.findIndex((each, at) => at !== askedAt && each.length > 0 && each.some((fact) => INTEREST_FACTS.has(fact)) && each.every((fact) => INTEREST_FACTS.has(fact) || fact === "wants" || fact === "amount") && figuresIn(sentences[at]).length === 0);
  // The last paragraph: the claim (or the code's calculation), then the person's own sentence asking for the amount (moved
  // here) and their interest sentence, each only when it says more (below); "we" for several plaintiffs (change f).
  const own = (at: number) => (at >= 0 ? reasonsSentenceOf(sentences[at], (words) => defendantNamed(words, ctx)) : "");
  const asked = askedAt >= 0 && !onlyTheAmount(sentences[askedAt]) ? own(askedAt) : "";
  const interestWords = own(interestAt);
  // The amount and its parts once, in the last paragraph only (the owner's live test of T5, 24 Dec 2026, item 1): after the
  // code's calculation lines, never the person's own sentence giving the same amount and parts again ("I want $8,895: $1,460
  // for ..."). The head is always the claim (the owner, 27 Dec 2026, night, item 1, replacing 24 Dec's "their sentence stating
  // the amount is the head": live L-1 printed "I want my $4,500 deposit back, plus interest." with no "I claim"): "I claim $X."
  // or, with calculation lines, "I claim $X, worked out as follows: ...".
  // The interest and costs (the owner, 27 Dec 2026, night, decision 1): Form 7A's own words claim them ("The plaintiff also
  // claims prejudgment interest from (Date) under: ... and postjudgment interest, and court costs"; SCR 7.01-7A), so the reasons
  // end with the claim. The person's sentence asking for the amount, and their own interest sentence, are left out when they
  // only repeat the amount, the interest or the costs, once the form's interest boxes carry the interest (interestHeld); a
  // sentence asking for other relief (the return of property) stays. While the boxes carry no interest, a sentence asking for
  // interest stays, so the claim to it is never lost. The boxes carry it only once confirmed (the owner, 27 Dec 2026, late
  // night, decision 1: "After confirmation, drop the person's repeated sentence"): an interest answer still "from your story,
  // not yet confirmed" fills no box (ctx.file is the confirmed record, formContext.ts confirmedOnly), so it drops nothing.
  // L-1's "plus interest" names no Act, rate or day: the Courts of Justice Act from October 1, 2026 is suggested
  // (flow/interestSuggestion.ts), and once confirmed its reasons end "I claim $4,500.00.".
  const interestHeld = (["interestUnder", "interestFrom"] as const).some((id) => Boolean(ctx.file.answers?.[id]?.trim()));
  // A sentence giving amounts the claim does not already write (T4's "$6,900 to rebuild the fence and $250 for the removal", its
  // parts) says more than the amount, and stays: only the claim's own amount, and the figures its calculation lines print, are
  // a repeat.
  const addsFigures = (words: string, head: string) => dollarFiguresIn(words).some((figure) => !head.includes(figure.text.replace(/\s+/g, "")) && !head.includes(formatAmountForForm(String(figure.value))));
  const keeps = (words: string, head: string) => Boolean(words) && (asksOtherRelief(words) || addsFigures(words, head) || (!interestHeld && asksInterest(words)));
  const amountParagraph = (head: string) => [head, keeps(asked, head) ? asked : "", keeps(interestWords, head) && interestWords !== asked ? interestWords : ""].filter(Boolean).join(" ");
  const claimed = () => `${ctx.plaintiffs.length > 1 ? "We" : "I"} claim ${formatAmountForForm(String(ctx.amount))}.`;
  /** The last paragraph from these calculation lines (the draft's, else the code's), or the claim alone. */
  const lastParagraph = (calculation: ReasonsDraft["calculation"]) => (ctx.amount === null ? "" : calculation.length ? amountParagraph(calculatedAmount(ctx, calculation)) : amountParagraph(claimed()));

  const draft = chosenDraftOf(ctx, "7A");
  if (draft) {
    const drafted = ctx.defendants.length > 1 ? draft.paragraphs.map((paragraph) => forSeveralByActor(paragraph, "defendant", ctx.defendants, ctx.reasons)) : draft.paragraphs;
    const parties = partiesParagraph(ctx, drafted.join(" "));
    return [parties, ...drafted, lastParagraph(draft.calculation.length ? draft.calculation : codeCalculationOf(ctx)), ...documentsOf(draft)].filter(Boolean);
  }
  const paragraphs = ownParagraphsOf(ctx, sentences, facts, contact, (index) => (index === askedAt || index === interestAt) && ctx.amount !== null);
  // Nothing told of what happened: no reasons, so the box says what is missing (form7A.ts), never parties and an amount alone.
  if (!paragraphs.length) return [];
  const parties = partiesParagraph(ctx, paragraphs.join(" "));
  if (parties) paragraphs.unshift(parties);

  const last = lastParagraph(codeCalculationOf(ctx));
  if (last) paragraphs.push(last);
  return paragraphs;
}

/**
 * The person's own sentences as paragraphs, in their order (Forms 7A and 9A): a sentence giving only party details or about
 * themselves, and a court step or filing line naming no day and no amount, left out, and any the form takes elsewhere
 * (`skip`); a new paragraph at a sentence naming a new day, or after five naming none; a sentence opening with It, They, He,
 * She or This stays with the one before it.
 */
function ownParagraphsOf(ctx: FormContext, sentences: readonly string[], facts: readonly string[][], contact: readonly string[], skip: (index: number) => boolean): string[] {
  const paragraphs: string[] = [];

  let current: string[] = [];
  let currentDays = new Set<string>();
  let undated = 0;
  const close = () => {
    if (current.length) paragraphs.push(current.join(" "));
    current = [];
    currentDays = new Set();
    undated = 0;
  };
  sentences.forEach((sentence, index) => {
    if (skip(index)) return;
    if (onlyPartyDetails(sentence, facts[index], contact)) return;
    // A filing line ("I want to file in Ottawa", "I have not filed anything yet"; owner, 23 Dec 2026: "No filing lines")
    // that tells no day and no amount: it is about the court case, not what happened.
    if (isCourtStep(sentence) && !daysNamed(sentence).size && !figuresIn(sentence).length) return;
    const days = daysNamed(sentence);
    const newDay = days.size > 0 && currentDays.size > 0 && ![...days].some((day) => currentDays.has(day));
    // A sentence that opens with It, They, He, She or This stays with the sentence before it (the owner's live tests of 27
    // Dec 2026, item 1): T5's "It says the oil drain plug was left loose after the oil change on September 16, ..." is told
    // in October 6's paragraph and stays there, never a paragraph of its own.
    if (!opensWithPronoun(sentence) && (newDay || (!days.size && undated >= MOST_UNDATED))) close();
    if (days.size) days.forEach((day) => currentDays.add(day));
    else undated += 1;
    const cleaned = reasonsSentenceOf(sentence, (each) => defendantNamed(each, ctx));
    // A sentence opening on the moment of the one before it ("That night ..."), with that one not printed just before it (it
    // was left out, as the plaintiff's claim is on Form 9A, or a new paragraph starts), writes that sentence's day
    // (reasonsSentence.ts withMomentDay; site owner, 29 Dec 2026, item 6, R44: "every fact keeps its date").
    const before = index > 0 ? daysWithYearsIn(sentences[index - 1]).full : [];
    const words = opensOnMoment(cleaned) && (!current.length || skip(index - 1)) && before.length === 1 ? withMomentDay(cleaned, before[0]) : cleaned;
    if (words) current.push(words);
  });
  close();
  return paragraphs;
}
