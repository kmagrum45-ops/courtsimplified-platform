/**
 * THE ONE OWNER OF WHICH SIDE THE PERSON IS ON (site owner, 5 Dec 2026; places list docs/status/places/fix-side-one-owner.md).
 *
 * The answer is only ever "bringing" (the plaintiff, the applicant: the one who starts the case) or "responding" (the
 * defendant, the respondent: the one answering it). Nothing else is kept, and nothing else is read: the case file's side
 * slot holds one of the two (caseFile.ts `give` normalises every word through `sideWordOf`), and every page reads it
 * through `bringsTheCase` / `respondsToTheCase` (caseFile.ts). There is no other reader of the person's side.
 *
 * Why it exists: the site worked side out again in five other ways and stored four more copies (the 4 Dec places list).
 * The case file's slot kept a form's own word ("plaintiff", "applicant"), which `respondsToTheCase` did not recognise, so the
 * Parties step, the drafts and the filled forms put the person's name in the other side's box. On staging, 4 of 282 saved
 * cases held such a word. `sideFromParts` (caseRecord.ts) and the builder's `userIsResponding` each read a different set
 * of copies in a different order, so one page could show the opposite side to another.
 *
 * The ORDER (kept from sideFromParts, which this replaces):
 *   1. the person's own start answer (situation.ts `sideOf`);
 *   2. a confirmed stage of "responding";
 *   3. the Small Claims chat's role;
 *   4. the words of a form's side box;
 *   5. a confirmed stage of "starting-case".
 * A confirmed "responding" beats the form's box because the Civil box starts with a default the person may never have
 * touched (CivilIntake.tsx), which would otherwise turn a person who confirmed "I was served" into a plaintiff.
 *
 * Words for each side ("Plaintiff", "Applicant", ...) come only from parties.ts `sideWordsOf`.
 *
 * Pure.
 */
import { sideOf as sideOfStartAnswer, type Situation } from "../situation/situation";

export type Side = "bringing" | "responding";

/** Words that say the person starts the case: the plaintiff, the applicant, the moving party, "I'm starting it". */
const BRINGING_WORDS = /\b(?:bring(?:ing)?|plaintiff|applicant|claimant|moving|starting|suing(?! me))\b/i;
/** Words that say the person answers a case: the defendant, the respondent, "responding", "being sued". */
const RESPONDING_WORDS = /\b(?:respond(?:ing|ent)?|defend(?:ant|ing)?|being sued|(?:sued|suing) me)\b/i;

/**
 * One side from any word a form, the chat or the AI uses for it ("plaintiff", "Responding to a claim (defendant)",
 * "moving-party", "starting"). Null when the words name neither side, or both ("not sure" included).
 */
export function sideWordOf(word: unknown): Side | null {
  if (typeof word !== "string") return null;
  const bringing = BRINGING_WORDS.test(word);
  const responding = RESPONDING_WORDS.test(word);
  if (bringing === responding) return null;
  return bringing ? "bringing" : "responding";
}

/** Where a side answer came from, in the order it was read. */
export type SideSource = "situation" | "confirmed" | "guided" | "intake";
export type SideAnswer = { value: Side; source: SideSource };

export type SideParts = {
  /** The person's own start answers (situation.ts): read first. */
  situation: Situation | null;
  /** The broad stage the person confirmed ("responding" or "starting-case"). */
  confirmedStage?: string | null;
  /** The Small Claims chat's role (guided facts.role). */
  chatRole?: unknown;
  /** The words of a form's side box, in the order they should be read (Civil, Family, the analysis copy). */
  formWords?: readonly unknown[];
};

/** The side the person's answers give, in the order above, or null when nothing says. */
export function sideOfParts(parts: SideParts): SideAnswer | null {
  const answered = parts.situation ? sideOfStartAnswer(parts.situation) : null;
  if (answered) return { value: answered, source: "situation" };
  if (parts.confirmedStage === "responding") return { value: "responding", source: "confirmed" };
  const chat = sideWordOf(parts.chatRole);
  if (chat) return { value: chat, source: "guided" };
  for (const word of parts.formWords ?? []) {
    const form = sideWordOf(word);
    if (form) return { value: form, source: "intake" };
  }
  if (parts.confirmedStage === "starting-case") return { value: "bringing", source: "confirmed" };
  return null;
}

/**
 * The two words the AI retrieval layer takes for a side ("THEY ARE: the person bringing the case"): its own tokens, from
 * the one owner. A route reading a client's side word, or a saved case's side, goes through here; none keeps its own map
 * (the law chat, the strategy step and the sourced questions each had one, with different words).
 */
export type RetrievalSide = "plaintiff" | "defendant";
export function retrievalSideOf(side: Side | null | undefined): RetrievalSide | null {
  return side === "bringing" ? "plaintiff" : side === "responding" ? "defendant" : null;
}

/**
 * The broad stage a side gives ("starting-case" for the one bringing the case, "responding" for the one answering it), or
 * null when the side is not known. The forms page reads the stage through here, after the side the owner's order gives, and
 * never from a stage of its own read first (6 Dec 2026, places list fix-side-forms.md, row 69).
 */
export function stageOfSide(side: Side | null | undefined): "starting-case" | "responding" | null {
  return side === "bringing" ? "starting-case" : side === "responding" ? "responding" : null;
}
