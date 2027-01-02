"use client";

import { factStatus } from "../../src/lib/case-system/caseFile/factStatus";
import { retrievalSideOf, sideLabelOf, sideWordOf } from "../../src/lib/case-system/caseFile/side";
import { FROM_YOUR_START_ANSWERS, SUGGESTED_FROM_YOUR_STORY } from "../../src/lib/case-system/caseFile/storyOffers";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { afterPointer } from "./afterPointer";
import { usePathname } from "next/navigation";
import MunicipalNoticeFirst from "../builder/_components/MunicipalNoticeFirst";
import { municipalNoticeFirst } from "../../src/lib/content-library/municipalNoticeFirst";
import { caseNoticesOf } from "../../src/lib/case-system/caseFile/stepDeadlines";
import { flowCaseFileOf } from "../../src/lib/case-system/flow/flowCaseFile";
import { useIntakeConfirmed, useIntakeRecovery } from "./IntakeRecovery";
import { writeAnswer } from "./caseWrite";
import { loadNoticeStatus, noticeOutstandingNow, useNoticeOutstanding } from "./noticeStatus";
import { familyTimelineValues, withServedDate } from "../builder/_components/guidedFields";
import { withFullStop } from "../builder/_components/GuidedFormChat";
import { dateAnswerCheck, formatForPerson, isDateQuestion } from "../../src/lib/case-system/dates";
import { CASE_FILE_SECTION, caseFileOf, claimKindOf, withAnsweredInReview, slotsOfQuestion, slotText, SLOT_FACTS, type CaseFile, type Slot, type SlotFact } from "../../src/lib/case-system/caseFile/caseFile";
import { otherPartyOf } from "../../src/lib/case-system/caseFile/otherParty";
import ChangeAnswer, { changeChoices } from "./ChangeAnswer";
import { factLabel } from "../../src/lib/case-system/copy/factLabels";
import NotAnsweredYet from "./NotAnsweredYet";
import { ADD_IT_LATER, CHANGE_LINK, NOT_FILLED_IN_YET } from "../../src/lib/case-system/copy/askCopy";
import { inWords } from "../../src/lib/case-system/copy/rawKeys";
import { isDateQuestionId } from "../../src/lib/case-system/casePosition";
import { situationAnswers, situationOf } from "../../src/lib/case-system/situation/situation";
import { locationOf, STORY_SECTION, storyOf } from "../../src/lib/case-system/intakeStory";
import StoryEditor from "../builder/_components/StoryEditor";
import { freshSections, staleAnswerKeys, storyAnswersOutdated } from "../../src/lib/case-system/storyBasis";
import StoryChangedNotice from "./StoryChangedNotice";
import { QUESTION_BANK } from "../../src/lib/case-system/intake/questionBank";
import { changeJustConfirmed, continueNeeds, continueNeedsLine, canReview, reviewEntries, withHeldOtherParty, shownReviewEntries, undecidedStoryOffers, boxOfferUndecided, questionOfferUndecided, offerKeyOfEntry, offerKeyOfQuestion, reviewOfferChoicesOf, type ReviewOfferChoice, changedAfterConfirm, initialAnswersOf, reviewQuestionField, inputRevision, notAnsweredYet, remainingEssentialQuestions, reviewBoxState, reviewPhase, reviewQuestionList, suggestInitialAnswers, type ReviewEntry } from "../../src/lib/case-system/intakeReview";
import { heldAnswer } from "../../src/lib/case-system/caseFile/heldAnswer";
import NextStepStatus, { nextStepPressed, useNextStepReading } from "./NextStepStatus";
import { WorkingNote } from "./Working";
import { UseSuggestion } from "./UseSuggestion";
import { supabase } from "../../src/lib/supabase/client";
import { earlierAnswerWords } from "../../src/lib/case-system/earlierAnswerWords";
import { savedStepOf } from "../../src/lib/case-system/savedStep";
import PartiesStep from "./PartiesStep";
import { DATE_BOX_EXAMPLE, NOT_KNOWN_YET } from "@/src/lib/case-system/copy/flowCopy";

/** What an answer with no line of its own is, in words. */
const HIDDEN_ANSWER_NAMES: Record<string, string> = {
  "sourced.answers": "Your answers to the questions about the law",
  "builder.triageState": "Your answers about where the family case stands",
  "guided.answeredIds": "The questions answered one at a time",
  "guided.earlierAnswers": "The questions answered one at a time",
  "guided.matchedClaimType": "The kind of claim chosen in the questions",
  "guided.facts": "An answer from the questions answered one at a time",
};

/** A stored choice such as "not-sure" or "moving-party", shown in words. */
const SLUG = /^[a-z]+(?:-[a-z]+)+$/;
const words = (value: string) => SLUG.test(value) ? value.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase()) : value;
/** A stored choice in the words the form shows ("respondent" reads as the form's own sentence). */
const shown = (entry: ReviewEntry, value: string) => entry.choices?.find(choice => choice.value === value)?.label ?? words(value);
/**
 * The step "Show my next step" waits on (the "Before you start" notice), brought to where the
 * person is looking: it sat below the button, out of sight (#477 re-test, case 11).
 */
function showWaitingStep(): boolean {
  const step = document.querySelector<HTMLElement>('[data-testid="first-use-acknowledgement"]');
  if (!step) return false;
  step.scrollIntoView({ behavior: "auto", block: "center" });
  step.querySelector<HTMLInputElement>('[data-testid="acknowledgement-checkbox"]')?.focus({ preventScroll: true });
  return true;
}
/** The sections of the whole forms and the one-at-a-time questions: a box there was shown to the person already. */
const FORM_SECTIONS = new Set(["small-claims", "civil", "family"]);
const empty = (value: ReviewEntry["value"]) => Array.isArray(value) ? value.length === 0 : typeof value === "string" ? !value.trim() : false;

/**
 * "Show my next step" on a confirmed case whose saved step is still current (savedStep.ts): the overview opens with that
 * step at once (app/builder/page.tsx shows it as saved), never worked out again (Chrome check of #544 on 99e2ec0, 7 Nov,
 * F10: about 70 s every time). True when it opened.
 */
function openSavedStep(recovery: NonNullable<ReturnType<typeof useIntakeRecovery>>): boolean {
  const view = recovery.getReview();
  if (!savedStepOf(recovery.getSavedMaster(), view, view.checkpoint.courtPath, recovery.getCaseId())) return false;
  const url = new URL(window.location.href);
  if (url.searchParams.get("step") === "results") return true;
  url.searchParams.set("step", "results");
  window.history.pushState(null, "", `${url.pathname}?${url.searchParams.toString()}`);
  return true;
}

