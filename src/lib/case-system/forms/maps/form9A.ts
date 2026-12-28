/**
 * FORM 9A, DEFENCE (Small Claims Court, Aug. 1, 2022): every box of the official PDF and the fact that fills it (Lane B,
 * 15 Nov 2026; the same method as Form 7A, form7A.ts). The box names are the PDF's own
 * (docs/sources/forms/scr-9a-aug22-en-fil.pdf, read with pdf.js; test:form-maps checks every one has an entry here).
 *
 * The person is a defendant: Plaintiff No. 1 and Defendant No. 1 are the first party on each side (parties.ts
 * partiesByRole, the person's side being the defendants); every party after them is its own entry on Form 1A
 * (form1A.ts), and the "listed on attached Form 1A" boxes are ticked. The page 2 box asks "what happened, where, when":
 * the person's own words (no site question, no sentence that only gives party details), as on Form 7A.
 *
 * Unlike Form 7A, this PDF gives the plaintiff's and the defendant's "also known as" boxes their own names, so both fill.
 *
 * Pure. States no law: a box the site has no fact or wording for is left blank, with the reason.
 */
import { partyName } from "../../parties/parties";
import { respondsToTheCase } from "../../caseFile/caseFile";
import type { AttachedSection, BoxEntry, FormMapDefinition, FormContext } from "../formMap";
import { blank, claimNumberBox, courtOfficeDetailBoxes, courtOfficeNameBox, underEighteenBox } from "../mapHelpers";
import { isUnsureAnswer } from "../../caseFile/unsureAnswer";
import { FORM_BOX_WHY, RESPONSE_MISSING, responseInYourWords } from "../../copy/formBoxCopy";
import { partyBoxes } from "../partyBoxes";
import { withSections } from "./boxSections";
import { splitToBoxes } from "../textFit";
import { extraAnswerOf } from "../../flow/storyStated";
import { ADMISSION_QUESTION, responseOf } from "../admission";
import { claimReasonsOf, whyDisagreeOf } from "../claimReasons";
import { formatAmountForForm } from "../../format/recordedAmount";

export { ADMISSION_QUESTION };

const PDF_FILE = "docs/sources/forms/scr-9a-aug22-en-fil.pdf";
/** The reasons over the page 2 box and the page 3 continued box, as many whole sentences as each holds (textFit.ts, measured), then the rest. */
const reasons = (ctx: FormContext) => splitToBoxes(PDF_FILE, ["Reasons for disputing the claim and details", "Reasons for disputing the claim and details, continued"], claimReasonsOf(ctx));
/** The story is a defence only when the record says the person is the defendant (site owner, 15 Nov 2026). */
const notTheDefendant = (ctx: FormContext): string | null => (respondsToTheCase(ctx.file) ? null : "Filled from your own words only when the case record says you are the defendant.");
/**
 * The reasons that did not fit either box, for the attached pages, only when the person is the defendant: headed with the
 * official form's own words (page 1's "Form 9A" and "Defence"; page 2's "REASONS FOR DISPUTING THE CLAIM AND DETAILS").
 */
const reasonsAttached = (ctx: FormContext): AttachedSection[] =>
  notTheDefendant(ctx) ? [] : [{ title: "Form 9A, Defence", heading: "REASONS FOR DISPUTING THE CLAIM AND DETAILS (continued)", text: reasons(ctx)[2] }];

/** Page 1's question for why the person disagrees (questionBank.ts; its fact is responseFacts). */
const RESPONSE_FACTS_QUESTION = "sc-defendant-response-facts";
/** Her confirmed answer to it (the case file's answer, through extraAnswerOf), "" when not answered or "not sure". */
const disagreeAnswer = (ctx: FormContext): string => {
  const words = extraAnswerOf(ctx.file, "responseFacts");
  return disagreeNotSure(ctx) || isUnsureAnswer(words) ? "" : words;
};
const disagreeNotSure = (ctx: FormContext): boolean => (ctx.file.unknownQuestions ?? []).includes(RESPONSE_FACTS_QUESTION) || (extraAnswerOf(ctx.file, "responseFacts") !== "" && isUnsureAnswer(extraAnswerOf(ctx.file, "responseFacts")));

const plaintiff = (ctx: FormContext) => ctx.plaintiffs[0];
const defendant = (ctx: FormContext) => ctx.defendants[0];

const claimNumber = claimNumberBox();
// The court office from its one owner (caseFile/courtCity.ts courtOfficeOf); blank, with this reason, while the record holds none.
const courtNameBox = courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotHeld);
const signedBox = blank(FORM_BOX_WHY.writtenOnTheDay);

