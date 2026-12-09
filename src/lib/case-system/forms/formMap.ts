/**
 * ONE MAP PER FORM: EACH BOX OF THE OFFICIAL FORM, AND THE FACT IN THE CASE RECORD THAT FILLS IT (site owner, 14 Nov
 * 2026, rule 5). Form 7A is the first (maps/form7A.ts), with Form 1A for the parties after the first on each side
 * (maps/form1A.ts, rule 2). The other forms are added in the same format, one file each.
 *
 * A box is one of:
 *   - "fill": filled from the record by `read`. When the record does not hold it, the box stays empty on the official
 *     form and the screen says what is missing and links to the one place to add it (`missing.addAt`); a box marked
 *     `optional` says it was not given and is never counted as missing (rule 4);
 *   - "blank": left blank on purpose, with the reason: the court office fills it, it is signed by hand, or the site has
 *     no wording for it (`needsWording`, listed for the legal review chat, rule 6).
 * Every box of the official PDF has an entry; test:form-maps fails on a box with none (rule 5).
 *
 * The words that fill a box come only from the person's own words and the case record (rule 6): no box is written by a
 * model and none carries wording of the site's own. Pure: no React, no network, no model. States no law.
 */
import { SLOT_FACTS, type CaseFile, type SlotFact } from "../caseFile/caseFile";
import { slotStatus } from "../caseFile/factStatus";
import type { Party } from "../parties/parties";
import { fitValue } from "./textFit";
import { FORM_BOX_WHY } from "../copy/formBoxCopy";

/** The one place each missing thing is added, as the screens link to it. */
export type AddPlace = "parties" | "amount" | "story";

export type FormContext = {
  file: CaseFile;
  /** Whether the case file holds the person's side (caseFile.ts knownSideOf). A form is filled only when it does. */
  sideKnown: boolean;
  /**
   * Each side's parties, in order, each its own entry (parties.ts partiesByRole): the side that starts the case and the side
   * that answers it. Both EMPTY while the side is not known: nobody is the plaintiff by default (round 11, row 111).
   */
  plaintiffs: Party[];
  defendants: Party[];
  /** The person's own side's parties and the other side's, whatever the side: what a side-neutral reader (the drafts) uses. */
  yours: Party[];
  others: Party[];
  /** The amount the case record holds, if answered. */
  amount: number | null;
  /** The person's own words for the reasons for the claim (no site question, no party-detail sentence). */
  reasons: string;
  /** Form 1A only: the parties on this copy (three to a copy), each with its side and its number on that side. */
  additional?: AdditionalParty[];
  /** The facts the story gives that the person has not confirmed yet (caseFile.ts storyPendingFacts): their boxes say so. */
  pending?: SlotFact[];
  /** The same for answers with no slot of their own (the court office, by question id). */
  pendingAnswers?: string[];
};

/** A party after the first on its side: its own entry on Form 1A ("Defendant No. 2"). */
export type AdditionalParty = { party: Party; side: "plaintiff" | "defendant"; number: number };

export type BoxValue = string | boolean;

export type FillBox = {
  kind: "fill";
  /** The fact in the case record, in words a reader of the map follows ("defendants[0].street"). */
  fact: string;
  read: (ctx: FormContext) => BoxValue | null | undefined;
  /** What the screen says when the record does not hold it, and the one place to add it. */
  missing: { what: string; addAt: AddPlace };
  /** Not asked: filled when given, otherwise left empty and said to be not given (never counted as missing). */
  optional?: true;
  /** When this box is not used for this case (a company has no first name): the reason, and the box stays blank. */
  blankWhen?: (ctx: FormContext) => string | null;
};

export type BlankBox = {
  kind: "blank";
  /** Why it is blank, in plain words, shown beside the box. */
  why: string;
  /** No wording the site may write is held for this box: listed for the legal review chat (rule 6). */
  needsWording?: true;
  /**
   * The fact the case record would have to hold for this box to be filled, in words ("the court office the claim was
   * issued at"). The record does not hold it today, so the box is blank; these are the requests to the case record's
   * owners (neededFacts in forms/maps/index.ts). Never filled from anywhere else meanwhile.
   */
  needsFact?: string;
};

export type BoxEntry = FillBox | BlankBox;

export type FormMapDefinition = {
  /** "small-claims/7A". */
  id: string;
  court: "small-claims" | "civil" | "family";
  number: string;
  title: string;
  /** The official PDF, saved under docs/sources/forms/ (README there: where it came from, when, its sha256). */
  pdf: { file: string; url: string; sha256: string; fetched: string };
  /** The official PDF's own box names, each mapped. A name the PDF uses twice is one entry. */
  boxes: Record<string, BoxEntry>;
  /**
   * The person's words that did not fit the form's boxes, for pages attached after the official form (attachedPages.ts).
   * The form's "additional pages attached" tick reads the same function, so the tick and the pages always agree.
   */
  attachments?: (ctx: FormContext) => AttachedSection[];
};

