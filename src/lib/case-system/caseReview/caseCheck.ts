/**
 * WHAT THE CASE STILL NEEDS, CHECKED BY CODE (site owner, round "BIG TEST 1" of 19 Dec 2026, item 3: ""CHECK MY CASE FILE" AND
 * "MISSING INFORMATION" TELL THE TRUTH: Computed by code, listed by name, each with a link to fix it ... It reports what it
 * checked ... The Forms tab's "Missing information" and "To check before filing" use the same function. One owner.").
 *
 * The one owner. From the case file, its documents (the one evidence record) and the step's forms as filled from the case, it
 * lists by name, each with where to fix it:
 *   (a) each box of a step form left blank that the person must fill (the filler's own "missing" boxes: never a court-office
 *       or optional box, which the filler does not mark missing), per form;
 *   (c) evidence the person said they have, with no document saved for it;
 *   (d) a witness the story names (storyFacts.ts witnessIn, the reader "What we have so far" uses) while no witness or expert
 *       is added to the case (parties.ts peopleOf; #906);
 *   (e) an answer held as words where a date or an amount is expected (the fact's own type, factTypes.ts fitsFactType);
 *   (f) a fact read from the story and not yet confirmed;
 *   a saved document with no date, with no type or no name the person gave it (Part 2 item 5), or dated outside the recorded
 *   events it is linked to (both days exact: an approximate date is never compared); no document saved at all;
 *   each oddity between the recorded events (events/caseEventConsistency.ts findCaseEventInconsistencies, the Timeline's own
 *   notices, worded and sourced as there), fixed on the Timeline ("Things to sort out" on the case page; site owner, 21 Dec
 *   2026: "Check my case file", "Missing information" and "Things to sort out" as one function);
 *   and the record's own gaps the review always listed (caseReview.ts deterministicFindings: names, address, amount as a
 *   figure, no evidence, no kind of claim), passed in unchanged.
 * And what it checked, in counts (documents, dates, facts, each form's boxes): never a score (CLAUDE.md s. 3).
 *
 * Not covered yet, said rather than hidden (docs/status/places/fix-case-check-one-owner-3.md): (b) interest claimed but not on
 * the form (no "claiming interest" fact yet: BIG TEST 1 item 1 adds it), and for (d) an expert the story names (no story
 * reader for an expert yet: #906 part b adds the reading, and no new hand-written reader is added here, test:one-decider).
 *
 * Pure: no database, no model, no network. It states no law: every legal sentence it shows is a deterministic finding's own,
 * with its source. Checked by test:case-check.
 */
import { SLOT_FACTS } from "../caseFile/slotFacts";
import { witnessIn } from "../caseFile/storyFacts";
import { peopleOf } from "../parties/parties";
import { storyPendingFacts, type CaseFile, type SlotFact } from "../caseFile/caseFile";
import { fitsFactType, factTypeOf } from "../caseFile/factTypes";
import { factLabel } from "../copy/factLabels";
import { formBlanksOf } from "../forms/formBlanks";
import { fillableMap } from "../forms/fillable";
import { fillForm, type AddPlace, type FormContext } from "../forms/formMap";
import type { EvidenceRecord } from "../evidence/evidenceRecord";
import type { CaseReviewFinding } from "./caseReview";
import { findCaseEventInconsistencies } from "../events/caseEventConsistency";
import { liveCaseEvents, reliableOccurredAt, type CaseEventRow } from "../events/caseEventAdapter";
import { formatForCourt } from "../dates";
import { CASE_CHECK_WORDS } from "../copy/caseWords";

/** Where an item is fixed: a form box's own place (the filler's), the documents, or the fact's own question. */
export type CaseCheckFix = { place: AddPlace; fact: string } | { place: "documents" } | { place: "timeline" } | { place: "fact"; fact: SlotFact };

export type CaseCheckKind =
  | "form-blank"
  | "evidence-without-document"
  | "person-not-added"
  | "words-for-a-date"
  | "words-for-an-amount"
  | "not-yet-confirmed"
  | "document-without-date"
  | "document-without-type-or-name"
  | "document-outside-events"
  | "no-documents"
  | "timeline"
  | "record";

export type CaseCheckItem = {
  /** Stable within one check. */
  id: string;
  kind: CaseCheckKind;
  /** The words shown, from copy/caseWords.ts (or the deterministic finding's own words). */
  text: string;
  /** The form it is about, and the box in the filled form's own words (its data-what), for (a). */
  form?: string;
  what?: string;
  fix: CaseCheckFix | null;
  /** A deterministic finding's source, shown with it. */
  source?: CaseReviewFinding["source"];
};

/** What was checked, in counts. */
export type CaseChecked = { documents: number; exhibits: number; dates: number; facts: number; forms: { number: string; boxes: number }[] };

export type CaseCheck = { items: CaseCheckItem[]; checked: CaseChecked };

export type CaseCheckInput = {
  file: CaseFile;
  evidence: EvidenceRecord;
  /** The step's forms as filled from the case: its context and the form numbers (casePractical.ts leadForms). */
  forms?: { ctx: FormContext | null | undefined; court: string; numbers: readonly string[] };
  /** The record's own gaps (caseReview.ts deterministicFindings), when the caller has the confirmed record. */
  findings?: readonly CaseReviewFinding[];
  /** The case's recorded events (the Timeline's rows), when the caller read them: their oddities, and the documents linked to them. */
  events?: readonly CaseEventRow[];
};

const held = (file: CaseFile, fact: SlotFact) => file[fact]?.state === "answered" && !file[fact]?.removed;

