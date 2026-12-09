/**
 * Small builders for form maps (formMap.ts): a blank box with its reason, and one entry given to several boxes. They
 * keep a long official form's map readable; every box name is still written out, so test:form-maps can check each one
 * against the PDF. Pure. States no law.
 */
import type { BlankBox, BoxEntry, FormContext } from "./formMap";
import { COURT_OFFICE_QUESTION, courtOfficeOf } from "../caseFile/courtCity";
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

/** The court office's address and phone boxes: the record keeps no address or phone of its own, so they are copied from the
 *  claim by hand; `notHeld` while the office itself is not held. */
export const courtOfficeDetailBox = (notHeld: string): BoxEntry => ({
  kind: "fill",
  fact: "the court office's address and phone (copied from the claim)",
  read: () => null,
  missing: { what: "the court office's address and phone", addAt: "story" },
  blankWhen: (ctx) => (courtOfficeOf(ctx.file).words ? FORM_BOX_WHY.courtDetailsFromClaim : officeWaits(ctx) ?? notHeld),
});

/** The office the story names, not yet confirmed by the person (site owner, 9 Dec 2026): the box says where to confirm it. */
const officeWaits = (ctx: FormContext): string | null => (ctx.pendingAnswers?.includes(COURT_OFFICE_QUESTION) ? FORM_BOX_WHY.storyNotConfirmed : null);

/** The same entry for each of these boxes. */
export const each = (names: readonly string[], entry: BoxEntry): Record<string, BoxEntry> => Object.fromEntries(names.map((name) => [name, entry]));
