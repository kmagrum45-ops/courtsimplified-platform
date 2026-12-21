/**
 * FORM 7A, PLAINTIFF'S CLAIM (Small Claims Court, Aug. 1, 2022): every box of the official PDF and the fact that fills it
 * (site owner, 14 Nov 2026, rules 4 to 6). The box names are the PDF's own (docs/sources/forms/scr-7a-aug22-en-fil.pdf,
 * read with pdf.js; test:form-maps checks every one has an entry here).
 *
 * The parties: Plaintiff No. 1 and Defendant No. 1 are the first party on each side (parties.ts partiesByRole); every
 * party after them is its own entry on Form 1A (form1A.ts), and the "listed on attached Form 1A" boxes are ticked.
 * The reasons for the claim are the person's own words (no site question, no sentence that only gives party details).
 *
 * Pure. States no law: a box the site has no wording for is left blank and listed (needsWording).
 */
import { formatAmountForForm } from "../../format/recordedAmount";
import type { AttachedSection, FormMapDefinition, FormContext } from "../formMap";
import { partyBoxes } from "../partyBoxes";
import { splitToBoxes } from "../textFit";
import { blank, courtOfficeDetailBoxes, courtOfficeNameBox, needsWording } from "../mapHelpers";
import { FORM_BOX_WHY, alsoKnownAsByHand } from "../../copy/formBoxCopy";
import { formatForCourt, isRealIsoDate } from "../../dates";

const PDF_FILE = "docs/sources/forms/scr-7a-aug22-en-fil.pdf";

/**
 * The reasons over the page 2 box and the page 3 continued box, as many whole sentences as each holds at a readable size
 * (textFit.ts, measured: until 15 Nov 2026 a fixed 3,400 and 1,200 characters, which lost the last lines below the box),
 * then the rest, for added pages.
 */
export function splitReasons(text: string): [string, string, string] {
  const [first, second, rest] = splitToBoxes(PDF_FILE, ["Reasons for claim and details", "Reasons for claim and details_continued"], text);
  return [first, second, rest];
}

/**
 * The reasons that did not fit either box, for the attached pages: headed with the official form's own words (page 1's
 * "Form 7A" and "Plaintiff's Claim"; page 2's "REASONS FOR CLAIM AND DETAILS"), "(continued)".
 */
const reasonsAttached = (ctx: FormContext): AttachedSection[] => [{ title: "Form 7A, Plaintiff's Claim", heading: "REASONS FOR CLAIM AND DETAILS (continued)", text: splitReasons(ctx.reasons)[2] }];

const plaintiff = (ctx: FormContext) => ctx.plaintiffs[0];
const defendant = (ctx: FormContext) => ctx.defendants[0];
const claimNumberBox = { kind: "blank" as const, why: "For the court office." };

/** The interest answer the person confirmed (the story's, once "Yes, this is right"), or "". */
const interestAnswer = (ctx: FormContext, id: "interestFrom" | "interestUnder"): string => ctx.file.answers?.[id]?.trim() ?? "";
/** The story gives it: confirmed, or held from the story and waiting (its box then says so). */
const interestGiven = (ctx: FormContext, id: "interestFrom" | "interestUnder"): boolean => Boolean(interestAnswer(ctx, id)) || Boolean(ctx.pendingAnswers?.includes(id));

