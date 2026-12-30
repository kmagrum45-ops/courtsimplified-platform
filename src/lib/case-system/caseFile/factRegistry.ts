/**
 * THE FACT REGISTRY (site owner, Round 6, PR 2, 25 Nov 2026): one entry per fact the site asks for, saying where the fact
 * lives, which questions ask it, whether the story can give it, and whom it applies to. Every screen asks the one asker
 * (missingFacts, heldAnswer, the situation's next question), and the one asker reads applicability from here, so a
 * question that does not apply to this person's side and stage is shown nowhere.
 *
 *   home         where the fact's one value is kept: the case file's slot, the Parties record, the start's answers, or the
 *                intake's own answer box (caseFile.ts reads each into the one case file).
 *   questions    the question ids that ask it, read from factsOfQuestion.ts (one copy: never listed twice).
 *   fromStory    the story reader's key when the story can give it (intakeReview.ts statedInStory), else none.
 *   applies      whom it applies to, with the reason. A fact with no rule applies to everyone. Each rule is a plain fact
 *                about the case: no court papers exist when nothing has been filed, and only the person responding has a
 *                defence to write. A rule states no law and decides no procedure (that is the stage map's).
 *
 * Pure: no React, no network. Checked by test:fact-registry (every fact has an entry, every question id it names asks
 * it, every rule has its reason, every fact any screen can ask is registered). The journey matrix's check 3 does NOT
 * read these rules: it compares with each story's own list, written from the stage map (matrixStories.ts mustNotAsk).
 *
 * NEXT REGISTRY STEP (not done yet: these facts still have no rule, so they apply to everyone). Each should depend on
 * the claim kind, the court or the stage, and gets its rule, with its reason, in its own PR with the matrix row that
 * shows it asked where it does not apply:
 *   by claim kind   paymentHistory (a debt or loan), agreementTerms (a contract or agreement), damagesBreakdown (a claim
 *                   for money); (publication, completionDate and noticeToContractor got their rules on 26 Nov 2026, with
 *                   the kind in the context: the new Small Claims flow asks them);
 *   by court        children, married, marriedWhere, divorceSought, cohabitation, property, adoption, livingSituation,
 *                   livingHistory, safety (Family);
 *   by side         twentyDaysPassed and notedInDefault (the person bringing the
 *                   case, once the claim is served);
 *   by stage        serviceMethod (once something is filed, as the court papers' dates already are; defenceFiled got
 *                   that rule on 26 Nov 2026, with the new Small Claims flow asking it),
 *                   settlementEfforts and deadlineDetails (the steps of the stage map that ask them).
 */
import { SLOT_FACTS } from "./slotFacts";
import type { CaseFact } from "./factsOfQuestion";
import { stepAsksDateQuestion } from "./stepAsks";
import { consumerSideOf, kindCarriesEstimatePoint } from "./estimateExceeded";
import { cancellationItemOf, kindCarriesStartPoint } from "./cpaQuestions";
import TOPS from "../situation/firstPageTops.json";

/** The papers slot's words for a Defendant's Claim (Form 10A): its title, as the start questions keep it (caseFile.ts), or its id. */
const DEFENDANTS_CLAIM_PAPERS: ReadonlySet<string> = new Set(["small-claims-10A", ...(TOPS as { forms: { court: string; number: string; title: string }[] }).forms.filter((form) => form.court === "small-claims" && form.number === "10A").map((form) => form.title)]);

/** What the registry needs to know about a case to say whether a fact applies. */
export type FactContext = {
  court: "small-claims" | "civil" | "family" | null;
  /** The person's side: bringing the case, or responding to one. */
  side: "bringing" | "responding" | null;
  /** Nothing has been filed with a court yet (the person said they are starting a case). */
  nothingFiled: boolean;
  /** The kind of claim the person gave or confirmed (a claim type id), or null while it is not known. */
  claimKind?: string | null;
  /** The person being sued said yes to a claim of their own (a defendant's claim; the Forms step's question). */
  ownClaim?: boolean;
  /** Their own claim is against another person (alone, or with the person who sued them). */
  ownClaimAgainstOther?: boolean;
  /** The person started the case and was served with the other side's claim (a defendant's claim): the day THAT claim was served is held on its own fact. */
  servedWithDefendantsClaim?: boolean;
};

