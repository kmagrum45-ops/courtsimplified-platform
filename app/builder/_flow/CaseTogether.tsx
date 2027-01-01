"use client";

/**
 * PAGE 2, "YOUR CASE, TOGETHER" (site owner, 1 Dec 2026: the Small Claims flow is two pages): the facts to confirm and one
 * button, nothing else (site owner, fix list of 22 Dec 2026, items 2 and 3: the next-step card, the checklist, the law for
 * the case and the evidence moved to the Overview; the filled forms are the Forms tab's):
 *   - What we have: every line the case holds (flow/reviewLines.ts, the old Review step's one function), each editable in
 *     place through the one change path (ChangeAnswer.tsx, or the answer's own box), "Not known yet" for what the person
 *     does not know, with their own name and address (the parties); a date held to the month asks its exact day in its own
 *     line (site owner, 21 Dec 2026, decision 1), once, until given or declined (offerChoice.ts exactDayKey);
 *   - once nothing waits for "Yes" and no day is asked, the list folds away: "Confirmed", and one filled button, "Go to
 *     your next step", to the Overview, which holds the facts from then on (owner's answer of 22 Dec 2026).
 * The one review page (site owner, 9 Dec 2026): every fact read from the story shows here, none folded, marked "from your
 * story, not yet confirmed" with its quote (a worked-out date "worked out from"), each with Change; one "Yes, this is
 * right" below them all makes them the person's answers (it clears builder.storyHeld). Until then none fills a form box
 * or counts a deadline (caseFile.ts confirmedOnly). A value the person typed or confirmed is never overwritten.
 * An edit here keeps the case confirmed: the one confirmation (intakeReview.ts intakeIsConfirmed) reads a Small Claims case
 * changed after page 1 as confirmed while page 1 stays finished, so nothing is re-run here (the old re-stamp,
 * useKeepConfirmed, was deleted with round 0.3's leftovers, 10 Dec 2026). A save that fails says what failed. Layout only:
 * what to show comes from the record.
 */
import { keepInView, personMoves } from "../../_components/scrollFocus";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useFlowRecord } from "./useFlowRecord";
import StoryEvents, { useStoryEvents } from "./StoryEvents";
import { WorkingNote } from "../../_components/Working";
import ChangeAnswer from "../../_components/ChangeAnswer";
import DocumentGivesMore from "../../_components/DocumentGivesMore";
import { factLabel } from "../../../src/lib/case-system/copy/factLabels";
import { OtherPartyAddressLine, usePartiesSave, usePartiesToConfirm, WaitingChange } from "../../_components/OtherPartySuggestion";
import { withAllConfirmed, withOfferDeclined, withStartChoice, type PartyOffer } from "../../../src/lib/case-system/parties/parties";
import { readPersonKey } from "../../../src/lib/case-system/parties/otherPartySuggestion";
import { partyLabelsOf } from "../../../src/lib/case-system/parties/partyLabels";
import { placeShown } from "../../../src/lib/case-system/caseFile/factTypes";
import { holdOpenEdit, saveOpenEditsBeforeConfirm } from "../../_components/openEdits";
import { useIntakeConfirmed } from "../../_components/IntakeRecovery";
import { writeAnswer } from "../../_components/caseWrite";
import { dayNotGiven, knownSideOf, type CaseFile, type SlotFact, type StoryPending } from "../../../src/lib/case-system/caseFile/caseFile";
import { exactDayKey } from "../../../src/lib/case-system/caseFile/offerChoice";
import { useOfferChoices } from "../../_components/offerChoiceSave";
import { useStoryFitRead } from "./useStoryFit";
import { ADD_EXACT_DATE, DONT_KNOW_EXACT_DAY, EXACT_DAY_ASK } from "../../../src/lib/case-system/copy/askCopy";
import { CASE_DETAILS_ANCHOR, CASE_DETAILS_LINK, GO_TO_NEXT_STEP } from "../../../src/lib/case-system/copy/caseWords";
import { formatForPerson } from "../../../src/lib/case-system/dates";
import { twoReadingsOf } from "../../../src/lib/case-system/caseFile/readingStated";
import { otherPartyOf } from "../../../src/lib/case-system/caseFile/otherParty";
import { personWords, type HeldExtraLine } from "../../../src/lib/case-system/caseFile/storyLines";
import { pageTwoParties } from "../../../src/lib/case-system/flow/pageTwoParties";
import { suggestedMemberOf } from "../../../src/lib/case-system/flow/interestSuggestion";
import { dateSlotOf } from "../../../src/lib/case-system/caseFile/dateSlots";
import { AMOUNT_AGAINST_LABEL, claimsOf } from "../../../src/lib/case-system/caseFile/amounts";
import { reviewGroupOf, reviewLines, type ReviewLine } from "../../../src/lib/case-system/flow/reviewLines";
import { sideNotListed } from "../../../src/lib/case-system/flow/sideOnce";
import { moneyRank } from "../../../src/lib/case-system/caseFile/moneyOnce";
import { togetherBySentence } from "../../../src/lib/case-system/flow/oncePerScreen";
import { extraAnswerId, type STATED_EXTRAS } from "../../../src/lib/case-system/flow/storyStated";
import { pageOneHref, questionOfFormFact, OTHER_PARTY_QUESTION } from "../../../src/lib/case-system/flow/pageAddress";
import {
  BACK_TO_PAGE_ONE, LABELS_TOGETHER, NOT_KNOWN_YET, REVIEW_CHANGE, REVIEW_CHANGE_SAVE,
  CASE_PEOPLE, OWN_DETAIL_LABELS, PARTY_DETAIL_LABELS, START_CONFLICT_ASK, TOGETHER_GROUPS, type TogetherGroup,
  STORY_CONFIRM_ASK, STORY_CONFIRM_YES, STORY_CONFIRMED, STORY_EVENTS_COPY, TOGETHER_HEADINGS, TOGETHER_INTRO, TOGETHER_NOT_CONFIRMED, TWO_READINGS_CHOOSE,
  MONEY_ASKED_FOR, INTEREST_SUGGESTED,
  SIDE_ALL_LISTED,
} from "../../../src/lib/case-system/copy/flowCopy";
import { storyNotesForPage } from "../../../src/lib/case-system/flow/storyNotes";

