/**
 * Answers the person's own story already gives, with the words they came from
 * (2026-10-13). Used by the one-question-at-a-time chat to offer an answer
 * for one click ("From what you told us: ... Is that right?") instead of
 * asking for it cold. Each reader returns null unless the words say it
 * plainly; nothing here is ever applied without being shown.
 *
 * Widened 2026-10-13 (walkthrough, R2/V2): the chat asked "Are you suing
 * someone?" and "Who is the other side?" after "i want to sue the city", and
 * "What would you like to happen?" after "how do i get it lowered". Each
 * reader is checked against every walkthrough story, and against questions
 * and hypotheticals it must leave alone, by scripts/verification/verifyStoryAnswers.ts.
 *
 * Pure: no browser, no network, no model.
 */

import { dollarFiguresIn } from "../../../src/lib/case-system/format/dollarFigures";
import { firstStoryDay, formatForCourt, MONTH_FULL_NAMES_PATTERN, WEEKDAY_NAMES_PATTERN } from "../../../src/lib/case-system/dates";
import { dateMentionsIn, MONTH_NAMES_PATTERN, MONTH_WORDS_EN } from "../../../src/lib/case-system/dates";
import { claimAmountFromStory } from "../../../src/lib/case-system/claimAmount";
import { formatAmount } from "../../../src/lib/case-system/format/recordedAmount";
import { NO_CHILDREN } from "../../../src/lib/case-system/copy/askCopy";
import type { Side } from "../../../src/lib/case-system/caseFile/side";

export type StoryAnswer = { value: string; quote: string };

/*
 * A full stop after one of these does not end a sentence: "I want Test Builder
 * Ltd. to finish the work" was cut at "Ltd." (PR #463 re-test, 2026-10-18).
 */
// Now the shared splitter (src/lib/case-system/sentences.ts), kept exported here for its callers.
export { sentences } from "../../../src/lib/case-system/sentences";
import { sentences } from "../../../src/lib/case-system/sentences";

/*
 * Words that make what follows a question, a doubt or a "what if" rather than
 * something the person says is so: "if someone sues me", "i dont know if i
 * want to sue", "should i sue", "what do i need".
 */
const HEDGE_BEFORE =
  /\b(?:if|whether|what|how|when|where|why|which|who|know|sure|wonder(?:ing)?|thinking (?:about|of)|think|believe|guess|suppose|assume|probably|considering|should|could|would|might|can|do|does|did|worried|afraid|scared|maybe|unless)\b[^,;]*$/i;

/** The clause the match sits in, up to the match: from the last comma, semicolon, "and", "but" or "so". */
function clauseBefore(sentence: string, index: number): string {
  const before = sentence.slice(0, index);
  const cut = Math.max(
    before.lastIndexOf(","),
    before.lastIndexOf(";"),
    ...[...before.matchAll(/\b(?:and|but|so|then|because|now)\b/gi)].map((match) => (match.index ?? 0) + match[0].length),
  );
  return before.slice(cut + 1);
}

/*
 * Words that turn what follows into something that did not happen, has not
 * happened yet, or is only reported: "i never got served", "i havent been
 * served yet", "i will be served", "they told me i was served", "i'd never
 * sue my boss" (review, 2026-10-13).
 */