export type FactHome = "case-file slot" | "parties record" | "start answers" | "intake answer" | "step dates" | "uploaded documents";
export type FactEntry = { fact: CaseFact | string; home: FactHome; fromStory: string | null; applies?: { who: string; when: (context: FactContext) => boolean; why: string } };

export const papersExist = (context: FactContext) => !context.nothingFiled || context.side === "responding";
const respondingOnly = (context: FactContext) => context.side === "responding";
/** The person bringing a Small Claims case, before anything is filed: asked where they WILL file, and shown it as that (round
 *  of 10 Dec 2026, Part 4.6; site owner, 13 Dec 2026). The one rule page 1's wording and the answer's line both read. */
export const choosesOfficeToFile = (context: FactContext) => context.court === "small-claims" && context.side === "bringing" && context.nothingFiled;
/** A kind's own question: only once the person's kind is known and is that kind (never on a guess). */
const kindIs = (words: RegExp) => (context: FactContext) => typeof context.claimKind === "string" && words.test(context.claimKind);
const NO_PAPERS_YET = "nothing has been filed with a court yet, so there are no court papers for this to be about";
/** The person being sued in Small Claims who said yes to their own claim (a defendant's claim, Form 10A). */
const ownClaimMade = (context: FactContext) => context.court === "small-claims" && context.side === "responding" && context.ownClaim === true;
const OWN_CLAIM_WHO = "the person being sued in Small Claims, once they say they have their own claim";
const OWN_CLAIM_WHY = "these facts are about the person's own claim (a defendant's claim), so they are asked only once the person says they have one; until then nothing about it is asked (site owner, 1 Dec 2026)";
/** The answer the Forms step keeps for "who is your own claim against?" that names someone other than the person who sued. */
export const OWN_CLAIM_AGAINST_OTHER = /\b(?:another person|both|someone else)\b/i;

/** Facts kept in the Parties record (parties/parties.ts), not as case-file slots. */
const PARTIES: readonly CaseFact[] = ["otherParty", "yourName", "yourLastName", "otherPartyLastName", "otherPartyMunicipality"];
/** Facts kept as the start's own answers (situation/situation.ts). */
const START: readonly CaseFact[] = ["situation", "side", "court", "papers"];
/** The story reader's keys (intakeReview.ts statedInStory): the facts the story itself can give, offered once. */
const FROM_STORY: Partial<Record<CaseFact, string>> = { amount: "amount", whenHappened: "whenHappened", wants: "wants", otherParty: "otherParty", servedDate: "servedDate", claimAgainstYouServedDate: "claimAgainstYouServedDate", children: "children", married: "married", claimKind: "claimKind", evidence: "evidence" };

