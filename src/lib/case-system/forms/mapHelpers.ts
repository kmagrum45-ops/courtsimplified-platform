/**
 * Small builders for form maps (formMap.ts): a blank box with its reason, and one entry given to several boxes. They
 * keep a long official form's map readable; every box name is still written out, so test:form-maps can check each one
 * against the PDF. Pure. States no law.
 */
import type { BlankBox, BoxEntry, FormContext } from "./formMap";
import { COURT_OFFICE_QUESTION, courtOfficeOf, heldSmallClaimsOffice } from "../caseFile/courtCity";
import { FORM_BOX_WHY } from "../copy/formBoxCopy";
import { CLAIM_NUMBER_ISSUED_QUESTION, CLAIM_NUMBER_QUESTION, claimNumberOf } from "../caseFile/claimNumber";
import { contextOfFile, factApplies, papersExist } from "../caseFile/factRegistry";
import { slotsOfQuestion } from "../caseFile/caseFile";
import { formatForCourt, isRealIsoDate } from "../dates";
import { rateOf } from "../format/interestRate";
import { readingOfSections, storyReadOf, withStoryStated } from "../flow/storyStated";

/**
 * What the story was read to state, for a form: the one reader (flow/storyStated.ts storyReadOf), the checked reading first
 * for a signed-in person only, then the rules. Shared by the form readers that need it (claimReasons.ts factsBySentence,
 * underEighteenBox).
 */
export function formStoryReadOf(ctx: FormContext): ReturnType<typeof storyReadOf> {
  const held = ctx.held ?? ctx.file;
  const story = held.storyText ?? "";
  if (!story.trim()) return {};
  const signedIn = Boolean(ctx.story?.signedIn);
  return storyReadOf(withStoryStated(held, { story, reading: signedIn ? readingOfSections(ctx.story?.sections, story) : null, signedIn }));
}

/**
 * A Small Claims form's claim-number box (round of 15 Dec 2026, B2: T2's papers showed TEST-SC-26-0822 and no form could
 * fill it): filled with the claim number the case holds (caseFile/claimNumber.ts claimNumberOf, the one owner; one number
 * for every form of the case, a defendant's claim's included). The person served is asked first in the fact, so the box's
 * "add it" link opens their question. "Not sure": blank, to fill by hand. Not asked yet: `notAsked` when the form has its
 * own reason (Form 1A, which also goes with a claim not yet issued), otherwise "Missing", with the link to page 1.
 */
export const claimNumberBox = (notAsked?: string): BoxEntry => ({
  kind: "fill",
  fact: `the claim number (caseFile/claimNumber.ts claimNumberOf) | answers["${CLAIM_NUMBER_QUESTION}"] | answers["${CLAIM_NUMBER_ISSUED_QUESTION}"]`,
  read: (ctx) => claimNumberOf(ctx.file).words || null,
  missing: { what: "the claim number on the claim", addAt: "story" },
  blankWhen: (ctx) => {
    const number = claimNumberOf(ctx.file);
    if (number.words) return null;
    if (number.notKnown) return FORM_BOX_WHY.claimNumberNotHeld;
    // Not asked of this person (nothing filed yet: factRegistry.ts courtFileNumber): no page-1 question to link to.
    if (!factApplies("courtFileNumber", contextOfFile(ctx.file))) return notAsked ?? FORM_BOX_WHY.claimNumberNotHeld;
    return notAsked ?? null;
  },
});

/** A box left blank on purpose: why, and the fact the case record would need to fill it (if any). */
export const blank = (why: string, needsFact?: string): BlankBox => ({ kind: "blank", why, ...(needsFact ? { needsFact } : {}) });

/** A box the site has no wording for: listed for the legal review chat. */
export const needsWording = (why: string, needsFact?: string): BlankBox => ({ ...blank(why, needsFact), needsWording: true });

