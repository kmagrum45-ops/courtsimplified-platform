/**
 * THE ONE PLACE A FACT THE STORY STATES IS OFFERED FROM (site owner, 16 Nov 2026; Chrome milestone test of #550, rows 8,
 * 30 and 33: the story reading showed "$5,468.45" (S1), "REPLACEMENT QUOTE $1,500" (S4) and "Your friend Alex" (S5), and
 * the review and the Parties step offered none of them: an empty box, no offer).
 *
 * Cause found: three readers, each its own. The review's amount question read the strict claim-amount reader (no quote,
 * nothing when the story gives several amounts); the review's boxes read a looser one; the Parties step read only "I am
 * suing ..." sentences; and none read the story reading the person was shown (home.understood, saved with the case).
 *
 * Now every offer of the amount and the other party reads here: first what the story reading showed, when it is the
 * reading of this story and its value is in the person's own words (an amount written in the story, or the sum of
 * amounts written in it; a name written in it, never a witness), then the story's own readers. Each is only OFFERED
 * (Yes / No, that's not right / I'm not sure), never an answer until the person says Yes.
 *
 * Pure. States no law. No model (the reading was made earlier, and is only read here).
 */
import { amountNumber, figureValue } from "../format/dollarFigures";
import { amountOfferFromStory, namesInStory, oneClickQuote } from "../../../../app/builder/_components/storyAnswers";
import { businessOtherSideIn } from "./storyFacts";
import { sentences } from "../sentences";
import { otherPartyFromUnderstanding } from "./understoodOtherParty";
import { fitsFactType } from "./factTypes";
import { moneyMentions } from "../claimAmount";
import { claimsOfStory } from "./amounts";
import { formatAmount } from "../format/recordedAmount";

export type ReadingFact = { label: string; value: string };
export type StoryOffer = { value: string; quote: string; from: "reading" | "story" };

/**
 * THE ONE HOME OF THE LABELS THAT SAY A VALUE CAME FROM THE STORY (site owner, 23 Nov 2026: "Make the one home now";
 * test:one-decider). Every such label moves here, one stage at a time (the list of second copies names this file); a new
 * one is written here, never on a screen. The Form 7A checklist's story screen (one asker): one Yes for all, "Not right" each.
 */
export const FROM_YOUR_STORY_WE_FOUND = "From your story we found:";
/** Beside a value offered from the story, before its quote (the Parties step, the Small Claims chat). */
export const FROM_YOUR_STORY = "From your story:";
/** Beside a choice the review suggests from the story, before its quote. */
export const SUGGESTED_FROM_YOUR_STORY = "Suggested from your story:";
/** Beside a value held from the start's answers (the review, the Small Claims form). */
export const FROM_YOUR_START_ANSWERS = "(from your answers at the start; change them at the top of the page)";
/** Beside a court office page 1 suggests to the person bringing a Small Claims case (round of 10 Dec 2026, Part 4.6; the owner's words,
 *  13 Dec 2026): read from the story, or from the address the person gave for the other side; nothing is chosen for them. */
export const SUGGESTED_OFFICE_FROM = { story: `${FROM_YOUR_STORY.replace(/:$/, "")}, not yet confirmed`, parties: "From the address you gave for them, not yet confirmed" } as const;

const object = (value: unknown): Record<string, unknown> => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {});

/**
 * The story reading's facts, when the reading saved with the case is the reading of this story (home.readFrom is the
 * story the person wrote, which the case's story starts with: answers to the reading's questions may follow it).
 */
export function readingFactsOf(sections: Record<string, unknown> | undefined, story: string): ReadingFact[] {
  const home = object(object(sections).home);
  const readFrom = typeof home.readFrom === "string" ? home.readFrom.trim() : "";
  if (!readFrom || !story.trim().startsWith(readFrom)) return [];
  const facts = object(object(home.understood).understanding).facts;
  return (Array.isArray(facts) ? facts : []).flatMap((fact) => {
    const { label, value } = object(fact);
    return typeof label === "string" && typeof value === "string" ? [{ label, value }] : [];
  });
}

const AMOUNT_IN = /\$\s?(\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)/;
const cents = (digits: string) => Math.round(figureValue(digits) * 100);
/** Every dollar amount the story writes, in cents, once each. */
const storyAmounts = (story: string) => [...new Set([...story.matchAll(new RegExp(AMOUNT_IN.source, "g")), ...story.matchAll(/\b(?:quote[sd]?|quoted|estimate[sd]?)\b(?:\s+(?:of|for|was|is|came to|at))*\s+(\d{1,3}(?:,\d{3})+(?:\.\d{2})?|\d+(?:\.\d{2})?)\b/gi)].map((match) => cents(match[1])).filter((value) => value > 0))];

/** True when the amount is written in the story, or is the sum of two or more different amounts written in it. */
function inTheStory(amount: number, story: string): boolean {
  const written = storyAmounts(story).slice(0, 12);
  if (written.includes(amount)) return true;
  for (let mask = 1; mask < 1 << written.length; mask++) {
    if ((mask & (mask - 1)) === 0) continue; // one amount alone was checked above
    let sum = 0;
    for (let i = 0; i < written.length; i++) if (mask & (1 << i)) sum += written[i];
    if (sum === amount) return true;
  }
  return false;
}

