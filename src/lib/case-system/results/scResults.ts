/**
 * THE NEW SMALL CLAIMS RESULTS STEP'S CATALOGUE BLOCKS, BY RULES (site owner, 27 Nov 2026; block table rows D, E, L, F,
 * approved with changes). Everything here comes from the case record and the catalogue's own sourced text, with no AI
 * and no wording changes:
 *
 * - D, the deadlines: the KEPT notice and time-limit items (results/deadlineLines.ts) whose condition the record meets,
 *   each distinct deadline once (an item marked `sameAs` another is not drawn again), soonest first by its stated
 *   period. The step's own deadline comes from the stage map's card, beside these.
 * - E, the evidence checklist: OWNS the plaintiff elements, each with its plain explanation, by its condition; an
 *   element that is a kept deadline is drawn in D only. For the person being sued it also holds the points they may
 *   raise (`raise`, round of 15 Dec 2026, A4), from kindView.ts considerationsForSide.
 * - L, the law for this claim: the defendant considerations (for the person suing; the person being sued has them on the
 *   checklist) and procedural notes ONLY, each by its condition, never an item drawn in D, never a deadline item that was cut.
 * - F, the sources: every source the blocks above show, each once, with the date it was verified.
 *
 * An item whose condition waits on a fact the record does not hold is hidden (`asks` lists the facts, for the one asker:
 * site owner's choice, "Hide; ask once"). Nothing shows until the kind of claim is confirmed.
 */
import { decisionSavedOn } from "../../content-library/decisionSaves";
import { confirmedEvidenceItems, evidenceLinksOf, partsUnderOf, type EvidenceTarget } from "./evidenceCovers";
import { amountBreakdownOf } from "../caseFile/amounts";
import { heldEvidenceItemLinks } from "../evidence/evidenceItemLinks";
import type { CaseFile } from "../caseFile/caseFile";
import { CLAIM_TYPES, type EvidenceCategory } from "../intake/claimTypes";
import { cancellingLetterOf } from "../caseFile/cpaQuestions";
import { itemKey, type ApplicabilityAnswers, type ApplicabilityFact } from "../applicability/catalogueConditions";
import { conditionFor, itemApplies } from "../applicability/itemApplies";
import { consumerOwnsPointAsPersonSuing } from "../caseFile/estimateExceeded";
import { isConditionalItem } from "../applicability/eventItems";
import { PARTY_IS_MINOR_ANSWER, readingAnswersOf } from "../caseFile/readingStated";
import { DEADLINE_LINE_ITEMS } from "../applicability/catalogueConditions.generated";
import { DEADLINE_DECISIONS, deadlineNoticeOf } from "./deadlineLines";
import { caseNoticesOf } from "../caseFile/stepDeadlines";
import { SNOW_ICE_OPENING } from "../copy/flowCopy";
import { CASE_STAGES, findStage, type StageDeadline } from "../stage-map/stageMap";
import { officialUrl } from "../stage-map/citations";
import { countedDeadlinesOf, withDeadlineLines } from "../caseFile/stepDeadlines";
import { countedFromOf, type CountedFrom } from "../caseFile/countedFrom";
import { isLimitationDeadline, periodLine } from "../../content-library/periodWords";
import { caseDatesFrom } from "../deadlines/deadlineEvents";
import { withCaseFileDates } from "../caseFile/caseFile";
import { fullDayIn } from "../casePosition";
import { sentences } from "../sentences";
import { confirmedKindOf, considerationsForSide, viewForSide } from "./kindView";
import { fitsStory, storyFitFor, evidenceKey, exampleKey, considerationKey, storyFitWording } from "./storyFit";
import { exampleFitsService } from "../caseFile/servedPersonally";
import { bringsTheCase, respondsToTheCase } from "../caseFile/caseFile";
import { practicalFor } from "../../content-library/nextStepPractical";
import { filledFormFor } from "../forms/maps";
import { sourceDisplayFor } from "../../content-library/sourceDisplay";
import { sourceLinkLabel } from "../../content-library/sourceLinkLabel";
import { shownWithoutServer, type SwitchStates } from "../policy/switches";
import { denialInOwnWords } from "../forms/admission";

export type SourcedLine = { key: string; name: string; text: string; sourceUrl: string | null; verifiedAt: string | null; alsoCites?: string[] };
/**
 * One line of the Sources block (review of 3 Dec 2026, G1-G3): a public link, or a court decision by its citation, never
 * a file path of this repository ("docs/sources/grant-v-torstar-2009-SCC-61.pdf" was shown as a link), each with the day
 * it was checked. Every decision a shown line quotes is listed (Ryan v. Victoria (City) was quoted and not listed).
 */
