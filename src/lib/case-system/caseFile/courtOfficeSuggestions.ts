/**
 * THE COURT OFFICES PAGE 1 SUGGESTS TO THE PERSON BRINGING A SMALL CLAIMS CASE (round of 10 Dec 2026, Part 4.6; site owner,
 * 13 Dec 2026, option A, with both bases of r. 6.01 (1) suggested; places list docs/status/places/fix-court-office-to-file.md).
 *
 * Two bases, each labelled on the page:
 *  - "happened": the office for where the problem happened (r. 6.01 (1) (a) (i)), from the checked reading's whereHappened;
 *  - "otherParty": the office for where the person being sued, or any one of them, lives or does business ((a) (ii)): the
 *    city the parties record holds for each other party (what the person gave), else the reading's otherPartyCity, else,
 *    when the reading describes the other side as the person's neighbour, the person's own city (heldLocation).
 * Each is shown "not yet confirmed": nothing here is saved, and the person chooses (rule 4). When both give the same office
 * it is one suggestion with both labels. The person's own city is never suggested because they live there. A city with no
 * Small Claims office of its own is never matched to a guessed one: it is returned in `noOffice`, and the page points to
 * the list and to (b).
 *
 * Read only through the owners: storyReadOf (the story, checked), otherPartyOf (the parties record), heldLocation, and
 * courtCity.ts (the offices). No story pattern of its own. Pure. States no law.
 */
import { smallClaimsOfficeOf, type SmallClaimsOffice } from "./courtCity";
import { heldLocation, type CaseFile } from "./caseFile";
import { otherPartyOf } from "./otherParty";
import { storyReadOf } from "../flow/storyStated";
import { withoutOntario } from "../parties/province";

export type CourtOfficeBasis = "happened" | "otherParty";
/** Where a suggestion's city came from: the story (the checked reading) or the address the person gave for the other party. */
export type CourtOfficeFrom = "story" | "parties";
export type CourtOfficeReason = { basis: CourtOfficeBasis; from: CourtOfficeFrom };
export type CourtOfficeSuggestion = { office: SmallClaimsOffice; reasons: CourtOfficeReason[] };
export type CourtOfficeSuggestions = { offices: CourtOfficeSuggestion[]; noOffice: (CourtOfficeReason & { city: string })[] };

/** The reading's words for the other side, when the story gives no name, that say they are the person's neighbour. */
const NEIGHBOUR = /\bneighbou?rs?\b|\bnext door\b/i;

/** A place as written, without a trailing province ("Stoney Creek, Ontario" -> "Stoney Creek"). */
const placeOf = (words: string) => withoutOntario(words.trim().replace(/[.,;:]+$/, ""));

function cityOfRead(file: CaseFile, fact: "whereHappened" | "otherPartyCity"): string {
  const value = storyReadOf(file)?.[fact]?.value;
  return typeof value === "string" ? placeOf(value) : "";
}

export function courtOfficeSuggestions(file: CaseFile | null | undefined): CourtOfficeSuggestions {
  const found: (CourtOfficeReason & { city: string })[] = [];
  if (!file) return { offices: [], noOffice: [] };
  const happened = cityOfRead(file, "whereHappened");
  if (happened) found.push({ basis: "happened", from: "story", city: happened });
  // Each other party's own city, as the person gave it (any one of them is a basis).
  const given = otherPartyOf(file).list.map((party) => placeOf(party.details.city ?? "")).filter(Boolean);
  if (given.length) for (const city of given) found.push({ basis: "otherParty", from: "parties", city });
  else {
    const read = cityOfRead(file, "otherPartyCity");
    const neighbour = !read && NEIGHBOUR.test(file.otherPartyDescribed?.value ?? "") ? heldLocation(file)?.city?.trim() ?? "" : "";
    if (read || neighbour) found.push({ basis: "otherParty", from: "story", city: read || neighbour });
  }
  const offices: CourtOfficeSuggestion[] = [];
  const noOffice: CourtOfficeSuggestions["noOffice"] = [];
  for (const { city, ...reason } of found) {
    // Only a whole city name that is an office's own city: "Stoney Creek" is not Hamilton's, and "North York" not Toronto's.
    const office = smallClaimsOfficeOf(city);
    if (!office) {
      if (!noOffice.some((item) => item.city.toLowerCase() === city.toLowerCase() && item.basis === reason.basis)) noOffice.push({ city, ...reason });
      continue;
    }
    const same = offices.find((item) => item.office.slug === office.slug);
    if (!same) offices.push({ office, reasons: [reason] });
    else if (!same.reasons.some((item) => item.basis === reason.basis)) same.reasons.push(reason);
  }
  return { offices, noOffice };
}
