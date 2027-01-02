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
/** The way to another step, beside a step already shown (page 2's card and page 1's start question; round of 10 Dec 2026, 3.8). */
export const CHOOSE_ANOTHER_STEP = "Not right? Choose another step";

/** "Choose another step": the person's own steps, then the other side's (site owner, 21 Dec 2026, decision 2). */
export const YOUR_STEPS = "Your steps";
export const OTHER_SIDES_STEPS = "The other side's steps";

/**
 * The stage groups' names, the court's terms, each court in court order (site owner, 21 Dec 2026, decision 2, approved word
 * for word). Which step is in which group: stage-map/stepStages.ts.
 */
export const STEP_GROUP_NAMES = {
  "small-claims": {
    "before-start": "Before you start",
    starting: "Starting a claim",
    serving: "Serving the claim",
    defence: "Defence or default",
    "settlement-conference": "Settlement conference",
    trial: "Trial",
    "after-judgment": "After judgment (collecting or paying)",
    offers: "Offers to settle",
    motions: "Motions",
  },
  family: {
    "before-start": "Before you start",
    starting: "Starting a case",
    serving: "Serving the documents",
    answering: "Answering the case",
    "case-conference": "Case conference",
    "settlement-conference": "Settlement conference",
    "trial-management-conference": "Trial management conference",
    trial: "Trial",
    "after-order": "After the order (enforcing or changing it)",
    offers: "Offers to settle",
    motions: "Motions",
  },
  civil: {
    "before-start": "Before you start",
    starting: "Starting a claim",
    serving: "Serving the claim",
    defence: "Statement of defence or default",
    discovery: "Documents and discovery",
    mediation: "Mediation",
    pretrial: "Pre-trial conference",
    trial: "Trial",
    "after-judgment": "After judgment (enforcement)",
    offers: "Offers to settle",
    motions: "Motions",
  },
} as const;

/**
 * An optgroup's label: the stage's name; while the other side's steps are listed too, after "Your steps" or "The other side's
 * steps", so the two never read alike.
 */
export function stepGroupLabel(court: keyof typeof STEP_GROUP_NAMES, group: string, mine: boolean, bothSides: boolean): string {
  const name = (STEP_GROUP_NAMES[court] as Record<string, string>)[group] ?? group;
  return !bothSides ? name : `${mine ? YOUR_STEPS : OTHER_SIDES_STEPS}: ${name}`;
}
/** The example words in a date question's box, on the Questions page and the review (a rough date is fine; 30 Nov 2026, rule (v)). */
export const DATE_BOX_EXAMPLE = "For example: August 2026, or 2026-08-15";
/**
 * Page 1's question for the day the papers reached the person responding (servedDate), asked under the story only when the
 * story did not give it (missingFacts.ts FLOW_QUESTIONS). The words the start questions used for it until the site owner's
 * live test of 29 Dec 2026, item 9 ("the story comes first, and a fact the story gives is never asked"), moved here from
 * SituationQuestions.tsx so the question reads the same.
 */
export const SERVED_DAY_QUESTION = "What day did you get the papers?";
/** The day papers came cannot be after today (item 12; the start question's own words, kept when the question moved to page 1). */
export const SERVED_DAY_AFTER_TODAY = "That day is after today. Please give the day you got the papers.";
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
  // Neutral words (2 Dec 2026, live run of #630: the line showed its raw id): a private statement never shows "newspaper"
  // or "broadcast" on page 2 (owner's key), and the person still sees and can change their answer (CLAUDE.md s. 4).
  publishedInNewspaperOrBroadcast: "Whether the words were published in the media",
  // Approved by the site owner, 28 Dec 2026 (item 1; live L-1 showed "startDateWritten" and "letterCancelled" as labels).
  startDateWritten: "Start date written in the agreement",
  letterCancelled: "Your letter said you were cancelling",
  // Approved by the site owner, 28 Dec 2026 (row 274; until then the question's own words showed).
  estimateExceeded: "Charged more than the estimate",
  // The court office the claim is filed at (finding 5; #623's live run showed the line under its raw id). By its question
  // id: the fact is read only through the case file (test:case-file-guard).
  "sc-court-office": "Court office where the claim is filed",
  // The claim number (B2, 15 Dec 2026): by its fact, so both sides' questions show under one label.
  courtFileNumber: "Claim number",
  // The person being sued's own facts (the owner's live test of S3, 27 Dec 2026, item 5 (b): "under 'Your side of what happened', not 'The facts you disagree with'").
  responseFacts: "Your side of what happened",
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
export const UNDERSTOOD_EXTRA_LABELS = { paymentHistory: "What was paid", settlementEfforts: "What you have tried to settle it", completionDate: "When the work was to be finished", responseFacts: "Your side of what happened", claimAgainst: "The claim against you", contractPrice: "Contract price", amountPaid: "Amount paid", defenceFiledDate: "Day the defence was filed", interestFrom: "Interest claimed from", interestUnder: "Interest claimed under", interestRate: "Interest rate agreed" } as const;
/**
 * Under the interest suggestion's two lines on page 2 (flow/interestSuggestion.ts; site owner, 27 Dec 2026, late night,
 * decision 1: "editable, with the source shown"). `lead` is ours (needs the owner's review); `quote` is the official text word
 * for word: Form 7A's instructions (docs/sources/forms/scr-7a-aug22-en-fil.pdf) and the Courts of Justice Act, s. 128 (1)
 * (docs/sources/corpus/cja-courts-of-justice-act.txt, lines 6108-6111).
 */
export const INTEREST_SUGGESTED = {
  under: {
    lead: "Suggested because your story asks for interest and names no agreed rate. Form 7A's instructions say:",
    quote: "You and the defendant may have a contract that sets an annual interest rate. If so, use that rate. If not, claim the Courts of Justice Act interest rate",
    source: "Form 7A, Plaintiff's Claim (Aug. 1, 2022), instructions",
    href: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/07a/scr-7a-aug22-en-fil.pdf",
  },
  from: {
    lead: "Suggested as the day you said it happened. The Courts of Justice Act, s. 128 (1), says interest is",
    quote: "calculated from the date the cause of action arose to the date of the order",
    source: "Courts of Justice Act, s. 128 (1)",
    href: "https://www.ontario.ca/laws/statute/90c43",
  },
} as const;
/** The amount paid by who paid, read from its sentence (site owner, 9 Dec 2026, item 2 and the decision after it). A third
 *  party: "Paid by your insurer: $1,000"; a third party's payment is never the person's. */
/**
 * A kind's own word for its item, by kind id (round of 18 Dec 2026, E9: "'Amount paid' → 'Amount paid for the car' (the
 * kind's own word for the item)"). Only the owner's own example; a kind with no word keeps "Amount paid".
 */
export const KIND_ITEM_WORDS: Readonly<Record<string, string>> = { "sc-claim-used-vehicle-private-sale": "the car" };
/** The amount paid's plain label with the kind's item (flowAnswers.ts amountPaidLabel). */
/**
 * Page 1's question for a part of the claim the story names without a figure (site owner, 29 Dec 2026, item 1: "what I paid to
 * replace my TV" is asked "How much did you pay to replace your TV?", the owner's own words for that shape). The part's words
 * in the person's own voice turned to "you": "what I paid ..." asks "How much did you pay ...?", "what I spent ..." and "what
 * I lost ..." likewise, "what it cost ..." asks "How much did it cost ...?". Any other shape ("the cost of ...") asks "How much
 * was <the part>?" -- NOT YET APPROVED by the owner (listed in the PR); no saved story has one.
 */
