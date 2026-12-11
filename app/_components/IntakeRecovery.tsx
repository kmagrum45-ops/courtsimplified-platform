"use client";

import IntakeReviewPanel from "./IntakeReviewPanel";
import { continueNeeds, quotesOf, statedInStory } from "../../src/lib/case-system/intakeReview";
import { storyReadOf } from "../../src/lib/case-system/flow/storyStated";
import type { CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { markReviewNeeded } from "./reviewNeeded";
import { blockedMessage, flushOpenEdits } from "./openEdits";
import { applyFactRevisions, factsRevision, guidanceIsCurrent, inputRevision, intakeIsConfirmed, reconcileReview, materialInitialFacts, reviewPhase, transitionReview } from "../../src/lib/case-system/intakeReview";
import { IntakeRequest } from "./intakeRequest";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { resetIntakeInBrowser } from "../../src/lib/case-system/storage/resetIntake";
import { usePathname, useSearchParams } from "next/navigation";
import { addressWithoutACase, boundaryView, courtFromCaseAddress, openCaseFromAddress, withoutACase } from "../../src/lib/case-system/openCase";
import { supabase } from "../../src/lib/supabase/client";
import { COURT_PATH_FINDER_KEY } from "../../src/lib/case-system/storage/intakeStorageKeys";
import { keepFinderHandoff, takeFinderHandoff, withoutStarted } from "../../src/lib/case-system/storage/finderHandoff";
import { onSideChange } from "../../src/lib/case-system/sideChange";
import { BASIS_SECTION, discardedFields, discardStale, onStoryChange, reaffirmAnswers, storyAnswersOutdated, STORY_TEXT_FIELD, tagAnswers } from "../../src/lib/case-system/storyBasis";
import { migrateStory, storyOf, STORY_INPUT_KEYS, STORY_SECTION, type CaseLocation } from "../../src/lib/case-system/intakeStory";
import { answerSituation, courtOfPapers, nextSituationQuestion, sideContradiction, situationFromRaw, situationSection, SITUATION_FIELD, SITUATION_SECTION, situationLineParts, withKnownCourt, type Situation } from "../../src/lib/case-system/situation/situation";
import SituationQuestions, { SITUATION_CHANGE_EVENT, SituationLine } from "./SituationQuestions";
import IfRightDeadlineLine from "./IfRightDeadline";
import { fileIfRightDeadline } from "../../src/lib/case-system/caseFile/stepDeadlines";
import { pageTwoHref } from "../../src/lib/case-system/flow/pageAddress";
import SafetyNotice from "./SafetyNotice";
import FirstUseAcknowledgement from "./FirstUseAcknowledgement";
import { savedStepOf } from "../../src/lib/case-system/savedStep";
import { loadOwnedCase } from "../../src/lib/case-system/loadCase";
import { adoptStored, checkpointMatches, createCheckpointCase, intakeId, latestIntakeSessionValue, tabCopyOnLoad, loadCheckpointCase, readCheckpoint, readIntakeSession, record, landedReviewTransition, saveCheckpoint, saveReviewTransition, writeIntakeSession, type Checkpoint, type CheckpointRow, type IntakeCourt, type PendingTransition } from "../../src/lib/case-system/intakeCheckpoint";
import { canonicalJson } from "../../src/lib/case-system/canonicalJson";
import { WorkingButton } from "./Working";
import { saveThenLeave } from "./leaveAfterSave";
import { courtOfSavedRow, SAVED_COURT_COLUMNS } from "../../src/lib/case-system/caseFile/caseFileOfMaster";
import { CASE_FILE_SECTION, caseFileOf, followAnswer } from "../../src/lib/case-system/caseFile/caseFile";
import { situationWithHeld } from "../../src/lib/case-system/caseFile/situationHeld";
import { sideWordOf } from "../../src/lib/case-system/caseFile/side";
import { afterPartiesSent, PARTIES_PENDING, storedFacts, withStoredFacts } from "../../src/lib/case-system/caseFile/serverFacts";
import NotSavedYet from "./NotSavedYet";
import { afterSend, pendingWrites, type SendResponse } from "../../src/lib/case-system/caseFile/pendingFacts";
import { CASE_REQUEST_TIMEOUT_MS } from "../builder/_components/positionSave";
import SafetyHalt from "./SafetyHalt";
import { caseHalted } from "../../src/lib/case-system/intake/dangerWords";

async function readAuthSession() {
  const request = new IntakeRequest();
  const result = await request.run(() => supabase.auth.getSession(), 10_000);
  if (!result || result.error) throw new Error("Your account could not be checked. Reconnect and retry; your pending text remains in this tab.");
  return result;
}

export type ContinueKey = "form" | "guided" | "choose" | "family" | "civil";
export type ReviewView = { checkpoint: Checkpoint; workflowStatus: Record<string, unknown> };
type Recovery = {
  begin: (signal?: AbortSignal) => Promise<void>;
  subscribeField: (section: string, field: string, listener: () => void) => () => void;
  subscribe: (listener: () => void) => () => void;
  getReview: () => ReviewView;
  /** The saved case as last read or written (its master_result), so the review reads the same case file as the results page; null for a guest. */
  getSavedMaster: () => Record<string, unknown> | null;
  transition: (action: "review" | "collect" | "confirm", expectedInput: string) => Promise<void>;
  /** Each route registers the action that turns its confirmed answers into guidance. */
  registerContinue: (key: ContinueKey, handler: () => void) => () => void;
  /** The review panel's Continue: runs the open route's guidance action. */
  continueToGuidance: () => boolean;
  /** "Start the questions again": answers based on an earlier version of the story are emptied, in every area (storyBasis.ts). */
  discardStaleAnswers: () => void;
  /** "Go to the questions": opens this area's questions and scrolls to them. */
  openQuestions: () => void;
  read: (section: string, key: string) => unknown;
  /** `fromReview`: an edit made in the review panel (see reconcileReview). */
  /** `reaffirm`: the person answered this again (true: the whole field; a key: that one answer), so it is based on the current story even when the value is unchanged. */
  put: (section: string, key: string, value: unknown, touched?: boolean, external?: boolean, fromReview?: boolean, reaffirm?: true | string) => void;
  flush: (signal?: AbortSignal) => Promise<void>;
  /** "Retry saving intake": the answers saved, then a review action whose save answered an error read back, or sent again. */
  retry: () => Promise<void>;
  validate: (signal?: AbortSignal) => Promise<void>;
  getCaseId: () => string | null;
  flowId: string;
  ownerId: string | null;
  resuming: boolean;
  row: CheckpointRow | null;
};
const Context = createContext<Recovery | null>(null);
export const useIntakeRecovery = () => useContext(Context);

/**
 * What is still needed before continuing, from the one rule (intakeReview.ts continueNeeds): every continue button reads
 * it, so none is pressable while the review says something is still needed (Chrome milestone test of #550, row 11).
 */
export function useContinueNeeds(): string[] {
  const recovery = useIntakeRecovery();
  const view = useIntakeReviewView();
  return view && recovery ? continueNeeds(view.checkpoint, view.workflowStatus, recovery.getSavedMaster() ?? undefined) : [];
}

export function useIntakeReviewView() {
  const recovery = useIntakeRecovery();
  return useSyncExternalStore(recovery?.subscribe ?? (() => () => {}), recovery?.getReview ?? (() => null), () => null);
}

/**
 * Whether the information is confirmed, from the one owner (intakeReview.ts intakeIsConfirmed) with this tab's review view and
 * saved case: every screen reads this, never the old stamp (round 0.3, 10 Dec 2026). `confirmedNow` is the same read inside a
 * handler, after a flush.
 */
export function confirmedNow(recovery: Pick<Recovery, "getReview" | "getSavedMaster"> | null): boolean {
  if (!recovery) return false;
  const view = recovery.getReview();
  return intakeIsConfirmed(view.workflowStatus, view.checkpoint, recovery.getSavedMaster() ?? undefined);
}
export function useIntakeConfirmed(): boolean {
  const recovery = useIntakeRecovery();
  const view = useIntakeReviewView();
  return Boolean(view && recovery && intakeIsConfirmed(view.workflowStatus, view.checkpoint, recovery.getSavedMaster() ?? undefined));
}

/** Initial questions can run; full analysis must wait for the explicit review action. */
/** `from`: the route whose Continue was pressed, so "needs confirming" shows beside it (L26). */
export function usePrepareCaseGuidance() {
  const recovery = useIntakeRecovery();
  return useCallback(async (from?: string) => {
    if (!recovery) return false;
    await recovery.flush();
    const view = recovery.getReview();
    // Every route's guidance passes here: none is built from questions that read an earlier story.
    if (storyAnswersOutdated(view.checkpoint)) {
      document.querySelector('[data-testid="intake-review"]')?.scrollIntoView({ behavior: "auto", block: "start" });
      return false;
    }
    if (!confirmedNow(recovery)) {
      await recovery.transition("review", inputRevision(view.checkpoint));
      // Said beside the button just pressed, with a link up to the panel, rather than
      // jumping the page there with no word why (L26, #465 re-test D).
      if (from) markReviewNeeded(from, inputRevision(view.checkpoint));
      return false;
    }
    // A guest who confirmed reaches guidance too (site owner, 2026-10-18); their
    // confirmation lives in this tab, and the server serves guests without a case.
    return true;
  }, [recovery]);
}

export function intakeGuidanceHeaders(recovery: Recovery | null): Record<string, string> {
  const caseId = recovery?.getCaseId();
  return caseId && recovery ? { "x-courtsimplified-case-id": caseId, "x-courtsimplified-input-revision": inputRevision(recovery.getReview().checkpoint) } : {};
}

/** The existing case row is authoritative; this boundary connects unfinished UI fields to it. */
export function IntakeRecoveryBoundary({ children }: { children: ReactNode }) {
  // Which case is open comes from the address alone (openCase.ts, rule 1).
  const open = openCaseFromAddress(useSearchParams());
  const pathname = usePathname();
  const { court: path, caseId, intake: flow } = open;
  // One decision (openCase.ts boundaryView, exercised by test:open-case):
  // the builder with no court and no id names nothing to open: the chooser, never a guessed court or case;
  // an id with no court: never a default court, the court comes from that case's own row, else the chooser;
  // other pages (the home page) show their own start without a court.
  const view = boundaryView(open, pathname);
  if (view === "no-case") return <NoCaseInAddress />;
  if (view === "court-from-case") return <CourtFromCase />;
  if (view === "children" || !path) return <>{children}</>;
  return <RecoveryProvider key={`${path}:${caseId ?? ""}:${flow ?? ""}`} court={path} selectedId={caseId} requestedFlow={flow}>{children}</RecoveryProvider>;
}

/**
 * An address that names no case on a page that needs one: My cases when signed in,
 * the start page for a guest (openCase.ts). Never a remembered case.
 */
function NoCaseInAddress() {
  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const open = openCaseFromAddress(new URL(window.location.href).searchParams);
      const to = addressWithoutACase(withoutACase(open, { pathname: window.location.pathname, signedIn: Boolean(data.session?.user) }));
      if (to) window.location.replace(to);
    });
    return () => { active = false; };
  }, []);
  return <div className="mx-auto max-w-6xl px-6 py-3 text-sm" role="status" data-testid="no-case-in-address">Opening your cases…</div>;
}

