/**
 * What a form is filled from: the case record, read through caseFileOf, and nothing else (site owner, 14 Nov 2026,
 * rules 1, 6 and 7). The parties by the person's role, each its own entry; the amount the record holds; the reasons in
 * the person's own words (the site's questions and the sentences that only give party details taken out).
 *
 * Pure. States no law.
 */
import { askedQuestionsOf, caseFileOf, confirmedOnly, knownSideOf, storyOfFile, storyPendingFacts, type CaseFile } from "../caseFile/caseFile";
import { parseRecordedAmount } from "../format/recordedAmount";
import { partiesByRole, partyOfOffer, storySentences, storyWithoutPartyDetails, type Party } from "../parties/parties";
import { partiesRecordOf, storyPartyOffersOf } from "../parties/otherPartySuggestion";
import { otherPartyOf } from "../caseFile/otherParty";
import { personWordsOnly } from "../personWords";
import { provinceCode } from "../parties/province";
import type { Checkpoint } from "../intakeCheckpoint";
import type { FormContext, StoryWait } from "./formMap";

/** A party's address on one line, as given (street, city, province, postal code); the province as its code (province.ts). */
export function addressLine(party: { details: Partial<Record<string, string>> } | undefined): string {
  if (!party) return "";
  const { street, city, province, postalCode } = party.details;
  return [street, [city, province ? provinceCode(province) : ""].filter(Boolean).join(" "), postalCode].map((part) => (part ?? "").trim()).filter(Boolean).join(", ");
}

/** The amount the record holds, if answered. */
export function heldAmount(file: CaseFile): number | null {
  if (file.amount.state !== "answered") return null;
  return typeof file.amount.value === "number" ? file.amount.value : parseRecordedAmount(String(file.amount.value ?? ""));
}

/**
 * The person's own words for the reasons for the claim (Forms 7A and 9A, their attached pages, and the drafts): the story,
 * without the site's questions, the sentences that only give party details, and the questions the person asked the site in
 * it (round of 15 Dec 2026, B3: T2's Form 9A reasons ended "What do I do now?"). A question is not a reason; the person's
 * statements are kept as written.
 */
export function reasonsOf(file: CaseFile, asked: readonly string[]): string {
  return storySentences(storyWithoutPartyDetails(personWordsOnly(storyOfFile(file), asked))).filter((sentence) => !/\?["'”’)]*$/.test(sentence)).join(" ").trim();
}

/**
 * The person's story as they wrote it, every sentence kept, line by line as they broke it ("Your story"; the owner's live test of
 * T5 on d44bf9b7, 25 Dec 2026, item 1): the site's questions taken out (personWordsOnly), and any question the person asked;
 * every other sentence kept, those that give party details too ("My name is ...", "I am suing ..."), which the form's
 * reasons leave out because the form has its own boxes for them.
 */
export function storyAsWrittenOf(file: CaseFile, asked: readonly string[]): string {
  return personWordsOnly(storyOfFile(file), asked)
    .split(/\r?\n\s*/)
    .map((paragraph) => storySentences(paragraph).filter((sentence) => !/\?["'”’)]*$/.test(sentence)).join(" ").trim())
    .filter(Boolean)
    .join("\n\n");
}

/** The context a form is filled from, for a saved case's checkpoint (and its saved master, for an older case). */
export function formContextOf(checkpoint: Checkpoint | null, master?: unknown): FormContext {
  // A saved case is its signed-in owner's (a guest has no saved case: guest removal), so the story's offers are read as
  // the Parties step reads them for that owner.
  return formContextOfFile(caseFileOf(checkpoint, master), askedQuestionsOf(checkpoint), { sections: checkpoint?.sections as Record<string, unknown> | undefined, signedIn: true });
}

/**
 * The party details the story gives that the person has not confirmed, by side and place (owner, 14 Dec 2026): the
 * Parties step's own offers (parties/otherPartySuggestion.ts storyPartyOffersOf), from the story only (never the start's
 * city or a typed answer: those are the person's own words). "you" is the first on the person's side; "other:N" is the
 * other party it names when the record holds them, else the Nth while the record holds none.
 */
function storyWaitsOf(fileAsHeld: CaseFile, story: { sections: Record<string, unknown> | undefined; signedIn: boolean }, others: readonly Party[]): StoryWait[] {
  const record = partiesRecordOf(fileAsHeld, story.sections);
  return storyPartyOffersOf(fileAsHeld, story.sections, story.signedIn, fileAsHeld.area, record).flatMap((offer): StoryWait[] => {
    if (offer.from && offer.from !== "story") return [];
    if (offer.party === "you") return [{ side: "yours", index: 0, detail: offer.detail }];
    const held = partyOfOffer(record, offer);
    const index = held ? others.findIndex((party) => party.id === held.id) : others.length ? -1 : Number(offer.party.split(":")[1] ?? 1) - 1;
    return index >= 0 ? [{ side: "other", index, detail: offer.detail }] : [];
  });
}

/**
 * The same, from a case file already read (a screen that holds one), with the questions the case recorded as asked, and
 * the checkpoint's sections the story's offers are read from (signed in or not, as the Parties step reads them).
 */
export function formContextOfFile(fileAsHeld: CaseFile, asked: readonly string[], story?: { sections: Record<string, unknown> | undefined; signedIn: boolean }): FormContext {
  // A form box is filled only from the person's own facts: what the AI read from the story waits for their confirmation
  // on "Your case, together" (site owner, 9 Dec 2026); its box says so (formMap.ts, state "pending").
  const file = confirmedOnly(fileAsHeld);
  const pending = storyPendingFacts(fileAsHeld);
  const pendingAnswers = Object.keys(fileAsHeld.storyPendingAnswers ?? {});
  // The side the case file holds (side.ts, the one owner's order). Not known: nobody is the plaintiff by default; the
  // parties stay as "yours" and "others", and no form is filled (round 11, rows 109 and 111).
  const side = knownSideOf(file);
  // The other side is the other party's one owner's (caseFile/otherParty.ts), the person's own side the record's.
  const theirs = otherPartyOf(file).list;
  const mine = { plaintiffs: partiesByRole(file.parties.list, true).plaintiffs, defendants: theirs };
  const sides = side ? (side === "bringing" ? { plaintiffs: mine.plaintiffs, defendants: theirs } : { plaintiffs: theirs, defendants: mine.plaintiffs }) : { plaintiffs: [] as Party[], defendants: [] as Party[] };
  const storyWaits = story ? storyWaitsOf(fileAsHeld, story, theirs) : [];
  return { file, sideKnown: side !== null, plaintiffs: sides.plaintiffs, defendants: sides.defendants, yours: mine.plaintiffs, others: mine.defendants, amount: heldAmount(file), reasons: reasonsOf(file, asked), storyAsWritten: storyAsWrittenOf(file, asked), ...(pending.length ? { pending } : {}), ...(pendingAnswers.length ? { pendingAnswers } : {}), ...(storyWaits.length ? { storyWaits } : {}), held: fileAsHeld, ...(story ? { story } : {}) };
}
