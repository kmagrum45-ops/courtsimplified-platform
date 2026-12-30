"use client";

/**
 * PAGE 1'S QUESTIONS (site owner, 1 Dec 2026: the Small Claims flow is two pages). Under the story, once it is read (where
 * the person is is asked above the story, on the same page, so the story is read knowing their side): the parties, and
 * every question still missing (missingFacts
 * "questions"), together, each with "I'm not sure". An answer saves as it is typed, through the one writer (caseWrite.ts
 * writeAnswer); there is no confirm per question and no "is this right?" step. A question that depends on an answer
 * appears in its place when the answer is given (a yes to a claim of their own shows its amount, what it is for and who it
 * is against), and a question answered on this visit stays where it was, with its answer, so nothing jumps away while the
 * person types.
 *
 * What the story states is held as soon as it is read (flow/storyAnswers.ts), so it is never asked here, and marked as the
 * story's, not yet the person's (site owner, 9 Dec 2026, replacing the 1 Dec rule that it was written as their answer):
 * page 2, "Your case, together", shows each one "from your story, not yet confirmed" with its quote and Change, and its one
 * "Yes, this is right" makes them the person's. Until then none fills a form box or counts a deadline. "Show me my case" confirms the case (the recovery's review then confirm
 * transitions) and opens page 2; it waits only for what Confirm itself requires (intakeReview.ts
 * remainingEssentialQuestions, each of which "I'm not sure" answers) and, after a yes to the person's own claim, the
 * questions that yes opens here, and says which. A failed save says what failed.
 * Each question has its own anchor (#q-<question id>), the address every "Add it" link on page 2 opens.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { useFlowRecord } from "./useFlowRecord";
import PartiesStep from "../../_components/PartiesStep";
import { OwnClaimPartyBoxes } from "./OwnClaimPartyBoxes";
import { CourtOfficeChoice } from "./CourtOfficeChoice";
import { CourtPaperSuggestions } from "./CourtPaperSuggestions";
import { SETTLEMENT_CONFERENCE_QUESTION } from "../../../src/lib/case-system/caseFile/conferenceNotice";
import { CLAIM_NUMBER_QUESTIONS } from "../../../src/lib/case-system/caseFile/claimNumber";
import { COURT_OFFICE_QUESTION, smallClaimsOfficeOf } from "../../../src/lib/case-system/caseFile/courtCity";
import { ownClaimPartyFromStory } from "../../../src/lib/case-system/parties/ownClaimParty";
import { OWN_CLAIM_AGAINST_OTHER, choosesOfficeToFile, contextOfFile } from "../../../src/lib/case-system/caseFile/factRegistry";
import { confirmedNow, failureWords, useIntakeReviewView } from "../../_components/IntakeRecovery";
import { writeAnswer, writeParties } from "../../_components/caseWrite";
import { partiesRecordOf, storyPartyOffersOf } from "../../../src/lib/case-system/parties/otherPartySuggestion";
import { withStoryPartiesHeld, type PartiesRecord } from "../../../src/lib/case-system/parties/parties";
import { WorkingButton } from "../../_components/Working";
import { afterPointer } from "../../_components/afterPointer";
import { KEEP_IN_VIEW_MS, keepInView, personMoves } from "../../_components/scrollFocus";
import { saveOpenEditsBeforeConfirm } from "../../_components/openEdits";
import { NOTHING_ASKED_HEADING } from "../../../src/lib/case-system/copy/askCopy";
import { FLOW_QUESTIONS, missingFacts } from "../../../src/lib/case-system/caseFile/missingFacts";
import { kindChoices, smallClaimsKinds } from "../../../src/lib/case-system/flow/storyStated";
import { QUESTION_BANK } from "../../../src/lib/case-system/intake/questionBank";
import { elementMapForKind } from "../../../src/lib/case-system/flow/elementMapForKind";
import { KIND_QUESTION, storyAnswers, storyHeldOf } from "../../../src/lib/case-system/flow/storyAnswers";
import { pageTwoHref, questionAnchor } from "../../../src/lib/case-system/flow/pageAddress";
import { OWN_CLAIM_ANSWER, ownClaimOf } from "../../../src/lib/case-system/results/scResults";
import { isAmountPartQuestion } from "../../../src/lib/case-system/caseFile/amounts";
/** The amount question, whose box and place a part question shares. */
const AMOUNT_QUESTION = "sc-amount-claimed";
import { inputRevision, remainingEssentialQuestions } from "../../../src/lib/case-system/intakeReview";
import { nextSituationQuestion, servedDayNote, situationFromRaw, SITUATION_FIELD, SITUATION_SECTION, withKnownCourt } from "../../../src/lib/case-system/situation/situation";
import { todayInOntario } from "../../../src/lib/case-system/dates";
import { situationWithHeld } from "../../../src/lib/case-system/caseFile/situationHeld";
import { FROM_YOUR_STORY } from "../../../src/lib/case-system/caseFile/storyOffers";
import { acknowledgementOfSections } from "../../../src/lib/case-system/understanding/acknowledgement";
import { caseFileOf, knownSideOf } from "../../../src/lib/case-system/caseFile/caseFile";
import { OFFER_CHOICES } from "../../../src/lib/case-system/copy/suggestionCopy";
import {
  ANSWER_SAVED, REVIEW_CHANGE, ANSWER_UNSURE_SAVED, ANSWER_UNSURE_SAVED_CHOICE, CASE_QUESTIONS_HEADING, CASE_QUESTIONS_INTRO, DATE_BOX_EXAMPLE, FLOW_YES_NO, KINDS_SHOW_ALL,
  COURT_OFFICE_TO_FILE, OWN_CLAIM_QUESTION, SAVE_FAILED, SHOW_MY_CASE, SHOW_MY_CASE_WAITS, SHOW_MY_CASE_WORKING, USE_STORY_WORDS,
} from "../../../src/lib/case-system/copy/flowCopy";
import { flowAnswerLabel, pageOneStoryLines } from "../../../src/lib/case-system/caseFile/flowAnswers";
import { storyNoteWithoutQuote } from "../../../src/lib/case-system/flow/storyNotes";
import { factLabel } from "../../../src/lib/case-system/copy/factLabels";
import { SLOT_FACTS, type SlotFact } from "../../../src/lib/case-system/caseFile/slotFacts";
import { factsOfQuestion } from "../../../src/lib/case-system/caseFile/factsOfQuestion";

