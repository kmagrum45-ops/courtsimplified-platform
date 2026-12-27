/**
 * WHERE A CASE IS, WHO THE PERSON IS IN IT, AND WHAT IS FILED: IN WORDS, NEVER CODES (26 Oct re-test).
 *
 * The case overview showed "Current stage: responding" and "starting case", "Documents already
 * recorded: application, answer", and for a family case already going "Applicant — you started, or
 * plan to start, the case". One place turns each stored value into the words a screen shows:
 *   - stageInWords: the site's stage words (builderTypes getStageLabel), never the code;
 *   - roleInWords: the side in words, from the one function (caseFile/sideWords.ts sideLabelOf), the same on every page;
 *   - documentInWords: a filed document by its form's name (rawKeys.ts optionWords), never the code.
 *
 * Pure. States no law.
 */
import type { Side } from "../caseFile/side";
import { sideLabelOf } from "../caseFile/sideWords";
import { getStageLabel, type UniversalStage } from "../../../../app/builder/_components/builderTypes";
import { optionWords } from "./rawKeys";
import { monthNumber } from "../dates";

/** The Case file page while its records load (site owner, round "BIG TEST 1" of 19 Dec 2026, item 8b: "while loading, show
 *  "Preparing your case file…", never "Nothing recorded yet""). */
export const CASE_FILE_PREPARING = "Preparing your case file…";

/** The link from a tab to the case's facts, which live on the Overview only (site owner, 19 Dec 2026, BIG TEST 1 item 9: "Forms
 *  and other tabs link to it ("Your case details") and never repeat it"). */
export const CASE_DETAILS_LINK = "Your case details";
/** The Overview's facts list's anchor, the link's target. */
export const CASE_DETAILS_ANCHOR = "case-details";
/**
 * The Forms tab's one header line (site owner, 22 Dec 2026: "You're suing TEST Rideau Auto Care Inc. for $8,895 · Ottawa court
 * office · Your case details"; caseFile/formsHeader.ts). Parts joined by `sep`, the link last (CASE_DETAILS_LINK). The person
 * being sued's words follow the owner's pattern (needs review).
 */
export const FORMS_HEADER = {
  suing: "You're suing",
  suedBy: "You're being sued by",
  sued: "You're being sued",
  for: "for",
  office: "court office",
  sep: " · ",
} as const;

/**
 * The Overview's Timeline card (round of 10 Dec 2026, Part 1.3): what the Timeline tab lists. Its key dates
 * (caseRecord.ts keyDatesOf), the documents with a confirmed date ("From your documents", the documents payload's
 * `dated`) and the steps recorded there (Small Claims only). It said "0 steps recorded" while the tab listed four key
 * dates. Each is named when there is one; with none, the tab's own "Nothing recorded yet". A count still loading is null.
 */
export function timelineCountWords(counts: { keyDates: number; datedDocuments: number | null; steps: number | null }): string {
  const { keyDates, datedDocuments, steps } = counts;
  const parts: string[] = [];
  if (keyDates) parts.push(keyDates === 1 ? "1 key date" : `${keyDates} key dates`);
  if (datedDocuments) parts.push(datedDocuments === 1 ? "1 dated document" : `${datedDocuments} dated documents`);
  if (steps) parts.push(steps === 1 ? "1 step recorded" : `${steps} steps recorded`);
  if (parts.length) return parts.join(", ");
  return datedDocuments !== null && steps !== null ? "Nothing recorded yet" : "What has happened so far, in order";
}

/** The fold under a law line's first sentence (site owner, 19 Dec 2026, BIG TEST 1 item 9: "then "Read more" folds"). */
export const READ_MORE = "Read more";

/** The Overview's one filled button, the next thing to do (site owner, 21 Dec 2026, decision 3). */
export const GO_TO_NEXT_STEP = "Go to your next step";

/**
 * THE CASE CHECK'S WORDS (BIG TEST 1, item 3): each item by name, from caseReview/caseCheck.ts caseCheckOf, the one owner of
 * "Check my case file", "Missing information" and "To check before filing". Plain facts about the record, never a grade.
 */
