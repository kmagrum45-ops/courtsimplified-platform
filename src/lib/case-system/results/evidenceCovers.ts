/**
 * THE EVIDENCE THE PERSON SAID THEY HAVE, AND WHICH CHECKLIST ITEMS IT ALREADY ANSWERS (the owner's live test of T5, 24 Dec
 * 2026, item 6: "checklist items already covered by confirmed evidence are pre-answered 'I have this' and not asked; the
 * Documents page lists the evidence the person said they have, each with an upload button").
 *
 * confirmedEvidenceItems: the case file's evidence, once the person has confirmed it (never while it waits for "Yes, this is
 * right"), one item per entry, in their words. evidenceCovering: the first item that names one of a checklist item's examples
 * (claimTypes.ts evidenceCategories), by code: an example is split into its alternatives ("Final invoice or receipt / Payment
 * record" gives "final invoice", "receipt", "payment record"), and an alternative of two or more content words is covered
 * when every one of its words is in the item ("Credit card payment record for $2,140" covers "payment record"; a bill is an
 * invoice). A one-word alternative never covers by itself: too loose to say for the person. The result is shown as the
 * person's own "I have this", which one press of another button replaces (CLAUDE.md s. 4); nothing is saved by it, and it
 * says nothing about whether the evidence is enough (s. 3). Pure: no AI.
 */
import type { CaseFile } from "../caseFile/caseFile";
import { dollarFiguresIn } from "../format/dollarFigures";
import { sentences } from "../sentences";
import { sentenceDays } from "../caseFile/eventSentences";
import { PERSON_ROLES, peopleOf } from "../parties/parties";
import { evidenceItemKey, type EvidenceItemLinks } from "../evidence/evidenceItemLinks";
import { isConditionalItem } from "../applicability/eventItems";

/** Words that say an agreement was cancelled ("The cancellation notice", "the agreement was cancelled"). */
const CANCELLED_ITEM = /\bcancel(?:l?ed|l?ing|s|lation)?\b/i;
/** A checklist item about the agreement itself ("An agreement was made and a deposit was paid"; "what was agreed about ..."). */
const AGREEMENT_ITEM = /\bagree(?:ment|d)\b/i;
/** An evidence item that is a demand: a letter, email, text or message that asks for, requests or demands something. */
const DEMAND_ITEM = /\b(?:request(?:s|ed|ing)?|asking for|asked for|demand(?:s|ed|ing)?)\b/i;
const MESSAGE_ITEM = /\b(?:letters?|e-?mail(?:ed|s)?|texts?|texted|messages?|notice)\b/i;
/** A checklist item about money asked for back and not paid or refunded: the one kind of item a demand may link to (B5). */
const ASKED_BACK_ITEM = /\b(?:refund(?:s|ed|ing)?|repa(?:y|id|yment)|returned|demand(?:s|ed)?|request(?:s|ed)?|asked for)\b/i;

/**
 * WHETHER THE PERSON HAS A PIECE: THE ONE OWNER (site owner, 31 Dec 2026, story-proof rule 1; reg6 item A, "Tow receipt for
 * $165: you said you have this" from "towed the car ... for $165, which I paid that day"). The evidence list keeps every piece
 * the story names (E2, owner 15 Dec 2026: the receipt for a cost paid included); the site says the person HAS one only when:
 *   - a story sentence that names it says they have it ("I kept the receipt", "I still have the texts", "I took photos of
 *     the damage", "a copy is attached"), or
 *   - no story sentence names it at all: it is the person's own answer to "What evidence do you have?".
 * A piece the story names with no such words is listed, unmarked, under the checklist's "From the evidence you listed:" (its
 * buttons unpressed), never "you said you have this". Paying for something is not having its receipt. Judged from the story
 * every time (the mark page 1 held is cleared by "Yes, this is right", so which pieces were read from the story is not kept):
 * it can only under-claim, never claim a piece the story does not say they have. Pure: no AI.
 */