export default function IntakeReviewPanel() {
  const recovery = useIntakeRecovery();
  const pathname = usePathname();
  const view = useSyncExternalStore(recovery?.subscribe ?? (() => () => {}), recovery?.getReview ?? (() => null), () => null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // Opening a confirmed intake to look at it is not a change (re-test 2026-10-18).
  const [viewing, setViewing] = useState(false);
  const [dates, setDates] = useState<Record<string, string>>({});
  // "Show my next step" with no intake on the page yet (the "Before you start" step is showing).
  const [waiting, setWaiting] = useState(false);
  // A guest pressed "Show my next step": the sign-in message is shown under it (B1).
  // While the next step is being worked out, the button says so and waits: pressed again, it
  // looked as if the second press did the work (case 11, live re-test 26 Oct).
  const working = useNextStepReading();
  // Waiting on the notice: once it is given, the next step is opened, on every route. The
  // notice holds the builder back while some routes still take a Continue, so asking them
  // first opened Small Claims' chooser with no next step and no word why (case 11).
  // The line ends with the work it waited for: a start queued until its route was on the page ran later, and the line
  // stayed after the next step appeared (Chrome check of #544, 6 Nov, F6). A failed start ends it too (its error shows).
  // The line is never shown again once the work it waited for has begun: `waiting` is cleared by this effect, which runs
  // after the frame in which the work ended, so that frame painted the line (browser-regression run 43490561082,
  // family: seen at 13.1 s; no-finish-line-while-working.spec.ts, frame by frame).
  const workSeen = useRef(false);
  const [workBegan, setWorkBegan] = useState(false);
  useEffect(() => {
    if (!waiting) { workSeen.current = false; setWorkBegan(false); return; }
    if (working) { workSeen.current = true; setWorkBegan(true); }
    else if (workSeen.current) {
      workSeen.current = false;
      setWaiting(false);
    }
  }, [waiting, working]);
  // A start waits for the "Before you start" notice (site owner, 15 Nov 2026): while it is not accepted (or not known yet:
  // it was still loading when the case page's start arrived, so the start was taken as begun and the button said
  // "Working out your next step" while the builder held the work), nothing is started and the button and the line say
  // "Finish the step shown below first". Once it is accepted (noticeStatus.ts), the start runs, once.
  const noticeWaits = useNoticeOutstanding();
  const [heldForNotice, setHeldForNotice] = useState(false);
  const holdForNotice = (): boolean => {
    const now = noticeOutstandingNow();
    if (now === false) return false;
    if (now === null) void loadNoticeStatus();
    showWaitingStep();
    setWaiting(true);
    setHeldForNotice(true);
    return true;
  };
  useEffect(() => {
    if (!heldForNotice || noticeWaits !== false || !recovery) return;
    setHeldForNotice(false);
    setWaiting(false);
    nextStepPressed();
    recovery.continueToGuidance();
  }, [heldForNotice, noticeWaits, recovery]);
  // The day of service is saved into a Timeline line, which trims it: typed key by key,
  // "October 12" lost its spaces (re-test 2026-10-18). It is kept as typed here and
  // saved, trimmed, when the person leaves the field.
  // A date box's typing, kept until it leaves the box, so its year can be asked first.
  const [dateDrafts, setDateDrafts] = useState<Record<string, string>>({});
  // The boxes the form already showed and the person left empty, opened again here with Change (one asker).
  const [openedNotFilled, setOpenedNotFilled] = useState<Record<string, boolean>>({});
  // "Pick everything that fits" in the panel: ticked here, saved together (#470 re-test:
  // the question closed after the first pick).
  const [picks, setPicks] = useState<Record<string, string[]>>({});
  // Questions answered here stay on screen with the answer shown, so the person can change
  // it, including back to what it was (#470 re-test: the question vanished after one answer).
  // Recorded in the saved case (the case file's answeredInReview), never in this page, so a reload,
  // a second tab or another screen shows the same list (fault 1, 31 Oct). Recorded before the answer
  // itself is put (not touched itself), so the answer's own save carries it.
  const keepShown = (id: string) => { if (recovery) writeAnswer(recovery, CASE_FILE_SECTION, "answeredInReview", withAnsweredInReview({ answeredInReview: recovery.read(CASE_FILE_SECTION, "answeredInReview") }, id).answeredInReview, { touched: false }); };
  const [fieldNotes, setFieldNotes] = useState<Record<string, string>>({});
  // ?change=<fact>: the case page's "Change" for that fact (CaseFilePanel), opened here with its choices.
  const [changeFact] = useState<SlotFact | null>(() => {
    if (typeof window === "undefined") return null;
    const asked = new URLSearchParams(window.location.search).get("change");
    return asked && (SLOT_FACTS as readonly string[]).includes(asked) ? asked as SlotFact : null;
  });
  useEffect(() => { if (changeFact) setViewing(true); }, [changeFact]);
  // ?change=parties (or the other party): the case page's "Change" for the parties opens the Parties step (rule 1).
  const [partiesAsked] = useState(() => typeof window !== "undefined" && ["parties", "otherParty"].includes(new URLSearchParams(window.location.search).get("change") ?? ""));
  useEffect(() => { if (!partiesAsked) return; setViewing(true); window.setTimeout(() => document.getElementById("parties")?.scrollIntoView({ behavior: "auto", block: "start" }), 80); }, [partiesAsked]);
  // ?next=start: the case page's "Show my next step" or "Update my next steps" (layout.tsx), pressed there once.
  // Started here once the intake is confirmed, as this page's own button does, and taken out of the address so a
  // reload does not start it again (founder's Chrome check of #543, 5 Nov: the link only opened this page).
  const [startAsked] = useState(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("next") === "start");
  const startedOnce = useRef(false);
  const startPhase = view ? reviewPhase(view.workflowStatus, view.checkpoint) : null;
  // Confirmed or not: the one confirmation (intakeReview.ts intakeIsConfirmed), never the stamp alone (round 0.3).
  const confirmed = useIntakeConfirmed();
  const startOutdated = view ? storyAnswersOutdated(view.checkpoint) : true;
  // Asked from the case page but the next step cannot start here (rule 7, site owner 6 Nov): said at the top of the
  // review, in place of doing nothing. "confirm": an answer changed since the case page drew its link (another tab, the
  // form); "story": the story changed since the questions read it.
  const [startBlocked, setStartBlocked] = useState<"confirm" | "story" | null>(null);
  useEffect(() => {
    if (!startAsked || startedOnce.current || !recovery || !view || pathname !== "/builder" || !startPhase || busy || working) return;
    // The saved case is read first: a case named in the address is judged on its own saved state, never on the empty start.
    if (recovery.getCaseId() && !recovery.getSavedMaster()) return;
    if (!confirmed || startOutdated) {
      startedOnce.current = true;
      const url = new URL(window.location.href);
      url.searchParams.delete("next");
      window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}`);
      setStartBlocked(startOutdated ? "story" : "confirm");
      window.setTimeout(() => document.querySelector<HTMLElement>('[data-testid="intake-review"]')?.scrollIntoView({ behavior: "auto", block: "start" }), 50);
      return;
    }
    startedOnce.current = true;
    const url = new URL(window.location.href);
    url.searchParams.delete("next");
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}`);
    if (openSavedStep(recovery)) return;
    if (holdForNotice()) return;
    nextStepPressed();
    setWaiting(!recovery.continueToGuidance());
  }, [startAsked, recovery, view, pathname, startPhase, confirmed, startOutdated, busy, working]);
  // "Show my next step" pressed while the review is still saving (Confirm's save ends a moment after the button
  // shows): kept, the button says "Saving…", and it runs when the save ends. A click is never ignored (rule 7;
  // founder's Chrome check of #544, step 13: the first click right after Confirm did nothing).
  const [nextQueued, setNextQueued] = useState(false);
  const pressNext = useRef<() => void>(() => {});
  useEffect(() => {
    pressNext.current = () => {
      if (!recovery) return;
      if (openSavedStep(recovery)) return;
      if (holdForNotice()) return;
      nextStepPressed();
      setWaiting(!recovery.continueToGuidance());
    };
  }, [recovery]);
  useEffect(() => {
    if (!nextQueued || busy || !confirmed) return;
    setNextQueued(false);
    pressNext.current();
  }, [nextQueued, busy, confirmed]);
  // "Review or correct initial information" pressed while the review is still saving: kept, and the review opens
  // when the save ends (rule 7; it was drawn disabled with no word why, and a click right after Confirm did nothing).
  const [viewQueued, setViewQueued] = useState(false);
  useEffect(() => {
    if (!viewQueued || busy) return;
    setViewQueued(false);
    setViewing(true);
  }, [viewQueued, busy]);
  // ?review=open: the case page's "Review and confirm" (layout.tsx), pressed there after an answer changed since
  // Confirm. The review is opened here once, as this page's own "Stop initial questions and review" opens it, and
  // the request is taken out of the address so a reload does not open it again (founder's Chrome check of #544, 5a:
  // the link opened the builder with the review closed and no Confirm on screen).
  const [reviewAsked] = useState(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("review") === "open");
  const reviewOpened = useRef(false);
  useEffect(() => {
    if (!reviewAsked || reviewOpened.current || !recovery || !view || pathname !== "/builder" || !startPhase || busy) return;
    reviewOpened.current = true;
    const url = new URL(window.location.href);
    url.searchParams.delete("review");
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}`);
    const toPanel = () => window.setTimeout(() => document.querySelector<HTMLElement>('[data-testid="intake-review"]')?.scrollIntoView({ behavior: "auto", block: "start" }), 50);
    if (confirmed) { setViewing(true); toPanel(); return; }
    if (startPhase === "reviewing" || !canReview(view.checkpoint)) { toPanel(); return; }
    setBusy(true); setError("");
    void recovery.transition("review", inputRevision(view.checkpoint))
      .catch((failure) => setError(failure instanceof Error ? failure.message : "Your review could not be opened. Please retry."))
      .finally(() => { setBusy(false); toPanel(); });
  }, [reviewAsked, recovery, view, pathname, startPhase, confirmed, busy]);
  // A review action's error ends when the review moves on: "Retry saving intake" finished the Confirm whose save
  // answered an error (Chrome check of #544 on a8c8cf57, 7 Nov, step 19), or the person changed an answer.
  useEffect(() => { setError(""); }, [startPhase]);
  if (!view || !recovery || pathname !== "/builder") return null;
  const { checkpoint, workflowStatus } = view;
  const phase = reviewPhase(workflowStatus, checkpoint);
  const revision = inputRevision(checkpoint);
  // Optional details with nothing in them are not shown (re-test 2026-10-18).
  // The saved case's own case file (its saved position too), the same one the results and case pages read (29 Oct).
  const savedMaster = recovery.getSavedMaster();
  const caseFileNow = caseFileOf(checkpoint, savedMaster ?? undefined);
  // The Small Claims questions route also shows the other party the record holds (B1; shown only, never confirmed by itself).
  // Still to answer: only what nobody has answered or said "not sure" to (the case file's one gate).
  const remaining = remainingEssentialQuestions(checkpoint, savedMaster ?? undefined);
  // One asker: an empty box whose fact one of these questions asks is not a second ask beside it (the question logs of
  // #563: the kind-of-dispute question and an empty "Issues" box, both the kind of claim, on one review).
  const askedByAQuestion = new Set(remaining.flatMap((question) => slotsOfQuestion(question.id)));
  // An answer set aside for an earlier version of the story keeps its box and its label ("Answered for an earlier version").
  const setAside = new Set(staleAnswerKeys(checkpoint));
  const setAsideKey = (entry: ReviewEntry) => `${entry.section}.${entry.nested ? `${entry.nested}.` : ""}${entry.field}`;
  const entries = shownReviewEntries(withHeldOtherParty(reviewEntries(checkpoint), checkpoint, caseFileNow)).filter((entry) => setAside.has(setAsideKey(entry)) || !(empty(entry.value) && !entry.fromStart && slotsOfQuestion(entry.field).some((fact) => askedByAQuestion.has(fact))));
  // Said "I don't know" or "not sure" anywhere (site owner, 31 Oct): a quiet line, never asked again here.
  // The facts with no question here; the questions' quiet lines come in the one list (notYet).
  const quietFacts = notAnsweredYet(checkpoint, savedMaster ?? undefined).filter(line => !line.question);
  /** The answer a civil or Family question holds now, as the form keeps it (Family's day of service in its Timeline). */
  const fieldValue = (id: string): unknown => checkpoint.courtPath === "civil" ? (checkpoint.sections.civil?.input as Record<string, unknown> | undefined)?.[id]
    : checkpoint.courtPath === "family" && id === "servedDate" ? familyTimelineValues(String(checkpoint.sections.family?.timeline ?? "")).servedDate
    : checkpoint.sections.family?.[id];
  // The one list, from the saved case only (intakeReview.ts reviewQuestionList): the questions still to
  // answer, those answered here (the case file's answeredInReview), and those said "not sure" (their
  // quiet line, notYet), each in its fixed place (reviewQuestionRank), so an answered one never jumps
  // (#471 re-test) and a reload or a second tab shows the same list (fault 1, 31 Oct). Nothing about it
  // is held in this page.
  const shownQuestions = reviewQuestionList(checkpoint, savedMaster ?? undefined);
  const unknowns = Array.isArray(checkpoint.sections.builder?.initialUnknowns) ? checkpoint.sections.builder.initialUnknowns as string[] : [];
  /** Fault 2 (31 Oct): an answer given to a question marked "I do not know yet" is the latest answer, so the mark goes (latest answer wins). */
  const clearUnknown = (id: string) => { const current = recovery?.read("builder", "initialUnknowns"); if (recovery && Array.isArray(current) && current.includes(id)) writeAnswer(recovery, "builder", "initialUnknowns", current.filter(item => item !== id), { fromReview: true }); };
  /** "I do not know yet" for a review question, ticked or taken back (the review's own record, builder.initialUnknowns). */
  const setUnknown = (id: string, unknown: boolean) => { const current = Array.isArray(recovery.read("builder", "initialUnknowns")) ? recovery.read("builder", "initialUnknowns") as string[] : []; writeAnswer(recovery, "builder", "initialUnknowns", unknown ? [...current.filter(item => item !== id), id] : current.filter(item => item !== id), { fromReview: true }); };  const unknownBox = (id: string) => <label className="mt-1 block"><input type="checkbox" data-testid="intake-unknown" checked={unknowns.includes(id)} disabled={busy} onChange={event => setUnknown(id, event.target.checked)} /> I do not know yet</label>;
  const suggestions = suggestInitialAnswers(checkpoint);
  /*
   * THREE CHOICES ON EACH STORY OFFER, NO TICK (site owner, 12 Nov 2026). "Use the suggestion" is Yes; beside it
   * "No, that's not right" (answer it plainly) and "I'm not sure" (add it when you know; a question is marked
   * "I do not know yet", as its own box does). Shown by the same rule that counts them (intakeReview.ts), so
   * Continue never waits on a choice that is not on the page.
   */
  const offerChoices = reviewOfferChoicesOf(checkpoint);
  const chooseOffer = (key: string, choice: ReviewOfferChoice, questionId?: string) => {
    const current = recovery.read("builder", "reviewOfferChoices");
    writeAnswer(recovery, "builder", "reviewOfferChoices", { ...(current && typeof current === "object" && !Array.isArray(current) ? current as Record<string, unknown> : {}), [key]: choice }, { fromReview: true });
    if (choice === "unsure" && questionId) setUnknown(questionId, true);
  };
  // The review's offers are made with the one three-choice control (UseSuggestion.tsx; Chrome check of #550, 8.3: the first
  // button read "Use the suggestion"). Its No and Not sure are this panel's own choices; shown on their own only where no
  // offer control is on the line.
  const offeredHere = new Set<string>();
  const reviewOffer = (key: string, questionId: string | undefined, props: Omit<Parameters<typeof UseSuggestion>[0], "offer" | "onNo" | "onUnsure" | "noTestId" | "unsureTestId">) => {
    offeredHere.add(key);
    return <span className="mt-1 block" data-testid="review-offer-choices" data-offer={key}><UseSuggestion {...props} offer={{ key, fact: null, recordedBy: "screen" }} noTestId="review-offer-no" unsureTestId="review-offer-unsure" onNo={() => chooseOffer(key, "no", questionId)} onUnsure={() => chooseOffer(key, "unsure", questionId)} /></span>;
  };
  const otherChoices = (key: string, questionId?: string) => offeredHere.has(key) ? null : <span className="mt-1 flex flex-wrap gap-2" data-testid="review-offer-choices" data-offer={key}>
    <button type="button" data-testid="review-offer-no" disabled={busy} onClick={() => chooseOffer(key, "no", questionId)} className="rounded border px-3 py-1">No, that&apos;s not right</button>
    <button type="button" data-testid="review-offer-unsure" disabled={busy} onClick={() => chooseOffer(key, "unsure", questionId)} className="rounded border px-3 py-1">I&apos;m not sure</button>
  </span>;
  const story = storyOf(checkpoint.sections);
  // The notices the case file's checked facts give (nextStepPractical.ts noticesOfFacts, item B2): the urgent 10-day box reads them,
  // never the story's words. Signed in: there are no guest cases (6 Dec 2026).
  const notices = caseNoticesOf(flowCaseFileOf(checkpoint, savedMaster ?? undefined, true));
  const legacy = workflowStatus.intakeCompleted === true && !workflowStatus.intakeReview;
  const showEntries = phase === "reviewing" || (confirmed && viewing);
  // The guided questions read an earlier story: no next step from them, on any route.
  // Answers based on an earlier version of the story, in any area (storyBasis.ts).
  const questionsOutdated = storyAnswersOutdated(checkpoint);
  const staleKeys = new Set(staleAnswerKeys(checkpoint));
  // Small Claims answers set aside by a story change, shown with their question (not wiped).
  const staleInitial: Record<string, string> = Object.fromEntries(Object.entries(initialAnswersOf(checkpoint)).filter(([id]) => staleKeys.has(`builder.initialAnswers.${id}`)));
  const shownKeys = new Set(entries.map(entry => `${entry.section}.${entry.nested ? `${entry.nested}.` : ""}${entry.field}`));
  const hiddenStale = [...staleKeys].filter(key => !shownKeys.has(key) && !key.startsWith("builder.initialAnswers."));
  const fresh = { ...checkpoint, sections: freshSections(checkpoint) };
  // The case file (caseFile.ts): an empty box whose fact was given, or answered "not sure",
  // somewhere else shows that answer instead of asking for it again.
  const caseFile = caseFileNow;
  // Each box by the one rule (intakeReview.ts reviewBoxState): an answer given elsewhere is shown in
  // place of an empty box; a fact said "not sure" anywhere shows the quiet line, never a box asking for
  // it again (site owner, 31 Oct: it replaced option 1's one more offer here).
  // Through the one asker (caseFile/missingFacts.ts heldAnswer): the slot it says is held, never a story guess.
  const heldSlot = (entry: ReviewEntry) => { const decision = heldAnswer(caseFile, entry.field); return reviewBoxState(entry, caseFile) === "held" && decision ? decision.slot : null; };
  const notYetFact = (entry: ReviewEntry) => { const decision = heldAnswer(caseFile, entry.field); return reviewBoxState(entry, caseFile) === "not-yet" && decision ? decision.fact : undefined; };
  // ONE CHANGE PATH (rule 6, 31 Oct): a fact changed or removed with "Change" shows the case file's
  // value on its box, never the form's own older copy; so does the fact the case page asked to change.
  const changedFact = (field: string): [SlotFact, Slot] | null => slotsOfQuestion(field).map(fact => [fact, caseFile[fact]] as [SlotFact, Slot]).find(([fact, slot]) => slot.changed || (fact === "claimKind" && slot.state === "answered") || (fact === changeFact && (slot.state === "answered" || slot.removed))) ?? null;
  const court = checkpoint.courtPath;
  // Facts with no box of their own here (the Small Claims kind of claim), held, changed, or asked for from the case page.
  const covered = new Set(entries.flatMap(entry => slotsOfQuestion(entry.field)));
  // A fact settled as "not sure" (the one function, factStatus.ts) is never offered for a change here; an unconfirmed one is.
  const extraFacts = SLOT_FACTS.filter(fact => !covered.has(fact) && changeChoices(fact, court) && !(factStatus(caseFile, fact) === "settled" && caseFile[fact].state === "unsure") && (fact === changeFact || caseFile[fact].changed || (fact === "claimKind" && caseFile[fact].state === "answered")));
  /** A held answer in words, as every screen shows it (the kind of claim through claimKindOf). */
  const heldWords = (file: CaseFile, fact: SlotFact | undefined, slot: Slot) => fact === "otherParty" && slot.state === "answered" && otherPartyOf(file).held ? otherPartyOf(file).words : fact === "side" && slot.state === "answered" && sideLabelOf(sideWordOf(slot.value), file.area) ? sideLabelOf(sideWordOf(slot.value), file.area) : fact === "claimKind" && slot.state === "answered" ? claimKindOf(file, inWords).words ?? slotText(slot, formatForPerson) : Array.isArray(slot.value) ? inWords(slot.value) : slotText(slot, formatForPerson);
  /**
   * An answered question's answer as the case file holds it, when another answer to the same fact now holds it (the
   * form's own box changed after the review's answer): the review never shows the older answer as current (carry
   * spec, review route: "$6,400" shown after the form changed it to "$7,250", once the answered list was saved).
   * Null when the case file's value is this question's own answer.
   */
  const caseFileWords = (id: string): string | null => {
    for (const fact of slotsOfQuestion(id)) {
      const slot = caseFileNow[fact];
      if (slot.state !== "answered") continue;
      const own = slot.source?.kind === "answer" && (slot.source.question === `review:${id}` || slot.source.question.endsWith(`:${id}`));
      return own ? null : heldWords(caseFileNow, fact, slot);
    }
    return null;
  };
  /**
   * The words of a question's answer as the record reads them now, the question's own answer included: words built
   * from amounts follow the amount held (caseFile.ts wordsFollowHeldAmount; Chrome milestone test of #550, row 17: "What
   * outcome ... Answered:" kept $5,000 / $450 / $18.45 after the amount was changed to $5,100). What the person wants is
   * built from amounts, so it always reads the record; any other answer reads it when the record holds something other
   * than the answer's own words (the amount changed to $2,650 in the review's box shows $2,650: full local run of
   * 4d1ae680), and otherwise keeps the words the person gave ("2026-05-12" stays as typed: full local run of 3774a858).
   */
  const recordWords = (id: string, given?: unknown): string | null => {
    for (const fact of slotsOfQuestion(id)) {
      const slot = caseFileNow[fact];
      if (fact !== "wants" && typeof given === "string" && String(slot.value ?? "").trim() === given.trim()) continue;
      if (slot.state === "answered") return heldWords(caseFileNow, fact, slot);
    }
    return null;
  };
  /** The held line: the answer, where it came from, and "Change" (ChangeAnswer, the one write path). */
  const heldLine = (fact: SlotFact | undefined, slot: Slot, ariaLabel: string, name?: string) => {
    const atStart = !slot.changed && slot.source?.kind === "answer" && slot.source.question.startsWith("situation:");
    return <p className="mt-1" data-testid="intake-entry-held" data-fact={fact} data-removed={slot.removed ? "true" : undefined} aria-label={ariaLabel}>
      {name ? <span className="font-semibold">{name}: </span> : null}{slot.removed ? "Removed" : heldWords(caseFile, fact, slot)}{" "}
      <span className="text-[#4d675f]">({slot.removed ? "you removed this answer; it is not asked again" : `your answer ${atStart ? "at the start; change it at the top of the page" : slot.changed ? "as you changed it; it is not asked again" : "already given; it is not asked again"}`})</span>
      {fact === "otherParty" && caseFile.parties.recorded ? <a data-testid="change-parties" href="#parties" className="ml-1 font-semibold text-[#2f7d67] underline">Change</a> : fact && !atStart ? <ChangeAnswer key={`${fact}:${String(slot.value)}:${slot.removed ? "removed" : ""}`} fact={fact} court={court} startOpen={fact === changeFact} current={slot.value} /> : null}
    </p>;
  };
  async function act(action: "review" | "collect" | "confirm") {
    if (!recovery || busy) return;
    setBusy(true); setError("");
    try { await recovery.transition(action, revision); setViewing(false); }
    catch (failure) { setError(failure instanceof Error ? failure.message : "Your review could not be saved. Please retry."); }
    finally { setBusy(false); }
  }
  /** Edits made here are review edits: a confirmed intake goes back to reviewing, not to the start. */
  function edit(entry: ReviewEntry, value: ReviewEntry["value"]) {
    if (!recovery) return;
    // The day of service lives in the Family Timeline, as the form keeps it.
    if (entry.section === "family" && entry.field === "servedDate") {
      writeAnswer(recovery, "family", "timeline", withServedDate(String(recovery.read("family", "timeline") ?? ""), String(value)), { external: true, fromReview: true, reaffirm: true, facts: { servedDate: value } });
      return;
    }
    // Given here, even unchanged, it is an answer to the current story (#471 re-test).
    if (entry.nested) writeAnswer(recovery, entry.section, entry.nested, { ...(recovery.read(entry.section, entry.nested) as Record<string, unknown>), [entry.field]: value }, { external: true, fromReview: true, reaffirm: entry.field });
    else writeAnswer(recovery, entry.section, entry.field, value, { external: true, fromReview: true, reaffirm: true });
  }
  /**
   * An answer to an earlier version of the story that has no line or question here (the
   * law questions' answers, the Family triage, the guided questions' own record): kept or
   * set aside here, so it never blocks Confirm out of sight (#471 re-test: civil stayed
   * blocked after every answer shown was given again).
   */
  /** The answer itself, in words: never a question id, a kind's id or "[object Object]" (earlierAnswerWords.ts). */
  function shownAnswer(key: string): string {
    const [section, field, inner] = key.split(".");
    const value = inner === undefined ? checkpoint.sections[section]?.[field] : (checkpoint.sections[section]?.[field] as Record<string, unknown> | undefined)?.[inner];
    return earlierAnswerWords(value);
  }
  function keepOrSetAside(key: string, keep: boolean) {
    if (!recovery) return;
    const [section, field, inner] = key.split(".");
    const current = recovery.read(section, field);
    if (inner !== undefined) {
      const record = { ...((current as Record<string, unknown> | undefined) ?? {}) };
      if (!keep) delete record[inner];
      writeAnswer(recovery, section, field, record, { external: true, fromReview: true, reaffirm: keep ? inner : undefined });
      return;
    }
    const empty = Array.isArray(current) ? [] : current && typeof current === "object" ? {} : typeof current === "string" ? "" : null;
    writeAnswer(recovery, section, field, keep ? current : empty, { external: true, fromReview: true, reaffirm: keep ? true : undefined });
  }
  /** The person's answer to an initial question; a chosen side also fills an empty side field in the form. */
  /** A civil or Family remaining question, answered in the panel: written into that form's own field. */
  function answerField(questionId: string, value: string | string[]) {
    const court = checkpoint.courtPath;
    if (!recovery || (court !== "civil" && court !== "family")) return;
    // Every write here tells the form (external): without it the form never saw the answer
    // and wrote its own value back (#470 re-test: the served date was "rejected", the role
    // showed "Select your role", "Nothing filed yet" reached no analysis).
    if (court === "family" && questionId === "servedDate") {
      // Family keeps the day of service in its Timeline, as the form does.
      keepShown(questionId);
      writeAnswer(recovery, "family", "timeline", withServedDate(String(recovery.read("family", "timeline") ?? ""), String(value)), { external: true, fromReview: true, reaffirm: true, facts: { servedDate: value } });
      clearUnknown(questionId);
      return;
    }
    keepShown(questionId);
    clearUnknown(questionId);
    // Answered again here: based on the current story even when the value is the same
    // (#470 re-test: re-choosing the same side never cleared "earlier version").
    if (court === "civil") {
      const input = (recovery.read("civil", "input") as Record<string, unknown> | undefined) ?? {};
      writeAnswer(recovery, "civil", "input", { ...input, [questionId]: value }, { external: true, fromReview: true, reaffirm: questionId });
    } else writeAnswer(recovery, "family", questionId, value, { external: true, fromReview: true, reaffirm: true });
    // Chosen here by the person, so their own side and filings (stageFromAnswers.ts).
    if (questionId === "yourRole") {
      const set = recovery.read(court, "personSet");
      writeAnswer(recovery, court, "personSet", [...new Set([...(Array.isArray(set) ? set : []), "yourRole"])], { touched: false, external: true });
    }
    if (questionId === (court === "civil" ? "documents" : "filedDocuments")) writeAnswer(recovery, court, "personDocuments", Array.isArray(value) ? value : [value], { touched: false, external: true });
  }
  /** A typed answer to a civil or Family question: kept only once the field's own check passes. */
  function typedField(questionId: string, needsMore?: (value: string) => string | null) {
    const typed = (dates[questionId] ?? "").trim();
    // An answered box emptied and left: a removal (founder, 2 Nov and 4 Nov: clearing an answered box always records
    // a removal; before G2 nothing was saved and the old answer stayed, in all three courts).
    if (!typed) { const held = fieldValue(questionId); if (dates[questionId] !== undefined && !(held === undefined || held === null || held === "" || (Array.isArray(held) && held.length === 0))) answerField(questionId, ""); return; }
    const more = needsMore?.(typed) ?? null;
    setFieldNotes(current => ({ ...current, [questionId]: more ?? "" }));
    if (!more) answerField(questionId, typed);
  }

  function answer(questionId: string, value: string) {
    if (!recovery) return;
    // From the store as it is now, not as last drawn: typing an amount and then clicking "No"
    // straight away saved the click over the amount (re-test round 7).
    const now = recovery.getReview().checkpoint;
    keepShown(questionId);
    writeAnswer(recovery, "builder", "initialAnswers", { ...initialAnswersOf({ ...now, sections: freshSections(now) }), [questionId]: value }, { fromReview: true, reaffirm: questionId });
    clearUnknown(questionId);
    const input = recovery.read("small-claims", "input") as Record<string, unknown> | undefined;
    // The form's box has two words ("plaintiff" / "defendant"), taken from the one owner's reading of the answer. An answer
    // that names neither side writes nothing: it is never guessed as the plaintiff.
    const boxWord = retrievalSideOf(sideWordOf(value));
    if (questionId === "sc-orient-role" && input && boxWord && retrievalSideOf(sideWordOf(input.yourRole)) === null) {
      writeAnswer(recovery, "small-claims", "input", { ...input, yourRole: boxWord }, { external: true, fromReview: true });
    }
  }
  // THE REVIEW IS A SUMMARY (site owner, 11 and 12 Nov 2026): a value the person typed or confirmed is known and never asks
  // for confirmation, and there is no tick. Only an offer from the story not yet decided waits, for its own choice.
  const offersLeft = phase === "reviewing" ? undecidedStoryOffers(checkpoint, savedMaster ?? undefined) : 0;
  // The one rule for every continue button (intakeReview.ts continueNeeds): this Continue, its line, and the routes' own.
  const needs = continueNeeds(checkpoint, workflowStatus, savedMaster ?? undefined);
  // A scroll to the panel stops below the 77px sticky header (L46): the page's scroll-padding-top (globals.css) does it for every scroll.
  return <section className="mx-auto my-4 max-w-6xl rounded-2xl border border-[#d8e6df] bg-white p-6" data-testid="intake-review" data-phase={phase}>
    <h2 className="text-xl font-bold">{confirmed ? "Initial intake confirmed" : phase === "reviewing" ? (offersLeft > 0 ? "Review your initial case information" : "Here is what we have") : "Your initial case information"}</h2>
    {startBlocked === "confirm" && !confirmed ? <p data-testid="next-start-blocked" role="alert" className="mt-3 text-sm font-semibold text-[#8a4b12]">Your next step was not shown yet: an answer changed since you last continued. Look over the summary below and press Continue, then choose &quot;Show my next step&quot;.</p> : null}
    {startBlocked === "story" && questionsOutdated ? <p data-testid="next-start-blocked" role="alert" className="mt-3 text-sm font-semibold text-[#8a4b12]">Your next step was not shown yet: your story has changed since the questions read it. Start the questions again first, so your next step comes from what you have now.</p> : null}
    {checkpoint.courtPath !== "family" && municipalNoticeFirst(notices, story) && <aside aria-label="Urgent procedural warning" className="my-4"><h3 className="font-bold">Urgent procedural warning — check this while completing intake</h3><MunicipalNoticeFirst story={story} notices={notices} /></aside>}
    {legacy && <p>This case was completed before explicit review was introduced. There is no recorded confirmation under the new review process.</p>}
    <p>Initial questions establish your situation, side, what has happened, relevant dates and what you want. Evidence details and additional research are optional later work.</p>
    <p>You can stop initial questioning and review once your city and situation are recorded. Details you do not know can stay unknown; {phase === "reviewing" ? "continuing" : "confirmation"} does not supply missing facts.</p>
    {showEntries && <>
      <p>{confirmed ? "This is what you confirmed. Changing anything here means confirming again." : "Edit the information below, or return to the intake controls to change choices. Empty answers remain unknown."}</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {entries.map(entry => { const changed = changedFact(entry.field); const held = changed ? changed[1] : heldSlot(entry); const notYet = changed || held ? undefined : notYetFact(entry); const heldFact = changed ? changed[0] : held ? slotsOfQuestion(entry.field).find(fact => caseFile[fact] === held) : undefined;
          // A box the form (or the one-at-a-time questions) already showed and the person left empty is listed once, "Not filled
          // in yet" with Change, never asked again here (site owner, 23 Nov 2026; the question logs of #563: "Service details").
          const entryKey = `${entry.section}:${entry.nested ?? ""}:${entry.field}`;
          const notFilled = !held && !notYet && !changed && !staleKeys.has(`${entry.section}.${entry.nested ? `${entry.nested}.` : ""}${entry.field}`) && FORM_SECTIONS.has(entry.section) && empty(entry.value) && !entry.fromStart && !entry.answeredElsewhere && !(entry.fromStory && !offerChoices[offerKeyOfEntry(entry)]) && !openedNotFilled[entryKey];
          return <div key={`${entry.section}:${entry.nested ?? ""}:${entry.field}`} data-testid="intake-entry" data-field={entry.field} data-empty={empty(entry.value) && !entry.fromStart && !held && !notYet && !notFilled ? "true" : "false"} className="block text-sm">
          {entry.label}{!entry.essential && " (optional later detail)"}
          {entry.hint && empty(entry.value) && <span className="block text-[#4d675f]">{entry.hint}</span>}
          {offerChoices[offerKeyOfEntry(entry)] === "unsure" && empty(entry.value) && !notYet ? <span data-testid="review-offer-unsure-note" className="block text-[#4d675f]">{NOT_KNOWN_YET}.</span> : null}
          {entry.fromStory && empty(entry.value) && !notYet && !offerChoices[offerKeyOfEntry(entry)] ? reviewOffer(offerKeyOfEntry(entry), undefined, { testId: "intake-entry-from-story", disabled: busy, onUse: () => edit(entry, entry.fromStory!.value), what: entry.fromStory.value.length > 160 ? `${entry.fromStory.value.slice(0, 157)}…` : entry.fromStory.value, className: "rounded border px-3 py-1 text-left text-sm" }) : null}
          {boxOfferUndecided(entry, caseFile, offerChoices) ? otherChoices(offerKeyOfEntry(entry)) : null}
          {staleKeys.has(`${entry.section}.${entry.nested ? `${entry.nested}.` : ""}${entry.field}`) && <span data-testid="intake-answer-stale" className="block text-[#7a4b12]">Answered for an earlier version of your story. Answer it again, or start the questions again.</span>}
          {/* The story: a draft saved with "Save story", as in the form (#470 re-test: typing here
              changed the story at once and set every answer aside). */}
          {held ? heldLine(heldFact, held, `Review: ${entry.label}`)
          : notYet ? <NotAnsweredYet fact={notYet} court={court} startOpen={notYet === changeFact} />
          : entry.section === STORY_SECTION && entry.field === "text" ? <div className="mt-1"><StoryEditor section={checkpoint.courtPath} story={String(entry.value)} onSave={text => edit(entry, text)} startOpen draftField="reviewStoryDraft" label={`Review: ${entry.label}`} heading={null} showStory={false} ids={{ toggle: "review-story-edit", draft: "review-story-draft", save: "review-story-save" }} /></div>
          : notFilled ? <p className="mt-1" data-testid="intake-entry-not-filled" aria-label={`Review: ${entry.label}`}>{NOT_FILLED_IN_YET}. <button type="button" data-testid="intake-entry-not-filled-change" onClick={() => setOpenedNotFilled((now) => ({ ...now, [entryKey]: true }))} className="font-semibold text-[#2f7d67] underline">{CHANGE_LINK}</button></p>
          : entry.answeredElsewhere && empty(entry.value) ? <p className="mt-1" data-testid="intake-entry-answered-elsewhere" aria-label={`Review: ${entry.label}`}>{entry.answeredElsewhere.value}{" "}<button type="button" disabled={busy} onClick={() => edit(entry, entry.answeredElsewhere!.value)} className="text-[#2f7d67] underline">Change</button><span className="block text-xs text-[#4d675f]">{entry.answeredElsewhere.quote}</span></p>
          : entry.fromStart ? <p className="mt-1" data-testid="intake-entry-from-start" aria-label={`Review: ${entry.label}`}>{Array.isArray(entry.value) ? entry.value.map(value => shown(entry, value)).join(", ") : typeof entry.value === "string" ? shown(entry, entry.value) : String(entry.value)} <span className="text-[#4d675f]">{FROM_YOUR_START_ANSWERS}</span></p>
          : Array.isArray(entry.value) ? <div role="group" aria-label={`Review: ${entry.label}`}>{entry.value.length ? entry.value.map(value => <label key={value} className="mr-3 block"><input type="checkbox" checked disabled={busy} onChange={() => edit(entry, (entry.value as string[]).filter(item => item !== value))} /> {shown(entry, value)}</label>) : <span>Not recorded</span>}</div>
            : typeof entry.value === "boolean" ? <div role="group" aria-label={`Review: ${entry.label}`} className="mt-1 flex gap-2">{/* Yes or No, the answer marked: an unticked box read the same as no answer (#470 re-test: "nothing filed" showed no "Claim Filed" tick). */}{([true, false] as const).map(choice => <button key={String(choice)} type="button" data-testid="intake-entry-yes-no" aria-pressed={entry.value === choice} disabled={busy} onClick={() => edit(entry, choice)} className="rounded border px-3 py-1 aria-pressed:bg-[#e3efe9] aria-pressed:text-[#10231f]">{choice ? "Yes" : "No"}</button>)}</div>
              : typeof entry.value === "string" && (entry.choices || SLUG.test(entry.value)) ? <p className="mt-1" aria-label={`Review: ${entry.label}`}>{shown(entry, entry.value)} <span className="text-[#4d675f]">(change this in the intake controls)</span></p>
                : typeof entry.value === "string" && isDateQuestion(entry.question ?? entry.label, { dateQuestion: entry.section === "family" && entry.field === "servedDate" }) ? (() => {
                  /* Every box whose question asks for a date asks for its year, as in the questions (#470 re-test: Family's "October 6" was kept; step 1 reviewer: civil's "When and how you were served" was not checked here). */
                  const key = `entry:${entry.section}:${entry.field}`;
                  const draft = dateDrafts[key];
                  return <>{fieldNotes[key] ? <p data-testid="intake-entry-needs-more" className="mt-1 text-sm text-[#8a4b12]">{fieldNotes[key]}</p> : null}<input type="text" aria-label={`Review: ${entry.label}`} className="mt-1 block w-full rounded border p-2" placeholder="For example: October 12, 2026" value={draft ?? String(entry.value)} disabled={busy} onChange={event => setDateDrafts(current => ({ ...current, [key]: event.target.value }))} onBlur={() => afterPointer(() => (() => { if (draft === undefined) return; const typed = draft.trim(); const servedDate = entry.section === "family" && entry.field === "servedDate"; const more = typed ? dateAnswerCheck(entry.question ?? entry.label, typed, { dateQuestion: servedDate, oneDate: servedDate }) : null; setFieldNotes(current => ({ ...current, [key]: more ?? "" })); if (more) return; edit(entry, typed); setDateDrafts(current => { const next = { ...current }; delete next[key]; return next; }); })())} onKeyDown={event => { if (event.key === "Enter") (event.target as HTMLInputElement).blur(); }} /></>;
                })()
                : (() => {
                  /* Typed here, saved when the person leaves the box (as the questions' own boxes are): a saved answer to a fact
                     held from another place is the newest answer (caseFile.ts followAnswer) and the box then shows the held
                     line with "Change", so saving key by key turned the box into that line at the first key (1 Nov). */
                  const key = `entry:${entry.section}:${entry.field}`;
                  const draft = dateDrafts[key];
                  const save = () => { if (draft === undefined) return; if (typeof entry.value === "number") { if (draft.trim() && Number.isFinite(Number(draft))) edit(entry, Number(draft)); } else if (draft.trim() || String(entry.value).trim()) edit(entry, draft); setDateDrafts(current => { const next = { ...current }; delete next[key]; return next; }); };
                  return <textarea aria-label={`Review: ${entry.label}`} className="mt-1 block min-h-20 w-full rounded border p-2" value={draft ?? String(entry.value)} disabled={busy} onChange={event => setDateDrafts(current => ({ ...current, [key]: event.target.value }))} onBlur={() => afterPointer(save)} />;
                })()}
        </div>; })}
      </div>
      {extraFacts.length > 0 && <div className="mt-4 grid gap-2 text-sm" data-testid="intake-held-facts">{extraFacts.map(fact => <div key={fact}>{heldLine(fact, caseFile[fact], `Review: ${factLabel(fact, caseFile)}`, factLabel(fact, caseFile))}</div>)}</div>}
      {/* Facts said "not sure" with no box and no question here: the quiet line, with "Add it" (site owner, 31 Oct). */}
      {quietFacts.length > 0 && <div className="mt-4 grid gap-2 text-sm" data-testid="intake-not-answered-yet">{quietFacts.map(line => <NotAnsweredYet key={line.id} fact={line.facts[0]} court={court} name={factLabel(line.facts[0], caseFile)} startOpen={line.facts[0] === changeFact} />)}</div>}
      {phase === "reviewing" && hiddenStale.length > 0 && <fieldset className="mt-5" data-testid="intake-hidden-stale"><legend>Other answers given for an earlier version of your story</legend>{hiddenStale.map(key => <div key={key} className="my-3" data-testid="intake-hidden-stale-item" data-key={key}>
        <p className="font-semibold">{HIDDEN_ANSWER_NAMES[key] ?? HIDDEN_ANSWER_NAMES[key.split(".").slice(0, 2).join(".")] ?? "An earlier answer"}</p>
        <p className="whitespace-pre-line text-[#4d675f]">{shownAnswer(key)}</p>
        <button type="button" data-testid="intake-hidden-keep" disabled={busy} onClick={() => keepOrSetAside(key, true)} className="mr-2 rounded border px-3 py-1">Keep it</button>
        <button type="button" data-testid="intake-hidden-set-aside" disabled={busy} onClick={() => keepOrSetAside(key, false)} className="rounded border px-3 py-1">Set it aside</button>
      </div>)}</fieldset>}
      {/* Remaining means not yet known: the list is the case file's (remainingEssentialQuestions -> the one asker);
          a question answered here moves to its own group, still changeable, never under "Remaining" (owner's
          Chrome check, 31 Oct: "What is the case about?" stayed listed as remaining after "Dividing property"
          was saved). */}
      {phase === "reviewing" && shownQuestions.length > 0 && <fieldset className="mt-5" data-testid="intake-initial-questions"><legend>Initial questions</legend><p><span data-testid="intake-remaining-count">{(() => { const left = shownQuestions.filter(question => !question.answered && !question.notYet).length; return left === 0 ? "Nothing here is still to answer." : `${left} still to answer.`; })()}</span> Answer these here or in the intake controls, or record that you do not know. A suggestion read from your story is only a suggestion until you choose it. Evidence research is optional.</p>{shownQuestions.map(question => {
        const bank = QUESTION_BANK.find(item => item.id === question.id);
        const suggested = suggestions[question.id];
        const answered = question.answered;
        // Said "not sure" (here or anywhere): the quiet line in its place, never the question again (site owner, 31 Oct).
        const quiet = question.notYet;
        const fact = quiet?.facts.find(item => changeChoices(item, court));
        // "Add it" takes back "I do not know yet", so the question's own box opens again and the answer typed
        // there is the latest (it clears the mark and keeps its place: fault 2, 1 Nov), when this review's tick is
        // the only "not sure" for its facts, or no fact can be added through "Change" (the day a claim was issued).
        // A fact also said "not sure" elsewhere is added through "Change" (the one change path).
        const onlyTickedHere = Boolean(quiet?.markedHere) && Boolean(quiet?.facts.every(item => caseFileNow[item].source?.kind === "answer" && caseFileNow[item].source?.question === `review:${question.id}`));
        const reopen = quiet && quiet.markedHere && (!fact || onlyTickedHere) ? <>{" "}<button type="button" data-testid="not-answered-yet-add" disabled={busy} onClick={() => setUnknown(question.id, false)} className="font-semibold text-[#2f7d67] underline">{ADD_IT_LATER}</button></> : undefined;
        return <div key={question.id} className="my-4" data-testid="intake-initial-question" data-question={question.id} data-answered={quiet ? "not-yet" : answered ? "true" : "false"} data-unknown={unknowns.includes(question.id) ? "true" : "false"}>
          <p className="font-semibold">{question.label}</p>
          {/* The quiet line in the answers' place; the tick stays the same box (same place in the row), so ticking it keeps it. */}
          {quiet ? <NotAnsweredYet fact={fact ?? quiet.facts[0]} court={court} startOpen={Boolean(fact) && fact === changeFact} control={reopen} /> : <>
          {/* Answered, it keeps its place (owner, earlier rule) and says so with the answer in words, never
              counted as still to answer (owner's Chrome check, 31 Oct). A typed answer is shown here as words, not
              only in its box. */}
          {answered ? (() => { const given = bank ? initialAnswersOf(fresh)[question.id] : fieldValue(question.id); const words = recordWords(question.id, given) ?? (Array.isArray(given) ? given.map(value => reviewQuestionField(checkpoint.courtPath, question.id, checkpoint)?.options.find(option => option.value === value)?.label ?? String(value)).join(", ") : typeof given === "string" ? given : ""); return <p data-testid="intake-question-answered" className="text-sm text-[#2f7d67]">{words ? `Answered: ${withFullStop(words)}` : "Answered."} You can change it here.</p>; })() : null}
          {staleInitial[question.id] ? <p data-testid="intake-answer-stale" className="text-[#7a4b12]">Answered for an earlier version of your story: &ldquo;{staleInitial[question.id]}&rdquo;. <button type="button" data-testid="intake-keep-answer" disabled={busy} onClick={() => answer(question.id, staleInitial[question.id])} className="underline">Keep this answer</button> or choose again.</p> : null}
          {bank?.answerType === "choice" && Array.isArray(bank.choices) && <div className="mt-1 flex flex-wrap gap-2">{bank.choices.map(choice => <button key={choice} type="button" disabled={busy} aria-pressed={initialAnswersOf(fresh)[question.id] === choice} onClick={() => answer(question.id, choice)} className="rounded border px-3 py-1 aria-pressed:bg-[#e3efe9] aria-pressed:text-[#10231f]">{choice}</button>)}{suggested && !answered && bank.choices.includes(suggested) && !offerChoices[offerKeyOfQuestion(question.id)] ? reviewOffer(offerKeyOfQuestion(question.id), question.id, { testId: "intake-use-suggestion", disabled: busy, onUse: () => answer(question.id, suggested), what: suggested, className: "rounded border px-3 py-1" }) : null}</div>}
          {bank?.answerType === "yes-no" && <div className="mt-1 flex flex-wrap gap-2">{["Yes", "No"].map(choice => <button key={choice} type="button" disabled={busy} aria-pressed={initialAnswersOf(fresh)[question.id] === choice} onClick={() => answer(question.id, choice)} className="rounded border px-3 py-1 aria-pressed:bg-[#e3efe9] aria-pressed:text-[#10231f]">{choice}</button>)}</div>}
          {/* Typed answers save when the person leaves the box (Enter too): a value typed but never "used" counted for nothing (re-test round 7). */}
          {bank && ["date", "amount", "short-text"].includes(bank.answerType) && <div className="mt-1 flex flex-wrap items-center gap-2"><input type="text" placeholder={bank.answerType === "date" ? DATE_BOX_EXAMPLE : bank.answerType === "amount" ? "For example: $8,500" : "Your answer"} aria-label={`Answer: ${question.label}`} value={dates[question.id] ?? (answered ? caseFileWords(question.id) ?? String(initialAnswersOf(fresh)[question.id] ?? "") : "")} disabled={busy} onChange={event => setDates(current => ({ ...current, [question.id]: event.target.value }))} onBlur={() => afterPointer(() => (() => { const typed = dates[question.id]; if (typed === undefined) return; if (!typed.trim()) { if (answered) answer(question.id, ""); return; } const more = dateAnswerCheck(question.label, typed.trim(), { dateQuestion: bank.answerType === "date", oneDate: isDateQuestionId(question.id) }); setFieldNotes(current => ({ ...current, [question.id]: more ?? "" })); if (!more) answer(question.id, typed.trim()); })())} onKeyDown={event => { if (event.key === "Enter") (event.target as HTMLInputElement).blur(); }} className="rounded border px-2 py-1" />{/* A suggestion is a button, never a filled-looking box that was not saved (re-test round 7). */}{suggested && !answered && !offerChoices[offerKeyOfQuestion(question.id)] && reviewOffer(offerKeyOfQuestion(question.id), question.id, { testId: "intake-use-suggestion", disabled: busy, onUse: () => answer(question.id, suggested), what: suggested, className: "rounded border px-3 py-1" })}</div>}
          {bank && fieldNotes[question.id] ? <p data-testid="intake-field-needs-more" className="mt-1 text-sm text-[#8a4b12]">{fieldNotes[question.id]}</p> : null}
          {/* Civil and Family: the form's own field, answerable here (#469 re-test). */}
          {!bank && (() => {
            const field = reviewQuestionField(checkpoint.courtPath, question.id, checkpoint);
            if (!field) return null;
            // "Nothing filed yet" is not offered once the situation answers say papers exist (step 2).
            const ruledOut = situationAnswers(checkpoint.courtPath, situationOf(checkpoint.sections)).excludeDocuments ?? [];
            const options = field.options.filter(option => !ruledOut.includes(option.value));
            if (field.kind === "choice") return <div className="mt-1 flex flex-wrap gap-2">{options.map(option => <button key={option.value} type="button" data-testid="intake-field-choice" aria-pressed={answered && fieldValue(question.id) === option.value} disabled={busy} onClick={() => answerField(question.id, option.value)} className="rounded border px-3 py-1 aria-pressed:bg-[#e3efe9] aria-pressed:text-[#10231f]">{option.label}</button>)}</div>;
            if (field.kind === "multi") {
              const held = fieldValue(question.id);
              // The boxes show only what the person ticked or saved: a story suggestion is offered beside them,
              // marked, with one click to use it, never pre-ticked (owner's Chrome check, 31 Oct: "Dividing property"
              // showed ticked while unsaved, so the first click unticked it and the question stayed "remaining").
              const ticked = picks[question.id] ?? (answered && Array.isArray(held) ? held as string[] : []);
              const suggestedLabels = !answered && field.suggested?.length ? options.filter(option => field.suggested!.includes(option.value)).map(option => option.label) : [];
              return <div className="mt-1" role="group" aria-label={question.label}>{options.map(option => <label key={option.value} className="mr-3 block"><input type="checkbox" data-testid="intake-field-pick" value={option.value} checked={ticked.includes(option.value)} disabled={busy} onChange={() => setPicks(current => ({ ...current, [question.id]: ticked.includes(option.value) ? ticked.filter(value => value !== option.value) : [...ticked, option.value] }))} /> {option.label}{!answered && field.suggested?.includes(option.value) ? <span data-testid="intake-field-pick-suggested" className="text-[#4f685f]"> (suggested)</span> : null}</label>)}{!answered && field.suggestedQuote ? <p data-testid="intake-field-pick-quote" className="mt-1 text-sm text-[#4f685f]">{SUGGESTED_FROM_YOUR_STORY} &ldquo;{field.suggestedQuote}&rdquo;</p> : null}{suggestedLabels.length && !offerChoices[offerKeyOfQuestion(question.id)] ? reviewOffer(offerKeyOfQuestion(question.id), question.id, { testId: "intake-field-use-suggestion", disabled: busy, onUse: () => answerField(question.id, field.suggested!), what: suggestedLabels.join(", "), className: "rounded border px-3 py-1" }) : null}<button type="button" data-testid="intake-field-save" disabled={busy || ticked.length === 0} onClick={() => answerField(question.id, ticked)} className="mt-2 rounded border px-3 py-1 disabled:opacity-50">Save these</button></div>;
            }
            return <div className="mt-1"><div className="flex flex-wrap items-center gap-2">{field.fromStory && !answered && !offerChoices[offerKeyOfQuestion(question.id)] ? reviewOffer(offerKeyOfQuestion(question.id), question.id, { testId: "intake-field-from-story", disabled: busy, onUse: () => answerField(question.id, field.fromStory!), what: field.fromStory, className: "rounded border px-3 py-1" }) : null}<input type="text" aria-label={`Answer: ${question.label}`} placeholder="Your answer" value={dates[question.id] ?? (answered ? caseFileWords(question.id) ?? (typeof fieldValue(question.id) === "string" ? fieldValue(question.id) as string : "") : "")} disabled={busy} onChange={event => setDates(current => ({ ...current, [question.id]: event.target.value }))} onBlur={() => afterPointer(() => (() => typedField(question.id, (typed) => field.needsMore?.(typed) ?? dateAnswerCheck(field.question, typed)))())} onKeyDown={event => { if (event.key === "Enter") typedField(question.id, (typed) => field.needsMore?.(typed) ?? dateAnswerCheck(field.question, typed)); }} className="min-w-[16rem] flex-1 rounded border px-3 py-1" /></div>{fieldNotes[question.id] ? <p data-testid="intake-field-needs-more" className="mt-1 text-sm text-[#8a4b12]">{fieldNotes[question.id]}</p> : null}</div>;
          })()}
          {questionOfferUndecided(question, suggestions, offerChoices) ? otherChoices(offerKeyOfQuestion(question.id), question.id) : null}
          </>}
          {!quiet || quiet.markedHere ? unknownBox(question.id) : null}
        </div>;
      })}</fieldset>}
      {/* The parties: the one place party details are asked (site owner, 14 Nov 2026, rule 1); "Change" on the other party opens it. */}
      {phase === "reviewing" || partiesAsked ? <div className="mt-5"><PartiesStep /></div> : null}
      {phase === "reviewing" ? <>
        {/* An answer changed after Continue (rule 6, 31 Oct; site owner, 12 Nov: in the summary's words, after a reload too). */}
        {changedAfterConfirm(workflowStatus, checkpoint) ? <p data-testid="intake-confirm-again" role="status" className="mt-4 text-sm font-semibold text-[#8a4b12]">You changed an answer. Here is what we have now.</p> : null}
        <button data-testid="intake-confirm" type="button" disabled={busy || needs.length > 0} onClick={() => void act("confirm")} className="mt-4 rounded bg-[#2f7d67] px-4 py-2 text-white disabled:opacity-50">{busy ? "Saving…" : "Continue"}</button>{" "}
        <button type="button" disabled={busy} onClick={() => void act("collect")}>Return to intake controls</button>
        {needs.length > 0 && <p data-testid="intake-confirm-needs" className="mt-2 text-sm text-[#4d675f]">{continueNeedsLine(needs)}</p>}
        <StoryChangedNotice where="button" />
      </> : <button data-testid="intake-close-review" type="button" className="mt-4 rounded border px-4 py-2" onClick={() => setViewing(false)}>Close</button>}
    </>}
    {/* Not reviewing yet (reloaded before the change was saved, or back at the questions): still said, from the saved record. */}
    {phase === "collecting" && changedAfterConfirm(workflowStatus, checkpoint) ? <p data-testid="intake-confirm-again" role="status" className="mt-4 text-sm font-semibold text-[#8a4b12]">You changed an answer, so please review and confirm again.</p> : null}
    {phase === "collecting" && <button data-testid="intake-start-review" type="button" disabled={busy || !canReview(checkpoint)} onClick={() => void act("review")} className="mt-4 rounded bg-[#2f7d67] px-4 py-2 text-white disabled:opacity-50">Stop initial questions and review</button>}
    {/* A change, confirmed by the same press that saved it: said here, from the saved record (Chrome pass 3 on #550, CA-1). */}
    {confirmed && changeJustConfirmed(workflowStatus, checkpoint) ? <p data-testid="intake-change-confirmed" role="status" className="mt-4 text-sm font-semibold text-[#8a4b12]">You changed an answer. Here is what we have now.</p> : null}
    {confirmed && !viewing && <><p>Your initial information is confirmed. Choose &quot;Show my next step&quot; to see it, with its form and deadline. Further evidence and research questions are optional. Changing initial facts requires a new review.</p><button data-testid="intake-continue-guidance" type="button" disabled={questionsOutdated || working || nextQueued} onClick={() => { if (busy) { setNextQueued(true); return; } pressNext.current(); }} className="mt-4 rounded bg-[#2f7d67] px-4 py-2 text-white disabled:opacity-50">{heldForNotice ? "Finish the step shown below first" : working ? "Working out your next step…" : busy || nextQueued ? "Saving…" : "Show my next step"}</button>{" "}<button data-testid="intake-view-review" type="button" disabled={viewQueued} onClick={() => { if (busy) { setViewQueued(true); return; } setViewing(true); }}>{viewQueued ? "Saving…" : "Review or correct initial information"}</button>
      {/* A guest: the next step needs an account. Said here, under the button pressed,
          not only at the foot of the form (Chrome check of #542, 3 Nov, B1: the button seemed to do nothing). */}
      <NextStepStatus />
      <StoryChangedNotice where="button" /></>}
    {/* Not while the next step is being worked out: its progress line says so (Chrome check of #544 on 9b960f7, F13). */}
    {waiting && !working && !workBegan && confirmed && <p data-testid="intake-continue-waiting" role="status" className="mt-2 text-sm">Finish the step shown below first; your next step will then appear.</p>}
    {error && <p role="alert">{error}</p>}
    <WorkingNote working={busy}>Saving your review…</WorkingNote>
  </section>;
}
