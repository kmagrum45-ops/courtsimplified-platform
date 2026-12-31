/**
 * THE CASE PAGE'S FACT LINES, ONE FUNCTION (review of 28 Dec 2026: the box map's count of "lines shown twice on one page" was
 * its own copy's, not the page's). Which fact lines "What we have so far" draws (the Overview, and the printed Case file tab),
 * each line's labels and words, which held extra lines are drawn on their own and which join another line, and the group each
 * goes under. CaseFilePanel.tsx draws these rows and nothing else; the free checks read the same rows as text
 * (caseFilePanelText), so a line the page draws once is counted once.
 *
 * Until then the panel worked this out inline, and the check built the page from reviewLines and heldExtraLines, which both
 * hold the person's answers: every answer with no slot of its own ("Court office you will file at", "What was paid", "Charged
 * more than the estimate") was counted twice.
 *
 * Restates the person's own answers; states no law. Pure.
 */
import { formatForPerson } from "../dates";
import { askedBesidesMoneyOf, moneyFoldsOf, type AskedBesidesMoney } from "./moneyOnce";
import { amountBreakdownOf, AMOUNT_AGAINST_LABEL, amountWordsOf, claimsOf, type AmountPart } from "./amounts";
import { factLabel } from "../copy/factLabels";
import { claimKindOf, conferenceKind, courtDateIsConference, isUnsureAnswer, slotText, type CaseFile, type SlotFact } from "./caseFile";
import { otherPartyOf } from "./otherParty";
import { sideLabelOf, sideWordOf } from "./side";
// By its full path, as heldAnswer.ts does: what is listed, and what says "Not answered yet", is decided by the one function
// (test:askers-fact-status; the panel is a screen of this asker).
import { factStatus } from "@/src/lib/case-system/caseFile/factStatus";
import { stepWordsWithoutDates } from "../stage-map/timeRanOut";
import { findStage } from "../stage-map/stageMap";
import { inWords, optionWords } from "../copy/rawKeys";
import { caseFileKindWords, heldExtraLines, listedSlotFacts, storyLines, type HeldExtraLine, type StoryLine } from "./storyLines";
import { LABELS_TOGETHER, MONEY_ASKED_FOR, NOT_KNOWN_YET, TOGETHER_GROUPS, type TogetherGroup } from "../copy/flowCopy";
import { caseFileGroupOf } from "../flow/reviewLines";
import { sameSentence, togetherBySentence } from "../flow/oncePerScreen";
import { asLine } from "./asLine";

const COURT: Record<string, string> = { "small-claims": "Small Claims Court", civil: "Superior Court of Justice", family: "Family court" };
const BROAD: Record<string, string> = { "starting-case": "Starting a case", responding: "Served and responding", "already-started": "The case has started" };

/**
 * Whether the Case file's stage row shows the step the header and the next-step card stand on (caseStep.ts stepOfCase,
 * marked "suggested") instead of the stage slot's own words: when the slot is not answered, or holds only page 1's broad
 * answer ("starting-case", "responding", "already-started"), and a step is known. Found 2 of Lane B's regression of 30 Dec
 * 2026 (L-1, M-1, T5): the first page after confirming said "Where the case is: Starting a case" under a header saying
 * "Where you are: Starting your claim, not filed yet"; every later page said the step. One value on every page.
 */
export function stageRowShowsStep(slot: { state: string; value?: unknown }, step: string | null | undefined): boolean {
  if (!step || !findStage(step)) return false;
  return slot.state !== "answered" || (typeof slot.value === "string" && Object.hasOwn(BROAD, slot.value));
}

/** A rough time the person gave for a day ("July 2026"): kept and shown, the day still to add. */
export const roughTime = (value: unknown) => typeof value === "string" && Boolean(value.trim()) && !isUnsureAnswer(value);

/** A slot's words as the case page shows them. */
export function shownValue(fact: SlotFact, file: CaseFile, stageLine?: (stepId: string) => string | null): string {
  const slot = file[fact];
  // The other side, from the parties record: each party its own name, never two merged into one (rule 2).
  if (fact === "otherParty") {
    const other = otherPartyOf(file);
    if (other.held) return other.words;
  }
  // What is filed, by name, where the person said (case 16: "the filed application and answer").
  if (fact === "filed" && slot.state === "answered" && slot.value === true && file.documents?.length) return `Yes: ${inWords(file.documents)}`;
  if (slot.state === "answered" && typeof slot.value === "string") {
    if (fact === "court") return COURT[slot.value] ?? slot.value;
    if (fact === "side") return sideLabelOf(sideWordOf(slot.value), file.area) || slot.value.replace(/-/g, " ");
    // The step picked, by its own title ("Case conference scheduled"), never its code.
    // A step whose time to defend or answer is counted is said in its dates, from the same days the page's deadlines are
    // counted from (stepDeadlines.ts caseStageLine, given by the page; decision 2, 4 Dec 2026: story 17's case page said
    // "time to defend still running" beside "served November 2, 2026").
    if (fact === "stage") return stageLine?.(slot.value) ?? findStage(slot.value)?.title ?? BROAD[slot.value] ?? optionWords(slot.value) ?? slot.value.replace(/-/g, " ");
    if (optionWords(slot.value) && fact !== "claimKind") return optionWords(slot.value)!;
  }
  // The kind of claim in the words every screen shows for it (caseFile.ts claimKindOf, site owner 29 Oct).
  // A confirmed kind by the name the person picked (storyLines.ts caseFileKindWords, site owner 28 Nov 2026); else as before.
  if (fact === "claimKind" && slot.state === "answered") return slot.confirmed && typeof slot.value === "string" ? caseFileKindWords(file) : claimKindOf(file, inWords).words ?? "";
  // A list of choices ("decision-making-responsibility, parenting-time" on case 14): each in its words.
  if (slot.state === "answered" && Array.isArray(slot.value)) return inWords(slot.value.filter((item) => item !== "not-sure"));
  // The person being sued's amount: "$3,200 claimed against you" (amounts.ts amountWordsOf; item 5 (c) of 27 Dec 2026).
  if (fact === "amount") return amountWordsOf(file, slotText(slot, (iso) => formatForPerson(iso)));
  return slotText(slot, (iso) => formatForPerson(iso));
}

