/**
 * WHY A BOX OF A FILLED FORM IS LEFT BLANK: the words shown beside the box, by id (site owner, 22 Nov 2026: text a person
 * sees goes in the shared copy files by id, never typed into a screen). Started with Form 10A (maps/form10A.ts, 26 Nov
 * 2026); Forms 7A and 9A and the Family forms moved here on 2 Dec 2026.
 *
 * Each reason is written for the person: what to do with the box. None says what the site asks or does not ask (site
 * owner, 1 Dec 2026, finding 6: "never print 'The site does not ask yet' to a person; every blank box gets a plain reason
 * for the person"; test:form-maps check 12).
 *
 * Plain product words: none states law, a deadline or what any box means in law. Pure.
 */
import { QUESTIONS_PAGE_HEADING } from "./askCopy";

export const FORM_BOX_WHY = {
  storyNotConfirmed: "Your story gives this, but you have not confirmed it yet. Confirm it on “Your case, together” and it fills in here.",
  claimNumberNotHeld: "The claim number is not held in the case record yet. Fill it in by hand.",
  courtOfficeNotHeld: "The court office is not held in the case record yet. Fill it in by hand.",
  /** Form 7A before the person chose where to file (round of 10 Dec 2026, Part 4.6): the question is on “What we still need to know”. */
  courtOfficeNotChosen: `Choose the court office you will file at on “${QUESTIONS_PAGE_HEADING}” and it fills in here.`,
  /**
   * A claim exists and the person has not chosen its office yet (owner, 19 Dec 2026, after C3: the person sued chooses it on
   * page 1): the court office question is on “What we still need to know” (forms/mapHelpers.ts decides when).
   */
  courtOfficeChooseFiled: `Choose the court office the claim is filed at on “${QUESTIONS_PAGE_HEADING}” and it fills in here.`,
  courtDetailsFromClaim: "Copy the court office's address and phone number from the claim.",
  /** The office's location page lists no phone for Small Claims (round of 10 Dec 2026, Part 4.6: 47 Sheppard, Toronto). */
  courtPhoneNotListed: "The court's location page lists no Small Claims phone number for this office. Write it in by hand if you have one.",
  underEighteenByHand: "If this party is under 18, tick this box by hand.",
  /** The person's own "under 18" box when their story says they are over 18 (the owner's round of 25 Dec 2026, item 12, word for word). */
  saidOver18: "Not ticked: you said you are over 18.",
  /** A person-only box (a first or second name, under 18) for a company: not a box to fill by hand (forms/boxCounts.ts). */
  notForCompany: "Not used for a company.",
  othersOnYourSideNotHeld: "Whether anyone else on your side makes this claim with you is not held in the case record yet. If they do, tick the box by hand and attach Form 1A.",
  onlyWhenYouAreTheDefendant: "Filled from the case record only when it says you are the defendant.",
  // Form 10A's "Defendant by Defendant's Claim" (site owner, 11 Dec 2026: filled from whom the person says their own claim is against).
  // "your own claim" for the person being sued (site owner, 4 Dec 2026; rule (sued)).
  ownClaimAgainstNotAnswered: "Whom your own claim is against is not answered yet.",
  ownClaimPartyNotHeld: "The name and address of the person or company your own claim is against are not held in the case record yet. Fill them in by hand.",
  ownClaimAlsoAgainstAnother: "Your claim is also against someone other than the person suing you. Tick this box by hand and attach Form 1A with their details.",
  ownClaimReasonsNotHeld: "The reasons for your own claim are not held in the case record yet. Write them in your own words.",
  ownClaimAmountNotHeld: "How much your own claim is for is not held in the case record yet. Fill it in by hand.",
  interestByHand: "If you claim prejudgment interest, write by hand the date it runs from.",
  interestUnderByHand: "If you claim interest, tick by hand what it is claimed under.",
  interestRateByHand: "If you and the other side agreed on an interest rate, write it by hand.",
  // The interest boxes filled from the confirmed record (site owner, 22 Dec 2026, decision 1): the choice not made stays empty.
  interestUnderOther: "Your interest is claimed under the other choice, so this box stays unticked.",
  interestRateNotAgreed: "Your interest is claimed under the Courts of Justice Act, so no rate goes here.",
  pagesAttachedByHand: "Tick by hand if you attach pages.",
  writtenOnTheDay: "Written by hand on the day you sign.",
  signedByHand: "Signed by hand.",
  signedAndDatedByHand: "Signed and dated by hand.",
  signedBeforeCommissioner: "Signed by hand, before the commissioner.",
  forTheCourtOffice: "For the court office.",
  // Form 9A, what the person says to the claim (maps/form9A.ts).
  responseByHand: "Tick by hand the one box that matches what you say to the claim: you dispute it, you admit all of it, or you admit part.",
  responseNoneAccepted: "You said you accept none of the claim, so this box stays unticked.",
  termsByHand: "If you admit any of the claim, write by hand the terms of payment you propose.",
  admittedAmountByHand: "If you admit part of the claim, write by hand how much.",
  disagreeInYourWords: "Write in your own words why you disagree with all or part of the claim.",
  // The Family forms (maps/familyForm8.ts, familyForm10.ts, familyForm13.ts, familyForm13_1.ts).
  fillByHand: "Fill in by hand.",
  fillByHandIfItApplies: "Fill in by hand if it applies.",
  completedWhenIssued: "Completed when the application is issued (the first court date, its place, and the case track).",
  childrenByHand: "Fill in each child's details by hand.",
  ordersInYourWords: "Write the orders you ask for in your own words, or with legal help.",
  ordersYouAskFor: "Which orders you ask for is your choice. Tick by hand.",
  divorceGroundsByHand: "Fill in by hand if you claim a divorce.",
  claimFactsInYourWords: "Write the facts for each claim in your own words. They follow the claims you tick, so they are not filled from your story.",
  positionByHand: "Which claims you agree or disagree with is your choice. Fill in by hand.",
  ownClaimsByHand: "Your own claims are your choice. Tick by hand.",
  familyHistoryByHand: "Tick by hand whether the family history in the application is correct.",
  positionFactsInYourWords: "Write the facts for your position in your own words. They follow the claims you agree or disagree with, so they are not filled from your story.",
  // Family Forms 6 and 15 (maps/familyForm6.ts, familyForm15.ts, 12 Dec 2026); the court file number and office of Family
  // 6, 10, 10A, 12, 13A, 14A, 14C and 35.1, one copy since then.
  byServedPerson: "Filled in by the person served, about themselves.",
  ticksByServedPerson: "Ticked and dated by the person served, for the documents they received.",
  signedByServedPerson: "Signed and dated by the person served.",
  completedWhenMotionIssued: "Completed by the clerk when the motion to change is issued.",
  ownChecklist: "A checklist for your own use. Tick it by hand.",
  fileNumberFromApplication: "The court file number is not held in the case record yet: copy it from the application.",
  courtOfficeFromApplication: "The court office is not held in the case record yet: copy it from the application.",
  fileNumberFromOrder: "The court file number is not held in the case record yet: copy it from the order or the application.",
  courtOfficeFromOrder: "The court office is not held in the case record yet: copy it from the order or the application.",
  // Family Forms 15B and 15C (Lane B, 12 Dec 2026).
  fileNumberFromMotionToChange: "The court file number is not held in the case record yet: copy it from the motion to change.",
  courtOfficeFromMotionToChange: "The court office is not held in the case record yet: copy it from the motion to change.",
  radioByHand: "Radio buttons in the official PDF, which no map fills: tick by hand.",
  signedByLawyer: "Signed and dated by the lawyer, if one acts.",
  signedWitnessedByHand: "Signed, witnessed and dated by hand.",
  // Family Forms 17 to 17F (Lane B, 12 Dec 2026).
  issuesInYourWords: "Write the issues in your own words.",
  // Family Forms 13B, 22A, 23 and 23C (Lane B, 12 Dec 2026).
  netFamilyPropertyByHand: "Fill in both spouses' figures by hand, in the order of the categories in the financial statements.",
  admitDenyByHand: "Which facts and documents you admit, deny or refuse to admit is your choice. Fill in by hand, by the numbers in the request to admit.",
  summonsByHand: "Fill in by hand: the case record does not hold the witness, the hearing or the witness fee.",
  swornByHand: "Sworn evidence in your own words. Fill in by hand: it is not filled from your story.",
  // Family Forms 29E, 30B and 36 (Lane B, 12 Dec 2026).
  swearOrAffirmByHand: "Whether you swear or affirm is your choice. Fill in by hand when you sign.",
} as const;

