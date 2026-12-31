/**
 * THE CASE'S TITLE, FROM THE ONE OWNER OF THE OTHER PARTY (site owner, 31 Dec 2026: "one owner for party details"; every
 * allowed list to zero). "Your case with <names>" from otherPartyOf's answer (caseFile/otherParty.ts), else the court's name.
 * It takes only that answer, never a name in words: the title builder it replaces (caseTitle.ts caseTitleFromIntake) took
 * any string, so a page could title the case from its own copy of the name (the case-file guard's op.caseTitleFromIntake).
 * The words are unchanged.
 */
import { readParties } from "../parties/parties";
import { otherPartyOf, type HeldOtherParty } from "./otherParty";

/** The court's name, the title of a case that names no one. */
export const COURT_NAMES: Record<string, string> = {
  "small-claims": "Small Claims case",
  civil: "Civil case",
  family: "Family case",
};

/** Who the title names: every other party when they fit, else the first (the one rule for every title made from the parties). */
export const titleNamesOf = (other: { names: readonly string[]; together: string }): string => (other.together.length <= 60 ? other.together : other.names[0] ?? "");

/**
 * The title from the owner's answer. `storyWords`: who the story says the other party is ("the landlord"), used only when
 * the case holds no name (Civil and Family: storyLines' "The other party" line, the one "What we have so far" shows).
 */
export function caseTitleOf(other: Pick<HeldOtherParty, "settled" | "names" | "together">, courtPath: string | null | undefined, storyWords = ""): string {
  const named = other.settled ? "" : titleNamesOf(other);
  const who = (named || storyWords).trim().replace(/\s+/g, " ");
  if (who && who.length <= 60) return `Your case with ${who}`;
  return (courtPath && COURT_NAMES[courtPath]) || "Your case";
}

/**
 * The case's title from a saved Parties record ("Your case with <name>"), the name of its first other party; null when the
 * record names no other party, so a save that names no one never takes a good title away. The one rule, read by the
 * server's Parties save (factSave.ts) and by the tab's whole save (intakeCheckpoint.ts), so the title follows the record
 * whichever saves it (the record is the name's home: rule 1, 14 Nov 2026).
 */
export function partiesTitle(raw: unknown, court: string | null | undefined): string | null {
  const record = readParties(raw);
  // The first other party, read from the one owner (caseFile/otherParty.ts) over the record this save writes.
  const other = otherPartyOf({ parties: { list: record?.list ?? [], recorded: true }, otherParty: { state: "not-asked", confirmed: false } });
  // Every other party ("Your case with TEST Mike Doyle and TEST Brightline Renovations"; item 4 of L-1, 27 Dec 2026); the first
  // alone when all of them would not fit the title.
  return other.held ? caseTitleOf(other, court) : null;
}
