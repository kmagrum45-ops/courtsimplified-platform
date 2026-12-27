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
import { dayOfSlot, respondsToTheCase, slotText, slotTime, type SlotFact } from "../caseFile/caseFile";
import { sideWordsOf } from "../parties/parties";
import { formatForCourt } from "../dates";
import { formatRecordedAmount } from "../format/recordedAmount";
import { partyName, peopleOf, personAddress, personName, personTitleLine, type CasePerson, type Party, type PartyDetail } from "../parties/parties";
import { addressLine } from "../forms/formContext";
import { chosenDraftOf, claimReasonsOf } from "../forms/claimReasons";
import { REASONS_DRAFT } from "../copy/flowCopy";
import { ADDRESS_DETAILS, NAME_DETAILS, partyDetailWaits, type FormContext } from "../forms/formMap";
import { FORM_BOX_WHY } from "../copy/formBoxCopy";
import { partyLabelsOf } from "../parties/partyLabels";
import { documentLine, documentName, evidenceLines, evidenceRecordOf, type EvidenceDocumentIn } from "../evidence/evidenceRecord";
import { factLabel } from "../copy/factLabels";
import { AFFIDAVIT_NOT_UPLOADED, AFFIDAVIT_SAYS, OWN_CLAIM_PARTY_HEADING } from "../copy/flowCopy";
import { confirmedEvidenceItems, uploadableEvidenceOf } from "../results/evidenceCovers";
import { storyNoteWithoutQuote } from "../flow/storyNotes";
import { againstOf, ownClaimPartyOf } from "../forms/maps/form10A";
import { otherPartyOf } from "../caseFile/otherParty";
import { contextOfFile, wantsFactOf } from "../caseFile/factRegistry";
import { ownClaimOf } from "../results/scResults";
import { practicalFor } from "../../content-library/nextStepPractical";
import { ownClaimPartyFromStory } from "../parties/ownClaimParty";
import { offerChoiceOf } from "../caseFile/offerChoice";
import { courtOfficeOf, heldSmallClaimsOffice } from "../caseFile/courtCity";
import { claimNumberOf } from "../caseFile/claimNumber";
import { monthKeyOf } from "../caseFile/storyEvents";
import { affidavitOutlineDraft, chronologyDraft, newId, orderTimeline, type CaseDraft, type DraftSection, type TimelineEntry } from "./caseDrafts";
import { extraAnswerOf } from "../flow/storyStated";
import { isUnsureAnswer } from "../caseFile/unsureAnswer";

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
    // Each party's other name, as Form 7A's "Also known as" box holds it (the owner's live test of T5, 24 Dec 2026, item 7).
    party.details.alsoKnownAs?.trim() ? `Also known as: ${party.details.alsoKnownAs.trim()}` : "",
    `Address: ${address || (waits(ADDRESS_DETAILS) ? FORM_BOX_WHY.storyNotConfirmed : `not given yet. ${ADD_PARTIES}`)}`,
    ...contactLines(party),
  ].filter(Boolean).join("\n");
}

