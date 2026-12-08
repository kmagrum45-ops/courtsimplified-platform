"use client";

import { useState } from "react";
import { saveOpenEditsBeforeConfirm } from "../../_components/openEdits";

import type { UniversalStage } from "./builderTypes";
import { UseSuggestion } from "../../_components/UseSuggestion";
import type { HeldStage } from "../../../src/lib/case-system/caseFile/stageHeld";
import { findStage } from "../../../src/lib/case-system/stage-map/stageMap";
import { ADD_IT_LATER } from "../../../src/lib/case-system/copy/askCopy";
import { NOT_KNOWN_YET } from "../../../src/lib/case-system/copy/flowCopy";
import { STEP_LABEL } from "../../../src/lib/case-system/caseStep";
import StepWords from "../../_components/StepWords";

/**
 * Suggest-then-confirm for the detected case stage.
 *
 * *** WHY THIS EXISTS ***
 *
 * The stage a case is at determines which next steps a user is shown. That
 * stage is detected by a model from what the user wrote. Under the LSO A2I
 * policy a model may analyse inputs and classify — but the user has to be the
 * one who decides, and they cannot decide something they were never shown.
 *
 * So the detected stage is presented as a suggestion, the user confirms it or
 * picks a different one, and no next-step content renders until they have.
 *
 * *** WHAT THIS COMPONENT NEVER DOES ***
 *
 * It renders no legal or procedural text of its own. The stage labels are
 * plain descriptions of where a case is, and the next steps that follow
 * confirmation come from the reviewed catalogue in
 * `src/lib/content-library/nextSteps.ts`. Nothing the model wrote is displayed.
 */

const STAGE_OPTIONS: { value: UniversalStage; label: string }[] = [
  { value: "starting-case", label: "I have not filed anything yet" },
  { value: "responding", label: "I was served and need to respond" },
  { value: "already-started", label: "The case has started" },
  { value: "conference", label: "A settlement conference is coming up" },
  { value: "motion", label: "I need to bring or answer a motion" },
  { value: "trial", label: "A trial is coming up" },
  { value: "enforcement", label: "I have an order and need it enforced" },
  { value: "urgent", label: "This is urgent" },
  { value: "not-sure", label: "I am not sure" },
];

/**
 * The court's own name for its conference (item 11, 2026-10-24): Small Claims holds a
 * settlement conference; a civil action a pre-trial conference; a family case a case
 * conference first, then settlement and trial management conferences.
 */
const CONFERENCE_LABEL: Record<"small-claims" | "family" | "civil", string> = {
  "small-claims": "A settlement conference is coming up",
  civil: "A pre-trial conference is coming up",
  family: "A case conference, settlement conference or trial management conference is coming up",
};

function labelFor(stage: UniversalStage, pathway?: "small-claims" | "family" | "civil"): string {
  if (stage === "conference" && pathway) return CONFERENCE_LABEL[pathway];
  return STAGE_OPTIONS.find((option) => option.value === stage)?.label ?? "I am not sure";
}

export type StageConfirmationProps = {
  /** What the model detected. A suggestion, never applied on its own. */
  suggestedStage: UniversalStage;
  pathway: "small-claims" | "family" | "civil";
  /** Called once the user has confirmed a stage, with the stage they chose. */
  onConfirm: (stage: UniversalStage) => void;
  /** Set once confirmed, so the component can show the settled state. */
  confirmedStage: UniversalStage | null;
  /**
   * The person's own intake answer the stage was recorded from, when it was
   * (stageFromAnswers.ts): shown beside it, so the person sees why it was not
   * asked again and can change it.
   */
  basis?: string | null;
  /**
   * The step the page stands on (caseStep.ts stepOfCase on a saved case), with its counted line when the case's days count
   * it: shown in the step's one display piece (StepWords, Round 22 B1), so this card says exactly what the next step below
   * follows (case 16: "I'm starting it" above a filed case's step) in the words every other page uses. Before 8 Dec 2026
   * it showed "Stage recorded:" with the start answer's label ("I have not filed anything yet") or the step's question,
   * a third wording beside "Starting your claim, not filed yet" and "Starting a case" (owner's Chrome run on #705).
   */
  step?: { stepId: string | null; countedLine?: string | null } | null;
  /**
   * The stage the case file holds from another place (stageHeld.ts, C9): the person's own stage is shown as recorded,
   * with Change; "I'm not sure" shows the quiet "add it when you know" line. Never asked again.
   */
  held?: HeldStage | null;
};