export function AMOUNT_PART_QUESTION(part: string): string {
  const you = (words: string) => words.replace(/\bmy\b/gi, "your").replace(/\bmine\b/gi, "yours").replace(/\bme\b/gi, "you").replace(/\bI\b/g, "you").replace(/\bwe\b/gi, "you").replace(/\bour\b/gi, "your").replace(/\bus\b/gi, "you");
  const trimmed = part.trim().replace(/[.?!]+$/, "");
  const verbs: Record<string, string> = { paid: "pay", spent: "spend", lost: "lose" };
  const paid = /^what\s+(?:I|we)\s+(paid|spent|lost)\b\s*(.*)$/i.exec(trimmed);
  if (paid) return `How much did you ${verbs[paid[1].toLowerCase()]}${paid[2] ? ` ${you(paid[2])}` : ""}?`;
  const hadTo = /^what\s+(?:I|we)\s+had\s+to\s+pay\b\s*(.*)$/i.exec(trimmed);
  if (hadTo) return `How much did you have to pay${hadTo[1] ? ` ${you(hadTo[1])}` : ""}?`;
  const cost = /^what\s+it\s+cost\b\s*(.*)$/i.exec(trimmed);
  if (cost) return `How much did it cost${cost[1] ? ` ${you(cost[1])}` : ""}?`;
  return `How much was ${you(trimmed.charAt(0).toLowerCase() + trimmed.slice(1))}?`;
}
/**
 * "Change" on an amount made of parts (site owner, 29 Dec 2026, item 1: "if parts exist, editing the total asks which part
 * changed"; ChangeAnswer.tsx). The ask is the owner's own words; the total line and the note are ours -- NOT YET APPROVED
 * (listed in the PR).
 */
export const AMOUNT_PART_CHANGE_ASK = "Which part changed?";
export const AMOUNT_PART_CHANGE_TOTAL = (total: string) => `The total is the parts added up: ${total}.`;
export const AMOUNT_PART_CHANGE_UNREADABLE = (parts: string) => `This was not saved: write an amount in numbers for ${parts}, for example $420.`;
export const AMOUNT_PAID_FOR = (item: string) => `Amount paid for ${item}`;
export const AMOUNT_PAID_BY = (who: string) => `Paid by ${who}`;
/** The other side paid the person (story b0), and the person paid (story 26): site owner's decision of 9 Dec 2026, #715. */
export const AMOUNT_PAID_TO_YOU = "Paid to you";
export const AMOUNT_PAID_BY_YOU = "Paid by you";
/** The story's own sentence beside a figure, so who paid whom is clear (site owner, 9 Dec 2026, decision 1). */
export const STORY_SAYS = (sentence: string) => `(the story says: “${sentence}”)`;
/**
 * A figure the story offers that "Yes, this is right" does not confirm (the claim against the person): the site's wording
 * before #715, kept, since "from your story, not yet confirmed" would promise the Yes path (second review of 13ee1dde).
 */
export const STORY_OFFERED = (quote: string) => (quote.trim() ? `(the story says: “${quote.trim()}”; not confirmed yet)` : "(the story says this; not confirmed yet)");
/** A fact the AI read from the story, not yet the person's (site owner, 9 Dec 2026), on every page that shows it. */
export const STORY_NOT_CONFIRMED = (quote: string) => (quote.trim() ? `(from your story, not yet confirmed: “${quote.trim()}”)` : "(from your story, not yet confirmed)");
/** The same, as the AI is told it (its prompt's fact lines and the research's kind line): never "as they gave it". */
export const FROM_STORY_NOT_CONFIRMED = "from the story, not yet confirmed";
/** A date the reading worked out rather than read (site owner, 9 Dec 2026): "the day before" a written day. */
export const WORKED_OUT_FROM = (quote: string) => `(worked out from: “${quote.trim()}”; not yet confirmed)`;
/** The one review page's confirmation of every fact read from the story (site owner, 9 Dec 2026). */
export const STORY_CONFIRM_ASK = "The lines marked “from your story, not yet confirmed” are what we read in your story. Check each one, change any that is wrong, then confirm them. Until you do, none of them fills your form or counts a deadline.";
export const STORY_CONFIRM_YES = "Yes, this is right";
export const STORY_CONFIRMED = "Confirmed. These are now your answers.";
/** A guidance route's refusal while a Small Claims case has not reached page 2 yet (intakeReview.ts confirmedIntakeRevision; site owner, 10 Dec 2026, round 0.3). */
export const CONFIRM_ON_TOGETHER_FIRST = `Check your case on “Your case, together” first, and press “${STORY_CONFIRM_YES}” if it asks you to.`;
/** A guidance route's refusal when the Small Claims answers changed while it ran, or are not saved yet in this tab: never "confirm again" (round 0.3). */
export const ANSWERS_CHANGED_TRY_AGAIN = "Your answers changed while this was loading. Please try again.";
/** The dashboard's line when the person's cases did not load, or did not load in time (reg6 R68). */
export const DASHBOARD_LOAD_FAILED = "Your cases could not be loaded. Please refresh the page.";
/** The case pages of a Small Claims case whose questions (page 1) are not finished: no review to confirm, the questions to finish (round 0.3). */
export const QUESTIONS_NOT_FINISHED_HEADING = "Finish your questions first";
export const QUESTIONS_NOT_FINISHED = "Some of your questions are not answered yet. Answer them, and your case pages open again.";
export const CONTINUE_QUESTIONS = "Continue your questions";
/** A worked-out date whose sentence is already quoted on the page (flow/storyNotes.ts: each sentence quoted once). */
export const WORKED_OUT_NOT_CONFIRMED = "(worked out from your story, not yet confirmed)";
/** A day written in numbers with two readings ("03/04/2026"), both shown: "March 4, 2026 or April 3, 2026" (site owner, 11 Dec 2026, story 15). */
export const OR_OTHER_READING = "or";
/** Under the two days on "Your case, together": the person chooses; "Yes, this is right" never chooses for them. */
export const TWO_READINGS_CHOOSE = "Your story writes this date in numbers, which can be read two ways. Which day is it?";
/** The step's dates box beside a day read from the story and not yet confirmed: never asked again, counted once confirmed. */
export const DATE_WAITS_FOR_CONFIRM = "Once you confirm it under “Your case, together”, we count your deadline from it.";
/**
 * A day the story writes outright, not yet confirmed (site owner, 9 Dec 2026, decision 1 after #715): the deadline counted as
 * if it is right, said as conditional, on every page. `when` is IF_STORY_DATE_WHEN's. The link's words follow it
 * (IF_STORY_DATE_CONFIRM_LEAD, then STORY_DATE_RIGHT_LINK linked to page 2, then "."). A passed day says "was ... and has passed".
 */
export const IF_STORY_DATE_RIGHT = (day: string, deadline: string, when: string, passed: boolean): string =>
  passed ? `If ${day} is right, your deadline was ${deadline}, and it has passed.` : `If ${day} is right, your deadline is ${deadline} (${when}).`;
export const IF_STORY_DATE_WHEN = (daysAway: number): string => (daysAway === 0 ? "today" : daysAway === 1 ? "tomorrow" : `${daysAway} days`);
/**
 * Under a deadline counted from the day it happened: the event of the person's story it counts from (site owner, 16 Dec
 * 2026, wording approved: "Counted from August 15, 2026: Bought used Honda Civic (from your story, not yet confirmed)";
 * after "Yes, this is right" without the brackets). The event is caseFile/countedFrom.ts countedFromOf's.
 */