/**
 * THE INTEREST BOXES OF A SMALL CLAIMS CLAIM, ONE OWNER (Forms 7A and 10A). Filled from the confirmed record only: the story's
 * values, checked by the reading (readingStated.ts), wait as "from your story, not yet confirmed" until "Yes, this is right"
 * (site owner, 21 Dec 2026: "Yes, fill from the story"). The day the interest runs from as the story wrote it; the Courts of
 * Justice Act ticked, or "an agreement at the rate of" ticked with the rate (site owner, 22 Dec 2026, decision 1: F-1's 5%
 * from the note). With nothing in the story, each is written by hand, as before. Once given, each counts on the preparation
 * bar (not optional): the choice not made stays unticked with its reason, and so never counts.
 * `notUsed` blanks all four first (Form 10A: only when the person is the defendant).
 */
export function interestBoxes(names: { from: string; cja: string; agreement: string; rate: string }, notUsed?: (ctx: FormContext) => string | null): Record<string, BoxEntry> {
  const answer = (ctx: FormContext, id: "interestFrom" | "interestUnder" | "interestRate"): string => ctx.file.answers?.[id]?.trim() ?? "";
  const given = (ctx: FormContext, id: "interestFrom" | "interestUnder" | "interestRate"): boolean => Boolean(answer(ctx, id)) || Boolean(ctx.pendingAnswers?.includes(id));
  const under = (ctx: FormContext): "cja" | "agreement" | "" => {
    const value = answer(ctx, "interestUnder");
    return /courts of justice act/i.test(value) ? "cja" : /agreement/i.test(value) ? "agreement" : "";
  };
  const first = (ctx: FormContext, own: string | null): string | null => notUsed?.(ctx) ?? own;
  return {
    [names.from]: {
      kind: "fill", fact: 'answers["interestFrom"]',
      read: (ctx) => { const day = answer(ctx, "interestFrom"); return isRealIsoDate(day) ? formatForCourt(day) : null; },
      missing: { what: "the day the interest you claim runs from", addAt: "story" },
      blankWhen: (ctx) => first(ctx, given(ctx, "interestFrom") ? null : FORM_BOX_WHY.interestByHand),
    },
    [names.cja]: {
      kind: "fill", fact: 'answers["interestUnder"]',
      read: (ctx) => (under(ctx) === "cja" ? true : null),
      missing: { what: "what the interest you claim is claimed under", addAt: "story" },
      blankWhen: (ctx) => first(ctx, !given(ctx, "interestUnder") ? FORM_BOX_WHY.interestUnderByHand : under(ctx) === "agreement" ? FORM_BOX_WHY.interestUnderOther : null),
    },
    [names.agreement]: {
      kind: "fill", fact: 'answers["interestUnder"]',
      read: (ctx) => (under(ctx) === "agreement" ? true : null),
      missing: { what: "what the interest you claim is claimed under", addAt: "story" },
      blankWhen: (ctx) => first(ctx, !given(ctx, "interestUnder") ? FORM_BOX_WHY.interestUnderByHand : under(ctx) === "cja" ? FORM_BOX_WHY.interestUnderOther : null),
    },
    [names.rate]: {
      kind: "fill", fact: 'answers["interestRate"]',
      read: (ctx) => (under(ctx) === "agreement" ? rateOf(answer(ctx, "interestRate")) || null : null),
      missing: { what: "the interest rate you agreed", addAt: "story" },
      blankWhen: (ctx) => first(ctx, under(ctx) === "cja" ? FORM_BOX_WHY.interestRateNotAgreed : given(ctx, "interestRate") ? null : FORM_BOX_WHY.interestRateByHand),
    },
  };
}

/**
 * The court office's name box of a Small Claims form, filled with the office the case record holds, in the same words every
 * page shows (caseFile/courtCity.ts courtOfficeOf, the one owner); blank with `notHeld` while the record holds none (round
 * 20, fact "court office": the boxes said "not held in the case record yet" while the case page named the office).
 */
export const courtOfficeNameBox = (notHeld: string): BoxEntry => ({
  kind: "fill",
  courtOffice: true,
  fact: "the court office (caseFile/courtCity.ts courtOfficeOf)",
  read: (ctx) => courtOfficeOf(ctx.file).words || null,
  missing: { what: "the court office the claim was issued at", addAt: "story" },
  blankWhen: (ctx) => (courtOfficeOf(ctx.file).words ? null : officeWaits(ctx) ?? notHeldWhy(ctx, notHeld)),
});

