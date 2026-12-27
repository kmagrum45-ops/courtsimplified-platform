/**
 * A PERSON OR A COMPANY, FROM THE STORY'S OWN WORDS, WHEN THE READING KEPT NO KIND (site owner, 27 Dec 2026, decision 2 after
 * the live test of S3: Daniel Wong, being sued by his neighbour, was asked "a person or a company?" for himself although his
 * story says "My name is TEST Daniel Wong" and "I am over 18"; the checked reading kept no yourKind).
 *
 * The owner's rule, word for word: "the person telling the story is a person when they give their own first and last name,
 * or say "I am over 18" or "I am an individual"; another named party is a person when the name has no company word (Inc.,
 * Ltd., Corp., LLP, Limited, Incorporated, Company) and the story calls them a neighbour, friend, relative, landlord or
 * similar." Code first, no AI. It only fills a kind nothing else gave: the reading's kind, and a name's own company word,
 * win (parties.ts storyPartyOffers). Never a company: the rule only ever says "a person". What it brings is still offered
 * with the name, and the person confirms or changes it (s. 4). Pure.
 */
import { wholeSentences } from "../sentences";
import type { PartyKind } from "./parties";

/** The owner's company words. A name holding one is never read as a person here. */
const COMPANY_WORD = /\b(?:Inc|Ltd|Corp|LLP|Limited|Incorporated|Company|Corporation)\b\.?/i;

/** "I am over 18", "I am an individual" (also "I'm"; and "We are over 18" when two people tell it together, S1). */
const SAYS_PERSON = /\b(?:I(?:\s+am|'m|’m)|We(?:\s+are|'re|’re))\s+(?:over\s+(?:the\s+age\s+of\s+)?18|over\s+eighteen|an\s+individual)\b/i;

/** How a person gives their own name: "My name is ...", "I am ...", "I'm ..." ("We are ... and ..." when two tell it, S1). */
const GIVES_NAME = /\b(?:my\s+name\s+is|I\s+am|I'm|I’m|We\s+are|We're|We’re)\s+$/i;

/**
 * The words that call a named party someone a person knows as a person (the owner's "neighbour, friend, relative, landlord
 * or similar"): each as "my <word>".
 */
const KNOWN_AS = /\bmy\s+(?:next-door\s+)?(?:neighbou?r|friend|relative|cousin|brother|sister|mother|father|mom|mum|dad|son|daughter|aunt|uncle|niece|nephew|grandmother|grandfather|landlord|landlady|tenant|roommate|room-mate|housemate|ex|ex-(?:husband|wife|partner|boyfriend|girlfriend)|former\s+(?:husband|wife|partner)|co-?worker|colleague|in-law|brother-in-law|sister-in-law|mother-in-law|father-in-law)\b/i;

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const words = (name: string) => name.trim().split(/\s+/).filter(Boolean);

/** The sentences of the story that hold this name (case and spacing ignored). */
function sentencesNaming(story: string, name: string): string[] {
  const pattern = new RegExp(words(name).map(escape).join("\\s+"), "i");
  return wholeSentences(story).filter((sentence) => pattern.test(sentence));
}

/**
 * The person telling the story: "person" when the story gives their own first and last name ("My name is TEST Daniel Wong",
 * the name the reading read, two words or more, no company word), or says "I am over 18" or "I am an individual". Otherwise
 * nothing: the question stays.
 */
export function yourKindFromStory(story: string, yourName?: string): PartyKind | undefined {
  if (SAYS_PERSON.test(story)) return "person";
  const name = (yourName ?? "").trim();
  if (words(name).length < 2 || COMPANY_WORD.test(name)) return undefined;
  const pattern = new RegExp(words(name).map(escape).join("\\s+"), "i");
  for (const sentence of wholeSentences(story)) {
    const found = pattern.exec(sentence);
    if (found && GIVES_NAME.test(sentence.slice(0, found.index))) return "person";
  }
  return undefined;
}

/**
 * Another named party: "person" when the name has no company word and a sentence naming them calls them "my neighbour",
 * "my friend", "my landlord" or the like. Otherwise nothing.
 */
export function otherKindFromStory(story: string, name?: string): PartyKind | undefined {
  const held = (name ?? "").trim();
  if (!held || COMPANY_WORD.test(held)) return undefined;
  return sentencesNaming(story, held).some((sentence) => KNOWN_AS.test(sentence)) ? "person" : undefined;
}