export const COUNTED_FROM = (day: string, label: string, confirmed: boolean, last?: { day: string; closed: boolean } | null): string =>
  last
    ? // With the deadline's last day (site owner, 20 Dec 2026, T4 item 5: "Counted from May 14, 2026 (the fence was finished):
      // your last day is Sunday, May 14, 2028."). A statutory counted day on a closed day is never called THE last day
      // (nextStepPractical.ts deadlineLineFor): there it is the last day counted, and the card's closed-day line follows.
      `Counted from ${day} (${label})${confirmed ? "" : ` ${STORY_NOT_CONFIRMED("")}`}: ${last.closed ? "the last day counted is" : "your last day is"} ${last.day}.`
    : `Counted from ${day}: ${label}${confirmed ? "" : ` ${STORY_NOT_CONFIRMED("")}`}`;
/**
 * Under the Counted from line, when the person's story gives a later day they first found out (site owner, 20 Dec 2026, T4
 * round item 5, word for word with the day): a possible later start they would have to prove, never the counting date
 * (Limitations Act, 2002, s. 4 and s. 5 (1); docs/sources/corpus/limitations-act-2002.txt lines 110-127). The day is
 * caseFile/countedFrom.ts laterStart's.
 */
/**
 * The other words about a counted day, kept with COUNTED_FROM so the "counted from" words have one home (site owner, 31 Dec
 * 2026; test:one-deadline-source 4C). Unchanged from where they were written: the next-step card's arrival note
 * (StageAnswerPanel.tsx) and the dashboard reminder (case-workspace/upcomingDeadline.ts reminderLine).
 */
export const ARRIVAL_COUNTED_LEAD = (firstCopy: boolean): string =>
  firstCopy ? "The safest date to act by, counted from the first day a copy reached your home: " : "Counted from the day you gave: ";
export const REMINDER_PASSED = (title: string, day: string): string =>
  `${title}: the date counted from what you gave, ${day}, has passed. Open the case to see what comes next.`;
export const REMINDER_COMING = (title: string, day: string, when: string): string =>
  `${title}: ${day}, ${when}. Counted from the dates you gave; check it against your court papers.`;
/** The next-step card's button that counts the step's deadline from the days typed in its dates box, and the link to that box
 * beside a counted deadline on the Timeline and the Case file (R97, owner 29 Dec 2026). */
export const COUNT_MY_DEADLINE = "Count my deadline";
/** What "Count my deadline" confirms once the count is saved: the counted day (R80, site owner, 1 Jan 2027). */
export const YOUR_LAST_DAY = (day: string, passed: boolean): string => (passed ? `Your last day was ${day}.` : `Your last day is ${day}.`);
export const LATER_START = (day: string): string =>
  `Your story says you first saw the problem on ${day}. If you can show you could not have known before then, the two years may start that day instead (Limitations Act, s. 4 and 5(1)). We count from the earlier date so you don't miss it.`;
/**
 * The municipal 10-day notice's injury day, read from the story (check 21, site owner 11 Dec 2026: the notice "keeps its
 * urgent warning but says 'If <day> is right' too"). The counted standing follows it, in the deadline engine's own words.
 */
export const IF_STORY_INJURY_DAY_RIGHT = (day: string, quote: string): string =>
  `If ${day} is right${quote.trim() ? ` (your story says: “${quote.trim()}”)` : ""}, here is the count:`;
export const IF_STORY_DATE_CONFIRM_LEAD = "Confirm it on";
export const STORY_DATE_RIGHT_LINK = "Your case, together";
/** The person's own details on "What we have so far" (caseFile/storyLines.ts heldExtraLines). */
/** The person's own name on "What we have so far" (heldExtraLines; 30 Nov 2026, sizing cause 4). */
export const OWN_NAME_LABEL = "Your name";
/**
 * The case file's lines for the parties' details and the court office's address (owner's round of 18 Dec 2026, E7: "court
 * office address, every party's phone and email, ... Stoneline's details"). Plain labels; no law.
 */
// A named party's own detail on its own line: the own claim's someone else (E7), and every party beyond the one the case
// page's other lines show (storyLines.ts morePartyLines; paid run 51358604576, S1: Linda's and Gary's details on no page).
const addressOfNamed = (name: string) => `Address of ${name}`;
const phoneOfNamed = (name: string) => `Phone number of ${name}`;
const emailOfNamed = (name: string) => `Email address of ${name}`;
/** A party's business or other name, by their name (two or more on the other side; the owner, 28 Dec 2026, item 6). */
const otherNameOfNamed = (name: string) => `Business name or other name of ${name}`;
export const CASE_FILE_DETAIL_LABELS = {
  officeAddress: "Court office address",
  otherPartyPhone: "Their phone number",
  otherPartyEmail: "Their email address",
  ownClaimPartyAddress: addressOfNamed,
  ownClaimPartyPhone: phoneOfNamed,
  ownClaimPartyEmail: emailOfNamed,
  partyAddress: addressOfNamed,
  partyPhone: phoneOfNamed,
  partyEmail: emailOfNamed,
  partyOtherName: otherNameOfNamed,
} as const;

export const OWN_DETAIL_LABELS = { street: "Your street address", city: "Your city or town", province: "Your province", postalCode: "Your postal code", phone: "Your phone number", email: "Your email address" } as const;
/** A filled form's empty boxes that only some people fill (FilledForm.tsx). */
/** A filled form, or the Forms tab's "Missing information" for the step's forms, with no box missing (FilledForm.tsx, FormBlanks.tsx). */
export const ALL_BOXES_FILLED = "Every box the site fills is filled from your case.";
/**
 * The Forms tab's "Missing information" with no step chosen (owner, 16 Dec 2026: "never blank"), the owner's own words. Its
 * first words are the link to the step (FormBlanks.tsx): CHOOSE_STEP_FOR_BLANKS.link, then CHOOSE_STEP_FOR_BLANKS.rest.
 */
export const CHOOSE_STEP_FOR_BLANKS = { link: "Choose your step", rest: " to see which form boxes are missing" } as const;
export const OPTIONAL_BOXES_EMPTY = (count: number) => (count === 1 ? "1 box is only for some people and is empty" : `${count} boxes are only for some people and are empty`);
export const OPTIONAL_BOXES_INTRO = "Add these only if you have them.";
/**
 * The other party's entry on the Parties step when the child did it (results/scResults.ts parentAsk; round of 10 Dec 2026,
 * Part 3.6). Approved by the site owner word for word, 15 Dec 2026 (in place of wording A). Offered with Yes / No / I'm not
 * sure, as every story value; its law is s. 2 (1) of the Parental Responsibility Act, 2000, shown with its source.
 */
export const CHILD_PARENT_NAME_HINT = "Your story says the person who did it is under 18 (not yet confirmed). Under the Parental Responsibility Act, 2000, s. 2 (1), the owner of property a child damaged may bring a Small Claims Court action against a parent of the child. If you are claiming against a parent, enter the parent's name here.";
/** Which party is asked, on the Parties step: never the same question twice on a page. */
export const PERSON_OR_COMPANY = (party: string) => `${party}: a person or a company?`;
/** A party detail's label wherever one is asked (the Parties step, PartiesStep.tsx; the own claim's someone else, CaseQuestions.tsx). */
export const PARTY_DETAIL_LABELS = {
  companyName: "Company's full legal name", firstName: "First name", secondName: "Second name", lastName: "Last name", fullName: "Name",
  alsoKnownAs: "Also known as", street: "Street address (number, street, apartment or unit)", city: "City or town", province: "Province", postalCode: "Postal code",
  phone: "Phone number", email: "Email address",
  repName: "Representative's name", repLso: "Representative's Law Society of Ontario number", repStreet: "Representative's street address", repCity: "Representative's city or town",
  repProvince: "Representative's province", repPostalCode: "Representative's postal code", repPhone: "Representative's phone number", repEmail: "Representative's email address",
} as const;
/**
 * The one province picker (app/_components/ProvincePicker.tsx; owner's fix list of 22 Dec 2026, item 7; our own words): the
 * empty choice, the choice for an address outside Canada, and the box that opens for it.
 */
