/**
 * THE SOMEONE ELSE FROM THE STORY (round of 10 Dec 2026, Part 3.7; site owner, 11 Dec 2026): the person or company the
 * person being sued's own claim may be against, as the checked AI reading read it from their story (readingStated.ts
 * ownClaimParty; T2: "Stoneline Concrete Ltd."), through the one owner of what the story states
 * (flow/storyStated.ts storyReadOf), as readPartyDetails reads the party details.
 *
 * The one reader of that fact. Only offered (app/builder/_flow/OwnClaimPartyBoxes.tsx), "from your story, not yet
 * confirmed", never saved or put in a form box until the person says Yes (check 21): form10A.ts ownClaimPartyOf reads only
 * the saved answers. No model is called here. States no law.
 */
import { knownSideOf, storyOfFile, type CaseFile } from "../caseFile/caseFile";
import { otherPartyOf, servedPartiesOf, type ServedParties } from "../caseFile/otherParty";
import { readingOfSections, storyReadOf, withStoryStated } from "../flow/storyStated";
import { againstOfFile, OWN_CLAIM_PARTY_ID, type OwnClaimAgainst } from "../forms/maps/form10A";
import { isCompanyName, type PartyKind } from "./parties";
import { isOntario, provinceCode } from "./province";

export type OwnClaimPartyOffer = {
  /** The name as the story writes it. */
  name: string;
  /** Shown with the name in the offer, so Yes confirms both (CLAUDE.md s. 4). */
  kind: PartyKind;
  /** What Yes saves: the answers under OWN_CLAIM_PARTY_ID (the kind, and the company's name or the person's first and last name). */
  answers: Record<string, string>;
  quote: string;
  /**
   * The shared offer's key, where its No and Not sure are kept (offerChoice.ts isOfferKey: ASCII letters, digits and a few
   * marks only). The name in letters and digits: "O'Brien & Sons Ltée" was refused as a key, so No was never saved and the
   * offer came back after a reload (review of 13 Dec 2026).
   */
  offerKey: string;
};

/** A name's words to compare: lower case, letters and digits only, a company's ending left out ("Ltd.", "Limited", "Inc."). */
const ENDINGS = new Set(["ltd", "limited", "inc", "incorporated", "corp", "corporation", "co", "company", "ltee", "ltée"]);
const wordsOf = (name: string) => name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").split(/[^a-z0-9]+/).filter((word) => word && !ENDINGS.has(word));
/**
 * Whether two names are the same party: the same words, or every word of one in the other ("Stoneline" and "Stoneline
 * Concrete Ltd."; "Grace Whitfield" and "Grace Anne Whitfield"). Read only to keep the other side's own name from being
 * offered as the someone else.
 */
const same = (one: string, two: string) => {
  const [a, b] = [wordsOf(one), wordsOf(two)];
  if (!a.length || !b.length) return false;
  const [shorter, longer] = a.length <= b.length ? [a, new Set(b)] : [b, new Set(a)];
  return shorter.every((word) => longer.has(word));
};
/** The same comparison, for the other-party owner (otherPartySuggestion.ts namedOtherParty), which never offers the someone else. */
export const sameParty = same;

/** The someone else's name as saved on page 1 (the answers under OWN_CLAIM_PARTY_ID), or null. */
export function heldOwnClaimPartyName(file: CaseFile): string | null {
  const answers = file.answers ?? {};
  const one = (detail: string) => (answers[`${OWN_CLAIM_PARTY_ID}${detail}`] ?? "").trim();
  return one("companyName") || one("fullName") || [one("firstName"), one("lastName")].filter(Boolean).join(" ") || null;
}
/**
 * The someone else's address, phone and email as saved on page 1 (the answers under OWN_CLAIM_PARTY_ID, typed in
 * OwnClaimPartyBoxes.tsx), each "" when not saved: the case file lists them (owner's round of 18 Dec 2026, E7: "Stoneline's
 * details"), as Form 10A fills them (form10A.ts ownClaimPartyOf).
 */
export function heldOwnClaimPartyDetails(file: CaseFile): { street: string; city: string; province: string; postalCode: string; phone: string; email: string } {
  const answers = file.answers ?? {};
  const one = (detail: string) => (answers[`${OWN_CLAIM_PARTY_ID}${detail}`] ?? "").trim();
  return { street: one("street"), city: one("city"), province: provinceCode(one("province")), postalCode: one("postalCode"), phone: one("phone"), email: one("email") };
}

/**
 * WHOM THE PERSON'S OWN CLAIM IS AGAINST, NAMED (owner's round of 15 Dec 2026, E7): the one reader every screen names the
 * party from ("A claim of your own against TEST Stoneline Concrete Ltd.", "Who your own claim is against: ...", "If ...
 * disputes your own claim"), and the parties the claim is served on, whose kind picks the service lines (r. 10.02: "served
 * ... on every person against whom it is made"; a company: the corporation lines). From the saved answers only: the person
 * suing (the other side, otherPartyOf), the someone else saved on page 1, or both. Not answered: null. `name` is "" when
 * no name is held for it; `served` is null when a party's kind is not known (every service line is shown).
 */
export type OwnClaimAgainstView = { against: OwnClaimAgainst; name: string; served: ServedParties | null };
export function ownClaimAgainstOf(file: CaseFile | null | undefined): OwnClaimAgainstView | null {
  const against = againstOfFile(file);
  if (!file || !against) return null;
  const other = otherPartyOf(file);
  const someone = heldOwnClaimPartyName(file);
  const answers = file.answers ?? {};
  const someoneKind: PartyKind = answers[`${OWN_CLAIM_PARTY_ID}kind`] === "company" || ((answers[`${OWN_CLAIM_PARTY_ID}companyName`] ?? "").trim() && !(answers[`${OWN_CLAIM_PARTY_ID}lastName`] ?? "").trim()) ? "company" : "person";
  const someoneProvince = (answers[`${OWN_CLAIM_PARTY_ID}province`] ?? "").trim();
  const someoneServed: ServedParties | null = someone ? { kinds: [someoneKind], outsideOntario: Boolean(someoneProvince) && !isOntario(someoneProvince) } : null;
  const otherName = other.held ? other.words : "";
  const otherServed = servedPartiesOf(file);
  if (against === "other-party") return { against, name: otherName, served: otherServed };
  if (against === "someone-else") return { against, name: someone ?? "", served: someoneServed };
  const served = otherServed && someoneServed ? { kinds: [...new Set([...otherServed.kinds, ...someoneServed.kinds])], outsideOntario: otherServed.outsideOntario || someoneServed.outsideOntario } : null;
  return { against, name: otherName && someone ? `${otherName} and ${someone}` : "", served };
}
export const ownClaimPartyOfferKey = (name: string) => `ownClaimParty:${wordsOf(name).join("-").slice(0, 150) || "name"}`;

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
  // A person's whole name is split at its last space, and a one-word name is a first name, as parties.ts withNameParts
  // does. The kind is shown with the name ("(a person)"), so a business name with no ending is a No away from being right.
  const names: Record<string, string> = kind === "company" ? { companyName: name } : parts.length < 2 ? { firstName: name } : { firstName: parts.slice(0, -1).join(" "), lastName: parts[parts.length - 1] };
  return {
    name,
    kind,
    answers: { [`${OWN_CLAIM_PARTY_ID}kind`]: kind, ...Object.fromEntries(Object.entries(names).map(([detail, value]) => [`${OWN_CLAIM_PARTY_ID}${detail}`, value])) },
    quote: entry!.quote,
    offerKey: ownClaimPartyOfferKey(name),
  };
}