// What the person says to the claim: its one reader (forms/admission.ts), read by these boxes and by the drafted reasons.
const RESPONSE_FACT = `answers["${ADMISSION_QUESTION}"]`;
/** Why a response box is left blank, or null when it is filled (or, for the dispute box, missing). */
const responseBlank = (forDispute: boolean) => (ctx: FormContext): string | null => {
  const reason = notTheDefendant(ctx);
  if (reason) return reason;
  const response = responseOf(ctx);
  if (response.said === "words") return responseInYourWords(response.words);
  if (response.said === "unsure") return FORM_BOX_WHY.responseByHand;
  if (response.said === "nothing" && !forDispute) return FORM_BOX_WHY.responseByHand;
  return null;
};
// The three boxes, each ticked or unticked by what the confirmed record says (admission.ts responseOf; the owner's live tests of
// 27 Dec 2026, item 2): none ticks Dispute, all ticks Admit the full claim, part ticks Admit part with its amount.
const decided = (ctx: FormContext): "none" | "all" | "part" | null => { const said = responseOf(ctx).said; return said === "none" || said === "all" || said === "part" ? said : null; };
const responseBox = (ticks: "none" | "all" | "part"): BoxEntry => ({ kind: "fill", fact: RESPONSE_FACT, read: (ctx) => { const said = decided(ctx); return said === null ? null : said === ticks; }, missing: { what: RESPONSE_MISSING, addAt: "story" }, blankWhen: responseBlank(ticks === "none") });
const disputeBox = responseBox("none");
const admitAllBox = responseBox("all");
const admitPartBox = responseBox("part");
/**
 * The terms of payment: the person's own proposal, written by hand when they admit any of it; no note when the record says they
 * dispute all of it (the owner's live tests of 27 Dec 2026, item 2: no by-hand note when the record decides it).
 */
const termsBox: BoxEntry = {
  kind: "fill", fact: RESPONSE_FACT, read: () => null, missing: { what: "", addAt: "story" }, optional: true,
  blankWhen: (ctx) => notTheDefendant(ctx) ?? (decided(ctx) === "none" ? null : FORM_BOX_WHY.termsByHand),
};
/** The amount they admit, when the record says they admit part (written by hand otherwise). */
const admittedAmountBox: BoxEntry = {
  kind: "fill", fact: RESPONSE_FACT,
  read: (ctx) => { const response = responseOf(ctx); return response.said === "part" ? formatAmountForForm(String(response.amount)) : null; },
  missing: { what: "", addAt: "story" }, optional: true,
  blankWhen: (ctx) => notTheDefendant(ctx) ?? (decided(ctx) === null ? FORM_BOX_WHY.admittedAmountByHand : null),
};

/**
 * Each payment box's section (owner, round of 18 Dec 2026, C1: "give vague ones their section"): the line printed by it on
 * page 2 of the official PDF, so "Amount 1" reads "Amount - Admit the full claim and propose the following terms of
 * payment" (forms/boxLabel.ts). test:form-maps checks the words are printed on the box's page.
 */
const FULL_TERMS = "Admit the full claim and propose the following terms of payment";
const PART_TERMS = "Admit part of the claim and propose the following terms of payment";
const SECTIONS: Readonly<Record<string, string>> = {
  "Amount 1": FULL_TERMS, "week/month 1": FULL_TERMS, "Day and month of payment 1": FULL_TERMS, "Year of payment (yy) 1": FULL_TERMS,
  "Amount 2": "Admit part of the claim in the amount of",
  "Amount 3": PART_TERMS, "week/month 2": PART_TERMS, "Day and month of payment 2": PART_TERMS, "Year of payment (yy) 2": PART_TERMS,
};