/**
 * The builder's address names a case or intake but no court. The court is read
 * from that case's own saved row (the signed-in owner's), and the same address is
 * opened with it; with no saved court, the chooser (openCase.ts). Never a default.
 */
function CourtFromCase() {
  useEffect(() => {
    let active = true;
    // The decision is courtFromCaseAddress (openCase.ts, exercised by test:open-case); here only the reads.
    void courtFromCaseAddress(window.location.href, {
      signedInUser: async () => (await supabase.auth.getSession()).data.session?.user.id ?? null,
      savedCourtOf: async (id, userId) => {
        if (!intakeId(id)) return null;
        // The court through the case file (caseFileOfMaster.ts courtOfSavedRow): the saved case's own court, the column only as its fallback.
        // Read through the one loader (loadCase.ts), as every page reads one case.
        const { data: row } = await loadOwnedCase<Parameters<typeof courtOfSavedRow>[0]>(supabase, id, userId, { columns: SAVED_COURT_COLUMNS, settleSaves: false });
        return courtOfSavedRow(row);
      },
    }).then((to) => { if (active) window.location.replace(to); }).catch(() => {
      if (active) window.location.replace(addressWithoutACase("chooser") ?? "/dashboard");
    });
    return () => { active = false; };
  }, []);
  return <div className="mx-auto max-w-6xl px-6 py-3 text-sm" role="status" data-testid="court-from-case">Opening your case…</div>;
}

/**
 * A failed save, worded for a signed-in person (Chrome check of #544 on a8c8cf57, 7 Nov: "Your review could not be saved.
 * Your answers remain here; retry before continuing. Retry saving intake Sign in for account recovery" while signed in).
 * A notice that says what to do about something else (another tab, a text too large, signing in again) keeps its words.
 */
export const SIGNED_IN_SAVE_FAILED = "Your case could not be saved just now. Try again.";

/** Which screen or route is showing (fieldFacts.ts PAGE_STATE): never an answer, never a save of its own (F9, 7 Nov). */
const SCREEN_FIELDS = new Set(["builder:step", "builder:startedModes", "small-claims:mode", "civil:mode", "family:mode"]);
export function failureWords(notice: string, signedIn: boolean): string {
  return signedIn && /^Your (intake|review|answers) could not be saved/.test(notice) ? SIGNED_IN_SAVE_FAILED : notice;
}
/** The sign-in offer under a failed save: only to a guest, or to someone whose sign-in ended ("Sign in again"). */
export function signInOffer(notice: string, signedIn: boolean, hasStore: boolean): string | null {
  if (signedIn) return /^Sign in again/.test(notice) ? "Sign in again" : null;
  return hasStore ? "Sign in or create a free account (what you entered comes with you)" : "Sign in for account recovery";
}

/**
 * THE PLAIN "SAVED" NOTICE IS NEVER ON THE PAGE (site owner, 4 Dec 2026, item 1: "Intake saved to your account." stood
 * above page 2 of every story, with an empty strip where the band kept its padding). Saving is quiet; only what needs the
 * person (a failed save, another tab, signing in again, a save still waiting) is shown. Every court, the same band.
 *
 * The notice itself is kept on the band as `data-notice`, so a browser test can still wait for a save to land without the
 * person seeing the words: the tests read the attribute, the page shows nothing (screen check: tests/browser/acceptance/
 * rules.ts, "Intake saved to your account" in NEVER_SHOWN_ANYWHERE, and "(band) no empty strip").
 */
export const SAVED_NOTICE = "Intake saved to your account.";
export const shownNotice = (notice: string): string => (notice === SAVED_NOTICE ? "" : notice);