/** The two-year limitation deadline, not yet counted from a confirmed date: site owner's words, 21 Dec 2026. The preparation
 * bar's (d), and every place that shows the deadline uncounted (periodWords.ts; owner's fix list of 22 Dec 2026, item 4). */
export const LIMITATION_NOT_COUNTED = "Your two-year deadline isn't counted yet. Confirm the date on Your case, together.";

export const CASE_CHECK_WORDS = {
  formBlank: (form: string, what: string) => `Form ${form}: ${what}.`,
  /** A form the person signs on paper (site owner, 22 Dec 2026, decision 1, the owner's words): a reminder under "Still to do",
   *  never counted on the preparation bar. */
  signWhenFiling: (form: string) => `When you file: sign and date Form ${form}.`,
  evidenceWithoutDocument: (name: string) => `${name}: you said you have this, but no document is saved for it yet.`,
  /** A checklist item of the kind with no document linked, whatever the person answered (the preparation bar's (a)). */
  evidenceToGather: (name: string) => `${name}: no document is saved for it yet.`,
  /** The limitation deadline, not yet counted from a confirmed date (the preparation bar's (d)). */
  // Site owner's words, 21 Dec 2026. Every limitation deadline the check counts is two years (Limitations Act, 2002, s. 4;
  // test:case-check asserts it, so the words stay true).
  limitationNotCounted: LIMITATION_NOT_COUNTED,
  witnessNotAdded: (who: string) => `Your story names a witness (${who}), but no witness is added to your case yet.`,
  wordsForADate: (label: string) => `${label}: this is saved as words, not as a date.`,
  wordsForAnAmount: (label: string) => `${label}: this is saved as words, not as an amount.`,
  notYetConfirmed: (label: string) => `${label}: read from your story, not yet confirmed.`,
  documentWithoutDate: (label: string) => `${label}: no date is saved for this document yet.`,
  documentWithoutTypeOrName: (label: string, missing: "type" | "name" | "type or name") => `${label}: no ${missing} is saved for this document yet.`,
  documentOutsideEvents: (label: string, day: string, first: string, last: string | null) => `${label} is dated ${day}, but the events it is linked to are ${last ? `from ${first} to ${last}` : `on ${first}`}.`,
  noDocuments: "No documents are saved in your case yet.",
  /** The link to the documents, and to a fact's own Change (a form box's link is the filled form's own: FilledForm.tsx addWords). */
  fixDocuments: "Go to your documents",
  /** The Timeline, for recorded events that do not fit together (the words "Things to sort out" always used). */
  fixTimeline: "Review your timeline",
  fixFact: "Change it",
  /** "Your case, together", where facts are confirmed. */
  fixReview: "Confirm your case details",
} as const;

/**
 * THE PREPARATION BAR'S WORDS (site owner, 20 Dec 2026, approved): its label, the line always under it, the count, "Still to
 * do" and each item's one button. Counts of what is gathered and filled in, never a grade (CLAUDE.md s. 3).
 */