const HAS_IT = /\bI(?:'ve| have)?\s+(?:still\s+)?(?:have|has|kept|keep|saved|photographed|filmed|recorded|screenshotted)\b(?!\s+(?:not|never|no|been|to|had|a lot)\b)|\bI\s+took\s+(?:\w+\s+){0,3}(?:photos?|pictures?|videos?|screenshots?)\b|\b(?:I have|I've got|I got)\s+(?:a|the|my)\s+cop(?:y|ies)\b|\b(?:attached|enclosed)\b/i;
const NOT_NAMING = new Set(["the", "and", "for", "with", "from", "that", "this", "your", "their", "our", "his", "her", "its", "was", "were", "has", "had", "have", "paid", "sent", "said", "saying", "says", "about", "into", "over", "dated", "including", "included", "on", "in", "of", "to", "or", "a", "an", "by", "at"]);
const namingWords = (text: string): string[] => text.toLowerCase().replace(/\$[\d,.]+/g, " ").replace(/[^a-z\s-]+/g, " ").split(/[\s-]+/).filter((word) => word.length >= 3 && !NOT_NAMING.has(word));
const sameWord = (a: string, b: string): boolean => (a.length >= 5 && b.length >= 5 ? a.slice(0, 5) === b.slice(0, 5) : b.startsWith(a) || a.startsWith(b));
/** Whether a story sentence names the piece: a word or a dollar figure of the piece is in it. */
function sentenceNames(piece: string, sentence: string): boolean {
  const figures = dollarFiguresIn(sentence).map((figure) => figure.value);
  if (dollarFiguresIn(piece).some((figure) => figures.includes(figure.value))) return true;
  const words = namingWords(sentence);
  return namingWords(piece).some((word) => words.some((said) => sameWord(word, said)));
}
/** Whether the story says the person has this piece, or never names it (their own answer). */
export function storySaysHeld(piece: string, story: string): boolean {
  const naming = sentences(story ?? "").map((each) => each.trim()).filter((each) => each && sentenceNames(piece, each));
  return naming.length === 0 || naming.some((sentence) => HAS_IT.test(sentence));
}

/** The evidence the person confirmed, one entry per item, in their words; none while it is only read from the story. */
export function confirmedEvidenceItems(file: Pick<CaseFile, "evidence"> | null | undefined): string[] {
  const slot = file?.evidence;
  if (!slot || slot.state !== "answered" || slot.removed || slot.storyPending) return [];
  const value = slot.value;
  const entries = Array.isArray(value) ? value.map(String) : typeof value === "string" ? value.split(/;|\n/) : [];
  return entries.map((entry) => entry.trim().replace(/[.]$/, "")).filter(Boolean).map((entry) => entry.charAt(0).toUpperCase() + entry.slice(1));
}

const NOT_CONTENT = new Set(["the", "and", "any", "for", "with", "from", "about", "that", "this", "your", "their", "other", "of", "to", "or", "a", "an", "in", "on"]);
const SAME_AS: Record<string, string> = { bill: "invoice", bills: "invoice", invoices: "invoice", receipts: "receipt", records: "record", estimates: "estimate", quotes: "quote", emails: "email", texts: "text", photos: "photo", photographs: "photo" };
const wordsOf = (text: string): string[] =>
  text.toLowerCase().replace(/[^a-z\s-]+/g, " ").split(/[\s-]+/).filter((word) => word.length > 1 && !NOT_CONTENT.has(word)).map((word) => SAME_AS[word] ?? word);

/** An example's alternatives, each as its content words. */
function alternativesOf(example: string): string[][] {
  return example.split(/\s*\/\s*|\s+or\s+/i).map(wordsOf).filter((words) => words.length >= 2);
}

