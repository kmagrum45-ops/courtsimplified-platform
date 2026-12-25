/**
 * FORM 10A, DEFENDANT'S CLAIM (Small Claims Court, Aug. 1, 2022; effective Jan. 30, 2023): every box of the official
 * PDF and the fact that fills it (26 Nov 2026; the same method as Forms 7A and 9A). The box names are the PDF's own
 * (docs/sources/forms/scr-10a-aug22-fil-en.pdf, read with pdf.js; test:form-maps checks every one has an entry here).
 *
 * The form's own words name its two parties "Plaintiff by Defendant's Claim" (the person making this claim: the person,
 * a defendant in the case) and "Defendant by Defendant's Claim". The boxes are named "- Plaintiff" and "- Defendant".
 *
 * Site owner, 26 Nov 2026:
 *   - The "Plaintiff" boxes are the person's own details, filled only when the case record says the person is the
 *     defendant. Whether anyone else on their side joins the claim is not held, so the Form 1A tick stays blank.
 *   - The "Defendant" boxes stay blank unless the record says who the claim is against. (7 Dec 2026, a3's finding: they
 *     held the case's other party. Replaced by the owner's decision of 11 Dec 2026, below.)
 *   - The claim number is the case's, from its one owner (round B2, 15 Dec 2026; the clerk gives a defendant's claim the
 *     plaintiff's claim's court file number), blank with its reason while the record holds none. The court office is the
 *     case's, from its one owner (round B1, 15 Dec 2026), blank with its reason only while the record holds none.
 * Site owner, 11 Dec 2026 (replaces 7 Dec, a3): the "Defendant by Defendant's Claim" boxes are filled from whom the person
 * says their own claim is against (sc-own-claim-against): the person suing them (the case's other party, from
 * caseFile/otherParty.ts), or someone else they name, a person or a company (ownClaimPartyOf: the name and address are
 * Lane A's question, Part 3.7, proposed in docs/forms/facts-needed.md). Until they say, the boxes stay blank with "Whom
 * your own claim is against is not answered yet." "Both" puts the person suing them in the boxes; the other goes on Form 1A
 * by hand.
 * Site owner, 1 Dec 2026 (correction to decision 2): the person's own claim's amount and what it is for are asked once
 * after their yes (sc-own-claim-amount, sc-own-claim-for), and fill the amount and reasons boxes, as typed.
 *
 * Boxes that are not what they look like: "Additonal pages are attached because more room was needed" (sic) is a text
 * box 8 points square, not a check box; "Claim Number, page 1", "Name of Small Claims Court" and "Address of Small Claims
 * Court" each appear twice on page 1 under one name (one entry here); "Province - Paintiff" (sic) is the PDF's own name.
 *
 * The words beside each blank box are in copy/formBoxCopy.ts, by id. Pure. States no law.
 */
import { respondsToTheCase } from "../../caseFile/caseFile";
import { otherPartyOf } from "../../caseFile/otherParty";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import type { BoxEntry, FormMapDefinition, FormContext } from "../formMap";
import { blank, claimNumberBox, courtOfficeDetailBoxes, courtOfficeNameBox, interestBoxes, needsWording, underEighteenBox } from "../mapHelpers";
import { partyBoxes, type PartyBoxNames } from "../partyBoxes";
import { withSections } from "./boxSections";
import { PARTY_DETAILS, type Party, type PartyDetail } from "../../parties/parties";
import { QUESTION_BANK } from "../../intake/questionBank";
import { splitToBoxes } from "../textFit";
import { formatAmountForForm } from "../../format/recordedAmount";
import { provinceCode } from "../../parties/province";

const PDF_FILE = "docs/sources/forms/scr-10a-aug22-fil-en.pdf";

/** The person's details go in only when the record says the person is the defendant (as on Form 9A). */
const notTheDefendant = (ctx: FormContext): string | null => (respondsToTheCase(ctx.file) ? null : FORM_BOX_WHY.onlyWhenYouAreTheDefendant);
/** Each entry, blank as well when the person is not the defendant (a box's own blankWhen, a company's first name, still applies). */
const onlyForTheDefendant = (entries: Record<string, BoxEntry>): Record<string, BoxEntry> =>
  Object.fromEntries(Object.entries(entries).map(([box, entry]) => [box, entry.kind === "fill" ? { ...entry, blankWhen: (ctx: FormContext) => notTheDefendant(ctx) ?? entry.blankWhen?.(ctx) ?? null } : entry]));

const person = (ctx: FormContext) => ctx.defendants[0];

