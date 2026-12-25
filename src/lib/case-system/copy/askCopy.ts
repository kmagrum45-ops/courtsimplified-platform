/**
 * WHAT A QUESTION SCREEN SAYS WHEN THERE IS NOTHING LEFT TO ASK (owner's Chrome check, 31 Oct).
 *
 * After a case was confirmed and everything was answered, "Answer questions one at a time" showed
 * nothing in Small Claims (only "Send my story" again), and said something else in civil and Family.
 * One sentence, the same in all three courts, read from here by every question screen
 * (GuidedSmallClaimsIntake, GuidedFormChat).
 *
 * Plain words. States no law.
 */
export const NOTHING_LEFT_TO_ASK = "Everything we need for now is already answered.";

/** The new Small Claims flow's Questions page heading (SC_FLOW_V2, 26 Nov 2026): every question still unknown, on one page. */
export const QUESTIONS_PAGE_HEADING = "What we still need to know";
/** The same page's heading when it asks nothing: only what was read from the story is left to check (the owner's live test of
 *  T5, 24 Dec 2026, item 9; the owner's wording). */
export const NOTHING_ASKED_HEADING = "Check what we read from your story";

/**
 * WHAT EVERY SCREEN SAYS FOR A FACT THE PERSON SAID THEY DO NOT KNOW (site owner, 31 Oct).
 *
 * After "I don't know" or "not sure" (a skip, the words typed, or "I do not know yet"), no screen asks
 * the question again, in any court. Where the fact would be asked, this quiet line shows instead, with
 * a control the person may use to add it (ADD_IT_LATER; the review's through ChangeAnswer, the one
 * change path). Never counted as still to answer, never blocks Confirm.
 *
 * The line's words are flowCopy.ts NOT_KNOWN_YET, "Not known yet", on every screen (site owner, 30 Nov 2026,
 * acceptance rule (i)): the id NOT_ANSWERED_YET ("Not answered yet: add it when you know") was deleted, since they did
 * answer.
 */
/** The control beside NOT_KNOWN_YET. */
export const ADD_IT_LATER = "Add it";
/**
 * A save "Change" refuses, said where it was pressed (site owner, 10 Dec 2026, round 0.4: "show a message whenever a save is
 * refused"). "I don't know" never replaces an answer (19 Nov 2026); removing one is its own control.
 */
export const CHANGE_DONT_KNOW_KEEPS = "“I don’t know” does not replace an answer. To take this answer away, use “Remove this answer”.";
/** A typed answer "Change" cannot save as written (pendingFacts.ts readable), by the kind of answer the fact holds (ChangeAnswer.tsx picks one). */
export const CHANGE_NOT_READABLE_AMOUNT = "This was not saved: write one amount in numbers, for example $4,500.";
export const CHANGE_NOT_READABLE_NAME = "This was not saved: write a name here, for example a person’s or a business’s name.";
export const CHANGE_NOT_READABLE_PLACE = "This was not saved: write a place here, for example a city.";
export const CHANGE_NOT_READABLE_DATE = "This was not saved: write a day or a time, for example October 12, 2026, or July 2026.";
export const CHANGE_NOT_READABLE_YES_NO = "This was not saved: answer Yes or No.";
export const CHANGE_NOT_READABLE_OTHER = "This was not saved: please write it another way.";
/** A change the server held back because a newer answer was saved elsewhere: the choice is in the note at the top (NotSavedYet). */
export const CHANGE_NOT_SAVED = "Not saved yet: a newer answer was saved from another tab or device. Choose which to keep in the note at the top of the page.";
/**
 * Said where married-only topics are left out because the person answered "I'm not sure" to whether they were married
 * (site owner, 14 Nov 2026, decision A: the owner's own words).
 */
export const MARRIED_UNSURE_NOTE = "You can add this when you know.";
/** The control that shows why a question is asked, and hides it again (the Family triage). */
export const WHY_ASKED_SHOW = "Why is this asked?";
export const WHY_ASKED_HIDE = "Hide why this is asked";
/** The words around a story's value offered for a question: "Is this right: <value>?" (the Family triage). */
export const IS_THIS_RIGHT_BEFORE = "Is this right: ";
export const IS_THIS_RIGHT_AFTER = "?";

/** The children, when the story says there are none ("We have no children"): offered once with Yes / No / Not sure (C9). */
export const NO_CHILDREN = "No children";
/** Beside a form box whose fact is "not sure" or removed (boxView.ts): the box stays, never asked again. */
export const NOT_SURE_NOT_ASKED_AGAIN = "Not sure yet (not asked again)";
/** A box the form (or the questions) already showed and the person left empty: the review lists it once, never asks it again (site owner, 23 Nov 2026). */
export const NOT_FILLED_IN_YET = "Not filled in yet";
export const CHANGE_LINK = "Change";
/**
 * A rough answer the case holds (the story's "March 2026"): said as what we have, then only the missing detail is asked -- never
 * the question again (site owner, 7 Dec 2026, decision on #695). One wording on every page (site owner, 8 Dec 2026, decision 1):
 * {held} is the case file's words whole, "March 2026 (day not given yet)" (caseFile.ts slotText); {label} is the fact's label.
 * Asked once, on page 2 only, until given or declined: in the fact's own line on the Small Claims page 2 (site owner, 21 Dec
 * 2026, decision 1; fix list of 22 Dec 2026, item 3), and in the Civil and Family builder's step box.
 */
/** The builder's step box (Civil and Family): the held words, then the ask. */
export const HELD_ROUGH_DATE = "{label}: {held}. Can you give the exact date?";
/** The same line with no question: the case page, and page 2 once the day is declined. */
export const HELD_ROUGH_DATE_LINE = "{label}: {held}.";
/** The ask alone, after the held words in the fact's line on the Small Claims page 2; HELD_ROUGH_DATE ends with it (test:page-two-facts-only). */
export const EXACT_DAY_ASK = "Can you give the exact date?";
/** The control beside the ask: opens the date box. */
export const ADD_EXACT_DATE = "Add the date";
/** The decline beside the ask: kept (offerChoice.ts, key "exact-day:<question id or fact>"), so the day is not asked again. */
export const DONT_KNOW_EXACT_DAY = "I don't know the day";
/** The other party the story names, not confirmed yet: asked beside the suggested name on page 2, the case page and the Forms page (site owner, 8 Dec 2026, decision 2). */
export const OTHER_PARTY_SUGGESTED_ASK = "Is this right?";
/** The Form 7A checklist's story screen (one asker, 23 Nov 2026): one Yes for all, "Not right" for each. */
export const FORM7A_FOUND_QUESTION = "Is this right?";
export const FORM7A_FOUND_YES = "Yes, that's right";
export const FORM7A_FOUND_NOT_RIGHT = "Not right";
/** Elements the case already holds (the amount, what was agreed): shown with their value, never "Still to add". */
export const FORM7A_HELD_HEADING = "Already in your case:";
/** The case file's "what was agreed" fact, as "What we have so far", the review and Change name it (C9, 23 Nov 2026). */
export const AGREEMENT_TERMS_LABEL = "What was agreed";
