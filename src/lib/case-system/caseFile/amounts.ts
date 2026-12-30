/**
 * THE AMOUNT: TWO LABELLED VALUES, ONE OWNER (site owner's memory job, round 20, 7 Dec 2026; places list
 * docs/status/places/fix-amount-one-owner.md).
 *
 * A case can hold more than one claim. A person who brought a claim and was served with the other side's claim holds TWO
 * amounts: their OWN claim and the claim AGAINST them (story 26: "I sued my contractor ... for $3,000 ... I was served with
 * his Defendant's Claim saying I owe him $1,800"). Each is shown with its label wherever the amount is shown, and each is
 * given to the AI with its label, so one is never taken for the other. The person being sued only has the claim against them:
 * that stays the case's amount (the amount slot), as before.
 *
 * The story is read by claimAmount.ts moneyMentions (each dollar figure with its role); this module decides which role is which
 * claim. What the story says is a suggestion the person confirms (CLAUDE.md s. 4); the own claim becomes held when the person
 * answers the amount, and the claim against them is shown beside it as the story states it.
 */
import { amountNumber, dollarFiguresIn } from "../format/dollarFigures";
import { moneyMentions, type ClaimAmount } from "../claimAmount";
import type { CaseFile } from "./caseFile";
import { sentences } from "../sentences";

export const AMOUNT_OWN_LABEL = "Amount";
/** After the amount, for the person being sued: their one amount is the claim against them (the owner's live test of S3, 27 Dec 2026, item 5 (c)). */
export const AMOUNT_AGAINST_WORDS = "claimed against you";

/**
 * The amount as a screen writes it: for the person being sued, "$3,200 claimed against you" (the owner's live test of S3,
 * 27 Dec 2026, item 5 (c): "Amount: $3,200 claimed against you"). The held value is never changed; words with no figure
 * ("Not known yet") are left as they are. Page 1, page 2 and the Overview (flow/reviewLines.ts), the Case file
 * (CaseFilePanel.tsx) and the builder's overview all write the amount through this.
 */
export function amountWordsOf(file: Pick<CaseFile, "side"> | null | undefined, words: string): string {
  const sued = file?.side.state === "answered" && file.side.value === "responding";
  return sued && /\d/.test(words) && !words.includes(AMOUNT_AGAINST_WORDS) ? `${words} ${AMOUNT_AGAINST_WORDS}` : words;
}

/**
 * The amount the case holds or shows as read: the answered amount slot, else, for the person being sued (who is never asked
 * it: factRegistry.ts), the story's figure the flow shows as read (flow/reviewLines.ts shownAsRead). The Forms tab's top line
 * reads it (the owner's live test of S3, 27 Dec 2026, item 5 (f): the top line had no amount).
 */
export function amountShownOf(file: Pick<CaseFile, "amount" | "side"> | null | undefined): string {
  if (!file) return "";
  const slot = file.amount;
  const value = typeof slot.value === "string" || typeof slot.value === "number" ? String(slot.value).trim() : "";
  if (slot.removed || !value) return "";
  if (slot.state === "answered") return value;
  const sued = file.side.state === "answered" && file.side.value === "responding";
  return sued && !slot.declined && slot.source?.kind === "story" ? value : "";
}
export const AMOUNT_AGAINST_LABEL = "The claim against you";

/** The attributes every element that renders the amount carries (data-fact="amount" data-claim="own" | "against"). */
export const amountAttrs = (claim: "own" | "against") => ({ "data-fact": "amount", "data-claim": claim }) as const;

export type StoryClaims = { own: ClaimAmount | null; against: ClaimAmount | null };

/**
 * The person's own claim and the claim against them, as the story states them. Own: the one amount the story says the person
 * sues for or wants back ("I sued ... for $3,000"). Against: the one amount the other side claims from them ("saying I owe him
 * $1,800", "is suing me for $2,000"). Two different amounts in the same role: which one is unclear, so none.
 */
export function claimsOfStory(words: string): StoryClaims {
  const mentions = moneyMentions(words);
  const one = (kind: "claim" | "against"): ClaimAmount | null => {
    const said = mentions.filter((mention) => mention.kind === kind);
    return said.length && new Set(said.map((mention) => mention.number)).size === 1 ? { value: said[0].value, quote: said[0].quote } : null;
  };
  return { own: one("claim"), against: one("against") };
}