/** The first confirmed item that names one of the examples, or null. */
export function evidenceCovering(items: readonly string[], examples: readonly string[]): string | null {
  const alternatives = examples.flatMap(alternativesOf);
  for (const item of items) {
    const have = new Set(wordsOf(item));
    if (alternatives.some((words) => words.every((word) => have.has(word)))) return item;
  }
  return null;
}

/** A checklist item as the matcher reads it: its id, its name, and its evidence groups (claimTypes.ts evidenceCategories). */
export type EvidenceTarget = { elementId: string; name: string; categories: readonly { name: string; why?: string; examples?: readonly string[] }[]; /** The kind's part for the amount claimed (claimTypes.ts PlaintiffElement.amountPart). */ amountPart?: boolean; /** Taken only by the person's own move on the Documents page, never picked by code (the consumer's own s. 10 point, item B7: the kind's own items keep their evidence and amounts). */ byMoveOnly?: true };

/** Words that say what kind of paper a thing is, never what it proves: they never link an item by themselves. */
const PAPER_WORDS = new Set(["receipt", "invoice", "record", "payment", "written", "copy", "document", "letter", "email", "text", "photo", "statement", "dated", "signed", "including", "hst", "test"]);
/** Words too common to say what an item is about. */
const COMMON = new Set(["was", "were", "is", "are", "be", "been", "it", "its", "what", "which", "who", "when", "has", "have", "had", "not", "no", "all", "but", "by", "at", "as", "so", "if", "than", "then", "them", "they", "he", "she", "him", "her", "my", "me", "we", "our", "you", "can", "may", "must", "shows", "show", "says", "said", "one", "two", "after", "before", "did", "done", "get", "got", "gave", "give", "made", "make", "also", "would", "could", "every", "each", "how", "why", "where", "out", "up", "back", "day", "days", "first", "last", "new", "own", "same", "such", "only", "very", "just", "over", "under", "into", "onto", "upon", "off", "per", "more", "most", "some", "much", "many", "car"]);
// Asking, requesting and demanding are one word here (the owner's live test of L-1, 27 Dec 2026, item 6: "the November 10
// letter is proof of the demand for the refund, not proof of the agreement": its "requesting the deposit back" meets "Requests
// for the refund", "Messages asking for the deposit back" and "Demand letter").
const ASKING_FORMS = Object.fromEntries(["ask", "asks", "asked", "asking", "request", "requests", "requested", "requesting", "demand", "demands", "demanded", "demanding"].map((word) => [word, "request"]));
const QUOTE_FORMS: Record<string, string> = { quoted: "quote", quoting: "quote", charge: "charged", charges: "charged", charging: "charged", diagnosed: "diagnosis", damaged: "damage", damages: "damage", ...ASKING_FORMS };
const keyWordsOf = (text: string): string[] => wordsOf(text).map((word) => QUOTE_FORMS[word] ?? word).filter((word) => word.length > 2 && !COMMON.has(word) && !/^\d+$/.test(word));
/** Words that name a paper, a picture or a recording (a thing that can be uploaded). */
const UPLOADABLE = new Set(["receipt", "invoice", "record", "letter", "email", "text", "photo", "statement", "document", "copy", "estimate", "quote", "contract", "report", "message", "messages", "screenshot", "video", "recording", "diagnosis", "agreement", "form", "notice", "log"]);

/**
 * The confirmed evidence that is a thing to upload, without a person: an item that names a witness the case holds
 * or expert the case holds (parties.people, role "witness" or "expert") and no paper, picture or recording ("Witness TEST
 * Natalie Gagnon, who saw the engine seize"; S3's "Arborist TEST Sam Patel of TEST Hamilton Tree Care, who inspected the
 * tree") is the person, who is not uploaded; the bar never asks to "Upload" them and the affidavit outline never lists them
 * as a document (the owner's round of 25 Dec 2026, items 5 and 8; live test of S3, 27 Dec 2026, items 5 (d) and 7). Pure.
 */