export default function StageConfirmation({
  suggestedStage,
  pathway,
  onConfirm,
  confirmedStage,
  basis = null,
  step = null,
  held = null,
}: StageConfirmationProps) {
  // Nothing pre-selected from the suggestion (owner, 31 Oct): the list starts on "Choose one".
  const [choice, setChoice] = useState<UniversalStage | "">("");
  const [changing, setChanging] = useState(false);
  const [unsaved, setUnsaved] = useState("");

  // Held elsewhere (C9): never asked again here. "Not sure": the quiet line, with Add it; the person's own stage: recorded.
  if (!confirmedStage && !changing && held?.kind === "settled") {
    return (
      <section data-testid="stage-held-unsure" className="rounded-3xl border border-[#d8e6df] bg-white p-5 shadow-sm">
        <p className="text-sm text-[#4d675f]">{NOT_KNOWN_YET}</p>
        <button type="button" onClick={() => setChanging(true)} className="mt-2 text-sm font-semibold text-[#2f7d67] underline">{ADD_IT_LATER}</button>
      </section>
    );
  }
  // The step shown: the page's own (stepOfCase), else a step the case file holds; a broad stage with no step is said in
  // the option's words, under the same label.
  const shownStep = step?.stepId && findStage(step.stepId) ? step.stepId : held?.kind === "known" && findStage(held.stage) ? held.stage : null;
  const stepLine = (stage: UniversalStage | null) =>
    shownStep ? <StepWords label stepId={shownStep} countedLine={shownStep === step?.stepId ? step?.countedLine ?? null : null} /> : stage ? <>{STEP_LABEL}: <strong className="text-[#10231f]">{labelFor(stage, pathway)}</strong></> : null;
  const heldShown = !confirmedStage && held?.kind === "known" && (shownStep || STAGE_OPTIONS.some((option) => option.value === held.stage));
  if (heldShown && !changing) {
    return (
      <section data-testid="stage-confirmed" data-held="elsewhere" className="rounded-3xl border border-[#d8e6df] bg-white p-5 shadow-sm">
        <p className="text-sm text-[#4d675f]">
          {stepLine(held?.kind === "known" && STAGE_OPTIONS.some((option) => option.value === held.stage) ? (held.stage as UniversalStage) : null)}
        </p>
        <button type="button" onClick={() => setChanging(true)} className="mt-2 text-sm font-semibold text-[#2f7d67] underline">
          Change this
        </button>
      </section>
    );
  }

  if (confirmedStage && !changing) {
    return (
      <section
        data-testid="stage-confirmed"
        className="rounded-3xl border border-[#d8e6df] bg-white p-5 shadow-sm"
      >
        <p className="text-sm text-[#4d675f]">
          {stepLine(confirmedStage)}
          {basis ? <span data-testid="stage-confirmed-basis"> (from your answer: &ldquo;{basis}&rdquo;)</span> : null}
        </p>
        <button
          type="button"
          onClick={() => {
            setChoice(confirmedStage);
            setChanging(true);
          }}
          className="mt-2 text-sm font-semibold text-[#2f7d67] underline"
        >
          Change this
        </button>
      </section>
    );
  }

  const choosing = changing || suggestedStage === "not-sure";

  /*
   * One line and one click when the suggestion is right (held-back
   * walkthrough, 2026-10-09: a person who had just described being served
   * read a full "Where is your case right now?" form as the site asking
   * again). The list is there for anyone it got wrong. Still the person's
   * confirmation (CLAUDE.md section 4): nothing follows until they press one.
   */
  if (!choosing) {
    return (
      <section
        data-testid="stage-confirmation"
        data-suggested={suggestedStage}
        className="rounded-3xl border-2 border-[#2f7d67] bg-white p-5 shadow-sm"
      >
        <div className="flex flex-wrap gap-2">
          <UseSuggestion
            // The card confirms the stage itself: "I'm not sure" is its own "I am not sure" stage, confirmed as if chosen from
            // the list (never asked again); No opens the list, asked once (site owner, 14 Nov 2026, decision 2).
            offer={{ key: `stage:${suggestedStage}`, fact: null }}
            testId="stage-accept"
            what={labelFor(suggestedStage, pathway)}
            onUse={() => onConfirm(suggestedStage)}
            onNo={() => setChanging(true)}
            onUnsure={() => onConfirm("not-sure")}
            className="rounded-xl bg-[#2f7d67] px-5 py-2 text-sm font-semibold text-white"
            // No "From what you told us" without what they told us (#469 re-test): the suggestion is the analysis's, and
            // its basis is quoted when there is one. Drawn by the one control, so never without its buttons (PR #550 CI).
            ask={<span className="mb-3 block text-sm leading-6 text-[#16302b]">Suggested for your case: <strong className="text-[#10231f]">{labelFor(suggestedStage, pathway)}</strong>.</span>}
          />
          <button
            type="button"
            data-testid="stage-change"
            onClick={() => {
              setChoice("");
              setChanging(true);
            }}
            className="rounded-xl border border-[#d8e6df] bg-white px-5 py-2 text-sm font-semibold text-[#2f7d67]"
          >
            No, choose another
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      data-testid="stage-confirmation"
      data-suggested={suggestedStage}
      className="rounded-3xl border-2 border-[#2f7d67] bg-white p-5 shadow-sm"
    >
      <label className="block">
        <span className="text-sm font-semibold text-[#16302b]">Which of these fits your case best?</span>
        <select
          aria-label="Case stage"
          data-testid="stage-select"
          value={choice}
          onChange={(event) => setChoice(event.target.value as UniversalStage | "")}
          className="mt-2 w-full rounded-2xl border border-[#d8e6df] px-4 py-3"
        >
          <option value="" disabled>
            Choose one…
          </option>
          {STAGE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {labelFor(option.value, pathway)}
            </option>
          ))}
        </select>
      </label>

      {/* No "we have no next steps for that stage" warning here (2026-10-14):
          the step panel shows each exact step from the stage map, and says
          so itself when a step is not covered (CLAUDE.md s. 2a). This list's
          coarse stages had their own copy of next steps, which disagreed. */}

      <button
        type="button"
        data-testid="stage-confirm"
        disabled={!choice}
        onClick={() => {
          if (!choice) return;
          // Anything typed in an open box is saved first (openEdits.ts, the one path for every Confirm).
          if (!saveOpenEditsBeforeConfirm(setUnsaved)) return;
          setUnsaved("");
          setChanging(false);
          onConfirm(choice);
        }}
        className="mt-4 rounded-xl bg-[#2f7d67] px-5 py-3 font-semibold text-white disabled:opacity-50"
      >
        Use this
      </button>
      {unsaved ? <p data-testid="confirm-unsaved-edit" role="alert" className="mt-2 text-sm font-semibold text-[#8a4b12]">{unsaved}</p> : null}
    </section>
  );
}