// A figure that cannot be read is NaN, which equals nothing: two unreadable amounts are never "the same figure".
const digits = (words: string) => amountNumber(words) ?? Number.NaN;

export type HeldClaims = {
  /** The person's own claim, as the case holds it ("" when it holds none). */
  own: string;
  /**
   * The claim against the person, beside the own claim; null when none. `confirmed`: the person confirmed it once (the Understood step's
   * Yes, held as their answer "claimAgainst"); otherwise it is the story's figure, a suggestion shown with its source until they do (R4).
   */
  against: (ClaimAmount & { confirmed: boolean }) | null;
};

/**
 * What the case holds for the amount, as the two labelled values every screen shows. `own` is the amount slot's words. `against` is the
 * claim against the person: their confirmed answer (page 1 held from the story and not yet confirmed on "Your case, together" is
 * not confirmed: caseFile.ts storyPendingAnswers, everywhere review of #715, finding 2), else the story's figure offered once (record.storyStated, set by the flow), else -- for
 * a case file that is not the flow's (no storyStated) -- the story's figure. Null when the story states none, when the person said "No, that
 * is not right" or "not sure" (the flow offers it no more), or when it is the amount the slot already holds (the person being sued: their one
 * amount is the claim against them).
 */
export function claimsOf(file: Pick<CaseFile, "amount" | "storyText" | "answers" | "storyStated" | "storyPendingAnswers"> | null | undefined): HeldClaims {
  if (!file) return { own: "", against: null };
  const slot = file.amount;
  const own = slot.state === "answered" && !slot.removed && (typeof slot.value === "string" || typeof slot.value === "number") ? String(slot.value).trim() : "";
  const held = file.answers?.claimAgainst?.trim();
  const offered = file.storyStated?.claimAgainst;
  const fromStory = file.storyStated === undefined ? claimsOfStory(file.storyText ?? "").against : null;
  const against: HeldClaims["against"] = held && !/^(?:not known yet|not sure)/i.test(held) ? { value: held, quote: held, confirmed: !file.storyPendingAnswers?.claimAgainst } : offered ? { ...offered, confirmed: false } : fromStory ? { ...fromStory, confirmed: false } : null;
  if (!against || !own || digits(own) === digits(against.value)) return { own, against: null };
  return { own, against };
}

/**
 * One part of the amount claimed, as the person's own sentence gives it: "$1,460" and "for the work I never agreed to"; `note`,
 * what the sentence says in brackets right after it ("the $2,140 I was charged minus the $680 estimate"), never drawn: it
 * lets the part be traced to the evidence for the figures it was worked out from (results/evidenceCovers.ts partsUnderOf).
 */
export type AmountPart = { amount: number; figure: string; words: string; note?: string };

/** Each part with what the sentence says in brackets right after it, before the next part's figure. */
function withNotes(sentence: string, parts: AmountPart[]): AmountPart[] {
  let from = 0;
  return parts.map((part, at) => {
    const start = sentence.indexOf(part.figure, from);
    if (start < 0) return part;
    from = start + part.figure.length;
    const next = at + 1 < parts.length ? sentence.indexOf(parts[at + 1].figure, from) : sentence.length;
    const open = sentence.indexOf("(", from);
    const close = open >= 0 ? sentence.indexOf(")", open) : -1;
    return open >= 0 && close > open && open < (next < 0 ? sentence.length : next) ? { ...part, note: sentence.slice(open + 1, close).trim() } : part;
  });
}

const FILLER = new Set(["the", "a", "an", "i", "we", "was", "were", "had", "been", "me", "my", "our", "that", "which"]);

/**
 * The difference a part's brackets explain, for the calculation line (the owner's round of 25 Dec 2026, item 6(a): "the
 * calculation line explains a difference the story explains: 'Work I never agreed to ($2,140 charged less the $680
 * estimate): $1,460.00'"). Only when the brackets write exactly two figures, joined by "minus" or "less", and the first less
 * the second is the part's amount, to the cent: each side's words without the filler words ("the $2,140 I was charged" is
 * "$2,140 charged"), "{first} less the {second}"; a side that does not then start with its figure keeps the person's
 * brackets as written. Otherwise null (never a guess). Pure.
 */