/** Whom a fact applies to, when not everyone (each with its reason). */
const RULES: Partial<Record<CaseFact, { who: string; when: (context: FactContext) => boolean; why: string }>> = {
  filed: { who: "anyone except a person who said they want to start a case", when: (context) => !(context.nothingFiled && context.side !== "responding"), why: "the person said they want to start a case, which says nothing has been filed yet (a case already filed is \"A case is already going\")" },
  claimServed: { who: "the person bringing the case, once something is filed", when: (context) => papersExist(context) && context.side !== "responding", why: "before anything is filed there are no court papers to serve; the person responding was served, and said so at the start (\"I was served\"), so whether the claim was served is not asked of them" },
  servedDate: { who: "once something is filed, or the person is responding, and not the person who started the case and was served with the other side's claim (that day is the defendant's claim's own fact)", when: (context) => papersExist(context) && !context.servedWithDefendantsClaim, why: `${NO_PAPERS_YET}; and the day the papers that started the case reached the person is not theirs when they started it` },
  claimAgainstYouServedDate: { who: "the person whose step the map says counts from the day a defendant's claim was served on them, or who said the papers they got are a Defendant's Claim (Form 10A)", when: (context) => Boolean(context.servedWithDefendantsClaim), why: "only a step that counts from the day the defendant's claim was served asks that day (the stage map's date questions), and a person who started the case is not asked the day their own claim was served instead" },
  claimIssuedDate: { who: "once something is filed, or the person is responding", when: papersExist, why: NO_PAPERS_YET },
  courtFileNumber: { who: "once something is filed, or the person is responding", when: papersExist, why: NO_PAPERS_YET },
  courtDate: { who: "once something is filed, or the person is responding", when: papersExist, why: NO_PAPERS_YET },
  conferenceDate: { who: "once something is filed, or the person is responding", when: papersExist, why: NO_PAPERS_YET },
  defenceFiledDate: { who: "once something is filed, or the person is responding", when: papersExist, why: NO_PAPERS_YET },
  // Where the claim is filed (finding 5, 2 Dec 2026), and where the person bringing a Small Claims case will file it (round
  // of 10 Dec 2026, Part 4.6; site owner, 13 Dec 2026, option A): the person chooses the office before filing, from the
  // official list, and it fills Form 7A's court boxes (missingFacts.ts gives that person the "will you file" wording).
  courtLocation: { who: "once something is filed, or the person is responding, or the person bringing a Small Claims case before filing", when: (context) => papersExist(context) || choosesOfficeToFile(context), why: NO_PAPERS_YET },
  // Whether a defence is filed: the new Small Claims flow asks it (the review's Confirm needs it once papers exist; 26 Nov 2026).
  defenceFiled: { who: "once something is filed, or the person is responding", when: papersExist, why: NO_PAPERS_YET },
  responseFacts: { who: "the person responding", when: respondingOnly, why: "a defence response is written by the person responding to someone else's claim" },
  // What the person being sued wants to happen with the claim: theirs, in Small Claims, as `wants` is the other side's (A5).
  outcome: { who: "the person responding in Small Claims", when: (context) => context.court === "small-claims" && context.side === "responding", why: "in Small Claims the person responding says what they want to happen with the claim against them, as the person bringing it says what they want" },
  defendantsClaim: { who: "the person responding", when: respondingOnly, why: "a claim of the defendant's own is the responding side's" },
  wants: { who: "anyone except the person responding in Small Claims", when: (context) => !(context.court === "small-claims" && context.side === "responding"), why: "in Small Claims the person responding says what they want in the defence's own question (what outcome they want, and any claim of their own), not as the claim's order" },
  // The claim's amount is not asked of the person being sued (site owner, 30 Nov 2026, decision 2): it is the claim's,
  // set by the person bringing it (the question bank marks sc-amount-claimed role=plaintiff).
  amount: { who: "anyone except the person responding in Small Claims", when: (context) => !(context.court === "small-claims" && context.side === "responding"), why: "in Small Claims the amount is the claim's, set by the person bringing it; the person being sued is not asked it (site owner, 30 Nov 2026)" },
  admission: { who: "the person responding", when: respondingOnly, why: "admitting or paying part of a claim is for the person a claim is made against" },
  publication: { who: "a defamation claim", when: kindIs(/defamation/), why: "who heard or read the words is about a defamation claim only" },
  // The person bringing the case only (round of 10 Dec 2026, Part 3.1): the question bank writes both contractor questions for
  // the customer ("before hiring anyone else"), and T2, the contractor being sued, was asked them.
  completionDate: { who: "the person bringing a claim about a contractor's work", when: (context) => context.side !== "responding" && kindIs(/contractor/)(context), why: "when the work was to be finished is asked of the customer bringing a claim about a contractor's work; the question is written for that side" },
  noticeToContractor: { who: "the person bringing a claim about a contractor's work", when: (context) => context.side !== "responding" && kindIs(/contractor/)(context), why: "telling the contractor before hiring someone else is asked of the customer bringing a claim about a contractor's work; the question is written for that side" },
  publishedInNewspaperOrBroadcast: { who: "a defamation claim", when: kindIs(/defamation/), why: "whether the words were in a newspaper or a broadcast is about a defamation claim only" },
  // The one fact the Consumer Protection Act s. 10 point waits for (BIG TEST 1, item 7; site owner, 20 Dec 2026).
  estimateExceeded: { who: "the consumer in a consumer goods or services kind that carries the s. 10 point (page 1 asks it only when the checked reading found the other side's estimate or quote in the story: missingFacts.ts)", when: (context) => context.court === "small-claims" && kindCarriesEstimatePoint(context.claimKind) && consumerSideOf(context.claimKind!) === context.side, why: "whether the other side charged more than its own estimate is asked only of the consumer, and only when the story mentions an estimate or quote from the other side or a bill over it; never for a fixed price, and never because of another business's estimate (site owner, 20 Dec 2026)" },
  // A future performance agreement's start day in writing, and the letter that cancels it (the owner's live test of L-1,
  // 27 Dec 2026, items 5 and 6): the consumer bringing a claim in a kind whose checklist carries the point; page 1 asks
  // each only when the story gives cause and does not answer it (caseFile/cpaQuestions.ts).
  startDateWritten: { who: "the consumer bringing a claim in a kind whose checklist quotes CPA s. 26 (1) (b) (page 1 asks it only when the story gives a start day and a written agreement: cpaQuestions.ts)", when: (context) => context.court === "small-claims" && context.side !== "responding" && kindCarriesStartPoint(context.claimKind), why: "whether the start day was written in the agreement is asked of the consumer bringing the claim; the person sued is the supplier" },
  letterCancelled: { who: "the consumer bringing a claim in a kind whose checklist has the agreement cancelled (page 1 asks it only when the story gives a dated letter and never says cancel: cpaQuestions.ts)", when: (context) => context.court === "small-claims" && context.side !== "responding" && Boolean(cancellationItemOf(context.claimKind)), why: "whether the person's own letter cancelled the agreement is asked of the person who sent it, the consumer bringing the claim" },
  ownClaimAmount: { who: OWN_CLAIM_WHO, when: ownClaimMade, why: OWN_CLAIM_WHY },
  ownClaimFor: { who: OWN_CLAIM_WHO, when: ownClaimMade, why: OWN_CLAIM_WHY },
  ownClaimAgainst: { who: OWN_CLAIM_WHO, when: ownClaimMade, why: OWN_CLAIM_WHY },
  ownClaimConnection: { who: `${OWN_CLAIM_WHO}, against another person`, when: (context) => ownClaimMade(context) && context.ownClaimAgainstOther === true, why: "how a claim against another person connects to the claim against them is asked only when the person's own claim is against someone other than the person who sued them" },
};