const objectOf = (value: unknown): Record<string, string> => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, string>) : {});
const listOf = (value: unknown): string[] => (Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []);
/** How long after the last key an answer saves (a choice saves at once; leaving the box saves at once). */
const TYPING_PAUSE_MS = 700;
/** Where the own-claim question sits: just before its own facts. */
const ORDER = [...FLOW_QUESTIONS.flatMap((item) => (item.fact === "ownClaimAmount" ? [OWN_CLAIM_ANSWER, item.question] : [item.question, ...(item.bringing ? [item.bringing] : []), ...(item.responding ? [item.responding] : [])]))];
// A part of the claim named without a figure is asked right after the amount (amounts.ts amountPartQuestionsOf; item 1 of 29 Dec 2026).
const orderOf = (field: string) => { const id = isAmountPartQuestion(field) ? AMOUNT_QUESTION : field; const at = ORDER.indexOf(id); return (at < 0 ? ORDER.length : at) + (id === field ? 0 : 0.5); };
/** The situation, as a question label, for the button's "Still needed". */
const SITUATION_LABEL = "Where you are with this";
/** The questions a yes to "your own claim" opens (FLOW_QUESTIONS' ownClaim* facts). */
/** Whom the own claim is against (questionBank.ts); someone else or both opens the boxes for that party. */
const OWN_CLAIM_AGAINST_QUESTION = "sc-own-claim-against";
const OWN_CLAIM_QUESTIONS = new Set(FLOW_QUESTIONS.filter((item) => item.fact.startsWith("ownClaim")).map((item) => item.question));
/** A question answered from a drop-down (the kind, a yes or no, a list of choices), as the page draws it below. */
function choiceQuestion(field: string): boolean {
  const bank = QUESTION_BANK.find((question) => question.id === field);
  return field === KIND_QUESTION || bank?.answerType === "yes-no" || (bank?.answerType === "choice" && Boolean(bank.choices?.length));
}

/** How long page 1 waits for the box an address names to be drawn before it goes to the questions' heading instead. */
const LAND_WAIT_MS = 5_000;
// The box stays in view after it is reached, while what is drawn above it settles (scrollFocus.ts keepInView,
// KEEP_IN_VIEW_MS). Branch runs 50448531629 and 50448533552: the box was reached, then the page grew above it and it ended
// 1,600 px below the screen. The person's own scroll, touch, click or key ends it at once.

