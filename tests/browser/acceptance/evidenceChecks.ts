/**
 * EVERY NAMED CHECK THE EVIDENCE SPEC MAKES, AND THE ONLY ONES LEFT OUT BY DESIGN (evidence-live.spec.ts; site owner, round of
 * 18 Dec 2026: "a live-run row that cannot run is a FAIL, never a skip"; rowLedger.ts CheckLedger).
 *
 * Each check marks itself where it is read (`checks.mark`), or says why it could not run (`checks.cannot`). At the end of each
 * story, a check below that applies to the story and was never marked is a failure saying so (`checks.finish`): a block
 * skipped because an earlier step failed (page 1 never offered the claim number, so nothing after it ran) fails each check in
 * it, not only the first. `doesNotApply` is the one list of checks left out of a story by design, each saying to which stories
 * and why, read from the story's own fields (STORIES in the spec). In its own module so the offline check
 * (npm run test:live-rows-never-skip) reads it without registering the spec's tests.
 */
import type { PlannedRow, StoryOf } from "./rowLedger";

const without = (field: string, words: string) => ({ to: `stories with no ${words}`, why: `the check reads the story's ${words}`, when: (story: StoryOf) => !story.facts?.[field] });
const onlyT1 = (why: string) => ({ to: "every story but T1", why, when: (story: StoryOf) => story.id !== "T1" });
const check = (rule: string, doesNotApply?: PlannedRow["doesNotApply"]): PlannedRow => ({ screen: "", rule, ...(doesNotApply ? { doesNotApply } : {}) });

export const EVIDENCE_CHECKS: readonly PlannedRow[] = [
  check("(exhibits) every document is numbered"),
  check("(review) Check my case file reads the saved documents"),
  check("(E8) Check my case file says what it read"),
  check("(drafts) the draft is made from the record"),
  check("(drafts) the Chronology and the affidavit outline are made from the record"),
  check("(case file) the Case file lists every document by its label"),
  check("(A4) a point to raise, its picker naming each document by exhibit and label", without("kind", "kind of claim chosen")),
  check("(A4) the linked document is kept after a reload", without("kind", "kind of claim chosen")),
  check("(G1b) page 1 offers the conference day from her notice", without("conferenceNotice", "settlement conference notice")),
  check("(G1b) Yes saves the conference day", without("conferenceNotice", "settlement conference notice")),
  check("(B2) page 1 offers the claim number from her claim", without("claimPaper", "claim paper")),
  check("(B2) Yes saves the claim number", without("claimPaper", "claim paper")),
  check("(reading) the Documents tab says it is still reading while a document is read", without("claimPaper", "claim paper")),
  check("(reading) page 1 says it is still reading while a document is read", without("claimPaper", "claim paper")),
  check("(reading) the offer appears when the reading finishes, without a reload", without("claimPaper", "claim paper")),
  check("(reading) page 1 says it could not read when the reading fails, without a reload", without("claimPaper", "claim paper")),
  check("(reading) the Documents tab says it could not read a failed document", without("claimPaper", "claim paper")),
  check("(parties) the other side is the one suing her", { to: "stories with no one suing them and no own claim", why: "the check reads who sues the person and whom their own claim is against", when: (story) => !story.facts?.suedBy || !story.facts?.ownClaimAgainst || !story.facts?.claimPaper }),
  check("(B5) her business name is saved", { to: "stories with no business name or no claim paper", why: "the check reads the story's business name, typed after the claim number", when: (story) => !story.facts?.businessName || !story.facts?.claimPaper }),
  check("(B6) her own claim's party's phone and email are saved", { to: "stories with no own claim or no claim paper", why: "the check reads the story's own claim, typed after the claim number", when: (story) => !story.facts?.ownClaimAgainst || !story.facts?.claimPaper }),
  check("(B4) every form she files names its boxes in the form's words", without("claimPaper", "claim paper")),
  check("(B2) the claim number on every form she files", without("claimPaper", "claim paper")),
  check("(B1) the court office she gave on every form she files", { to: "stories with no court office or no claim paper", why: "the check reads the story's court office on the forms opened after the claim number", when: (story) => !story.facts?.courtOffice || !story.facts?.claimPaper }),
  check("(B6) Form 10A's phone and email for her own claim's party", { to: "stories with no own claim or no claim paper", why: "the check reads the story's own claim on Form 10A", when: (story) => !story.facts?.ownClaimAgainst || !story.facts?.claimPaper }),
  check("(B5) Form 9A's \"Defendant also known as\"", { to: "stories with no business name or no claim paper", why: "the check reads the story's business name on Form 9A", when: (story) => !story.facts?.businessName || !story.facts?.claimPaper }),
  check("(9A) Form 9A's reasons for disagreeing", { to: "stories with no reason for disagreeing or no claim paper", why: "the check reads the story's own reason on Form 9A", when: (story) => !story.facts?.disagree || !story.facts?.claimPaper }),
  check("(B7) Form 10A's \"Needs review\" note, the same everywhere", { to: "stories with no own claim or no claim paper", why: "Form 10A is offered for an own claim", when: (story) => !story.facts?.ownClaimAgainst || !story.facts?.claimPaper }),
  check("(B8) Missing information is the forms' real blanks"),
  check("(G2) the read invoice's amount, \"$9,800\" everywhere", onlyT1("T1's documents include the invoice the check reads")),
  check("(G3) after Confirm, no Confirm left and the details stay on screen", onlyT1("T1's documents include the invoice the check reads")),
  check("(G1) the read demand letter's type, people and amounts", onlyT1("T1's documents include the demand letter the check reads")),
  check("(G1) the picked amount is saved", onlyT1("T1's documents include the demand letter the check reads")),
  check("(D6) Confirm is hidden once the picked amount is saved", onlyT1("T1's documents include the demand letter the check reads")),
  check("(G5) the saved log entry names its document"),
  check("(G5) the Case file's log entry names its document"),
  check("(D5) the log entry names its document by exhibit and label"),
  check("(D4) the exhibit number offered is its place in date order"),
  check("(G4) the exhibit number set in the document's own details"),
  check("(G4 links) a checklist item linked in the document's own details", without("kind", "kind of claim chosen")),
];

/** What the plan's applicability is read from: the story's own fields. */
export function evidenceStoryOf(story: { id: string } & Record<string, unknown>): StoryOf {
  const has = (field: string) => Boolean(story[field]);
  return { id: story.id, facts: Object.fromEntries(["kind", "conferenceNotice", "claimPaper", "suedBy", "ownClaimAgainst", "businessName", "courtOffice", "disagree"].map((field) => [field, has(field)])) };
}