export const PROVINCE_PICKER = {
  choose: "Choose a province or territory",
  outside: "Outside Canada",
  outsideLabel: (label: string) => `${label}: state, province or country outside Canada`,
} as const;
/**
 * The witnesses, experts and contact people on the Parties step (BIG TEST 1, item 6, 19 Dec 2026; our own words, listed for the
 * owner): the heading, a line on what each is for, each role's name and add button, and the boxes (the parties' labels where
 * the box is the same). No law is stated: who may be called, and how, is the step map's.
 */
export const CASE_PEOPLE = {
  heading: "Witnesses and other people",
  // The people the story names are confirmed on page 2 with everything else (T4 round of 20 Dec 2026, item 3; our own words).
  intro: "People who are not parties but can help with your case. The people your story names are on “Your case, together” to confirm. Add anyone else here.",
  // "involved" (fix list of 22 Dec 2026, item 6b; our own words around the owner's "others involved", listed for the owner).
  role: { witness: "Witness", expert: "Expert", contact: "Contact person at a company", involved: "Also involved" },
  roleHint: {
    witness: "Someone who saw or heard what happened.",
    // Not a business that only wrote a quote or estimate (owner's live Chrome test of 29 Dec 2026, item 8).
    expert: "Someone who examined or inspected something and reported on it, such as a technician who wrote a diagnosis.",
    contact: "The person you dealt with at a company you are suing or being sued by.",
    involved: "A person or business that was part of what happened, such as a tow company or a car rental, but did not see or hear it.",
  },
  add: { witness: "Add a witness", expert: "Add an expert", contact: "Add a contact person", involved: "Add someone else involved" },
  labels: {
    fullName: "Name", organisation: "Company or organisation", title: "Their job or title",
    street: PARTY_DETAIL_LABELS.street, city: PARTY_DETAIL_LABELS.city, province: PARTY_DETAIL_LABELS.province, postalCode: PARTY_DETAIL_LABELS.postalCode,
    phone: PARTY_DETAIL_LABELS.phone, email: PARTY_DETAIL_LABELS.email,
  },
  remove: "Remove",
  change: "Change",
} as const;
/** Another name a party uses, on the Parties step (round of 15 Dec 2026, B5): the person's own entry in the site owner's words,
 *  another party's from its point of view (draft). Asked with " (if any)"; held, the label alone. Fills the forms' "Also known as". */
/** A further party's entry: copy the first one's address and phone (the owner's own words, live test of L-1, 27 Dec 2026, item 3). */
export const SAME_ADDRESS_AS = (who: string) => `Same address as ${who}`;
export const ALSO_KNOWN_AS_LABEL = { you: "Other name you use (also known as)", other: "Business name or other name they use", ifAny: " (if any)", add: "Add other name" } as const;
/**
 * The Parties step's two links to the optional boxes (round of 15 Dec 2026, E9: "separate 'Add phone and email' from 'Add a
 * representative'"), by whose entry it is and, for the second name, whether it is a company (a company has none). The
 * person's own phone and email are always asked, so their first link is the second name alone. UI words; they state no law.
 * The contact link names only the details still missing, neither held nor given by the story (owner's fix list of 22 Dec
 * 2026, item 10; parties/partyMore.ts missingForLink): "Add an email (if you have one)"; the same details missing give the
 * approved words of 15 Dec ("Add a phone number or email (if you have them)").
 */
export const PARTY_MORE_LINKS = {
  contact: (missing: readonly string[]): string => {
    const words = (["phone", "email", "secondName"] as const).filter((detail) => missing.includes(detail)).map((detail) => ({ phone: "phone number", email: "email", secondName: "second name" })[detail]);
    if (!words.length) return "";
    const listed = words.length === 1 ? words[0] : `${words.slice(0, -1).join(", ")} or ${words[words.length - 1]}`;
    return `Add ${/^[aeiou]/.test(listed) ? "an" : "a"} ${listed} (if you have ${words.length === 1 ? "one" : "them"})`;
  },
  representative: (you: boolean): string => (you ? "Add your representative (if you have one)" : "Add their representative (if they have one)"),
} as const;
/**
 * "X OF Y" (the owner's live test of L-1, 27 Dec 2026, item 2): the story names a person "of" a business whose name has no
 * company word; page 1 asks once whom the claim is against (parties.ts againstQuestionOf), and, for a business, whether it
 * is incorporated, with "I don't know". Needs review (needs-review-wording.md section 43).
 */
export const AGAINST_WORDS = {
  question: "Who are you making the claim against?",
  person: (person: string, business: string) => `${person}, using the business name ${business} too`,
  business: (business: string) => `${business}, the business`,
  both: (person: string, business: string) => `Both: ${person} and ${business}`,
  incorporated: (business: string) => `Is ${business} incorporated?`,
  yes: "Yes", no: "No", unknown: "I don't know",
  /** The name box of a business that is not incorporated, or not known to be: no "full legal name" is asked for. */
  businessName: "Business name",
} as const;
/** A party's two kinds, as the buttons and the held line say them. */
export const PARTY_KIND_WORDS = { person: "A person", company: "A company or business" } as const;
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
/**
 * The person being sued's own claim: the one point left UNVERIFIED (Dana's key, 2 Dec 2026; site owner, 3 Dec 2026):
 * whether the $50,000 limit applies to a defendant's claim. The site says to check with the court rather than guess.
 * States no law. What the plaintiff pays to answer it is no longer here: it is a defence, $77 (OWN_CLAIM_ANSWER_FEE).
 */
export const OWN_CLAIM_CHECK_WITH_COURT = "Whether the $50,000 limit applies to your own claim is not confirmed here: check with the court.";
/** Beside the $77 defence fee and its two rules, r. 10.03 and O. Reg. 332/16 s. 1 (2) para. 5 (site owner, 3 Dec 2026). */
// {party}: whoever the claim is against, by name (parties/ownClaimParty.ts ownClaimAgainstOf; round of 15 Dec 2026, E7:
// T2's claim is against Stoneline, not the plaintiff), or OWN_CLAIM_PARTY_UNNAMED while no name is held.
export const OWN_CLAIM_ANSWER_FEE = "If {party} disputes your own claim, they answer it with a defence (Form {form}). The fee to file a defence";
// "your own claim", never "your claim", for the person being sued (site owner, 4 Dec 2026; rule (sued)): shown on page 2 before
// its Yes since #919 confirms the other party's name there, after this answer (main runs 50695286728 and 50695289464, T2).
export const OWN_CLAIM_PARTY_UNNAMED = "the party your own claim is against";
/** "Your next step" on the Overview, above its cards, when the case has more than one deadline to come (UpcomingDeadlines.tsx; C1). */
export const UPCOMING_DEADLINES_HEADING = "Your deadlines, soonest first";
export const OWN_CLAIM_CARD_HEADING = "Your own claim (a defendant's claim)";
/** Beside a Questions page box the story answers (the own claim's amount and reasons): puts the story's words in the box. */
export const USE_STORY_WORDS = "Use these words";
/** Under page 1's claim-number question (B2, 15 Dec 2026) and its settlement conference question (G1b, 17 Dec 2026): what
 *  the person's own court papers give, each with the document it came from and the words it was read from; offered with
 *  the one control (UseSuggestion) until they say Yes (app/builder/_flow/CourtPaperSuggestions.tsx). */
export const FROM_COURT_PAPERS = { from: "From your documents, not yet confirmed:", says: "it says" } as const;
/**
 * Documents: the court papers the person was served, kept as a court paper, never as evidence (site owner, decision 3 of 29 Dec
 * 2026; flow/reviewLines.ts servedPapersOf). Our words, NOT YET APPROVED (listed in the PR).
 */