export function CaseQuestions() {
  const { record, recovery } = useFlowRecord();
  const view = useIntakeReviewView();
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  // A served day after today is not kept, and says why (item 12, kept when the question moved here: situation.ts servedDayNote).
  const [dayNotes, setDayNotes] = useState<Record<string, string>>({});
  // The drop-downs reopened with Change (a chosen answer shows once, in full, until then).
  const [changing, setChanging] = useState<Set<string>>(new Set());
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const [showAllKinds, setShowAllKinds] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // When page 1 opens, its own top is brought to the top of the screen and the questions' heading takes the focus (the
  // owner's live test of T5 on d44bf9b7, 25 Dec 2026, item 2: "After 'Continue with Small Claims', scroll to the top of page
  // 1, so the user sees it opened"). Page 1 is drawn under the story box on the same page, so the window's top (item 9 of
  // 24 Dec 2026) showed the story, not page 1.
  const headingRef = useRef<HTMLHeadingElement>(null);
  const pageRef = useRef<HTMLElement>(null);
  // An address naming one box (#q-<question>: page 2's "Change" and "Add it", the case page's "Change" for a party) lands on
  // that box once it is drawn, never the heading above it (owner, round of 18 Dec 2026, E2: T1's "Change" on "Their address"
  // jumped to the top of page 1). The browser's own jump comes before the boxes are drawn, and the heading took it over.
  useEffect(() => {
    const anchor = window.location.hash.slice(1);
    const startedAt = Date.now();
    let timer: ReturnType<typeof setTimeout> | null = null;
    let stopKeeping: (() => void) | null = null;
    // The person moving the page themselves ends the keeping in view.
    const person = personMoves();
    // Kept in view while the page fills in (the owner's live tests of 27 Dec 2026, item 6: both opened partway down, because
    // what is drawn after the first scroll, such as the story's reading and the boxes it fills, moved page 1 down). Looked up
    // again each time: the box can be drawn anew as the page fills in. Page 1's own top when no box is named.
    const target = () => (anchor ? document.getElementById(anchor) : pageRef.current);
    const keep = () => { stopKeeping = keepInView(target, KEEP_IN_VIEW_MS, person.theirs); };
    const toHeading = () => {
      pageRef.current?.scrollIntoView({ block: "start", behavior: "auto" });
      headingRef.current?.focus({ preventScroll: true });
      keep();
    };
    if (!anchor) {
      toHeading();
      return () => {
        stopKeeping?.();
        person.stop();
      };
    }
    const land = () => {
      const box = document.getElementById(anchor);
      if (box) {
        box.scrollIntoView({ block: "start" });
        box.querySelector<HTMLElement>("input, textarea, select")?.focus({ preventScroll: true });
        keep();
        return;
      }
      if (Date.now() - startedAt < LAND_WAIT_MS) timer = setTimeout(land, 100);
      else toHeading();
    };
    land();
    return () => {
      if (timer) clearTimeout(timer);
      stopKeeping?.();
      person.stop();
    };
  }, []);

  // What the story states, held once read (never asked below) and marked as the story's until the person confirms it on
  // page 2 (builder.storyHeld; site owner, 9 Dec 2026). Only keys not held are added: a typed or confirmed value stays.
  const fromStory = useMemo(() => {
    if (!recovery || !record) return { answers: {}, marks: {} };
    const answers = storyAnswers(record, objectOf(recovery.read("builder", "initialAnswers")));
    return { answers, marks: storyHeldOf(record, answers) };
  }, [recovery, record]);
  const fromStoryKey = JSON.stringify(fromStory);
  useEffect(() => {
    const { answers, marks } = JSON.parse(fromStoryKey) as { answers: Record<string, string>; marks: Record<string, unknown> };
    if (!recovery || !Object.keys(answers).length) return;
    writeAnswer(recovery, "builder", "storyHeld", { ...(objectOf(recovery.read("builder", "storyHeld")) as Record<string, unknown>), ...marks }, { touched: false });
    writeAnswer(recovery, "builder", "initialAnswers", { ...objectOf(recovery.read("builder", "initialAnswers")), ...answers });
  }, [recovery, fromStoryKey]);

  // The story's parties, each on its ONE entry from the first reading (the owner's top priority of 28 Dec 2026): the name and
  // every detail the story gives go on the entry, marked the story's until page 2's "Yes, this is right" (parties.ts
  // withStoryPartiesHeld, Party.fromStory), so a detail typed on page 1 goes on the same entry and every page shows it at once.
  // The same offers the Parties step, page 2 and the form boxes read (storyPartyOffersOf). Only what is new is written.
  const storyParties = useMemo(() => {
    if (!recovery || !record || !view) return "";
    const sections = view.checkpoint.sections as Record<string, unknown> | undefined;
    const parties = partiesRecordOf(record, sections);
    const held = withStoryPartiesHeld(parties, storyPartyOffersOf(record, sections, Boolean(recovery.ownerId), view.checkpoint.courtPath ?? record.area, parties), () => `p-${Math.random().toString(36).slice(2, 10)}`);
    return JSON.stringify(held) === JSON.stringify(parties) ? "" : JSON.stringify(held);
  }, [recovery, record, view]);
  useEffect(() => {
    if (!recovery || !storyParties) return;
    // Written to the record as it is NOW (as the Parties step and the case page write it: test:ui-faults), never the copy this
    // page was drawn with, so a detail typed meanwhile is never undone.
    const checkpoint = recovery.getReview()?.checkpoint;
    if (!checkpoint) return;
    const sections = checkpoint.sections as Record<string, unknown> | undefined;
    const now = caseFileOf(checkpoint, recovery.getSavedMaster() ?? undefined);
    const latest = () => partiesRecordOf(now, sections);
    const change = (current: PartiesRecord) => withStoryPartiesHeld(current, storyPartyOffersOf(now, sections, Boolean(recovery.ownerId), checkpoint.courtPath ?? now.area, current), () => `p-${Math.random().toString(36).slice(2, 10)}`);
    // A value that does not fit its box is left for the person to give (writeParties refuses the whole record): never a crash.
    try { writeParties(recovery, change(latest())); } catch { /* the Parties step asks it */ }
  }, [recovery, storyParties]);

  // The element map, built once the kind is known, and saved with the case (site owner, 27 Nov 2026, decision 1).
  const toSave = elementMapForKind(record);
  const toSaveKey = toSave ? JSON.stringify(toSave) : "";
  useEffect(() => {
    if (recovery && toSaveKey) writeAnswer(recovery, "flow", "elementStates", JSON.parse(toSaveKey));
  }, [recovery, toSaveKey]);

  // What Confirm itself requires (intakeReview.ts remainingEssentialQuestions): every one of them is on this page too, or
  // "Show me my case" would wait on a question the person cannot see (story 11 on the preview, 1 Dec 2026: the old Review's
  // Confirm failed the same way, "Review was not saved. Please retry.", for the Rebecca story; finding 1).
  const essentials = view && recovery ? remainingEssentialQuestions(view.checkpoint, recovery.getSavedMaster() ?? undefined) : [];
  // Every question still missing, and every question shown on this visit (it stays, with its answer, once answered).
  const missing = missingFacts(record, "questions");
  const ownClaim = ownClaimOf(record);
  // The someone else the story names, for the own claim's boxes (Part 3.7): the checked reading, signed in only, as the
  // Parties step reads the other side's address (otherPartySuggestion.ts readPartyDetails).
  const ownClaimFromStory = ownClaimPartyFromStory(record, view?.checkpoint.sections as Record<string, unknown> | undefined, Boolean(recovery?.ownerId));
  const missingIds = [...new Set([...missing.map((item) => item.field), ...(ownClaim === "ask" ? [OWN_CLAIM_ANSWER] : []), ...essentials.map((item) => item.id).filter((id) => QUESTION_BANK.some((question) => question.id === id))])];
  // A question keeps the words it was first shown with: once answered it leaves the missing list, and its bank wording (with
  // parts the page had left out) must not appear in its place (story 11 on the preview, 1 Dec 2026).
  const wordsRef = useRef<Record<string, string>>({});
  for (const item of missing) if (item.words && !wordsRef.current[item.field]) wordsRef.current[item.field] = item.words;
  for (const item of essentials) if (!wordsRef.current[item.id]) wordsRef.current[item.id] = item.label;
  // A question the person answered on this visit stays where it was, with its answer (nothing jumps away while they type).
  // Only theirs: a question the story's facts answered as the page opened was never theirs to answer, so it is not listed.
  const [touched, setTouched] = useState<string[]>([]);
  // And on every earlier visit: the list is kept with the case (flow.pageOneAnswered), so Back, Forward and a refresh show
  // each answered question again with its answer (Round 3, A2, live on 1a3ba7ab, 3 Dec 2026: the list was this visit's
  // memory only, so after a refresh an answered question was neither shown nor asked). Not an answer itself (touched:
  // false): it is saved with the answer written just after it.
  const answeredBefore = listOf(recovery?.read("flow", "pageOneAnswered"));
  const touch = (field: string) => {
    setTouched((old) => (old.includes(field) ? old : [...old, field]));
    const kept = listOf(recovery?.read("flow", "pageOneAnswered"));
    if (recovery && !kept.includes(field)) writeAnswer(recovery, "flow", "pageOneAnswered", [...kept, field], { touched: false });
  };
  const fields = [...new Set([...touched, ...answeredBefore, ...missingIds])].filter((id) => id === OWN_CLAIM_ANSWER ? ownClaim !== "not-theirs" : true).sort((a, b) => orderOf(a) - orderOf(b));

  const answers = objectOf(recovery?.read("builder", "initialAnswers"));
  const unknowns = listOf(recovery?.read("builder", "initialUnknowns"));
  const kinds = kindChoices(record, showAllKinds);

  const save = (field: string, words: string) => {
    if (!recovery) return;
    touch(field);
    clearTimeout(timers.current[field]);
    delete timers.current[field];
    const value = words.trim();
    if (!value) return;
    const dayNote = servedDayNote(field, value, todayInOntario());
    setDayNotes((old) => { const { [field]: _, ...rest } = old; void _; return dayNote ? { ...rest, [field]: dayNote } : rest; });
    if (dayNote) return;
    const held = objectOf(recovery.read("builder", "initialAnswers"));
    if (held[field] !== value) writeAnswer(recovery, "builder", "initialAnswers", { ...held, [field]: value });
    const unsure = listOf(recovery.read("builder", "initialUnknowns"));
    if (unsure.includes(field)) writeAnswer(recovery, "builder", "initialUnknowns", unsure.filter((id) => id !== field));
    setDrafts((old) => { const { [field]: _, ...rest } = old; void _; return rest; });
  };
  const type = (field: string, words: string, now = false) => {
    touch(field);
    setDrafts((old) => ({ ...old, [field]: words }));
    clearTimeout(timers.current[field]);
    if (now) save(field, words);
    else timers.current[field] = setTimeout(() => save(field, words), TYPING_PAUSE_MS);
  };
  const notSure = (field: string) => {
    if (!recovery) return;
    touch(field);
    clearTimeout(timers.current[field]);
    delete timers.current[field];
    setDrafts((old) => { const { [field]: _, ...rest } = old; void _; return rest; });
    const unsure = listOf(recovery.read("builder", "initialUnknowns"));
    if (!unsure.includes(field)) writeAnswer(recovery, "builder", "initialUnknowns", [...unsure, field]);
  };
  const flushTyping = () => { for (const field of Object.keys(timers.current)) save(field, drafts[field] ?? ""); };
  useEffect(() => () => { for (const timer of Object.values(timers.current)) clearTimeout(timer); }, []);

  // What "Show me my case" waits for: only what Confirm itself requires, each answered by "I'm not sure" too.
  const situation = withKnownCourt(situationFromRaw(recovery?.read(SITUATION_SECTION, SITUATION_FIELD)), "small-claims");
  const situationOpen = nextSituationQuestion(situationWithHeld(situation, record), "small-claims") !== null;
  // And the person being sued's own claim, once their yes opens its questions on this page (full review of 3 Dec 2026, I,
  // story 24: the button could be pressed with all three empty). Confirm leaves the own claim out (intakeReview.ts, written
  // when it was asked after Confirm); the questions its yes opens are the case file's own (missingFacts, the registry's
  // ownClaim* rules), each answered by "I'm not sure" too, like every other wait here.
  const ownClaimOpen = missing.filter((item) => OWN_CLAIM_QUESTIONS.has(item.field)).map((item) => ({ id: item.field, label: item.words ?? flowAnswerLabel(undefined, item.field) }));
  // Each named by its short label, the one page 2 shows for its fact ("When it happened"), never its whole question again:
  // the note sits under the questions, and repeating them made each read twice (live run of #646, 3 Dec 2026, rule (o)).
  const shortLabel = (item: { id: string; label: string }) => {
    if (item.id === "situation") return SITUATION_LABEL;
    const fact = factsOfQuestion(item.id)[0];
    const slotLabel = fact && (SLOT_FACTS as readonly string[]).includes(fact) ? factLabel(fact as SlotFact, record) : undefined;
    return slotLabel ?? flowAnswerLabel(fact, item.id, item.label);
  };
  const waits = [...(situationOpen ? [{ id: "situation", label: SITUATION_LABEL }] : []), ...essentials, ...ownClaimOpen].filter((item) => !(item.id in drafts)).map((item) => ({ ...item, label: shortLabel(item) }));

  const showMyCase = async () => {
    if (!recovery || !view) return;
    flushTyping();
    if (!saveOpenEditsBeforeConfirm(setError)) return;
    setBusy(true);
    setError("");
    try {
      await recovery.flush();
      const now = recovery.getReview();
      if (!confirmedNow(recovery)) {
        const revision = inputRevision(now.checkpoint);
        await recovery.transition("review", revision);
        await recovery.transition("confirm", revision);
      }
      window.location.assign(pageTwoHref({ caseId: recovery.getCaseId(), flowId: recovery.flowId }));
    } catch (problem) {
      // In plain words, through the store's one wording rule (failureWords), and saying what failed.
      setError(SAVE_FAILED(failureWords(problem instanceof Error ? problem.message : String(problem), Boolean(recovery.ownerId))));
      setBusy(false);
    }
  };

  const acknowledgement = view && record ? acknowledgementOfSections((view.checkpoint as { sections?: Record<string, unknown> }).sections, record.storyText ?? "", knownSideOf(record)) : null;
  const box = "mt-2 w-full rounded-xl border border-[#d8e6df] px-3 py-2";
  const storyLines = pageOneStoryLines(record);
  return (
    <section ref={pageRef} data-testid="case-questions" className="mt-6 scroll-mt-4 space-y-4">
      <h2 ref={headingRef} tabIndex={-1} data-testid="case-questions-heading" data-asks={fields.length ? "yes" : "no"} className="text-2xl font-bold text-[#10231f] outline-none">{fields.length ? CASE_QUESTIONS_HEADING : NOTHING_ASKED_HEADING}</h2>
      {/* The reading's acknowledgement of the story, once, at the top of the first page after the reading (site owner, 9 Dec
          2026): the site's own sentence with the saved reading's phrase, checked again against the story (understanding/acknowledgement.ts). */}
      {acknowledgement ? <p data-testid="case-questions-acknowledgement" className="text-[15px] leading-7 text-[#16302b]">{acknowledgement}</p> : null}
      {/* What the story already gave that this page would ask, each as a line with the approved words, the claim number first
          (the owner's retest of test B, 27 Dec 2026, item 3); confirmed on page 2 (flowAnswers.ts pageOneStoryLines). */}
      {storyLines.length ? (
        <dl data-testid="case-questions-story-lines" className="space-y-1 text-sm">
          {storyLines.map((line) => (
            <div key={line.fact} data-testid="case-questions-story-line" data-fact={line.fact}>
              <dt className="inline font-semibold">{line.label}:</dt> <dd className="inline">{line.words} <span className="text-[#4f685f]">{storyNoteWithoutQuote(record?.storyPendingAnswers?.[line.fact] ?? { quote: "" })}</span></dd>
            </div>
          ))}
        </dl>
      ) : null}
      {/* "Choose I'm not sure ..." only when something is asked (the owner's round of 25 Dec 2026, item 10). */}
      {fields.length ? <p data-testid="case-questions-intro" className="text-sm text-[#4d675f]">{CASE_QUESTIONS_INTRO}</p> : null}
      <div id="q-parties"><PartiesStep heading="The parties" storyInView confirmOnPageTwo /></div>
      <ol className="space-y-4">
        {fields.map((field) => {
          const item = missing.find((each) => each.field === field);
          const held = answers[field];
          const unsure = unknowns.includes(field) && held === undefined;
          const value = drafts[field] ?? held ?? "";
          const status = drafts[field] !== undefined ? null : held !== undefined ? <span data-testid={`answer-saved-${field}`} className="text-xs text-[#2f7d67]">{ANSWER_SAVED}</span> : unsure ? <span data-testid={`answer-unsure-${field}`} className="text-xs text-[#4d675f]">{choiceQuestion(field) ? ANSWER_UNSURE_SAVED_CHOICE : ANSWER_UNSURE_SAVED}</span> : null;
          const unsureButton = <button type="button" data-testid={`flow-unsure-${field}`} onClick={() => notSure(field)} className="mt-2 text-sm font-semibold text-[#2f7d67] underline">{OFFER_CHOICES.unsure}</button>;
          if (field === OWN_CLAIM_ANSWER) {
            const chosen = held ?? (unsure ? "unsure" : "");
            return (
              <li key={field} id={questionAnchor(field)} data-testid="flow-question" data-question-id={field} className="rounded-2xl border border-[#d8e6df] bg-white p-4">
                <p className="text-sm font-semibold text-[#16302b]">{OWN_CLAIM_QUESTION}</p>
                <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={OWN_CLAIM_QUESTION}>
                  {FLOW_YES_NO.map((choice) => <button key={choice} type="button" data-testid={`own-claim-${choice === "Yes" ? "yes" : "no"}`} aria-pressed={chosen === choice} onClick={() => type(field, choice, true)} className="rounded-xl border border-[#2f7d67] px-4 py-2 text-sm font-semibold text-[#2f7d67] aria-pressed:bg-[#e3efe9] aria-pressed:text-[#10231f]">{choice}</button>)}
                  <button type="button" data-testid="own-claim-unsure" aria-pressed={chosen === "unsure"} onClick={() => notSure(field)} className="rounded-xl border border-[#2f7d67] px-4 py-2 text-sm font-semibold text-[#2f7d67] aria-pressed:bg-[#e3efe9] aria-pressed:text-[#10231f]">{OFFER_CHOICES.unsure}</button>
                </div>
                {status}
              </li>
            );
          }
          // A part question is an amount box, as the amount question is (its words are the part's own: item?.words).
          const bank = QUESTION_BANK.find((question) => question.id === (isAmountPartQuestion(field) ? AMOUNT_QUESTION : field));
          if (!bank) return null;
          // A drop-down answered "I'm not sure" says so in its own box, never a blank one (full review of 3 Dec 2026, I). Once
          // a choice is made it is shown once, in full, with Change (page 2's way): a long choice was cut off inside the box
          // on a phone, and writing it out under the box showed it twice (live run of #646 on a phone, rule (f)).
          const choose = (choices: readonly { value: string; label: string }[]) => {
            const chosen = value ? choices.find((choice) => choice.value === value)?.label ?? value : "";
            if (chosen && !changing.has(field)) {
              return (
                <span className="block">
                  <span data-testid={`flow-answer-chosen-${field}`} className="block text-[#16302b]">{chosen}</span>
                  <button type="button" data-testid={`flow-answer-change-${field}`} onClick={() => setChanging((old) => new Set([...old, field]))} className="text-sm font-semibold text-[#2f7d67] underline">{REVIEW_CHANGE}</button>
                </span>
              );
            }
            return (
              <select data-testid={`flow-answer-${field}`} value={value} onChange={(event) => { type(field, event.target.value, true); setChanging((old) => { const next = new Set(old); next.delete(field); return next; }); }} className={box}>
                <option value="">{unsure ? OFFER_CHOICES.unsure : ""}</option>
                {choices.map((choice) => <option key={choice.value} value={choice.value}>{choice.label}</option>)}
              </select>
            );
          };
          // Where the person bringing a Small Claims case will file it (Part 4.6): a choice from the official list, with the
          // offices the story suggests. Where a case already started is (the person sued, or papers exist): the same list, in
          // the bank's own words (round of 18 Dec 2026, C3: "The person being sued gets the same court office chooser").
          // Which of the two is the case's stage, from the one owner (factRegistry.ts choosesOfficeToFile), whether the office
          // is asked or already held: "Update your story" opened a held office in the after-filing words for a case not filed
          // yet (round "BIG TEST 1" of 19 Dec 2026, item 6).
          const toFile = field === COURT_OFFICE_QUESTION && choosesOfficeToFile(contextOfFile(record));
          const officeChooser = field === COURT_OFFICE_QUESTION;
          return (
            <li key={field} id={questionAnchor(field)} data-testid="flow-question" data-question-id={field} data-facts={item?.facts.join(",") ?? ""} className="rounded-2xl border border-[#d8e6df] bg-white p-4">
              {officeChooser ? (
                <div className="block text-sm">
                  <p className="font-semibold text-[#16302b]">{toFile ? COURT_OFFICE_TO_FILE.question : item?.words ?? wordsRef.current[field] ?? bank.text}</p>
                  {!toFile && bank.whyAsked ? <span className="mt-1 block text-xs text-[#4d675f]">{bank.whyAsked}</span> : null}
                  <CourtOfficeChoice field={field} record={record} value={value} onChoose={(city) => type(field, city, true)} filed={!toFile} />
                </div>
              ) : (
              <label className="block text-sm">
                <span className="font-semibold text-[#16302b]">{item?.words ?? wordsRef.current[field] ?? bank.text}</span>
                {bank.whyAsked && !isAmountPartQuestion(field) ? <span className="mt-1 block text-xs text-[#4d675f]">{bank.whyAsked}</span> : null}
                {field === KIND_QUESTION ? choose(kinds.map((kind) => ({ value: kind.id, label: kind.name })))
                  : bank.answerType === "yes-no" ? choose(FLOW_YES_NO.map((choice) => ({ value: choice, label: choice })))
                  : bank.answerType === "choice" && bank.choices?.length ? choose(bank.choices.map((choice) => ({ value: choice, label: choice })))
                  : bank.answerType === "date" ? <input type="text" placeholder={DATE_BOX_EXAMPLE} data-testid={`flow-answer-${field}`} value={value} onChange={(event) => type(field, event.target.value)} onBlur={() => afterPointer(() => type(field, value, true))} className={box} />
                  : <textarea data-testid={`flow-answer-${field}`} rows={bank.answerType === "short-text" ? 3 : 1} value={value} onChange={(event) => type(field, event.target.value)} onBlur={() => afterPointer(() => type(field, value, true))} className={box} />}
                {dayNotes[field] ? <span role="alert" data-testid={`flow-answer-needs-more-${field}`} className="mt-2 block text-sm text-[#8a4b12]">{dayNotes[field]}</span> : null}
              </label>
              )}
              {item?.offer && held === undefined ? (
                <p data-testid={`flow-offer-${field}`} className="mt-2 text-xs text-[#4d675f]">
                  {/* The story is in its box on this page: "From your story", never quoted under it again, as the parties
                      step does (PartiesStep storyInView; full run 48392844788, story 10: the whole story quoted twice). */}
                  {FROM_YOUR_STORY.replace(/:$/, "")}{" "}
                  <button type="button" data-testid={`flow-use-offer-${field}`} onClick={() => type(field, item.offer!.value, true)} className="font-semibold text-[#2f7d67] underline">{USE_STORY_WORDS}</button>
                </p>
              ) : null}
              {/* What the person's own court papers give: the claim number (B2) and the settlement conference day and time
                  (G1b). Each a suggestion until they use it; Yes saves through this page's own save. */}
              {(CLAIM_NUMBER_QUESTIONS as readonly string[]).includes(field) ? <CourtPaperSuggestions view="claim-number" caseId={recovery?.getCaseId() ?? null} field={field} value={value} onUse={(number) => type(field, number, true)} /> : null}
              {field === SETTLEMENT_CONFERENCE_QUESTION ? <CourtPaperSuggestions view="conference-date" caseId={recovery?.getCaseId() ?? null} field={field} value={value} onUse={(words) => type(field, words, true)} /> : null}
              {field === KIND_QUESTION && kinds.length < smallClaimsKinds().length ? (
                <button type="button" data-testid="flow-kinds-show-all" onClick={() => setShowAllKinds(true)} className="mt-2 mr-4 text-sm font-semibold text-[#2f7d67] underline">{KINDS_SHOW_ALL}</button>
              ) : null}
              {/* An office chosen shows as "You chose" with its name and address: no "I'm not sure" or "Saved" under it (round of
                  18 Dec 2026, E1: "after choosing an office, no I'm not sure Saved"). */}
              {officeChooser && held !== undefined && smallClaimsOfficeOf(String(held)) ? null : <>{unsureButton} {status}</>}
              {/* The someone else the own claim is against (Part 3.7): its name and address fill Form 10A. */}
              {field === OWN_CLAIM_AGAINST_QUESTION && OWN_CLAIM_AGAINST_OTHER.test(value) ? <OwnClaimPartyBoxes valueOf={(id) => drafts[id] ?? answers[id] ?? ""} type={type} box={box} fromStory={ownClaimFromStory} /> : null}
            </li>
          );
        })}
      </ol>
      {waits.length ? <p data-testid="show-my-case-waits" id="show-my-case-waits" className="rounded-2xl border border-[#f0c88a] bg-[#fffaf2] px-4 py-3 text-sm text-[#7a4b12]">{SHOW_MY_CASE_WAITS(waits.map((item) => item.label))}</p> : null}
      {error ? <p role="alert" data-testid="show-my-case-error" className="text-sm text-red-800">{error}</p> : null}
      <WorkingButton type="button" data-testid="show-my-case-confirm" disabled={waits.length > 0 || !recovery} aria-describedby={waits.length ? "show-my-case-waits" : undefined} working={busy} workingLabel={SHOW_MY_CASE_WORKING} onClick={() => void showMyCase()} className="rounded-xl bg-[#2f7d67] px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300">
        {SHOW_MY_CASE}
      </WorkingButton>
    </section>
  );
}