const AGAINST_WHOM = "who the defendant's claim is against (the plaintiff, or another person), and that party's details";
const OTHERS_ON_SIDE = "whether anyone else on the person's side makes the defendant's claim with them";
const OWN_REASONS = "the reasons for the person's own claim against the other party, in their own words (what happened, where, when), held apart from their defence";
const OWN_AMOUNT = "the principal amount of the person's own claim";

/** The person's own claim, as they answered it (the Questions page's own-claim questions, held by id). */
const ownAnswer = (ctx: FormContext, id: "sc-own-claim-amount" | "sc-own-claim-for"): string => (ctx.file.answers?.[id] ?? "").trim();
const REASON_BOXES = ["Reasons for claims and details. What happened? Where? When?", "Reasons for claims and details. What happened? Where? When? (Continued)"];
const ownReasons = (ctx: FormContext) => splitToBoxes(PDF_FILE, REASON_BOXES, ownAnswer(ctx, "sc-own-claim-for"));
const claimNumber = claimNumberBox();
const signedOnTheDay = blank(FORM_BOX_WHY.writtenOnTheDay);

/**
 * Whom the person's own claim is against: their answer to the question bank's sc-own-claim-against (questionBank.ts), read as the question's own choice, in its order: the first is the case's other party, the second
 * someone else, the third both. Matched to the choice's words exactly (case aside), never to role words of the map's own
 * (test:side-one-owner). Not answered, "I'm not sure" or any other words: null.
 */
export type OwnClaimAgainst = "other-party" | "someone-else" | "both";
const OWN_CLAIM_CHOICES: readonly OwnClaimAgainst[] = ["other-party", "someone-else", "both"];
const ownClaimChoices = (): readonly string[] => QUESTION_BANK.find((question) => question.id === "sc-own-claim-against")?.choices ?? [];
/** The question bank's words for one answer (tests and samples write an answer this way, so a change of wording is no failure). */
export const ownClaimChoice = (which: OwnClaimAgainst): string => ownClaimChoices()[OWN_CLAIM_CHOICES.indexOf(which)] ?? "";
export function againstOf(ctx: FormContext): OwnClaimAgainst | null {
  return againstOfFile(ctx.file);
}
/** The same answer read from the case file itself (parties/ownClaimParty.ts ownClaimAgainstOf: every screen names the party from it). */
export function againstOfFile(file: { answers?: Record<string, string> } | null | undefined): OwnClaimAgainst | null {
  const words = (file?.answers?.["sc-own-claim-against"] ?? "").trim().toLowerCase();
  const index = words ? ownClaimChoices().findIndex((choice) => choice.trim().toLowerCase() === words) : -1;
  return OWN_CLAIM_CHOICES[index] ?? null;
}

/**
 * The person or company the claim is against, when it is someone else. Not held by the record yet: Lane A builds the
 * question (Part 3.7). Read from the answer ids proposed in docs/forms/facts-needed.md (Form 10A): "sc-own-claim-against:kind"
 * ("person" or "company") and one per party detail ("sc-own-claim-against:companyName", ":lastName", ":street", ...). This
 * is the one place to change if Lane A names them differently.
 */
export const OWN_CLAIM_PARTY_ID = "sc-own-claim-against:";
export function ownClaimPartyOf(ctx: FormContext): Party | undefined {
  const answers = ctx.file.answers ?? {};
  const details: Partial<Record<PartyDetail, string>> = {};
  for (const key of PARTY_DETAILS) {
    const value = (answers[`${OWN_CLAIM_PARTY_ID}${key}`] ?? "").trim();
    if (value) details[key] = key === "province" ? provinceCode(value) : value;
  }
  if (!details.companyName && !details.lastName && !details.fullName) return undefined;
  const kind = answers[`${OWN_CLAIM_PARTY_ID}kind`] === "company" || (details.companyName && !details.lastName) ? "company" : "person";
  return { id: "own-claim-against", side: "other", kind, details, unsure: [] };
}

const notAnswered = (ctx: FormContext): string | null => (againstOf(ctx) ? null : FORM_BOX_WHY.ownClaimAgainstNotAnswered);
/** More than one party the claim is against: "Both", or the person suing them is more than one party (which of them is not held). */
const moreThanOneAgainst = (ctx: FormContext): string | null =>
  againstOf(ctx) === "both" ? FORM_BOX_WHY.ownClaimAlsoAgainstAnother : againstOf(ctx) === "other-party" && otherPartyOf(ctx.file).list.length > 1 ? FORM_BOX_WHY.fillByHand : null;