/**
 * The reasons that mean the PERSON signs the form by hand (site owner, 22 Dec 2026, decision 1): a form with such a box gets the
 * reminder "When you file: sign and date Form <N>." under "Still to do", never counted on the preparation bar
 * (caseReview/caseCheck.ts). A lawyer's, a clerk's or the person served's signature is not the person's.
 */
export const SIGNED_BY_THE_PERSON: ReadonlySet<string> = new Set([FORM_BOX_WHY.signedByHand, FORM_BOX_WHY.signedAndDatedByHand, FORM_BOX_WHY.signedBeforeCommissioner, FORM_BOX_WHY.signedWitnessedByHand]);

export type FormBoxWhyId = keyof typeof FORM_BOX_WHY;

/** Form 9A: what the person said they accept, in their own words, and the box to tick by hand. */
export const responseInYourWords = (words: string) => `You said this about what you accept: "${words}". Tick by hand the box that matches it: you dispute the claim, you admit all of it, or you admit part.`;
/**
 * Form 7A's "Also known as": the official PDF gives the plaintiff's and the defendant's boxes one name, so a value would
 * print in both; the box is left blank with the exact words to write in each (the defendant's line is the owner's, live test
 * of story T3, 19 Dec 2026). With no other name held, the box says why it is blank.
 */
export const alsoKnownAsByHand = (names: { plaintiff?: string; defendant?: string }): string => {
  const lines = [
    names.plaintiff ? `Write '${names.plaintiff}' by hand in the plaintiff's 'Also known as' box.` : "",
    names.defendant ? defendantAlsoKnownAsByHand(names.defendant) : "",
  ].filter(Boolean);
  return lines.length ? lines.join(" ") : "The official form gives the plaintiff's and the defendant's \"Also known as\" boxes one name, so a value would print in both. Write other names by hand.";
};
/** The defendant's line of the same (Form 7A shows it on the defendant's name box: item 7 of 24 Dec 2026). */
export const defendantAlsoKnownAsByHand = (name: string): string => `Write '${name}' by hand in the defendant's 'Also known as' box.`;
/** Family Forms 13 and 13.1: one page of the financial statement. */
export const financesByHand = (page: number) => `Fill in your financial details on page ${page} by hand.`;
/** What is missing when Form 9A's response is not answered (the Add link goes to the question). */
export const RESPONSE_MISSING = "whether you accept any part of the claim";