const ALL_FACTS: readonly CaseFact[] = [
  "situation", "side", "court", "stage", "filed", "defenceFiled", "defendantsClaim", "claimServed", "papers", "servedDate", "claimAgainstYouServedDate", "serviceMethod",
  "amount", "otherParty", "children", "married", "claimKind", "wants", "whenHappened", "evidence", "agreementTerms", "story", "urgent",
  "courtFileNumber", "courtDate", "conferenceDate", "claimIssuedDate", "defenceFiledDate", "marriedWhere", "outcome", "filedDocuments",
  "safety", "yourLastName", "otherPartyLastName", "courtLocation", "paymentHistory", "damagesBreakdown", "deadlineDetails",
  "settlementEfforts", "publication", "twentyDaysPassed", "notedInDefault", "responseFacts", "admission", "completionDate",
  "noticeToContractor", "publishedInNewspaperOrBroadcast", "estimateExceeded", "startDateWritten", "letterCancelled", "timeline", "livingSituation", "livingHistory", "property", "adoption", "missingEvidence", "yourName",
  "divorceSought", "cohabitation", "municipality", "otherPartyMunicipality",
  "ownClaimAmount", "ownClaimFor", "ownClaimAgainst", "ownClaimConnection",
  // The claim against the person beside their own claim (story 26): offered once from the story (caseFile/amounts.ts).
  "claimAgainst",
  // The agreed price and the money paid as figures, from the story (B0, site owner's answer 4, 8 Dec 2026).
  "contractPrice", "amountPaid", "interestFrom", "interestUnder", "interestRate",
  // Who the other side is when the story gives no name (B0, site owner's answer 3, 8 Dec 2026).
  "otherPartyDescribed",
  // Whether the other side is a person or a company, from the story (site owner, 9 Dec 2026, decision 2).
  "otherPartyKind",
];