const DEFENDANT_NAMES: PartyBoxNames = {
  lastOrCompany: "Last name, or name of company - Defendant", first: "First name - Defendant", second: "Second name - Defendant", alsoKnownAs: "Also known as - Defendant",
  street: "Address (street number, apt., unit) - Defendant", city: "City/Town - Defendant", province: "Province - Defendant", phone: "Phone Number - Defendant", postalCode: "Postal code - Defendant", email: "Email address - Defendant",
  repName: "Defendant's Representative", repLso: "Defendant's Representative's Law Society of Ontario Number", repStreet: "Address (street number, apt., unit) - Defendant's Representative", repCity: "City/Town - Defendant's Representative",
  repProvince: "Province - Defendant's Representative", repPhone: "Phone number - Defendant's Representative", repPostalCode: "Postal code - Defendant's Representative", repEmail: "Email address - Defendant's Representative",
};
const SUED_ME = partyBoxes(DEFENDANT_NAMES, (ctx) => otherPartyOf(ctx.file).list[0], "plaintiffs[0]", "that party", false);
const NAMED = partyBoxes(DEFENDANT_NAMES, ownClaimPartyOf, "ownClaim.party", "that party", false);
/**
 * The 18 "Defendant by Defendant's Claim" boxes (site owner, 11 Dec 2026). Blank when the person is not the defendant, or
 * has not said whom the claim is against. The person suing them, or "Both": the case's other party. Someone else: the
 * party they name; not named yet, every box says to fill it in by hand; named, a detail not given says the same.
 */
const DEFENDANT_BOXES: Record<string, BoxEntry> = Object.fromEntries(Object.entries(SUED_ME).map(([box, suedMe]) => {
  const named = NAMED[box];
  if (suedMe.kind !== "fill" || named?.kind !== "fill") return [box, suedMe];
  const isNamed = (ctx: FormContext) => againstOf(ctx) === "someone-else";
  const namedReason = (ctx: FormContext): string | null => {
    if (!ownClaimPartyOf(ctx)) return FORM_BOX_WHY.ownClaimPartyNotHeld;
    const own = named.blankWhen?.(ctx);
    if (own) return own;
    return named.optional || named.read(ctx) ? null : FORM_BOX_WHY.fillByHand;
  };
  const entry: BoxEntry = {
    ...suedMe,
    fact: `${suedMe.fact} | ${named.fact}`,
    read: (ctx) => (isNamed(ctx) ? named.read(ctx) : suedMe.read(ctx)),
    blankWhen: (ctx) => notTheDefendant(ctx) ?? notAnswered(ctx) ?? (isNamed(ctx) ? namedReason(ctx) : suedMe.blankWhen?.(ctx) ?? null),
  };
  return [box, entry];
}));
/** Their names, for test:form-maps. */
export const FORM_10A_DEFENDANT_BOXES: readonly string[] = Object.keys(DEFENDANT_BOXES);