/**
 * The court office's address and phone boxes of a Small Claims form (round of 10 Dec 2026, Part 4.6; site owner, 13 Dec
 * 2026: the office chosen fills "Form 7A's court boxes (and every form with a court office box)"): filled from the courts'
 * own location page for the office the record holds (caseFile/courtCity.ts smallClaimsOfficeOf, read through
 * courtOfficeOf). Blank with `notHeld` while the office is not held, the story's office waits on the person's confirm
 * (check 21), or the answer names no saved office (then copied from the claim by hand).
 */
const officeOfCase = (ctx: FormContext) => heldSmallClaimsOffice(ctx.file);
const courtOfficeDetail = (part: "address" | "phone", notHeld: string): BoxEntry => ({
  kind: "fill",
  courtOffice: true,
  fact: `the court office's ${part} (caseFile/courtCity.ts smallClaimsOfficeOf, the courts' own location page)`,
  read: (ctx) => {
    const office = officeOfCase(ctx);
    if (!office) return null;
    return part === "address" ? office.address.join(", ") || null : office.phone;
  },
  missing: { what: `the court office's ${part}`, addAt: "story" },
  blankWhen: (ctx) => {
    if (!courtOfficeOf(ctx.file).words) return officeWaits(ctx) ?? notHeldWhy(ctx, notHeld);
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

/**
 * What a court office box says while the case holds no office (owner, 19 Dec 2026, after C3). A map's general reason
 * ("Fill it in by hand") says where to choose the office only when page 1 asks it of this case (every fact of COURT_OFFICE_QUESTION
 * applies) and a claim exists (papersExist), and the person has not said "not sure". A map's own reason stays as it is (Form 7A
 * before filing: "you will file at").
 */
const notHeldWhy = (ctx: FormContext, notHeld: string): string => {
  if (notHeld !== FORM_BOX_WHY.courtOfficeNotHeld || courtOfficeOf(ctx.file).notKnown) return notHeld;
  const context = contextOfFile(ctx.file);
  return slotsOfQuestion(COURT_OFFICE_QUESTION).every((fact) => factApplies(fact, context)) && papersExist(context) ? FORM_BOX_WHY.courtOfficeChooseFiled : notHeld;
};

/** The office the story names, not yet confirmed by the person (site owner, 9 Dec 2026): the box says where to confirm it. */
const officeWaits = (ctx: FormContext): string | null => (ctx.pendingAnswers?.includes(COURT_OFFICE_QUESTION) ? FORM_BOX_WHY.storyNotConfirmed : null);

/** The same entry for each of these boxes. */
export const each = (names: readonly string[], entry: BoxEntry): Record<string, BoxEntry> => Object.fromEntries(names.map((name) => [name, entry]));

/**
 * A party's "under 18 years of age" box: ticked by hand if the party is under 18, never for a company (the owner's live test of
 * T5, 24 Dec 2026, item 7: "no 'under 18' note for a company"). A company's box says what its other name boxes say ("Not used
 * for a company.", partyBoxes.ts); a person's keeps the by-hand note. Always blank: the site never ticks it. The person's own box,
 * when their story says they are over 18 (storyReadOf yourOver18 "Yes"; T5: "I am over 18"), says so instead: "Not ticked:
 * you said you are over 18." (the owner's round of 25 Dec 2026, item 12).
 */
export const underEighteenBox = (pick: (ctx: FormContext) => { kind?: string; you?: boolean } | null | undefined, factBase: string): BoxEntry => ({
  kind: "fill", fact: `${factBase}: under 18`, read: () => null, optional: true, missing: { what: "", addAt: "parties" },
  blankWhen: (ctx) => {
    const party = pick(ctx);
    if (party?.kind === "company") return FORM_BOX_WHY.notForCompany;
    return party?.you && formStoryReadOf(ctx).yourOver18?.value === "Yes" ? FORM_BOX_WHY.saidOver18 : FORM_BOX_WHY.underEighteenByHand;
  },
});
