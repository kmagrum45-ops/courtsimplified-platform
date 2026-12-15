/**
 * THE DRAFTS, FROM THE CASE RECORD (site owner, 14 Nov 2026, rules 7 and 8; Chrome forms test on #550, rows 5, 11-13).
 *
 * The Plaintiff's Claim draft, "Your story", the affidavit outline and the chronology read the parties and the facts from
 * the case record (caseFileOf, through forms/formContext.ts), never from the saved intake's own copy:
 *   - the parties: each its own entry, from the Parties step (rule 2: never two merged into one name);
 *   - what happened: the person's own words, with the site's questions and the sentences that only give party details
 *     taken out (personWordsOnly, storyWithoutPartyDetails), kept as they wrote it, never cut into numbered sentences;
 *   - the dates, the amount and what they want: as the record holds them (the amount as every screen shows it).
 * Something not given is said plainly, with where to add it; nothing the person gave says "not entered".
 *
 * Every line is the person's own words or a plain label. No model, no law stated, nothing judged (CLAUDE.md s. 3).
 */
import { dayOfSlot, slotText, slotTime, type SlotFact } from "../caseFile/caseFile";
import { sideWordsOf } from "../parties/parties";
import { formatForCourt } from "../dates";
import { formatRecordedAmount } from "../format/recordedAmount";
import { partyName, type Party, type PartyDetail } from "../parties/parties";
import { addressLine } from "../forms/formContext";
import { ADDRESS_DETAILS, NAME_DETAILS, partyDetailWaits, type FormContext } from "../forms/formMap";
import { FORM_BOX_WHY } from "../copy/formBoxCopy";
import { partyLabelsOf } from "../parties/partyLabels";
import { documentLine, evidenceLines, evidenceRecordOf, type EvidenceDocumentIn } from "../evidence/evidenceRecord";
import { factLabel } from "../copy/factLabels";
import { OWN_CLAIM_PARTY_HEADING } from "../copy/flowCopy";
import { storyNoteWithoutQuote } from "../flow/storyNotes";
import { ownClaimPartyOf } from "../forms/maps/form10A";
import { ownClaimPartyFromStory } from "../parties/ownClaimParty";
import { offerChoiceOf } from "../caseFile/offerChoice";
import { affidavitOutlineDraft, chronologyDraft, newId, orderTimeline, type CaseDraft, type DraftSection, type TimelineEntry } from "./caseDrafts";

const ADD_PARTIES = "Add it in The parties.";

const section = (heading: string, text: string): DraftSection => ({ id: newId("part"), heading, text, reviewed: false });
const shell = (title: string, kind: CaseDraft["kind"], sections: DraftSection[], now: Date): CaseDraft => {
  const stamp = now.toISOString();
  return { id: newId("draft"), title, kind, createdAt: stamp, updatedAt: stamp, sections };
};

/** The words each side is called by in this court. */
function sideWords(ctx: FormContext): { plaintiff: string; defendant: string } {
  // The one function (parties.ts sideWordsOf).
  const words = sideWordsOf(ctx.file.area);
  return { plaintiff: words.starts, defendant: words.responds };
}

/**
 * The parties in the order a draft lists them, each side with its word: the court's own words (the side that starts the case
 * first) once the person's side is known, and "Party" / "Other party" (the person's side first) while it is not (round 11,
 * row 109). Nobody is the plaintiff by default.
 */
function partyGroups(ctx: FormContext): { list: Party[]; word: string }[] {
  if (!ctx.sideKnown) {
    const labels = partyLabelsOf(ctx.file.area, null);
    return [{ list: ctx.yours, word: labels.yours }, { list: ctx.others, word: labels.other }];
  }
  const words = sideWords(ctx);
  return [{ list: ctx.plaintiffs, word: words.plaintiff }, { list: ctx.defendants, word: words.defendant }];
}

/**
 * One party, as a few lines: the name, the address, and the phone and email if given. A name or address the story gives
 * and the person has not confirmed says so, in the form boxes' words (formMap.ts partyDetailWaits; owner, 14 Dec 2026),
 * never "not given yet. Add it in The parties."
 */
function partyLines(ctx: FormContext, list: readonly Party[], index: number, role: string): string {
  const party = list[index];
  const label = `${role} ${index + 1}${party?.you ? " (you)" : ""}`;
  const waits = (details: readonly PartyDetail[]) => partyDetailWaits(ctx, list, index, details);
  if (!party) return `${label}: ${waits(NAME_DETAILS) ? FORM_BOX_WHY.storyNotConfirmed : `not given yet. ${ADD_PARTIES}`}`;
  const name = partyName(party);
  const address = addressLine(party);
  return [
    `${label}: ${name || (waits(NAME_DETAILS) ? `name: ${FORM_BOX_WHY.storyNotConfirmed}` : `name not given yet. ${ADD_PARTIES}`)}`,
    `Address: ${address || (waits(ADDRESS_DETAILS) ? FORM_BOX_WHY.storyNotConfirmed : `not given yet. ${ADD_PARTIES}`)}`,
    party.details.phone ? `Phone: ${party.details.phone}` : "",
    party.details.email ? `Email: ${party.details.email}` : "",
    party.details.repName ? `Representative: ${party.details.repName}` : "",
  ].filter(Boolean).join("\n");
}