export const SERVED_PAPERS_HEADING = "Court papers you were served";
export const SERVED_PAPERS_NOTE = "These are court papers, not evidence. Add your copy with the upload button below.";
/**
 * The button under that note (app/cases/_components/ServedPaperUpload.tsx): the owner's words, R53 (27 Dec 2026, S3): "Upload
 * the Plaintiff's Claim you were served with", with the official title of the paper served (situation.ts FIRST_PAGES). Null
 * for any other answer ("other"): no button; the upload card below takes the file.
 */
export function servedPaperUploadLabel(title: string, officialTitles: readonly string[]): string | null {
  const official = officialTitles.find((one) => one === title.trim());
  // The owner's words write "Plaintiff's" with a straight apostrophe; the official titles carry a curly one.
  return official ? `Upload the ${official.replace(/’/g, "'")} you were served with` : null;
}
/**
 * Documents: an upload offered for the piece of evidence it may be, linked only on the person's press (site owner, decision 2
 * of 29 Dec 2026; evidence/uploadSuggestion.ts). Our words, NOT YET APPROVED (listed in the PR).
 */
export const UPLOAD_SUGGESTION = { lead: "May be your:", use: "Use it", failed: "That was not saved. Please try again." } as const;
/**
 * Under a question a document can answer, while the person's uploaded document is being read, and once it could not be read
 * or gave nothing for the question (site owner's own words, 18 Dec 2026). Drawn by the one component,
 * app/_components/DocumentReadingNote.tsx, on every page that offers values from documents.
 */
export const DOCUMENT_READING = {
  reading: "Still reading your uploaded document. You can type the answer yourself if you have it.",
  couldNotRead: "We couldn't read this from your document. Please type it in.",
} as const;
/**
 * The document a claim number was read from, when the person has given it no label and no type (owner, 16 Dec 2026, the
 * owner's words): its file name is shown HERE ONLY (the claim-number view, app/api/workspace/organisation/route.ts).
 */
export const UNLABELLED_UPLOAD_NAME = (fileName: string): string => `an uploaded document not labelled yet (${fileName})`;
export const OWN_CLAIM_DEADLINE_PASSED = "That day has passed.";
/** Asked once of the person being sued; only yes offers Form 10A. The site owner's words (round of 15 Dec 2026, E7), with
 *  Yes / No / I'm not sure. Whom it is against is asked after a yes (sc-own-claim-against). */
export const OWN_CLAIM_QUESTION = "Do you want to make a claim of your own in this case (a defendant's claim, Form 10A)?";
/** Above the boxes for the someone else the own claim is against (Part 3.7, site owner 11 Dec 2026): they fill Form 10A's
 *  "Defendant by Defendant's Claim" boxes. None is required: a box left empty says to fill it in by hand. */
export const OWN_CLAIM_PARTY_HEADING = "The person or company your own claim is against";

/**
 * A date the record holds, said in the first person in the affidavit outline when the story gave no sentence for it and
 * its label in copy/factLabels.ts speaks to the person (the served date's label). A2, owner's round of 18 Dec 2026: "first
 * person throughout". Only the facts whose label is in the second person: the others' labels are kept.
 */
export const AFFIDAVIT_SAYS = { servedDate: "I got the papers." } as const;
/** The affidavit outline's "Documents you refer to", for evidence the person said they have while nothing is uploaded (owner's round of 25 Dec 2026, item 8, word for word). */
export const AFFIDAVIT_NOT_UPLOADED = "(not uploaded yet)";
/** The name the story gives for that party, offered with its kind, so Yes confirms both ("Stoneline Concrete Ltd. (a company or business)"). */
export const OWN_CLAIM_PARTY_OFFER = (name: string, kind: string) => `${name} (${kind.charAt(0).toLowerCase()}${kind.slice(1)})`;
export const OWN_CLAIM_PARTY_HINT = "These go in the \"Defendant by Defendant's Claim\" part of Form 10A. Leave out anything you don't know.";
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
/**
 * THE LAW FOR YOUR SITUATION (site owner, 2 Dec 2026): the entries of the site's checked law list the reading picked for
 * this person, each shown in its own reviewed words with its source (results/lawAdvice.ts). These are the block's own
 * words around them; they state no law. When no picked entry passes the checks, the block says so plainly.
 */
export const LAW_FOR_YOU = {
  heading: "The law for your situation",
  none: "The site's checked law list has no entry for your situation yet.",
  source: "Source:",
  checked: "checked",
} as const;
/** The same blocks for the person being sued (their side's view, intake/roleView.ts). Headings only; they state no law. */
/** The results checklist's two buttons on each item (Chrome on #580 (K); the Form 7A section's own words). */
export const RESULTS_ELEMENT_HAVE = "I have this";
export const RESULTS_ELEMENT_DONT = "I don't have this";
/** The third button, on the points the person being sued may raise (site owner, 15 Dec 2026, round A4: their words). */
export const RESULTS_ELEMENT_UNSURE = "I'm not sure";
/**
 * Linking the person's documents to a checklist item (round of 10 Dec 2026, Part 2.4). UI words only: they say which
 * documents the person linked, never that a document proves anything.
 */
export const RESULTS_ELEMENT_LINK = "Which documents show this?";
export const RESULTS_ELEMENT_LINKED = "Your documents for this:";
/**
 * Under a checklist item the evidence the person confirmed already answers, before the item they listed, in their words
 * (results/evidenceCovers.ts; the owner's live test of T5, 24 Dec 2026, item 6). New wording: needs the owner's review.
 */
/**
 * Under the amount on page 2 and the Overview, what "What you want" asks for besides the money when its line is folded into
 * the amount (caseFile/moneyOnce.ts askedBesidesMoneyOf; the owner's live test of T5, 25 Dec 2026, fix 2: "Court costs: asked
 * for", the owner's words; the interest line in the same form). New wording: needs the owner's review.
 */
export const MONEY_ASKED_FOR = { costs: "Court costs: asked for", interest: "Interest: asked for" } as const;
export const RESULTS_ELEMENT_COVERED_BY = "From the evidence you listed:";
/** Under a checklist item, the parts of the amount claimed it supports (owner's item 3 of 25 Dec 2026: "each amount line in a claim must sit under a checklist item"). */
export const RESULTS_ELEMENT_AMOUNTS = "Part of the amount you are claiming:";
/**
 * The Documents page's list of the evidence the person said they have, each with its own upload button (item 6 of 24 Dec
 * 2026; app/cases/_components/EvidenceItems.tsx). New wording: needs the owner's review.
 */
export const EVIDENCE_ITEMS_COPY = {
  heading: "The evidence you said you have",
  intro: "Add a file for each one when you have it.",
  upload: "Upload a file for this",
  /** A witness the person listed (evidenceCovers.ts uploadableEvidenceOf): the person is not uploaded (the owner's live tests of 27 Dec 2026, item 7). */
  statement: "Add a written statement, if you have one",
  uploading: "Uploading…",
  added: "Added to your documents.",
  /** The checklist item a piece of evidence is linked to (owner's item 4 of 25 Dec 2026): "Shows: <item>", a suggestion the person can change. */
  shows: "Shows:",
  notLinked: "Not linked to a checklist item yet.",
  change: "Change",
  question: "Which checklist item does this show?",
  noneOption: "None of these",
  failed: "That could not be saved. Please try again.",
} as const;
export const RESULTS_ELEMENT_LINK_SAVE = "Save";
export const RESULTS_ELEMENT_LINK_CANCEL = "Cancel";
export const RESULTS_ELEMENT_NO_DOCUMENTS = "No documents uploaded yet.";
export const RESULTS_ELEMENT_ADD_DOCUMENTS = "Add documents";
/**
 * The same links set from a document's own details on the Documents tab (round of 15 Dec 2026, G4): the checklist items
 * this document shows. UI words only, as above. Save and Cancel are RESULTS_ELEMENT_LINK_SAVE / _CANCEL.
 */
