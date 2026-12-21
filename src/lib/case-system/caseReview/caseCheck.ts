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
import { reviewLines } from "../flow/reviewLines";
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
import { CASE_CHECK_WORDS, PREPARATION_WORDS } from "../copy/caseWords";

/** Where an item is fixed: a form box's own place (the filler's), the documents, or the fact's own question. */
export type CaseCheckFix = { place: AddPlace; fact: string } | { place: "documents" } | { place: "timeline" } | { place: "fact"; fact: SlotFact } | { place: "review" };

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
  | "limitation-not-counted"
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
  /** For a checklist item with no document: the document to upload, from the kind's evidence examples (evidenceExample). */
  upload?: string;
};

/** What was checked, in counts. */
export type CaseChecked = { documents: number; exhibits: number; dates: number; facts: number; forms: { number: string; boxes: number }[] };

/**
 * THE PREPARATION BAR (site owner, 20 Dec 2026): one list per case, each item once, equal weight: (a) each checklist evidence
 * item of the kind (done: a document linked), (b) each fact "Your case, together" shows (done: confirmed), (c) each box of the
 * step's forms the person must fill (done: filled), (d) the limitation deadline (done: counted from a confirmed date). The items
 * not done are the check's own items (`todo`), so the bar's "Still to do" and "Check my case file" never disagree.
 */
export type CasePreparation = { done: number; total: number; todo: CaseCheckItem[] };

export type CaseCheck = { items: CaseCheckItem[]; checked: CaseChecked; preparation: CasePreparation };

export type CaseCheckInput = {
  file: CaseFile;
  evidence: EvidenceRecord;
  /** The step's forms as filled from the case: its context and the form numbers (casePractical.ts leadForms). */
  forms?: { ctx: FormContext | null | undefined; court: string; numbers: readonly string[] };
  /** The record's own gaps (caseReview.ts deterministicFindings), when the caller has the confirmed record. */
  findings?: readonly CaseReviewFinding[];
  /** The case's recorded events (the Timeline's rows), when the caller read them: their oddities, and the documents linked to them. */
  events?: readonly CaseEventRow[];
  /** The step's limitation deadline (stepDeadlines.ts stepLimitationOf), when the caller has the saved case: (d). */
  limitation?: { applies: boolean; counted: boolean };
  /** The document to upload for a checklist item (results/scResults.ts evidenceExampleOf), when the caller has the case file. */
  evidenceExample?: (elementId: string) => string | null;
};

const held = (file: CaseFile, fact: SlotFact) => file[fact]?.state === "answered" && !file[fact]?.removed;