/** Every party, each its own entry (rule 2). */
export function partiesText(ctx: FormContext): string {
  return partyGroups(ctx)
    .flatMap(({ list, word }) => (list.length ? list : [undefined]).map((_party, index) => partyLines(ctx, list, index, word)))
    .join("\n\n");
}

/** The person's own words, kept in their paragraphs (never cut into numbered sentences). */
const reasonsText = (ctx: FormContext) => ctx.reasons.split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean).join("\n\n");

const wantsText = (ctx: FormContext): string => (ctx.file.wants.state === "answered" ? slotText(ctx.file.wants, formatForCourt) : "");

/**
 * What they want, as "Your story" shows it: their own answer, else what the story says, marked "(from your story, not yet
 * confirmed)" as every screen marks it (round of 15 Dec 2026, A2: T1's "What you want" was empty beside "Payment of $4,500
 * ... (from your story, not yet confirmed)" on the case page). A court form's draft keeps the person's own answer only.
 */
function heldWantsText(ctx: FormContext): string {
  const own = wantsText(ctx);
  if (own) return own;
  const held = ctx.held?.wants;
  const words = held?.storyPending ? slotText(held, formatForCourt).trim() : "";
  return words && held?.storyPending ? `${words} ${storyNoteWithoutQuote(held.storyPending)}` : "";
}

/** The date facts a draft lists, each by its label on every screen (copy/factLabels.ts factLabel). */
const DATE_FACTS: readonly SlotFact[] = ["whenHappened", "servedDate", "conferenceDate", "courtDate"];

/** The dates the record holds, as entries (the day when it is known, else the person's words); a date with no words is none. */
export function recordDates(ctx: FormContext): TimelineEntry[] {
  return DATE_FACTS.flatMap((fact) => {
    const slot = ctx.file[fact];
    if (slot.state !== "answered" && !(slot.state === "unsure" && typeof slot.value === "string" && slot.value.trim())) return [];
    const day = dayOfSlot(slot);
    const when = day ? null : slotText(slot, formatForCourt).trim();
    if (!day && !when) return [];
    // The story's sentence it was read from, when it was: the entry says what happened that day, never a label alone
    // (round of 15 Dec 2026, A2).
    const quote = slot.source?.kind === "story" ? slot.source.quote.trim() : "";
    // A court day keeps the time written beside it (caseFile.ts slotTime; round of 10 Dec 2026, Part 1.2).
    return [{ date: day, when, time: day ? slotTime(slot) : null, title: factLabel(fact, ctx.file), detail: quote ? `“${quote}”` : null, source: "timeline" as const }];
  });
}

/**
 * `documents`: the case's saved documents as the documents list gives them; with the case file's checklist and words they
 * are the one evidence record the drafts list (evidence/evidenceRecord.ts; round of 15 Dec 2026, A1: the Form 7A draft said
 * "Evidence to review: Nothing listed yet" beside five documents).
 */
export type DraftGiven = { timeline: TimelineEntry[]; intake: Record<string, unknown>; now: Date; documents?: readonly EvidenceDocumentIn[] };

/** The evidence a draft lists, from the one record: each document by its label, date and exhibit, never its file name. */
const evidenceListed = (ctx: FormContext, given: DraftGiven): string => evidenceLines(evidenceRecordOf(ctx.file, given.documents)).join("\n");

/** The Plaintiff's Claim (Form 7A) working draft. */
export function claimDraftOfRecord(ctx: FormContext, given: DraftGiven): CaseDraft {
  const evidence = evidenceListed(ctx, given);
  return shell("Draft Plaintiff’s Claim (Form 7A)", "starting-document", [
    section("Parties", partiesText(ctx)),
    section("What you are asking for", wantsText(ctx) || "Not given yet: what you want the court to order."),
    section("Reasons for the claim, in your words", reasonsText(ctx) || "Not given yet: what happened, in your own words."),
    section("Amount claimed", ctx.amount === null ? "Not given yet: the amount you are claiming." : formatRecordedAmount(String(ctx.amount))),
    section("Evidence to review", evidence || "Nothing listed yet."),
  ], given.now);
}

/**
 * The party the person's own claim is against when it is someone else (Small Claims, the person being sued; Form 10A's
 * "Defendant by Defendant's Claim"): saved on page 1, else the name the story gives, marked not yet confirmed (round of 15
 * Dec 2026, A2: T2's "Your story" left out Stoneline). Under the owner's heading (copy/flowCopy.ts OWN_CLAIM_PARTY_HEADING).
 */
