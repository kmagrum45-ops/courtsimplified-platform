/**
 * THE NEW SMALL CLAIMS FLOW'S WORDS, BY ID (site owner, 26 Nov 2026: one shared place for every piece of user text).
 *
 * The screens of app/builder/_flow/ read their words from here only. Plain words; states no law. A form's number is the
 * form the owner named (Form 10A), offered only to the person being sued who says they have their own claim; no other statement is made about it.
 */
import { QUESTIONS_PAGE_HEADING } from "./askCopy";

export const FLOW_STEP_HEADINGS = {
  reading: "Here is what we understood",
  questions: QUESTIONS_PAGE_HEADING,
  review: "Check everything before you continue",
  forms: "Your forms",
} as const;

/** The Understood step. */
export const UNDERSTOOD_INTRO = "We read your story. Check each line: say Yes if it is right, or tell us it is not.";
export const UNDERSTOOD_YES_ALL = "Yes, all of this is right";
export const UNDERSTOOD_NOTHING = "We did not find anything in your story to check here.";
/** A fact the person answered "I'm not sure" or "I do not know yet", or emptied: shown as not known, with Change (29 Nov 2026,
 *  findings A and B). Never "Not answered yet": they did answer. */
export const NOT_KNOWN_YET = "Not known yet";
/** The example words in a date question's box, on the Questions page and the review (a rough date is fine; 30 Nov 2026, rule (v)). */
export const DATE_BOX_EXAMPLE = "For example: August 2026, or 2026-08-15";
/** The Case page's confirmed screen when the next step is built from the record (flow/stepFromRecord.ts; 30 Nov 2026, rule
 *  (w)): it is never "not shown yet", since it is made from the confirmed answers whenever it is opened. */
export const CASE_NEXT_STEP_READY = "Your next step is ready. Open it from your confirmed information; nothing needs to be answered again.";
/** The labels of the Questions page's answers with no slot of their own, on the review and the case page (finding A). */
export const FLOW_ANSWER_LABELS: Readonly<Record<string, string>> = {
  claimServed: "Whether the claim was served",
  claimIssuedDate: "Date on the issued claim",
  publication: "What was said, and who saw or heard it",
  completionDate: "When the work was to be finished",
  noticeToContractor: "Whether the contractor was told first",
  responseFacts: "The facts you disagree with",
  admission: "What you accept you owe",
  // The person being sued's own claim (site owner, 1 Dec 2026).
  ownClaimAmount: "Amount of your own claim",
  ownClaimFor: "What your own claim is for",
  ownClaimAgainst: "Who your own claim is against",
  ownClaimConnection: "How your own claim connects to the claim against you",
};
/** The "Kind of claim" line's value before the person picks one (site owner, 29 Nov 2026, finding E). */
export const KIND_NOT_CHOSEN = "not chosen yet";
export const FLOW_CONTINUE = "Continue";
/** The Understood step's lines for facts with no slot of their own (flow/storyStated.ts STATED_EXTRAS). */
export const UNDERSTOOD_EXTRA_LABELS = { paymentHistory: "What was paid", settlementEfforts: "What you have tried to settle it", completionDate: "When the work was to be finished" } as const;
/** The person's own details on "What we have so far" (caseFile/storyLines.ts heldExtraLines). */
/** The person's own name on "What we have so far" (heldExtraLines; 30 Nov 2026, sizing cause 4). */
export const OWN_NAME_LABEL = "Your name";
export const OWN_DETAIL_LABELS = { street: "Your street address", city: "Your city or town", province: "Your province", postalCode: "Your postal code", phone: "Your phone number", email: "Your email address" } as const;
/** A filled form's empty boxes that only some people fill (FilledForm.tsx). */
export const OPTIONAL_BOXES_EMPTY = (count: number) => (count === 1 ? "1 box is only for some people and is empty" : `${count} boxes are only for some people and are empty`);
export const OPTIONAL_BOXES_INTRO = "Add these only if you have them.";
/** Which party is asked, on the Parties step: never the same question twice on a page. */
export const PERSON_OR_COMPANY = (party: string) => `${party}: a person or a company?`;
/** Between two labels whose fact is the same sentence of the story (flow/oncePerScreen.ts). */
export const LABELS_TOGETHER = " · ";