export type ResultSource = {
  url: string | null;
  /** A link's words: the law's name and the rule or section the citing line gives (sourceLinkLabel.ts), never its address (site
   *  owner, 19 Dec 2026, BIG TEST 1 item 9: "titled links ... never bare web addresses"). */
  title?: string;
  citation: string | null;
  verifiedAt: string | null;
  /** A decision: the day its text was saved from the court's own site, or null. */
  savedOn?: string | null;
};
/** A decision's citation as the catalogue writes it: neutral ("2008 SCC 27") or reported ("[1999] 1 S.C.R. 201"). */
const DECISION_CITATION = /\b\d{4} (?:SCC|ONCA|ONSC|ONSCDC|ONCJ) \d+\b|\[\d{4}\] \d+ S\.C\.R\. \d+/g;
/** The citation of a decision saved under docs/sources, read from its file name (docs/sources/README.md lists each). */
export function decisionCitationOfFile(path: string): string | null {
  const neutral = /-(\d{4})-(SCC|ONCA|ONSC)-(\d+)\.[a-z.]+$/.exec(path);
  if (neutral) return `${neutral[1]} ${neutral[2]} ${neutral[3]}`;
  const reported = /-(\d{4})-(\d+)-SCR-(\d+)\.[a-z.]+$/.exec(path);
  return reported ? `[${reported[1]}] ${reported[2]} S.C.R. ${reported[3]}` : null;
}
const isPublicLink = (url: string) => /^https:\/\//.test(url);
/**
 * A decision in Sources: its citation and the day its text was saved from the court's own site (decisionSaves.ts), or no
 * date when that is not recorded. Never the quoting line's own checked date (site owner, 3 Dec 2026, #645 item 3).
 */
const decisionSource = (citation: string): ResultSource => ({ url: null, citation, verifiedAt: null, savedOn: decisionSavedOn(citation) });
/** The Sources block for some shown lines: each source once, links first as they come, then decisions. */
export function sourcesOf(lines: readonly SourcedLine[]): ResultSource[] {
  const seen = new Map<string, ResultSource>();
  const add = (key: string, source: ResultSource) => { if (!seen.has(key)) seen.set(key, source); };
  for (const line of lines) {
    for (const url of [line.sourceUrl, ...(line.alsoCites ?? [])]) {
      if (!url) continue;
      // Once per address and once per words shown: one law at one section is listed once whichever address cites it (its
      // statute page, its .doc; batch live run, 21 Dec 2026: "Limitations Act, 2002, s. 4" twice), and one address once.
      if (isPublicLink(url)) {
        const title = sourceLinkLabel(url, line.text);
        const byTitle = `title:${title.toLowerCase()}`;
        if (!seen.has(url) && !seen.has(byTitle)) { const source = { url, title, citation: null, verifiedAt: line.verifiedAt }; seen.set(url, source); seen.set(byTitle, source); }
      }
      else { const citation = decisionCitationOfFile(url); if (citation) add(citation, decisionSource(citation)); }
    }
    for (const found of `${line.name} ${line.text}`.match(DECISION_CITATION) ?? []) add(found, decisionSource(found));
  }
  return [...new Set(seen.values())];
}
/**
 * "What the other side may raise" is opposing argument: on the page of the person suing only inside the strategy
 * feature's switch (CLAUDE.md s. 3; site owner, 3 Dec 2026): the strategy switch in policy/switches.ts, the same one
 * switch as the strategy panel (site owner, 11 Dec 2026). Shown only when it, and every switch it needs, is "everyone":
 * this display asks no server, so it cannot know the owner list. The person being sued keeps "What you may be able to
 * raise". `states` overrides the switches (tests).
 */