export function differenceOf(part: AmountPart): string | null {
  const note = part.note ?? "";
  const figures = dollarFiguresIn(note);
  const sides = note.split(/\s+(?:minus|less)\s+/i);
  if (figures.length !== 2 || sides.length !== 2) return null;
  if (Math.round((figures[0].value - figures[1].value) * 100) !== Math.round(part.amount * 100)) return null;
  const plain = (side: string) => side.trim().split(/\s+/).filter((word) => !FILLER.has(word.toLowerCase())).join(" ");
  const [first, second] = sides.map(plain);
  return first.startsWith(figures[0].text) && second.startsWith(figures[1].text) ? `${first} less the ${second}` : note;
}

/**
 * A PART OF THE CLAIM NAMED WITHOUT A FIGURE (site owner, 29 Dec 2026, item 1 of the live Chrome test: "a money part named
 * without a figure ('what I paid to replace my TV') is asked on page 1 ('How much did you pay to replace your TV?'). The total
 * is ALWAYS the sum of the parts, computed by code."). Priya: "I want back the $640 overcharge, the $420 dresser repair, and
 * what I paid to replace my TV, plus interest."
 *
 * claimPartsOf reads the story's claim sentence ("I want ...", "I am asking for ...", "I am claiming ...") as a list, split at
 * its commas and "and", less what is not money ("plus interest", "and my costs"): each item is a part, with its figure, or with
 * none when its words name money paid, spent, lost or a cost ("what I paid to ...", "the cost of ..."). Only when the sentence
 * names at least one part without a figure and two or more parts in all; otherwise none, and the other rules
 * (amountBreakdownOf's 1-3) read the parts as before. Pure: no AI.
 */
export type ClaimPart = { words: string; amount: number | null; figure: string | null };

/** The page-1 question that asks one figureless part's figure, keyed by the part's own words. */
export const AMOUNT_PART_QUESTION_PREFIX = "sc-amount-part:";
export const amountPartQuestionId = (words: string): string => `${AMOUNT_PART_QUESTION_PREFIX}${words.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")}`;
export const isAmountPartQuestion = (id: string): boolean => id.startsWith(AMOUNT_PART_QUESTION_PREFIX);