function RecoveryProvider({ court, selectedId, requestedFlow, children }: { court: IntakeCourt; selectedId: string | null; requestedFlow: string | null; children: ReactNode }) {
  const [recovery, setRecovery] = useState<Recovery | null>(null);
  const [notice, setNotice] = useState("Opening your intake…");
  const [failed, setFailed] = useState(false);
  // Whether the person is signed in, known once the account is read: a signed-in person is never offered a sign-in for a failed save.
  const [signedIn, setSignedIn] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // "Retry saving intake" while its save runs: it says so, and is not pressed twice (fresh review, 28 Oct).
  const [retrying, setRetrying] = useState(false);
  // An unsaved intake in this tab that a new one would overwrite (re-test 2026-10-18).
  const [unsaved, setUnsaved] = useState<{ court: IntakeCourt; flowId: string; signedIn: boolean } | null>(null);
  const discardAllowed = useRef(false);
  const generation = useRef(0);

  useEffect(() => {
    let active = true;
    let identity: string | null | undefined;
    let disposeStore = () => {};
    // The court-path finder's hand-off belongs to the intake that takes it (finderHandoff.ts): any other opening drops
    // it at once, from the address alone, never waiting on the account (the story left at "Before you start", 9 Nov).
    try {
      if (!window.location.pathname.startsWith("/builder") || !keepFinderHandoff(sessionStorage.getItem(COURT_PATH_FINDER_KEY), { requestedFlow: requestedFlow ?? null, selectedId: selectedId ?? null })) putFinderHandoff(null);
    } catch { /* no storage: nothing handed over */ }
    async function initialize(ownerId: string | null) {
      const epoch = ++generation.current;
      disposeStore();
      setRecovery(null);
      setFailed(false);
      setSignedIn(Boolean(ownerId));
      setConflict(false);
      const current = () => active && epoch === generation.current;
      try {
        if ((selectedId && !intakeId(selectedId)) || (requestedFlow && !intakeId(requestedFlow))) throw new Error("This intake address is invalid. Please open the selected case from your account.");
        if (selectedId && !ownerId) throw new Error("Sign in to the account that owns this case to continue.");
        const flowId = selectedId || requestedFlow || crypto.randomUUID();
        const session = readIntakeSession(sessionStorage, flowId, ownerId, court);
        const row = ownerId && (selectedId || requestedFlow) ? await loadCheckpointCase(supabase, selectedId || flowId, ownerId, court) : null;
        if (!current()) return;
        if (selectedId && !row) throw new Error("The selected case is unavailable for this account or court. No other case has been opened.");
        if (requestedFlow && !row && !session) throw new Error("This intake is not available in this tab or account. Open your saved case, or start a new intake.");
        if (session?.caseId && !row) throw new Error("The selected saved intake could not be found. No other case has been opened.");
        const saved = readCheckpoint(row?.master_result.intakeCheckpoint, court, flowId);
        if (row?.master_result.intakeCheckpoint && !saved) throw new Error("This case has an incompatible intake checkpoint. No other case has been opened.");
        let serverRevision = saved?.revision ?? null;
        // Only what this tab has not saved wins over the saved case; a real conflict only (intakeCheckpoint.ts tabCopyOnLoad).
        const { tabCopy, conflict: initialConflict } = tabCopyOnLoad(session, Boolean(row), serverRevision);
        let snapshot: Checkpoint = tabCopy?.checkpoint ?? saved ?? { version: 1, flowId, courtPath: court, revision: crypto.randomUUID(), sections: {} };
        snapshot = JSON.parse(JSON.stringify(snapshot)) as Checkpoint;
        // The saved fact record is shown, never the tab's older copy of it (G2(c), serverFacts.ts).
        if (saved) snapshot = { ...snapshot, sections: withStoredFacts(snapshot.sections, saved.sections) };
        snapshot.inputRevision ??= snapshot.revision;
        // One copy of the story: older checkpoints move theirs into sections.story once, here.
        const unmigrated = snapshot;
        snapshot = migrateStory(snapshot);
        const migrated = snapshot !== unmigrated;
        if (migrated) snapshot = { ...snapshot, revision: crypto.randomUUID() };
        let workflowStatus = ownerId ? record(row?.master_result.workflowStatus) : session?.workflowStatus ?? { intakeCompleted: false };
        let savedMaster: Record<string, unknown> | null = ownerId && row ? record(row.master_result) : null;
        let view: ReviewView = { checkpoint: snapshot, workflowStatus };
        const listeners = new Set<() => void>();
        const fieldListeners = new Map<string, Set<() => void>>();
        const emit = () => { view = { checkpoint: snapshot, workflowStatus }; listeners.forEach(listener => listener()); };
        let acknowledgedInput = inputRevision(snapshot);
        const leases = new WeakMap<AbortSignal, string>();
        const guided = snapshot.sections.guided;
        if (guided?.started && !guided.currentQuestion && !guided.proposalDrafts && !guided.intakeComplete && !guided.depthActive) guided.started = false;
        const sourced = snapshot.sections.sourced;
        if (sourced?.state === "loading") { sourced.state = Array.isArray(sourced.questions) && sourced.questions.length ? "ready" : "idle"; sourced.askedFor = ""; }
        if (!requestedFlow && !selectedId) {
          // This tab holds one intake. Starting another would overwrite an unsaved one
          // (a guest's, or text not yet saved to the account): ask first.
          const held = readHeldIntake(ownerId);
          if (held && !discardAllowed.current) { setUnsaved(held); setNotice("You have an unsaved case in this tab."); return; }
          // No id in the address: never a remembered case. Signed in and returning to a
          // builder step, the person picks the case from My cases (openCase.ts, rule 1).
          const elsewhere = addressWithoutACase(withoutACase(openCaseFromAddress(new URL(window.location.href).searchParams), { pathname: window.location.pathname, signedIn: Boolean(ownerId) }));
          if (elsewhere) { window.location.replace(elsewhere); return; }
          discardAllowed.current = false;
          if (!ownerId && window.location.pathname === "/") resetIntakeInBrowser();
          if (window.location.pathname.startsWith("/builder")) {
            // This new intake takes the finder's hand-off, if one is waiting (finderHandoff.ts).
            putFinderHandoff(takeFinderHandoff(sessionStorage.getItem(COURT_PATH_FINDER_KEY), flowId));
          }
          if (!writeIntakeSession(sessionStorage, { version: 2, ownerId, caseId: null, serverRevision: null, checkpoint: snapshot }, { startsNew: true })) throw new Error("This tab cannot retain intake text. Please enable session storage before continuing.");
          const url = new URL(window.location.href);
          url.searchParams.set("intake", flowId);
          window.history.replaceState(null, "", `${url.pathname}?${url.searchParams}`);
          return;
        }
        const address = new URL(window.location.href);
        const step = snapshot.sections.builder?.step;
        // The new Small Claims flow's results step is built from the record, with no saved step (site owner, 27 Nov
        // 2026): its address is kept as it is, never sent to the case page or rewritten back into the flow (the
        // acceptance runs of #568 and of the results step: "See your next step" landed on "Here is what we understood").
        if (address.pathname === "/builder" && address.searchParams.get("step") === "results" && court !== "small-claims") {
          // Preserve the existing completed-case route; an interrupted unsaved analysis resumes intake.
          const pending = Boolean(tabCopy && tabCopy.checkpoint.revision !== serverRevision);
          // A saved, current next step is shown here at once, from the saved case (savedStep.ts; Chrome check of #544 on
          // 99e2ec0, 7 Nov, F10: this address went to the case page, so the overview was reached only by working the step
          // out again). An older case with no saved step to show still goes to its case page.
          const savedStep = row && !pending && !initialConflict ? savedStepOf(row.master_result, { workflowStatus: row.master_result.workflowStatus, checkpoint: snapshot }, court, row.id) : null;
          if (row && !savedStep && guidanceIsCurrent(row.master_result, court, row.id) && !pending && !initialConflict) {
            window.location.replace(`/cases/${encodeURIComponent(row.id)}`);
            return;
          }
          // The case page's "Show my next step" / "Update my next steps" (?next=start) stay on the overview, where the step
          // is worked out from that route without opening it (Chrome check of #544, 6 Nov, F6: the rewrite opened the whole form).
          if (address.searchParams.get("next") !== "start" && !savedStep) {
            if (step === "form" || step === "guided") address.searchParams.set("step", step);
            else address.searchParams.delete("step");
            window.history.replaceState(null, "", `${address.pathname}?${address.searchParams}`);
          }
        }
        if (address.pathname === "/builder" && !address.searchParams.has("step") && (step === "form" || step === "guided")) {
          address.searchParams.set("step", step);
          window.history.replaceState(null, "", `${address.pathname}?${address.searchParams}`);
        }
        let caseId = row?.id ?? null;
        let dirty = migrated || Boolean(tabCopy && tabCopy.checkpoint.revision !== serverRevision);
        let timer: ReturnType<typeof setTimeout> | undefined;
        let flight: Promise<void> | null = null;
        // A review action whose save answered an error: the retry reads the case back for it, or sends it again (7 Nov, step 19).
        let pendingTransition: PendingTransition | null = null;
        const invalid = new Set<string>();
        // `pending`: something entered here has not reached the account (still saving,
        // a failed save, or no case created yet). Default values a form writes are not.
        const cache = () => writeIntakeSession(sessionStorage, { version: 2, ownerId, caseId, serverRevision, checkpoint: snapshot, ...(!ownerId ? { workflowStatus } : { pending: dirty || !caseId }) });
        const failure = (message: string) => { if (current()) { setFailed(true); setNotice(message); } };
        /**
         * The facts as they stood at each recent input revision, so a refused Confirm can say which
         * answers changed after the tick, by name only (Charter re-test 27 Oct: the first Confirm
         * bounced with "Your initial facts changed" and no test reproduced it).
         */
        const factsAt = new Map<string, string>();
        const remember = (checkpoint: Checkpoint) => {
          factsAt.set(inputRevision(checkpoint), materialInitialFacts(checkpoint));
          while (factsAt.size > 12) factsAt.delete(factsAt.keys().next().value as string);
        };
        // G2(b): this tab's unsent edits go to the server, which numbers each one it accepts (POST /api/cases/facts).
        const sendFacts = async (token: string | undefined) => {
          const sending = snapshot.sections[CASE_FILE_SECTION]?.changes;
          const writes = caseId ? pendingWrites(sending) : [];
          // The Parties record, when this tab changed it: sent by itself too, and numbered by the server (serverFacts.ts).
          const sendingParties = caseId && snapshot.sections[CASE_FILE_SECTION]?.[PARTIES_PENDING] === true ? snapshot.sections[CASE_FILE_SECTION]?.parties : undefined;
          if ((!writes.length && sendingParties === undefined) || !token) return;
          const response = await fetch("/api/cases/facts", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify({ caseId, facts: writes, ...(sendingParties !== undefined ? { parties: sendingParties } : {}) }),
            signal: AbortSignal.timeout(CASE_REQUEST_TIMEOUT_MS),
          });
          if (!current()) throw new Error("The intake account or case changed. Please retry in the current case.");
          if (!response.ok) throw new Error("Your answers could not be saved. Your pending text remains in this tab. Please retry before continuing.");
          const answer = (await response.json()) as SendResponse;
          snapshot = { ...snapshot, revision: crypto.randomUUID(), sections: afterSend(snapshot.sections, sending, answer) };
          if (sendingParties !== undefined && answer.parties) snapshot = { ...snapshot, sections: afterPartiesSent(snapshot.sections, sendingParties, answer.parties) };
          remember(snapshot);
          dirty = true;
          cache();
          emit();
        };
        const flush = async (signal?: AbortSignal): Promise<void> => {
          signal?.throwIfAborted();
          // Let a discrete input event commit its last state and effects before taking the snapshot.
          await new Promise((resolve) => setTimeout(resolve, 0));
          if (!current()) throw new Error("The intake account or case changed. Please retry in the current case.");
          if (invalid.size) throw new Error("Your latest text is too large to save. Copy it before leaving and shorten it before continuing.");
          if (flight) { await flight; if (dirty) return flush(signal); return; }
          clearTimeout(timer);
          if (!cache()) { failure("This tab could not retain your latest text. Copy it before leaving and retry saving."); throw new Error("Your intake has not been saved. Your text is still on this page."); }
          if (!ownerId) return;
          const work = async () => {
            const { data: { session: auth } } = await readAuthSession();
            if (!current() || auth?.user.id !== ownerId) throw new Error("Sign in again to the same account before saving. Your pending text remains in this tab.");
            signal?.throwIfAborted();
            await sendFacts(auth.access_token);
            const sent = snapshot;
            let savedInput = inputRevision(sent);
            if (caseId && sent.revision === serverRevision) { dirty = false; return; }
            setNotice("Saving intake…");
            if (!caseId) {
              await createCheckpointCase(supabase, ownerId, sent);
              if (!current()) throw new Error("The account changed while saving.");
              caseId = sent.flowId;
              workflowStatus = { intakeCompleted: false, intakeReview: { version: 1 } };
              // Edits made before the case existed are sent now; the next save keeps the record the server wrote.
              await sendFacts(auth.access_token);
            } else {
              // The saved record follows this tab: an edit made while reviewing stays in review.
              const outcome = await saveCheckpoint(supabase, ownerId, caseId, sent, serverRevision, current, inputRevision(sent) !== acknowledgedInput, reviewPhase(workflowStatus, sent) === "reviewing");
              if (!outcome.ok && !(outcome.reason === "rejected" && outcome.error === "intake-unchanged")) {
                if (!outcome.ok && outcome.error === "intake-conflict") { setConflict(true); throw new Error("Another tab changed this intake. Your pending text is retained here; open the saved case in a new tab before resolving the difference."); }
                throw new Error("Your intake could not be saved. Your pending text remains in this tab. Please retry before continuing.");
              }
              if (outcome.ok) {
                workflowStatus = record(outcome.master.workflowStatus);
                savedMaster = record(outcome.master);
                const committed = readCheckpoint(outcome.master.intakeCheckpoint, court, caseId);
                if (committed) savedInput = inputRevision(committed);
                // The server kept its fact record over this tab's copy: adopt it, so the screens show it (G2(c)).
                if (committed && JSON.stringify(storedFacts(committed.sections)) !== JSON.stringify(storedFacts(snapshot.sections))) snapshot = { ...snapshot, sections: withStoredFacts(snapshot.sections, committed.sections) };
                if (committed && inputRevision(snapshot) === inputRevision(sent) && inputRevision(committed) !== inputRevision(sent)) { snapshot = { ...snapshot, inputRevision: inputRevision(committed) }; remember(snapshot); }
              }
            }
            if (!current()) return;
            acknowledgedInput = savedInput;
            if (inputRevision(snapshot) !== acknowledgedInput) workflowStatus = reconcileReview(view.workflowStatus, view.checkpoint, snapshot);
            emit();
            serverRevision = sent.revision;
            dirty = snapshot.revision !== sent.revision;
            cache();
            setFailed(false);
            setNotice(dirty ? "Newer answers are waiting to save…" : SAVED_NOTICE);
          };
          flight = work().catch((error: unknown) => { failure(error instanceof Error && !["TypeError", "SyntaxError"].includes(error.name) ? error.message : "Your intake could not be saved. Please retry."); throw error; }).finally(() => { flight = null; });
          await flight;
          signal?.throwIfAborted();
          if (dirty) await flush(signal);
        };
        const continueHandlers = new Map<ContinueKey, () => void>();
        let pendingContinue: ContinueKey | null = null;
        const changedSince = (expected: string): string[] => {
          const before = factsAt.get(expected);
          if (!before) return ["(the earlier answers are no longer held)"];
          const was = new Map(JSON.parse(before) as [string, string][]);
          const now = new Map(JSON.parse(materialInitialFacts(snapshot)) as [string, string][]);
          return [...new Set([...was.keys(), ...now.keys()])].filter((key) => was.get(key) !== now.get(key));
        };
        remember(snapshot);
        /** True when a route took it now; false when it waits for that route to appear. */
        const runContinue = (key: ContinueKey): boolean => {
          const handler = continueHandlers.get(key);
          if (handler) { pendingContinue = null; handler(); return true; }
          pendingContinue = key;
          return false;
        };
        const store: Recovery = {
          discardStaleAnswers: () => {
            if (!current()) return;
            const fields = discardedFields(snapshot);
            const next = { ...discardStale(snapshot), revision: crypto.randomUUID() };
            if (applyFactRevisions(workflowStatus, snapshot, next)) workflowStatus = reconcileReview(workflowStatus, snapshot, next);
            snapshot = next;
            for (const [section, key] of fields) fieldListeners.get(`${section}:${key}`)?.forEach(listener => listener());
            emit();
            dirty = true;
            if (!cache()) failure("This tab could not retain your pending text. Copy it before leaving and retry saving.");
            if (ownerId) { clearTimeout(timer); timer = setTimeout(() => { void flush().catch(() => {}); }, 400); }
          },
          openQuestions: () => {
            if (court === "small-claims") {
              const url = new URL(window.location.href);
              url.searchParams.set("step", "guided");
              window.history.pushState(null, "", `${url.pathname}?${url.searchParams}`);
            } else store.put(court, "mode", "chat", false, true);
            // After the questions have rendered: scroll to them.
            window.setTimeout(() => [...document.querySelectorAll<HTMLElement>('[data-testid="questions-story-changed"], [data-testid="guided-reading-outdated"], [data-testid="guided-form-chat"]')].find((element) => element.offsetParent !== null)?.scrollIntoView({ behavior: "smooth", block: "start" }), 150);
          },
          registerContinue: (key, handler) => {
            continueHandlers.set(key, handler);
            // A Continue pressed before this route mounted (Small Claims chooser -> form) runs now.
            if (pendingContinue === key) runContinue(key);
            return () => { if (continueHandlers.get(key) === handler) continueHandlers.delete(key); };
          },
          continueToGuidance: () => {
            // Never a next step from questions that read an earlier story, on any route.
            if (storyAnswersOutdated(snapshot)) return false;
            if (court !== "small-claims") return runContinue(court);
            // The route on screen is the address bar's; the saved step lags behind Back/Forward.
            const step = new URL(window.location.href).searchParams.get("step");
            // On the overview (?step=results: the case page's "Show my next step" / "Update my next steps"): worked out from
            // the route the answers came from, which stays hidden, never by opening the whole form or the chooser
            // (Chrome check of #544, 6 Nov, F6).
            const route = step === "results" ? snapshot.sections.builder?.step : step;
            return runContinue(route === "guided" ? "guided" : route === "form" ? "form" : "choose");
          },
          retry: async () => {
            await flush();
            if (!current()) return;
            // A review action for answers changed since is not finished: the change itself reopened the review.
            if (pendingTransition && inputRevision(snapshot) !== pendingTransition.expectedInput) pendingTransition = null;
            if (pendingTransition && ownerId && caseId) {
              const pending = pendingTransition;
              const landed = await landedReviewTransition(supabase, ownerId, caseId, court, pending);
              if (!current()) return;
              if (landed) {
                // Its save landed although it answered an error: taken as saved, nothing written again.
                pendingTransition = null;
                workflowStatus = record(landed.workflowStatus);
                savedMaster = record(landed);
                cache();
                emit();
              } else {
                // Not there: sent again through the one review writer, which keeps it pending and says so if it fails again.
                await store.transition(pending.action, pending.expectedInput);
                if (!current()) return;
              }
            }
            setFailed(false);
            setNotice(SAVED_NOTICE);
          },
          begin: async signal => { await flush(signal); signal?.throwIfAborted(); if (signal) leases.set(signal, factsRevision(snapshot)); },
          subscribeField: (section, field, listener) => {
            const key = `${section}:${field}`;
            const group = fieldListeners.get(key) ?? new Set<() => void>();
            fieldListeners.set(key, group); group.add(listener);
            return () => { group.delete(listener); };
          },
          subscribe: listener => { listeners.add(listener); return () => { listeners.delete(listener); }; },
          getReview: () => view,
          getSavedMaster: () => savedMaster,
          transition: async (action, given) => {
            // Anything typed in an open box and not saved yet is saved first (openEdits.ts; founder's Chrome check of
            // #541, step 3: "5200" typed, Confirm pressed, the amount lost). What it saves is what the person pressed
            // Confirm on, so the revision they confirm is the one after it; a box that needs more stops the Confirm.
            const before = inputRevision(snapshot);
            const unsent = action === "confirm" ? flushOpenEdits() : { saved: [], blocked: [] };
            if (unsent.blocked.length) throw new Error(blockedMessage(unsent.blocked));
            const expectedInput = unsent.saved.length && given === before ? inputRevision(snapshot) : given;
            await flush();
            if (!current() || inputRevision(snapshot) !== expectedInput) {
              // Names only, never values: what changed between the tick and the press.
              if (current()) console.warn("[intake] Confirm refused: these answers changed after the tick:", changedSince(expectedInput).join(", ") || "(none: the revision was renewed when saving)");
              throw new Error("Your initial facts changed. Review them again before confirming.");
            }
            if (ownerId && caseId) {
              const result = await saveReviewTransition(supabase, ownerId, caseId, snapshot, action, expectedInput, current);
              if (!result.ok) { pendingTransition = { action, expectedInput }; failure("Your review could not be saved. Your answers remain here; retry before continuing."); throw new Error("Review was not saved. Please retry."); }
              if (!current()) return;
              pendingTransition = null;
              setFailed(false);
              workflowStatus = record(result.master.workflowStatus);
              savedMaster = record(result.master);
              if (inputRevision(snapshot) !== expectedInput) {
                workflowStatus = reconcileReview(view.workflowStatus, view.checkpoint, snapshot);
                emit(); cache();
                throw new Error("Initial information changed while saving. Review the current information again.");
              }
            } else workflowStatus = transitionReview(workflowStatus, snapshot, action, expectedInput, new Date().toISOString());
            if (!current()) return;
            if (!cache()) { workflowStatus = view.workflowStatus; failure("Your review could not be retained in this tab. Copy your text before leaving."); throw new Error("Review was not retained. Please retry."); }
            emit();
          },
          ownerId, flowId: snapshot.flowId, resuming: Boolean(session || saved), row,
          getCaseId: () => caseId,
          read: (section, key) => snapshot.sections[section]?.[key],
          put: (section, key, value, touched = true, external = false, fromReview = false, reaffirm = undefined) => {
            if (!current()) return;
            const field = `${section}:${key}`;
            // Which screen is showing is never an answer: kept with the case, saved with the next answer, never a save of
            // its own. Opening a route sent a save of the whole case, whose failure said "could not be saved" and held
            // the leave guard (Chrome check of #544 on 99e2ec0, 7 Nov, F9).
            const screenOnly = SCREEN_FIELDS.has(field);
            if (screenOnly) touched = false;
            const json = JSON.stringify(value instanceof Set ? [...value] : value);
            if (json === undefined) return;
            const encoded: unknown = JSON.parse(json);
            // The same value in another key order (as read back from jsonb) is no change (canonicalJson.ts).
            const unchanged = canonicalJson(snapshot.sections[section]?.[key]) === canonicalJson(encoded);
            if (unchanged && reaffirm === undefined) { invalid.delete(field); return; }
            let sections: Checkpoint["sections"] = { ...snapshot.sections, [section]: { ...snapshot.sections[section], [key]: encoded } };
            // One record of which story each answer was based on (storyBasis.ts).
            const storyChanged = field === STORY_TEXT_FIELD;
            if (storyChanged) sections = onStoryChange(sections, snapshot.sections);
            // A changed side: the old side's answers are emptied, to be asked again (sideChange.ts).
            const sideChange = field === `${SITUATION_SECTION}:${SITUATION_FIELD}` ? onSideChange(snapshot.sections, sections) : { sections, changed: [] as [string, string][] };
            sections = sideChange.sections;
            // The newest answer wins (founder, 1 Nov): an answer to a fact the person changed with "Change", or that
            // the case file already holds with another value from another place, is recorded as the newest change
            // with its time, so no older copy outranks it on any screen (caseFile.ts followAnswer; the time is
            // replaced by the server's number in G2(b)).
            const followed = touched && section !== CASE_FILE_SECTION ? followAnswer(snapshot.sections, section, key, snapshot.sections[section]?.[key], encoded, new Date(), caseFileOf(snapshot, savedMaster ?? undefined)) : null;
            if (followed) sections = { ...sections, [CASE_FILE_SECTION]: { ...sections[CASE_FILE_SECTION], changes: followed } };
            // Only what the person enters or confirms is an answer; a form registering its defaults is not.
            if (touched) sections[BASIS_SECTION] = tagAnswers(sections, section, key, snapshot.sections[section]?.[key], encoded);
            if (reaffirm !== undefined) sections[BASIS_SECTION] = reaffirmAnswers(sections, section, key, encoded, reaffirm === true ? undefined : reaffirm);
            if (unchanged && JSON.stringify(sections[BASIS_SECTION]) === JSON.stringify(snapshot.sections[BASIS_SECTION])) { invalid.delete(field); return; }
            // A screen change keeps the revision too: a new one made this tab's copy differ from the saved case, so the next
            // page load saved it at once, the same write one page later.
            const next = { ...snapshot, revision: screenOnly ? snapshot.revision : crypto.randomUUID(), sections };
            // The one rule, shared with the server (intakeReview.ts applyFactRevisions): after Confirm an
            // answer that only adds a fact keeps the confirmation (Chrome re-test 29 Oct, D1), but next
            // steps made before it are outdated (factsRevision; D1 review).
            if (touched && applyFactRevisions(workflowStatus, snapshot, next)) workflowStatus = reconcileReview(workflowStatus, snapshot, next, fromReview);
            if (!readCheckpoint(next, court)) { invalid.add(field); dirty = true; emit(); failure("This intake is too large to save together. Nothing has been removed; copy your text before leaving."); return; }
            invalid.delete(field);
            snapshot = next;
            remember(snapshot);
            if (external) fieldListeners.get(field)?.forEach(listener => listener());
            if (storyChanged) for (const cleared of ["home:understoodAnswers", "home:draftAnswers", "form-chat:drafts"]) fieldListeners.get(cleared)?.forEach(listener => listener());
            for (const [changedSection, changedKey] of sideChange.changed) fieldListeners.get(`${changedSection}:${changedKey}`)?.forEach(listener => listener());
            emit();
            if (touched) dirty = true;
            if (!cache()) failure("This tab could not retain your pending text. Copy it before leaving and retry saving.");
            if (!touched) return;
            if (ownerId) {
              clearTimeout(timer);
              timer = setTimeout(() => { void flush().catch(() => {}); }, 400);
            }
          },
          flush,
          validate: async (signal) => {
            signal?.throwIfAborted();
            // An AI response started on older facts is discarded, an added answer included (D1 review).
            if (signal && leases.has(signal) && leases.get(signal) !== factsRevision(snapshot)) throw new Error("Initial information changed. The outdated AI response was discarded.");
            if (!current()) throw new Error("The intake account or case changed. Please retry.");
            if (flight) await flight;
            if (ownerId && caseId) {
              const matches = await checkpointMatches(supabase, caseId, ownerId, court, serverRevision);
              if (!current()) throw new Error("The intake account or case changed. Please retry.");
              if (!matches) {
                setConflict(true);
                const message = "Another tab changed this intake. The older AI response was discarded; your pending text remains here.";
                failure(message);
                throw new Error(message);
              }
            }
            signal?.throwIfAborted();
          },
        };
        const interruption = () => { if (dirty && current()) void flush().catch(() => {}); };
        // Save, then go where the person clicked -- always, even if the save fails (leaveAfterSave.ts).
        const navigate = (event: MouseEvent) => {
          const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
          saveThenLeave(event, anchor instanceof HTMLAnchorElement ? anchor : null, { pending: Boolean(ownerId) && dirty, here: window.location.href }, () => flush(), (href) => window.location.assign(href));
        };
        const beforeUnload = (event: BeforeUnloadEvent) => { if (dirty && ownerId) { event.preventDefault(); } };
        document.addEventListener("click", navigate, true);
        window.addEventListener("pagehide", interruption);
        window.addEventListener("beforeunload", beforeUnload);
        document.addEventListener("visibilitychange", interruption);
        window.addEventListener("online", interruption);
        disposeStore = () => {
          clearTimeout(timer);
          document.removeEventListener("click", navigate, true);
          window.removeEventListener("pagehide", interruption);
          window.removeEventListener("beforeunload", beforeUnload);
          document.removeEventListener("visibilitychange", interruption);
          window.removeEventListener("online", interruption);
        };
        if (!cache()) failure("This tab cannot retain your pending intake text. Copy it before leaving.");
        else setNotice(ownerId ? (dirty ? "Pending answers recovered in this tab. Saving…" : caseId ? SAVED_NOTICE : "Answers will be saved to your account as you type.") : "");
        setRecovery(store);
        if (initialConflict) { setConflict(true); failure("Another tab changed this intake. Your pending text is shown here for you to copy. Open the saved case separately before resolving the difference."); }
        else if (dirty && ownerId) void flush().catch(() => {});
      } catch (error) { if (current()) { setFailed(true); setNotice(error instanceof Error && !["TypeError", "SyntaxError"].includes(error.name) ? error.message : "Your intake could not be opened. Please retry."); } }
    }
    void readAuthSession().then(({ data, error }) => {
      if (!active || identity !== undefined) return; // A newer auth event already chose this account.
      if (error) { setFailed(true); setNotice("Your account could not be checked. Reconnect and retry before continuing."); return; }
      identity = data.session?.user.id ?? null;
      void initialize(identity);
    }).catch(() => { if (active && identity === undefined) { setFailed(true); setNotice("Your account could not be checked. Reconnect and retry before continuing."); } });
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "INITIAL_SESSION") return;
      const next = session?.user.id ?? null;
      if (identity === next) return; // Token refresh and tab focus must not reset answers.
      identity = next;
      void initialize(next);
    });
    return () => { active = false; disposeStore(); listener.subscription.unsubscribe(); };
  }, [court, selectedId, requestedFlow, attempt]);

  const here = typeof window === "undefined" ? "/builder" : `${window.location.pathname}${window.location.search}`;
  if (unsaved) return <div className="mx-auto max-w-3xl px-6 py-8" role="alertdialog" aria-labelledby="unsaved-case-heading" data-testid="unsaved-case-warning">
    <h2 id="unsaved-case-heading" className="text-xl font-bold">You have an unsaved case in this tab</h2>
    <p className="mt-2">Starting a new case here will discard what you have entered so far. {unsaved.signedIn ? "Some of it has not reached your account yet (it may still be saving, or a save did not go through); open it to save it" : "It is not saved to an account"}{unsaved.court !== court ? `, and it is a ${unsaved.court === "small-claims" ? "Small Claims" : unsaved.court === "family" ? "Family" : "Civil"} case` : ""}.</p>
    <div className="mt-4 flex flex-wrap gap-3">
      <a data-testid="unsaved-case-keep" className="rounded bg-[#2f7d67] px-4 py-2 text-white" href={`/builder?path=${unsaved.court}&intake=${unsaved.flowId}`}>Keep working on it</a>
      <button data-testid="unsaved-case-discard" type="button" className="rounded border px-4 py-2" onClick={() => { discardAllowed.current = true; setUnsaved(null); setAttempt((value) => value + 1); }}>Discard it and start a new case</button>
    </div>
  </div>;
  const words = failed ? failureWords(notice, signedIn || Boolean(recovery?.ownerId)) : shownNotice(notice);
  const offer = (recovery || failed) && (!recovery?.ownerId || failed) ? signInOffer(notice, signedIn || Boolean(recovery?.ownerId), Boolean(recovery)) : null;
  // The band takes room only when it shows something (item 1, 4 Dec 2026: an empty strip above page 2).
  const showsSomething = Boolean(words || failed || offer || (conflict && recovery?.getCaseId()) || (!recovery && failed));
  // A HALTED CASE SHOWS THE SAFETY PAGE FIRST (site owner, 8 Dec 2026, decision 1): a refresh, Back, a return or a direct visit
  // to page 1, page 2 or a Civil or Family intake of a case with the halt marker or a danger result shows only the safety
  // page -- no intake screen, no review panel, no Continue (dangerWords.ts caseHalted; the server refuses too).
  if (recovery && caseHalted(recovery.getSavedMaster())) return <Context.Provider value={recovery}><SafetyHalt page /></Context.Provider>;
  return <Context.Provider value={recovery}>
    <div className={showsSomething ? "mx-auto max-w-6xl px-6 py-3 text-sm" : "hidden"} role={failed ? "alert" : "status"} data-testid="intake-save-status" data-notice={notice}>
      {words}{" "}
      {failed && <WorkingButton className="underline" working={retrying} workingLabel="Saving intake…" onClick={async () => { if (!recovery) { setAttempt((value) => value + 1); return; } setRetrying(true); try { await recovery.retry(); } catch { /* the notice says what failed */ } finally { setRetrying(false); } }}>Retry saving intake</WorkingButton>}{" "}
      {offer ? <a className="underline" href={`/login?next=${encodeURIComponent(here)}`}>{offer}</a> : null}
      {conflict && recovery?.getCaseId() && <a className="underline" href={`/builder?path=${court}&caseId=${recovery.getCaseId()}`} target="_blank" rel="noopener noreferrer">Open the saved intake separately</a>}
      {!recovery && failed && <> · <a className="underline" href={`/builder?path=${court}`}>Start a new intake</a></>}
    </div>
    {recovery ? <NotSavedYet /> : null}
    {recovery ? <SituationGate court={court} ownerId={recovery.ownerId ?? null}>{/* The new Small Claims flow has its own one review (the two pages). */}{court === "small-claims" ? null : <IntakeReviewPanel />}{children}</SituationGate> : null}
  </Context.Provider>;
}