export const otherSideShownToPersonSuing = (states?: SwitchStates): boolean => shownWithoutServer("strategy", states);
/** A checklist line: its element, and what the person recorded with the checklist's buttons, read from the saved case. */
export type ElementLine = SourcedLine & {
  elementId: string;
  /** "unsure": "I'm not sure", offered on the points the person being sued may raise (round of 15 Dec 2026, A4). */
  recorded: "have" | "dont" | "unsure" | null;
  /**
   * The documents the person linked to this item as showing it (Part 2.4), AS SAVED: a document deleted (or re-typed as a
   * court decision) since keeps its id here until the item is saved again. Read it only through `linkedNow`.
   */
  documentIds: string[];
  /** "I have this" came only from linking a document (providedVia "document-link"), not from the button or an answer. */
  haveByLink: boolean;
  /**
   * The item applies only if something is so, by its own name ("If ..."): never counted in the preparation bar until the
   * person records "I have this" (site owner, 29 Dec 2026, decision 1; applicability/eventItems.ts).
   */
  conditional?: true;
  /**
   * Every piece of confirmed evidence linked to this item, by what it is or by the person's move (evidenceCovers.ts
   * evidenceLinksOf; the owner's item 4 of 25 Dec 2026). Shown with the item; never presses "I have this" for the person
   * (owner's L-1 round, 27 Dec 2026, item 7: only the person's own press or a linked upload says they have it).
   */
  covered?: string[];
  /** The parts of the amount claimed that sit under this item (evidenceCovers.ts partsUnderOf; item 3 of 25 Dec 2026). */
  amountsClaimed?: { figure: string; words: string }[];
};
export type ScResults = {
  claimTypeId: string | null;
  /** `date` and `countedFrom`: a counted deadline's day and its "Counted from" line (the one builder, stepDeadlines.ts). */
  deadlines: (SourcedLine & { days: number; date?: string | null; countedFrom?: CountedFrom | null })[];
  /** Each element of the kind, with what the person recorded for it ("I have this" / "I don't have this"), or null. */
  elements: ElementLine[];
  /** The items the story puts first (a child did it, Part 3.6): drawn at the top of page 2, above the checklist. */
  leading: SourcedLine[];
  considerations: SourcedLine[];
  /**
   * The person being sued's "What you may be able to raise" (round of 15 Dec 2026, A4): the considerations for their side
   * that fit the story (kindView.ts considerationsForSide), each a checklist line ("I have this" / "I don't have this" /
   * "I'm not sure", and their documents), keyed `raise:<id>` in the element map. Then they are not in `considerations`.
   * Empty for the person suing. It organises their evidence for each point; it never grades the case (CLAUDE.md s. 3).
   */
  raise: ElementLine[];
  /**
   * The person being sued's own sentence denying they owe any of it, shown under "What you may be able to raise" in their
   * words (site owner, 24 Dec 2026, T2; forms/admission.ts denialInOwnWords, the one reader). Null for the person suing.
   */
  raisedInOwnWords: { words: string; confirmed: boolean } | null;
  notes: SourcedLine[];
  sources: ResultSource[];
  asks: ApplicabilityFact[];
  /** The person is the one being sued: the blocks are the view for their side, under their side's headings. */
  responding: boolean;
  /**
   * Each piece of evidence the person confirmed, the checklist item it is linked to (by what it is, or by the person's move;
   * evidenceCovers.ts evidenceLinksOf), or null; and the items it may be moved to. The Documents page's "Shows" line
   * (EvidenceItems.tsx; owner's item 4 of 25 Dec 2026). Empty for the person being sued.
   */
  evidenceLinks: { item: string; elementId: string | null }[];
  linkTargets: { elementId: string; name: string }[];
};

/** What the person recorded for an element with the checklist's buttons (the case file's element map), or null. */
function recordedFor(record: CaseFile, elementId: string): ElementLine["recorded"] {
  const saved = record.elementStates?.[elementId] as { state?: string; unsure?: boolean } | undefined;
  return saved?.state === "provided" ? "have" : saved?.state === "cannot-provide" ? (saved.unsure === true ? "unsure" : "dont") : null;
}

/** The element map's key for a point the person being sued may raise (A4): never one of a kind's element ids. */
export const raiseElementId = (considerationId: string): string => `raise:${considerationId}`;

/** The documents the person linked to an element (the case file's element map, Part 2.4), each a string id, or none. */
function haveByLinkFor(record: CaseFile, elementId: string): boolean {
  const saved = record.elementStates?.[elementId] as { state?: string; providedVia?: string } | undefined;
  return saved?.state === "provided" && saved.providedVia === "document-link";
}

function linkedFor(record: CaseFile, elementId: string): string[] {
  const ids = (record.elementStates?.[elementId] as { documentIds?: unknown } | undefined)?.documentIds;
  return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : [];
}

/**
 * How many checklist items have at least one linked document that still exists (Part 2.4: "the checklist and the
 * readiness bar count those links"). A count of what the person recorded, never a grade of the case (CLAUDE.md s. 3).
 * `existing` is the case's documents as the documents list returns them now, so a deleted document links nothing.
 */
export function linkedCount(elements: readonly ElementLine[], existing: ReadonlySet<string>): number {
  return elements.filter((line) => linkedNow(line, existing).length > 0).length;
}

/** The item's linked documents that the case's documents list still returns (the one filtered read of `documentIds`). */
export function linkedNow(line: ElementLine, existing: ReadonlySet<string>): string[] {
  return line.documentIds.filter((id) => existing.has(id));
}

/**
 * What the item shows as recorded, with the documents known (review of Part 2.4): an "I have this" that came only from a
 * link whose documents are all gone shows as not recorded, because the person never pressed it.
 */