/** One fact line: the slots holding one sentence share it, with every label beside it. */
export type PanelFactRow = {
  kind: "fact"; group: TogetherGroup; key: string;
  /** The line's first fact, and every fact on it. */
  fact: SlotFact; facts: SlotFact[];
  /** The labels drawn, in order (the slots', a folded "What you want", joined extra lines', joined story lines'). */
  labels: string[];
  /** The same labels with each slot by its id (the free checks' keys). */
  keys: string[];
  /** Said "not sure", no rough time given: the quiet line. */
  notKnown: boolean;
  /** The line's words (empty for the quiet line). */
  words: string;
  parts: AmountPart[]; asked: AskedBesidesMoney[];
};
export type PanelAgainstRow = { kind: "against"; group: TogetherGroup; key: string; labels: string[]; keys: string[]; words: string; claim: NonNullable<ReturnType<typeof claimsOf>["against"]> };
export type PanelExtraRow = { kind: "extra"; group: TogetherGroup; key: string; line: HeldExtraLine; labels: string[]; keys: string[] };
export type PanelStoryRow = { kind: "story"; group: TogetherGroup; key: string; line: StoryLine; labels: string[]; keys: string[] };
export type PanelRow = PanelFactRow | PanelAgainstRow | PanelExtraRow | PanelStoryRow;

export type CaseFilePanelLines = {
  /** The rows, in the order made; drawn by group in page 2's order (inGroupOrder). */
  rows: PanelRow[];
  /** The listed slot facts after the folds (the panel's "lines"). */
  lines: SlotFact[];
  extras: HeldExtraLine[];
  fromStory: StoryLine[];
  wantsFolded: boolean;
};

/**
 * The case page's lines. `court` is the case's court ("small-claims" lists the record only: its story facts are already in the
 * record from the checked reading, flowCaseFile.ts; Civil and Family keep the story lines until they move to the same record).
 */