/** Whether a slot's answer came from the start questions (its source question "situation:..."). */
const fromStartAnswers = (slot: { source?: { kind: string; question?: string } } | undefined): boolean => slot?.source?.kind === "answer" && String(slot.source.question ?? "").startsWith("situation:");

const objectOf = (value: unknown): Record<string, string> => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, string>) : {});

const newId = () => `p-${Math.random().toString(36).slice(2, 10)}`;
/** The source shown under a suggestion of the code's (the interest; flowCopy.ts INTEREST_SUGGESTED), by the line's fact. */
const suggestedSourceOf = (fact: string) => (fact === "interestUnder" ? INTEREST_SUGGESTED.under : fact === "interestFrom" ? INTEREST_SUGGESTED.from : null);

/** The page 1 question id whose held answer a review line shows: the slot's source (`review:<id>`), or the answer's own id. */
function heldAnswerIdOf(record: CaseFile | null | undefined, line: ReviewLine | undefined): string | null {
  if (!record || !line) return null;
  if (line.kind === "slot") {
    const source = record[line.fact]?.source;
    const question = source?.kind === "answer" ? String(source.question ?? "") : "";
    return question.startsWith("review:") ? question.slice("review:".length) : null;
  }
  return line.kind === "answer" ? line.fact : extraAnswerId(line.fact as (typeof STATED_EXTRAS)[number]);
}

/**
 * A day the story writes in numbers with two readings ("03/04/2026"): both days offered, the person chooses (site owner,
 * 11 Dec 2026, story 15). The choice is their answer, through the one writer, and the story's mark comes off that answer.
 * Both days come from the mark alone (its quote and its other reading): the case file's answers no longer hold page 1's
 * value once its change record is replayed (review of 22798a77: the buttons never showed).
 */
function TwoReadings({ answerId, mark }: { answerId: string; mark: StoryPending }) {
  const { recovery } = useFlowRecord();
  const both = twoReadingsOf(mark);
  if (!both) return null;
  const choose = (day: string) => {
    if (!recovery) return;
    const marks = { ...objectOf(recovery.read("builder", "storyHeld")) } as Record<string, unknown>;
    delete marks[answerId];
    writeAnswer(recovery, "builder", "storyHeld", marks);
    writeAnswer(recovery, "builder", "initialAnswers", { ...objectOf(recovery.read("builder", "initialAnswers")), [answerId]: day });
  };
  return (
    <span data-testid="flow-review-two-readings" className="mt-2 block">
      <span className="block text-sm text-[#16302b]">{TWO_READINGS_CHOOSE}</span>
      <span className="mt-1 flex flex-wrap gap-2">
        {both.map((day) => (
          <button key={day} type="button" data-testid="flow-review-two-readings-choice" data-day={day} onClick={() => choose(day)}
            className="rounded-full border border-[#2f7d67] px-3 py-1 text-sm font-semibold text-[#2f7d67] hover:bg-[#eef7f3]">
            {formatForPerson(day, "day")}
          </button>
        ))}
      </span>
    </span>
  );
}

/** "Change" on an answer with no slot of its own: its words in a box, saved under its own id through the one writer. A
 * "not known yet" line opens empty. Emptied: nothing is saved. */
