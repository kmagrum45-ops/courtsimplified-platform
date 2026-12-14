/**
 * Small builders for form maps (formMap.ts): a blank box with its reason, and one entry given to several boxes. They
 * keep a long official form's map readable; every box name is still written out, so test:form-maps can check each one
 * against the PDF. Pure. States no law.
 */
import type { BlankBox, BoxEntry, FormContext } from "./formMap";
import { COURT_OFFICE_QUESTION, courtOfficeOf, smallClaimsOfficeOf } from "../caseFile/courtCity";
import { FORM_BOX_WHY } from "../copy/formBoxCopy";

/** A box left blank on purpose: why, and the fact the case record would need to fill it (if any). */
export const blank = (why: string, needsFact?: string): BlankBox => ({ kind: "blank", why, ...(needsFact ? { needsFact } : {}) });

/** A box the site has no wording for: listed for the legal review chat. */
export const needsWording = (why: string, needsFact?: string): BlankBox => ({ ...blank(why, needsFact), needsWording: true });

/**
 * The court office's name box of a Small Claims form, filled with the office the case record holds, in the same words every
 * page shows (caseFile/courtCity.ts courtOfficeOf, the one owner); blank with `notHeld` while the record holds none (round
 * 20, fact "court office": the boxes said "not held in the case record yet" while the case page named the office).
 */
export const courtOfficeNameBox = (notHeld: string): BoxEntry => ({
  kind: "fill",
  fact: "the court office (caseFile/courtCity.ts courtOfficeOf)",
  read: (ctx) => courtOfficeOf(ctx.file).words || null,
  missing: { what: "the court office the claim was issued at", addAt: "story" },
  blankWhen: (ctx) => (courtOfficeOf(ctx.file).words ? null : officeWaits(ctx) ?? notHeld),
});

/**
 * The court office's address and phone boxes of a Small Claims form (round of 10 Dec 2026, Part 4.6; site owner, 13 Dec
 * 2026: the office chosen fills "Form 7A's court boxes (and every form with a court office box)"): filled from the courts'
 * own location page for the office the record holds (caseFile/courtCity.ts smallClaimsOfficeOf, read through
 * courtOfficeOf). Blank with `notHeld` while the office is not held, the story's office waits on the person's confirm
 * (check 21), or the answer names no saved office (then copied from the claim by hand).
 */
const officeOfCase = (ctx: FormContext) => smallClaimsOfficeOf(courtOfficeOf(ctx.file).city);
const courtOfficeDetail = (part: "address" | "phone", notHeld: string): BoxEntry => ({
  kind: "fill",
  fact: `the court office's ${part} (caseFile/courtCity.ts smallClaimsOfficeOf, the courts' own location page)`,
  read: (ctx) => {
    const office = officeOfCase(ctx);
    if (!office) return null;
    return part === "address" ? office.address.join(", ") || null : office.phone;
  },
  missing: { what: `the court office's ${part}`, addAt: "story" },
  blankWhen: (ctx) => {
    if (!courtOfficeOf(ctx.file).words) return officeWaits(ctx) ?? notHeld;
    const office = officeOfCase(ctx);
    if (!office) return FORM_BOX_WHY.courtDetailsFromClaim;
    return part === "phone" && !office.phone ? FORM_BOX_WHY.courtPhoneNotListed : null;
  },
});
/** The address box and the phone box of a form's court office, by their names on the official PDF. */
export const courtOfficeDetailBoxes = (address: string, phone: string, notHeld: string): Record<string, BoxEntry> => ({
  [address]: courtOfficeDetail("address", notHeld),
  [phone]: courtOfficeDetail("phone", notHeld),
});

/** The office the story names, not yet confirmed by the person (site owner, 9 Dec 2026): the box says where to confirm it. */
const officeWaits = (ctx: FormContext): string | null => (ctx.pendingAnswers?.includes(COURT_OFFICE_QUESTION) ? FORM_BOX_WHY.storyNotConfirmed : null);

/** The same entry for each of these boxes. */
export const each = (names: readonly string[], entry: BoxEntry): Record<string, BoxEntry> => Object.fromEntries(names.map((name) => [name, entry]));