export function recordedNow(line: ElementLine, existing: ReadonlySet<string>): ElementLine["recorded"] {
  return line.haveByLink && linkedNow(line, existing).length === 0 ? null : line.recorded;
}

const EMPTY: ScResults = { claimTypeId: null, deadlines: [], elements: [], leading: [], considerations: [], raise: [], raisedInOwnWords: null, notes: [], sources: [], asks: [], responding: false, evidenceLinks: [], linkTargets: [] };

/**
 * A CHILD DID IT (round of 10 Dec 2026, Part 3.6): the items that name the Parental Responsibility Act, 2000, s. 2 for a
 * child who took or damaged property. Each shows only on its own condition (a party under 18, catalogueConditions.ts
 * partyIsMinor); when it shows it comes first on page 2, and for the person suing it is their own route against the
 * parent, never the other side's argument, so the strategy switch does not hold it back.
 */
export const LEADING_ITEMS: readonly string[] = [
  "sc-claim-drone-ball-or-sports-equipment|consideration|child-was-playing-ds",
  "sc-claim-vandalism-known-person|consideration|child-did-it-vk",
];

/**
 * Whether the Parties step asks the person suing for the parent's name (round of 10 Dec 2026, Part 3.6, second part): the
 * one reader of "the child did it" is page 2's leading child item, so the two pages always agree. Never partyIsMinor on its
 * own: the reading's partyIsMinor also covers a child who was hurt (injury at school or daycare), where no parent is sued.
 * Small Claims only (scResults), the person bringing the case only.
 */
export function parentIsAsked(record: CaseFile | null | undefined): boolean {
  return parentAsk(record) !== null;
}

/**
 * What the Parties step shows for it (site owner, 15 Dec 2026): the child item's line, whose source and checked date go with
 * the words' s. 2 (1) sentence, and whether the person has said Yes to the story's "under 18" (then the offer is not made
 * again; its No or "I'm not sure" takes the story's words away, so this is null).
 */
export function parentAsk(record: CaseFile | null | undefined): { line: SourcedLine; confirmed: boolean } | null {
  if (!record || !bringsTheCase(record)) return null;
  const line = scResults(record).leading[0];
  if (!line) return null;
  const said = record.answers?.[PARTY_IS_MINOR_ANSWER];
  return { line, confirmed: typeof said === "string" && /^yes$/i.test(said.trim()) };
}

export { confirmedKindOf } from "./kindView";

/** The stage map's basic two-year limitation deadline (Small Claims), as one deadlines line. */
export const LIMITATION_KEY = "deadline:basic-limitation";
/** The stage map's own words for the two-year limitation ("The general deadline to start a court case"). */
export const limitationWhat = (): string | null => CASE_STAGES.flatMap((stage) => stage.deadlines as readonly StageDeadline[]).find((item) => item.id === LIMITATION_KEY)?.what ?? null;
export function limitationLine(record: CaseFile): (SourcedLine & { days: number; date: string | null; countedFrom: CountedFrom | null }) | null {
  const deadline = CASE_STAGES.flatMap((stage) => stage.deadlines as readonly StageDeadline[]).find((item) => item.id === LIMITATION_KEY);
  if (!deadline) return null;
  const answers = withCaseFileDates({}, record, fullDayIn);
  const counted = countedDeadlinesOf([deadline], caseDatesFrom(answers), "scResults")[0];
  // Its "Counted from" line by the one builder, naming the story event on the day as every page does (site owner, 31 Dec 2026).
  const countedFrom = counted ? withDeadlineLines([counted], [deadline], answers, (day, entry) => countedFromOf(record, day, entry))[0]?.countedFrom ?? null : null;
  // Counted from the day it happened: the presumption sentence first, as the full answer says it (round of 10 Dec, 1.6).
  const words = counted ? `${deadline.what}. ${counted.presumption ? `${counted.presumption} ` : ""}${counted.statement}` : periodLine({ id: deadline.id, what: deadline.what, count: deadline.length.count, unit: deadline.length.unit, countFrom: deadline.countFrom });
  // Its checked date from the one source table (review of 3 Dec 2026, G3: the first source had none).
  return { key: LIMITATION_KEY, name: words, text: words, sourceUrl: officialUrl(deadline.rule), verifiedAt: sourceDisplayFor(deadline.rule.sourceId)?.checkedOn ?? null, days: 730, date: counted?.date ?? null, countedFrom };
}

/** The form the Forms step fills when no step is shown yet, by the person's side: never the Plaintiff's Claim for the person being
 * sued (story 5 with a kind picked, 28 Nov 2026: Form 7A offered to fill while the next step said to file a Defence). Once page 2
 * shows a step, flowFormsOfStep reads the step's own forms instead. */