export const DOCUMENT_LINKS = {
  question: "Which checklist items does this document show?",
  linked: "It shows:",
  none: "Not linked to a checklist item yet.",
  failed: "The links could not be saved. Please try again.",
} as const;
export const RESULTS_ELEMENT_LINK_COUNT = (linked: number, items: number) =>
  `You have linked a document to ${linked} of ${items} item${items === 1 ? "" : "s"}.`;
/** Under the kind list when it shows only the kinds that fit the story (site owner, 30 Nov 2026, H). */
export const KINDS_SHOW_ALL = "Show all kinds of claim";
export const RESULTS_HEADINGS_RESPONDING = { checklist: "About the claim against you", considerations: "What you may be able to raise" } as const;
/** A source's verified date, as the site writes it elsewhere ("verified 2026-10-06"). */
export const RESULTS_VERIFIED = (date: string) => `verified ${date}`;
/** A decision in Sources: the day its text was saved from the court's own site (decisionSaves.ts; site owner, 3 Dec 2026, #645 item 3). */
export const RESULTS_DECISION_SAVED = (date: string) => `saved from the court's own site ${date}`;
/** A decision in the Sources list, by its citation (a decision saved as a file has no public link here; CLAUDE.md s. 2). */
export const RESULTS_DECISION_SOURCE = (citation: string) => `Court decision, ${citation}`;
/** "What you can do next": the old results page's own button words (builder page, old block 12), plus the way back to page 1. */
export const RESULTS_ACTIONS = { casePage: "Open your case page", documents: "Add documents and evidence", forms: "Check official forms", change: "Change your answers" } as const;
/** Before the kind of claim is confirmed nothing from the catalogue shows (hidden by default). */
export const RESULTS_NO_KIND = "Choose the kind of claim on “Your case” to see what applies to it.";
/** Opens every snow-and-ice notice line in the deadlines block (site owner, 27 Nov 2026), before the item's own words. */
export const SNOW_ICE_OPENING = "If snow or ice was involved:";

/**
 * THE TWO PAGES (site owner, 1 Dec 2026: the Small Claims flow is two pages). Page 1, "Your case": the location and the
 * story, then every question still missing on the same page, saved as typed. Page 2, "Your case, together": what the case
 * holds, the next step, the forms, the deadlines, the checklist and the sources. Plain words; they state no law.
 */
export const PAGE_HEADINGS = { case: "Your case", together: "Your case, together" } as const;
/** Page 1, under the story once it is read. */
export const CASE_QUESTIONS_HEADING = QUESTIONS_PAGE_HEADING;
export const CASE_QUESTIONS_INTRO = "Your answers save as you type. Choose \u201cI'm not sure\u201d for anything you do not know yet.";
/** The quiet line beside an answer once it is saved, and beside a question answered "I'm not sure". */
export const ANSWER_SAVED = "Saved";
export const ANSWER_UNSURE_SAVED = "Saved as \u201cI'm not sure\u201d. You can still type an answer.";
/** The same, beside a drop-down: there is nothing to type in it (full review of 3 Dec 2026, I). */
export const ANSWER_UNSURE_SAVED_CHOICE = "Saved as \u201cI'm not sure\u201d. You can still choose an answer.";
/** Page 1's button to page 2, and what it says while it saves and opens. */
export const SHOW_MY_CASE = "Show me my case";
export const SHOW_MY_CASE_WORKING = "Saving and opening your case\u2026";
/**
 * Under the disabled button: what it waits for, each by its short label ("When it happened"), never its question again (the
 * questions are right above; repeating them made each read twice: live run of #646, 3 Dec 2026, rule (o)). A disabled
 * button always says why.
 */
export const SHOW_MY_CASE_WAITS = (items: string[]) => `Still needed: ${items.map((item) => item.trim().replace(/[.?!]+$/, "")).filter(Boolean).map((item, index) => (index === 0 ? item : item.charAt(0).toLowerCase() + item.slice(1))).join("; ")}. ${items.length === 1 ? "Answer it above" : "Answer each above"}, or choose \u201cI'm not sure\u201d.`;
/**
 * A list of questions or labels, each its own sentence: a question keeps its own "?" and a label with no end mark gets a
 * full stop (full review of 3 Dec 2026, I: "...dispute is this?; What outcome ...?. Answer it" joined questions with ";"
 * after their "?" and added "." after the last).
 */