/** The Questions page. */
export const QUESTIONS_LEFT = (count: number) => (count === 1 ? "1 question left" : `${count} questions left`);
export const QUESTIONS_NONE_LEFT = "Nothing is left to ask for now.";
export const QUESTIONS_SAVE = "Save my answers";
/** The defamation question, with only the parts still missing (missingFacts.ts publicationWords). */
export const PUBLICATION_PARTS = { words: "What exact words were said or written?", wordsAndWho: "What exact words were said or written, and who received or saw them?" } as const;
/** A yes-or-no question's two answers, saved as these words (the old review's own values, IntakeReviewPanel.tsx). */
export const FLOW_YES_NO = ["Yes", "No"] as const;

/** The Review step. */
export const REVIEW_INTRO = "This is everything your case holds now. Change anything that is not right.";
export const REVIEW_CONFIRM = "Continue";
export const REVIEW_CHANGE = "Change";
export const REVIEW_CHANGE_SAVE = "Save";

/** The Forms step. */
/** The results step's card for the person being sued's own claim, after their yes (results/ownClaimStep.ts, 1 Dec 2026):
 *  its heading, and the line beside the deadline once the counted day has passed (the stage's own leave words follow). */
export const OWN_CLAIM_CARD_HEADING = "Your own claim (a defendant's claim)";
/** Beside a Questions page box the story answers (the own claim's amount and reasons): puts the story's words in the box. */
export const USE_STORY_WORDS = "Use these words";
export const OWN_CLAIM_DEADLINE_PASSED = "That day has passed.";
/** Asked once of the person being sued (site owner's words, 28 Nov 2026); only yes offers Form 10A. */
export const OWN_CLAIM_QUESTION = "Do you have your own claim against the person who sued you?";
/** Beside a filled form whose filling the owner has not marked reviewed (Form 10A, #569 "needs review"). */
export const FORM_NEEDS_REVIEW = (form: string) => `Needs review: how the site fills ${form} has not been reviewed yet. Check every box against the official form.`;
export const EVIDENCE_HEADING = "Evidence people often gather for this kind of claim";
export const EVIDENCE_GENERAL = "General information for this kind of claim. It does not look at your own facts.";

/** The Forms step's way on to the results step (site owner, 27 Nov 2026: "Forms leads nowhere", acceptance rule (t)). */
export const FLOW_SEE_NEXT_STEP = "See your next step";

/** The results step (block table, approved 27 Nov 2026). Headings only: every line under them is the catalogue's or the
 * stage map's own stored text. */
export const RESULTS_HEADINGS = {
  deadlines: "Deadlines",
  checklist: "What you will need to show",
  law: "The law for this kind of claim",
  considerations: "What the other side may raise",
  notes: "Rules about this kind of claim",
  next: "What you can do next",
  sources: "Sources",
} as const;
/** The same blocks for the person being sued (their side's view, intake/roleView.ts). Headings only; they state no law. */
/** The results checklist's two buttons on each item (Chrome on #580 (K); the Form 7A section's own words). */
export const RESULTS_ELEMENT_HAVE = "I have this";
export const RESULTS_ELEMENT_DONT = "I don't have this";
/** Under the kind list when it shows only the kinds that fit the story (site owner, 30 Nov 2026, H). */
export const KINDS_SHOW_ALL = "Show all kinds of claim";
export const RESULTS_HEADINGS_RESPONDING = { checklist: "About the claim against you", considerations: "What you may be able to raise" } as const;
/** A source's verified date, as the site writes it elsewhere ("verified 2026-10-06"). */
export const RESULTS_VERIFIED = (date: string) => `verified ${date}`;
/** "What you can do next": the old results page's own button words (builder page, old block 12), plus the way back to Review. */
export const RESULTS_ACTIONS = { casePage: "Open your case page", documents: "Add documents and evidence", forms: "Check official forms", change: "Change your answers" } as const;
/** Before the kind of claim is confirmed nothing from the catalogue shows (hidden by default). */
export const RESULTS_NO_KIND = "Confirm the kind of claim on the review to see what applies to it.";
/** Opens every snow-and-ice notice line in the deadlines block (site owner, 27 Nov 2026), before the item's own words. */
export const SNOW_ICE_OPENING = "If snow or ice was involved:";
