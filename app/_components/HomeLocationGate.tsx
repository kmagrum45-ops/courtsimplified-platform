"use client";

import { STORY_SECTION } from "../../src/lib/case-system/intakeStory";
import { SourceLink } from "./SourceLink";
import { frontDoorStory } from "../../src/lib/case-system/personWords";
import { courtOfPapers, situationFromRaw, situationSection, SITUATION_FIELD, SITUATION_SECTION, withKnownCourt } from "../../src/lib/case-system/situation/situation";
import { writeIntakeSession } from "../../src/lib/case-system/intakeCheckpoint";
import { SituationInline, useIntakeState, useIntakeRef, useStory, useCaseLocation, useIntakeRecovery, useBeforeIntakeAI, useValidateIntakeResponse, useSituation, useIntakeReviewView, IntakeRecoveryBoundary } from "./IntakeRecovery";
import { caseFileOf } from "../../src/lib/case-system/caseFile/caseFile";
import { factStatus } from "../../src/lib/case-system/caseFile/factStatus";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { IntakeRequest } from "./intakeRequest";
import { understandingInputError } from "../../src/lib/case-system/understanding/understandInput";
import { understandRequestBody } from "../../src/lib/case-system/understanding/understandRequest";
import { keptAcknowledgement, withoutAcknowledgement } from "../../src/lib/case-system/understanding/acknowledgement";
import { supabase } from "../../src/lib/supabase/client";
import {
  type BuilderDraftCourtPath,
} from "../../src/lib/case-system/builderDraftStorage";
import { resetIntakeInBrowser } from "../../src/lib/case-system/storage/resetIntake";
import { scrollAndFocus } from "./scrollFocus";
import { pathwayDescriptionFor } from "../../src/lib/content-library/pathwayDescriptions";
import { assertApprovedUserContent } from "../../src/lib/content-library/outputGuard";
import LegalAdviceDeflection from "./LegalAdviceDeflection";
import TribunalNotice, { useTribunalFirst } from "./TribunalNotice";
import AiUseNotice from "./AiUseNotice";
import CaseUnderstandingCard, { type UnderstandResponse } from "./CaseUnderstandingCard";
import PathwayUnavailable from "./PathwayUnavailable";
import { isPathwayAvailable, type KnownPathway } from "../../src/lib/content-library/phaseScope";
import { limitMessageOf } from "../../src/lib/security/limitWords";
import {
  CROSS_FORUM_NOTES,
  ISSUE_KIND_LABELS,
  SEVERAL_MATTERS_INTRO,
  type CrossForumNote,
  type IssueKind,
} from "../../src/lib/content-library/crossForumNotes";
import { WorkingButton } from "./Working";
import { writeAnswer } from "./caseWrite";
import { offeredOtherParty } from "../../src/lib/case-system/caseFile/storyOffers";
import StoryGuidance from "./StoryGuidance";
import { CITY_HINT, PROVINCE_HINT, PROVINCE_LABEL, PROVINCE_ONLY, STORY_LABEL } from "../../src/lib/case-system/copy/storyGuidance";
import FirstUseAcknowledgement from "./FirstUseAcknowledgement";
import { CaseQuestions } from "../builder/_flow/CaseQuestions";
import { situationWithHeld } from "../../src/lib/case-system/caseFile/situationHeld";
import { nextSituationQuestion } from "../../src/lib/case-system/situation/situation";
import { PAGE_HEADINGS, READING_PROGRESS, READING_STOPPED, READING_TRY_AGAIN } from "../../src/lib/case-system/copy/flowCopy";
// The longest the person waits for the reading (site owner, 20 Dec 2026: 150 s, then "taking longer than usual" on to 240 s,
// then the message with "Try again"): usualWait.ts, the one home of the page's waits; ReadingProgress.tsx says the 150 s line.
import { READING_LAST_WAIT_MS } from "./usualWait";
import ReadingProgress from "./ReadingProgress";
import { ensureSafetyChecked } from "../../src/lib/case-system/intake/clientSafetyCheck";
import SafetyHalt from "./SafetyHalt";
import SafetyCheckUnavailable from "../builder/_components/SafetyCheckUnavailable";
import { IMMEDIATE_DANGER_MESSAGE } from "../../src/lib/content-library/crisisMessages";
import { loadNoticeStatus, noticeOutstandingNow, useNoticeOutstanding } from "./noticeStatus";
import { notSwitchedOff } from "../../src/lib/case-system/policy/switches";
import { questionAnchor } from "@/src/lib/case-system/flow/pageAddress";


const pathLabels: Record<BuilderDraftCourtPath, string> = {
  family: "Family",
  "small-claims": "Small Claims",
  civil: "Civil",
};

/**
 * Below this, the classifier is not confident enough to be worth interrupting
 * the user with. It stays silent and the user's own selection stands.
 */
const SUGGESTION_CONFIDENCE_FLOOR = 0.6;

/**
 * The front door reads the whole story and checks the law it states
 * (understanding/understandCase.ts, site owner 2026-10-14). The court-path
 * labels and fixed notes below are the fallback when it is off or does not answer.
 * The caseUnderstanding switch (policy/switches.ts) decides whether to ask; the
 * route decides "owner" with the signed-in viewer.
 */
const CASE_UNDERSTANDING_ON = notSwitchedOff("caseUnderstanding");

type CourtPathSuggestion =
  | {
      kind: "switch-path";
      suggestedPath: BuilderDraftCourtPath;
      /**
       * The model's own sentence. RETAINED FOR THE AUDIT LOG, NEVER RENDERED.
       *
       * Removing it entirely would have been simpler, and wrong: Step 7's
       * monitoring needs the model's actual output to be reviewable. What
       * changed is that it no longer reaches the screen.
       */
      reasoningForAuditLogOnly: string;
    }
  | { kind: "out-of-scope"; forumName: string; message: string; forumId?: string }
  | {
      /**
       * The story involves more than one matter (2026-09-30). Shows each
       * matter as a fixed topic label beside the user's OWN words, and the
       * fixed, sourced notes on how those matters connect. Nothing here is
       * model-written: the model picked kinds from a list and quoted the story.
       */
      kind: "several-matters";
      issues: { kind: IssueKind; quote: string }[];
      notes: CrossForumNote[];
      /** A different in-scope path the classifier suggested, if any. */
      suggestedPath: BuilderDraftCourtPath | null;
      /**
       * A tribunal one of the matters may belong to. Shown INSIDE this card:
       * before 2026-09-30 the "we don't cover this" message came first, so a
       * person fired over their religion AND owed wages was turned away,
       * although the wages and the firing are court matters.
       */
      outOfScope: { forumName: string; message: string } | null;
    };

function asIssues(value: unknown): { kind: IssueKind; quote: string }[] {
  if (!value || typeof value !== "object") return [];
  const issues = (value as { issues?: unknown }).issues;
  if (!Array.isArray(issues)) return [];
  return issues.flatMap((entry) => {
    const kind = (entry as { kind?: unknown })?.kind;
    const quote = (entry as { quote?: unknown })?.quote;
    return typeof kind === "string" && kind in ISSUE_KIND_LABELS && typeof quote === "string" && quote.trim()
      ? [{ kind: kind as IssueKind, quote: quote.trim() }]
      : [];
  });
}