const NOT_SO_BEFORE =
  /\b(?:not|never|no|dont|don't|didnt|didn't|havent|haven't|hasnt|hasn't|wont|won't|will|going to|gonna|i'd|isnt|isn't|wasnt|wasn't|arent|aren't|told me|said|says|heard|supposedly|apparently)\b/i;
/** After the words: "not me", "by me", "yet", "but i never got anything". */
const NOT_SO_AFTER =
  /^\s*yet\b|\b(?:not me|by me|never (?:got|received|saw) (?:it|them|anything|any(?: court)? papers|the papers)|did ?n'?t (?:get|receive) (?:it|them|anything|any(?: court)? papers|the papers)|did not (?:get|receive) (?:it|them|anything|any(?: court)? papers|the papers))\b/i;

/** The first place the pattern matches as something the person says is so, not asks or wonders. */
function plainMatch(sentence: string, pattern: RegExp): RegExpExecArray | null {
  const global = new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`);
  for (const match of sentence.matchAll(global)) {
    const clause = clauseBefore(sentence, match.index ?? 0);
    if (HEDGE_BEFORE.test(clause)) continue;
    if (NOT_SO_BEFORE.test(clause)) continue;
    if (NOT_SO_AFTER.test(sentence.slice((match.index ?? 0) + match[0].length))) continue;
    // "can i sue him?": a question, whatever its words.
    if (/\?\s*$/.test(sentence) && /^\s*(?:can|could|should|would|will|do|does|did|is|are|am|was|were|have|has|had|what|how|when|who)\b/i.test(clause)) continue;
    return match as RegExpExecArray;
  }
  return null;
}

function firstPlain(story: string, pattern: RegExp): string | null {
  return sentences(story).find((sentence) => plainMatch(sentence, pattern)) ?? null;
}

const OTHER_PERSON = "(?:he|she|they|my (?:ex(?:[- ]?(?:wife|husband|gf|bf|girlfriend|boyfriend|partner))?|wife|husband|partner|spouse|former \\w+|old \\w+|\\w+'?s? (?:mom|mother|dad|father)|landlord|boss|employer|tenant)|the (?:other \\w+|plaintiff|applicant|landlord|city|company))";

/** They are the one being sued, or answering a case someone else started. */
const SUED_ME = new RegExp(
  [
    "\\bsu(?:ing|ed|es) me\\b",
    // "i got served", "i've been served", "we were served": the person is the one
    // served, never "he was served" or "my ex got served by me" (review, 2026-10-13).
    "\\b(?:i|we)(?:'ve|ve| have| had)?(?: just)?(?: (?:got|get|was|were|been|getting))+(?: just)? served\\b",
    "\\bi(?:'m| am|m) being (?:sued|served)\\b",
    "\\bserved me\\b",
    "\\btook me to court\\b",
    "\\btaking me to court\\b",
    "\\bstarted a (?:court |family )?case against me\\b",
    `\\b${OTHER_PERSON} (?:started|opened|filed|brought) (?:a |an )?(?:court |family )?(?:case|application|claim)\\b`,
    "\\b(?:filed|brought) (?:a |an )?(?:claim|case|application) against me\\b",
    "\\bi got served\\b",
    // The words the Family triage and the narrative prefill read for a served respondent (round 11 (d)): the court's own
    // word for the person, and an application or claim against them.
    "\\bi(?:'m| am|m) the (?:respondent|defendant)\\b",
    "\\b(?:an? )?(?:application|claim) against me\\b",
    "\\bi (?:just )?(?:got|received) (?:a |the )?statement of claim\\b",
    "\\b(?:a )?process server (?:gave|handed|served|brought) me\\b",
    "\\b(?:gave|handed) me (?:the |some )?(?:court )?(?:papers|application|claim)\\b",
    "\\bi (?:filed|served|did) my (?:answer|statement of defen[cs]e|defen[cs]e)\\b",
  ].join("|"),
  "i",
);

/** They start the case (or have started it): a plain statement, so it wins over a want. */
const I_START = new RegExp(
  [
    "\\bi (?:want|need|would like|plan|am going|'m going|m going) to (?:sue|take (?:him|her|them|my \\w+(?: \\w+)?) to court|start a (?:court |family )?case|file (?:a |an )?(?:claim|application)|apply to (?:the )?court|apply for (?:a |an )?(?:divorce|custody|(?:child |spousal )?support|order|decision-making(?: responsibility)?|parenting(?: time)?))\\b",
    "\\bi(?:'m| am|m) suing\\b",
    "\\bim suing\\b",
    "\\bi sued\\b",
    "\\bi (?:filed|started|opened|brought) (?:a |an |my |the )?(?:court |family )?(?:claim|application|case)\\b",
  ].join("|"),
  "i",
);

/** Family: what only the person starting a case (or changing an order) asks the court for. */
const FAMILY_WANT_ORDER = new RegExp(
  [
    "\\bi (?:want|need|would like) (?:a |to get a |to get an )?(?:divorce|court order|order)\\b",
    "\\bi (?:want|need|would like) to get (?:\\w+ )?(?:support|custody|parenting time|access) ordered\\b",
    "\\bi (?:want|need|would like) (?:to get )?(?:something|help|protection|an order) from (?:the )?court\\b",
    "\\bhow (?:do|can|would) i (?:get|have) (?:it|my \\w+(?: \\w+)?|the \\w+(?: \\w+)?) (?:lowered|changed|reduced|varied|increased|stopped|cancelled|canceled)\\b",
    "\\bi (?:want|need|would like) to (?:lower|change|reduce|vary) (?:my|the|our) (?:\\w+ )?(?:support|order|payments?)\\b",
  ].join("|"),
  "i",
);

/** Civil: wanting money back from someone is wanting to be the one claiming it. */
const CIVIL_WANT_MONEY = /\bi (?:want|need|would like) (?:my money back|(?:him|her|them) to (?:pay|give)|to get (?:my money|paid|it) back|to be paid)\b/i;

/*
 * The role from three kinds of words: the person was sued or served (SUED_ME),
 * the person says they start the case (I_START), and, weakest, the person
 * says what they want the court to give them. Served wins over a want (a
 * served parent still says "i want joint custody"); served and starting
 * together say nothing for sure, so the question is asked.
 */
/**
 * THE ONE STORY READER OF SIDE (site owner, 6 Dec 2026, round 11 (d)). Until then three readers of the person's story
 * decided the side in three ways: this one, a Family-only boolean in familyStoryReading.ts and a cue table in the Small
 * Claims review (intakeReview.ts). Over every story with an answer key (the story review set, the story pack, the matrix, the acceptance
 * journeys) and the questions and hypotheticals each must leave alone, this was the reader that never said a wrong side
 * on a story that did not plainly state one (the table is in the pull request); the other two are deleted, and so are
 * the phrase lists the narrative prefill and the Family normaliser kept. test:side-one-owner fails on a fourth.
 *
 * It answers in the owner's tokens (caseFile/side.ts: "bringing" or "responding"), with the words the story used. It
 * never writes the case file's side slot: a story's side is a suggestion the person confirms or answers (s. 4), shown
 * through the one story reader (caseFile/storyReader.ts, `statedInStory`), the chat's "From what you told us" offer and
 * the start's cross-check. Only the person's own answers fill the slot (side.ts `sideOfParts`).
 */
/** The courts the reader reads for (the same three as caseFile/storyReader.ts StoryCourt). */
export type SideCourt = "small-claims" | "civil" | "family";
export type StorySide = { value: Side; quote: string };
/**
 * What the story says of the person's side: `side` when it says one plainly, `both` when it plainly says both (served
 * with a claim and starting one: nothing is said for sure, so the person is asked), neither when it says neither.
 */
export function readSideOfStory(story: string, court: SideCourt): { side: StorySide | null; both: boolean } {
  const wants = court === "family" ? FAMILY_WANT_ORDER : CIVIL_WANT_MONEY;
  const sued = firstPlain(story, SUED_ME);
  const starting = firstPlain(story, I_START);
  if (sued && starting) return { side: null, both: true };
  if (sued) return { side: { value: "responding", quote: sued }, both: false };
  if (starting) return { side: { value: "bringing", quote: starting }, both: false };
  const wanting = firstPlain(story, wants);
  return { side: wanting ? { value: "bringing", quote: wanting } : null, both: false };
}
export function sideFromStory(story: string, court: SideCourt): StorySide | null {
  return readSideOfStory(story, court).side;
}

/**
 * The amount to offer as the amount claimed: one owed, claimed or the damage, or a
 * story's only amount; never one already paid, a fee or a price, and nothing when
 * unclear (claimAmount.ts, #470 re-test). Never a year.
 */
export function amountFromStory(story: string): StoryAnswer | null {
  return claimAmountFromStory(story);
}

const QUOTED_AMOUNT = /\b(?:quote[sd]?|quoted|estimate[sd]?)\b(?:\s+(?:of|for|was|is|came to|at))*\s+\$?\s?(\d{1,3}(?:,\d{3})+(?:\.\d{2})?|\d+(?:\.\d{2})?)\b/i;

/** The story's only dollar amount, when it gives exactly one (two different amounts: which one is unclear, so none). */
function onlyDollarAmount(story: string): string | undefined {
  const amounts = new Set(dollarFiguresIn(story).map((figure) => figure.value));
  return amounts.size === 1 ? String([...amounts][0]) : undefined;
}

/**
 * A quote or estimate the review may offer in one click: only when it is the story's only amount ("I got a quote for
 * $1500", Chrome S4). Never the story's only amount when it is not a quote, which may be one already paid (#471 re-test:
 * "I paid a contractor $9,000"), and never one quote among other amounts, which may be for something else (story pack
 * m01-kitchen: "someone else who quoted $6,300 to finish", the claim $10,700 or more).
 */
export function oneClickQuote(story: string, amount: number): boolean {
  const only = onlyDollarAmount(story);
  return only !== undefined && Number(only) === amount;
}

/**
 * The amount a story states, to OFFER (Yes / No, that's not right / I'm not sure), never to fill in: the one-click
 * reader's (amountFromStory, which #471 keeps strict), else a quote or an estimate ("a quote for 1500"), else the
 * story's only dollar amount (site owner, 12 Nov: "offer when it is the only amount"). The one story reader
 * (intakeReview.ts statedInStory) and the civil chat's amount question both read it here, so they offer the same.
 */
export function amountOfferFromStory(story: string, options: { oneClick?: boolean } = {}): StoryAnswer | null {
  const strict = amountFromStory(story);
  if (strict) return strict;
  // One click (the review's suggestion): only a quote or an estimate that is the story's only amount (oneClickQuote).
  const quoted = QUOTED_AMOUNT.exec(story)?.[1]?.replace(/,/g, "");
  const digits = options.oneClick ? (quoted && oneClickQuote(story, Number(quoted)) ? quoted : undefined) : quoted ?? onlyDollarAmount(story);
  if (!digits) return null;
  const value = Number(digits);
  const shown = formatAmount(value);
  // The sentence that writes the figure, read as figures: never one whose digits hold it once spaces and commas are gone
  // (story-proof replay, 31 Dec 2026: M-1's $420 was quoted from "On September 14, 2026, ...", whose "142026" holds "420").
  const quote = sentences(story).find((sentence) => dollarFiguresIn(sentence, { bare: true }).some((figure) => figure.value === value)) ?? story;
  return { value: shown, quote: quote.trim() };
}

const TYPOS: [RegExp, string][] = [
  [/\bbuisness\b/gi, "business"],
  [/\bbusness\b/gi, "business"],
  [/\bcontracter\b/gi, "contractor"],
  [/\blandord\b/gi, "landlord"],
  [/\bsuport\b/gi, "support"],
  [/\bcustidy\b/gi, "custody"],
];
const tidy = (text: string) => TYPOS.reduce((out, [typo, right]) => out.replace(typo, right), text);
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const HARM = /\b(?:die|dead|death|kill|killing|murder|hurt|harm|suicide|end it|end it all|end my life|end things|beat (?:him|her|them)|shoot|stab|revenge|punch)\b/i;

/** What the person says they want ("i want my money back", "I want joint custody"). */
export function goalFromStory(story: string): StoryAnswer | null {
  const all = sentences(story);
  for (const sentence of all) {
    const want = plainMatch(sentence, /\bi (?:want|need|would like|am asking for|just want|only want)\b/i);
    if (want) {
      const value = sentence.slice(want.index).replace(/^i /i, "I ").replace(/[.!?]+$/, "").trim();
      // Never offered as something to put in court papers: harm to anyone.
      if (HARM.test(value)) continue;
      // "no i want to": nothing after the verb is not a goal.
      if (/^I (?:want|need|would like|just want|only want|am asking for)(?: to)?$/i.test(value)) continue;
      // Answering or getting help is the step, not the outcome; "apply" only for a court order.
      if (/^I (?:want|need|would like|just want|only want) (?:nothing|to (?:answer|respond|reply|help|defend|fight)\b|to apply\b(?! (?:to (?:the )?court|for (?:a |an )?(?:divorce|custody|(?:child |spousal )?support|order))))/i.test(value)) continue;
      // "I want to sue the city" is how, not what they want ordered; "I need
      // a lawyer" or "I need to know" is help with the case, not an outcome.
      // Except "I want to sue them for <what>": the what is what they want (Charter re-test 2026-10-26).
      const suesFor = /^I (?:want|need|would like|just want) to sue\b.*?\bfor\s+\S+(?:\s+\S+){2,}/i.test(value);
      if (!suesFor && /^I (?:want|need|would like|just want) to (?:sue|take|file|start|know|understand|ask|bring|do|figure|find|go|see|talk|speak|get advice|get help|learn)\b/i.test(value)) continue;
      if (/^I (?:want|need|would like|just want) (?:a lawyer|help|advice|some help|some advice|information|info)\b/i.test(value)) continue;
      if (value.length >= 8) return { value, quote: sentence };
    }
    // "how do i get it lowered": what they want, said as a question about how.
    const how = /\bhow (?:do|can|would) i (?:get|have) (it|my \w+(?: \w+)?|the \w+(?: \w+)?) (lowered|changed|reduced|varied|increased|stopped|cancelled|canceled|back)\b/i.exec(sentence);
    if (how) {
      let thing = how[1].toLowerCase();
      if (thing === "it") {
        // "it" is what the earlier sentences are about, when they name one thing.
        const before = all.slice(0, all.indexOf(sentence) + 1).join(" ");
        const named = /\b(child support|spousal support|support|court order|order|payments?)\b/i.exec(before);
        if (!named) continue;
        thing = `the ${named[1].toLowerCase()}`;
      }
      return { value: tidy(`To get ${thing} ${how[2].toLowerCase()}`), quote: sentence };
    }
  }
  return null;
}

/**
 * A story that says there are no children ("We have no children", "We never had kids", "no children together"): the
 * children fact is stated, as NO_CHILDREN, never asked cold (C9, 23 Nov 2026; Chrome check of #558: "Tell us about the
 * children" was asked after the story said "We have no children"). Only when no other words name a child at all,
 * so "We have no children together, but my son from before lives with me" offers nothing: the question is asked.
 */
const NO_CHILDREN_SAID = /\b(?:we|i)\s+(?:have|had|'ve)\s+no\s+(?:kids|children)\b|\b(?:we|i)\s+(?:do not|don't|did not|didn't|never)\s+(?:have|had)\s+(?:any\s+)?(?:kids|children)\b|\b(?:we|i)\s+(?:have\s+)?never\s+had\s+(?:any\s+)?(?:kids|children)\b|\bthere\s+(?:are|were)\s+no\s+(?:kids|children)\b|\bno\s+(?:kids|children)\s+(?:together|of\s+the\s+marriage|from\s+the\s+marriage|between\s+us)\b/i;
/** Any child named ("my son from before", "her daughter"): beside "no children", nothing is stated. */
const ANY_CHILD = /\b(?:sons?|daughters?|kids?|child|children|babies|baby|step-?(?:son|daughter|child)(?:ren)?)\b/i;
function noChildrenFromStory(story: string): StoryAnswer | null {
  const all = sentences(story);
  const said = all.find((sentence) => NO_CHILDREN_SAID.test(sentence));
  if (!said) return null;
  // Any other child named anywhere ("my son from before", "her daughter", "but my son lives with me"): nothing is stated.
  const others = all.filter((sentence) => sentence !== said).join(" ") + " " + said.replace(NO_CHILDREN_SAID, "");
  if (ANY_CHILD.test(others)) return null;
  return { value: NO_CHILDREN, quote: said };
}

/** The children, when the story says how old they are, or that there are none. */
export function childrenFromStory(story: string): StoryAnswer | null {
  const none = noChildrenFromStory(story);
  if (none) return none;
  const AGE = "(?:\\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen)";
  // "on september 29" is a day of the month, not an age (2026-10-13).
  const NOT_A_DAY = `(?<!\\b(?:${MONTH_NAMES_PATTERN})\\s)(?<!\\b(?:${MONTH_NAMES_PATTERN})\\s\\d)`;
  const pattern = new RegExp(
    `\\b(?:daughters?|sons?|kids?|children|child|baby|boys?|girls?)\\b[^.]{0,30}?\\b(?:is|are|aged|age)?\\s*${NOT_A_DAY}${AGE}\\b(?!\\s*(?:years?|yrs?)\\s+ago)(?!\\s*(?:st|nd|rd|th)\\b)|\\b${AGE}[- ](?:year|yr)s?[- ]old\\b`,
    "i",
  );
  const sentence = sentences(story).find((candidate) => pattern.test(candidate)) ?? null;
  return sentence ? { value: childrenWords(sentence), quote: sentence } : null;
}

/**
 * The children in plain words: their names and ages ("Mia (4) and Noah (2)"), or who and how old
 * ("Daughter, age 6"), never the whole sentence they came in (Charter re-test 27 Oct: "Children"
 * showed "My wife wants a divorce, to sell the house, …"). The sentence when neither is said.
 */
function childrenWords(sentence: string): string {
  // "Mia (4)", and the other ways a name and an age are written: "Maya who is 7", "Ava, 9", "Leo, who
  // is 4", "Tom, 12, Ann, 9 and Bea, 3" (reviewer, 26 Oct: "Kid, age 7" for two named children).
  const NOT_A_NAME = new RegExp(`^(?:${MONTH_NAMES_PATTERN}|He|She|They|It|We|I|My|Our|His|Her|Their|The|And|Age|Aged)$`, "i");
  const named = [...sentence.matchAll(/\b([A-Z][a-z]+)(?: \((\d{1,2})\)|,? (?:who is |who's |is |aged |age )(\d{1,2})\b|, (\d{1,2})\b(?!,? \d{4}))/g)]
    .filter((match) => !NOT_A_NAME.test(match[1]))
    .map((match) => `${match[1]} (${match[2] ?? match[3] ?? match[4]})`);
  if (named.length) return named.length === 1 ? named[0] : `${named.slice(0, -1).join(", ")} and ${named[named.length - 1]}`;
  const WORD = "\\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen";
  // Several, with their ages ("two kids aged 3 and 5"): every age kept.
  const several = new RegExp(`\\b(?:(one|two|three|four|five|six|\\d) )?(kids|children|daughters|sons|boys|girls)\\b[^.]{0,12}?\\b(?:aged|ages|age)\\s+((?:${WORD})(?:\\s*(?:,|and)\\s*(?:${WORD}))+)`, "i").exec(sentence);
  if (several) {
    const plural = /^kids$/i.test(several[2]) ? "children" : several[2].toLowerCase();
    return `${several[1] ? `${several[1].charAt(0).toUpperCase()}${several[1].slice(1).toLowerCase()} ${plural}` : `${plural.charAt(0).toUpperCase()}${plural.slice(1)}`}, ages ${several[3].replace(/\\s+/g, " ")}`;
  }
  const aged = new RegExp(`\\b(daughter|son|child|kid|boy|girl|baby)s?\\b[^.]{0,20}?\\b(?:is |aged |age )(${WORD})\\b`, "i").exec(sentence)
    ?? new RegExp(`\\b(?:a |an )?(${WORD})[- ](?:year|yr)s?[- ]old (daughter|son|child|kid|boy|girl)\\b`, "i").exec(sentence);
  if (aged) {
    const [who, age] = /^\d|^(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen)$/i.test(aged[1]) ? [aged[2], aged[1]] : [aged[1], aged[2]];
    return `${who.charAt(0).toUpperCase()}${who.slice(1).toLowerCase()}, age ${age.toLowerCase()}`;
  }
  return sentence;
}

/*
 * The children the story names without their ages (walkthrough run
 * 38525903567, FR: "custody of our daugter" was followed by "Tell us about
 * the children: how many, how old, and who they live with now"). What the
 * words give -- how many and which -- is filled in for the person to check,
 * and only the rest is asked. Only the person's own children ("our", "my"),
 * never someone else's ("her daughter from before", "my sister's son"), never
 * a negation ("we have no kids"), and never with an age given: then
 * childrenFromStory offers the whole sentence instead.
 */
const COUNT_WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, "1": 1, "2": 2, "3": 3, "4": 4, "5": 5, "6": 6 };
const NUMBER_WORDS = ["", "one", "two", "three", "four", "five", "six"];
const OWN_CHILD = new RegExp(
  "\\b(?:our|my)\\s+(?:(one|two|three|four|five|six|[1-6])\\s+)?(?:(?:little|baby|young|youngest|oldest|eldest|only)\\s+)?" +
    "(daughters?|daugh?ters?|daugters?|sons?|kids?|children|childs?|boys?|girls?)\\b(?!\\s*friend)(?!\\s*(?:support|care|protection|tax|benefit))(?!['’]s\\b)" +
    // "my son from my first marriage", "her daughter from before": a child of another relationship (review of 70b717b).
    "(?!\\s+(?:of|from)\\s+(?:her|his|their|before|(?:my |a |an |her |his |our )?(?:first|last|previous|old|former|other|another|earlier|past|prior)\\b))",
  "i",
);

export type PartialStoryAnswer = { prefill: string; question: string; quote: string };

/** Every kind of child the story names ("our daughter and my son": two kinds). */
const CHILD_KINDS: [string, RegExp][] = [
  ["daughter", /\bdaugh?t?ers?\b|\bdaugters?\b/i],
  ["son", /\bsons?\b/i],
  // "child support" is not a child (re-review of 7f2868f).
  ["child", /\b(?:kids?|children|child)\b(?!\s*(?:support|care|protection|tax|benefit))/i],
  ["boy", /\bboys?\b(?!\s*friend)/i],
  ["girl", /\bgirls?\b(?!\s*friend)/i],
];

export function childrenPartialFromStory(story: string): PartialStoryAnswer | null {
  if (childrenFromStory(story)) return null;
  // The person's own children across the whole story: "my son. our daughter."
  // names two kinds, so nothing is filled in (third review of ed02093).
  const ownKinds = new Set(
    sentences(story)
      .map((sentence) => plainMatch(sentence, OWN_CHILD)?.[2].toLowerCase() ?? "")
      .filter(Boolean)
      .map((noun) => (/^daug/.test(noun) ? "daughter" : /^son/.test(noun) ? "son" : /^boy/.test(noun) ? "boy" : /^girl/.test(noun) ? "girl" : "child")),
  );
  if (ownKinds.size > 1) return null;

  for (const sentence of sentences(story)) {
    if (/\b(?:no|not any|don'?t have any|never had)\s+(?:kids|children)\b/i.test(sentence)) return null;
    const match = plainMatch(sentence, OWN_CHILD);
    if (!match) continue;
    // More than one kind of child named in the sentence: not filled in, the
    // whole question is asked (review of 70b717b; per sentence, re-review of 7f2868f).
    if (CHILD_KINDS.filter(([, pattern]) => pattern.test(sentence)).length > 1) return null;
    // "my sister's son": the possessive is someone else's.
    if (/\b\w+['’]s\s*$/.test(sentence.slice(0, match.index ?? 0)) && !/\b(?:our|my)\s*$/i.test(sentence.slice(0, match.index ?? 0))) continue;
    const noun = match[2].toLowerCase();
    const plural = noun === "children" || /s$/.test(noun);
    const count = match[1] ? COUNT_WORDS[match[1].toLowerCase()] : plural ? null : 1;
    const kind = /^daug/.test(noun) ? "daughter" : /^son/.test(noun) ? "son" : /^boy/.test(noun) ? "boy" : /^girl/.test(noun) ? "girl" : "child";
    // "me and my boy" is not plainly a child of the case: boy or girl only with a count ("our two girls").
    if ((kind === "boy" || kind === "girl") && !match[1]) return null;
    if (count === 1) {
      const pronoun = kind === "daughter" || kind === "girl" ? "she" : kind === "son" || kind === "boy" ? "he" : "they";
      const question = pronoun === "they" ? "How old are they, and who do they live with now?" : `How old is ${pronoun}, and who does ${pronoun} live with now?`;
      return { prefill: `One ${kind}. `, question, quote: sentence };
    }
    if (count && count > 1) {
      const plural = kind === "child" ? "children" : `${kind}s`;
      return { prefill: `${NUMBER_WORDS[count].charAt(0).toUpperCase()}${NUMBER_WORDS[count].slice(1)} ${plural}. `, question: "How old are they, and who do they live with now?", quote: sentence };
    }
    // "our kids": how many is not given, so the whole question is asked.
    return null;
  }
  return null;
}

/*
 * Who the other side is, civil (2026-10-13). Only a named kind of person or
 * business, or a capitalised name, in words that make them the other side:
 * "sue the city", "my old boss sued me", "a statement of claim from my old
 * business partner", "i hired a contractor". Never a guess from who else
 * the story mentions.
 */
const PARTY_NOUN =
  "(?:police service board|police service|police force|police department|police board|police|city|town|township|municipality|region|province|landlord|tenant|contractor|contracter|sub-?contractor|builder|renovator|plumber|electrician|roofer|mechanic|dealer(?:ship)?|garage|business partner|buisness partner|partner|supplier|vendor|boss|employer|manager|company|corporation|brokerage|store|shop|restaurant|bank|insurer|insurance company|seller|sellers|vendors|buyer|buyers|neighbou?r|client|customer|roommate|school|hospital|clinic|condo corporation|condo board|property manager|moving company|trucking company|airline)";
const PARTY_PHRASE = `(?:the|my|a|an|our|his|her|their)\\s+(?:(?:old|former|ex|previous|own|new|local|next door)\\s+)?(?:[a-z]+\\s+)?${PARTY_NOUN}\\b`;
const NAME = "[A-Z][a-zA-Z'&.-]+(?:\\s+(?:[A-Z][a-zA-Z'&.-]+|Inc\\.?|Ltd\\.?|Corp\\.?))*";

const CITIES: Record<string, string> = {
  toronto: "City of Toronto", ottawa: "City of Ottawa", mississauga: "City of Mississauga", brampton: "City of Brampton",
  hamilton: "City of Hamilton", london: "City of London", markham: "City of Markham", vaughan: "City of Vaughan",
  kitchener: "City of Kitchener", windsor: "City of Windsor", burlington: "City of Burlington", oshawa: "City of Oshawa",
  barrie: "City of Barrie", "st catharines": "City of St. Catharines", "st. catharines": "City of St. Catharines",
  cambridge: "City of Cambridge", kingston: "City of Kingston", guelph: "City of Guelph", waterloo: "City of Waterloo",
  pickering: "City of Pickering", "niagara falls": "City of Niagara Falls", sarnia: "City of Sarnia",
  peterborough: "City of Peterborough", "north bay": "City of North Bay", "sault ste marie": "City of Sault Ste. Marie",
  belleville: "City of Belleville", brantford: "City of Brantford", cornwall: "City of Cornwall", timmins: "City of Timmins",
  "thunder bay": "City of Thunder Bay",
};

function partyValue(phrase: string, story: string): string {
  const words = tidy(phrase.trim().replace(/\s+/g, " "));
  // "the city", with one city named in the story: that city.
  if (/^(?:the|a)\s+city$/i.test(words)) {
    const named = Object.keys(CITIES).filter((city) => new RegExp(`\\b${city.replace(/\./g, "\\.")}\\b`, "i").test(story));
    if (named.length === 1) return CITIES[named[0]];
    return "The city";
  }
  return capital(words);
}

const WHEN = "(?:\\s+(?:in|on|last|this)\\s+\\w+(?:\\s+\\d{1,2})?)?";
const PARTY_TEMPLATES: ((target: string) => string)[] = [
  // "i want to sue the city", "im suing my former business partner", "i sued
  // the trucking company": the person is the one suing (review, 2026-10-13:
  // "the city sued my neighbour" named the neighbour).
  (target) => `\\b[Ii](?:'m|m| am)?(?: (?:want|need|would like|plan|am going|'m going|m going|have|decided) to| will| also| just)? (?:sue|suing|sued|make a claim against|start a claim against|file a claim against)\\s+(${target})`,
  // "i want to take my landlord to court": take only with "to court".
  (target) => `\\b[Ii](?:'m|m| am)?(?: (?:want|need|would like|plan|am going|'m going|m going|have|decided) to| will)? (?:take|taking|took) (${target}) to (?:court|small claims(?: court)?)\\b`,
  // "my old boss sued me", "the landlord is suing me", "John Smith took me to court"
  (target) => `(${target})\\s+(?:sued|is suing|are suing|has sued|took|is taking|started a (?:court )?case against|filed a claim against|served) me\\b`,
  // "a statement of claim in august from a supplier"
  (target) => `\\b(?:claim|papers|statement of claim|letter|lawsuit|demand)${WHEN}\\s+from\\s+(${target})`,
  // "i hired a contractor", "i paid a roofer"
  (target) => `\\b[Ii] (?:hired|paid|rented from|bought (?:it |a \\w+ )?from|lent money to|loaned money to)\\s+(${target})`,
];
/*
 * Each pattern twice: a kind of party in any case ("the city", "My landlord"),
 * and a name only in capitals ("John Smith"), so "now my old boss" is never
 * read as a name.
 */
const PARTY_PATTERNS: RegExp[] = PARTY_TEMPLATES.flatMap((template) => [
  new RegExp(template(PARTY_PHRASE), "gi"),
  new RegExp(template(NAME), "g"),
]);

/** Civil: who the other side is, when the story names them as the other side. */
export function otherPartyFromStory(story: string): StoryAnswer | null {
  for (const pattern of PARTY_PATTERNS) {
    for (const sentence of sentences(story)) {
      const match = plainMatch(sentence, pattern);
      if (!match) continue;
      // "Yesterday Bob sued me", "Last Tuesday Mark Lee": the words before the name are not it.
      const phrase = match[1].replace(LEAD_WORDS, "");
      if (!phrase) continue;
      // "He sued me", "Then the city": a pronoun or a sentence's first word is not a name.
      const kind = new RegExp(`^${PARTY_PHRASE}$`, "i").test(phrase);
      if (!kind && (/^(?:I|My|The|A|An|He|She|They|We|It|Then|Now|So|And|But|This|That|Someone|Somebody|Everyone|Nobody)\b/.test(phrase) || MONTH_NAMES.test(phrase))) continue;
      return { value: partyValue(phrase, story), quote: sentence };
    }
  }
  return null;
}

const LEAD_WORDS = new RegExp(
  `^(?:(?:yesterday|today|tonight|tomorrow|last|next|this|in|on|then|now|so|ok|okay|and|but|also|recently|later|after|before|when|once|early|late|${WEEKDAY_NAMES_PATTERN}|${MONTH_FULL_NAMES_PATTERN}|week|month|year|morning|night)\\s+)+`,
  "i",
);

const MONTH_NAMES = new RegExp(`^(?:${MONTH_FULL_NAMES_PATTERN}|${WEEKDAY_NAMES_PATTERN}|ontario|canada)\\b`, "i");

/**
 * Family: the other person's name, only when the story gives one ("my ex,
 * Sarah Jones,", "my husband Mark"). The question asks for a name, so "my ex
 * gf" is not an answer to it.
 */
const NOT_A_NAME =
  /^(?:I|Is|He|She|They|We|You|The|A|An|My|Our|Your|Their|His|Her|Its|It|Was|Has|Had|And|But|So|Or|Then|Now|When|After|Before|Since|Because|Who|Which|That|This|There|Last|Next|Not|Also|Just|Still|Never|Always|Divorce|Custody|Support|Court|Police|Lawyer|Judge|Mom|Mum|Dad|Ontario|Canada|Mr|Mrs|Ms|Miss|Mx|Dr)\b(?!\.[A-Z])/; // "A.J." is initials, not the word "A" (28 Nov 2026)

/*
 * THE ONE NAME READER (site owner, 22 Nov 2026, batch (a3)). Every person's name the story gives, by the words around
 * it, with no AI: the other side ("my spouse Test Partner and I", "separated from my wife Jane Doe", "my ex, Ms. Jane
 * Doe,"), the person's own ("my name is ..."), and anyone else ("my son ...", "my landlord ...", "a roofer called ...",
 * "Dr. ..."). Two callers: the Family offer of the other person's name (otherPartyNameFromStory, the other side only),
 * and the label layer that hides the names it finds before anything goes to OpenAI (security/requestNames.ts storyNames,
 * all roles). A name written in a way none of these patterns knows is not found, and goes as typed.
 *
 * Until 22 Nov the reader took a name after "my ex" / "my wife" only when a comma or the end of the sentence closed it,
 * and a title as the name itself ("my ex Ms. Jane Doe" read "Ms"): Chrome's "My spouse Test Partner and I" was asked
 * cold in the guest Family chat, and signed in it went to OpenAI as typed. A title is never a name: it is read past.
 */
const TITLE = "(?:(?:Mr|Mrs|Ms|Miss|Mx|Dr)\\.?\\s+)";
/*
 * One capitalised word of a name: "Jordan", "O'Neil", "Smith-Jones", "McDonald". Each further part begins with a hyphen or
 * apostrophe, or a capital, so a word can be read only one way. It accepts exactly the words the earlier form
 * `\p{Lu}\p{Ll}+(?:[-'’]?\p{Lu}?\p{Ll}+)*` did (a part with neither only continued the lower-case run, which `\p{Ll}+`
 * already reads), but that form could split one long lower-case run in exponentially many ways, and tried each one
 * whenever the rest of a pattern failed: 1 to 1.4 seconds a pattern on a saved case's 4,000 sentences, the server answering
 * nothing else meanwhile (CI's update-screen-case-file timeout, 28 Nov 2026; test:name-reader-speed).
 */
/*
 * NAMES READ WHOLE (site owner, 28 Nov 2026). Before, the word needed a lower-case letter after every capital, so
 * "O'Neil" and "D'Arcy" were cut short, "J. R." and "A.J." were missed, "de la" and "van der" ended the name, and a
 * name could be at most three words: the rest went to OpenAI as typed (test:story-names-never-sent, the WHOLE wordings).
 * Each piece below still begins in exactly one way, so no text can be read two ways (test:name-reader-speed):
 *   - a capital may carry combining accent marks (an accent typed as its own mark: "A" + U+0301);
 *   - a word may open with a capital and an apostrophe before its next capital ("O'Neil", "D’Arcy"), or with a
 *     lower-case prefix joined by a hyphen or an apostrophe ("al-Rashid", "d'Souza");
 *   - an initial is a capital and a full stop, or several run together ("J.", "A.J.");
 *   - a particle ("de", "la", "van", "der", "von", "del", "di", "da", "du", "le", "bin", "ibn", ...) may stand
 *     between the parts, never first or last;
 *   - up to five parts.
 */
const CAPITAL = "\\p{Lu}\\p{M}*";
const LOWER = "[\\p{Ll}\\p{M}]";
const WORD_PREFIX = "(?:(?:al|el|ben|bin|ibn|abu|d|l)[-'’])?";
export const NAME_WORD = `${WORD_PREFIX}${CAPITAL}(?:${LOWER}+|[-'’]${CAPITAL}${LOWER}+)(?:[-'’](?:${CAPITAL})?${LOWER}+|${CAPITAL}${LOWER}+)*`;
const INITIALS = `${CAPITAL}\\.(?:${CAPITAL}\\.)*`;
const PARTICLE = "(?:de|la|le|del|della|der|den|van|von|di|da|du|dos|das|bin|ibn|ter|ten|zu|y)";
const NAME_PART = `(?:${INITIALS}|${NAME_WORD})`;
const PERSON = `${TITLE}?(${NAME_PART}(?:\\s+(?:${PARTICLE}\\s+)*${NAME_PART}){0,4})`;
const LEAD = "(?<![\\p{L}])";
/** The other side of a Family case: a spouse or partner, past or present, or the other parent of the person's child. */
const OTHER_SIDE =
  "[Mm]y (?:ex(?:[- ]?(?:wife|husband|gf|bf|girlfriend|boyfriend|partner|spouse|fianc[eé]e?))?|wife|husband|partner|spouse|fianc[eé]e?|girlfriend|boyfriend|common[- ]law(?: (?:wife|husband|partner|spouse))?|(?:sons?|daughters?|kids?|child|children|baby|boy|girl)(?:'s|’s|')? (?:mom|mum|mother|dad|father))";
/** Anyone else the person names by how they know them: labelled for the model, never offered as the other side. */
const OTHER_PEOPLE =
  "[Mm]y (?:(?:old|former|new|previous|current|late|step|younger|older|little|big)[- ]?)?(?:sons?|daughters?|child|kids?|baby|stepson|stepdaughter|mother|father|mom|mum|dad|brothers?|sisters?|grandmother|grandfather|grandma|grandpa|aunt|uncle|cousin|friend|roommate|landlord|landlady|boss|manager|supervisor|employer|neighbou?r|tenant|contractor|lawyer|doctor|business partner|client|customer|co-?worker|colleague|employee|supplier)(?:(?:'s|’s|s)\\s+ex[- ]?(?:girlfriend|boyfriend|wife|husband|partner|gf|bf))?";
/**
 * A full name (first and last) that is not a court or a place ("Superior Court", "Small Claims", "Ottawa Ontario"): for
 * the two patterns below that find a name with no relationship word before it (journey matrix, 25 Nov 2026: "Jordan
 * Testowner says I helped breach..." and "work on Sam Testhome's basement" reached the model as typed).
 */
const FULL_NAME = `(?!(?:Small|Superior|Divisional|Family|Ontario|Canada|Court|Claims|Tribunal|Board|Toronto|Ottawa)\\b)(${NAME_WORD}\\s+(?!(?:Court|Claims|Tribunal|Board|Inc|Ltd|Corp|Corporation|Company|Limited)\\b)${NAME_WORD})`;

/**
 * Who is suing the person, by name: "being sued by Grace Whitfield", "sued by TEST Grace Holt for $12,000", and a full
 * name opening a sentence that is suing them ("Grace Whitfield is suing me"). Read by the one name reader as role "suing"
 * (namesInStory), which the other-side readers take before any business or anyone else the story names
 * (caseFile/storyOffers.ts offeredOtherParty, caseFile/storyFacts.ts otherSideIn).
 */
const SUING_THEM_PATTERNS: readonly RegExp[] = [
  new RegExp(`${LEAD}(?:being|been|was|were|am|is|are|get|got|getting)\\s+(?:now\\s+|also\\s+)?sued\\s+by\\s+(?:TEST\\s+)?${PERSON}`, "u"),
  new RegExp(`(?:^|:\\s+)(?:TEST\\s+)?${FULL_NAME}\\s+(?:is (?:now |also )?suing|has (?:now )?sued|sued|is taking|took|has taken)\\s+(?:me|us)\\b`, "u"),
];

/** "suing": the other side, named as the one suing the person (site owner, 16 Dec 2026). */
export type NameRole = "other" | "suing" | "you" | "person";
/** The one set of name patterns: the Family offer reads the "other" and "suing" ones here; the label layer reads them all (requestNames.ts storyNames). */
export const STORY_NAME_PATTERNS: readonly { role: NameRole; pattern: RegExp }[] = [
  { role: "other", pattern: new RegExp(`${LEAD}${OTHER_SIDE}(?:'s name is|,?\\s+(?:who is |is )?named|,?\\s+(?:is )?called)\\s+${PERSON}`, "u") },
  // "my spouse Test Partner and I", "my ex, Ms. Jane Doe,", "separated from my wife Jane Doe", "my husband Mark."
  { role: "other", pattern: new RegExp(`${LEAD}${OTHER_SIDE},?\\s+${PERSON}`, "u") },
  // The relationship said with the name (page test, 12 Nov: the Family chat asked cold for a name the story gave):
  // "I married Sam Testmarsh", "I was married to Pat Lee", "I have two kids with Chris Doe".
  { role: "other", pattern: new RegExp(`${LEAD}[Ii] (?:married|was married to|am married to|divorced|separated from|lived with|(?:have|had) (?:a child|a baby|a son|a daughter|(?:two|three|four|\\d) (?:kids|children|sons|daughters)|kids|children) with)\\s+${PERSON}`, "u") },
  // "Jordan Testfield and I lived together": only at the start of a sentence (never "Yesterday Jordan Smith").
  { role: "other", pattern: new RegExp(`(?:^|:\\s+)${PERSON} and I (?:lived|were|have been|had been|got|separated|split|broke up|married|dated|met|had|have)\\b`, "u") },
  // The one suing the person (site owner, 16 Dec 2026: T2's "I'm being sued by TEST Grace Holt" and the owner's "I'm being
  // sued by Grace Whitfield" were read by no pattern, so the first business the story named, the concrete supplier, was
  // offered as Plaintiff 1). A "TEST " marker before the name is read past. Before the patterns below that read the same
  // full name as anyone else ("Grace Whitfield is suing me" was a "person", never the other side).
  ...SUING_THEM_PATTERNS.map((pattern) => ({ role: "suing" as const, pattern })),
  { role: "you", pattern: new RegExp(`${LEAD}[Mm]y (?:full )?name is\\s+${PERSON}`, "u") },
  { role: "person", pattern: new RegExp(`${LEAD}${OTHER_PEOPLE}(?:'s name is|,?\\s+(?:who is |is )?named|,?\\s+(?:is )?called)?,?\\s+${PERSON}`, "u") },
  { role: "person", pattern: new RegExp(`${LEAD}(?:named|called)\\s+${PERSON}`, "u") },
  // A full name that opens a sentence with what the person says or does: "Jordan Testowner says I helped breach a contract".
  { role: "person", pattern: new RegExp(`(?:^|:\\s+)${FULL_NAME}\\s+(?:says|said|claims|claimed|alleges|alleged|wants|wanted|owes|owed|sued|is suing|told|refuses|refused|insists|insisted)\\b`, "u") },
  // A first name on its own that is suing the person: "Dana is now suing me in Small Claims" (site owner's acceptance story
  // 10, 1 Dec 2026, finding 3: the plaintiff's name was not filled in). Only with "me" after the verb: the one suing them.
  { role: "suing", pattern: new RegExp(`(?:^|:\\s+)(?!(?:Small|Superior|Family|Ontario|Canada|Court|They|She|He|It|We|This|That)\\b)(${NAME_WORD})\\s+(?:is (?:now |also )?suing|has (?:now )?sued|sued|is taking|took|has taken)\\s+me\\b`, "u") },
  // A full name in the possessive: "I finished work on Sam Testhome's basement".
  { role: "person", pattern: new RegExp(`${LEAD}${FULL_NAME}(?:'s|’s)(?=\\s)`, "u") },
  // A title, anywhere: "Dr. Kenwyn Opie", "Ms. Locryn Tregear", "Mrs Morvoren Hocking".
  { role: "person", pattern: new RegExp(`${LEAD}(?:Mr|Mrs|Ms|Miss|Mx|Dr)\\.?\\s+(${NAME_WORD}(?:\\s+${NAME_WORD}){0,2})`, "u") },
];

/**
 * Every name the patterns above find in the person's words, each once, with how the words relate them (site owner,
 * 22 Nov 2026, batch (a3); moved here from security/requestNames.ts on 26 Nov 2026 so the screens read the same finder
 * the label layer does, without its server code). A name written in a way no pattern knows is not found.
 */
export function namesInStory(words: string): { name: string; role: NameRole }[] {
  const out: { name: string; role: NameRole }[] = [];
  for (const sentence of sentences(words)) {
    for (const { role, pattern } of STORY_NAME_PATTERNS) {
      for (const match of sentence.matchAll(new RegExp(pattern.source, `${pattern.flags}g`))) {
        const name = match[1].trim();
        if (isStoryName(name) && !out.some((held) => held.name.toLowerCase() === name.toLowerCase())) out.push({ name, role });
      }
    }
  }
  return out;
}

export function isStoryName(name: string): boolean {
  return !NOT_A_NAME.test(name) && !MONTH_NAMES.test(name) && !Object.keys(CITIES).includes(name.toLowerCase());
}

export function otherPartyNameFromStory(story: string): StoryAnswer | null {
  // The other side only ("my mom's dad" is not the other side), the first the story gives.
  for (const sentence of sentences(story)) {
    for (const { role, pattern } of STORY_NAME_PATTERNS) {
      if (role !== "other" && role !== "suing") continue;
      const match = pattern.exec(sentence);
      if (!match) continue;
      const name = match[1].trim();
      if (!isStoryName(name)) continue;
      return { value: name, quote: sentence };
    }
  }
  return null;
}

// "march 2 weeks ago" is not March 2 (review, 2026-10-13).
// The person is the one served (review, 2026-10-13: "he was served on may 5"
// and "i served my ex on september 3" were offered as their own service date).
// Stricter than servedWords.ts SERVED_WORDS, which also hears "he was served": that keeps a date out of "When it happened",
// never makes it the person's own day. Handed or given the papers, and "we received", too (Lane B's regression of 30 Dec
// 2026, S3, R56/R86: "I was handed a Plaintiff's Claim" was heard there and not here, so page 1 asked the day). Every
// person-served sentence SERVED_WORDS hears, this hears too (test:served-papers).
const SERVED_PAPER = String.raw`(?:(?:a|an|the|some|their|his|her) )?(?:court )?(?:papers|application|plaintiff['’]?s? claim|statement of claim|claim)`;
const SERVED_WORDS = new RegExp(
  String.raw`\b(?:(?:i|we)(?:'ve|’ve|ve| have| had)?(?: just)?(?: (?:got|was|were|been))+(?: just)? served|served (?:on )?(?:me|us)|(?:a )?process server (?:gave|handed|served|brought) (?:me|us)|(?:gave|handed) (?:me|us) ${SERVED_PAPER}` +
    String.raw`|(?:i|we)(?:'ve|’ve|ve| have| had)?(?: just)?(?: (?:got|was|were|been))+(?: just)? (?:handed|given) ${SERVED_PAPER}|(?:i|we) (?:just )?(?:got|received) (?:(?:a|the|some) )?(?:court )?(?:papers|application|statement of claim|plaintiff['’]?s? claim))\b`,
  "i",
);
/** Words of a different moment: between the served words and a date, the date is that moment's. */
const OTHER_MOMENT =
  /\b(?:filed|issued|hearing|conference|trial|mediation|scheduled|court date|motion date|questioning|discovery|moved|separated|married|split|bought|sold|signed|born|happened|rented|hired|started|ended|fired|paid|lent|closed|died|turns?)\b/i;

const HOW_SERVED = /\b(?:in person|by (?:registered )?mail|by email|by courier|by a process server|at my (?:house|home|door|work|office))\b/i;

/**
 * The day the person was served, when the story gives one in the same words
 * ("i was served on september 20", "on september 29 a process server gave me
 * court papers"). "Last week" is not a usable date and gives nothing; a date
 * without a year is offered as written, never with a year added.
 */
export function servedDateFromStory(story: string): StoryAnswer | null {
  for (const sentence of sentences(story)) {
    // The served words plainMatch accepted, not merely the first ones.
    const served = plainMatch(sentence, SERVED_WORDS);
    if (!served) continue;
    const servedAt = served.index ?? 0;
    let best: { text: string; distance: number } | null = null;
    for (const mention of dateMentionsIn(sentence)) {
      const at = mention.index;
      const end = at + mention.source.length;
      const between = at > servedAt ? sentence.slice(servedAt + served[0].length, at) : sentence.slice(end, servedAt);
      if (OTHER_MOMENT.test(between)) continue;
      // "the house we bought on june 3": the words just before the date name its moment.
      if (OTHER_MOMENT.test(clauseBefore(sentence, at).slice(-40))) continue;
      if (at < servedAt) {
        // "we separated on march 3 2024 and i got served last week": a date
        // whose clause closes with "and" before the served words is that
        // clause's, and so is one inside "the hearing is on november 20".
        if (/^[\s,.]*(?:and|then|but|later|so)\b/i.test(between)) continue;
        if (OTHER_MOMENT.test(clauseBefore(sentence, at))) continue;
      }
      // As written: an ISO date stays ISO; otherwise the month in words, the year only if given.
      const text = /^\d{4}-/.test(mention.source) && mention.iso
        ? mention.iso
        : `${MONTH_WORDS_EN[mention.month - 1]} ${mention.day}${mention.year ? `, ${mention.year}` : ""}`;
      const distance = Math.abs(at - servedAt);
      if (!best || distance < best.distance) best = { text, distance };
    }
    if (!best) continue;
    const how = HOW_SERVED.exec(sentence);
    return { value: how ? `${best.text}, ${how[0].toLowerCase()}` : best.text, quote: sentence };
  }
  return null;
}

/*
 * What has been filed or served, from the person's own words (walkthrough
 * 2026-10-13, FR/SW): after "i got served the papers last week" the chat
 * asked "Has anything been filed with the court or given to you yet?".
 * Each value is one of the form's own options, offered only for a plain
 * statement (plainMatch: never a question, a doubt, a negation, someone
 * else served, or "i served my ex"). The person confirms it or answers
 * themselves; nothing is applied unseen.
 */
/*
 * The family reader is for a family case only (review 2026-10-13): the other
 * side is the person's ex, spouse or the child's other parent -- never "the
 * landlord filed an application at the ltb", "the company filed an
 * application against my friend".
 */
const FAMILY_PERSON =
  "(?:he|she|my (?:ex(?:[- ]?(?:wife|husband|gf|bf|girlfriend|boyfriend|partner|spouse))?|wife|husband|partner|spouse|common[- ]law (?:wife|husband|partner)|(?:sons?|daughters?|kids?|child|children|baby)'?s? (?:mom|mother|dad|father))|the other parent|the (?:child'?s|kids'?|children'?s) (?:mom|mother|dad|father))";
const FAMILY_STARTED = new RegExp(
  [
    "\\btook me to court\\b",
    "\\btaking me to court\\b",
    "\\bstarted a (?:court |family )?case against me\\b",
    `\\b${FAMILY_PERSON} (?:started|opened|filed|brought) (?:a |an )?(?:court |family )?(?:case|application)\\b`,
    `\\b${FAMILY_PERSON} filed for (?:divorce|custody|support|child support|spousal support)\\b`,
    "\\b(?:filed|brought) (?:a |an )?(?:case|application) against me\\b",
  ].join("|"),
  "i",
);
/** Not a family court case: a tribunal, an eviction, someone else's case. */
const NOT_FAMILY_COURT =
  /\b(?:ltb|lrb|board|tribunal|hrto|evict\w*|jury|summons|complaint|statement of claim|plaintiff'?s? claim|plaintifs claim|small claims)\b|\bagainst my (?!self\b)\w+|\bby (?:the|a|my) (?:bank|company|city|landlord|employer|boss|contractor|business|store|insurer)\b/i;
/** A court paper named after the served words: "the papers", "an application", "divorce papers". */
const COURT_PAPER = /\b(?:papers?|application|claim|documents?|court|divorce|custody|support|motion|forms?)\b/i;
/** Only when, after the served words: "last week", "yesterday", "on october 2". */
const ONLY_WHEN = /^[\s,]*(?:(?:last|this|on|in|yesterday|today|a few|two|three|four|\d+|about|around|just|already|at home|at my (?:house|home|door))\b[^.!?]*)?[.!]?\s*$/i;

/** The sentence saying the person was served with family papers, or the other parent started a case. */
function familyApplicationQuote(story: string): string | null {
  for (const sentence of sentences(story)) {
    if (NOT_FAMILY_COURT.test(sentence)) continue;
    if (plainMatch(sentence, FAMILY_STARTED)) return sentence;
    const served = plainMatch(sentence, SERVED_WORDS);
    if (!served) continue;
    const after = sentence.slice((served.index ?? 0) + served[0].length);
    // "i received the papers from my lawyer" is their own lawyer's copy, not service.
    if (/\bfrom (?:my|our) (?:own )?(?:lawyer|paralegal|legal aid|duty counsel)\b/i.test(sentence)) continue;
    // Served with what: a court paper named in the words themselves or right
    // after them, or nothing but when ("i got served last week").
    if (COURT_PAPER.test(served[0]) || COURT_PAPER.test(after.slice(0, 60)) || ONLY_WHEN.test(after)) return sentence;
  }
  return null;
}

const FAMILY_ANSWER_FILED = /\bi (?:filed|served|did|sent in|submitted) my (?:answer|response)\b/i;
/*
 * A case already going, in the story's own words (26 Oct re-test, case 16: "I filed an application in
 * June 2026 and my ex filed an answer in July" was asked "Has anything been filed…?" with nothing
 * offered): the person's own application, and the other side's answer or defence. Only the paper's
 * name with a filing word; never a guess from "we went to court".
 */
const OWN_APPLICATION_FILED = /\b(?:i|we) (?:filed|started|issued|served|brought|made) (?:a |an |my |our )?(?:court |family )?application\b|\b(?:my|our) application was (?:filed|issued|served)\b/i;
const OTHER_ANSWER_FILED = new RegExp("\\b(?:" + FAMILY_PERSON + "|they|the (?:respondent|other (?:side|party|person))) (?:filed|served|delivered|sent in|submitted) (?:a |an |the |his |her |their )?(?:answer|response)\\b", "i");
const OWN_CLAIM_ISSUED = /\b(?:i|we) (?:filed|issued|started|served|delivered) (?:a |the |my |our )?statement of claim\b/i;
const DEFENCE_FILED = new RegExp("\\b(?:i|we) (?:filed|served|delivered) (?:a |the |my |our )?statement of defen[cs]e\\b|\\b(?:" + OTHER_PERSON + "|it|the defendants?) (?:filed|served|delivered) (?:a |an |the |his |her |their |its )?(?:statement of )?defen[cs]e\\b", "i");
/** The first plain sentence with the pattern that is about the family court (not a tribunal, not a claim). */
function firstFamilyPlain(story: string, pattern: RegExp): string | null {
  return sentences(story).find((sentence) => !NOT_FAMILY_COURT.test(sentence) && plainMatch(sentence, pattern)) ?? null;
}
const CIVIL_CLAIM_RECEIVED =
  /\b(?:(?:i|we)(?:'ve|ve| have| had)?(?: just)?(?: (?:got|get|was|were|been|getting))+(?: just)?(?: served)?(?: with)? (?:a |the |his |her |their )?statement of claim|served me (?:with )?(?:a |the )?statement of claim|i (?:just )?received (?:a |the )?statement of claim)\b/i;
/*
 * "Nothing filed yet" only when the story says the person wants to start a
 * case and says nothing at all about any paper, filing, service, court date
 * or letter: "i want to sue the city". "i sued", "im suing", or a story that
 * mentions a claim, letter, notice or order gives nothing (the person says).
 */
const WANT_TO_START = /\bi (?:want|need|would like|plan|am going|'m going|m going) to (?:sue|take (?:him|her|them|my \w+(?: \w+)?|the \w+(?: \w+)?) to court|start a (?:court |family )?case|file (?:a |an )?(?:claim|application)|apply to (?:the )?court)\b/i;
/*
 * Any word of a paper or a legal process, outside the "i want to sue" words
 * (review 2026-10-13: "we were in court last year", "the court already
 * dismissed my first case", "my ex already has a case open", "we were at the
 * ltb", "there's a cas file open", "he sent me a demand", "change the custody
 * arrangement from 2022"). Any one of them, and "nothing filed" is not offered.
 */
const ANY_PAPER =
  /\b(?:filed|filing|files?|served|serve|issued|papers?|claims?|statement|application|answer|defen[cs]e|notice|letter|orders?|judg(?:e)?ment|judge|hearing|court|cases?|dismissed|tribunal|board|ltb|lrb|hrto|cas|children'?s aid|demand|arrangement|change|changed|agreement|conference|motion|mediation|lawyer|paralegal|summons|police|charged|forms?|sued|suing|started|court file)\b/i;

type FiledAnswer = { value: string[]; quote: string };

const TRAILING_DOUBT = /\b(?:i think|i guess|i believe|i suppose|not sure|maybe|probably|i'?m not certain)\b/i;

function filedFromStory(story: string, court: "family" | "civil"): FiledAnswer | null {
  const values: string[] = [];
  const quotes: string[] = [];
  const add = (value: string, quote: string | null) => {
    // A question or a doubt anywhere in the sentence is not a statement:
    // "i filed my answer late? not sure", "i got served i think".
    if (!quote || /\?/.test(quote) || TRAILING_DOUBT.test(quote)) return;
    values.push(value);
    if (!quotes.includes(quote)) quotes.push(quote);
  };
  if (court === "family") {
    add("application", familyApplicationQuote(story) ?? firstFamilyPlain(story, OWN_APPLICATION_FILED));
    add("answer", firstPlain(story, FAMILY_ANSWER_FILED) ?? firstFamilyPlain(story, OTHER_ANSWER_FILED));
  } else {
    add("statement-claim", firstPlain(story, CIVIL_CLAIM_RECEIVED) ?? firstPlain(story, OWN_CLAIM_ISSUED));
    add("statement-defence", firstPlain(story, DEFENCE_FILED));
  }
  if (values.length) return { value: values, quote: quotes.join(" ") };
  const wanting = firstPlain(story, WANT_TO_START);
  // "i want to sue him? or should i wait": a question is not a statement.
  if (!wanting || /\?/.test(wanting)) return null;
  // Any other word about papers, once the "i want to sue" words are taken out.
  const rest = story.replace(new RegExp(WANT_TO_START.source, "gi"), " ");
  if (ANY_PAPER.test(rest) || /\bi(?:'m| am|m)? (?:sued|suing)\b|\bim suing\b/i.test(rest)) return null;
  return { value: ["nothing"], quote: wanting };
}

/**
 * Family: the filed-documents options the story gives ("application" for
 * "i got served the papers", "answer" for "i filed my answer", "nothing"
 * for "i want to apply to the court" with no paper mentioned at all).
 * Null when the story does not say.
 */
export function familyFiledFromStory(story: string): FiledAnswer | null {
  return filedFromStory(story, "family");
}

/** Civil: "statement-claim" for "i got served a statement of claim", "nothing" for "i want to sue the city". */
export function civilFiledFromStory(story: string): FiledAnswer | null {
  return filedFromStory(story, "civil");
}


/**
 * A court date the story gives, with what it is, in the person's own words ("We have a case
 * conference on November 16, 2026"): offered for the review's "Is there a court date coming
 * up?" (#477 re-test, cases 14 and 16: asked when the story said it). Only a day written with
 * its year: a year would be a guess. A day in numbers counts when only one part can be the month
 * ("01/14/2027", dates.ts firstStoryDay; site owner, 11 Dec 2026, story 15), said with the month
 * in words; one with two readings ("03/04/2027") is not read.
 */
export function courtDateFromStory(story: string): StoryAnswer | null {
  // Within one sentence, as the shared splitter cuts them (sentences.ts).
  const pattern = new RegExp(String.raw`\b((?:case|settlement|trial management|pre-?trial|first|scheduling)\s+conference|conference|court date|court hearing|hearing|motion|trial|first appearance|appearance)\b.{0,40}?\b((?:${MONTH_FULL_NAMES_PATTERN})\s+\d{1,2},?\s+\d{4}|\d{1,2}[/.\-]\d{1,2}[/.\-]\d{2,4})`, "gi");
  for (const sentence of sentences(story)) {
    for (const match of sentence.matchAll(pattern)) {
      const written = match[2];
      const numeric = /^\d/.test(written);
      // A day in numbers is the shared reader's to read (one reading only), never this pattern's.
      const day = numeric ? firstStoryDay(written) : null;
      if (numeric && day?.source !== written) continue;
      const what = match[1].toLowerCase().replace(/^pre-?trial/, "pre-trial");
      const when = day ? formatForCourt(day.iso) : written.replace(/,?\s+(\d{4})$/, ", $1");
      return { value: `${what.charAt(0).toUpperCase()}${what.slice(1)} on ${when}`, quote: match[0] };
    }
  }
  return null;
}

/** One kind of dispute a court's form offers, and the words in a story that support it. */
export type KindCue = readonly [value: string, words: RegExp];

/**
 * THE ONE READER OF A STORY FOR ITS KIND OF DISPUTE, in all three courts (owner, 30 Oct): Small Claims'
 * "What kind of dispute is this?" (intakeReview.ts suggestInitialAnswers), civil's "What kind of case is
 * it?" and Family's "What is the case about?" (guidedFields.ts fromStory, the review's offer). Each court
 * has its own table of cues in this one shape; each cue counts only in a plain sentence (plainMatch: never
 * in a question, a doubt or a "no"), and that sentence is kept as the offer's quote. What it returns is a
 * SUGGESTION the person ticks or leaves ("From what you told us ... Is that right?", "(suggested from your
 * story)"), never an answer by itself (CLAUDE.md s. 4). `first`: the court asks for one kind (Small
 * Claims), else every kind the story supports, in the table's order.
 */
export function kindsFromStory(story: string, cues: readonly KindCue[], options: { first?: boolean } = {}): { value: string[]; quote: string } | null {
  const values: string[] = [];
  const quotes: string[] = [];
  for (const [value, words] of cues) {
    const sentence = firstPlain(story, words);
    if (!sentence || /\?\s*$/.test(sentence)) continue;
    values.push(value);
    if (!quotes.includes(sentence)) quotes.push(sentence);
    if (options.first) break;
  }
  return values.length ? { value: values, quote: quotes.join(" ") } : null;
}

/**
 * Family: what the case is about, as the form's options, where the story's own words name it
 * (26 Oct re-test, case 14: a story naming a divorce, selling the house, spousal support and
 * parenting was asked "What is the case about?" with nothing offered). Only the words themselves --
 * never a reading of the facts (no "safety concerns" from a threat) -- and only in a plain sentence.
 */
export const FAMILY_KIND_CUES: readonly KindCue[] = [
  ["divorce", /\bdivorc\w*/i],
  ["sale-of-home", /\b(?:sell|selling|sale of|sold)\b(?:\s+\w+){0,3}?\s+(?:home|house|condo|place)\b/i],
  ["spousal-support", /\bspousal support\b/i],
  ["child-support", /\bchild support\b/i],
  // "time with the kids" is parenting time in the person's own words (known problem B5).
  ["parenting-time", /\bparenting\b|\baccess to (?:my|our|the) (?:son|daughter|child|children|kids?)\b|\btime with (?:my|our|the) (?:son|daughter|child|children|kids?)\b/i],
  ["decision-making-responsibility", /\bdecision[- ]making\b|\bcustody\b/i],
  // "dividing the house" / "split the house" name dividing property (carry run 41137395354, Family second
  // case; known problem B5).
  ["property-division", /\bequali[sz]ation\b|\b(?:divid\w*|split\w*) (?:up )?(?:the |our |my )?(?:property|assets|house|home|condo|belongings)\b/i],
  ["relocation", /\b(?:move|moving|relocat\w*)\b(?:\s+\w+){0,4}?\s+with (?:my|our|the) (?:son|daughter|child|children|kids?)\b/i],
  ["adoption", /\badopt(?:ion|ing|ed)?\b/i],
];

/**
 * Civil: the kinds of case the story supports, as the form's options, for the person to confirm
 * (Charter re-test 2026-10-26: a Charter claim against police showed the 30-item list with nothing
 * ticked; owner 30 Oct: "a supplier never delivered the machine I ordered" supports a contract dispute
 * and is offered, as in Small Claims, never asked from scratch).
 */
export const CIVIL_KIND_CUES: readonly KindCue[] = [
  ["charter", /\bcharter\b/i],
  ["police-conduct", /\bpolice\b|\bpolice officers?\b|\bconstables?\b/i],
  ["defamation", /\bdefam\w*|\blibel\w*|\bslander\w*/i],
  ["human-rights", /\bdiscriminat\w*|\bhuman rights\b/i],
  ["contract", /\b(?:contract|agreement)\b|\b(?:never|didn'?t|did not|failed to) deliver\w*|\bnot delivered\b|\bordered\b|\babandoned the (?:job|work|project)\b|\bnever (?:finished|completed)\b/i],
  ["debt", /\bowes? me\b|\bowed me\b|\bunpaid\b|\bnever (?:paid|repaid) (?:me|us|back)\b|\b(?:lent|loaned)\b/i],
  // One sentence at a time (kindsFromStory reads through sentences.ts), so ".*" stays inside it.
  // Their own professional, with a failure named ("my lawyer missed the deadline"); never a doctor merely
  // seen beside missed work (verifyCharterRetest: "I saw a doctor on June 5 and missed 2 weeks of work").
  ["professional-negligence", /\bmy (?:lawyer|accountant|doctor|dentist|engineer|architect|surgeon)\b.*\b(?:made a mistake|negligen\w*|missed (?:the |a |my )?(?:deadline|diagnosis|filing)|botched)\b/i],
  // Only the words: never negligence read from an injury (verifyCharterRetest: "for the injury").
  ["negligence", /\bnegligen\w*|\bcareless\w*|\breckless\w*/i],
  ["employment", /\b(?:fired|dismissed|terminated|wrongful dismissal|laid off)\b/i],
  ["fraud-misrepresentation", /\bfraud\w*|\bscam\w*|\bmisrepresent\w*|\blied to (?:me|us)\b/i],
  ["property", /\bproperty line\b|\beasement\b|\btrespass\w*|\bboundary\b/i],
  ["estate", /(?<!real )\bestate\b|\bprobate\b|\bexecutor\b|\binheritance\b/i],
  ["privacy", /\bprivacy\b|\bpersonal information\b/i],
];

export function familyIssuesFromStory(story: string): { value: string[]; quote: string } | null {
  return kindsFromStory(story, FAMILY_KIND_CUES);
}

export function civilIssuesFromStory(story: string): { value: string[]; quote: string } | null {
  return kindsFromStory(story, CIVIL_KIND_CUES);
}