export function caseFilePanelLines(file: CaseFile, court?: string | null, stageLine?: (stepId: string) => string | null): CaseFilePanelLines {
  const fromStory = court === "small-claims" ? [] : storyLines(file.storyText ?? "", file, file.side.state === "answered" && file.side.value === "responding");
  // A fact answered "not sure" that the story gives is listed once, in the story's words (from your story).
  const toldInStory = new Set<string>(fromStory.map((line) => (line.fact === "amountAgainst" ? "amount" : line.fact)));
  // Which facts are listed, and which say "Not answered yet", from the one function (caseFile/factStatus.ts): known or offered
  // from the story is listed with its value; settled ("I'm not sure" confirmed) is the quiet line; one still to ask is not
  // listed (an unconfirmed "not sure" was shown as settled: Chrome milestone pass 2, S1 case page).
  const status = (fact: SlotFact) => factStatus(file, fact);
  // The conference is the next court date: one day is listed once (26 Oct re-test, case 16 showed it twice).
  const listedFacts = listedSlotFacts(file, toldInStory, (fact) => Boolean(shownValue(fact, file, stageLine)), courtDateIsConference(file));
  // "What you want" folds into the amount's line when its figures are the amount and the claim's parts, as on page 2
  // (caseFile/moneyOnce.ts; the owner's live test of T5, 24 Dec 2026, item 4); the parts are drawn under the amount.
  const wantsFolded = moneyFoldsOf(file).get("wants") === "amount" && listedFacts.includes("amount");
  const lines = wantsFolded ? listedFacts.filter((fact) => fact !== "wants") : listedFacts;
  const amountParts = amountBreakdownOf(file);
  // What "What you want" asks for besides the money, under the amount when it is folded there (fix 2 of 25 Dec 2026).
  const amountAsked = wantsFolded ? askedBesidesMoneyOf(file) : [];
  // What the case holds with no slot of its own (what was paid, what was tried, the person's own details).
  const extras = heldExtraLines(file);
  // Each story sentence once on the page (rule (f), as page 2's togetherBySentence does): facts holding the same sentence
  // share one line with all their labels, and a story line whose sentence is already shown adds its label there (live run
  // of 3 Dec 2026: "Evidence you have" and "What was agreed" both held one story sentence; so did "What was agreed" and
  // "The claim against you").
  const claims = claimsOf(file);
  const groups = togetherBySentence(lines, (fact) => (status(fact) === "settled" && file[fact].state === "unsure" ? "" : shownValue(fact, file, stageLine)));
  const groupOf = new Map<string, SlotFact[]>();
  for (const group of groups) { const key = sameSentence(shownValue(group[0], file, stageLine)); if (key && group.length) groupOf.set(key, group); }
  const storyJoined = new Map<string, string[]>();
  const storyShown = fromStory.filter((line) => {
    const group = groupOf.get(sameSentence(line.value));
    if (!group) return true;
    storyJoined.set(group[0], [...(storyJoined.get(group[0]) ?? []), line.label]);
    return false;
  });
  const rows: PanelRow[] = [];
  for (const group of groups) {
    const fact = group[0];
    const slot = file[fact];
    const slotLabels = group.map((each) => (each === "conferenceDate" ? conferenceKind(file[each]) : null) ?? factLabel(each, file));
    const folded = wantsFolded && group.includes("amount");
    const joined = [...extras.filter((line) => line.joinedTo && group.includes(line.joinedTo)).map((line) => line.label), ...(storyJoined.get(fact) ?? [])];
    const notKnown = status(fact) === "settled" && slot.state === "unsure" && !roughTime(slot.value);
    rows.push({
      kind: "fact", group: caseFileGroupOf(fact, file), key: `fact:${fact}`, fact, facts: group,
      labels: [...slotLabels, ...(folded ? [factLabel("wants", file)] : []), ...joined],
      keys: [...group, ...(folded ? ["wants"] : []), ...joined],
      notKnown, words: notKnown ? "" : asLine(shownValue(fact, file, stageLine)),
      parts: group.includes("amount") ? amountParts : [], asked: group.includes("amount") ? amountAsked : [],
    });
  }
  // The claim against the person, beside their own amount (caseFile/amounts.ts): both held, both shown.
  if (claims.against) rows.push({ kind: "against", group: "money", key: "claim-against", labels: [AMOUNT_AGAINST_LABEL], keys: [AMOUNT_AGAINST_LABEL], words: claims.against.value, claim: claims.against });
  // A held extra line is drawn on its own unless it is drawn with another (moneyOnce.ts) or joined to a listed slot.
  for (const line of extras) {
    if (line.fact === "claimAgainst" || line.shownWith || (line.joinedTo && lines.includes(line.joinedTo))) continue;
    const labels = [line.label, ...extras.filter((each) => each.shownWith === line.fact).map((each) => each.label)];
    rows.push({ kind: "extra", group: caseFileGroupOf(line.fact, file), key: `extra:${line.fact}`, line, labels, keys: labels });
  }
  for (const line of storyShown) rows.push({ kind: "story", group: caseFileGroupOf(line.fact, file), key: `story:${line.fact}`, line, labels: [line.label], keys: [line.label] });
  return { rows, lines, extras, fromStory, wantsFolded };
}

/** Rows in page 2's group order (TOGETHER_GROUPS); within a group they keep the order they had. */
export function inGroupOrder<Row extends { group: TogetherGroup }>(rows: readonly Row[]): Row[] {
  return TOGETHER_GROUPS.flatMap((group) => rows.filter((row) => row.group === group.id));
}

/**
 * The case page's lines as text, one per drawn line, in the page's order: "<labels>: <words>", a claim's parts and what is
 * asked for besides the money each on its own line under the amount. With `byKey`, each slot is named by its id (the free
 * checks' keys). The step line with no step chosen, the suggestion at the top, the address line and the deadlines are drawn
 * by the page itself from their own owners and are not here.
 */
export function caseFilePanelText(file: CaseFile, court?: string | null, options: { byKey?: boolean; stageLine?: (stepId: string) => string | null; step?: string | null } = {}): string[] {
  const { rows } = caseFilePanelLines(file, court, options.stageLine);
  return inGroupOrder(rows).flatMap((row) => {
    const labels = (options.byKey ? row.keys : row.labels).join(options.byKey ? " · " : LABELS_TOGETHER);
    if (row.kind === "fact") {
      const step = row.fact === "stage" && file.stage.state !== "answered" && options.step && findStage(options.step) ? options.stageLine?.(options.step) ?? stepWordsWithoutDates(options.step) ?? findStage(options.step)!.title : null;
      const words = step ?? (row.notKnown ? `${NOT_KNOWN_YET}.` : row.words);
      return [`${labels}: ${words}`, ...row.parts.map((part) => `  part: ${part.figure} ${part.words}`), ...row.asked.map((each) => `  ${MONEY_ASKED_FOR[each]}`)];
    }
    if (row.kind === "against") return [`${labels}: ${row.words}`];
    if (row.kind === "extra") return [`${labels}: ${row.line.value}`];
    return [`${labels}: ${asLine(row.line.value)}`];
  });
}