export function caseCheckOf({ file, evidence, forms, findings = [], events = [] }: CaseCheckInput): CaseCheck {
  const items: CaseCheckItem[] = [];
  const add = (item: Omit<CaseCheckItem, "id">) => items.push({ ...item, id: `${item.kind}:${items.length}` });

  // (a) Each step form's blank boxes, in the filled form's own words.
  const filled = forms ? formBlanksOf(forms.ctx, forms.court, forms.numbers) : [];
  for (const { map, blanks } of filled) {
    for (const blank of blanks) add({ kind: "form-blank", form: map.number, what: blank.what, text: CASE_CHECK_WORDS.formBlank(map.number, blank.what), fix: { place: blank.addAt, fact: blank.fact } });
  }

  // (c) Evidence the person has, with no document saved for it.
  for (const item of evidence.items) {
    if (item.answer === "have" && !item.documentIds.length) add({ kind: "evidence-without-document", text: CASE_CHECK_WORDS.evidenceWithoutDocument(item.name), fix: { place: "documents" } });
  }

  // (d) A witness the story names, while no witness or expert is added: added where the parties are (CasePeople, PartiesStep).
  const witness = witnessIn(file.storyText ?? "");
  if (witness && !peopleOf(file.parties.people, ["witness", "expert"]).length) add({ kind: "person-not-added", text: CASE_CHECK_WORDS.witnessNotAdded(witness.value), fix: { place: "parties", fact: "people" } });

  // (e) A date or an amount held as words.
  const dateFacts = SLOT_FACTS.filter((fact) => factTypeOf(fact) === "date");
  for (const fact of SLOT_FACTS) {
    const type = factTypeOf(fact);
    if ((type !== "date" && type !== "amount") || !held(file, fact)) continue;
    if (fitsFactType(fact, file[fact].value).ok) continue;
    add({ kind: type === "date" ? "words-for-a-date" : "words-for-an-amount", text: type === "date" ? CASE_CHECK_WORDS.wordsForADate(factLabel(fact, file)) : CASE_CHECK_WORDS.wordsForAnAmount(factLabel(fact, file)), fix: { place: "fact", fact } });
  }

  // (f) Read from the story, not yet confirmed.
  for (const fact of storyPendingFacts(file)) add({ kind: "not-yet-confirmed", text: CASE_CHECK_WORDS.notYetConfirmed(factLabel(fact, file)), fix: { place: "fact", fact } });

  // The documents: none at all, or one with no date.
  if (!evidence.documents.length) add({ kind: "no-documents", text: CASE_CHECK_WORDS.noDocuments, fix: { place: "documents" } });
  for (const doc of evidence.documents) if (!doc.date) add({ kind: "document-without-date", text: CASE_CHECK_WORDS.documentWithoutDate(doc.label), fix: { place: "documents" } });
  // A document with no type, or no name the person gave it (its name is only its type's, or none).
  for (const doc of evidence.documents) {
    const missing = !doc.typeLabel && doc.named === false ? "type or name" : !doc.typeLabel ? "type" : doc.named === false ? "name" : null;
    if (missing) add({ kind: "document-without-type-or-name", text: CASE_CHECK_WORDS.documentWithoutTypeOrName(doc.label, missing), fix: { place: "documents" } });
  }
  // A document dated outside the recorded events it is linked to: its day before the first linked event's or after the last's,
  // each an exact day (an approximate date is a recollection, never compared: caseEventConsistency.ts). Lists nothing yet:
  // related_document_id references case_documents, not the person's uploads, and nothing writes it (BIG TEST 1 item 4 links them).
  const live = liveCaseEvents([...events]);
  for (const doc of evidence.documents) {
    if (!doc.date || doc.precision !== "day") continue;
    const days = live.filter((row) => row.related_document_id === doc.id).map(reliableOccurredAt).filter((day): day is string => Boolean(day)).sort();
    if (!days.length) continue;
    const day = doc.date.slice(0, 10);
    const first = days[0].slice(0, 10);
    const last = days[days.length - 1].slice(0, 10);
    if (day < first || day > last) add({ kind: "document-outside-events", text: CASE_CHECK_WORDS.documentOutsideEvents(doc.label, formatForCourt(day), formatForCourt(first), first === last ? null : formatForCourt(last)), fix: { place: "documents" } });
  }

  // The recorded events that do not fit together, as the Timeline words and sources them ("Things to sort out" listed these).
  for (const odd of findCaseEventInconsistencies([...events])) add({ kind: "timeline", text: odd.observation, fix: { place: "timeline" }, source: { sourceName: odd.rule, sourceUrl: odd.sourceUrl, verifiedAt: odd.verifiedAt } });

  // The record's own gaps, worded and sourced as the review always worded them.
  for (const finding of findings) if (!finding.aiLocated) add({ kind: "record", text: finding.text, fix: null, ...(finding.source ? { source: finding.source } : {}) });

  const checked: CaseChecked = {
    documents: evidence.documents.length,
    exhibits: evidence.documents.filter((doc) => doc.exhibit).length,
    dates: dateFacts.filter((fact) => held(file, fact)).length + evidence.documents.filter((doc) => doc.date).length,
    facts: SLOT_FACTS.filter((fact) => held(file, fact)).length,
    forms: forms ? formBoxesOf(forms.ctx, forms.court, forms.numbers) : [],
  };
  return { items, checked };
}

/** Each step form's boxes the filler reads (every box it fills or marks missing), for "Checked: ... 25 Form 7A boxes". */
function formBoxesOf(ctx: FormContext | null | undefined, court: string, numbers: readonly string[]): CaseChecked["forms"] {
  if (!ctx?.sideKnown) return [];
  const seen = new Set<string>();
  return numbers.flatMap((number) => {
    const map = fillableMap(ctx, court, number);
    if (!map || seen.has(map.id)) return [];
    seen.add(map.id);
    return [{ number: map.number, boxes: fillForm(map, ctx).length }];
  });
}