/** The words that start a claim sentence's list of what is wanted. */
const CLAIM_SENTENCE = /\b(?:I|we)\s+(?:want(?:\s+back)?|am\s+asking\s+for|are\s+asking\s+for|'m\s+asking\s+for|am\s+claiming|are\s+claiming|claim|ask\s+for)\s+(.+)$/i;
/** An item that asks for something besides money: never a part. */
const NOT_MONEY = /^(?:plus\s+|and\s+)?(?:interest|court\s+costs|costs|my\s+costs|the\s+court\s+costs)\b/i;
/** Words that name money paid, spent, lost or a cost, so an item without a figure is still a part of the amount. */
const NAMES_MONEY = /^(?:what\s+(?:I|we)\s+(?:paid|spent|lost|had\s+to\s+pay)|what\s+it\s+cost|the\s+(?:cost|price|amount)\s+(?:of|to|for)|the\s+money\s+(?:I|we)\s+(?:paid|spent|lost))\b/i;

/** The case's claim sentence whose list names its parts (claimPartsOf), as written, or null: the held total's quote. */
export function claimPartsSentenceOf(file: Pick<CaseFile, "storyText"> | null | undefined): string | null {
  const story = file?.storyText;
  return partsOfText(story).length ? sentences(story ?? "").find((sentence) => CLAIM_SENTENCE.test(sentence.trim().replace(/[.!?]+$/, "")))?.trim() ?? null : null;
}

/** The claim sentence's parts, read from the case file's story text (the one story the case holds). */
export function claimPartsOf(file: Pick<CaseFile, "storyText"> | null | undefined): ClaimPart[] {
  return partsOfText(file?.storyText);
}

function partsOfText(story: string | null | undefined): ClaimPart[] {
  for (const sentence of sentences(story ?? "")) {
    const match = CLAIM_SENTENCE.exec(sentence.trim().replace(/[.!?]+$/, ""));
    if (!match) continue;
    // A total written before a colon ("I want $1,959.99: $640 for ...") leaves the list after it.
    const list = match[1].includes(":") ? match[1].slice(match[1].indexOf(":") + 1) : match[1];
    const items = list.split(/\s*,\s*(?:and\s+)?|\s+and\s+/i).map((item) => item.trim()).filter(Boolean).filter((item) => !NOT_MONEY.test(item));
    const parts: ClaimPart[] = [];
    for (const item of items) {
      const figures = dollarFiguresIn(item);
      if (figures.length > 1) return [];
      if (figures.length === 1) {
        const words = (item.slice(0, figures[0].index) + item.slice(figures[0].index + figures[0].text.length)).replace(/\s+/g, " ").trim().replace(/^(?:the|a|an)\s+/i, "");
        parts.push({ words: words || item, amount: figures[0].value, figure: figures[0].text.replace(/\s+/g, "") });
      } else if (NAMES_MONEY.test(item)) {
        parts.push({ words: item, amount: null, figure: null });
      } else {
        return [];
      }
    }
    return parts.length >= 2 && parts.some((part) => part.amount === null) ? parts : [];
  }
  return [];
}

/** The figure page 1 holds for a part, from the person's answer ("$899.99", "899.99"), or null. */
function answeredFigureOf(answers: CaseFile["answers"] | undefined, part: ClaimPart): { amount: number; figure: string } | null {
  const said = answers?.[amountPartQuestionId(part.words)];
  if (typeof said !== "string") return null;
  const amount = amountNumber(said);
  if (amount === null || amount === undefined || !(amount > 0)) return null;
  const written = dollarFiguresIn(said)[0]?.text.replace(/\s+/g, "");
  return { amount, figure: written ?? `$${amount}` };
}

/** The figureless parts of the claim sentence whose figure page 1 does not hold yet: one question each. */
export function amountPartQuestionsOf(file: Pick<CaseFile, "storyText"> & Partial<Pick<CaseFile, "answers" | "unknownQuestions">> | null | undefined): { id: string; words: string }[] {
  return claimPartsOf(file).filter((part) => part.amount === null && !answeredFigureOf(file?.answers, part) && !file?.unknownQuestions?.includes(amountPartQuestionId(part.words))).map((part) => ({ id: amountPartQuestionId(part.words), words: part.words }));
}

/** The claim sentence's parts, every figureless one answered on page 1, as amount parts; null while any figure is missing. */
function answeredClaimPartsOf(file: Pick<CaseFile, "storyText"> & Partial<Pick<CaseFile, "answers">> | null | undefined): AmountPart[] | null {
  const parts = claimPartsOf(file);
  if (!parts.length) return null;
  const out: AmountPart[] = [];
  for (const part of parts) {
    // The person's own figure for the part (page 1's, or one changed with "Which part changed?") beats the story's.
    const answered = answeredFigureOf(file?.answers, part);
    if (answered) { out.push({ amount: answered.amount, figure: answered.figure, words: part.words }); continue; }
    if (part.amount !== null && part.figure) { out.push({ amount: part.amount, figure: part.figure, words: part.words }); continue; }
    return null;
  }
  return out;
}

/** A held part with the answer id its figure is saved under. */
export type HeldClaimPart = AmountPart & { id: string };

/**
 * The claim's parts as held, each with its answer id, only while they add up to the total held (site owner, 29 Dec 2026,
 * item 1, step 2): what "Change" on the amount asks about instead of one box for the total. Null when there are none.
 */
export function heldClaimPartsOf(file: Pick<CaseFile, "amount" | "storyText"> & Partial<Pick<CaseFile, "answers">> | null | undefined): HeldClaimPart[] | null {
  const parts = answeredClaimPartsOf(file);
  if (!parts) return null;
  const slot = file?.amount;
  const held = slot && slot.state === "answered" && !slot.removed && (typeof slot.value === "string" || typeof slot.value === "number") ? amountNumber(String(slot.value)) : null;
  if (held === null || held === undefined) return null;
  const cents = parts.reduce((sum, part) => sum + Math.round(part.amount * 100), 0);
  return cents === Math.round(held * 100) ? parts.map((part) => ({ ...part, id: amountPartQuestionId(part.words) })) : null;
}

/**
 * What "Which part changed?" saves: each part whose figure was changed, as its own answer, and the new total, always the
 * parts' sum. `unreadable`: the parts' words whose box does not hold a figure above $0 (nothing is saved then); `changed`
 * false when every box still holds its figure.
 */
export function claimPartsChangeOf(parts: readonly HeldClaimPart[], typed: Readonly<Record<string, string>>): { answers: Record<string, string>; total: number; changed: boolean; unreadable: string[] } {
  const answers: Record<string, string> = {};
  const unreadable: string[] = [];
  let cents = 0;
  for (const part of parts) {
    const words = (typed[part.id] ?? part.figure).trim();
    const amount = amountNumber(words);
    if (amount === null || amount === undefined || !(amount > 0)) { unreadable.push(part.words); continue; }
    cents += Math.round(amount * 100);
    if (Math.round(amount * 100) !== Math.round(part.amount * 100)) answers[part.id] = words;
  }
  return { answers, total: cents / 100, changed: Object.keys(answers).length > 0, unreadable };
}

/** The total claimed when the parts come from the claim sentence and page 1: always their sum, to the cent; else null. */
export function claimPartsTotalOf(file: Pick<CaseFile, "storyText"> & Partial<Pick<CaseFile, "answers">> | null | undefined): number | null {
  const parts = answeredClaimPartsOf(file);
  return parts ? Math.round(parts.reduce((sum, part) => sum + Math.round(part.amount * 100), 0)) / 100 : null;
}

/**
 * THE CLAIM'S PARTS, BY CODE, FROM THE PERSON'S OWN SENTENCE (the owner's live test of T5, 24 Dec 2026, item 4: "the claim's
 * breakdown as separate lines ($1,460, $6,850, $165, $420)"). The sentence of the story that states the amount held and then
 * two or more figures, each "$N for <what>" ("I want $8,895: $1,460 for the work I never agreed to (...), $6,850 for the
 * replacement engine, $165 for the tow, and $420 for the rental car."), gives one part per figure, its words cut at the next
 * comma, "and" or stop, with what is in brackets left out (its figures are other values, shown on their own lines). Only
 * when the parts add up to the amount, to the cent; otherwise none, never a guess. Pure: no AI.
 *
 * The three ways the stories give the parts (memory fix 2, site owner, 29 Dec 2026; savedReadings/storyFactsMisses.json had
 * T4, S2 and S4's parts as missed), tried in this order, each only when the parts add up to the amount held:
 *   1. after the amount, in the same sentence, each "$N for <what>" or "$N to <do what>" (T5; T4: "I want $7,150: $6,900 to
 *      rebuild the fence and $250 for the removal.");
 *   2. in brackets right after the amount, each "$N <what>" (S4: "I want $6,200 ($5,000 deposit and $1,200 extra)");
 *   3. one sentence of the story whose every figure is "<what> for $N", when the story states the amount elsewhere (S2:
 *      "Invoice 1041 for $2,400 was due April 30, 2026 and invoice 1052 for $1,850 was due May 31, 2026.").
 * The words are the person's own, as written ("to rebuild the fence", "deposit", "for invoice 1041"): every reader takes off
 * only a leading "for".
 */
export function amountBreakdownOf(file: Pick<CaseFile, "amount" | "storyText"> & Partial<Pick<CaseFile, "answers">> | null | undefined): AmountPart[] {
  // 0. The claim sentence naming a part without a figure, each such part's figure given on page 1 (item 1 of 29 Dec 2026):
  // the parts are the fact, and the held total is their sum (claimPartsTotalOf, applied in caseFile.ts).
  const slot = file?.amount;
  const held = slot && slot.state === "answered" && !slot.removed && (typeof slot.value === "string" || typeof slot.value === "number") ? amountNumber(String(slot.value)) : null;
  const cents = (value: number) => Math.round(value * 100);
  // Only while they add up to the total held: a total the person changed with Change no longer is their sum, and a part list
  // that does not add up is never printed under it.
  const asked = answeredClaimPartsOf(file);
  if (asked && held !== null && held !== undefined && asked.reduce((sum, part) => sum + cents(part.amount), 0) === cents(held)) return asked;
  if (!file || held === null || held === undefined) return [];
  const addsUp = (parts: readonly AmountPart[]) => parts.length >= 2 && parts.reduce((sum, part) => sum + cents(part.amount), 0) === cents(held);
  const figureText = (text: string) => text.replace(/\s+/g, "");
  const all = sentences(file.storyText ?? "");
  // 1. "$N for <what>" or "$N to <do what>" after the amount, in its sentence.
  for (const sentence of all) {
    // One sentence (sentences.ts), what is in brackets left out, its own final stop taken off.
    const plain = sentence.replace(/\s*\([^)]*\)/g, "").trim().replace(/[.!?]+$/, "");
    // Every figure through the one reader (format/dollarFigures.ts); a part is a figure followed by "for" (or "to" and what is
    // done), its words running to the next figure or the sentence's end, less a trailing ", and". Words that run into another
    // clause (";" or ":") make the sentence unclear: no breakdown from it (never a guess).
    const figures = dollarFiguresIn(plain);
    const parts: AmountPart[] = [];
    let firstPart = -1;
    let unclear = false;
    figures.forEach((figure, i) => {
      const after = plain.slice(figure.index + figure.text.length, i + 1 < figures.length ? figures[i + 1].index : plain.length);
      const lead = after.match(/^\s+(for|to)\s+/);
      if (!lead) return;
      const words = after.slice(lead[0].length).replace(/[\s,]+(?:and)?[\s,]*$/, "").trim();
      if (!words) return;
      if (/[;:]/.test(words)) unclear = true;
      if (firstPart < 0) firstPart = i;
      parts.push({ amount: figure.value, figure: figureText(figure.text), words: `${lead[1]} ${words}` });
    });
    if (unclear || parts.length < 2) continue;
    const statesTheAmount = figures.slice(0, firstPart).some((figure) => cents(figure.value) === cents(held));
    if (statesTheAmount && addsUp(parts)) return withNotes(sentence, parts);
  }
  // 2. In brackets right after the amount: "$6,200 ($5,000 deposit and $1,200 extra)".
  for (const sentence of all) {
    for (const figure of dollarFiguresIn(sentence)) {
      if (cents(figure.value) !== cents(held)) continue;
      const inside = /^\s*\(([^)]*)\)/.exec(sentence.slice(figure.index + figure.text.length))?.[1] ?? "";
      const figures = dollarFiguresIn(inside);
      if (figures.length < 2 || inside.slice(0, figures[0].index).trim()) continue;
      const parts = figures.map((each, i) => ({
        amount: each.value,
        figure: figureText(each.text),
        words: inside.slice(each.index + each.text.length, i + 1 < figures.length ? figures[i + 1].index : inside.length).replace(/[\s,]+(?:and|plus)?[\s,]*$/, "").trim(),
      }));
      if (parts.every((part) => part.words && !/[;:]/.test(part.words)) && addsUp(parts)) return parts;
    }
  }
  // 3. One sentence whose every figure is "<what> for $N", the amount stated elsewhere in the story.
  const statedSomewhere = all.some((sentence) => dollarFiguresIn(sentence).some((figure) => cents(figure.value) === cents(held)));
  if (!statedSomewhere) return [];
  for (const sentence of all) {
    const figures = dollarFiguresIn(sentence);
    if (figures.length < 2) continue;
    const parts: AmountPart[] = [];
    for (const [i, figure] of figures.entries()) {
      const before = sentence.slice(i ? figures[i - 1].index + figures[i - 1].text.length : 0, figure.index);
      // The words just before "for": the last clause, after the last comma, semicolon or "and" ("... 2026 and invoice 1052 for").
      if (!/\s+for\s*$/i.test(before)) break;
      const what = before.replace(/\s+for\s*$/i, "").split(/[,;]|\band\b/i).at(-1)?.trim() ?? "";
      if (!what) break;
      parts.push({ amount: figure.value, figure: figureText(figure.text), words: `for ${what}` });
    }
    if (parts.length === figures.length && addsUp(parts)) return parts;
  }
  return [];
}