export const PREPARATION_WORDS = {
  label: "How prepared your case is",
  line: "This shows what you have gathered and filled in, not whether you will win.",
  count: (done: number, total: number) => `${done} of ${total} done`,
  stillToDo: "Still to do",
  nothingYet: "Nothing to count yet.",
  allDone: "Everything counted here is done.",
  // An example that starts with its own article keeps the words after it as written ("The Plaintiff's Claim (Form 7A) and every
  // attached page" is "Upload your Plaintiff's Claim (Form 7A) …", never "Upload your the Plaintiff's Claim", paid phone run
  // 51220752083, T2's preparation bar).
  upload: (name: string) => {
    // The served claim, in the owner's words (retest of test B, 27 Dec 2026, item 10): not "Upload your Plaintiff's Claim (Form 7A) …".
    if (/^The Plaintiff's Claim \(Form 7A\) and every attached page$/.test(name)) return "Upload the Plaintiff's Claim you were served with";
    const rest = name.replace(/^(?:the|a|an|your)\s+/i, "");
    return `Upload your ${rest !== name ? rest : withOwnCapital(name)}`;
  },
  fillIn: (what: string, form: string) => `Fill in ${what.charAt(0).toLowerCase()}${what.slice(1)} on Form ${form}`,
  confirm: "Confirm your case details",
  seeAll: "See everything to check",
} as const;

/**
 * A label put after "Upload your": its first letter in small type, unless its first word keeps its capital (the owner's live
 * tests of 27 Dec 2026, item 7: "Upload your canada Post delivery confirmation", "Upload your october 26, 2026 email"): a month
 * (read by dates.ts monthNumber, the one reader of month names), a word in capitals ("TEST", "HST"), or a name of two capitalized
 * words ("Canada Post", "Environment Canada").
 */
export function withOwnCapital(name: string): string {
  const [first = "", second = ""] = name.trim().split(/\s+/);
  const keeps = (/^[A-Z]/.test(first) && monthNumber(first.replace(/[.,]+$/, "")) !== null)
    || (first.length > 1 && first === first.toUpperCase() && /[A-Z]/.test(first))
    || (/^[A-Z]/.test(first) && /^[A-Z]/.test(second));
  return keeps ? name : `${name.charAt(0).toLowerCase()}${name.slice(1)}`;
}

/** The bar's colour by the share done (site owner, 20 Dec 2026): under 40% orange, 40-79% yellow, 80-99% light green, 100% green. */
export function preparationColour(done: number, total: number): "orange" | "yellow" | "light-green" | "green" {
  if (total > 0 && done >= total) return "green";
  const share = total > 0 ? (done / total) * 100 : 0;
  return share >= 80 ? "light-green" : share >= 40 ? "yellow" : "orange";
}

/** What the check read, in the owner's words ("Checked: 9 documents, 9 exhibits, 14 dates, 25 Form 7A boxes…", Part 2 item 5): counts,
 *  never a score. */
export function caseCheckedWords(checked: { documents: number; exhibits: number; dates: number; facts: number; forms: { number: string; boxes: number }[] }): string {
  const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  const parts = [count(checked.documents, "document", "documents"), count(checked.exhibits, "exhibit", "exhibits"), count(checked.dates, "date", "dates"), count(checked.facts, "fact", "facts"), ...checked.forms.map((form) => count(form.boxes, `Form ${form.number} box`, `Form ${form.number} boxes`))];
  return `Checked: ${parts.join(", ")}.`;
}

/** The check found nothing missing, unclear or mismatched (E8; it was "Nothing to check right now"). */
export const REVIEW_NOTHING_FOUND = "Nothing missing, unclear or mismatched was found.";
/** After "Check my case file" on the case page, when the full read added nothing to the list the page shows above it ("Things to
 *  sort out"): the run's result is never an empty space (the owner's retest of test B, 27 Dec 2026, item 5). Ours, no law. */
export const REVIEW_NOTHING_MORE = "The full read of your case found nothing more than the list above.";

export function stageInWords(stage: string): string {
  return getStageLabel(stage as UniversalStage) || "Not confirmed yet";
}

/** The side in words, the same on every page: sideLabelOf (caseFile/sideWords.ts, owned by side.ts). Empty when the side is not known. */
export function roleInWords(side: Side | null, court: string | null | undefined): string {
  return sideLabelOf(side, court);
}

const DOCUMENT_WORDS: Record<string, string> = {
  // "plaintiffs-claim" has no copy here: its one label is the form's (guidedFields.ts), read through optionWords.
  "affidavit-service": "Affidavit of Service filed with the court",
  "statement-claim": "Statement of Claim filed or served",
  "statement-defence": "Statement of Defence filed or received",
  "notice-application": "Notice of Application filed or received",
  "notice-motion": "Notice of Motion filed or received",
};
export function documentInWords(document: string): string {
  return DOCUMENT_WORDS[document] ?? optionWords(document) ?? document.replace(/-/g, " ");
}