export const flowForm = (record: CaseFile | null | undefined): "small-claims/9A" | "small-claims/7A" => (record && respondsToTheCase(record) ? "small-claims/9A" : "small-claims/7A");

/**
 * THE FILLED FORMS PAGE 2 OFFERS, FROM THE STEP IT SHOWS (round 20, fact "form"): the forms of the step (the one owner,
 * nextStepPractical.ts practicalFor) that the site has a map for and the person's side files. It followed the side alone before,
 * so a person suing whose claim was filed and the defendant noted in default (card: 15A, 11.2A) was offered a filled Form 7A,
 * and one served with a defendant's claim was offered 7A where the card says 9A. With no step shown yet it is flowForm's, by side.
 */
export function flowFormsOfStep(record: CaseFile | null | undefined, stepId: string | null | undefined): ("small-claims/9A" | "small-claims/7A")[] {
  if (!record) return [];
  if (!stepId) return respondsToTheCase(record) || bringsTheCase(record) ? [flowForm(record)] : [];
  const startsTheCase = respondsToTheCase(record) ? false : bringsTheCase(record) ? true : null;
  const forms = practicalFor(stepId, "small-claims", "", startsTheCase === false, "", "", { sideKnown: startsTheCase !== null })?.forms ?? [];
  return (["7A", "9A"] as const)
    .filter((number) => forms.some((form) => form.court === "small-claims" && form.number === number) && filledFormFor("small-claims", number, startsTheCase))
    .map((number) => `small-claims/${number}` as const);
}

/**
 * The person being sued's own claim (Form 10A), asked once, on the Forms step (site owner, 28 Nov 2026): "ask" until they
 * answer, "yes" offers the form, "no" (or "I'm not sure", never asked again) does not. The person suing is never asked.
 */
/** The answer's id: the fact's own (an answer added after Confirm, never a Change, so the confirmation stands). */
export const OWN_CLAIM_ANSWER = "defendantsClaim";
export function ownClaimOf(record: CaseFile | null | undefined): "not-theirs" | "ask" | "yes" | "no" {
  if (!record || !respondsToTheCase(record)) return "not-theirs";
  const slot = record.defendantsClaim;
  if (slot?.state === "answered" && slot.confirmed) return slot.value === true || /^yes\b/i.test(String(slot.value)) ? "yes" : "no";
  return slot?.state === "unsure" || (slot as { removed?: true } | undefined)?.removed ? "no" : "ask";
}

/**
 * The kind's evidence categories (the Forms step's general list), each once, from the elements whose catalogue condition
 * the record meets: the one condition the results step uses (story 7, a private text: the newspaper and broadcast
 * notice's evidence showed, 28 Nov 2026). `stepId`, the step the card shows: an element whose step is past is left out
 * (round of 10 Dec 2026, Part 3.2; applicability/stagePast.ts). Only the categories and examples that fit the story, when
 * the case holds a story fit for this kind and story (results/storyFit.ts; site owner, 14 Dec 2026, round 3.5); with none,
 * every one, as before. Each is worded for the part of the kind the story names, when it names one (storyFitWording; the
 * keys stay the library's own words).
 */
export function evidenceForRecord(record: CaseFile | null | undefined, answers: ApplicabilityAnswers = {}, stepId: string | null = null): EvidenceCategory[] {
  const id = confirmedKindOf(record);
  const held = id ? CLAIM_TYPES.find((each) => each.id === id) : null;
  if (!record || !held) return [];
  const { shown: type, against } = viewForSide(record, held);
  const fit = storyFitFor(record, type.id);
  const say = storyFitWording(record, type.id);
  const seen = new Set<string>();
  return type.plaintiffElements.filter((element) => itemApplies(against, type.id, "element", element.id, answers, stepId).shows).flatMap((element) => element.evidenceCategories ?? []).filter((category) => {
    const key = category.name.trim().toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return fitsStory(fit, evidenceKey(category.name));
  }).map((category) => ({ ...category, name: say(category.name), why: say(category.why), examples: category.examples.filter((example) => fitsStory(fit, exampleKey(category.name, example)) && exampleFitsService(record, example)).map(say) }));
}

/**
 * The document to upload for one checklist item (the preparation bar's "Upload your …", site owner, 20 Dec 2026): the first
 * example of the item's element's first evidence category, as page 2 shows them (only those that fit the story, worded for
 * the part of the kind the story names; evidenceForRecord's own filters). Null when the element is not the kind's, or no
 * category or example of it fits: the button then says where documents go, never a sentence of its own.
 */