export function caseCheckOf({ file, evidence, forms, findings = [], events = [], limitation, evidenceExample }: CaseCheckInput): CaseCheck {
  const items: CaseCheckItem[] = [];
  const add = (item: Omit<CaseCheckItem, "id">) => items.push({ ...item, id: `${item.kind}:${items.length}` });

  // (a) Each step form's blank boxes, in the filled form's own words.
  const filled = forms ? formBlanksOf(forms.ctx, forms.court, forms.numbers) : [];
  for (const { map, blanks } of filled) {
    for (const blank of blanks) add({ kind: "form-blank", form: map.number, what: blank.what, text: CASE_CHECK_WORDS.formBlank(map.number, blank.what), fix: { place: blank.addAt, fact: blank.fact } });
  }

  // (c) Each checklist item of the kind with no document linked (the preparation bar's (a), 20 Dec 2026): one the person said
  // they have says so; any other, that no document is saved for it yet.
  for (const item of evidence.items) {
    const upload = evidenceExample?.(item.elementId) ?? undefined;
    if (!item.documentIds.length) add({ kind: "evidence-without-document", what: item.name, ...(upload ? { upload } : {}), text: item.answer === "have" ? CASE_CHECK_WORDS.evidenceWithoutDocument(item.name) : CASE_CHECK_WORDS.evidenceToGather(item.name), fix: { place: "documents" } });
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

  // (f) Read from the story, not yet confirmed: each line "Your case, together" shows (flow/reviewLines.ts, the page's own list;
  // the preparation bar's (b)), and any other fact read from the story that waits for its yes (storyPendingFacts), each once, a
  // fact at its own Change.
  const lines = reviewLines(file);
  const onPage = new Set(lines.flatMap((line) => (line.kind === "slot" ? [line.fact] : [])));
  const facts: { pending: boolean; label: string; fix: CaseCheckFix }[] = [
    ...lines.map((line) => ({ pending: Boolean(line.pending), label: line.kind === "slot" ? factLabel(line.fact, file) : line.label, fix: line.kind === "slot" ? { place: "fact" as const, fact: line.fact } : { place: "review" as const } })),
    ...storyPendingFacts(file).filter((fact) => !onPage.has(fact)).map((fact) => ({ pending: true, label: factLabel(fact, file), fix: { place: "fact" as const, fact } })),
  ];
  for (const fact of facts.filter((each) => each.pending)) add({ kind: "not-yet-confirmed", text: CASE_CHECK_WORDS.notYetConfirmed(fact.label), fix: fact.fix });

  // (d) of the bar: the limitation deadline, not yet counted from a confirmed date.
  if (limitation?.applies && !limitation.counted) add({ kind: "limitation-not-counted", text: CASE_CHECK_WORDS.limitationNotCounted, fix: { place: "review" } });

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

  // The preparation bar: each item once, equal weight, counted from the same items as above.
  const boxes = forms ? formBoxesOf(forms.ctx, forms.court, forms.numbers) : [];
  const todo = items.filter((item) => item.kind === "evidence-without-document" || item.kind === "not-yet-confirmed" || item.kind === "form-blank" || item.kind === "limitation-not-counted");
  const total = evidence.items.length + facts.length + (forms?.ctx ? formsToFillOf(forms.ctx, filled) : 0) + (limitation?.applies ? 1 : 0);
  const preparation: CasePreparation = { done: Math.max(0, total - todo.length), total, todo };

  const checked: CaseChecked = {
    documents: evidence.documents.length,
    exhibits: evidence.documents.filter((doc) => doc.exhibit).length,
    dates: dateFacts.filter((fact) => held(file, fact)).length + evidence.documents.filter((doc) => doc.date).length,
    facts: SLOT_FACTS.filter((fact) => held(file, fact)).length,
    forms: boxes,
  };
  return { items, checked, preparation };
}

/** Each step form's boxes the filler reads (every box it fills or marks missing), for "Checked: ... 25 Form 7A boxes". */
/** The one button of an item still to do on the preparation bar, in the owner's words ("Upload your signed quote", "Confirm
 *  your case details", "Fill in the interest start date on Form 7A"). */
/**
 * The check's items the preparation bar does not list in "Still to do", for the Overview's "Things to sort out", so each item shows
 * once (batch live run, 21 Dec 2026). By id, never by object: the check reaches the page as JSON (/api/case/review), where
 * `todo` and `items` are separate copies, and `todo.includes(item)` matched nothing, so every item showed twice.
 */
export function itemsNotInPreparation(check: CaseCheck): CaseCheckItem[] {
  const todo = new Set(check.preparation.todo.map((item) => item.id));
  return check.items.filter((item) => !todo.has(item.id));
}

export function preparationButtonWords(item: CaseCheckItem): string {
  // A checklist item is named for what must be shown ("The vehicle did not match how it was described"), never for a document,
  // so its button names the document to upload from the kind's own examples ("Upload your signed contract or quote"); with no
  // example, where documents go.
  if (item.kind === "evidence-without-document") return item.upload ? PREPARATION_WORDS.upload(item.upload) : CASE_CHECK_WORDS.fixDocuments;
  if (item.kind === "form-blank" && item.what && item.form) return PREPARATION_WORDS.fillIn(item.what, item.form);
  return PREPARATION_WORDS.confirm;
}

/**
 * The form boxes the person must fill, for the bar's (c): each blank once, as the check lists it (formBlanksOf: one per thing
 * missing), and each fact the forms already hold once, however many boxes print it. Boxes the person does not fill (by hand, not
 * used, or waiting on a fact read from the story, which is the bar's (b)) are not counted.
 */
function formsToFillOf(ctx: FormContext, filled: ReturnType<typeof formBlanksOf>): number {
  return filled.reduce((sum, { map, blanks }) => {
    const missing = new Set(blanks.map((blank) => blank.fact));
    const held = new Set<string>();
    for (const result of fillForm(map, ctx)) if ((result.state === "filled" || result.state === "not-given") && !missing.has(result.fact)) held.add(result.fact);
    return sum + blanks.length + held.size;
  }, 0);
}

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
