/**
 * THE OTHER PARTY: THE ONE OWNER (site owner's memory job, round 20, 7 Dec 2026; places list
 * docs/status/places/fix-other-party-one-owner.md).
 *
 * Who the person's case is with, read ONCE from the case record: the parties record (each other party its own name and,
 * when the person said, its kind), else the case file's otherParty slot (a name given on the home page, in the chat or in
 * the review), else -- only when the case holds nothing and was not told "removed" -- the analysis copy an older saved case
 * kept. Every page, card, form, PDF and AI call that shows or sends the other party reads it from here; nothing asks the
 * person for what it holds (a name the AI read from the story is a suggestion with its source: story/storyOffers.ts offers
 * it once, the person confirms, then it is held and never offered again).
 *
 * Names reach the AI only through privacy/nameLabels.ts (withNameLabelsFor): the builder module aiContext/otherParty.ts
 * gives the AI `aiLabel`, never the name text.
 */
import { partyName, partyNames, storyMarked, type Party, type PartyDetail, type PartyKind } from "../parties/parties";
import type { CaseFile } from "./caseFile";
import { isOntario } from "../parties/province";

/** The one label every screen puts on the other party's line (the Change dialog, page 2, the case page, the review). */
export const OTHER_PARTY_LABEL = "The other party";

/** The label of the other party's address, its own line under the name on page 2 and the case page (site owner, 15 Dec 2026: one fact per line). */
export const OTHER_PARTY_ADDRESS_LABEL = "Their address";

/** The words beside a description when the story gives no name (site owner, 8 Dec 2026, B0 answer 3). */
export const OTHER_PARTY_NO_NAME = "name not given";

/**
 * The story's words for an unnamed other party, as the person's own: "a client" -> "your client", "my landlord" -> "your
 * landlord". Null for anything that is not a short description (a name, a bracketed label, a sentence).
 */