export function uploadableEvidenceOf(items: readonly string[], file: Pick<CaseFile, "parties"> | null | undefined): string[] {
  const people = peopleOf(file?.parties?.people, PERSON_ROLES);
  return items.filter((item) => !personNotAPaper(item, people));
}

/**
 * Whether a piece of evidence is a person, not a thing to upload: nothing but a person the case holds, whatever their role
 * (onlyAPerson; item F of 28 Dec 2026), or naming a witness or expert the case holds and no paper, picture or recording
 * ("Passenger witness TEST Natalie Gagnon, who saw the engine seize"; S3's "Arborist TEST Sam Patel of TEST Hamilton Tree Care,
 * who inspected the tree"). The one rule for page 2's evidence (flow/storyStated.ts) and every upload list (uploadableEvidenceOf):
 * Lane B's regression of 30 Dec 2026 found Natalie and the arborist under both "Witnesses and others" and "Evidence you have"
 * (R11: each fact once). Pure.
 */
export function personNotAPaper(item: string, people: readonly { role: string; details: { fullName?: string; title?: string; organisation?: string } }[]): boolean {
  if (onlyAPerson(item, people.map((person) => person.details))) return true;
  if (wordsOf(item).some((word) => UPLOADABLE.has(word))) return false;
  const said = item.toLowerCase();
  return people.some((person) => (person.role === "witness" || person.role === "expert") && Boolean(person.details.fullName?.trim()) && said.includes(person.details.fullName!.trim().toLowerCase()));
}

/**
 * Whether an item of evidence is nothing but a person: every word it writes is one of a given person's name, title or
 * organisation ("Crew lead TEST Kevin Marsh.", the reading's evidence for M-1, whose title is "Crew lead"). Such an item is
 * the person, never a document (the owner's Chrome test of M-1, 28 Dec 2026, item F: "People are never documents"). An item
 * that tells anything more ("September 21 reply from Dana explaining the extra hours") is not. Pure.
 */
export function onlyAPerson(item: string, people: readonly { fullName?: string; title?: string; organisation?: string }[]): boolean {
  const said = wordsOf(item);
  return said.length > 0 && people.some((person) => {
    const own = new Set(wordsOf([person.fullName, person.title, person.organisation].filter(Boolean).join(" ")));
    const name = wordsOf(person.fullName ?? "");
    return name.length > 0 && name.some((word) => said.includes(word)) && said.every((word) => own.has(word));
  });
}

const cents = (value: number): number => Math.round(value * 100);
const figuresOf = (text: string): number[] => dollarFiguresIn(text).map((figure) => cents(figure.value));

/**
 * The words the story gives an item: the item's own words, and those of the first story sentence that writes one of its
 * dollar figures (where the story tells what that money was: "they charged me $2,140"), never a sentence that writes three or
 * more figures (the claim's own breakdown, which names every figure). Only the first: a later sentence about the same money
 * ("I paid the full $2,140 ... I had not agreed to it") tells what happened next, not what the paper is.
 */
function itemWords(item: string, story: string): Set<string> {
  const mine = figuresOf(item);
  const told = mine.length ? sentences(story).find((sentence) => { const there = figuresOf(sentence); return there.length < 3 && there.some((value) => mine.includes(value)); }) : undefined;
  // And the first story sentence told on the item's day (what the story says the paper is: "On November 10, 2026, I emailed him
  // a letter asking for my $4,500 back"; item 6 of L-1, 27 Dec 2026). Each day is the case file's reading of the words
  // (caseFile/eventSentences.ts sentenceDays, the one owner of the day a sentence tells), never a date read anew here.
  const day = sentenceDays(item).find((told) => told.day)?.day ?? null;
  const dated = day ? sentenceDays(story).find((told) => told.day === day)?.words : undefined;
  return new Set([item, ...(told ? [told] : []), ...(dated && dated !== told ? [dated] : [])].flatMap(keyWordsOf));
}