/** The reading's line for the amount claimed, most direct first: a total or the amount sought, then a quote or estimate. */
const AMOUNT_LABELS = [
  /\b(?:total|amount (?:sought|claimed|you(?:'re| are) claiming|owed|of (?:the )?claim)|claim(?:ed)? amount|claiming|sought)\b/i,
  /\b(?:quote|estimate|replacement|repair cost)\b/i,
  /\b(?:loan|debt|owed|deposit|unpaid|invoice)\b/i,
];

const shown = (amount: number) => formatAmount(amount / 100);

/** The amount to offer: the story reading's, when the story writes it (or its parts), else the story's own reader's. */
export function offeredAmount(story: string, reading: readonly ReadingFact[], options: { oneClick?: boolean } = {}): StoryOffer | null {
  // Each amount by its role (claimAmount.ts moneyMentions): the amount someone claims against the person ("Dana is now suing
  // me in Small Claims for the other $2,000", "says I owe $3,200") is the claim's amount, ahead of any reading label; a cost,
  // a quote or a payment in the same story is not (site owner's acceptance story 10, 1 Dec 2026, finding 3: the reading's
  // "$2,500" repair quote was shown as the claim's amount). Two different amounts against them: which one is unclear, so on.
  const against = moneyMentions(story).filter((mention) => mention.kind === "against");
  // A story that also states the person's OWN claim ("I sued ... for $3,000 ... his Defendant's Claim says I owe $1,800", story 26) offers
  // that claim here; the claim against them is shown beside it (amounts.ts claimsOfStory, the two labelled values).
  const claims = claimsOfStory(story);
  if (!claims.own && against.length && new Set(against.map((mention) => mention.number)).size === 1) return { value: against[0].value, quote: against[0].quote, from: "story" };
  for (const label of AMOUNT_LABELS) {
    for (const fact of reading) {
      if (!label.test(fact.label)) continue;
      const found = AMOUNT_IN.exec(fact.value);
      if (!found) continue;
      const amount = cents(found[1]);
      // One click: a quote or estimate only when it is the story's only amount (storyAnswers.ts oneClickQuote).
      if (options.oneClick && label === AMOUNT_LABELS[1] && !oneClickQuote(story, amount / 100)) continue;
      // The reading's amount that is the claim against the person is never offered as their own claim (story 26).
      if (claims.own && claims.against && amount === Math.round((amountNumber(claims.against.value) ?? Number.NaN) * 100)) continue;
      if (amount > 0 && inTheStory(amount, story)) return { value: shown(amount), quote: `${fact.label}: ${fact.value}`, from: "reading" };
    }
  }
  // The review's one-click suggestion keeps the strict reader: never an amount already paid (#471 re-test); the chat and
  // the forms offer what the story states (amountOfferFromStory).
  const own = amountOfferFromStory(story, options);
  return own ? { value: own.value, quote: own.quote, from: "story" } : null;
}

/** The other party's name to offer: the reading's, when the story writes it and it is not a witness (understoodOtherParty.ts). */
/**
 * SMALL CLAIMS: THE OTHER SIDE AS THE STORY NAMES IT, READ WITH NO AI (journey matrix of the new flow, 26 Nov 2026:
 * the other side's name was asked cold in 6 of 7 stories, because names are hidden before the story reaches the AI, so
 * the reading says "Your former landlord" and never the name). A business named as the other side first; else the one
 * person the name reader finds (never the person's own name). Two people named, or none: nothing is offered (the
 * Parties step asks). Always an offer the person confirms, says is not right, or is not sure of. A part of
 * offeredOtherParty (the one offer reader of the other side), read only when its court is Small Claims.
 */
function smallClaimsOtherSideIn(words: string): StoryOffer | null {
  const business = businessOtherSideIn(words);
  if (business && fitsFactType("otherParty", business.value).ok) return { value: business.value, quote: business.quote, from: "story" };
  // The one the story says is suing them, before anyone else it names (site owner, 16 Dec 2026: T2's concrete supplier was
  // offered as Plaintiff 1; businessOtherSideIn no longer takes a business the story does not name as suing them).
  const people = namesInStory(words).filter((person) => person.role !== "you");
  const suing = people.find((person) => person.role === "suing");
  if (suing && fitsFactType("otherParty", suing.name).ok) return { value: suing.name, quote: sentences(words).find((line) => line.includes(suing.name)) ?? suing.name, from: "story" };
  if (people.length !== 1 || !fitsFactType("otherParty", people[0].name).ok) return null;
  const name = people[0].name;
  return { value: name, quote: sentences(words).find((line) => line.includes(name)) ?? name, from: "story" };
}

export function offeredOtherParty(story: string, reading: readonly ReadingFact[], options: { court?: string | null; stated?: { value: string; quote: string } | null } = {}): StoryOffer | null {
  // The checked reading's other side first (3 Dec 2026): the model chose who by label, the name is put back, and
  // checkedStated kept it only when the story writes that name in the quote (readingStated.ts READ_FACTS.otherParty).
  if (options.stated?.value && fitsFactType("otherParty", options.stated.value).ok) return { value: options.stated.value, quote: options.stated.quote, from: "reading" };
  const name = otherPartyFromUnderstanding(reading, story);
  // Only a name: never a place (factTypes.ts; decision 1, 18 Nov 2026).
  if (name && fitsFactType("otherParty", name).ok) return { value: name, quote: reading.find((fact) => fact.value.includes(name))?.value ?? name, from: "reading" };
  // Small Claims: the reading names no one (names are hidden from the AI), so the story's own words, read with no AI.
  return options.court === "small-claims" ? smallClaimsOtherSideIn(story) : null;
}