/**
 * THE SITUATION QUESTIONS COME FIRST (step 2). Until the person has said where they
 * are, the page shows only those questions, so the story box and every later step
 * come after them; once answered, the top line repeats the answers on every page of
 * the intake, with a Change link. ?situation=change (the case page's Change link)
 * opens them again.
 */
function useSituationBlock(court: IntakeCourt, ownerId: string | null) {
  const recovery = useIntakeRecovery();
  const params = useSearchParams();
  const [situation, setSituation] = useSituation();
  const [changing, setChanging] = useState(params.get("situation") === "change");
  useEffect(() => {
    const open = () => { setChanging(true); window.scrollTo({ top: 0 }); };
    window.addEventListener(SITUATION_CHANGE_EVENT, open);
    return () => window.removeEventListener(SITUATION_CHANGE_EVENT, open);
  }, []);
  // The first-use notice (not a lawyer; AI is used) comes before any question, these included.
  const [notice, setNotice] = useState<boolean | null>(null);
  const known = withKnownCourt(situation, court);
  // What the case file holds from another place (the chat, the review, an older case) is never asked here again (C9).
  const view = useIntakeReviewView();
  const file = view && recovery ? caseFileOf(view.checkpoint, recovery.getSavedMaster() ?? undefined) : null;
  const held = situationWithHeld(known, file);
  const incomplete = nextSituationQuestion(held, court) !== null;
  // The finder's story waiting for this intake on arrival (read before the hand-off below is rewritten): the builder takes
  // it when it mounts, so it stays unmounted until the notice is accepted.
  const [finderStoryWaiting] = useState(() => {
    try { const handed = JSON.parse(typeof window === "undefined" ? "null" : sessionStorage.getItem(COURT_PATH_FINDER_KEY) ?? "null") as Record<string, unknown> | null; return typeof handed?.facts === "string" && handed.facts.trim() !== ""; } catch { return false; }
  });
  // The court-path finder asked "Has a case already started?": that answer is the first one here.
  useEffect(() => {
    try {
      const handed = JSON.parse(sessionStorage.getItem(COURT_PATH_FINDER_KEY) ?? "null") as Record<string, unknown> | null;
      const started = handed?.started;
      // Taken once: what is left of the hand-off is the builder's to read, or nothing.
      // Never written back without the intake it belongs to (finderHandoff.ts; this line rewrote the story unbound).
      if (handed && "started" in handed) {
        putFinderHandoff(withoutStarted(JSON.stringify(handed)));
      }
      if (situation.where) return;
      if (started === "no") setSituation(withKnownCourt(answerSituation(situation, "where", "starting"), court));
      if (started === "yes") setSituation(withKnownCourt(answerSituation(situation, "where", "going"), court));
    } catch { /* nothing handed over */ }
    // Once, on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /** Another court, picked here: a new case in that court, carrying the story, location and these answers. */
  const switchCourt = (target: IntakeCourt, next: Situation) => {
    const flowId = crypto.randomUUID();
    const sections = {
      [STORY_SECTION]: { text: String(recovery?.read(STORY_SECTION, "text") ?? ""), location: recovery?.read(STORY_SECTION, "location") ?? null },
      ...situationSection(withKnownCourt({ ...next, court: target, courtFrom: courtOfPapers(next) === target ? "papers" : "asked" }, target)),
    };
    const session = { version: 2 as const, ownerId, caseId: null, serverRevision: null, checkpoint: { version: 1 as const, flowId, courtPath: target, revision: crypto.randomUUID(), sections } };
    if (!writeIntakeSession(sessionStorage, session)) return;
    window.location.assign(`${window.location.pathname}?path=${target}&intake=${flowId}`);
  };
  return { recovery, situation, setSituation, changing, setChanging, notice, setNotice, known, file, held, incomplete, finderStoryWaiting, switchCourt };
}

function SituationGate({ court, ownerId, children }: { court: IntakeCourt; ownerId: string | null; children: ReactNode }) {
  const { recovery, setSituation, changing, setChanging, notice, setNotice, known, file, held, incomplete, finderStoryWaiting, switchCourt } = useSituationBlock(court, ownerId);
  // The Small Claims two pages (site owner, 1 Dec 2026): the situation questions are on page 1 with the story and every other
  // question (SituationInline), never a screen of their own before it; page 2 shows the line, whose Change opens page 1.
  if (court === "small-claims") {
    const onBuilder = typeof window !== "undefined" && window.location.pathname.startsWith("/builder");
    return <>
      {onBuilder && !incomplete ? <SituationLine situation={held} file={file} savedMaster={recovery?.getSavedMaster()} onChange={() => { const url = new URL(window.location.href); url.pathname = "/"; url.searchParams.delete("step"); url.searchParams.set("situation", "change"); window.location.assign(url.toString()); }} /> : null}
      <IntakeSafetyNotice />
      {children}
    </>;
  }
  // On the builder, as before; the home page has always taken the city and story before it.
  const onBuilder = typeof window !== "undefined" && window.location.pathname.startsWith("/builder");
  // Also held while the notice is outstanding when the finder's story waits, even with the start already answered (a
  // finder hand-off of "no case started" with the court chosen answers it all, now that "Has anything been filed?" is
  // not asked after "I want to start a case"): the builder below takes that story when it mounts, and it is taken only
  // after "Before you start" (finder-story-leak.spec.ts; PR 2 CI, 25 Nov 2026). Any other answered start keeps the
  // review above the builder's own notice (notice-before-work.spec.ts).
  if ((incomplete || changing || finderStoryWaiting) && onBuilder && notice !== false) {
    return <div className="mx-auto max-w-3xl space-y-4 px-6 py-6">
      <FirstUseAcknowledgement onStatus={setNotice} />
      {notice === null && <p className="text-sm text-[#4d675f]" aria-live="polite">Loading…</p>}
    </div>;
  }
  if (incomplete || changing) {
    return <div className="mx-auto max-w-4xl px-6" data-testid="situation-gate">
      <SituationQuestions situation={known} held={file} chosenCourt={court} reviewing={changing && !incomplete} onChange={setSituation} onSwitchCourt={switchCourt} onDone={() => setChanging(false)} />
      {changing && !incomplete && <button type="button" data-testid="situation-change-done" onClick={() => setChanging(false)} className="mt-3 text-sm font-semibold text-[#2f7d67] underline">Keep my answers as they are</button>}
    </div>;
  }
  return <>
    <SituationLine situation={held} file={file} savedMaster={recovery?.getSavedMaster()} onChange={() => setChanging(true)} />
    <SideCrossCheck court={court} situation={known} onChange={() => setChanging(true)} />
    <IntakeSafetyNotice />
    {children}
  </>;
}


/**
 * THE SITUATION QUESTIONS ON PAGE 1 (site owner, 1 Dec 2026: the Small Claims flow is two pages). The same questions, the
 * same answers and the same rules as the gate above (useSituationBlock), drawn in place among page 1's questions: the next
 * one still unanswered, then the line with Change once all are answered. ?situation=change opens them again.
 */
export function SituationInline({ court, courtElsewhere = false }: { court: IntakeCourt; courtElsewhere?: boolean }) {
  const recovery = useIntakeRecovery();
  const { setSituation, changing, setChanging, known, file, held, incomplete, switchCourt } = useSituationBlock(court, recovery?.ownerId ?? null);
  if (incomplete || changing) {
    return <div data-testid="situation-gate" id="q-situation">
      <SituationQuestions situation={known} held={file} chosenCourt={court} reviewing={changing && !incomplete} onChange={setSituation} onSwitchCourt={switchCourt} onDone={() => setChanging(false)} />
      {changing && !incomplete && <button type="button" data-testid="situation-change-done" onClick={() => setChanging(false)} className="mt-3 text-sm font-semibold text-[#2f7d67] underline">Keep my answers as they are</button>}
    </div>;
  }
  // Not while the page says the matter belongs to a tribunal: the line names this court ("You're suing in Small Claims Court").
  return <div id="q-situation">
    {courtElsewhere ? null : <SituationLine situation={held} file={file} savedMaster={recovery?.getSavedMaster()} onChange={() => setChanging(true)} />}
    {/* A day the story writes outright, not yet confirmed: the deadline it would give, as conditional, under the top line
        (site owner, 9 Dec 2026, decision 1 after #715). The count is the case header's (stepDeadlines.ts fileIfRightDeadline). */}
    {courtElsewhere ? null : <IfRightDeadlineLine found={fileIfRightDeadline(situationLineParts(held)?.stepId, file, recovery?.getSavedMaster(), court)} href={pageTwoHref({ caseId: recovery?.getCaseId() ?? null, flowId: recovery?.flowId ?? null })} className="mt-2 text-sm font-semibold text-[#8a4b12]" />}
    <SideCrossCheck court={court} situation={known} onChange={() => setChanging(true)} />
  </div>;
}

/**
 * THE STORY IS A CROSS-CHECK, NEVER THE ANSWER (step 2). When the story plainly says
 * the other side from the person's own answer, they are asked which is right; nothing
 * changes unless they change their answer. "My answer is right" hides it for that quote.
 */
function SideCrossCheck({ court, situation, onChange }: { court: IntakeCourt; situation: Situation; onChange: () => void }) {
  const [story] = useStory();
  const [kept, setKept] = useIntakeState<string>(SITUATION_SECTION, "keptAgainst", "");
  // The role the story states, with its words: in Small Claims through the one owner of what the story states
  // (storyReadOf; site owner, 8 Dec 2026, answer 1); Civil and Family keep the rules reader until item F (9 Dec 2026).
  const role = court === "small-claims" ? storyReadOf({ storyText: story } as CaseFile).side : quotesOf(statedInStory(story, [], court)).side;
  const reading = role && typeof role.value === "string" ? { value: role.value, quote: role.quote } : null;
  const storySide = reading ? sideWordOf(reading.value) : null;
  const contradiction = sideContradiction(situation, storySide);
  if (!contradiction || !reading || kept === reading.quote) return null;
  const words = { bringing: "bringing the case", responding: "responding to a case" } as const;
  return <div data-testid="situation-cross-check" role="status" className="mx-auto max-w-6xl px-6 py-2">
    <p className="rounded-2xl border border-[#ead9a7] bg-[#fffaf0] p-4 text-sm text-[#5c4a14]">
      Your story says &ldquo;{reading.quote}&rdquo;, which sounds like you are {words[contradiction.story]}. You told us you are {words[contradiction.answered]}. Which is right?{" "}
      <button type="button" data-testid="situation-cross-check-change" onClick={onChange} className="font-semibold underline">Change my answers</button>{" · "}
      <button type="button" data-testid="situation-cross-check-keep" onClick={() => setKept(reading.quote)} className="font-semibold underline">My answer is right</button>
    </p>
  </div>;
}

/** Existing component state remains the live UI; only its recoverable fields are checkpointed. */
/** `shared`: other components read this same field, so every write is announced to them. */
export function useIntakeState<T>(section: string, field: string, initial: T | (() => T), shared = false): [T, Dispatch<SetStateAction<T>>] {
  const recovery = useIntakeRecovery();
  const [value, setValue] = useState<T>(() => adoptStored(recovery?.read(section, field), typeof initial === "function" ? (initial as () => T)() : initial));
  useEffect(() => {
    if (!recovery) return;
    return recovery.subscribeField(section, field, () => {
      const stored = recovery.read(section, field);
      if (stored === undefined) return;
      setValue(current => {
        const next = current instanceof Set && Array.isArray(stored) ? new Set(stored) : stored;
        return JSON.stringify(current instanceof Set ? [...current] : current) === JSON.stringify(stored) ? current : next as T;
      });
    });
  }, [recovery, section, field]);
  const first = useRef(true);
  useEffect(() => {
    if (!recovery) { first.current = false; return; }
    if (first.current) {
      first.current = false;
      /*
       * THE FIRST REGISTRATION NEVER OVERWRITES. Between React showing the page
       * and this component subscribing, a write can land in the store (a
       * correction typed into the review panel just after a reload). This
       * component then still holds the value it read before, and registering it
       * would silently put the old text back under a confirmation that no longer
       * matches it (CI, PR #463, 2026-10-18). It adopts the stored value instead.
       */
      const stored = adoptStored(recovery.read(section, field), value);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- adopting the external store's value once, on first mount, is the point
      if (JSON.stringify(stored instanceof Set ? [...stored] : stored) !== JSON.stringify(value instanceof Set ? [...value] : value)) { setValue(stored); return; }
      recovery.put(section, field, value, false, shared);
      return;
    }
    recovery.put(section, field, value, true, shared);
  }, [recovery, section, field, value, shared]);
  return [value, setValue];
}

export function useIntakeRef<T>(section: string, field: string, initial: T) {
  const recovery = useIntakeRecovery();
  const [restored] = useIntakeState(section, field, initial);
  const reference = useRef(restored);
  useEffect(() => recovery?.subscribeField(section, field, () => {
    reference.current = recovery.read(section, field) as T;
  }), [recovery, section, field]);
  useEffect(() => { recovery?.put(section, field, reference.current, false); });
  return reference;
}

export function useBeforeIntakeAI() {
  const recovery = useIntakeRecovery();
  return useCallback(async (signal?: AbortSignal) => { await recovery?.begin(signal); signal?.throwIfAborted(); }, [recovery]);
}

export function useValidateIntakeResponse() {
  const recovery = useIntakeRecovery();
  return useCallback(async (signal?: AbortSignal) => { await recovery?.validate(signal); signal?.throwIfAborted(); }, [recovery]);
}

/** The person's story: the one copy every screen reads and every edit writes. */
/** The safety notice for the intake's story: shown once, on the screen where words naming danger first appear (SafetyNotice.tsx). */
function IntakeSafetyNotice() {
  const [story] = useStory();
  return <SafetyNotice story={story} />;
}

export function useStory(): [string, Dispatch<SetStateAction<string>>] {
  return useIntakeState(STORY_SECTION, "text", "", true);
}

/** The person's location: one copy, `null` until a city has been entered. */
export function useCaseLocation(): [CaseLocation | null, Dispatch<SetStateAction<CaseLocation | null>>] {
  return useIntakeState<CaseLocation | null>(STORY_SECTION, "location", null, true);
}

type StoryInput = { facts: string; yourCity?: string; yourProvince?: string };
const withoutStory = <T extends StoryInput>(value: T) => Object.fromEntries(Object.entries(value).filter(([key]) => !STORY_INPUT_KEYS.has(key))) as Omit<T, "facts" | "yourCity" | "yourProvince">;

/**
 * A court form's input object whose `facts` (and city) ARE the one story and
 * location. Only the form's own answers are stored under `section.input`; the
 * story is joined in on read and split out on write, so the form keeps its
 * familiar `input.facts` while no second copy exists to go stale.
 */
export function useInputWithStory<T extends StoryInput>(section: string, initial: () => T): [T, Dispatch<SetStateAction<T>>] {
  const [story, setStory] = useStory();
  const [location] = useCaseLocation();
  const [first] = useState(initial);
  const [rest, setRest] = useIntakeState(section, "input", () => withoutStory(first));
  const hasCity = "yourCity" in first;
  // Stable between renders unless a part changes: forms run effects keyed on `input`.
  const value = useMemo(() => ({ ...rest, facts: story, ...(hasCity ? { yourCity: location?.city ?? first.yourCity ?? "", yourProvince: location?.province ?? first.yourProvince ?? "" } : {}) }) as T, [rest, story, location, hasCity, first]);
  const latest = useRef(value);
  useEffect(() => { latest.current = value; }, [value]);
  // A story read from a saved case or hand-off fills an empty story once; it never overwrites one.
  const seeded = useRef(false);
  useEffect(() => {
    if (seeded.current) return;
    seeded.current = true;
    if (!story.trim() && first.facts.trim()) setStory(first.facts);
  }, [first, setStory, story]);
  const set = useCallback<Dispatch<SetStateAction<T>>>((next) => {
    const resolved = typeof next === "function" ? (next as (current: T) => T)(latest.current) : next;
    if (resolved.facts !== latest.current.facts) setStory(resolved.facts);
    latest.current = resolved;
    setRest(withoutStory(resolved));
  }, [setRest, setStory]);
  return [value, set];
}

/** Registers this route's guidance action for the review panel's Continue; always calls the latest handler. */
export function useContinueHandler(key: ContinueKey, handler: () => void) {
  const recovery = useIntakeRecovery();
  const latest = useRef(handler);
  useEffect(() => { latest.current = handler; }, [handler]);
  useEffect(() => recovery?.registerContinue(key, () => latest.current()), [recovery, key]);
}

/** The intake this tab holds, when it has a story and is not saved to the account. */
/** The court-path finder's hand-off, written or dropped in this one place; finderHandoff.ts decides what it holds. */
function putFinderHandoff(next: string | null) {
  if (next) sessionStorage.setItem(COURT_PATH_FINDER_KEY, next);
  else sessionStorage.removeItem(COURT_PATH_FINDER_KEY);
}

function readHeldIntake(ownerId: string | null): { court: IntakeCourt; flowId: string; signedIn: boolean } | null {
  try {
    // The tab's current intake: the case written last (intakeCheckpoint.ts, one copy per case).
    const value = latestIntakeSessionValue(sessionStorage);
    const checkpoint = record(value.checkpoint);
    const court = checkpoint.courtPath;
    if (value.version !== 2 || value.ownerId !== ownerId || (court !== "small-claims" && court !== "family" && court !== "civil") || !intakeId(checkpoint.flowId)) return null;
    // Signed in: held only when something entered has not reached the account. A
    // version check alone counted a form writing its defaults as unsaved text.
    const saved = ownerId !== null && (typeof value.pending === "boolean" ? !value.pending : value.caseId !== null && value.serverRevision === checkpoint.revision);
    const sections = record(checkpoint.sections) as Checkpoint["sections"];
    return !saved && storyOf(migrateStory({ ...(checkpoint as Checkpoint), sections }).sections).trim() ? { court, flowId: checkpoint.flowId as string, signedIn: ownerId !== null } : null;
  } catch { return null; }
}

/**
 * The situation record (situation.ts): the person's own answers to where they are,
 * asked before the story. One copy, shared by the questions, the top line and every
 * step that reads it. Not tied to a version of the story.
 */
export function useSituation(): [Situation, (next: Situation) => void] {
  const [raw, setRaw] = useIntakeState<Record<string, unknown>>(SITUATION_SECTION, SITUATION_FIELD, {}, true);
  const situation = useMemo(() => situationFromRaw(raw), [raw]);
  return [situation, (next: Situation) => setRaw(next as Record<string, unknown>)];
}