/** The kind's item for the amount claimed (its id begins "amount"), the item every amount claimed supports, or null. */
export const amountTargetOf = (targets: readonly EvidenceTarget[]): EvidenceTarget | null => targets.find((target) => target.amountPart || /^amount/.test(target.elementId)) ?? null;

/**
 * THE CHECKLIST ITEM EACH PIECE OF CONFIRMED EVIDENCE PROVES, BY WHAT IT IS (the owner's live test of T5 on d44bf9b7, 25 Dec
 * 2026, item 4: "the $2,140 invoice -> 'charged more than the estimate'; the diagnosis -> 'careless work caused the damage'.
 * The person can move a link."). By code, for each item, in this order:
 *   1. the person's own move (evidence/evidenceItemLinks.ts): the item they chose, or none ("");
 *   2. the item whose words say most about it. Each word the item shares with a checklist item's name and its evidence
 *      groups' names and examples counts 1 divided by the number of the kind's items that use it (a word only one item uses
 *      says most); the "why" lines never count (they say what a paper does, not what it is: the estimate item's "what was
 *      quoted ... before the work started" took T5's $6,850 engine quote). The item's words include those of the first story
 *      sentence that writes its dollar figure ("Repair bill for $2,140" brings "they charged me $2,140"). Words that only say
 *      what kind of paper it is ("receipt", "invoice", "record") never link it by themselves. An item that names one of a
 *      checklist item's examples outright (evidenceCovering) adds 0.5 there, once it shares a telling word. The highest wins;
 *      a tie goes to the item listed first;
 *   3. none of that: an item whose dollar figure is one of the amounts claimed (amounts.ts amountBreakdownOf, `claimed`)
 *      supports that amount, so the kind's item for the amount claimed ("Tow receipt for $165" with "$165 for the tow");
 *   4. else none (the Documents page says it is not linked to a checklist item yet, and the person can link it).
 * A suggestion the person can change (CLAUDE.md s. 4); it says nothing about whether the evidence is enough (s. 3). Pure.
 */