function asCourtPath(value: unknown): BuilderDraftCourtPath | null {
  return value === "family" || value === "small-claims" || value === "civil"
    ? value
    : null;
}

/** What /api/case/understand answers, by POST or by GET (the kept reading, or `pending`). */
type ReadingReply = Partial<UnderstandResponse> & { ok?: boolean; skipped?: string; cause?: string; halted?: boolean; pending?: boolean };

/** How often page 1 asks for a reading whose request dropped. */
const KEPT_READING_EVERY_MS = 5_000;

/** The reading the route kept under this id, asked once: the reply, or `pending: true` while it is still going. */
async function keptReadingOnce(caseId: string, readingId: string, token: string | undefined, signal?: AbortSignal): Promise<ReadingReply> {
  const response = await fetch(`/api/case/understand?caseId=${encodeURIComponent(caseId)}&readingId=${encodeURIComponent(readingId)}`, {
    signal, headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) return { pending: true };
  return (await response.json().catch(() => ({ pending: true }))) as ReadingReply;
}

/**
 * Asks for the kept reading every few seconds until it is there (site owner, 21 Dec 2026: "the page checks for the result and
 * fills itself in when it arrives"). Ends when the signal does: page 1's wait (usualWait.ts READING_LAST_WAIT_MS).
 */
async function keptReadingWhenReady(caseId: string, readingId: string, token: string | undefined, signal: AbortSignal): Promise<ReadingReply> {
  for (;;) {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(resolve, KEPT_READING_EVERY_MS);
      signal.addEventListener("abort", () => { clearTimeout(timer); reject(new Error("page 1's wait ended")); }, { once: true });
    });
    const reply = await keptReadingOnce(caseId, readingId, token, signal).catch((error) => { if (signal.aborted) throw error; return { pending: true } as ReadingReply; });
    if (!reply.pending) return reply;
  }
}

export default function HomeLocationGate() {
  return <IntakeRecoveryBoundary><HomeLocationGateContent /></IntakeRecoveryBoundary>;
}

