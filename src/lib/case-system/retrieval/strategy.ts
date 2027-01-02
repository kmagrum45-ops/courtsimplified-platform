/**
 * Case strategy (2026-10-08, site owner): the person's matter looked at from
 * every seat in the courtroom — their own counsel, the other side's counsel,
 * and the judge — plus the procedural tools and timing. Plan: docs/STRATEGY_PLAN.md.
 *
 * BEHIND ITS OWN SWITCH (strategyEnabled, phaseScope.ts: the strategy switch in
 * policy/switches.ts), to be off for real users until the Law Society's A2I
 * approval covers it ("everyone" while building and testing, 11 Dec 2026).
 *
 * NEVER GRADES THE CASE. It never says how strong a case is or how likely it is
 * to succeed, in any wording (site owner, 2026-10-08: "It should never tell
 * someone how strong the case is"). Each seat is a checked answer
 * (checkedAnswer.ts): every statement is proven word for word against the
 * official text, and any statement that predicts or grades the case is refused
 * by the same code check every answer passes. What the other side can raise is
 * stated as what the LAW makes available to them, with the law that answers
 * it, never as a prediction of what they will do or how a judge will see it.
 */

import { sideWordsOf } from "../caseFile/sideWords";
import { bringsTheCase, respondingFromRecord, type CaseFile } from "../caseFile/caseFile";
import { answersRuleOut } from "../caseFile/cpaQuestions";
import { consumerOwnsPointAsPersonSuing } from "../caseFile/estimateExceeded";
import { conditionFor } from "../applicability/itemApplies";
import { confirmedKind } from "../applicability/catalogueConditions";
import { libraryMatterType } from "../../content-library/claimLibrary";
import type { ClaimType } from "../intake/claimTypes";
import { claimTypeForSide } from "../intake/roleView";
import { isMapOwnedInstruction } from "../procedureOwnership";
import { ANSWER_TIME_MS, checkedAnswer, checkedAnswerView, overlap, type AnswerStatement, type CheckedAnswer, type CheckedAnswerInput } from "./checkedAnswer";
import { corpusSourceIdsOf, loadCorpusIndex, type LoadedIndex } from "./corpusIndex";
import type { CheckedAnswerView } from "../intelligence/intelligenceTypes";
import { ownCourtSource, type RetrievalCourt } from "./storyRetrieval";

export type StrategySeat = "prove" | "other-side" | "judge" | "procedure";

/**
 * `file`: the saved case's file (the route reads it the way every screen does: caseFileOfMaster), for its confirmed kind and
 * the person's own answers. Without it the case has no kind of its own, so only the court's own procedure may be cited.
 */
export type StrategyInput = { story: string; courtPath: RetrievalCourt; side: "plaintiff" | "defendant"; facts?: string; file?: CaseFile | null };

/** `toStepCard`: how many checked statements were left to the step card (the person's own step, form or deadline: s. 2a). */
export type StrategySection = { seat: StrategySeat; title: string; answer: CheckedAnswerView; toStepCard?: number };

const NO_GRADING =
  "State the law and apply it to the facts. Never say or suggest how strong the case is, how likely it is to succeed, or what a judge will think or decide.";