export const FORM_7A: FormMapDefinition = {
  id: "small-claims/7A",
  court: "small-claims",
  number: "7A",
  title: "Plaintiff's Claim",
  pdf: {
    file: PDF_FILE,
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/07a/scr-7a-aug22-en-fil.pdf",
    sha256: "8a10d53ae1fbc4e4d4b2022e0e6aea9f3ae3c24c9d9b1d4ee0e8ac1fed970e78",
    fetched: "2026-11-14",
  },
  boxes: {
    // ---- Page 1: the court and the parties
    "Claim Number page 1": claimNumberBox,
    "Claim Number page 2": claimNumberBox,
    "Claim Number page 3": claimNumberBox,
    // The office the person chose on page 1 (round of 10 Dec 2026, Part 4.6; site owner, 13 Dec 2026): its city, and its
    // address and phone from the courts' own location page (mapHelpers.ts, the one owner of every form's court boxes).
    "Small Claims Court": courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotChosen),
    ...courtOfficeDetailBoxes("Small Claims Court Address", "Small Claims Court Phone number", FORM_BOX_WHY.courtOfficeNotChosen),
    "Additional plaintiff(s) listed on attached Form 1A": { kind: "fill", fact: "parties: more than one plaintiff", read: (ctx) => ctx.plaintiffs.length > 1, missing: { what: "", addAt: "parties" } },
    "Plaintiff under 18 years of age": blank(FORM_BOX_WHY.underEighteenByHand),
    ...partyBoxes({
      lastOrCompany: "Plaintiff's last name or the company's name", first: "First name of the Plaintiff", second: "Second name of the Plaintiff",
      street: "Plaintiff's address (street number, apartment, unit number)", city: "Plaintiff's City/Town", province: "Plaintiff's province", phone: "Plaintiff's phone number", postalCode: "Plaintiff's postal code", email: "Plaintiff's email address",
      repName: "Plaintiff's representative's name", repLso: "Plaintiff's representative's Law Society of Ontario number", repStreet: "Plaintiff's representative's Address (street number, apartment, unit)", repCity: "Plaintiff's representative's City/Town", repProvince: "Plaintiff's representative's province", repPhone: "Plaintiff's representative's phone number", repPostalCode: "Paintiff's representative's postal code", repEmail: "Plaintiff's representative's email address",
    }, plaintiff, "plaintiffs[0]", "the plaintiff", true),
    // The official PDF names both "Also known as" boxes (the plaintiff's and the defendant's) the same, so one value would print
    // in both. Always blank, with the exact other names to write by hand in each (owner's live test, story T3, 19 Dec 2026).
    "Any other names the plaintiff is known by": {
      kind: "fill", fact: "plaintiffs[0].alsoKnownAs | defendants[0].alsoKnownAs", read: () => null, optional: true,
      missing: { what: "other names the plaintiff or defendant is known by", addAt: "parties" },
      blankWhen: (ctx) => alsoKnownAsByHand({ plaintiff: plaintiff(ctx)?.details.alsoKnownAs?.trim(), defendant: defendant(ctx)?.details.alsoKnownAs?.trim() }),
    },
    "Additional defendant(s) listed on attached Form 1A": { kind: "fill", fact: "parties: more than one defendant", read: (ctx) => ctx.defendants.length > 1, missing: { what: "", addAt: "parties" } },
    "Defendant under 18 years of age": blank(FORM_BOX_WHY.underEighteenByHand),
    ...partyBoxes({
      lastOrCompany: "Defendant's last name or company's name", first: "Defendant's first name", second: "Defendant's second name",
      street: "Defendant's address (street number, apartment, unit number)", city: "Defendant's City/Town", province: "Defendant's province", phone: "Defendant's phone number", postalCode: "Defendant's postal code", email: "Defendant's email address",
      repName: "Defendant's representative's name", repLso: "Defendant's representative's Law Society of Ontario number", repStreet: "Defendant's representative's address (street number, apartment, unit number)", repCity: "Defendant's representative's City/Town", repProvince: "Defendant's representative's province", repPhone: "Defendant's representative's phone number", repPostalCode: "Defendant's representative's postal code", repEmail: "Defendant's representative's email address",
    }, defendant, "defendants[0]", "the defendant", false),

    // ---- Pages 2 and 3: the reasons, in the person's own words
    "Reasons for claim and details": { kind: "fill", fact: "story (the person's own words)", read: (ctx) => splitReasons(ctx.reasons)[0], missing: { what: "what happened, in your own words", addAt: "story" } },
    "Reasons for claim and details_continued": { kind: "fill", fact: "story, continued", read: (ctx) => splitReasons(ctx.reasons)[1], missing: { what: "", addAt: "story" }, optional: true },
    // Ticked exactly when pages are attached: the same sections the download attaches (officialPdf.ts filledFormPdf).
    "Additional pages attached because more room was needed": { kind: "fill", fact: "story longer than both boxes (the attached pages)", read: (ctx) => reasonsAttached(ctx).some((section) => section.text.trim().length > 0), missing: { what: "", addAt: "story" } },

    // ---- Page 3: how much, interest, dates and signatures
    "Principal amount claimed": { kind: "fill", fact: "amount", read: (ctx) => (ctx.amount === null ? null : formatAmountForForm(String(ctx.amount)).replace(/^\$/, "")), missing: { what: "the amount you are claiming", addAt: "amount" } },
    // From the story, only when it says so (site owner, 21 Dec 2026: "Yes, fill from the story"): the day the interest runs
    // from, as the story wrote it, and the tick only for the Courts of Justice Act (readingStated.ts checks each quote).
    // Read from the confirmed answers only (ctx.file): until "Yes, this is right" the box says "from your story, not yet
    // confirmed" (formMap.ts, pendingAnswers). With nothing in the story, written by hand, as before.
    "Start date for accruing prejudgement interest": {
      kind: "fill", fact: 'answers["interestFrom"]', optional: true,
      read: (ctx) => { const day = interestAnswer(ctx, "interestFrom"); return isRealIsoDate(day) ? formatForCourt(day) : null; },
      missing: { what: "the day the interest you claim runs from", addAt: "story" },
      blankWhen: (ctx) => (interestGiven(ctx, "interestFrom") ? null : FORM_BOX_WHY.interestByHand),
    },
    "the Courts of Justice Act": {
      kind: "fill", fact: 'answers["interestUnder"]', optional: true,
      read: (ctx) => (/courts of justice act/i.test(interestAnswer(ctx, "interestUnder")) ? true : null),
      missing: { what: "what the interest you claim is claimed under", addAt: "story" },
      blankWhen: (ctx) => (interestGiven(ctx, "interestUnder") ? null : FORM_BOX_WHY.interestUnderByHand),
    },
    "an agreement at the rate of": needsWording(FORM_BOX_WHY.interestUnderByHand),
    "Percentage": needsWording(FORM_BOX_WHY.interestRateByHand),
    "Day and month prepared": { kind: "blank", why: "Written by hand on the day you sign." },
    "Year prepared (yy)": { kind: "blank", why: "Written by hand on the day you sign." },
    "Signature of plaintiff or representative": { kind: "blank", why: "Signed by hand." },
    "Day and month issued": { kind: "blank", why: "For the court office." },
    "Year issued (yy)": { kind: "blank", why: "For the court office." },
    "Signature of clerk": { kind: "blank", why: "For the court office." },
  },
  attachments: reasonsAttached,
};