export const FORM_10A: FormMapDefinition = {
  id: "small-claims/10A",
  court: "small-claims",
  number: "10A",
  title: "Defendant's Claim",
  // No "Needs review" note (site owner, round of 18 Dec 2026, C1: "When Form 10A's labels are clean, remove its "Needs
  // review" banner"; the labels were corrected and spell-checked in #885).
  pdf: {
    file: PDF_FILE,
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/10a/scr-10a-aug22-fil-en.pdf",
    sha256: "246e6d4a398f36302a80254078e6d8245cfa0e6bed1ba40aae016c15f5437f87",
    fetched: "2026-11-26",
  },
  // The two year boxes on page 3 by the line printed beside each (owner, round of 18 Dec 2026, C1: "year (yy) 2"), so they
  // read "year (yy) - Prepared on" and "year (yy) - Issued on" (forms/boxLabel.ts).
  boxes: withSections({ "year (yy)": "Prepared on", "year (yy) 2": "Issued on" }, {
    // ---- Page 1: the court and the parties
    "Claim Number, page 1": claimNumber,
    // The case's court office from its one owner (caseFile/courtCity.ts courtOfficeOf), as on every Small Claims form: for
    // the person being sued, the office on the claim they were served (site owner, 15 Dec 2026, round B1: T2's 10A was blank
    // while her 13A filled London).
    "Name of Small Claims Court": courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotHeld),
    ...courtOfficeDetailBoxes("Address of Small Claims Court", "Phone number of Small Claims Court", FORM_BOX_WHY.courtOfficeNotHeld),
    "Additional plaintiff(s) listed on attached Form 1A": blank(FORM_BOX_WHY.othersOnYourSideNotHeld, OTHERS_ON_SIDE),
    "Plaintiff under 18 years of age": underEighteenBox(person, "defendants[0]"),
    ...onlyForTheDefendant(partyBoxes({
      lastOrCompany: "Last name, or name of company - Plaintiff", first: "First name - Plaintiff", second: "Second name - Plaintiff", alsoKnownAs: "Also known as - Plaintiff",
      street: "Address (street number, apt., unit) - Plaintiff", city: "City/Town - Plaintiff", province: "Province - Paintiff", phone: "Phone number - Plaintiff", postalCode: "Postal code  - Plaintiff", email: "Email address  - Plaintiff",
      repName: "Plaintiff's Representative", repLso: "Plaintiff's Representative's Law Society Of Ontraio Number", repStreet: "Address (street number, apt., unit) - Plaintiff's Representative", repCity: "City/Town - Plaintiff's Representative", repProvince: "Province - Plaintiff's Representative", repPhone: "Phone number -  Plaintiff's Representative", repPostalCode: "Postal code  -  Plaintiff's Representative", repEmail: "Email address  - Plaintiff's Representative",
    }, person, "defendants[0]", "the defendant", true)),
    "Additional defendant(s) listed on attached Form 1A": {
      kind: "fill", fact: `answers["sc-own-claim-against"] (${AGAINST_WHOM}): more than one party`,
      read: (ctx) => (moreThanOneAgainst(ctx) ? null : false), missing: { what: "", addAt: "amount" },
      blankWhen: (ctx) => notTheDefendant(ctx) ?? notAnswered(ctx) ?? moreThanOneAgainst(ctx),
    },
    // The Defendant by Defendant's Claim as DEFENDANT_BOXES picks it: the party named when it is someone else, else the party suing them.
    "Defendant under 18 years of age": underEighteenBox((ctx) => (againstOf(ctx) === "someone-else" ? ownClaimPartyOf(ctx) : otherPartyOf(ctx.file).list[0]), "ownClaim.party"),
    // The Defendant by Defendant's Claim: whom the person says their own claim is against (site owner, 11 Dec 2026; DEFENDANT_BOXES above).
    ...DEFENDANT_BOXES,

    // ---- Pages 2 and 3: the reasons for the person's own claim (not their defence: the record holds no such words yet)
    "Claim number, page 2": claimNumber,
    "Reasons for claims and details. What happened? Where? When?": { kind: "fill", fact: `answers["sc-own-claim-for"] (${OWN_REASONS})`, read: (ctx) => (ownAnswer(ctx, "sc-own-claim-for") ? ownReasons(ctx)[0] : null), missing: { what: "what your own claim is for", addAt: "amount" }, blankWhen: notTheDefendant },
    "Claim number, page 3": claimNumber,
    "Reasons for claims and details. What happened? Where? When? (Continued)": { kind: "fill", fact: `answers["sc-own-claim-for"], continued`, read: (ctx) => ownReasons(ctx)[1] || null, missing: { what: "", addAt: "amount" }, optional: true, blankWhen: notTheDefendant },
    "Additonal pages are attached because more room was needed": blank(FORM_BOX_WHY.pagesAttachedByHand),

    // ---- Page 3: how much, interest, dates and signatures
    "Principal amount claimed (in dollars)": { kind: "fill", fact: `answers["sc-own-claim-amount"] (${OWN_AMOUNT})`, read: (ctx) => (ownAnswer(ctx, "sc-own-claim-amount") ? formatAmountForForm(ownAnswer(ctx, "sc-own-claim-amount")).replace(/^\$/, "") : null), missing: { what: "the amount of your own claim", addAt: "amount" }, blankWhen: notTheDefendant },
    // The interest boxes, one owner for Forms 7A and 10A (mapHelpers.ts interestBoxes): the interest the person claims on
    // their own claim, from the confirmed record only, and only when the person is the defendant.
    ...interestBoxes({ from: "Date", cja: "the Courts of Justice Act", agreement: "an agreement at the rate of", rate: "percent" }, notTheDefendant),
    "Prepared on date (day and month)": signedOnTheDay,
    "year (yy)": signedOnTheDay,
    "Signature of plaintiff or representative": blank(FORM_BOX_WHY.signedByHand),
    "Issued on date (day and month)": blank(FORM_BOX_WHY.forTheCourtOffice),
    "year (yy) 2": blank(FORM_BOX_WHY.forTheCourtOffice),
    "Signature of clerk": blank(FORM_BOX_WHY.forTheCourtOffice),
  }),
};