/** A party's phone, email and representative lines, each only when held: every party a draft lists (A4, 18 Dec 2026). */
function contactLines(party: Party): string[] {
  return [
    party.details.phone ? `Phone: ${party.details.phone}` : "",
    party.details.email ? `Email: ${party.details.email}` : "",
    party.details.repName ? `Representative: ${party.details.repName}` : "",
  ].filter(Boolean);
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
 * The fact is the one that applies to the person (caseFile/factRegistry.ts): the person being sued in Small Claims gives
 * what they want as the outcome they ask for, never as `wants` (live run 49634758826: T2's "What you want" was empty).
 * Nothing held says so, never an empty part.
 */
function heldWantsText(ctx: FormContext): string {
  const fact: SlotFact = wantsFactOf(contextOfFile(ctx.file));
  const own = ctx.file[fact].state === "answered" ? slotText(ctx.file[fact], formatForCourt).trim() : "";
  if (own) return own;
  const held = ctx.held?.[fact];
  const words = held?.storyPending ? slotText(held, formatForCourt).trim() : "";
  return words && held?.storyPending ? `${words} ${storyNoteWithoutQuote(held.storyPending)}` : "Not given yet: what you want to happen.";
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
    // The affidavit's first-person statement (A2, round of 18 Dec 2026): the story's own sentence, else the fact's own
    // first-person words where its label speaks to the person ("Day you got the papers").
    const said = quote || AFFIDAVIT_SAYS[fact as keyof typeof AFFIDAVIT_SAYS] || null;
    return [{ date: day, when, time: day ? slotTime(slot) : null, title: factLabel(fact, ctx.file), detail: quote ? `“${quote}”` : null, source: "timeline" as const, said }];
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

/**
 * The court office a Form 7A draft names (A4, owner's round of 18 Dec 2026: "Form 7A draft: add the court office part"): its
 * name from the one owner (caseFile/courtCity.ts courtOfficeOf), with the address and phone the courts' own location page
 * gives for it (heldSmallClaimsOffice), as Form 7A's court boxes fill them; not chosen yet, the boxes' own words.
 */
function courtOfficeText(ctx: FormContext): string {
  const name = courtOfficeOf(ctx.file).words;
  if (!name) return FORM_BOX_WHY.courtOfficeNotChosen;
  const office = heldSmallClaimsOffice(ctx.file);
  return [name, office?.address.length ? `Address: ${office.address.join(", ")}` : "", office?.phone ? `Phone: ${office.phone}` : ""].filter(Boolean).join("\n");
}

/** The Plaintiff's Claim (Form 7A) working draft. */
export function claimDraftOfRecord(ctx: FormContext, given: DraftGiven): CaseDraft {
  const evidence = evidenceListed(ctx, given);
  return shell("Draft Plaintiff’s Claim (Form 7A)", "starting-document", [
    section("Court office", courtOfficeText(ctx)),
    section("Parties", partiesText(ctx)),
    section("What you are asking for", wantsText(ctx) || "Not given yet: what you want the court to order."),
    // The same numbered paragraphs Form 7A's reasons box prints (forms/claimReasons.ts), one paragraph a part.
    // Drafted paragraphs the person chose are never called "your words" (item 7 of 24 Dec 2026): labelled as drafted.
    section(chosenDraftOf(ctx, "7A") ? REASONS_DRAFT.draftSection : "Reasons for the claim, in your words", claimReasonsOf(ctx).split(/\n+/).map((paragraph) => paragraph.trim()).filter(Boolean).join("\n\n") || "Not given yet: what happened, in your own words."),
    section("Amount claimed", ctx.amount === null ? "Not given yet: the amount you are claiming." : formatRecordedAmount(String(ctx.amount))),
    section("Evidence to review", evidence || "Nothing listed yet."),
  ], given.now);
}

/**
 * What the person asks the court for, as a court form's draft keeps it: their own answer only (the confirmed record), under the
 * fact that applies to them (caseFile/factRegistry.ts wantsFactOf: the person being sued in Small Claims gives it as the
 * outcome they ask for, never as `wants`).
 */
function ownWantsText(ctx: FormContext): string {
  const fact: SlotFact = wantsFactOf(contextOfFile(ctx.file));
  return ctx.file[fact].state === "answered" ? slotText(ctx.file[fact], formatForCourt).trim() : "";
}

/**
 * The Defence (Form 9A) working draft, from the record (build spec s. 4: "Drafts: Claim reasons, defence, chronology,
 * affidavit: written from the confirmed record"), as the Form 7A draft is: the court office, every party, their account,
 * the dates, what they ask the court to do and their evidence. Paid run 51358604576, S3: the draft read the older saved
 * intake, which a case started on the Small Claims pages does not have, so it said "Not entered yet." under what they ask
 * the court to do beside "I want the claim dismissed.", and "No dates entered yet." beside three dated events. The title,
 * headings and empty-part words are the older intake draft's own (drafts/responding document draft), for civil and Family.
 */
export function defenceDraftOfRecord(ctx: FormContext, given: DraftGiven): CaseDraft {
  const dates = orderTimeline(recordDates(ctx)).map((entry) => `${entry.title}: ${entry.date ? `${formatForCourt(entry.date)}${entry.time ? ` at ${entry.time}` : ""}` : entry.when}`);
  const evidence = evidenceListed(ctx, given);
  // Why they dispute the claim: their confirmed answer to page 1's question (its fact is responseFacts), as Form 9A reads it.
  const answered = extraAnswerOf(ctx.file, "responseFacts");
  const response = typeof answered === "string" && !isUnsureAnswer(answered) ? answered.trim() : "";
  // The claim number the case holds (caseFile/claimNumber.ts, the one owner; the owner's live test of S3, 27 Dec 2026, item
  // 5 (f): "the Defence draft has the claim number"), as Form 9A's box fills it.
  const number = claimNumberOf(ctx.file).words;
  return shell("Draft Defence (Form 9A)", "responding-document", [
    section("Court office", courtOfficeText(ctx)),
    section("Claim number", number || FORM_BOX_WHY.claimNumberNotHeld),
    section("Parties", partiesText(ctx)),
    section("What you dispute in the claim, and why", response || "Not entered yet. Go through the other side's document paragraph by paragraph and note each point you agree with, disagree with, or do not know about."),
    section("Your account of what happened", reasonsText(ctx) || "Not entered yet."),
    section("Dates", dates.join("\n") || "No dates entered yet."),
    section("What you are asking the court to do", ownWantsText(ctx) || "Not entered yet."),
    section("Evidence to review", evidence || "No evidence description entered yet."),
  ], given.now);
}

/**
 * The party the person's own claim is against when it is someone else (Small Claims, the person being sued; Form 10A's
 * "Defendant by Defendant's Claim"): saved on page 1, else the name the story gives, marked not yet confirmed (round of 15
 * Dec 2026, A2: T2's "Your story" left out Stoneline). Under the owner's heading (copy/flowCopy.ts OWN_CLAIM_PARTY_HEADING).
 */
function ownClaimPartyLine(ctx: FormContext): string {
  const saved = ownClaimPartyOf(ctx);
  // Their full details as page 1 saved them (A4, owner's round of 18 Dec 2026: "Stoneline's full details (address, phone,
  // email)"), each line only when held.
  if (saved) return [`${OWN_CLAIM_PARTY_HEADING}: ${partyName(saved)}`, addressLine(saved) ? `Address: ${addressLine(saved)}` : "", ...contactLines(saved)].filter(Boolean).join("\n");
  const offer = ctx.story ? ownClaimPartyFromStory(ctx.held, ctx.story.sections, ctx.story.signedIn) : null;
  // A name they answered No to on page 1 is not theirs: never listed (offerChoice.ts, the one store of that answer).
  return offer && offerChoiceOf(ctx.story?.sections, offer.offerKey) !== "no" ?`${OWN_CLAIM_PARTY_HEADING}: ${offer.name} ${storyNoteWithoutQuote({ quote: offer.quote })}` : "";
}

/** What Form 13A asks for each person it lists (the form's own column headings). */
const PERSON_DETAILS = "For each person: their name, then their address, phone number and email address.";

/** A witness's or expert's lines, in the form's order: name (with an expert's organisation and title), address, phone, email. */
function personLines(person: CasePerson): string {
  const { phone, email } = person.details;
  const address = personAddress(person);
  return [
    personTitleLine(person),
    address ? `Address: ${address}` : "",
    phone?.trim() ? `Phone: ${phone.trim()}` : "",
    email?.trim() ? `Email: ${email.trim()}` : "",
  ].filter(Boolean).join("\n");
}

/**
 * The List of Proposed Witnesses (Form 13A) working draft (Small Claims, either side; round of 15 Dec 2026, A3): the
 * parties, then the form's two lists under its own words. Nobody is put on either list for them: a name in the story is
 * not a decision to call that person (as the form's map, forms/maps/form13A.ts).
 */
export function witnessListDraftOfRecord(ctx: FormContext, given: DraftGiven): CaseDraft {
  // The witnesses and experts the person added on the Parties step (BIG TEST 1, item 6): adding one is their decision to list
  // that person. A contact person at a company is not a witness, so is not listed.
  const witnesses = peopleOf(ctx.file.parties.people, ["witness", "expert"]).filter((person) => personName(person));
  return shell("Draft List of Proposed Witnesses (Form 13A)", "witness-list", [
    section("Parties", partiesText(ctx)),
    section("Your proposed witnesses", witnesses.length ? witnesses.map(personLines).join("\n\n") : `Not entered yet. ${PERSON_DETAILS}`),
    section("Other persons with knowledge of the matter in dispute", `Not entered yet. ${PERSON_DETAILS}`),
  ], given.now);
}

/** Who the person's own claim is against, as their answer (sc-own-claim-against) says, else the story's name with its note. */
function ownClaimAgainstText(ctx: FormContext): string {
  const against = againstOf(ctx);
  const suing = otherPartyOf(ctx.file).names.filter(Boolean);
  const someoneElse = ownClaimPartyLine(ctx);
  const lines = [
    ...(against === "other-party" || against === "both" ? suing.map((name) => `${OWN_CLAIM_PARTY_HEADING}: ${name}`) : []),
    ...(against !== "other-party" && someoneElse ? [someoneElse] : []),
  ];
  return lines.join("\n") || "Not given yet: who your own claim is against.";
}

/**
 * The Defendant's Claim (Form 10A) working draft: the person being sued's own claim (Small Claims; round of 15 Dec 2026,
 * A3). The parties to it, the reasons in their own words (their answer to sc-own-claim-for, as the form's reasons boxes
 * read it), the amount, how it is connected to the claim against them, and the evidence record. Their own answers only:
 * the defence's words are never its reasons.
 */
export function ownClaimDraftOfRecord(ctx: FormContext, given: DraftGiven): CaseDraft {
  const answer = (id: string) => (ctx.file.answers?.[id] ?? "").trim();
  const you = [...ctx.yours, ...ctx.others].find((party) => party.you);
  const evidence = evidenceListed(ctx, given);
  const connection = answer("sc-own-claim-connection");
  return shell("Draft Defendant’s Claim (Form 10A)", "own-claim", [
    // The claim number of the claim against them, from its one owner (A4, owner's round of 18 Dec 2026), as Form 10A's boxes.
    section("Claim number", claimNumberOf(ctx.file).words || FORM_BOX_WHY.claimNumberNotHeld),
    section("Parties", [`You (making this claim): ${(you && partyName(you)) || `name not given yet. ${ADD_PARTIES}`}`, ownClaimAgainstText(ctx)].join("\n")),
    section("Reasons for your claim, in your words", answer("sc-own-claim-for") || "Not given yet: what happened, where and when."),
    section("How much you are claiming", answer("sc-own-claim-amount") ? formatRecordedAmount(answer("sc-own-claim-amount")) : "Not given yet: the amount of your own claim."),
    ...(connection ? [section("How it is connected to the claim against you", connection)] : []),
    section("Evidence to review", evidence || "Nothing listed yet."),
  ], given.now);
}

/** A court-form draft a step offers: its kind, its title and line on the Drafts tab, and the builder. */
export type StepDraft = { kind: "witness-list" | "own-claim"; title: string; description: string; build: (ctx: FormContext, given: DraftGiven) => CaseDraft };

const WITNESS_LIST_DRAFT: StepDraft = {
  kind: "witness-list",
  title: "List of Proposed Witnesses (Form 13A)",
  description: "The people you plan to call as witnesses, and others who know about the matter, laid out to compare with the official form.",
  build: witnessListDraftOfRecord,
};
const OWN_CLAIM_DRAFT: StepDraft = {
  kind: "own-claim",
  title: "Defendant’s Claim (Form 10A)",
  description: "Your own claim (what it is for, how much, and who it is against), laid out to compare with the official form.",
  build: ownClaimDraftOfRecord,
};

/**
 * THE DRAFTS A PERSON'S STEP AND SIDE OFFER (round of 15 Dec 2026, A3; item 4.8 of 11 Dec: "T2 had no defence, 10A or 13A
 * draft"): the List of Proposed Witnesses when the stage map lists Form 13A for their step (the Forms step's own reader,
 * practicalFor), and the Defendant's Claim when they said yes to their own claim (results/scResults.ts ownClaimOf). Small
 * Claims only: the Family step's "13A" is another form. The drafts page offers exactly these and decides nothing itself.
 */
export function stepDraftsOf(ctx: FormContext, stepId: string | null | undefined): StepDraft[] {
  if (ctx.file.area !== "small-claims") return [];
  const forms = stepId ? practicalFor(stepId, "small-claims", "", respondsToTheCase(ctx.file), "", "", { sideKnown: ctx.sideKnown })?.forms ?? [] : [];
  const listed = (number: string) => forms.some((form) => form.court === "small-claims" && form.number === number);
  return [...(listed("13A") ? [WITNESS_LIST_DRAFT] : []), ...(ownClaimOf(ctx.file) === "yes" ? [OWN_CLAIM_DRAFT] : [])];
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
    // The story as they wrote it, every sentence (item 1 of 25 Dec 2026); the form's reasons leave out party details.
    section("What happened", ctx.storyAsWritten ?? reasonsText(ctx)),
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
    .map((doc): TimelineEntry => ({ date: doc.date, when: null, shown: doc.dateWords, title: documentName(doc), detail: null, source: "document" }));
  // Each moment once (live run 49900388546 on #827: after "Yes, this is right", T2's Chronology listed "Settlement
  // conference scheduled" and the record's conference day on February 9, 2027, and "Patio built" and the record's July 2026):
  // - a date the record holds on a day an entry already has is not listed again;
  // - a court day held with its time (the conference "at 1:30", C3) on a day one of the person's entries has gives that
  //   entry its time (the first such entry, never a document), so the time is never lost (49856284977 lost it);
  // - a month the record holds with no day, in the month of an entry with no day, is not listed again.
  const records = recordDates(ctx);
  const timeOn = new Map<string, string>();
  for (const entry of records) if (entry.date && entry.time && !timeOn.has(entry.date) && given.timeline.some((item) => item.date === entry.date)) timeOn.set(entry.date, entry.time);
  const timeline = given.timeline.map((item, index) => {
    const time = item.date ? timeOn.get(item.date) : undefined;
    return time && !item.time && given.timeline.findIndex((other) => other.date === item.date) === index ? { ...item, time } : item;
  });
  const listed = [...timeline, ...documents];
  const monthOnly = (entry: TimelineEntry) => (entry.date ? null : monthKeyOf(entry.when));
  const recorded = records.filter((entry) => {
    if (entry.date) return entry.time ? !timeOn.has(entry.date) : !listed.some((item) => item.date === entry.date);
    const month = monthOnly(entry);
    return !month || !listed.some((item) => monthOnly(item) === month);
  });
  return orderTimeline([...listed, ...recorded]);
}

/**
 * The entries the affidavit outline states: the Chronology's (draftEntries), less a date the record holds with no words of
 * its own (no sentence of the story, no first-person words: a fact's label alone states nothing that happened). With
 * none left, the outline says what happened in the person's own words (their reasons), as before.
 */
export function affidavitEntries(ctx: FormContext, given: DraftGiven): TimelineEntry[] {
  const wordless = new Set(recordDates(ctx).filter((entry) => !entry.said && !entry.detail).map((entry) => entry.title));
  return draftEntries(ctx, given).filter((entry) => entry.said || entry.detail || entry.source === "document" || !wordless.has(entry.title));
}

/**
 * The affidavit outline: who the person is (from the parties), what happened (one statement per entry the Chronology lists,
 * draftEntries: the confirmed events, the dated documents, the record's dates and the log, each in the first person where
 * the person's own words are held: caseDrafts.ts affidavitStatement; A2, owner's round of 18 Dec 2026; else their own
 * words), and the documents they refer to, each by its label, date and exhibit number (the one evidence record); while
 * nothing is uploaded, the evidence the person said they have, each marked "(not uploaded yet)" (item 8 of 25 Dec 2026).
 */
export function affidavitOutlineOfRecord(ctx: FormContext, given: DraftGiven): CaseDraft {
  const you = [...ctx.yours, ...ctx.others].find((party) => party.you);
  const entries = affidavitEntries(ctx, given);
  const outline = affidavitOutlineDraft(entries, given.now, ctx.storyAsWritten);
  // Who the person is, then every other party by name and role, so a statement saying "she" or "they" has them named (the
  // owner's live test of S3, 27 Dec 2026, item 5 (f): "the affidavit names the plaintiff"; the parties' one record).
  const others = partyGroups(ctx).flatMap(({ list, word }) => list.filter((party) => !party.you && partyName(party)).map((party) => `${word}: ${partyName(party)}`));
  const about = [you ? [partyName(you), addressLine(you)].filter(Boolean).join("\n") : "", others.join("\n")].filter(Boolean).join("\n\n");
  const uploaded = evidenceRecordOf(ctx.file, given.documents).documents;
  const documents = uploaded.length ? uploaded.map(documentLine).join("\n") : uploadableEvidenceOf(confirmedEvidenceItems(ctx.file), ctx.file).map((item) => `${item} ${AFFIDAVIT_NOT_UPLOADED}`).join("\n");
  return {
    ...outline,
    sections: outline.sections.map((part) => {
      if (part.heading === "About you") return { ...part, text: about };
      if (part.heading === "What happened" && !entries.length) return { ...part, text: reasonsText(ctx) || part.text };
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