/**
 * An example that names a date, a day or an amount, not a paper one can upload ("The date you were served", "Amount already
 * paid", "When and how you first learned of the claim"): 13 of the library's 1,100 categories start with one. Paid run
 * 51358604576, S3's preparation bar: "Upload your date you were served". The next example of the category is named instead
 * ("A calendar note of the 20th day"), else where documents go.
 */
const NOT_A_PAPER = /^(?:the |your )?(?:dates?|days?|when|amount)\b/i;

export function evidenceExampleOf(record: CaseFile | null | undefined, elementId: string): string | null {
  const chosen = chosenExampleOf(record, elementId);
  return chosen ? chosen.say(chosen.example) : null;
}

/** The upload button's own words for that example, when its group gives them (EvidenceCategory.uploadButton, its first example). */
export function evidenceUploadButtonOf(record: CaseFile | null | undefined, elementId: string): string | null {
  const chosen = chosenExampleOf(record, elementId);
  return chosen?.category.uploadButton && chosen.example === chosen.category.examples[0] ? chosen.category.uploadButton : null;
}

function chosenExampleOf(record: CaseFile | null | undefined, elementId: string): { example: string; category: EvidenceCategory; say: (words: string) => string } | null {
  const id = confirmedKindOf(record);
  const held = id ? CLAIM_TYPES.find((each) => each.id === id) : null;
  if (!record || !held) return null;
  const { shown: type } = viewForSide(record, held);
  const element = type.plaintiffElements.find((each) => each.id === elementId);
  if (!element) return null;
  const fit = storyFitFor(record, type.id);
  const say = storyFitWording(record, type.id);
  for (const category of element.evidenceCategories ?? []) {
    if (!fitsStory(fit, evidenceKey(category.name))) continue;
    // Handed the papers: never "Upload your envelope, with any postmark" (caseFile/servedPersonally.ts; item 5 (a) of 27 Dec 2026).
    const example = category.examples.find((each) => !NOT_A_PAPER.test(each) && fitsStory(fit, exampleKey(category.name, each)) && exampleFitsService(record, each));
    if (example) return { example, category, say };
  }
  return null;
}