/** The four seats, each asked as its own question about the person's matter. */
export function strategyQuestions(side: "plaintiff" | "defendant", courtPath?: RetrievalCourt): { seat: StrategySeat; title: string; question: string }[] {
  // Family's own words (Jason, 2026-10-24): an applicant and a respondent, never a plaintiff or a defendant.
  const family = courtPath === "family";
  const family_ = sideWordsOf("family");
  const mine = family
    ? side === "plaintiff" ? `the ${family_.starts.toLowerCase()}` : `the ${family_.responds.toLowerCase()}`
    : side === "plaintiff" ? "the person bringing this case" : "the person responding to this case";
  const theirs = family
    ? side === "plaintiff" ? `the ${family_.responds.toLowerCase()}` : `the ${family_.starts.toLowerCase()}`
    : side === "plaintiff" ? "the person being sued or responding" : "the person who brought the case";
  const example = family ? "The law gives a respondent ..." : "The law gives a defendant the defence of ... (section)";
  return [
    {
      seat: "prove",
      title: "What has to be proven, and with what",
      question:
        `I am ${mine}. For each thing that has to be proven in this matter, by me or by the other side, say what the law requires, who has to prove it and to what standard, and what kind of evidence shows it. ${NO_GRADING}`,
    },
    {
      seat: "other-side",
      title: "What the law gives the other side, and the answer to each",
      question:
        `For ${theirs}: which defences, objections and procedural steps does the law make available to them in this kind of matter, and for each, what law or evidence answers it? State each as what the law provides ("${example}"), never as a prediction of what they will do.${family ? " This is a family case: say applicant and respondent, never plaintiff or defendant." : ""} ${NO_GRADING}`,
    },
    {
      seat: "judge",
      title: "What the court must decide",
      question:
        `In order, what are the questions a court must decide in this matter, and for each, what legal test applies and who carries the burden of proof? State them as what the law requires the court to decide. ${NO_GRADING}`,
    },
    {
      seat: "procedure",
      title: "Steps, tools and timing",
      question:
        // The next step, its form and deadline are shown from the stage map
        // (CLAUDE.md s. 2a, 2026-10-14), so this seat covers the tools only.
        `What procedural tools does the law give me in this kind of matter (motions, offers to settle and their cost consequences, ways to get documents or evidence from the other side), and what does each require? Do not list my next step, its form or its deadline: the site shows those separately from the court's checked step map. ${NO_GRADING}`,
    },
  ];
}

/** `index`: the corpus whose sources the catalogue's links are matched to (default: the one the checked answers read). */
export type StrategyDeps = { answer?: (input: CheckedAnswerInput, deps: { timeoutMs: number }) => Promise<CheckedAnswer>; timeoutMs?: number; index?: Pick<LoadedIndex, "meta"> | null };

/**
 * THE CASE'S OWN KINDS: the kind the person confirmed (applicability/catalogueConditions.ts confirmedKind, any court's, from
 * the one library list) and, where the person being sued reads it through another kind (roleView.ts claimTypeForSide), that
 * one too, by the side the case file holds (caseFile.ts respondingFromRecord, the one reader). None while no kind is confirmed.
 */
export function caseKindsOf(file: CaseFile | null | undefined): ClaimType[] {
  const id = confirmedKind(file ?? null);
  const type = id ? libraryMatterType(id) : null;
  if (!type) return [];
  const view = claimTypeForSide(type, respondingFromRecord(file));
  return view.id === type.id ? [type] : [type, view];
}

/** Every link a kind's catalogue entries cite: each element's, consideration's and note's sourceUrl and alsoCites. */
const kindLinks = (type: ClaimType): string[] =>
  [...type.plaintiffElements, ...type.defendantConsiderations, ...type.proceduralNotes].flatMap((item) => [item.sourceUrl, ...(item.alsoCites ?? []).map((ref) => ref.sourceUrl)]).filter(Boolean);

/** The indexed source a statement's source is a passage of (`corpus:<source>:<n>`, `library:<source>:<pinpoint>`). */
const sourceIdOf = (source: { passageId: string }): string => source.passageId.split(":")[1] ?? "";

/**
 * WHAT A STRATEGY MAY CITE (site owner, 1 Jan 2027, after reg7, item 3: "TMS Lighting 2014 ONCA 1 is a real nuisance case,
 * but S3's kind is negligence-only: a strategy cites only authorities of the case's own confirmed claim/kind sources"). A
 * source is the case's own when its kind's catalogue cites it, or when it is the court's own procedure (its rule book, guides
 * and fees: storyRetrieval.ts ownCourtSource). reg7's S3 (sc-defence-sued-over-a-fallen-tree) cited TMS Lighting v. KJS
 * Transport, which no kind in the library cites. Pure.
 */
export function strategySources(kinds: readonly ClaimType[], court: RetrievalCourt, index: Pick<LoadedIndex, "meta"> | null): (sourceId: string) => boolean {
  const own = index ? corpusSourceIdsOf(index, kinds.flatMap(kindLinks)) : new Set<string>();
  return (sourceId) => own.has(sourceId) || ownCourtSource(court, sourceId);
}

/** The sections a text names ("s. 10(1)", "s. 10 (2)": "10"). */
const sectionsNamed = (text: string): Set<string> => new Set([...text.matchAll(/\bs\.\s*(\d+(?:\.\d+)?)/g)].map((match) => match[1]));