function WordsChange({ answerId, label, current, testId }: { answerId: string; label: string; current: string; testId: string }) {
  const { recovery } = useFlowRecord();
  const [draft, setDraft] = useState<string | null>(null);
  const save = (): "saved" | "empty" => {
    const words = draft?.trim() ?? "";
    if (recovery && words) writeAnswer(recovery, "builder", "initialAnswers", { ...objectOf(recovery.read("builder", "initialAnswers")), [answerId]: words });
    setDraft(null);
    return words ? "saved" : "empty";
  };
  const flush = useRef(save);
  useEffect(() => { flush.current = save; });
  const isOpen = draft !== null;
  useEffect(() => (isOpen ? holdOpenEdit(`together:${answerId}`, { label, flush: () => flush.current() }) : undefined), [isOpen, answerId, label]);
  if (!recovery) return null;
  if (draft === null) return <button type="button" data-testid={`flow-review-change-${testId}`} onClick={() => setDraft(current)} className="text-sm font-semibold text-[#2f7d67] underline">{REVIEW_CHANGE}</button>;
  return (
    <span className="mt-1 block space-y-2">
      <textarea aria-label={label} data-testid={`flow-review-box-${testId}`} rows={2} value={draft} onChange={(event) => setDraft(event.target.value)} className="w-full rounded-xl border border-[#d8e6df] px-3 py-2" />
      <button type="button" data-testid={`flow-review-save-${testId}`} onClick={save} className="rounded-xl border border-[#2f7d67] bg-white px-4 py-2 text-sm font-semibold text-[#2f7d67]">{REVIEW_CHANGE_SAVE}</button>
    </span>
  );
}

/** Page 2's heading: the page opens at its top with the heading focused (site owner, 26 Nov 2026, change 6). */
export function TogetherHeading({ children }: { children: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    ref.current?.focus({ preventScroll: true });
  }, []);
  return <h1 ref={ref} tabIndex={-1} data-testid="together-heading" className="text-3xl font-bold tracking-tight text-[#10231f] outline-none">{children}</h1>;
}

/**
 * What we have: every line the case holds, each with Change in place; then, given the court, the story's dated events
 * ("What happened, in order", StoryEvents.tsx; C4), above the one "Yes, this is right" that saves them with everything
 * else (site owner, 16 Dec 2026), quoting through this page's notes so a sentence quoted above is never quoted again
 * (rules (f) and (p): the first live run of C4, 49852803678, quoted T1's first sentence twice).
 */
/**
 * Whether the person has moved the page since "Yes, this is right" was last pressed (null: not pressed on this visit). At
 * module scope, so a remount of page 2 while the confirm saves keeps it (R19).
 */
let sincePress: { theirs: () => boolean; stop: () => void } | null = null;