const homeOf = (fact: CaseFact): FactHome =>
  PARTIES.includes(fact) ? "parties record" : START.includes(fact) ? "start answers" : (SLOT_FACTS as readonly string[]).includes(fact) ? "case-file slot" : "intake answer";

/**
 * Facts asked by an id of their own (factsOfQuestion: an id it does not map asks its own fact), each written here by hand
 * so a new one fails test:fact-registry until it is entered (fail closed): never registered by being listed elsewhere.
 *   step dates          the step page's date questions (casePosition.ts dateQuestionsForStep): each asked only on the
 *                       stage map's step it belongs to, so the map decides where it applies;
 *   uploaded documents  the files the person uploaded, shown on the review;
 *   intake answer       the review's own boxes for Civil and Family details.
 */
const STEP_DATES: readonly string[] = [
  "case-date-order-made", "sc-date-learned-of-judgment", 
  "case-date-motion-hearing-date", "case-date-defence-served", "case-date-sc-dismissal-notice-received", 
  "case-date-third-party-defence-served", "case-date-struck-off-trial-list", 
  "case-date-action-dismissed-for-delay", "case-date-action-discontinued", "case-date-writ-issued", 
  "case-date-third-party-claim-issued", "case-date-defence-to-counterclaim-served", 
  "case-date-served-with-third-party-claim", "case-date-served-with-crossclaim", 
  "case-date-served-with-removal-order", "case-date-served-with-amended-pleading", 
  "case-date-discovery-answer-given", "case-date-mediation-session-date", 
  "case-date-served-with-request-to-admit", "case-date-served-with-motion-material", 
  "case-date-appeal-hearing-date", "case-date-leave-motion-record-served", "case-date-set-down-for-trial", 
  "case-date-served-with-notice-of-appeal", "case-date-notice-of-appeal-filed", 
  "case-date-transcript-ready-notice", "case-date-served-with-appeal-materials", "case-date-spouse-died", 
  "case-date-answer-served", "case-date-automatic-order-issued", 
  "case-date-notice-of-approaching-dismissal-served", "case-date-disclosure-requested", 
  "case-date-motion-form-served", "case-date-draft-order-served", "case-date-costs-submissions-requested", 
  "case-date-served-with-notice-of-default-hearing", "case-date-documents-requested", 
  "case-date-served-with-amended-application", "case-date-appellant-record-served", 
  "case-date-licence-suspension-first-notice-served", "case-date-served-with-notice-of-garnishment", 
  "case-date-stay-or-dismiss-notice-received", "case-date-stay-or-dismiss-submission-received", 
  "case-date-childrens-lawyer-report-served", "case-date-served-with-request-for-financial-statement", 
  "case-date-served-with-order-for-financial-statement", "case-date-bjdr-hearing-date", 
  "case-date-questioning-date", "case-date-financial-examination-date", "sc-date-learned-of-default"
];
const UPLOADED: readonly string[] = ["uploadedEvidenceFiles", "uploadedFiles", "evidenceFiles"];
const REVIEW_BOXES: readonly string[] = [
  "existingOrderDate", "humanRightsGrounds", "discriminationFacts", "accommodationRequests", "governmentActor", 
  "publicDecisionOrConduct", "institutionalFacts", "privacyRecordsFacts", "limitationDeadline", 
  "defendantAddress"
];

/** The registry: one entry per fact. */
export const FACT_REGISTRY: readonly FactEntry[] = [
  ...ALL_FACTS.map((fact) => ({ fact, home: homeOf(fact), fromStory: FROM_STORY[fact] ?? null, ...(RULES[fact] ? { applies: RULES[fact] } : {}) })),
  ...STEP_DATES.map((fact) => ({ fact, home: "step dates" as const, fromStory: null })),
  ...UPLOADED.map((fact) => ({ fact, home: "uploaded documents" as const, fromStory: null })),
  ...REVIEW_BOXES.map((fact) => ({ fact, home: "intake answer" as const, fromStory: null })),
];