export function scResults(record: CaseFile | null | undefined, answers: ApplicabilityAnswers = readingAnswersOf(record) as ApplicabilityAnswers, claimTypeId: string | null = confirmedKindOf(record), stepId: string | null = null): ScResults {
  const held = claimTypeId ? CLAIM_TYPES.find((each) => each.id === claimTypeId && each.courtArea === "small-claims") : null;
  if (!record || !held) return EMPTY;
  const { responding, shown: type, against } = viewForSide(record, held);
  // The conditional items that fit the story (results/storyFit.ts; site owner, 14 Dec 2026, round 3.5): the elements, the
  // deadlines and the notes are never filtered; with no fit for this kind and story, every item, as before.
  const fit = storyFitFor(record, type.id);
  const asks = new Set<ApplicabilityFact>();
  const shows = (list: "element" | "consideration" | "note", id: string | number, kindId: string = type.id) => {
    // The step the card shows: an item about a step already behind the person is hidden, asking nothing (Part 3.2). A
    // point of the kind itself (A4, considerationsForSide) is read by the kind's own conditions, against the record as held.
    const verdict = kindId === type.id ? itemApplies(against, type.id, list, id, answers, stepId) : itemApplies(record, kindId, list, id, answers, stepId);
    if (!verdict.shows) verdict.ask.forEach((fact) => asks.add(fact));
    return verdict.shows;
  };
  const deadlineKeys = new Set<string>(DEADLINE_LINE_ITEMS);
  const deadlines: ScResults["deadlines"] = [];
  // Every line in the part of the kind the story names, when it names one (storyFitWording; round 3.5 wording, 14 Dec 2026).
  const say = storyFitWording(record, type.id);
  const lineOf = (key: string, name: string, text: string, sourceUrl?: string, verifiedAt?: string, alsoCites?: { sourceUrl: string }[]): SourcedLine => ({ key, name: say(name), text: say(text), sourceUrl: sourceUrl ?? null, verifiedAt: verifiedAt ?? null, alsoCites: (alsoCites ?? []).map((ref) => ref.sourceUrl) });
  // A notice before suing is drawn only when the case file's checked facts give it (nextStepPractical.ts noticesOfFacts; site owner,
  // 1 Jan 2027, item B2), never for every case of a kind: which notice an item is, is read from the statute it cites.
  const notices = caseNoticesOf(record);
  // "none": a notice the facts do not give, drawn nowhere (not in the deadlines block, not as a point to show).
  const route = (key: string, line: SourcedLine): "deadline" | "cut" | "none" | "other" => {
    if (!deadlineKeys.has(key)) return "other";
    const decision = DEADLINE_DECISIONS[key];
    const notice = deadlineNoticeOf(line);
    if (notice && !notices.kinds.includes(notice)) return "none";
    if (decision?.keep) { deadlines.push({ ...line, days: decision.days }); return "deadline"; }
    return "cut";
  };
  const evidenceItems = confirmedEvidenceItems(record);
  const elements: ElementLine[] = type.plaintiffElements.flatMap((element) => {
    const key = itemKey(type.id, "element", element.id);
    if (!shows("element", element.id)) return [];
    const line = lineOf(key, element.name, element.plainExplanation, element.sourceUrl, element.verifiedAt, element.alsoCites);
    // A cut deadline element is still something to show the court: it stays in the checklist (the cut is from D only).
    // Only the person's own press says "I have this" (owner's L-1 round, 27 Dec 2026, item 7: "don't pre-select 'I have this'";
    // this replaces the T5 item 6 pre-selection of 24 Dec 2026). The evidence that names one of its examples is listed with it.
    const pressed = recordedFor(record, element.id);
    const routed = route(key, line);
    return routed === "deadline" || routed === "none" ? [] : [{ ...line, elementId: element.id, recorded: pressed ?? null, documentIds: linkedFor(record, element.id), haveByLink: haveByLinkFor(record, element.id), ...(isConditionalItem(element.name) ? { conditional: true as const } : {}) }];
  });
  // Opposing argument is not drawn (nor asked about) for the person suing while the strategy switch is off; a kept notice
  // or time limit filed under it is still drawn, in the deadlines block (the 10-day municipal notice, deadlineLines.ts).
  const otherSideShown = responding || otherSideShownToPersonSuing();
  const leading: SourcedLine[] = [];
  const ownPoints: { line: SourcedLine; id: string }[] = [];
  // The considerations for the person's side, one list (kindView.ts considerationsForSide; A4): the view's own, and for a
  // person being sued shown the generic served view, the kind's own as well.
  const sideConsiderations = considerationsForSide(record, held).flatMap(({ kindId, item }) => {
    const key = itemKey(kindId, "consideration", item.id);
    const ofKind = kindId !== type.id;
    // A deadline is never filtered (rule 1): a kept notice or time limit filed as a consideration stays, wherever it is drawn.
    if (!deadlineKeys.has(key) && !fitsStory(fit, considerationKey(item.id))) return [];
    if (LEADING_ITEMS.includes(key)) {
      // The child item leads the page of the person suing (Part 3.6); for the person being sued it is one point to raise.
      if (!ofKind) {
        if (shows("consideration", item.id)) leading.push(lineOf(key, item.name, `${item.plainExplanation} ${item.whenThisComesUp}`.trim(), item.sourceUrl, item.verifiedAt, item.alsoCites));
        return [];
      }
    }
    // The consumer's own s. 10 estimate point when the consumer is the one suing (site owner, 29 Dec 2026, decision 4): a line
    // under "What you will need to show", with its buttons and documents, never "What the other side may raise". It is the
    // person's own point, like the child item above, so the strategy switch does not hold it back.
    if (!responding && !ofKind && consumerOwnsPointAsPersonSuing(kindId, conditionFor(kindId, "consideration", item.id))) {
      if (shows("consideration", item.id)) ownPoints.push({ line: lineOf(key, item.name, `${item.plainExplanation} ${item.whenThisComesUp}`.trim(), item.sourceUrl, item.verifiedAt, item.alsoCites), id: item.id });
      return [];
    }
    if (!otherSideShown && !deadlineKeys.has(key)) return [];
    if (!shows("consideration", item.id, kindId)) return [];
    const line = lineOf(key, item.name, `${item.plainExplanation} ${item.whenThisComesUp}`.trim(), item.sourceUrl, item.verifiedAt, item.alsoCites);
    return route(key, line) === "other" ? [{ line, id: item.id }] : [];
  });
  // The person being sued: each point is a checklist line, with its buttons and documents (A4), not a line of law below. The
  // consumer suing: their own s. 10 point is a line of "What you will need to show", the same way (decision 4, 29 Dec 2026).
  const pointLine = ({ line, id }: { line: SourcedLine; id: string }): ElementLine => {
    const elementId = raiseElementId(id);
    return { ...line, elementId, recorded: recordedFor(record, elementId), documentIds: linkedFor(record, elementId), haveByLink: haveByLinkFor(record, elementId), ...(isConditionalItem(line.name) ? { conditional: true as const } : {}) };
  };
  const raise: ElementLine[] = responding ? sideConsiderations.map(pointLine) : [];
  elements.push(...ownPoints.map(pointLine));
  // Each piece of confirmed evidence linked to the item it proves, and each amount claimed under an item (items 3 and 4 of
  // 25 Dec 2026): over the items of "What you will need to show" as the Overview shows them (shows(): an item behind the
  // person's step is not offered), the consumer's own s. 10 point among them (site owner, 1 Jan 2027, item B7: it is her
  // own point everywhere, so the Documents page can file her evidence under it too). The evidence linked to an item, and
  // each amount claimed under it, are listed with it.
  const targets: EvidenceTarget[] = [
    ...type.plaintiffElements.filter((element) => shows("element", element.id)).map((element) => ({ elementId: element.id, name: element.name, categories: element.evidenceCategories ?? [], ...(element.amountPart ? { amountPart: true } : {}) })),
    ...ownPoints.map(({ line, id }) => ({ elementId: raiseElementId(id), name: line.name, categories: [], byMoveOnly: true as const })),
  ];
  const parts = amountBreakdownOf(record);
  const evidenceLinks = evidenceLinksOf(evidenceItems, targets, record.storyText ?? "", parts.map((part) => part.amount), heldEvidenceItemLinks(record.evidenceItemLinks), cancellingLetterOf(record));
  const partsUnder = partsUnderOf(parts, evidenceLinks, targets);
  for (const element of elements) {
    const covered = evidenceItems.filter((item) => evidenceLinks.get(item) === element.elementId);
    const amountsClaimed = partsUnder.filter((part) => part.elementId === element.elementId).map(({ figure, words }) => ({ figure, words }));
    if (covered.length) element.covered = covered;
    if (amountsClaimed.length) element.amountsClaimed = amountsClaimed;
  }
  const considerations = responding ? [] : sideConsiderations.map(({ line }) => line);
  const notes = type.proceduralNotes.flatMap((note, index) => {
    const key = itemKey(type.id, "note", index);
    if (!shows("note", index)) return [];
    const line = lineOf(key, "", note.note, note.sourceUrl, note.verifiedAt, note.alsoCites);
    return route(key, line) === "other" ? [line] : [];
  });
  // A snow-and-ice notice opens with the owner's words (27 Nov 2026), then the item's own.
  for (const line of deadlines) { if (deadlineNoticeOf(line) === "occupier") line.name = `${SNOW_ICE_OPENING} ${line.name || line.text}`; }
  // The two-year limitation period, once, for every confirmed kind (site owner, 27 Nov 2026): the stage map's own
  // deadline (Limitations Act, 2002, s. 4), counted by the deadline engine when the record holds the day it runs from,
  // else in the card's own period words (periodWords.ts).
  // Not for the person being sued: it is the deadline to START a case (site owner, 28 Nov 2026). Theirs, to file a Defence,
  // is the next-step card's.
  // Nor when the step shown beside these blocks lists it among its own deadlines: the next-step card above already says it,
  // in the stage map's words (paid live run of 22 Dec 2026, 51220747902: with the blocks moved to the Overview under the card,
  // items 2 and 3, the case page said the limitation sentences twice for every story starting a claim; acceptance rule (f)).
  const stepSaysIt = Boolean(stepId && findStage(stepId)?.deadlines.some((item) => isLimitationDeadline(item.id)));
  const limitation = responding || stepSaysIt ? null : limitationLine(record);
  if (limitation) deadlines.push(limitation);
  const drawn = deadlines.sort((a, b) => a.days - b.days);
  // Each sentence once on the page (acceptance rule (f), story 8 on this step, 28 Nov 2026: every "What the other side may
  // raise" item of a loan claim opens with the same two rule 9.01 / 9.02 sentences). A sentence already shown above is
  // left out of a later item; nothing is reworded. A line left with no text keeps its name.
  const shownSentences = new Set<string>();
  for (const line of [...leading, ...drawn, ...elements, ...raise, ...considerations, ...notes]) {
    const kept = sentences(line.text).filter((sentence) => { const key = sentence.replace(/\s+/g, " ").trim().toLowerCase(); if (shownSentences.has(key)) return false; shownSentences.add(key); return true; });
    line.text = kept.join(" ");
  }
  return { claimTypeId: type.id, deadlines: drawn, elements, leading, considerations, raise, raisedInOwnWords: responding ? denialInOwnWords(record) : null, notes, sources: sourcesOf([...leading, ...drawn, ...elements, ...raise, ...considerations, ...notes]), asks: [...asks], responding, evidenceLinks: evidenceItems.map((item) => ({ item, elementId: evidenceLinks.get(item) ?? null })), linkTargets: targets.map(({ elementId, name }) => ({ elementId, name })) };
}