function ownClaimPartyLine(ctx: FormContext): string {
  const saved = ownClaimPartyOf(ctx);
  if (saved) return `${OWN_CLAIM_PARTY_HEADING}: ${partyName(saved)}`;
  const offer = ctx.story ? ownClaimPartyFromStory(ctx.held, ctx.story.sections, ctx.story.signedIn) : null;
  // A name they answered No to on page 1 is not theirs: never listed (offerChoice.ts, the one store of that answer).
  return offer && offerChoiceOf(ctx.story?.sections, offer.offerKey) !== "no" ?`${OWN_CLAIM_PARTY_HEADING}: ${offer.name} ${storyNoteWithoutQuote({ quote: offer.quote })}` : "";
}

/** "Your story": who is involved, what happened, when, what they have and what they want, from the record. */
export function yourStoryOfRecord(ctx: FormContext, given: DraftGiven): CaseDraft {
  const parties = partyGroups(ctx).flatMap(({ list, word }) => list.map((party, index) => `${party.you ? "You" : `${word} ${index + 1}`}: ${partyName(party) || "name not given yet"}`));
  const ownClaim = ownClaimPartyLine(ctx);
  const who = ownClaim ? [...parties, ownClaim] : parties;
  const dates = orderTimeline(recordDates(ctx)).map((entry) => `${entry.title}: ${entry.date ? `${formatForCourt(entry.date)}${entry.time ? ` at ${entry.time}` : ""}` : entry.when}`);
  const evidence = evidenceListed(ctx, given);
  return shell("Your story", "your-story", [
    ...(who.length ? [section("Who is involved", who.join("\n"))] : []),
    section("What happened", reasonsText(ctx)),
    ...(dates.length ? [section("When things happened", dates.join("\n"))] : []),
    ...(evidence ? [section("What you have to show it", evidence)] : []),
    section("What you want", heldWantsText(ctx)),
  ], given.now);
}

/**
 * What happened, as the Chronology lists it and the Drafts tab counts it (one list, so the count is what the draft shows;
 * round of 15 Dec 2026, A2: T1's button said 6 and the draft showed 5): the person's timeline entries as given (the Timeline
 * tab's, which hold the story events they confirmed there), each document of the one evidence record whose date they
 * confirmed, by its label, its date or range in words and its exhibit number, never its file name ("Exhibit 1:
 * A2-online-ad.pdf"), and each date the record holds on a day no other entry has (the Chronology shows a confirmed date
 * with an empty Timeline tab: Chrome forms test on #550), with the story's sentence it was read from.
 */
export function draftEntries(ctx: FormContext, given: DraftGiven): TimelineEntry[] {
  const documents = evidenceRecordOf(ctx.file, given.documents).documents
    .filter((doc) => doc.date)
    .map((doc): TimelineEntry => ({ date: doc.date, when: null, shown: doc.dateWords, title: `${doc.exhibit ? `Exhibit ${doc.exhibit}: ` : ""}${doc.label}`, detail: null, source: "document" }));
  const listed = [...given.timeline, ...documents];
  const recorded = recordDates(ctx).filter((entry) => !listed.some((item) => item.date && item.date === entry.date));
  return orderTimeline([...listed, ...recorded]);
}

/**
 * The affidavit outline: who the person is (from the parties), what happened (one statement per timeline entry, else their
 * own words), and the documents they refer to, each by its label, date and exhibit number (the one evidence record; A2).
 */
export function affidavitOutlineOfRecord(ctx: FormContext, given: DraftGiven): CaseDraft {
  const you = [...ctx.yours, ...ctx.others].find((party) => party.you);
  const outline = affidavitOutlineDraft(given.timeline, given.now);
  const about = you ? [partyName(you), addressLine(you)].filter(Boolean).join("\n") : "";
  const documents = evidenceRecordOf(ctx.file, given.documents).documents.map(documentLine).join("\n");
  return {
    ...outline,
    sections: outline.sections.map((part) => {
      if (part.heading === "About you") return { ...part, text: about };
      if (part.heading === "What happened" && !given.timeline.length) return { ...part, text: reasonsText(ctx) || part.text };
      if (part.heading === "Documents you refer to") return { ...part, text: documents };
      return part;
    }),
  };
}

/** The chronology: the draft entries, in order. */
export function chronologyOfRecord(ctx: FormContext, given: DraftGiven): CaseDraft {
  return chronologyDraft(draftEntries(ctx, given), given.now);
}

/** The four drafts as the Drafts tab makes them. */
export function draftsOfRecord(ctx: FormContext, given: DraftGiven): { claim: CaseDraft; story: CaseDraft; affidavit: CaseDraft; chronology: CaseDraft } {
  return { claim: claimDraftOfRecord(ctx, given), story: yourStoryOfRecord(ctx, given), affidavit: affidavitOutlineOfRecord(ctx, given), chronology: chronologyOfRecord(ctx, given) };
}
