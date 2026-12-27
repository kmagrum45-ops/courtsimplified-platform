/**
 * The name a case is listed under: who it is with, in the user's own words.
 *
 * WHY (2026-10-04). Cases were titled with the first 80 characters of the
 * engine's summary, so the case page and the case list read "Current case
 * status: Responding to a case. Case story I was served a plaintiff" (page
 * walkthrough). A title should tell the user which case this is at a glance;
 * the other party's name does that, and it is something they typed.
 */
import { readParties } from "./parties/parties";
import { otherPartyOf } from "./caseFile/otherParty";

const COURT_NAMES: Record<string, string> = {
  "small-claims": "Small Claims case",
  civil: "Civil case",
  family: "Family case",
};

/** A stored title that is really engine output (or the placeholder), not a name. */
export function isGeneratedTitle(title: string | null | undefined): boolean {
  const value = (title || "").trim();
  return (
    !value ||
    /^(new|untitled) courtsimplified case$/i.test(value) ||
    // The placeholder a case row is created with (intakeCheckpoint.ts createCheckpointCase), never a title of the person's:
    // the dashboard said "Unfinished intake" while the review was open (Chrome milestone test of #550, S8).
    /^unfinished intake$/i.test(value) ||
    /^current case status:/i.test(value) ||
    /\bcase story\b/i.test(value) ||
    // Made from who the case is with (below), so made again from the case file each time: a stored "Small Claims case"
    // stayed after the name was given (Chrome check of #544 on 9b960f7, F15).
    Object.values(COURT_NAMES).some((name) => name.toLowerCase() === value.toLowerCase()) ||
    /^your case(?: with .+)?$/i.test(value) ||
    value.length > 70
  );
}

export function caseTitleFromIntake(otherParty: unknown, courtPath: string | null | undefined): string {
  const other = typeof otherParty === "string" ? otherParty.trim().replace(/\s+/g, " ") : "";
  if (other && other.length <= 60) return `Your case with ${other}`;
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
  return other.held ? caseTitleFromIntake(titleNamesOf(other), court) : null;
}

/** Who the title names: every other party when they fit, else the first (the one rule for every title made from the parties). */
export const titleNamesOf = (other: { names: readonly string[]; together: string }): string => (other.together.length <= 60 ? other.together : other.names[0] ?? "");