/**
 * One run of attached pages: headed with the official form's own words (its number and title, then the box's printed
 * heading with "(continued)"), holding only the person's words. No wording of the site's own.
 */
export type AttachedSection = { title: string; heading: string; text: string };

/** The sections that have words to attach (none when nothing overflowed). */
export function attachedSections(map: FormMapDefinition, ctx: FormContext): AttachedSection[] {
  return (map.attachments?.(ctx) ?? []).filter((section) => section.text.trim().length > 0);
}

export type BoxResult =
  | { box: string; state: "filled"; fact: string; value: BoxValue }
  | { box: string; state: "missing"; fact: string; what: string; addAt: AddPlace }
  | { box: string; state: "not-given"; fact: string; what: string; addAt: AddPlace }
  | { box: string; state: "blank"; why: string; needsWording: boolean };

const present = (value: BoxValue | null | undefined): value is BoxValue => typeof value === "boolean" || (typeof value === "string" && value.trim().length > 0);

/** Every box of a form, filled from the record or said to be missing or blank, in the map's order. */
export function fillForm(map: FormMapDefinition, ctx: FormContext): BoxResult[] {
  return Object.entries(map.boxes).map(([box, entry]): BoxResult => {
    if (entry.kind === "blank") return { box, state: "blank", why: entry.why, needsWording: Boolean(entry.needsWording) };
    const notUsed = entry.blankWhen?.(ctx);
    if (notUsed) return { box, state: "blank", why: notUsed, needsWording: false };
    const value = entry.read(ctx);
    if (present(value) && typeof value === "string") {
      // Only what fits the official box at a readable size goes in it (textFit.ts): a value that would be cut off or
      // drawn too small is left out, and the box says so, with the whole value to write by hand.
      const fit = fitValue(map.pdf.file, box, value.trim());
      if (fit && !fit.fits) return { box, state: "blank", why: `Too long for this box on the official form: it would be cut off or printed too small to read. Write it by hand: "${value.trim()}"`, needsWording: false };
      return { box, state: "filled", fact: entry.fact, value: fit?.fits ? fit.value : value.trim() };
    }
    if (present(value)) return { box, state: "filled", fact: entry.fact, value };
    // The story gives it and the person has not confirmed it yet (site owner, 9 Dec 2026): blank, and the box says where
    // to confirm it, never "Missing".
    // A box read from a page 1 answer with no slot of its own (Form 10A's own claim: answers["sc-own-claim-amount"]) waits
    // the same way (everywhere review of #715, finding 10).
    const answerIds = [...entry.fact.matchAll(/answers\["([^"]+)"\]/g)].map((found) => found[1]);
    if (ctx.pending?.includes(entry.fact.split("|")[0].trim() as SlotFact) || answerIds.some((id) => ctx.pendingAnswers?.includes(id))) return { box, state: "blank", why: FORM_BOX_WHY.storyNotConfirmed, needsWording: false };
    // Said "not sure" by the person: blank on the official form and not counted as missing, as an optional box is (site
    // owner, 29 Nov 2026: the fact matrix and test:forms-invariants; it was shown as Missing).
    return { box, state: entry.optional || saidNotSure(entry.fact, ctx) ? "not-given" : "missing", fact: entry.fact, what: entry.missing.what, addAt: entry.missing.addAt };
  });
}

/** Whether the person said "not sure" to the fact a box reads: a slot of the case file ("amount"), or a party's detail
 *  ("plaintiffs[0].phone", "defendants[0].street", "additional[1].email"; a "lastName | companyName" box by its first). */
export function saidNotSure(fact: string, ctx: FormContext): boolean {
  const first = fact.split("|")[0].trim();
  const party = /^(plaintiffs|defendants|additional)\[(\d+)\]\.([A-Za-z]+)$/.exec(first);
  if (party) {
    const index = Number(party[2]);
    const held = party[1] === "plaintiffs" ? ctx.plaintiffs[index] : party[1] === "defendants" ? ctx.defendants[index] : ctx.additional?.[index]?.party;
    return Boolean(held?.unsure?.includes(party[3] as never));
  }
  return (SLOT_FACTS as readonly string[]).includes(first) && slotStatus(ctx.file[first as SlotFact]) === "settled";
}

/** The values to write into the official PDF: filled boxes only (a missing or blank box stays empty on the form). */
export function pdfValues(results: readonly BoxResult[]): Record<string, BoxValue> {
  const out: Record<string, BoxValue> = {};
  for (const result of results) if (result.state === "filled") out[result.box] = result.value;
  return out;
}