/** Whether a fact applies to this case: true unless its rule says otherwise. The one place this is decided. */
export function factApplies(fact: string, context: FactContext): boolean {
  const entry = FACT_REGISTRY.find((item) => item.fact === fact);
  return entry?.applies ? entry.applies.when(context) : true;
}

/**
 * Which fact holds what this person wants: `wants`, or, for the person being sued in Small Claims, `outcome` (their answer
 * to "What do you want to happen with the claim against you?"; site owner, 20 Dec 2026, A5: "comes only from their answer").
 * The one place this is decided: the drafts read it, and the fact lines (storyLines.ts listedSlotFacts) list only this one,
 * so the person being sued never sees a "What you want" read from the story beside "Outcome you want" (batch live runs
 * 50635676312 and 50635679774: T2 showed both on page 2, the case page, the Forms page and the Case file).
 */
export function wantsFactOf(context: FactContext): "wants" | "outcome" {
  return factApplies("wants", context) ? "wants" : "outcome";
}

/** A question applies when every fact it asks applies (a question asking a fact that does not apply is shown nowhere). */
export function questionApplies(facts: readonly string[], context: FactContext): boolean {
  return facts.every((fact) => factApplies(fact, context));
}

/**
 * The context, read from the one case file: its court, the person's side and whether anything is filed, each only when
 * the file holds it as answered (a start answer counts). Unknown stays unknown: nothing is ruled out on a guess.
 */
export function contextOfFile(file: unknown): FactContext {
  const slots = (file && typeof file === "object" ? file : {}) as Record<string, { state?: string; value?: unknown } | undefined>;
  const held = (fact: string) => (slots[fact]?.state === "answered" ? slots[fact]?.value : undefined);
  const court = held("court");
  const side = held("side");
  const ownClaimYes = slots.defendantsClaim?.state === "answered" && (slots.defendantsClaim as { confirmed?: boolean }).confirmed === true && (slots.defendantsClaim.value === true || /^yes\b/i.test(String(slots.defendantsClaim.value ?? "")));
  const againstOther = OWN_CLAIM_AGAINST_OTHER.test(String((file as { answers?: Record<string, string> } | null)?.answers?.["sc-own-claim-against"] ?? ""));
  return {
    court: court === "small-claims" || court === "civil" || court === "family" ? court : null,
    side: side === "bringing" || side === "responding" ? side : null,
    nothingFiled: held("filed") === false && side !== "responding",
    // The kind only as the person's own (answered or confirmed): a story value waiting on its confirm is a guess.
    claimKind: slots.claimKind?.state === "answered" && (slots.claimKind as { confirmed?: boolean }).confirmed === true && typeof slots.claimKind.value === "string" ? slots.claimKind.value : null,
    // The own-claim yes as the person's answer (results/scResults.ts ownClaimOf reads it the same way), and whom it is
    // against: each said only when true, so a case with no own claim has the same context as before.
    // The map decides: the step on the case asks the day the defendant's claim was served (stepAsks.ts), or the person has already given it.
    // Or the papers the person got are a Defendant's Claim (Form 10A): its day is that claim's own fact, as caseFile.ts gives an
    // older start answer's day (site owner's live test, 29 Dec 2026, item 9: the day is now asked after the story, by this rule).
    ...(stepAsksDateQuestion(slots.stage?.value, "sc-date-defendants-claim-served") || slots.claimAgainstYouServedDate?.state === "answered" || slots.claimAgainstYouServedDate?.state === "unsure" || DEFENDANTS_CLAIM_PAPERS.has(String(held("papers") ?? "")) ? { servedWithDefendantsClaim: true } : {}),
    ...(ownClaimYes ? { ownClaim: true } : {}),
    ...(ownClaimYes && againstOther ? { ownClaimAgainstOther: true } : {}),
  };
}