function HomeLocationGateContent() {
  const recovery = useIntakeRecovery();
  // The "Before you start" notice before the story goes anywhere (site owner, 15 Nov 2026): Continue, with the notice not
  // yet accepted, shows the same notice here and sends nothing; once it is accepted, Continue carries on by itself.
  const noticeWaits = useNoticeOutstanding();
  const [noticeAsked, setNoticeAsked] = useState(false);
  const noticeShown = noticeAsked && noticeWaits !== false;
  const noticeFirst = async (): Promise<boolean> => {
    const outstanding = noticeOutstandingNow() ?? (await loadNoticeStatus()).outstanding;
    if (outstanding) setNoticeAsked(true);
    return outstanding;
  };
  useEffect(() => {
    if (!noticeAsked || noticeWaits !== false) return;
    setNoticeAsked(false);
    void continueToIntake();
    // Once, when the notice is accepted: Continue carries on as the person pressed it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noticeAsked, noticeWaits]);
  const beforeIntakeAI = useBeforeIntakeAI();
  const validateIntakeResponse = useValidateIntakeResponse();
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawPath = searchParams.get("path");
  const path: BuilderDraftCourtPath | null = rawPath === "family" || rawPath === "small-claims" || rawPath === "civil" ? rawPath : null;
  /*
   * ONTARIO ONLY, FOR NOW (CLAUDE.md: Ontario beta). There is nothing for a
   * visitor to pick here -- the law library, the stage map and every checked
   * answer are Ontario's. Asking for a province and then refusing every
   * answer but one is a dead-end step, not a real choice, so the field is
   * fixed rather than offered. When another province is added, this becomes a
   * real selector again.
   */
  const province = "Ontario";
  // The one copy of the story and location (intakeStory.ts): the builder reads these same fields.
  const [location, setLocation] = useCaseLocation();
  const city = location?.city ?? "";
  const setCity = useCallback((value: string) => setLocation({ province: "Ontario", city: value }), [setLocation]);
  const [facts, setFacts] = useStory();
  // The one tribunal rule (fixedRegimes.ts exclusiveTribunalFor), checked in Continue before the AI reading (C1).
  const tribunalFirst = useTribunalFirst(facts.trim());
  const [situation] = useSituation();
  // The case record as it is now, for the reading card's one-function checks (CaseUnderstandingCard file).
  const reviewView = useIntakeReviewView();
  const homeFile = useMemo(() => (reviewView ? caseFileOf(reviewView.checkpoint) : null), [reviewView]);
  const [userId, setUserId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [checking, setChecking] = useState(false);
  // Which part of reading the story is running, for the progress line under the button (two pages; finding 8).
  // Which "go to the intake" button was pressed: it says so while the story is saved and the page moves on,
  // and none is pressed twice (fresh review, 28 Oct: they were not held at all).
  const [opening, setOpening] = useState<string | null>(null);
  const [requestError, setRequestError] = useState("");
  // The safety pass's fixed words (safetyPass.ts), when the story names present danger (halt) or distress (acknowledge).
  const [safetyHalt, setSafetyHalt] = useState("");
  const [safetyNotice, setSafetyNotice] = useState("");
  // The check could not run, twice (decision 3, 8 Dec 2026): the support lines show before anything else.
  const [safetyFailed, setSafetyFailed] = useState(false);
  const requestRef = useRef(new IntakeRequest());
  // A reading replaced by the person's own "Update with my answers" (its error is not shown).
  const supersededRef = useRef(false);
  // THE READING DID NOT COME BACK (site owner, 21 Dec 2026, replacing the questions-from-the-story fallback of 2 Dec, which
  // showed an empty form after "taking longer than expected" while the reading was still finishing on the server): the
  // story is saved, page 1 says so with "Try again", and never shows the questions without the reading. "service": the AI
  // service could not answer (credit, key, an outage); "unfinished": an error, or page 1's wait (240 s) ended first.
  // Read and written through the one writer (caseWrite.ts writeAnswer), as continuedWith is (test:one-writer).
  const storedStop = recovery?.read("home", "readingStopped");
  // "safety": the safety check could not run twice, so the story was not read (site owner, 28 Dec 2026, item 2).
  const readingStopped: "" | "unfinished" | "service" | "safety" = storedStop === "unfinished" || storedStop === "service" || storedStop === "safety" ? storedStop : "";
  // A failure to keep the line never stops the page (2 Dec 2026: an unmapped field threw here and left page 1 on "Reading your story...").
  const setReadingStopped = (why: "" | "unfinished" | "service" | "safety") => { try { if (recovery) writeAnswer(recovery, "home", "readingStopped", why); } catch { /* the message still shows */ } };
  const [storedSuggestion, setSuggestion] = useIntakeState<CourtPathSuggestion | null>("home", "suggestion", null);
  const [storedUnderstood, setUnderstood] = useIntakeState<UnderstandResponse | null>("home", "understood", null);
  /*
   * WHICH STORY THE READING WAS MADE FROM. A correction in the review changes the
   * one story; Back then showed the reading of the OLD story as current (re-test
   * 2026-10-18). A reading shows only while the story is the one it read.
   */
  const [readFrom, setReadFrom] = useIntakeState("home", "readFrom", "");
  const readIsCurrent = readFrom === facts.trim();
  // THE SMALL CLAIMS TWO PAGES (site owner, 1 Dec 2026): this is page 1, "Your case". Once the story is read (or the court
  // check finds nothing to suggest), the questions open on this same page, under the story, instead of a move to the builder.
  const twoPages = path === "small-claims";
  // Saved through the one writer (caseWrite.ts), so a reload keeps the questions open under the story it read.
  const continuedWith = typeof recovery?.read("home", "continuedWith") === "string" ? String(recovery.read("home", "continuedWith")) : "";
  const setContinuedWith = (story: string) => { if (recovery) writeAnswer(recovery, "home", "continuedWith", story); };
  const questionsOpen = twoPages && continuedWith !== "";
  const lastReadingRef = useRef<UnderstandResponse | null>(null);
  const suggestion = readIsCurrent ? storedSuggestion : null;
  const understood = readIsCurrent ? storedUnderstood : null;
  const readingOutdated = !readIsCurrent && Boolean(storedSuggestion || storedUnderstood);
  const [understoodAnswers, setUnderstoodAnswers] = useIntakeState<{ question: string; answer: string }[]>("home", "understoodAnswers", []);
  const draftAnswersRef = useIntakeRef<{ question: string; answer: string }[]>("home", "draftAnswers", []);
  const cityRef = useRef<HTMLInputElement | null>(null);
  const suggestionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const request = requestRef.current;
    return () => request.cancel();
  }, [path, userId]);

  useEffect(() => {
    let active = true;
    async function hydrate() {
      const { data } = await supabase.auth.getUser();
      if (!active) return;
      const id = data.user?.id || null;

      /*
       * AN ANONYMOUS ARRIVAL AT THE GATE IS A NEW FLOW, AND STARTS EMPTY.
       *
       * This is the gate every "start a case" route passes through, so it is
       * where a shared computer gets cleaned. A full reset here — including
       * other accounts' user-scoped drafts — is deliberate: nobody is signed
       * in, so there is no live session whose work could be destroyed, and a
       * library machine should not still be holding the last person's case.
       *
       * A signed-in user is not reset here: they may be mid-case in another
       * tab. They were already reset when they signed in (login page), and
       * this form never pre-fills from the browser -- see below.
       */
      if (!id && !recovery) resetIntakeInBrowser();

      setUserId(id);
      setHydrated(true);
    }
    void hydrate();
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (recovery && (session?.user.id ?? null) === recovery.ownerId) return;
      if (event === "INITIAL_SESSION") return;
      requestRef.current.cancel();
      setChecking(false);
      const id = session?.user.id || null;
      setUserId(id);
      setCity("");
      setFacts("");
      setSuggestion(null);
      setUnderstood(null);
      setUnderstoodAnswers([]);
      draftAnswersRef.current = [];
      /*
       * Signing out leaves a browser that the next person may use. Clearing
       * the guest session alone left nineteen unscoped keys holding case
       * content behind it.
       */
      if (!id) resetIntakeInBrowser();
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, [draftAnswersRef, recovery, setCity, setFacts, setSuggestion, setUnderstood, setUnderstoodAnswers]);

  // The start page opens at its top, with no box given the cursor by itself (the owner's retest of test B and live test of L-1,
  // 27 Dec 2026: "Intake opened partway down with the cursor in 'City or municipality'"; this effect scrolled that box to the
  // middle of the window and focused it on every opening, since #370; #956 fixed page 1 of the case only).
  useEffect(() => {
    if (hydrated && path) window.scrollTo({ top: 0, behavior: "auto" });
  }, [hydrated, path]);

  useEffect(() => {
    if (suggestion || understood) scrollAndFocus(suggestionRef.current);
  }, [suggestion, understood]);

  if (!path) return null;
  // Page 1 (two pages): where the person is comes first, on this page, so the story is read knowing their side.
  const situationOpen = twoPages && nextSituationQuestion(situationWithHeld(withKnownCourt(situation, "small-claims"), homeFile), "small-claims") !== null;
  const isOntarioReady = province === "Ontario" && city.trim().length > 0 && facts.trim().length > 0 && !situationOpen;

  /** Commits to a path and leaves the gate. Only ever called from a user action. */
  function openIntake(key: string, chosenPath: BuilderDraftCourtPath, answers: { question: string; answer: string }[] = []) {
    // The halt offers no way on, from any control (owner's note 8 Dec 2026, item 2; the everywhere review of #706).
    if (safetyHalt) return;
    if (opening) return;
    setOpening(key);
    // The story reading's own buttons accept the reading: its other party goes on the record (B1).
    // A court-choice click accepts the reading's other party ONLY where the card showed it (Civil and Family). On Small Claims the card hides the reading's
    // facts (CaseUnderstandingCard.tsx), so the person never saw the name: it stays an offer the Parties step makes once (R4, reviewer of #691).
    void goToIntake(chosenPath, answers, key.startsWith("understanding:") && chosenPath !== "small-claims").finally(() => setOpening(null));
  }

  async function goToIntake(chosenPath: BuilderDraftCourtPath, answers: { question: string; answer: string }[] = [], accepted = false) {
    requestRef.current.cancel();
    // The story is the story field only (personWords.ts frontDoorStory; 19 Nov 2026). The answers to the front door's
    // questions are held as answers (home.understoodAnswers below), so the intake does not ask them again.
    const story = frontDoorStory(facts);
    // Only while the case file holds no other party from the person (C9): an answer they gave, or "not sure", is never
    // replaced by the reading's name (the one function, factStatus.ts).
    const otherPartyHeld = homeFile ? factStatus(homeFile, "otherParty") === "known" || factStatus(homeFile, "otherParty") === "settled" : false;
    const acceptedOtherParty = accepted && !otherPartyHeld ? offeredOtherParty(facts, storedUnderstood?.understanding?.facts ?? [])?.value ?? null : null;
    try {
      if (recovery && chosenPath === path) {
        // Same flow, same single copy: the builder reads the story and location written here.
        // Written to the store directly (and announced) so the flush below includes it.
        recovery.put(STORY_SECTION, "text", story, true, true);
        recovery.put(STORY_SECTION, "location", { province: "Ontario", city: city.trim() }, true, true);
        // The answers are held as answers (the case file reads them), not glued onto the story (frontDoorStory).
        if (answers.length) writeAnswer(recovery, "home", "understoodAnswers", answers, { external: true });
        // The other party the accepted reading named, on the record through the one writer, so it is never asked again
        // and every screen reads it from there (Chrome check of production c38e69fd, B1; never a witness).
        if (acceptedOtherParty) writeAnswer(recovery, "home", "otherParty", acceptedOtherParty);
        await recovery.flush();
        if (twoPages) { setContinuedWith(facts.trim()); return; }
        router.push(`/builder?path=${chosenPath}&intake=${recovery.flowId}`);
      } else {
        // An explicit court change starts a distinct case; the user's story and their
        // situation answers travel (step 2), the court now the one they chose.
        const flowId = crypto.randomUUID();
        // The Small Claims two pages read the story's reading on its Understood step: it travels with the story
        // to the new case, as it does on the same case (only the reading of this story: readIsCurrent).
        const carryReading = chosenPath === "small-claims" && readIsCurrent && storedUnderstood ? true : false;
        // Without its acknowledgement: the card here already said it (Civil and Family), so page 1 does not say it again
        // (acknowledgement.ts withoutAcknowledgement; review of #722, finding 2).
        const situation = situationFromRaw(recovery?.read(SITUATION_SECTION, SITUATION_FIELD));
        const carried = withKnownCourt({ ...situation, court: chosenPath, courtFrom: courtOfPapers(situation) === chosenPath ? "papers" : "asked" }, chosenPath);
        const next = { version: 2 as const, ownerId: recovery?.ownerId ?? userId, caseId: null, serverRevision: null,
          checkpoint: { version: 1 as const, flowId, courtPath: chosenPath, revision: crypto.randomUUID(),
            sections: { [STORY_SECTION]: { text: story, location: { province: "Ontario", city: city.trim() } }, ...situationSection(carried), ...(acceptedOtherParty || answers.length || carryReading ? { home: { ...(acceptedOtherParty ? { otherParty: acceptedOtherParty } : {}), ...(answers.length ? { understoodAnswers: answers } : {}), ...(carryReading && storedUnderstood ? { understood: { ...storedUnderstood, understanding: withoutAcknowledgement(storedUnderstood.understanding) }, readFrom } : {}) } } : {}) } } };
        if (!writeIntakeSession(sessionStorage, next)) throw new Error("Your text could not be retained. Please copy it before leaving and retry.");
        router.push(`/builder?path=${chosenPath}&intake=${flowId}`);
      }
    } catch (error) { setRequestError(error instanceof Error ? error.message : "Please retry saving your intake."); }
  }

  /**
   * Reads the story before committing to a court path. The user picked a path
   * from the navigation before writing anything down, so that selection is a
   * guess. When the story points somewhere else we surface it and let the user
   * decide; we never silently reroute, and we never block on this check.
   */
  /**
   * Reads the whole story and checks what it says against the law
   * (/api/case/understand). Returns false when it gave no answer, so the
   * court-path check below runs instead.
   */
  /**
   * THE SAFETY PASS, BEFORE ANYTHING ELSE READS THE STORY (site owner, 8 Dec 2026, decisions 1 to 3). The same pass every
   * intake runs (clientSafetyCheck.ts ensureSafetyChecked: tried twice), on the saved case, so the server keeps the halt
   * marker with it. Its words are fixed constants, never the model's. Present danger: the halt, kept (true). Distress: the
   * acknowledgement, and the page goes on. A check that could not run twice: the 911 line and the support lines shown
   * prominently, and "failed": page 1's reading stops there and says so, with "Try again" (site owner, 28 Dec 2026, item 2:
   * "if the safety check fails, the page must say so plainly and offer 'Try again', not hang"; the phone runs of 28 Dec waited
   * four minutes on "Reading your story..." after the check failed). Before that, the page went on to the reading.
   */
  async function checkSafetyFirst(accessToken: string | null | undefined): Promise<"halt" | "failed" | "go"> {
    const safety = await ensureSafetyChecked(facts.trim(), accessToken, undefined, recovery?.getCaseId() ?? null);
    if (safety.classification === "immediate-danger") {
      setSafetyHalt(safety.userMessage || IMMEDIATE_DANGER_MESSAGE);
      setSafetyNotice("");
      return "halt";
    }
    setSafetyHalt("");
    setSafetyFailed(safety.status === "failed");
    setSafetyNotice(safety.classification === "distress" ? safety.userMessage || "" : "");
    return safety.status === "failed" ? "failed" : "go";
  }

  async function understandStory(answers: { question: string; answer: string }[]): Promise<boolean> {
    if (!CASE_UNDERSTANDING_ON || !path) return false;
    const inputError = understandingInputError(facts.trim(), city.trim(), answers);
    if (inputError) { setRequestError(inputError); return true; }
    // This reading's id: the route keeps its result under it, so a request that drops is answered by asking for it (21 Dec 2026).
    let readingId = "";
    let readingCase = "";
    let readingToken: string | undefined;
    try {
      return await requestRef.current.run(async (signal) => {
        await beforeIntakeAI(signal);
      const { data: { session } } = await supabase.auth.getSession();
      // THE SAFETY PASS FIRST (checkSafetyFirst below; 2 Dec 2026: page 1 sent the story to the reading with no safety pass).
      const safety = await checkSafetyFirst(session?.access_token);
      signal.throwIfAborted();
      if (safety === "halt") return true;
      // The check could not run twice: the story is not read; the page says so, with "Try again" (item 2, 28 Dec 2026).
      if (safety === "failed" && twoPages) { setReadingStopped("safety"); return true; }
      // The reading reads the SAVED case on the server (rule R5, 7 Dec 2026): the page sends only which case, saved just above
      // (beforeIntakeAI saves first). With no saved case there is nothing for it to read: the questions open from the story.
      const caseId = recovery?.getCaseId() ?? null;
      if (!caseId) {
        if (twoPages) { setReadingStopped("unfinished"); return true; }
        return false;
      }
      readingId = crypto.randomUUID();
      readingCase = caseId;
      readingToken = session?.access_token;
      let response: { ok: boolean; status: number };
      let result: ReadingReply;
      try {
        const posted = await fetch("/api/case/understand", {
          signal,
          method: "POST",
          headers: { "Content-Type": "application/json", ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}) },
          // Built in one place (understandRequest.ts), so test:understand-request checks what is sent against the route's own check.
          body: JSON.stringify(understandRequestBody({ caseId, readingId })),
        });
        // A gateway's answer (502, 503, 504) is the connection, not the reading: the reading goes on on the server.
        if (posted.status >= 502) throw new Error("the request dropped");
        response = posted;
        result = (await posted.json().catch(() => ({}))) as ReadingReply;
      } catch (dropped) {
        if (signal.aborted) throw dropped;
        // The request dropped (the connection, a phone gone to sleep): the reading goes on on the server and is kept there, so
        // the page asks for it until its wait ends and fills itself in when it comes (site owner, 21 Dec 2026).
        result = await keptReadingWhenReady(caseId, readingId, session?.access_token, signal);
        response = { ok: true, status: 200 };
      }
      // The server's own check (it runs again here, decision 3, 8 Dec 2026) found danger, or the case is halted: the safety page.
      if (result.halted === true) { setSafetyHalt(IMMEDIATE_DANGER_MESSAGE); setSafetyNotice(""); return true; }
      await validateIntakeResponse(signal);
      signal.throwIfAborted();
      // Any skip ("off", "authentication-required", "unavailable") is "no answer": the
      // court-path check below runs instead. Only "off" did, so a guest's first click
      // showed "Your update did not finish" on a 200 (PR #463 re-test, 2026-10-18).
      // The reading could not run on the server ("unavailable": the model failed): two pages open the questions from the story (item 2).
      // Never the questions without the reading (21 Dec 2026): the message, and "Try again".
      if (response.ok && result.skipped === "unavailable" && twoPages) { setReadingStopped(result.cause === "service" ? "service" : "unfinished"); return true; }
      if (response.ok && typeof result.skipped === "string") return false;
      // A limit reached is said as it is, with when to come back (limitWords.ts).
      const limited = limitMessageOf(response.status, result);
      if (limited) { setRequestError(`${limited} Your answers are still here.`); return true; }
      if (!response.ok || !result.understanding || !result.answer) throw new Error("Your update could not be processed. Your answers are still here; please try again.");
      takeReading(result.understanding, result.answer, answers);
      return true;
      }, READING_LAST_WAIT_MS) ?? true;
    } catch {
      // The reading the person's own click replaced is not a failure to tell them about.
      if (supersededRef.current) { supersededRef.current = false; return true; }
      if (twoPages) {
        // Page 1's wait ended (or the request failed): one last look for the reading the server may just have finished.
        const late = readingId ? await keptReadingOnce(readingCase, readingId, readingToken).catch(() => null) : null;
        if (late?.understanding && late.answer) { takeReading(late.understanding, late.answer, answers); return true; }
        // Never the questions without the reading (21 Dec 2026): the message, and "Try again".
        setReadingStopped(late?.skipped === "unavailable" && late.cause === "service" ? "service" : "unfinished");
        return true;
      }
      setRequestError("Your update did not finish. Your answers are still here; please try again.");
      return true;
    }
  }

  /** The reading, taken onto page 1: its card shows. */
  function takeReading(reading: UnderstandResponse["understanding"], answer: UnderstandResponse["answer"], answers: { question: string; answer: string }[]) {
    setReadingStopped("");
    // A newer reading of the same story keeps the first one's acknowledgement (acknowledgement.ts keptAcknowledgement): the
    // person is acknowledged once per story, never again after each answer or "Check again" (site owner, 9 Dec 2026).
    const understanding = keptAcknowledgement(reading, storedUnderstood && readFrom ? { understanding: storedUnderstood.understanding, story: readFrom } : null, facts.trim());
    setUnderstood({ understanding, answer });
    lastReadingRef.current = { understanding, answer };
    setReadFrom(facts.trim());
    setUnderstoodAnswers(answers);
    draftAnswersRef.current = [];
  }

  async function updateWithAnswers(answers: { question: string; answer: string }[]) {
    if (checking) return;
    if (await noticeFirst()) return;
    // A reading still running (the story's own, started as it was typed) gave the first click no
    // feedback for half a minute (Charter re-test 2026-10-26). The new reading includes the story
    // and the answers, so the older one is cancelled and "Updating…" shows at once.
    if (requestRef.current.pending) { supersededRef.current = true; requestRef.current.cancel(); }
    setChecking(true);
    setRequestError("");
    // Earlier answers stay with the story; a new answer to the same question replaces the old.
    const merged = [...understoodAnswers.filter((old) => !answers.some((item) => item.question === old.question)), ...answers];
    await understandStory(merged);
    setChecking(false);
  }

  // "Try again" on the message when the reading did not come back (site owner, 20 and 21 Dec 2026): the story stays (it is
  // saved) and the reading runs again on it; when it comes back, its card shows, as on the first press.
  function tryReadingAgain() {
    setReadingStopped("");
    void continueToIntake();
  }

  async function continueToIntake() {
    // The halt offers no way on, from any control (owner's note 8 Dec 2026, item 2; the everywhere review of #706).
    if (safetyHalt) return;
    if (!isOntarioReady || !path || checking || requestRef.current.pending) return;
    if (await noticeFirst()) return;

    setChecking(true);
    setReadingStopped("");
    setRequestError("");
    setSuggestion(null);

    // A matter the code rule gives to a tribunal is said first, before the AI reading and before any follow-up
    // question, signed in or not (C1, site owner 9 Nov 2026; CLAUDE.md s. 2a). Until 9 Nov the rule ran only when the
    // reading was skipped (guests), so a signed-in person got the model's own label, under its questions.
    if (tribunalFirst.held && tribunalFirst.tribunal) {
      // The safety pass runs before the tribunal rule, for every story (site owner, 8 Dec 2026, decision 2): the case is
      // saved first, so a halt is kept with it.
      try {
        await beforeIntakeAI();
        const { data: { session } } = await supabase.auth.getSession();
        if ((await checkSafetyFirst(session?.access_token)) === "halt") { setChecking(false); return; }
      } catch {
        setSafetyFailed(true);
      }
      setReadFrom(facts.trim());
      setSuggestion({ kind: "out-of-scope", forumName: tribunalFirst.tribunal.name, message: tribunalFirst.tribunal.redirectMessage, forumId: tribunalFirst.tribunal.id });
      setChecking(false);
      return;
    }

    const drafts = draftAnswersRef.current;
    const answers = [...understoodAnswers.filter((old) => !drafts.some((item) => item.question === old.question)), ...drafts];
    lastReadingRef.current = null;
    if (await understandStory(answers)) {
      // Page 1 (two pages): every reading shows its card, "Here is what we understood", and stays until the person moves on
      // with its Continue (round of 15 Dec 2026, E8: a reading that agreed with Small Claims opened the questions at once, so
      // the card flashed for about a second). The card's Continue opens the questions by the same path (openIntake).
      setChecking(false);
      return;
    }

    try {
      await requestRef.current.run(async (signal) => {
        await beforeIntakeAI(signal);
      const { data: { session } } = await supabase.auth.getSession();
      const response = await fetch("/api/classify-court-path", {
        signal,
        method: "POST",
        headers: { "Content-Type": "application/json", ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}) },
        body: JSON.stringify({ story: facts.trim(), declaredCourtPath: path }),
      });

      if (response.ok) {
        const result = (await response.json()) as {
          primaryPath?: unknown;
          confidence?: unknown;
          reasoning?: unknown;
          outOfScopeForum?: { name?: unknown; redirectMessage?: unknown } | null;
          matters?: unknown;
          crossForumNoteIds?: unknown;
          showSeveralMatters?: unknown;
        };
        await validateIntakeResponse(signal);
        signal.throwIfAborted();

        const confidence = typeof result.confidence === "number" ? result.confidence : 0;

        let outOfScope: { forumName: string; message: string } | null = null;
        if (
          result.primaryPath === "out-of-scope" &&
          result.outOfScopeForum &&
          confidence >= SUGGESTION_CONFIDENCE_FLOOR
        ) {
          const forumName = String(result.outOfScopeForum.name || "").trim();
          const message = String(result.outOfScopeForum.redirectMessage || "").trim();
          // Both must be present -- a partial out-of-scope result has nothing
          // useful to show, so it falls through to the normal in-scope intake
          // below rather than showing an empty or half-written message.
          if (forumName && message) outOfScope = { forumName, message };
        }

        const suggested = asCourtPath(result.primaryPath);
        // Against the court the case file holds from the person (the card's own rule, CaseUnderstandingCard heldCourt), else
        // the one chosen: a court they already confirmed is never suggested again (C9).
        const heldCourt = homeFile && factStatus(homeFile, "court") === "known" && typeof homeFile.court.value === "string" ? homeFile.court.value : null;
        const differentPath =
          suggested && suggested !== (heldCourt ?? path) && confidence >= SUGGESTION_CONFIDENCE_FLOOR ? suggested : null;

        // Several matters come first: one of them belonging to a tribunal
        // must not hide the ones that belong in court.
        if (result.showSeveralMatters === true) {
          const noteIds = Array.isArray(result.crossForumNoteIds) ? result.crossForumNoteIds : [];
          setReadFrom(facts.trim());
          setSuggestion({
            kind: "several-matters",
            issues: asIssues(result.matters),
            notes: CROSS_FORUM_NOTES.filter((note) => noteIds.includes(note.id)),
            suggestedPath: differentPath,
            outOfScope,
          });
          setChecking(false);
          return;
        }

        if (outOfScope) {
          setReadFrom(facts.trim());
          setSuggestion({ kind: "out-of-scope", ...outOfScope });
          setChecking(false);
          return;
        }

        if (differentPath) {
          setReadFrom(facts.trim());
          setSuggestion({
            kind: "switch-path",
            suggestedPath: differentPath,
            reasoningForAuditLogOnly: String(result.reasoning || "").trim(),
          });
          setChecking(false);
          return;
        }
      } else {
        const limited = limitMessageOf(response.status, await response.json().catch(() => ({})));
        if (limited) { setRequestError(`${limited} Your story is still here.`); setChecking(false); return; }
        throw new Error("The court check did not finish.");
      }
      signal.throwIfAborted();
      goToIntake(path);
      });
    } catch {
      setRequestError("The court check did not finish. Your story is still here; please try again.");
    }

    setChecking(false);
  }

  /*
   * PHASE 1 IS SMALL CLAIMS ONLY (src/lib/content-library/phaseScope.ts).
   *
   * The front door. The builder gates the same thing independently, because
   * /builder?path=family is reachable by URL and from a saved draft.
   *
   * Placed after every hook so the hook order does not depend on the branch.
   */
  if (!isPathwayAvailable(path)) {
    return (
      <section
        className="border-y border-[#d9e6df] bg-white"
        data-testid="court-path-location-gate"
        tabIndex={-1}
      >
        <div className="mx-auto max-w-3xl px-6 py-12">
          <PathwayUnavailable pathway={path as KnownPathway} />
        </div>
      </section>
    );
  }

  return (
    <section className="border-y border-[#d9e6df] bg-white" data-testid="court-path-location-gate" tabIndex={-1}>
      <div className="mx-auto max-w-4xl px-6 py-12">
        <p className="text-sm font-bold uppercase tracking-[0.24em] text-[#2f7d67]">{pathLabels[path]} intake</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#10231f]">{twoPages ? PAGE_HEADINGS.case : "Your location and your story"}</h1>
        {!hydrated ? <p className="mt-6 text-sm font-semibold text-[#4d675f]" aria-live="polite">Preparing a private case start…</p> : <div data-testid="court-path-location-gate-ready">
          {/* While the notice that the matter goes to a tribunal is shown (the Landlord and Tenant Board), the line above never
              says the person is suing in Small Claims Court (full review of 3 Dec 2026, other courts, T1). */}
          {twoPages ? <SituationInline court="small-claims" courtElsewhere={suggestion?.kind === "out-of-scope"} /> : null}
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {/*
              Ontario only, for now: a single fixed option, not a real choice
              (see the comment on `province` above). Kept as a <select>, not
              plain text, so it still has an accessible name and a value a
              test can read -- the same shape the builder's own gate already
              used for this (app/builder/page.tsx). A no-op onChange, not
              `readOnly`: React's <select> typing has no `readOnly` prop (only
              input/textarea do in the HTML spec), so that line failed real
              CI's typecheck though it type-checked fine against this sandbox's
              incomplete @types/react stub. With one option there is nothing
              else to select anyway, so the no-op changes nothing in practice.
            */}
            <label className="block"><span className="font-semibold text-[#16302b]">{PROVINCE_LABEL}</span><span id="home-province-hint" className="block text-xs text-[#4d675f]">{PROVINCE_HINT}</span><select aria-label={PROVINCE_LABEL} aria-describedby="home-province-hint" value={province} onChange={() => {}} className="mt-2 w-full rounded-2xl border border-[#d8e6df] bg-[#f3f8f5] px-4 py-3 text-[#16302b]"><option value="Ontario">{PROVINCE_ONLY}</option></select></label>
            <label className="block"><span className="font-semibold text-[#16302b]">City or municipality</span><span id="home-city-hint" className="block text-xs text-[#4d675f]">{CITY_HINT}</span><input ref={cityRef} aria-label="City or municipality" aria-describedby="home-city-hint" value={city} onChange={(event) => { requestRef.current.cancel(); setChecking(false); setCity(event.target.value); }} className="mt-2 w-full rounded-2xl border border-[#d8e6df] px-4 py-3" placeholder="City or municipality" /></label>
          </div>
          {/* #q-story: the box page 2's "Add it" opens for a fact the story gives (pageAddress.ts questionOfFormFact). */}
          <label id={questionAnchor("story")} className="mt-5 block"><span className="font-semibold text-[#16302b]">{STORY_LABEL}</span><StoryGuidance id="home-story-guidance" length={facts.length} /><textarea aria-label={STORY_LABEL} aria-describedby="home-story-guidance" value={facts} onChange={(event) => { requestRef.current.cancel(); setChecking(false); setFacts(event.target.value); setSuggestion(null); }} className="mt-2 min-h-32 w-full rounded-2xl border border-[#d8e6df] px-4 py-3" /></label>

          {safetyHalt ? <SafetyHalt testId="home-safety-halt" message={safetyHalt} /> : null}
          {/* The check could not run twice: the 911 line and the support lines, prominently, before anything else; the next
              step's server checks again (decision 3, 8 Dec 2026). */}
          {safetyFailed && !safetyHalt ? <SafetyCheckUnavailable /> : null}
          {safetyNotice && !safetyHalt ? <div data-testid="home-safety-notice" role="note" aria-live="polite" className="mt-5 whitespace-pre-line rounded-2xl border border-[#f0c88a] bg-[#fffaf2] p-4 text-[15px] leading-7 text-[#7a4b12]">{safetyNotice}</div> : null}
          {requestError && <p role="alert" className="mt-4 text-sm text-red-700">{requestError}</p>}
          {/* THE HALT OFFERS NO WAY ON (owner's note, 8 Dec 2026, item 2): the message above says "this intake cannot continue
              right now", so while it shows, nothing below that moves the person on is drawn (Continue, the reading card,
              the court cards, the questions). The story box above stays theirs to edit. test:safety-coverage checks it. */}
          {safetyHalt ? null : (<>
          {requestError && !understood && (
            <WorkingButton disabled={opening !== null} working={opening === "continue-description"} workingLabel="Opening your intake…" onClick={() => openIntake("continue-description", path, understoodAnswers)} className="mt-3 text-sm font-semibold text-[#2f7d67] underline">
              Continue with my description
            </WorkingButton>
          )}
          {readingOutdated && <p data-testid="reading-outdated" className="mt-5 rounded-2xl border border-[#ead9a7] bg-[#fffaf0] p-4 text-sm text-[#5c4a14]">Your story has changed since it was last read, so the earlier reading is not shown. Continue to have the corrected story read.</p>}
          {understood && !questionsOpen && (
            <div ref={suggestionRef} tabIndex={-1}>
              <CaseUnderstandingCard
                result={understood}
                file={homeFile}
                chosenPath={path}
                story={facts}
                city={city}
                updating={checking}
                onAnswer={(answers) => void updateWithAnswers(answers)}
                onDraftChange={(answers) => { draftAnswersRef.current = answers; recovery?.put("home", "draftAnswers", answers); }}
                onContinue={(chosen, answers) => openIntake(`understanding:${chosen}`, chosen, [...understoodAnswers.filter((old) => !answers.some((item) => item.question === old.question)), ...answers])}
                openingPath={opening?.startsWith("understanding:") ? (opening.slice("understanding:".length) as BuilderDraftCourtPath) : null}
              />
            </div>
          )}

          {suggestion && suggestion.kind === "switch-path" && (
            <div
              ref={suggestionRef}
              tabIndex={-1}
              role="group"
              aria-label="Court path check"
              data-testid="court-path-suggestion"
              className="mt-6 rounded-3xl border border-[#cde7dc] bg-[#f8fcfa] p-5"
            >
              <h2 className="text-lg font-bold text-[#10231f]">
                This looks like it may be {pathLabels[suggestion.suggestedPath]}, not {pathLabels[path]}
              </h2>
              {/*
                MODEL REASONING IS NO LONGER SHOWN HERE (LSO Step 3).

                This used to render `suggestion.reasoning` -- a model-written
                sentence about the user's own story, delivered verbatim with no
                human review (docs/lso-ai-audit.md finding B-6).

                Selecting the pathway CODE is a permitted use: the model
                analyses the input and picks from a fixed list. Writing a
                sentence about this person's matter is not. So the code is
                kept, and the words come from the reviewed catalogue in
                src/lib/content-library/pathwayDescriptions.ts.

                The description says what that FORUM handles, and nothing about
                the reader's situation -- which is the line CLAUDE.md section 2
                draws between legal information and legal advice.

                The model's reasoning is still returned by the route and is
                carried to the audit log (Step 7). It is never rendered.
              */}
              {pathwayDescriptionFor(suggestion.suggestedPath) && (
                <p className="mt-2 text-sm leading-6 text-[#4d675f]">
                  {assertApprovedUserContent(
                    pathwayDescriptionFor(suggestion.suggestedPath)!.text,
                    "HomeLocationGate:pathway-description",
                  )}
                </p>
              )}
              <p className="mt-2 text-sm leading-6 text-[#4d675f]">
                This is a suggestion based on the words you used, not a decision about your case. You choose which path to continue with, and you can change it later.
              </p>
              {/*
                PHASE 1. When the classifier points at a path we do not cover
                yet, the "Switch to X" button would walk the user into a gate.
                The suggestion itself is still worth showing -- knowing the
                matter looks like family law is useful even when we cannot
                help -- so the offer is replaced by the honest answer and the
                referrals, and the "continue anyway" button below still stands.
              */}
              {!isPathwayAvailable(suggestion.suggestedPath) && (
                <div className="mt-4">
                  <PathwayUnavailable pathway={suggestion.suggestedPath as KnownPathway} />
                </div>
              )}

              <div className="mt-4 flex flex-wrap gap-3">
                {isPathwayAvailable(suggestion.suggestedPath) && (
                  <WorkingButton
                    data-testid="court-path-suggestion-accept"
                    disabled={opening !== null}
                    working={opening === "court-path-suggestion-accept"}
                    workingLabel="Opening your intake…"
                    onClick={() => openIntake("court-path-suggestion-accept", suggestion.suggestedPath)}
                    className="rounded-xl bg-[#2f7d67] px-5 py-3 text-sm font-semibold text-white"
                  >
                    Switch to {pathLabels[suggestion.suggestedPath]}
                  </WorkingButton>
                )}
                <WorkingButton
                  data-testid="court-path-suggestion-keep"
                  disabled={opening !== null}
                  working={opening === "court-path-suggestion-keep"}
                  workingLabel="Opening your intake…"
                  onClick={() => openIntake("court-path-suggestion-keep", path)}
                  className="rounded-xl border border-[#bdd4ca] bg-white px-5 py-3 text-sm font-semibold text-[#1c473d]"
                >
                  Keep {pathLabels[path]}
                </WorkingButton>
              </div>
            </div>
          )}

          {suggestion && suggestion.kind === "several-matters" && (
            <div
              ref={suggestionRef}
              tabIndex={-1}
              role="group"
              aria-label="More than one matter"
              data-testid="court-path-several-matters"
              className="mt-6 rounded-3xl border border-[#cde7dc] bg-[#f8fcfa] p-5"
            >
              <h2 className="text-lg font-bold text-[#10231f]">Your description may involve more than one matter</h2>
              <p className="mt-2 text-sm leading-6 text-[#4d675f]">
                {assertApprovedUserContent(SEVERAL_MATTERS_INTRO.text, "HomeLocationGate:several-matters-intro")}
              </p>
              {suggestion.issues.length > 0 && (
                <ul className="mt-4 space-y-2" data-testid="several-matters-issues">
                  {suggestion.issues.map((issue, index) => (
                    <li key={`${issue.kind}-${index}`} className="rounded-2xl border border-[#d8e6df] bg-white px-4 py-3 text-sm">
                      <span className="font-semibold text-[#16302b]">
                        {assertApprovedUserContent(
                          ISSUE_KIND_LABELS[issue.kind].text,
                          "HomeLocationGate:issue-kind-label",
                        )}
                      </span>
                      {/* The user's own words, located verbatim in their story by the classifier. */}
                      <span className="mt-1 block text-[#4d675f]">You wrote: &ldquo;{issue.quote}&rdquo;</span>
                    </li>
                  ))}
                </ul>
              )}
              {suggestion.outOfScope && (
                <div className="mt-4 rounded-2xl border border-[#ead9a7] bg-[#fffaf0] p-4" data-testid="several-matters-out-of-scope">
                  <h3 className="font-bold text-[#10231f]">Part of this may belong to the {suggestion.outOfScope.forumName}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#6e5726]">
                    {assertApprovedUserContent(suggestion.outOfScope.message, "HomeLocationGate:several-matters-out-of-scope")}
                  </p>
                  <div className="mt-3">
                    <LegalAdviceDeflection reason="out-of-scope" />
                  </div>
                </div>
              )}
              {suggestion.notes.map((note) => (
                <div key={note.id} className="mt-4 rounded-2xl border border-[#d8e6df] bg-white p-4" data-testid="cross-forum-note">
                  <h3 className="font-bold text-[#10231f]">
                    {assertApprovedUserContent(note.title, "HomeLocationGate:cross-forum-note-title")}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#24463d]">
                    {assertApprovedUserContent(note.text, "HomeLocationGate:cross-forum-note")}
                  </p>
                  <ul className="mt-2 space-y-1 text-xs text-[#4d675f]">
                    {note.sources.map((source) => (
                      <li key={source.officialUrl}>
                        Source:{" "}
                        <SourceLink url={source.officialUrl} className="underline">
                          {source.sourceName}
                        </SourceLink>
                        , {source.pinpoint} (checked {source.verifiedAt})
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <p className="mt-4 text-sm leading-6 text-[#4d675f]">
                This is a suggestion based on the words you used, not a decision about your case. You choose where to start, and you can change it later.
              </p>
              {suggestion.suggestedPath && !isPathwayAvailable(suggestion.suggestedPath) && (
                <div className="mt-4">
                  <PathwayUnavailable pathway={suggestion.suggestedPath as KnownPathway} />
                </div>
              )}
              <div className="mt-4 flex flex-wrap gap-3">
                {suggestion.suggestedPath && isPathwayAvailable(suggestion.suggestedPath) && (
                  <WorkingButton
                    data-testid="several-matters-switch"
                    disabled={opening !== null}
                    working={opening === "several-matters-switch"}
                    workingLabel="Opening your intake…"
                    onClick={() => openIntake("several-matters-switch", suggestion.suggestedPath!)}
                    className="rounded-xl bg-[#2f7d67] px-5 py-3 text-sm font-semibold text-white"
                  >
                    Start with {pathLabels[suggestion.suggestedPath]}
                  </WorkingButton>
                )}
                <WorkingButton
                  data-testid="several-matters-continue"
                  disabled={opening !== null}
                  working={opening === "several-matters-continue"}
                  workingLabel="Opening your intake…"
                  onClick={() => openIntake("several-matters-continue", path)}
                  className={
                    suggestion.suggestedPath
                      ? "rounded-xl border border-[#bdd4ca] bg-white px-5 py-3 text-sm font-semibold text-[#1c473d]"
                      : "rounded-xl bg-[#2f7d67] px-5 py-3 text-sm font-semibold text-white"
                  }
                >
                  Continue with {pathLabels[path]}
                </WorkingButton>
              </div>
            </div>
          )}

          {suggestion && suggestion.kind === "out-of-scope" && (
            <TribunalNotice
              panelRef={suggestionRef}
              tribunal={{ id: suggestion.forumId, redirectMessage: suggestion.message }}
              courtLabel={pathLabels[path]}
              context="HomeLocationGate:out-of-scope-redirect"
              disabled={opening !== null}
              working={opening === "court-path-out-of-scope-continue"}
              onContinue={() => { tribunalFirst.setAside(); openIntake("court-path-out-of-scope-continue", path); }}
            />
          )}

          {/*
            LSO Step 6b. What the user types here goes straight to a model --
            the court-path classifier -- before they have seen any other part
            of the product. The notice belongs where the first call happens,
            not only in the builder.
            One notice on the screen (Chrome on #580 (G), acceptance rule (j)): while "Before you start" is shown, it is the
            notice. It says how AI is used and that this is not a law firm, so the AI box would say both a second time.
          */}
          {noticeShown ? <div className="mt-5" data-testid="home-notice"><FirstUseAcknowledgement /></div> : (
            <div className="mt-5">
              <AiUseNotice activity="read what you write, work out your situation and next step, and check the law it states against the official text" />
            </div>
          )}

          {/* One Continue on the screen (full review of 3 Dec 2026, I): while "Before you start" is shown, its own Continue is
              the way on (the notice, once accepted, carries on by itself), so this one is not drawn beside it. Nor while
              Small Claims page 1 shows the reading of the story in the box, whose "Continue with Small Claims" is the way on
              (round of 18 Dec 2026, E1: T1 saw it and "Continue" together); editing the story brings this one back. */}
          {noticeShown || (questionsOpen && continuedWith === facts.trim()) || (twoPages && understood && !questionsOpen) || (twoPages && readingStopped && !checking) ? null : <button type="button" data-testid="read-story" onClick={continueToIntake} disabled={!isOntarioReady || checking} className="mt-6 rounded-xl bg-[#2f7d67] px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300">{checking ? (twoPages ? READING_PROGRESS.button : "Reading your story and checking the law (this can take a minute or two)…") : twoPages ? (questionsOpen ? "Read my story again" : "Continue") : understood ? "Check again" : `Continue to ${pathLabels[path]} intake`}</button>}
          {checking && twoPages ? <ReadingProgress testId="read-progress" /> : null}
          {/* The reading did not come back (21 Dec 2026): said, with "Try again" (the story is saved); never the questions without it. */}
          {twoPages && readingStopped && !checking ? (
            <div data-testid="reading-stopped" data-why={readingStopped} role="status" className="mt-4 rounded-xl border border-[#d9e6df] bg-[#f4f9f6] p-3 text-sm text-[#24463d]">
              <p>{READING_STOPPED[readingStopped]}</p>
              <button type="button" data-testid="reading-try-again" onClick={tryReadingAgain} disabled={!isOntarioReady} className="mt-2 rounded-xl border border-[#2f7d67] px-4 py-2 text-sm font-semibold text-[#2f7d67] disabled:cursor-not-allowed disabled:opacity-60">{READING_TRY_AGAIN}</button>
            </div>
          ) : null}
          {/* A button that cannot be pressed says why (item 12: a blank city gave no message). */}
          {questionsOpen ? <CaseQuestions /> : null}
          </>)}
          {province === "Ontario" && !checking && !isOntarioReady ? <p data-testid="location-missing" role="status" className="mt-2 text-sm text-[#8a4b12]">{[situationOpen ? "Answer where you are with this" : "", !city.trim() ? "Add your city or municipality" : "", !facts.trim() ? "tell us what happened" : ""].filter(Boolean).join(" and ").replace(/^./, (c) => c.toUpperCase())} to continue.</p> : null}
        </div>}
      </div>
    </section>
  );
}