/**
 * THE CONSUMER'S OWN POINT, IN THE STRATEGY (R70; site owner, 1 Jan 2027, after reg7, item 1: "CPA s. 10 estimate rule is the
 * consumer's own point when she sues (M-1): under her side in the strategy, never 'What the law gives the other side'"). Whose
 * point it is stays estimateExceeded.ts consumerOwnsPointAsPersonSuing's (B7), for the person bringing the kind; a statement is that
 * point when it cites the point's own source at a section the point's own words name (the s. 10 item: the Consumer
 * Protection Act, 2002, s. 10). Pure.
 */
function ownPointTest(kinds: readonly ClaimType[], file: CaseFile | null | undefined, index: Pick<LoadedIndex, "meta"> | null): (statement: AnswerStatement) => boolean {
  // The person bringing the case, as the case file holds it (caseFile.ts bringsTheCase, the one reader).
  if (!file?.side || !bringsTheCase(file) || !index) return () => false;
  const points = kinds.flatMap((type) =>
    type.defendantConsiderations
      .filter((item) => consumerOwnsPointAsPersonSuing(type.id, conditionFor(type.id, "consideration", item.id)))
      .map((item) => ({ sources: corpusSourceIdsOf(index, [item.sourceUrl, ...(item.alsoCites ?? []).map((ref) => ref.sourceUrl)]), sections: sectionsNamed(item.plainExplanation) })),
  );
  return (statement) =>
    statement.sources.some((source) => {
      const cited = [...source.citation.matchAll(/\bs\.\s*(\d+(?:\.\d+)?)/g)].pop()?.[1];
      return Boolean(cited) && points.some((point) => point.sources.has(sourceIdOf(source)) && point.sections.has(cited!));
    });
}

/**
 * All four seats, side by side, each a thorough checked answer. Never throws:
 * a seat that cannot be answered comes back "unavailable", and the page says so.
 */
/**
 * A statement without the list number or counting word it was written with ("2. ", "(b) ", "iii) ", "Second, ", "Finally, "):
 * never a section number ("s. 10"). Each statement is checked and shown on its own, and one left unconfirmed or to the step
 * card leaves a gap, so a count carried over from the model's list means nothing on the page (R47 and R95, regression run
 * reg7 of 1 Jan 2027: S3's "What the court must decide" showed "Second, the court must decide …" and "Fourth, …" with no
 * First or Third). The rest of the checked words are unchanged; where a counting word is left off, the next letter is made
 * a capital.
 */
const LIST_NUMBER = /^\s*(?:\(?(?:\d{1,2}|[a-h]|i{1,3}|iv|v)[.)])\s+/i;
const COUNTING_WORD = /^(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|firstly|secondly|thirdly|fourthly|fifthly|finally|lastly)\s*,\s+/i;
export const withoutListNumber = (text: string): string => {
  const numberless = text.replace(LIST_NUMBER, "").trim();
  const left = numberless.replace(COUNTING_WORD, "");
  return left === numberless ? left : left.charAt(0).toUpperCase() + left.slice(1);
};

/**
 * EACH POINT ONCE ACROSS THE STRATEGY (the owner's R47 "no repeated question" and R95 "repeats no question"; the regression
 * runs of 30 Dec 2026: L-1 gave the limitation period four times, S3 causation five times, and T5 each "What the court must
 * decide" point twice, as a question and as "The court must decide whether ..."). The parts, in order, are each their own
 * checked answer, whose own de-duplication (checkedAnswer.ts, overlap 0.6) never sees another part, and the runs' repeats
 * overlap 0.21 to 0.57. A statement that cites a source an earlier kept statement cites, and shares at least SAME_POINT_CITED
 * of its words with it, makes the same point and is left out; the first one stays. Measured on the runs' own text: 0.28 keeps
 * L-1's evidence and cancellation-refund statements (0.25) and T5's mitigation and contributory-negligence ones (0.27), which
 * share a source but make different points. Nothing is added or reworded. Pure.
 *
 * A source is the same when the citation is, or when it is the same passage of the law cited at another subsection (the
 * jurisdiction repeat, site owner, 1 Jan 2027, after reg7, item 6): each statement's citation is narrowed to the subsections
 * its own quote is in (citationCheck.ts citationForQuote), so the court's monetary limit said in "What the court must decide"
 * from O. Reg. 626/00, s. 1 (1) and again in "Steps, tools and timing" from s. 1 (2) (one passage) shared no citation, and
 * both were kept though they overlap 0.32 to 0.45.
 */
