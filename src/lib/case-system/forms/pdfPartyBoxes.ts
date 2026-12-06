/**
 * WHICH PARTY A BOX ON AN OFFICIAL PDF IS FOR, AND WHICH DETAIL OF THAT PARTY (site owner, 6 Dec 2026, round 11, rows 86 and
 * 114; places list docs/status/places/fix-side-forms.md).
 *
 * The generated PDF (app/api/generate-form) put the person in every "plaintiff", "claimant" and "applicant" box, and in
 * every generic "name", "address", "phone" and "email" box, whatever side the person was on: a defendant's name landed in
 * the plaintiff's box. It also matched a box by whether the name CONTAINED an alias, so "Defendant address" took the
 * defendant's NAME and "Child name" took the person's. Now a box is read once, into a party and a detail:
 *
 *   - "bringing": the box of the party that starts the case (plaintiff, applicant, moving party);
 *   - "responding": the box of the party that answers it (defendant, respondent);
 *   - "yours": a box that says "your" or is a bare "name", "address", "phone", "email": the person's own, whichever side;
 *   - "other": "other party": the other side's, whichever side the person is on.
 *
 * `partyBoxValue` then takes the person's details for the box of the person's own side and the other party's details for the
 * other side's box, from the side the case file holds (caseFile.ts knownSideOf, the one owner's order). With the side
 * unknown a plaintiff or defendant box gets nothing (the route does not generate at all then).
 *
 * Pure. States no law.
 */
import type { Side } from "../caseFile/side";
import { sideWordsOf } from "../caseFile/sideWords";

export type BoxParty = "bringing" | "responding" | "yours" | "other";
export type BoxDetail = "Name" | "Address" | "Phone" | "Email";

const normal = (value: unknown) => String(value ?? "").toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]/g, "");

// The court's own words for each side come from sideWordsOf (the one place); the other labels a form uses for a party are added.
const civilWords = sideWordsOf("civil");
const familyWords = sideWordsOf("family");
const BRINGING = [civilWords.starts, familyWords.starts, "movingparty"].map((word) => normal(word));
const RESPONDING = [civilWords.responds, familyWords.responds].map((word) => normal(word));
const OTHER = ["otherparty", "opposingparty"];
/** A bare "address" or "phone" box that is plainly another person's or place's detail is not the person's own. */
const NOT_THE_PERSON = ["court", "lawyer", "representative", "witness", "child", "employer"];
const GENERIC_NAME = new Set(["name", "fullname", "yourname", "yourfullname", "legalname"]);

/** The party and the detail a box is for, or null when it names no party detail (a court, an amount, a date, the facts). */
export function partyBoxOf(fieldName: string): { party: BoxParty; detail: BoxDetail } | null {
  const key = normal(fieldName);
  if (!key) return null;
  const bringing = BRINGING.some((word) => key.includes(word));
  const responding = RESPONDING.some((word) => key.includes(word));
  const other = OTHER.some((word) => key.includes(word));
  // A box that names two sides ("applicant and respondent") is not one party's box.
  if (Number(bringing) + Number(responding) + Number(other) > 1) return null;
  const party: BoxParty | null = bringing ? "bringing" : responding ? "responding" : other ? "other" : null;
  const detail: BoxDetail | null = key.includes("email") ? "Email" : key.includes("phone") ? "Phone" : key.includes("address") ? "Address" : null;
  if (party) return { party, detail: detail ?? "Name" };
  // No party named: the person's own details, only for a box that is plainly a detail of the person ("your ..." or bare).
  if (detail && !NOT_THE_PERSON.some((word) => key.includes(word))) return { party: "yours", detail };
  if (GENERIC_NAME.has(key)) return { party: "yours", detail: "Name" };
  return null;
}

/** One party's details, as the form takes them. */
export type PartyDetails = Record<BoxDetail, string>;

/**
 * The value for a box: the person's details when the box is the person's own side (or "yours"), the other party's when it is
 * the other side's (or "other"). `side` is the case file's side, or null when not known: then a plaintiff or defendant box is
 * left empty, and a "yours" / "other" box still takes its own party (those name no side).
 */
export function partyBoxValue(box: { party: BoxParty; detail: BoxDetail }, side: Side | null, person: PartyDetails, other: PartyDetails): string {
  if (box.party === "yours") return person[box.detail];
  if (box.party === "other") return other[box.detail];
  if (!side) return "";
  const personsBox: BoxParty = side === "bringing" ? "bringing" : "responding";
  return box.party === personsBox ? person[box.detail] : other[box.detail];
}