export function describedAsYours(words: string): string | null {
  const plain = words.trim().replace(/[.,;:!?]+$/, "");
  if (!plain || /[[\]]/.test(plain) || plain.split(/\s+/).length > 4) return null;
  const rest = plain.replace(/^(?:a|an|the|my|our|this|that|your)\s+/i, "");
  // A short noun phrase only: never a name (a capital, a possessive like "mike's"), and never a clause (a pronoun or a
  // verb: "it was my boss" became "your it was my boss"; everywhere review of #713, 9 Dec 2026).
  if (!rest || /^[A-Z]/.test(rest) || /'s\b|’s\b/i.test(rest) || CLAUSE_WORDS.test(rest)) return null;
  return `your ${rest.toLowerCase()}`;
}
const CLAUSE_WORDS = /\b(?:i|me|we|us|you|he|him|she|her|it|they|them|was|were|is|are|be|been|am|did|does|do|had|has|have|said|says|told|owes?|owed|paid|pays?|refused?|won't|wont|didn't|didnt|and|but|who|which|that)\b/i;

/** What the AI is told in place of the name (the same label privacy/nameLabels.ts puts on the first other party). */
export const OTHER_PARTY_AI_LABEL = "[the other party]";

export type HeldOtherParty = {
  /** Each other party's own name, in order. Empty when the case holds none. */
  names: string[];
  /** Each one with its kind when the person said whether it is a person or a company, else null. */
  parties: { name: string; kind: PartyKind | null }[];
  /** The parties record's own entry for each other party (details, kind): the boxes a form fills from. Empty when the names come from the slot or an older copy. */
  list: Party[];
  /** The names as one line ("Circle K Convenience Stores Ltd.; Test Manager"), "" when none. */
  words: string;
  /** The names as a sentence says them ("TEST Mike Doyle and TEST Brightline Renovations"; "A, B and C"), "" when none: the
   *  case title and the Forms header (the owner's live test of L-1, 27 Dec 2026, item 4). */
  together: string;
  /** The label every screen uses for the line. */
  label: string;
  /** The case itself says there is none (the person removed the party or said they are not sure): no older copy may bring one back. */
  settled: boolean;
  /** Whether the case holds a name. */
  held: boolean;
  /** Where the names came from: the parties record, the otherParty slot, an older saved copy, or nowhere. */
  source: "record" | "slot" | "older-copy" | "none";
  /** What the AI is given instead of the names: "[the other party]" with the number of parties, never a name. */
  aiLabel: string;
  /**
   * Who they are when the case holds no name and the person has not settled it, in the story's words: "your client (name
   * not given)" (site owner, 8 Dec 2026, B0 answer 3); "" otherwise. Shown on every page's line; never a form box (`list`
   * stays empty, so every box stays blank until a name is given).
   */
  described: string;
};

/** Names as a sentence says them: "A", "A and B", "A, B and C". */
export const namesTogether = (names: readonly string[]): string => (names.length < 2 ? names[0] ?? "" : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);
const NOBODY: HeldOtherParty = { settled: false, names: [], parties: [], list: [], words: "", together: "", label: OTHER_PARTY_LABEL, held: false, source: "none", aiLabel: "", described: "" };

/** The AI's words for this many other parties ("[the other party]", "[the other party], [other party 2]"), no name in them. */
export function otherPartyAiLabel(count: number): string {
  return Array.from({ length: count }, (_, i) => (i === 0 ? OTHER_PARTY_AI_LABEL : `[other party ${i + 1}]`)).join(", ");
}

/**
 * The other party the case holds. `file` is a case file (or any record with its `parties` and `otherParty`); `olderCopy` is
 * the analysis copy an older saved case kept, read only when the case holds nothing and nothing was removed.
 */
export function otherPartyOf(file: (Pick<CaseFile, "parties" | "otherParty"> & Partial<Pick<CaseFile, "otherPartyDescribed">>) | null | undefined, olderCopy = ""): HeldOtherParty {
  const held = heldOtherPartyOf(file, olderCopy);
  if (held.held || held.settled || !file?.otherPartyDescribed?.value) return held;
  // A line begins with a capital (the acceptance rule "capital"; full run 48231823936, story 18: "your neighbour (name not
  // given)" began four pages' lines in lowercase).
  const words = file.otherPartyDescribed.value;
  return { ...held, described: `${words.charAt(0).toUpperCase()}${words.slice(1)} (${OTHER_PARTY_NO_NAME})` };
}
/** The details that make a party's name. */
const NAME_DETAILS: readonly PartyDetail[] = ["fullName", "companyName", "firstName", "lastName", "secondName"];
function heldOtherPartyOf(file: Pick<CaseFile, "parties" | "otherParty"> | null | undefined, olderCopy: string): HeldOtherParty {
  // No case file loaded: only the older copy can say.
  if (!file) return olderCopy.trim() ? build([{ name: olderCopy.trim(), kind: null }], "older-copy") : NOBODY;
  const slot = file.otherParty;
  // Removed (or, with nothing recorded, "not sure"): the case says so, so no older copy comes back (caseFileOfMaster.ts heldWordsOf).
  if (slot.removed) return { ...NOBODY, settled: true };
  // The record's other-side parties whether the record is the person's own or read from an older case (oldParties.ts): the forms always read them.
  const named: Party[] = file.parties.list.filter((party) => party.side === "other" && partyName(party));
  // A name the story put on the entry and the person has not confirmed is not held yet (it is still offered: page 2, the case
  // page and the Forms page suggest it, and its boxes wait), but its entry is the party's one entry: every detail typed on it
  // is shown and fills its box from the start (the owner, 28 Dec 2026, top priority: one entry per party).
  const confirmed = named.filter((party) => !NAME_DETAILS.some((detail) => storyMarked(party, detail)));
  const others: Party[] = confirmed.length ? named : [];
  const fromRecord = partyNames(confirmed).others;
  if (fromRecord.length) {
    return build(confirmed.map((party) => ({ name: partyName(party), kind: party.kind ?? null })), "record", others);
  }
  const waiting = named.length ? { list: named } : {};
  if (slot.state === "unsure") return { ...NOBODY, settled: true, ...waiting };
  if (slot.state === "answered" && typeof slot.value === "string" && slot.value.trim()) return { ...build([{ name: slot.value.trim(), kind: null }], "slot"), ...waiting };
  if (olderCopy.trim()) return { ...build([{ name: olderCopy.trim(), kind: null }], "older-copy"), ...waiting };
  return { ...NOBODY, ...waiting };
}

function build(parties: { name: string; kind: PartyKind | null }[], source: HeldOtherParty["source"], list: Party[] = []): HeldOtherParty {
  const names = parties.map((party) => party.name);
  return { settled: false, names, parties, list, words: names.join("; "), together: namesTogether(names), label: OTHER_PARTY_LABEL, held: true, source, aiLabel: otherPartyAiLabel(names.length), described: "" };
}

/**
 * Who a step's papers are served on (round of 10 Dec 2026, Part 3.3): the kinds of the other parties the case holds and
 * whether an address it holds for one is outside Ontario. The card's service lines follow it (nextStepPractical.ts
 * linesAbout): a person is not shown how to serve a corporation, a municipality or someone outside Ontario (T1). A party
 * whose kind is not known counts as either kind. No other party held: null, and every line shows, as before.
 */
export type ServedParties = { kinds: PartyKind[]; outsideOntario: boolean };
export function servedPartiesOf(file: (Pick<CaseFile, "parties" | "otherParty"> & Partial<Pick<CaseFile, "otherPartyDescribed">>) | null | undefined): ServedParties | null {
  const other = otherPartyOf(file);
  if (!other.held) return null;
  const kinds = new Set<PartyKind>();
  for (const party of other.parties) {
    if (party.kind) kinds.add(party.kind);
    else { kinds.add("person"); kinds.add("company"); }
  }
  const outsideOntario = other.list.some((party) => { const province = (party.details.province ?? "").trim(); return Boolean(province) && !isOntario(province); });
  return { kinds: [...kinds], outsideOntario };
}