const SAME_POINT_CITED = 0.28;
export function withoutRepeatedPoints<T extends { text: string; sources: { citation: string; passageId?: string }[] }>(parts: readonly (readonly T[])[]): T[][] {
  const kept: T[] = [];
  return parts.map((part) =>
    part.filter((statement) => {
      const cites = new Set(statement.sources.map((source) => source.citation));
      const passages = new Set(statement.sources.map((source) => source.passageId).filter(Boolean));
      const sameSource = (source: { citation: string; passageId?: string }) => cites.has(source.citation) || (Boolean(source.passageId) && passages.has(source.passageId));
      const same = kept.some((earlier) => earlier.sources.some(sameSource) && overlap(earlier.text, statement.text) >= SAME_POINT_CITED);
      if (!same) kept.push(statement);
      return !same;
    }),
  );
}

export async function buildStrategy(input: StrategyInput, deps: StrategyDeps = {}): Promise<{ sections: StrategySection[]; missingLaw: string[] }> {
  const answer = deps.answer ?? ((question, options) => checkedAnswer(question, options));
  const timeoutMs = deps.timeoutMs ?? ANSWER_TIME_MS;
  const seats = strategyQuestions(input.side, input.courtPath);
  const index = deps.index === undefined ? loadCorpusIndex() : deps.index;
  const kinds = caseKindsOf(input.file);
  const citable = strategySources(kinds, input.courtPath, index);
  const ownPoint = ownPointTest(kinds, input.file, index);
  const answers = await Promise.all(
    seats.map((seat) =>
      answer({ question: seat.question, story: input.story, facts: input.facts, courtPath: input.courtPath, side: input.side }, { timeoutMs }).catch(
        (): CheckedAnswer => ({ status: "unavailable", statements: [], notConfirmed: [], declinedToJudge: false, missingLaw: [] }),
      ),
    ),
  );
  const parts = seats.map((seat, i) => {
    const own = answers[i].statements.filter((statement) => !isMapOwnedInstruction(statement.text));
    // No stray numbers and no question asked back (item H): a statement's own list number ("3. The defendant may ...")
    // is left off, since the page numbers nothing by itself and a statement left to the step card leaves a gap; a
    // "statement" that is only a question (the part's question said back) is not a statement. The checked words and
    // their sources are otherwise unchanged.
    const kept = own
      .map((statement) => ({ ...statement, text: withoutListNumber(statement.text) }))
      .filter((statement) => statement.text && !/\?\s*$/.test(statement.text))
      // The case's own sources only (item 3), and nothing the person's own answers rule out (R71/R88: after "No" to the
      // letter question, no cancellation or refund-after-cancellation point; cpaQuestions.ts answersRuleOut, the one test).
      .filter((statement) => statement.sources.every((source) => citable(sourceIdOf(source))) && !answersRuleOut(input.file, statement.text));
    return { kept, toStepCard: answers[i].statements.length - own.length };
  });
  // The consumer's own s. 10 point, when she is the one suing, is hers to prove, never the other side's (R70).
  const proveAt = seats.findIndex((seat) => seat.seat === "prove");
  const otherAt = seats.findIndex((seat) => seat.seat === "other-side");
  const hers = parts[otherAt].kept.filter(ownPoint);
  parts[otherAt].kept = parts[otherAt].kept.filter((statement) => !ownPoint(statement));
  parts[proveAt].kept = [...parts[proveAt].kept, ...hers];
  const once = withoutRepeatedPoints(parts.map((part) => part.kept));
  return {
    // The next step, its form and deadline are the stage map's (CLAUDE.md s. 2a);
    // a statement naming the person's own step, form or response period is
    // left to the step panel.
    // Every seat is returned, answered or not, so the page shows each part or says plainly why it is empty (the owner's
    // Chrome test of 28 Dec 2026, item H: S3's "Steps, tools and timing" was missing).
    sections: seats.map((seat, i) => {
      const toStepCard = parts[i].toStepCard;
      // A part that holds a point moved to it (R70) shows it, though its own answer confirmed nothing.
      const status = once[i].length && (answers[i].status === "unavailable" || answers[i].status === "not-confirmed") ? "answered" : answers[i].status;
      return { seat: seat.seat, title: seat.title, answer: checkedAnswerView({ ...answers[i], status, statements: once[i] }), ...(toStepCard ? { toStepCard } : {}) };
    }),
    missingLaw: [...new Set(answers.flatMap((item) => item.missingLaw))],
  };
}