export function asSentences(items: readonly string[]): string {
  return items.map((item) => item.trim()).filter(Boolean).map((item) => (/[.?!]["\u201d)]?$/.test(item) ? item : `${item}.`)).join(" ");
}
/** A save that failed says what failed, never only "please retry" (site owner, 1 Dec 2026, finding 1). */
export const SAVE_FAILED = (what: string) => `Your case could not be saved: ${what} Your answers are still on this page.`;
/** Page 2's sections. */
export const TOGETHER_HEADINGS = { have: "What we have" } as const;
export const TOGETHER_INTRO = "Everything your case holds now. Change any line here; it saves at once.";
/**
 * Page 2's groups, in the site owner's order and words (live test of 20 Dec 2026, T4, item 3): one confirmation, grouped, with
 * one "Yes, this is right" (flow/reviewLines.ts reviewGroupOf places every line).
 */
export const TOGETHER_GROUPS = [
  { id: "you", heading: "You" },
  { id: "other", heading: "The other side" },
  { id: "people", heading: "Witnesses and others" },
  { id: "happened", heading: "What happened" },
  { id: "money", heading: "Money" },
  { id: "court", heading: "Court" },
  { id: "evidence", heading: "Your evidence" },
] as const;
export type TogetherGroup = (typeof TOGETHER_GROUPS)[number]["id"];
/** The story and the start disagree on where the person is: the site owner's words (live test of 20 Dec 2026, T4, item 3). */
export const START_CONFLICT_ASK = (story: string, start: string) => `Your story says ${story}. You entered ${start} at the start. Which is right?`;
/**
 * "Your side of what happened" on page 2 when every sentence of it is already listed as an event or as evidence
 * (flow/sideOnce.ts; B4b option B, site owner, 27 Dec 2026). Ours, no law. The person's whole answer stays in its Change box.
 */
export const SIDE_ALL_LISTED = "Each part of it is listed below.";

/**
 * Page 2's "What happened, in order" (round of 15 Dec 2026, C4): the story's dated events the checked reading kept
 * (caseFile/storyEvents.ts), each with Change and Remove, saved to the case's events list by "Yes, this is right" with
 * everything else. Every word is the site owner's (15 and 16 Dec 2026); "Saving…" is the site's usual note.
 */
export const STORY_EVENTS_COPY = {
  heading: "What happened, in order",
  intro: `The dated things your story tells, in order. Change or remove any that are wrong. When you press “${STORY_CONFIRM_YES}”, they go on your Timeline and into your Chronology and Affidavit outline.`,
  change: "Change",
  remove: "Remove",
  saving: "Saving…",
  failed: "This could not be saved. Try again.",
  /** "Yes" pressed, and an event still does not read as saved (the owner's retest of test B, 27 Dec 2026, item 1: "every line
   * must confirm with the one press, or the page must say plainly why not"). Ours, no law. */
  /** The tick on an event the story's own words show is a contact with the other side (caseFile/storyContacts.ts; story
   *  contacts, option A, site owner, 27 Dec 2026), with the log's own line for it ("Sent by text message"). Ours, no law. */
  contact: (headline: string, logName: string) => `A contact with the other side: ${headline.replace(/\.$/, "")}. It goes in your ${logName} too.`,
  notKept: (labels: readonly string[]) => `These could not be added to your Timeline: ${labels.map((label) => `“${label}”`).join(", ")}. You can remove them here and add them on your Timeline.`,
} as const;
/**
 * The label of a day the story says something was due, read by code (caseFile/obligationDates.ts; site owner, 23 Dec 2026:
 * "a due-date event ('payment due', 'work to start', 'work to be finished'), assigned to the agreement it belongs to"). The
 * owner's words; the agreement, when the story names one, follows in brackets in the story's own words ("invoice 1041").
 */
export const OBLIGATION_EVENT_LABELS = {
  payment: "Payment due",
  start: "Work to start",
  finish: "Work to be finished",
  withAgreement: (label: string, agreement: string) => `${label} (${agreement})`,
} as const;
/** A checklist answer or a document's links on the Overview that failed to save: the same approved words. */
export const RESULTS_ELEMENT_NOT_SAVED = STORY_EVENTS_COPY.failed;
/** While a checklist answer saves (its buttons are held): the site's usual note, the events list's own. */
export const RESULTS_ELEMENT_SAVING = STORY_EVENTS_COPY.saving;
/** Page 2, when an answer it needs is still missing: the way to that question on page 1. */
export const ADD_ON_PAGE_ONE = "Add it";
/** Page 2, opened before "Show me my case" was pressed (the case is not confirmed yet). */
export const TOGETHER_NOT_CONFIRMED = "Some questions on \u201cYour case\u201d are still open.";
export const BACK_TO_PAGE_ONE = "Go back to your questions";
/** While an old address of the flow moves to page 1 or page 2 of the same case. */
export const OPENING_YOUR_CASE = "Opening your case…";
/**
 * WHAT IS HAPPENING WHILE PAGE 1 READS THE STORY (site owner, 1 Dec 2026, finding 8: "show a progress message saying what
 * is happening now (display only)"). Two phases, each named as it runs: the one AI reading (measured on staging, 134
 * readings from 1 Dec 2026: 11 s at the median, 14 s at the 90th percentile), then saving the case and listing what is
 * still needed. The button's own label while it works. Display only.
 */
/**
 * Page 1 when the reading did not come back (site owner, 21 Dec 2026, replacing the 2 Dec fallback that opened the questions
 * from the story: "Never show an empty form as if it were the reading"). "unfinished": an error, or page 1's wait ended
 * (app/_components/usualWait.ts READING_LAST_WAIT_MS, 240 s); "service": the AI service could not answer (no credit, a refused
 * key, an outage: openaiClient.ts isServiceUnavailableError). Beside it, "Try again" (READING_TRY_AGAIN). The owner's words.
 */
export const READING_STOPPED = {
  unfinished: "We couldn't finish reading your story. Your story is saved.",
  service: "Our reading service isn't available right now. Your story is saved; please try again later.",
} as const;
/**
 * The reading's usual time (round of 10 Dec 2026, Part 2.6), measured on 12 Dec 2026 from pressing "Read my story" to
 * page 1's questions in three full runs (93 readings): 12 to 33 s, median 24, 90% at 29 s or less; the owner timed T1 at
 * about 40 s and T2 at about 80 s on the site, hence "sometimes longer". It said "10 to 20". Measure again before changing it
 * (docs/status/places/fix-reading-time-range.md).
 *
 * Measured again for the owner's round of 18 Dec 2026, E11: the last 20 readings in the live runs (T1 11, T2 9; 17 and 18 Dec,
 * from "reading your story" to "Here is what we understood"): 41.2 s at the fastest, 46.6 s at the median, 18 of 20 within
 * 48.8 s, the slowest 87.4 s. None took under 40 s, so "20 to 40" was wrong. The owner timed T1 at about 80 s and T2 at about
 * 44 s.
 *
 * Site owner, 20 Dec 2026 (T4's reading took 97 s and 86 s and was cut off at page 1's old 90 s limit): the owner's words
 * below. "Up to two minutes for a long story" ends before page 1 says it is taking longer than usual (usualWait.ts
 * READING_SLOW_AFTER_MS, 150 s); test:usual-wait-agrees reads both.
 *
 * The owner's live test of T5, 24 Dec 2026, item 9 ("reading-time line from measured times (now ~25-30 s: 'This usually takes
 * under a minute.')"): the 22 saved paid-run readings (scripts/verification/fixtures/saved-readings, readSeconds; runs
 * 51220747902, 51220752083, 51358604576, 51358610306, 51633902872, 51633907140) took 20 s at the fastest and 33 s at the
 * slowest (T5). test:usual-wait-agrees checks every saved reading's time is inside the time stated here.
 */
export const READING_PROGRESS = {
  button: "Reading your story…",
  reading: "Reading your story. This usually takes under a minute.",
} as const;
/**
 * The progress line under the waiting line (site owner, 20 Dec 2026): it changes as the reading moves along. The reading is
 * one model call with no steps of its own to report, so the line moves by time (app/_components/ReadingProgress.tsx, the
 * second each line starts), each worded as still going, never as done; the last stays until the reading ends.
 */
export const READING_STEPS: readonly { from: number; words: string }[] = [
  { from: 0, words: "Reading what happened…" },
  { from: 20_000, words: "Finding the people and addresses…" },
  { from: 45_000, words: "Putting your case together…" },
];
/** At page 1's slow time (usualWait.ts READING_SLOW_AFTER_MS, 150 s), the owner's words (20 Dec 2026); the page waits on. */
export const READING_STILL_WORKING = "This is taking longer than usual. We're still working on it.";
/** Beside the message when the reading did not come back (READING_STOPPED): runs it again on the saved story (site owner, 20 and 21 Dec 2026). */
export const READING_TRY_AGAIN = "Try again";
/** A court page's one way into a case, worded for both sides (round of 15 Dec 2026, H1, the owner's words for Small Claims:
 *  "Start or respond to a Small Claims case"; the same for Civil and Family). */
export const COURT_PAGE_START = {
  "small-claims": "Start or respond to a Small Claims case",
  civil: "Start or respond to a Civil case",
  family: "Start or respond to a Family case",
} as const;
/** The Forms tab's steps in order (stage-map/stepsInOrder.ts; round of 10 Dec 2026, Part 4.2, the heading in the owner's words). */
/** A filled form's two counts, in the owner's words of 22 Dec 2026 ("25 boxes filled, 3 to fill by hand"). */
const FORMS_STEPS_COUNTS = (counts: { filled: number; byHand: number }): string =>
  `${counts.filled} box${counts.filled === 1 ? "" : "es"} filled, ${counts.byHand} to fill by hand`;
export const FORMS_STEPS = {
  heading: "Your forms, step by step",
  intro: "The court's steps for your side, in order, with the forms for each. Your step now is marked.",
  current: "Your step now",
  next: "Steps that usually come next",
  /** The steps after those, judgment and enforcement among them, folded (round of 15 Dec 2026, F6, the owner's words). */
  later: "Later steps",
  openEnded: "What comes after this depends on what happens in your case.",
  noForm: "No form is listed for you at this step.",
  /** Before the map's own words for what brings a later step (stageSequence.ts StageMove.when): the owner's words, retest of
   *  test B, 27 Dec 2026, item 9 ("label later steps as possible ('may come next if…')"). */
  mayComeIf: "May come next if:",
  /** The full catalogue below the steps, on the case's Forms tab (the owner's words). */
  otherForm: "A different form",
  /** One line per form (site owner, fix list of 22 Dec 2026, item 3: "Form 7A: Plaintiff's Claim, 25 boxes filled, 3 to fill
   *  by hand"), the counts only for a form the case fills (forms/boxCounts.ts). */
  line: (number: string, title: string, counts: { filled: number; byHand: number } | null) =>
    `Form ${number}${title ? `: ${title}` : ""}${counts ? `, ${FORMS_STEPS_COUNTS(counts)}` : ""}`,
  /** The same counts in the same words at the top of the opened form (FilledForm.tsx; found 3 of 30 Dec 2026: one count). */
  counts: (counts: { filled: number; byHand: number }) => FORMS_STEPS_COUNTS(counts),
  open: "Open",
  close: "Close",
  /** The whole court catalogue, folded at the bottom of the Forms tab (owner's answer of 22 Dec 2026). */
  all: "All court forms",
} as const;
/** A case page: the one button that opens a form filled from the case (FillFromCase.tsx; round of 10 Dec 2026, Part 4.2, the owner's words). */
export const FILL_FROM_CASE = (number: string) => `Fill in Form ${number} from my case`;
/** The same button once the filled form is open. */
export const FILL_FROM_CASE_CLOSE = (number: string) => `Close the filled Form ${number}`;
/**
 * The drafted reasons on a filled Form 7A or 9A (A1b; site owner, 23 Dec 2026; app/_components/ReasonsDraft.tsx). Our own
 * words, states no law; listed in docs/status/needs-review-wording.md.
 */
export const REASONS_DRAFT = {
  button: (number: string) => `Draft the reasons on Form ${number} as numbered paragraphs`,
  drafting: "Drafting your reasons. This can take up to a minute.",
  // Never "your own words" for what the AI drafted (the owner's live test of T5, 24 Dec 2026, item 7). Needs the owner's review.
  intro: "A suggested draft, made only from your confirmed case. Read it, then choose.",
  /** The Form 7A draft's reasons section once the person chose the drafted paragraphs (recordDrafts.ts; item 7). Needs review. */
  draftSection: "Reasons for the claim, drafted from your confirmed case",
  use: "Use these reasons",
  keep: "Keep my own words",
  chosen: (number: string) => `The reasons on Form ${number} are the drafted paragraphs you chose.`,
  undo: "Go back to my own words",
  saving: "Saving...",
  notSaved: "That could not be saved just now. Please try again.",
  failed: "A draft could not be made just now. Your form keeps its reasons as they are. You can try again.",
  /** After the check refused a draft: never an invitation to try again, which would be refused the same way (the site owner,
   *  29 Dec 2026, item E); ReasonsDraft.tsx then hides the button. Our own words, needs review. */
  refused: "A draft could not be offered for this case. Your form keeps its reasons, built from your confirmed case.",
  /** Above the download while a checked draft is offered and not chosen (the owner's round of 25 Dec 2026, item 7, word for word). */
  notChosenYet: "You haven't chosen the drafted reasons yet.",
} as const;
/**
 * Page 1: where the person bringing a Small Claims case will file it (round of 10 Dec 2026, Part 4.6; site owner, 13 Dec
 * 2026, option A). The question and `plainLine` are the owner's, approved word for word on 13 Dec 2026; the rule itself is
 * quoted under it (stage-map/citations.ts R_6_01_WHERE_TO_START). Each suggestion's label is a part of that approved line.
 */
export const COURT_OFFICE_TO_FILE = {
  question: "Which Small Claims court office will you file your claim at?",
  /** The answer's line on page 2 and the case page, before anything is filed. */
  label: "Court office you will file at",
  plainLine: "You can start your claim where the problem happened, where the person you are suing (or any one of them) lives or does business, or at the court location nearest to where they live or do business.",
  suggested: "Suggested offices",
  basis: {
    happened: "Where the problem happened",
    otherParty: "Where the person you are suing lives or does business",
  },
  choose: (office: string) => `Choose ${office}`,
  search: "Search the official list by city",
  noMatch: "No Small Claims court office in the official list matches that.",
  noOffice: (city: string) => `${city} has no Small Claims court office of its own in the official list. The office for the area that includes ${city} may be in another town: choose it from the list. You can also file at the court location nearest to where they live or do business (see (b) in the rule below).`,
  chosen: "You chose",
  /** The fold over the official list once an office is suggested or chosen (round of 15 Dec 2026, H2: the owner's words). */
  different: "Choose a different office",
} as const;
/**
 * The next-step card's "Where you are" line once a step's own time has run out (site owner, 4 Dec 2026, item 3): the plain
 * fact and the date it was counted from, nothing more (what to do next is the card's, from reviewed entries). The count,
 * its unit and what the time was for are the stage map's (whenTimeRunsOut.toDo); the date is the deadline engine's. With
 * the day served not known, nothing is counted and no date is given. stage-map/timeRanOut.ts builds both.
 */
export const TIME_RAN_OUT_COUNTED = (count: number, unit: string, toDo: string, from: string) => `the ${count} ${unit} to ${toDo} have passed (counted from ${from}, the day you were served)`;
export const TIME_RAN_OUT_NO_DATE = (count: number, unit: string) => `more than ${count} ${unit} have passed since you were served`;
/** The counted last day has not passed: the person's chosen step stays theirs, and the line gives the two dates (site
 *  owner, 4 Dec 2026, decision 2): "you were served on November 2, 2026. The 20 days end on November 23, 2026." */
export const TIME_RAN_OUT_DATES = (count: number, unit: string, from: string, end: string) => `you were served on ${from}. The ${count} ${unit} end on ${end}.`;
/** The counted last day has passed: the next-step card's first sentence (owner's live test B, 27 Dec 2026, item 4): "The 20
 *  days to file your Defence ended on Monday, November 23, 2026." The count and what it was for are the map's, the day the engine's. */
export const TIME_ENDED = (count: number, unit: string, toDo: string, end: string) => `The ${count} ${unit} to ${toDo} ended on ${end}.`;
/** Above the quoted rules under that sentence (the map's whenTimeRunsOut.stillPossible). UI words; the quotes state the law. */
export const STILL_POSSIBLE_HEADING = "What can still be done, in the official words:";

/**
 * THE SIDE MUST BE ANSWERED FIRST (site owner, 6 Dec 2026, round 11; places list docs/status/places/fix-side-forms.md).
 * While the case file does not hold which side the person is on, no form is filled and no party is called a plaintiff or an
 * applicant: the person is asked the start question first. UI words only; they state no law.
 */
export const SIDE_NEEDED_FIRST = "Before we can fill in a form for you, we need to know which side you are on: whether you are starting this case or answering one someone else started. The form puts your details in the right box only once you have told us.";
export const SIDE_NEEDED_LINK = "Answer that question";
/** The Parties step before the side is known: no court word for a side (plaintiff, defendant, applicant, respondent). */
export const PARTY_NEUTRAL = {
  yours: "Party",
  other: "Other party",
  addOther: "Add another party on the other side",
  addYours: "Add another party on your side",
  anotherOther: "Another party on the other side",
} as const;

/** The link under a legal term's plain explanation (F7, site owner, 17 Dec 2026: "with the glossary link"). */
export const TERM_GLOSSARY_LINK = "More in the glossary";
/** Above a kind's separate grounds, and above the items needed whichever ground is used (F2; site owner, 17 Dec 2026, approved). */
export const GROUNDS_LINE = "Each of these is a separate ground the law may give for this kind of claim; a claim can rest on one or more of them.";
export const GROUNDS_NEED_LINE = "You need these whichever ground you use.";
/** Under a kind's grounds and needed items, the rest; and beside an item that is part of one ground's test (owner, 18 Dec 2026, approved). */
export const GROUNDS_OTHER_HEADING = "Other points that may come up";
export const GROUNDS_PART_OF = "Part of the ground above";
