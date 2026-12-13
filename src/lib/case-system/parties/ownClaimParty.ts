/**
 * THE SOMEONE ELSE FROM THE STORY (round of 10 Dec 2026, Part 3.7; site owner, 11 Dec 2026): the person or company the
 * person being sued's own claim may be against, as the checked AI reading read it from their story (readingStated.ts
 * ownClaimParty; T2: "Stoneline Concrete Ltd."), through the one owner of what the story states
 * (flow/storyStated.ts storyReadOf), as readOtherPartyAddress reads the other side's address.
 *
 * The one reader of that fact. Only offered (app/builder/_flow/OwnClaimPartyBoxes.tsx), "from your story, not yet
 * confirmed", never saved or put in a form box until the person says Yes (check 21): form10A.ts ownClaimPartyOf reads only
 * the saved answers. No model is called here. States no law.
 */
import { knownSideOf, storyOfFile, type CaseFile } from "../caseFile/caseFile";
import { otherPartyOf } from "../caseFile/otherParty";
import { readingOfSections, storyReadOf, withStoryStated } from "../flow/storyStated";
import { OWN_CLAIM_PARTY_ID } from "../forms/maps/form10A";
import { isCompanyName, type PartyKind } from "./parties";

export type OwnClaimPartyOffer = {
  /** The name as the story writes it. */
  name: string;
  kind: PartyKind;
  /** What Yes saves: the answers under OWN_CLAIM_PARTY_ID (the kind, and the company's name or the person's first and last name). */
  answers: Record<string, string>;
  quote: string;
};

const same = (one: string, two: string) => one.trim().toLowerCase().replace(/[.,]+$/, "") === two.trim().toLowerCase().replace(/[.,]+$/, "");

/**
 * The name to offer, or null: signed in only (like the other side's name), only for the person being sued, only while no
 * name is held for the someone else, and never the other side's own name (the parties record's, or the reading's).
 */
export function ownClaimPartyFromStory(file: CaseFile | null | undefined, sections: Record<string, unknown> | undefined, signedIn: boolean): OwnClaimPartyOffer | null {
  if (!file || !signedIn || knownSideOf(file) !== "responding") return null;
  const answers = file.answers ?? {};
  if (["companyName", "lastName", "firstName", "fullName"].some((detail) => (answers[`${OWN_CLAIM_PARTY_ID}${detail}`] ?? "").trim())) return null;
  const story = storyOfFile(file);
  const read = storyReadOf(withStoryStated(file, { story, reading: readingOfSections(sections, story), signedIn }));
  const entry = read.ownClaimParty;
  const name = entry && typeof entry.value === "string" ? entry.value.trim() : "";
  if (!name) return null;
  const otherSide = [...otherPartyOf(file).names, ...(typeof read.otherParty?.value === "string" ? [read.otherParty.value] : [])];
  if (otherSide.some((other) => same(other, name))) return null;
  const kind: PartyKind = isCompanyName(name) ? "company" : "person";
  const parts = name.split(/\s+/);
  // A person's whole name is split at its last space, as parties.ts withNameParts splits one; a one-word name is a last name
  // ("Stoneline" alone could be either: the person sees it and can change it).
  const names: Record<string, string> = kind === "company" ? { companyName: name } : parts.length < 2 ? { lastName: name } : { firstName: parts.slice(0, -1).join(" "), lastName: parts[parts.length - 1] };
  return {
    name,
    kind,
    answers: { [`${OWN_CLAIM_PARTY_ID}kind`]: kind, ...Object.fromEntries(Object.entries(names).map(([detail, value]) => [`${OWN_CLAIM_PARTY_ID}${detail}`, value])) },
    quote: entry!.quote,
  };
}