export function WhatWeHave({ courtPath, onNextStep }: { courtPath?: string; /** "Go to your next step": the case's Overview. */ onNextStep?: () => void } = {}) {
  const { record, recovery, storyFitReading } = useFlowRecord();
  // Which of the kind's evidence examples and items fit the story: asked here, once per case, story and kind, and saved with
  // the case, so the Overview's blocks read it (useStoryFit.ts; site owner, 14 Dec 2026, round 3.5).
  useStoryFitRead(record, recovery);
  // A date held to the month asks its exact day in its own line, until given or declined (exactDayKey, by the fact).
  const offerChoices = useOfferChoices();
  const asksDay = (fact: SlotFact) => Boolean(record) && dayNotGiven(record![fact]) && offerChoices.choiceOf(exactDayKey(fact)) === null;
  const [error, setError] = useState("");
  const confirmedOnce = useIntakeConfirmed();
  const at = { caseId: recovery?.getCaseId() ?? null, flowId: recovery?.flowId ?? null };
  // What page 2's one "Yes, this is right" confirms for the parties (site owner's live test of 20 Dec 2026, T4, items 2 and 3):
  // the story's details for the person and the other side, the people it names, and where the story and the start disagree.
  // Page 1 no longer offers them one line at a time (PartiesStep confirmOnPageTwo).
  const toConfirm = usePartiesToConfirm(record);
  const { save: saveParties, error: partiesError } = usePartiesSave();
  // What the parties' lines show and Yes accepts: one shared function (flow/pageTwoParties.ts), read by the free check too.
  const { ownLines, contactLines, otherNameOffer, otherAddress, moreOthers, moreYours, moreOtherDetails, shownOffers } = record ? pageTwoParties(record, toConfirm) : { ownLines: [], contactLines: [], otherNameOffer: undefined, otherAddress: [], moreOthers: [], moreYours: [], moreOtherDetails: {} as Record<string, never[]>, shownOffers: [] };
  const partiesWait = shownOffers.length > 0 || toConfirm.people.length > 0;
  const lines = reviewLines(record).filter((line) => !(line.kind === "extra" && line.fact === "claimAgainst"));
  // The claim against the person is listed below its own way (claimsOf); held from the story, it waits for the same "Yes".
  const againstPending = record?.storyPendingAnswers?.[extraAnswerId("claimAgainst")];
  // A day with two readings waits for the person's choice, never for "Yes" (site owner, 11 Dec 2026, story 15).
  // The story's dated events (C4): an event not yet in the case's events list waits for the same "Yes".
  const storyEvents = useStoryEvents(courtPath);
  const waiting = lines.some((line) => line.pending && !line.pending.otherReading) || Boolean(againstPending && claimsOf(record).against) || Boolean(storyEvents?.unsaved.length) || partiesWait;
  const [storyConfirmedNow, setStoryConfirmedNow] = useState(false);
  // The one "Yes, this is right": every fact read from the story becomes the person's answer (the marks cleared; the values
  // already held stay as they are), and the story's events, as the person left them, are saved to the case's events list.
  // An edit still open is saved first, so its new value is the one confirmed. A day with two readings keeps its mark: "Yes"
  // never chooses between them (CLAUDE.md s. 4). An event that fails to save keeps the button, with the failure said.
  const confirmStory = async () => {
    sincePress?.stop();
    sincePress = personMoves();
    if (!recovery || !saveOpenEditsBeforeConfirm(setError)) return;
    const held = objectOf(recovery.read("builder", "storyHeld")) as unknown as Record<string, { otherReading?: unknown }>;
    writeAnswer(recovery, "builder", "storyHeld", Object.fromEntries(Object.entries(held).filter(([, mark]) => typeof mark?.otherReading === "string")));
    // The parties' details and people the story gives, with the Parties step's own Yes on each (parties.ts withAllConfirmed).
    if (partiesWait && !(await saveParties((current) => withAllConfirmed(current, shownOffers, toConfirm.people, newId)))) return;
    if (!storyEvents || (await storyEvents.save())) setStoryConfirmedNow(true);
  };
  // Nothing left to confirm or answer here: the list folds away and the Overview holds the facts from then on (owner's
  // answer of 22 Dec 2026). Only once the saved events have loaded, so it never folds before it knows.
  const daysAsked = lines.some((line) => line.kind === "slot" && asksDay(line.fact));
  const folded = Boolean(record) && confirmedOnce && !waiting && !daysAsked && (!storyEvents || storyEvents.known) && !error && !partiesError;
  const caseId = recovery?.getCaseId() ?? null;
  // This page's story notes: each sentence of the story quoted once, in the order the lines are shown (flow/storyNotes.ts).
  const notes = storyNotesForPage();
  // One review line (or lines that share a sentence), with its Change in place.
  // "Your side of what happened" without what the page already lists as an event or as evidence (flow/sideOnce.ts; B4b
  // option B, site owner, 27 Dec 2026). Display only: its Change box below keeps the person's whole answer.
  const shownWordsOf = (line: ReviewLine): string => {
    if (line.kind !== "extra" || line.fact !== "responseFacts" || ("notKnown" in line && line.notKnown)) return line.words;
    const evidence = lines.filter((each) => reviewGroupOf(each) === "evidence" && !("notKnown" in each && each.notKnown)).flatMap((each) => each.words.split(/;\s*/));
    const { shown } = sideNotListed(line.words, storyEvents?.events ?? [], evidence);
    return shown || SIDE_ALL_LISTED;
  };
  const reviewLineView = (group: ReviewLine[]) => { const line = group[0]; return (
    <div key={line.fact} data-testid="flow-review-line" data-fact={group.map((each) => each.fact).join(" ")} data-claim={group.some((each) => each.fact === "amount") ? "own" : undefined} className="rounded-xl border border-[#e3ede8] p-3">
      <dt className="text-xs font-semibold uppercase tracking-wide text-[#4d675f]">{[...group, ...lines.filter((each) => each.shownWith && group.some((shown) => shown.fact === each.shownWith))].map((each) => (each.kind === "slot" ? factLabel(each.fact, record) : each.label)).join(LABELS_TOGETHER)}</dt>
      <dd className="text-[#16302b]"><span {...(line.kind === "slot" && line.fact === "side" ? { "data-fact": "side" } : line.kind === "slot" && dateSlotOf(line.fact) ? { "data-fact": "dates", "data-slot": dateSlotOf(line.fact) } : {})}>{line.kind === "slot" && line.notAnswered ? NOT_KNOWN_YET : shownWordsOf(line)}</span>{line.parts?.length ? (
        // The claim's parts, each its own line (caseFile/amounts.ts amountBreakdownOf; item 4 of 24 Dec 2026).
        <span data-testid="flow-review-amount-parts" className="block">{line.parts.map((part) => <span key={part.figure + part.words} data-testid="flow-review-amount-part" className="block text-sm">{part.figure} {part.words}</span>)}</span>
      ) : null}{line.asked?.length ? (
        // What "What you want" asks for besides the money, folded here (caseFile/moneyOnce.ts; fix 2 of 25 Dec 2026).
        <span data-testid="flow-review-amount-asked" className="block">{line.asked.map((each) => <span key={each} data-testid="flow-review-amount-asked-for" data-asked={each} className="block text-sm">{MONEY_ASKED_FOR[each]}</span>)}</span>
      ) : null}{(() => {
        const mark = group.find((each) => each.pending)?.pending;
        const heldId = heldAnswerIdOf(record, group.find((each) => each.pending));
        if (mark?.otherReading && heldId && record) return (
          <>
            <span data-testid="flow-review-pending" className="text-[#8a4b12]"> {notes.pending(mark, line.kind === "slot" && line.notAnswered ? "" : line.words)}</span>
            <TwoReadings answerId={heldId} mark={mark} />
          </>
        );
        // A confirmed fact says nothing about the story (D1, round of 15 Dec 2026: "After confirmation no line says 'story says'").
        // A suggestion of the code's, not a value the story states (the interest, flow/interestSuggestion.ts): its source under it.
        // Read from the line's suggested member, wherever it sits in the line (suggestedMemberOf: L-1's interest day shares
        // "When it happened"'s line, and the first pending member is the story's day).
        const suggested = suggestedMemberOf(group);
        const source = suggested ? suggestedSourceOf(suggested.fact) : null;
        return mark ? (
          <>
            <span data-testid="flow-review-pending" className="text-[#8a4b12]"> {notes.pending(mark, line.kind === "slot" && line.notAnswered ? "" : line.words)}</span>
            {source ? <span data-testid="flow-review-suggested-source" data-fact={suggested?.fact} className="block text-sm text-[#4d675f]">{source.lead} “{source.quote}” (<a href={source.href} target="_blank" rel="noreferrer" className="underline">{source.source}</a>)</span> : null}
          </>
        ) : null;
      })()}</dd>
      {/* A fact the start answers gave (the day the papers were served: "situation:received") is changed with the start
          questions on page 1, as the case page changes it there (CaseFilePanel situationHref), never in a second box here. */}
      {line.kind === "slot" && record && fromStartAnswers(record[line.fact]) ? <a data-testid={`flow-review-change-${line.fact}`} href={pageOneHref(at)} className="text-sm font-semibold text-[#2f7d67] underline">{REVIEW_CHANGE}</a>
        : line.kind === "slot" && asksDay(line.fact) ? (
          <span data-testid="flow-review-exact-day" data-fact={line.fact} className="block text-sm text-[#16302b]">
            {EXACT_DAY_ASK}
            <ChangeAnswer fact={line.fact} court="small-claims" current={line.value} openLabel={ADD_EXACT_DATE} />{" "}
            <button type="button" data-testid="flow-review-exact-day-decline" onClick={() => void offerChoices.record({ key: exactDayKey(line.fact), fact: null }, "unsure")} className="font-semibold text-[#2f7d67] underline">{DONT_KNOW_EXACT_DAY}</button>
          </span>
        )
        : line.kind === "slot" ? <ChangeAnswer fact={line.fact} court="small-claims" current={line.notKnown ? "" : line.value} adding={line.notAnswered} />
        : line.kind === "answer" ? <WordsChange answerId={line.fact} label={line.label} current={line.notKnown ? "" : line.words} testId={line.fact} />
        : <WordsChange answerId={extraAnswerId(line.fact as (typeof STATED_EXTRAS)[number])} label={line.label} current={line.words} testId={line.fact} />}
      {/* (D3) A notice's more precise day and time for the conference held ("1:30 p.m." for the story's "1:30"). */}
      {record && group.some((each) => each.kind === "slot" && each.fact === "conferenceDate") && typeof record.conferenceDate.value === "string" ? <DocumentGivesMore held={record.conferenceDate.value} /> : null}
    </div>
  ); };
  // After "Yes, this is right", "Confirmed" and the next button are scrolled into view: the list folds away above them, so
  // they were left off screen (the owner's live test of T5, 24 Dec 2026, item 9).
  // The owner's retest of test B, 27 Dec 2026, item 10: the page was left at its footer. The scroll is instant, to the block's top,
  // after the fold has laid out (a smooth centred scroll ran while the list collapsed, and the page ended at its bottom).
  // The owner's Chrome test of 28 Dec 2026, item J: they must be in view. What is drawn after the fold (the saved case
  // reloading, the story fit) still moved them, so they are kept in view while the page settles, as page 1's box is
  // (scrollFocus.ts keepInView), until the person moves the page themselves.
  // R19 (the regression runs of 30 Dec 2026: 3 of 6 stories left at the folded page's bottom, the card above the window): the
  // list folds as soon as the record is confirmed, which can come before the saves end and `storyConfirmedNow` turns true, and
  // a remount of page 2 during the saves loses `storyConfirmedNow`. So the folded card appearing just after the press starts
  // the same scroll and keep-in-view.
  // R19 again (regression run reg7 of 1 Jan 2027): the keeping ended 8 s after the press, and T5 and T4, pictured at 10.3 s
  // and 8.9 s, showed the footer with the card above the window. It is kept from the press until the person moves the page
  // themselves, with no time limit, and a fold or remount at any time after the press starts it again.
  const confirmedRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const press = sincePress;
    if (!(storyConfirmedNow || folded) || !press || press.theirs()) return;
    const frame = requestAnimationFrame(() => confirmedRef.current?.scrollIntoView({ behavior: "instant", block: "start" }));
    const stop = keepInView(() => confirmedRef.current, press.theirs);
    return () => { cancelAnimationFrame(frame); stop(); };
  }, [storyConfirmedNow, folded]);
  // "Confirmed" and the next button, one block, folded or not (item 10: before the fold, "Confirmed" showed with no button).
  const confirmedNext = (
    <>
      <p role="status" data-testid="story-confirmed" className="text-sm text-[#2f7d67]">{STORY_CONFIRMED}</p>
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <button type="button" data-testid="together-next-step" onClick={onNextStep} className="rounded-xl bg-[#2f7d67] px-5 py-3 text-sm font-semibold text-white">{GO_TO_NEXT_STEP}</button>
        {caseId ? <a data-testid="case-details-link" href={`/cases/${encodeURIComponent(caseId)}#${CASE_DETAILS_ANCHOR}`} className="text-sm font-semibold text-[#2f7d67] underline">{CASE_DETAILS_LINK}</a> : null}
      </div>
    </>
  );
  // data-story-fit: "reading" while the story fit is asked (useStoryFit.ts), so a check reads the Overview once it is saved.
  if (folded) return (
    <section ref={confirmedRef} data-testid="together-have" data-folded="yes" data-story-fit={storyFitReading ? "reading" : "settled"} className="rounded-2xl border border-[#d8e6df] bg-white p-4">
      {confirmedNext}
    </section>
  );
  return (
    <section data-testid="together-have" data-story-fit={storyFitReading ? "reading" : "settled"} className="rounded-2xl border border-[#d8e6df] bg-white p-4">
      <h3 className="font-bold text-[#10231f]">{TOGETHER_HEADINGS.have}</h3>
      <p className="mt-1 text-sm text-[#4d675f]">{TOGETHER_INTRO}</p>
      {!confirmedOnce ? (
        <p data-testid="together-not-confirmed" className="mt-2 text-sm text-[#8a4b12]">
          {TOGETHER_NOT_CONFIRMED} <a href={pageOneHref(at)} className="font-semibold underline">{BACK_TO_PAGE_ONE}</a>
        </p>
      ) : null}
      {/* One confirmation, grouped (site owner's live test of 20 Dec 2026, T4, item 3), in the owner's order; a group with
          nothing to show is left out. Each group's lines are built in the page's order, so each sentence is quoted once. */}
      <div className="mt-3 space-y-5" data-testid="flow-review">
        {record ? (() => {
          const other = otherPartyOf(record);
          const partiesHref = pageOneHref(at, questionOfFormFact("parties", "otherParty"));
          // The other party's name and address are changed in their own entry: Change lands there (owner, round of 18 Dec, E2).
          const otherPartyHref = pageOneHref(at, OTHER_PARTY_QUESTION);
          // The note beside a value the story gives, not yet the person's: the story's words not quoted yet on this page, or
          // where a value that is not the story's came from ("You answered …").
          const waitNote = (offer: PartyOffer, shown: string) => (
            <span data-testid="flow-review-pending" className="text-[#8a4b12]"> {!offer.from || offer.from === "story" ? notes.pending({ quote: offer.quote }, shown) : offer.quote}</span>
          );
          const partyLine = (line: HeldExtraLine, href: string) => (
            <div key={line.fact} data-testid="flow-review-line" data-fact={line.fact} {...(line.waits ? { "data-waits": "" } : {})} className="rounded-xl border border-[#e3ede8] p-3">
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#4d675f]">{line.label}</dt>
              <dd className="text-[#16302b]">{line.value || NOT_KNOWN_YET}{line.waits ? waitNote(line.waits, line.value) : null}</dd>
              {line.waits ? <WaitingChange offers={[line.waits]} labels={[line.label]} testId={line.fact.replace(":", "-")} />
                : <a data-testid={`flow-review-change-${line.fact.replace(":", "-")}`} href={href} className="text-sm font-semibold text-[#2f7d67] underline">{REVIEW_CHANGE}</a>}
            </div>
          );
          const removeButton = (testId: string, onRemove: () => void) => (
            <button type="button" data-testid={testId} onClick={onRemove} className="text-sm font-semibold text-[#8a4b12] underline">{CASE_PEOPLE.remove}</button>
          );
          const you = [
            ...toConfirm.conflicts.map((conflict) => {
              const story = placeShown(conflict.story.value);
              return (
                <div key={`conflict-${conflict.detail}`} data-testid="flow-review-line" data-fact={`you:${conflict.detail}`} data-conflict="" className="rounded-xl border border-[#f0c88a] bg-[#fffaf2] p-3">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-[#4d675f]">{OWN_DETAIL_LABELS[conflict.detail]}</dt>
                  <dd className="text-[#16302b]">
                    <span data-testid="start-conflict-ask">{START_CONFLICT_ASK(story, conflict.start)}</span>
                    <span className="mt-2 flex flex-wrap gap-2">
                      {([["story", story], ["start", conflict.start]] as const).map(([choice, words]) => (
                        <button key={choice} type="button" data-testid="start-conflict-choice" data-choice={choice} onClick={() => void saveParties((current) => withStartChoice(current, conflict, choice))}
                          className="rounded-full border border-[#2f7d67] px-3 py-1 text-sm font-semibold text-[#2f7d67] hover:bg-[#eef7f3]">{words}</button>
                      ))}
                    </span>
                  </dd>
                </div>
              );
            }),
            ...ownLines.map((line) => partyLine(line, partiesHref)),
            // Another party on the person's own side the story names (S1's second plaintiff), with their own details, as a
            // further other party is shown (the court's own word for the side: partyLabelsOf).
            ...moreYours.map((offer) => (
              <div key={offer.key} data-testid="flow-review-line" data-fact="yours:more" data-waits="" className="rounded-xl border border-[#e3ede8] p-3">
                <dt className="text-xs font-semibold uppercase tracking-wide text-[#4d675f]">{partyLabelsOf(courtPath ?? record.area, knownSideOf(record)).yours}</dt>
                <dd className="text-[#16302b]">{offer.value}{moreOtherDetails[offer.key]?.length ? <span data-testid="flow-review-more-yours-details" className="block text-sm text-[#4d675f]">{moreOtherDetails[offer.key].map((detail) => detail.value).join(", ")}</span> : null}{waitNote(offer, offer.value)}</dd>
                {removeButton("flow-review-remove-party", () => void saveParties((current) => withOfferDeclined(current, offer)))}
              </div>
            )),
          ];
          const theirs = [
            <div key="otherParty" data-testid="flow-review-line" data-fact="otherParty" {...(otherNameOffer ? { "data-waits": "" } : {})} className="rounded-xl border border-[#e3ede8] p-3">
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#4d675f]">{other.label}</dt>
              {/* The name alone is marked (data-party-name): the element the cross-page check reads (owner, 15 Dec 2026). */}
              <dd className="text-[#16302b]">{other.held ? <span data-fact="otherParty" data-party-name="">{other.words}</span>
                : otherNameOffer ? <><span data-fact="otherParty" data-party-name="" data-suggested="yes">{otherNameOffer.value}</span>{waitNote(otherNameOffer, otherNameOffer.value)}</>
                : other.described || NOT_KNOWN_YET}</dd>
              {otherNameOffer ? <WaitingChange offers={[otherNameOffer]} labels={[other.label]} testId="otherParty" />
                : <a data-testid="flow-review-change-otherParty" href={otherPartyHref} className="text-sm font-semibold text-[#2f7d67] underline">{REVIEW_CHANGE}</a>}
            </div>,
            // Their address on its own line under the name (owner, 15 Dec 2026: one fact per line; the case page's line too).
            <OtherPartyAddressLine key="address" file={record} address={otherAddress} quote="" layout="review" change={{ href: otherPartyHref, testId: "flow-review-change-their-address" }}
              waits={otherAddress.length ? <>{waitNote(otherAddress[0], otherAddress.map((offer) => offer.value).join(", "))}<WaitingChange offers={otherAddress} labels={otherAddress.map((offer) => PARTY_DETAIL_LABELS[offer.detail])} testId="their-address" /></> : undefined} />,
            ...contactLines.map((line) => partyLine(line, otherPartyHref)),
            ...moreOthers.map((offer) => (
              <div key={offer.key} data-testid="flow-review-line" data-fact="otherParty:more" data-waits="" className="rounded-xl border border-[#e3ede8] p-3">
                <dt className="text-xs font-semibold uppercase tracking-wide text-[#4d675f]">{partyLabelsOf(courtPath ?? record.area, knownSideOf(record)).anotherOther}</dt>
                {/* Their own details under the name, as a person's are (build spec s. 3, F-1's second defendant). */}
                <dd className="text-[#16302b]">{offer.value}{moreOtherDetails[offer.key]?.length ? <span data-testid="flow-review-more-other-details" className="block text-sm text-[#4d675f]">{moreOtherDetails[offer.key].map((detail) => detail.value).join(", ")}</span> : null}{waitNote(offer, offer.value)}</dd>
                {removeButton("flow-review-remove-party", () => void saveParties((current) => withOfferDeclined(current, offer)))}
              </div>
            )),
          ];
          const people = [
            ...(record.parties.people ?? []).map((person) => (
              <div key={person.id} data-testid="flow-review-line" data-fact={`person:${person.role}`} className="rounded-xl border border-[#e3ede8] p-3">
                <dt className="text-xs font-semibold uppercase tracking-wide text-[#4d675f]">{CASE_PEOPLE.role[person.role]}</dt>
                <dd className="text-[#16302b]">{personWords(person.details)}</dd>
                <a data-testid="flow-review-change-person" href={partiesHref} className="text-sm font-semibold text-[#2f7d67] underline">{REVIEW_CHANGE}</a>
              </div>
            )),
            ...toConfirm.people.map((person) => (
              <div key={readPersonKey(person)} data-testid="flow-review-line" data-fact={`person:${person.role}`} data-waits="" className="rounded-xl border border-[#e3ede8] p-3">
                <dt className="text-xs font-semibold uppercase tracking-wide text-[#4d675f]">{CASE_PEOPLE.role[person.role]}</dt>
                <dd className="text-[#16302b]">{personWords(person.details)}{person.did ? <span className="block text-sm text-[#4d675f]">{person.did}</span> : null}{waitNote({ key: readPersonKey(person), party: "person", detail: "fullName", value: person.details.fullName ?? "", quote: person.quote }, personWords(person.details))}</dd>
                {removeButton("flow-review-remove-person", () => void saveParties((current) => ({ ...current, declined: [...new Set([...current.declined, readPersonKey(person)])] })))}
              </div>
            )),
          ];
          // Every other line in its group (flow/reviewLines.ts reviewGroupOf); lines that share a sentence stay together.
          // A money line another line already shows is drawn there, its label beside that line's (caseFile/moneyOnce.ts, item 4).
          const reviewGroups = togetherBySentence(lines.filter((line) => !line.shownWith), (line) => ("notKnown" in line && line.notKnown ? `not-known:${line.fact}` : line.words));
          const reviewIn = (id: TogetherGroup) => reviewGroups.filter((group) => (reviewGroupOf(group[0]) ?? "happened") === id).map(reviewLineView);
          const happened = reviewIn("happened");
          // The story's dated events right after what happened, each quoting only what this page has not quoted yet (C4).
          const events = storyEvents ? <StoryEvents state={storyEvents} notes={storyEvents.events.map((event) => (storyEvents.isSaved(event) ? "" : notes.pending({ quote: event.quote }, event.label)))} /> : null;
          // Money in the owner's order: agreed or estimated, paid, claimed (moneyOnce.ts MONEY_ORDER; item 4 of 24 Dec 2026).
          const money = reviewGroups.filter((group) => reviewGroupOf(group[0]) === "money").sort((a, b) => moneyRank(a[0].fact) - moneyRank(b[0].fact)).map(reviewLineView);
          const against = claimsOf(record).against;
          // After the amount line, so the amount stays the first: the claim against the person, beside their own amount (caseFile/amounts.ts): both are held and both are shown.
          if (against) money.push(
            <div key="claimAgainst" data-testid="flow-review-line" data-fact="amount" data-claim="against" className="rounded-xl border border-[#e3ede8] p-3">
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#4d675f]">{AMOUNT_AGAINST_LABEL}</dt>
              <dd className="text-[#16302b]">{against.value}{againstPending ? <span data-testid="flow-review-pending" className="text-[#8a4b12]"> {notes.pending(againstPending, against.value)}</span> : against.confirmed ? null : <span className="text-[#4d675f]"> {notes.offered(against.quote, against.value)}</span>}</dd>
              {against.confirmed || againstPending ? <WordsChange answerId={extraAnswerId("claimAgainst")} label={AMOUNT_AGAINST_LABEL} current={against.value} testId="claimAgainst" /> : null}
            </div>,
          );
          const court = reviewIn("court");
          const evidence = reviewIn("evidence");
          const bodies: Record<TogetherGroup, ReactNode[]> = { you, other: theirs, people, happened, money, court, evidence };
          return TOGETHER_GROUPS.map(({ id, heading }) => (bodies[id].length || (id === "happened" && events) ? (
            <section key={id} data-testid="together-group" data-group={id} className="space-y-3">
              <h4 className="text-sm font-bold uppercase tracking-wide text-[#10231f]">{heading}</h4>
              {bodies[id].length ? <dl className="space-y-3">{bodies[id]}</dl> : null}
              {id === "happened" ? events : null}
            </section>
          ) : null));
        })() : null}
      </div>
      {waiting ? (
        <div data-testid="story-confirm" className="mt-3 rounded-xl border border-[#f0c88a] bg-[#fffaf2] p-3">
          <p className="text-sm text-[#7a4b12]">{STORY_CONFIRM_ASK}</p>
          <button type="button" data-testid="story-confirm-yes" disabled={Boolean(storyEvents?.saving)} onClick={() => void confirmStory()} className="mt-2 rounded-xl bg-[#2f7d67] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{STORY_CONFIRM_YES}</button>
          <WorkingNote working={Boolean(storyEvents?.saving)}>{STORY_EVENTS_COPY.saving}</WorkingNote>
          {storyEvents?.error ? <p role="alert" data-testid="story-events-save-error" className="mt-2 text-sm text-red-800">{storyEvents.error}</p> : null}
        </div>
      ) : storyConfirmedNow ? <div ref={(element) => { confirmedRef.current = element; }} className="mt-3">{confirmedNext}</div> : null}
      {error ? <p role="alert" data-testid="together-save-error" className="mt-2 text-sm text-red-800">{error}</p> : null}
      {partiesError ? <p role="alert" data-testid="together-parties-save-error" className="mt-2 text-sm text-red-800">{partiesError}</p> : null}
    </section>
  );
}