export function evidenceLinksOf(items: readonly string[], targets: readonly EvidenceTarget[], story: string, claimed: readonly number[] = [], moves: EvidenceItemLinks = {}, cancelling: string | null = null): Map<string, string | null> {
  // An item taken only by the person's own move gives no words: it must not weaken the words the kind's own items share with it
  // (item B7: T5's "$2,140 repair bill" and its $1,460 stay under "charged more than the estimate").
  const bags = targets.map((target) => target.byMoveOnly ? new Set<string>() : new Set([target.name,...target.categories.flatMap((category) => [category.name, ...(category.examples ?? [])])].flatMap(keyWordsOf)));
  // The item saying the agreement was cancelled takes only evidence whose own words say cancel, or the letter the person said
  // cancelled it (caseFile/cpaQuestions.ts cancellingLetterOf, their Yes): L-1's October texts were shown as the proof of a
  // cancellation the story never makes (the owner's live test of L-1, 27 Dec 2026, item 6: "the proof for cancelling is that
  // letter (if yes), not the texts ... Each document's purpose comes from what the story says it is").
  const cancelAt = targets.findIndex((target) => CANCELLED_ITEM.test(target.name));
  const sameItem = (a: string, b: string) => a.trim().replace(/[.]$/, "").toLowerCase() === b.trim().replace(/[.]$/, "").toLowerCase();
  const usedBy = new Map<string, number>();
  for (const bag of bags) for (const word of bag) usedBy.set(word, (usedBy.get(word) ?? 0) + 1);
  const amountTarget = amountTargetOf(targets);
  const claimedCents = claimed.map(cents);
  const out = new Map<string, string | null>();
  for (const item of items) {
    const moved = moves[evidenceItemKey(item)]?.element;
    if (moved !== undefined && (moved === "" || targets.some((target) => target.elementId === moved))) { out.set(item, moved || null); continue; }
    if (cancelAt >= 0 && cancelling && sameItem(item, cancelling)) { out.set(item, targets[cancelAt].elementId); continue; }
    const words = itemWords(item, story);
    const demand = DEMAND_ITEM.test(item) && MESSAGE_ITEM.test(item);
    // A demand links only to an item about the money being asked for back (L-1's deposit kind: "The deposit was not refunded
    // ..."), else to none, never the amount or another item (site owner, 1 Jan 2027, item B5: "Until approved, the demand letter
    // links to no item rather than the wrong one"). reg7 R96: L-1's "emailed letter requesting the deposit back" showed "Shows:
    // The amount claimed and how it is calculated"; R79: M-1's "demand letter sent by registered mail" sat under the mover's
    // care. The person's own link (above) still stands.
    let best: { at: number; score: number } = { at: -1, score: 0 };
    targets.forEach((target, at) => {
      if (at === cancelAt && !CANCELLED_ITEM.test(item)) return;
      // An item that applies only if something happened ("If the mover held belongings back to get more money") takes only the
      // person's own move: code cannot tell that it happened (the owner's Chrome test of 28 Dec 2026, item B: M-1's own demand
      // letter was listed under it through "The demand for more money").
      if (isConditionalItem(target.name)) return;
      // A demand (the person's letter, email or text asking for the money back) is never the proof of the agreement (the
      // owner's R96, 29 Dec 2026: "the Nov 10 letter is evidence of the demand for the refund, never of the agreement"). L-1
      // after "No" to the letter question: "requesting the deposit back" took "An agreement was made and a deposit was paid"
      // through "deposit".
      if (demand && AGREEMENT_ITEM.test(target.name) && !CANCELLED_ITEM.test(target.name)) return;
      if (demand && !ASKED_BACK_ITEM.test(target.name)) return;
      const telling = [...words].filter((word) => bags[at].has(word) && !PAPER_WORDS.has(word));
      let score = telling.reduce((sum, word) => sum + 1 / (usedBy.get(word) ?? 1), 0);
      if (telling.length && evidenceCovering([item], target.categories.flatMap((category) => category.examples ?? []))) score += 0.5;
      if (score > best.score) best = { at, score };
    });
    if (best.at >= 0) { out.set(item, targets[best.at].elementId); continue; }
    if (demand) { out.set(item, null); continue; }
    const forClaimed = amountTarget && figuresOf(item).some((value) => claimedCents.includes(value));
    out.set(item, forClaimed ? amountTarget.elementId : null);
  }
  return out;
}

/**
 * EACH AMOUNT CLAIMED UNDER A CHECKLIST ITEM (item 3 of 25 Dec 2026: "each amount line in a claim must sit under a checklist
 * item"). A part of the claim (amounts.ts amountBreakdownOf: "$6,850 for the replacement engine") sits under the item its
 * evidence is linked to: the evidence that writes the part's figure, or a figure in the part's own brackets ("$1,460 for the
 * work I never agreed to (the $2,140 I was charged minus the $680 estimate)" goes with the $2,140 bill); else under the kind's
 * item for the amount claimed; else under none (a kind with no such item: the gap test:evidence-links lists). Pure.
 */
export function partsUnderOf(parts: readonly { amount: number; figure: string; words: string; note?: string }[], links: ReadonlyMap<string, string | null>, targets: readonly EvidenceTarget[]): { figure: string; words: string; elementId: string | null }[] {
  const amountTarget = amountTargetOf(targets);
  return parts.map((part) => {
    const own = [cents(part.amount)];
    const noted = part.note ? figuresOf(part.note) : [];
    const linkedFor = (value: number) => [...links].find(([item, element]) => element && figuresOf(item).includes(value))?.[1] ?? null;
    // Its own figure first, then the figures in its brackets in the order written (the $2,140 charged before the $680 estimate).
    const elementId = [...own, ...noted].map(linkedFor).find(Boolean) ?? amountTarget?.elementId ?? null;
    return { figure: part.figure, words: part.words, elementId };
  });
}