export const FORM_9A: FormMapDefinition = {
  id: "small-claims/9A",
  court: "small-claims",
  number: "9A",
  title: "Defence",
  pdf: {
    file: PDF_FILE,
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/09a/scr-9a-aug22-en-fil.pdf",
    sha256: "32fa5e1e13a2de947c944fb45bb69a282591615efb71ee80a7bf8afff986ece6",
    fetched: "2026-11-15",
  },
  boxes: withSections(SECTIONS, {
    // ---- Page 1: the court and the parties
    "Claim Number page 1": claimNumber,
    "Small Claims Court": courtNameBox,
    ...courtOfficeDetailBoxes("Small Claims Court Address", "Small Claims Court Phone number", FORM_BOX_WHY.courtOfficeNotHeld),
    "Additional plaintiff(s) listed on attached Form 1A": { kind: "fill", fact: "parties: more than one plaintiff", read: (ctx) => ctx.plaintiffs.length > 1, missing: { what: "", addAt: "parties" } },
    "Under 18 years of age - plaintiff": underEighteenBox(plaintiff, "plaintiffs[0]"),
    ...partyBoxes({
      lastOrCompany: "Last name or name of company for plaintiff", first: "First name of the plaintiff", second: "Second name of the plaintiff", alsoKnownAs: "Plaintiff also known as",
      street: "Plaintiff's Address (street number, apartment, unit)", city: "Plaintiff's city/town", province: "Plaintiff's province", phone: "Plaintiff's Phone number", postalCode: "Plaintiff's postal code", email: "Plaintiff's email address",
      repName: "Plaintiff's representative's name", repLso: "Plaintiff's representative's Law Society of Ontario number", repStreet: "Plaintiff's Representative's address (street number, apartment. unit)", repCity: "Plaintiff's representative's city/town", repProvince: "Plaintiff's representative's province", repPhone: "Plaintiff's representative's phone number", repPostalCode: "Plaintiff's representative's postal code", repEmail: "Plaintiff's representative's email address",
    }, plaintiff, "plaintiffs[0]", "the plaintiff", false),
    "Additional defendant(s) listed on attached Form 1A": { kind: "fill", fact: "parties: more than one defendant", read: (ctx) => ctx.defendants.length > 1, missing: { what: "", addAt: "parties" } },
    "Under 18 years of age - defendant": underEighteenBox(defendant, "defendants[0]"),
    ...partyBoxes({
      lastOrCompany: "Last name or name of company for defendant", first: "First name of defendant", second: "Second name of defendant", alsoKnownAs: "Defendant also known as",
      street: "Defendant's address (street number, apartment, unit)", city: "Defendant's city/town", province: "Defendant's province", phone: "Defendant's phone number", postalCode: "Defendant's postal code", email: "Defendant's email address",
      repName: "Defendant's representative", repLso: "Defendant's representative's Law Society of Ontario number", repStreet: "Defendant's representative's address (street number, apartment, unit)", repCity: "Defendant's representative's city/town", repProvince: "Defendant's representative's province", repPhone: "Defendant's representative's phone number", repPostalCode: "Defendant representative's postal code", repEmail: "Defendant representative's email address",
    }, defendant, "defendants[0]", "the defendant", true),

    // ---- Page 2: on whose behalf, the response, and the reasons in the person's own words
    "Claim Number, page 2": claimNumber,
    "Name(s) of defendant(s)": {
      kind: "fill", fact: "defendants[*] names (the person's side)",
      read: (ctx) => { const names = ctx.defendants.map(partyName); return names.length && names.every(Boolean) ? names.join("; ") : null; },
      missing: { what: "the name of each defendant on your side", addAt: "parties" },
    },
    "Dispute the claim made against me/us": disputeBox,
    "Admit the full claim and propose the following terms of payment": admitAllBox,
    "Amount 1": termsBox,
    "week/month 1": termsBox,
    "Day and month of payment 1": termsBox,
    "Year of payment (yy) 1": termsBox,
    "Admit part of the claim in the amount of": admitPartBox,
    "Amount 2": admittedAmountBox,
    "Amount 3": termsBox,
    "week/month 2": termsBox,
    "Day and month of payment 2": termsBox,
    "Year of payment (yy) 2": termsBox,
    "Reasons for disputing the claim and details": { kind: "fill", fact: "story (the person's own words)", read: (ctx) => reasons(ctx)[0], missing: { what: "what happened, in your own words", addAt: "story" }, blankWhen: notTheDefendant },

    // ---- Page 3: the reasons continued, why the person disagrees, the date and signature
    "Claim Number, page 3": claimNumber,
    "Reasons for disputing the claim and details, continued": { kind: "fill", fact: "story, continued", read: (ctx) => reasons(ctx)[1], missing: { what: "", addAt: "story" }, optional: true, blankWhen: notTheDefendant },
    // Why she disagrees: her own answer to page 1's question (round of 15 Dec 2026, B3: T2 answered it and the box stayed
    // blank). Confirmed only: from the story it waits for "Yes, this is right" (formMap.ts, by the answers fact). Without what
    // the reasons above already say (the owner, 28 Dec 2026, item 2: live S3 repeated paragraphs 3 and 4): claimReasons.ts
    // whyDisagreeOf.
    "Reasons for disagreeing with all or part of the claim": {
      kind: "fill",
      fact: `why the person disagrees, in their own words | answers["${RESPONSE_FACTS_QUESTION}"]`,
      read: (ctx) => whyDisagreeOf(ctx, disagreeAnswer(ctx)) || null,
      missing: { what: "why you disagree with all or part of the claim, in your own words", addAt: "story" },
      blankWhen: (ctx) => notTheDefendant(ctx) ?? (disagreeNotSure(ctx) ? FORM_BOX_WHY.disagreeInYourWords : null),
    },
    // Ticked exactly when pages are attached: the same sections the download attaches (officialPdf.ts filledFormPdf).
    "Additional pages attached because more room was needed": { kind: "fill", fact: "story longer than both boxes (the attached pages)", read: (ctx) => reasonsAttached(ctx).some((section) => section.text.trim().length > 0), missing: { what: "", addAt: "story" }, blankWhen: notTheDefendant },
    "Day and month of signature": signedBox,
    "Year of signature (yy)": signedBox,
    "Signature of defendant or representative": blank(FORM_BOX_WHY.signedByHand),
  }),
  attachments: reasonsAttached,
};
