"use client";

/**
 * THE ONE REVIEW (site owner, 26 Nov 2026): everything the case holds, each with Change (ChangeAnswer.tsx, the one change
 * path), a fact said "not sure" as the quiet "Not answered yet" line with "Add it", and Continue, which confirms the case
 * the way the old review did (the recovery's review then confirm transitions; a change after confirming asks again).
 * It asks nothing new. Layout only: what to show comes from the record.
 */
import { useEffect, useRef, useState } from "react";
import { StepFrame } from "./StepFrame";
import { useFlowRecord } from "./useFlowRecord";
import ChangeAnswer, { FACT_LABEL } from "../../_components/ChangeAnswer";
import { WorkingButton } from "../../_components/Working";
import { holdOpenEdit, saveOpenEditsBeforeConfirm } from "../../_components/openEdits";
import { useIntakeReviewView } from "../../_components/IntakeRecovery";
import { inputRevision } from "../../../src/lib/case-system/intakeReview";
import { NOT_ANSWERED_YET } from "../../../src/lib/case-system/copy/askCopy";
import { reviewLines } from "../../../src/lib/case-system/flow/reviewLines";
import { togetherBySentence } from "../../../src/lib/case-system/flow/oncePerScreen";
import { writeAnswer } from "../../_components/caseWrite";
import { extraAnswerId, type STATED_EXTRAS } from "../../../src/lib/case-system/flow/storyStated";
import { FLOW_STEP_HEADINGS, LABELS_TOGETHER, REVIEW_CHANGE, REVIEW_CHANGE_SAVE, REVIEW_CONFIRM, REVIEW_INTRO, UNDERSTOOD_EXTRA_LABELS } from "../../../src/lib/case-system/copy/flowCopy";


/** "Change" on a Questions page answer with no slot of its own (caseFile/flowAnswers.ts: whether the claim was served,
 * what was said, the facts disputed...): its words in a box, saved under its question's id through the one writer, the
 * same way the Questions page saved it. A "not known yet" line opens empty. Emptied: nothing is saved. */
function AnswerChange({ answerId, label, current }: { answerId: string; label: string; current: string }) {
  const { recovery } = useFlowRecord();
  const [draft, setDraft] = useState<string | null>(null);
  const save = (): "saved" | "empty" => {
    const words = draft?.trim() ?? "";
    const held = recovery?.read("builder", "initialAnswers");
    if (recovery && words) writeAnswer(recovery, "builder", "initialAnswers", { ...(held && typeof held === "object" ? (held as Record<string, string>) : {}), [answerId]: words });
    setDraft(null);
    return words ? "saved" : "empty";
  };
  const flush = useRef(save);
  useEffect(() => { flush.current = save; });
  const isOpen = draft !== null;
  useEffect(() => (isOpen ? holdOpenEdit(`review-answer:${answerId}`, { label, flush: () => flush.current() }) : undefined), [isOpen, answerId, label]);
  if (!recovery) return null;
  if (draft === null) return <button type="button" data-testid={`flow-review-change-${answerId}`} onClick={() => setDraft(current)} className="text-sm font-semibold text-[#2f7d67] underline">{REVIEW_CHANGE}</button>;
  return (
    <span className="mt-1 block space-y-2">
      <textarea aria-label={label} data-testid={`flow-review-box-${answerId}`} rows={2} value={draft} onChange={(event) => setDraft(event.target.value)} className="w-full rounded-xl border border-[#d8e6df] px-3 py-2" />
      <button type="button" data-testid={`flow-review-save-${answerId}`} onClick={save} className="rounded-xl border border-[#2f7d67] bg-white px-4 py-2 text-sm font-semibold text-[#2f7d67]">{REVIEW_CHANGE_SAVE}</button>
    </span>
  );
}

/** "Change" on a fact with no slot of its own (what was paid, what was tried, the finish date): its words, in a box, saved
 * under its own answer id through the one writer. Emptied: nothing is saved, the words stay. */
function ExtraChange({ fact, current }: { fact: (typeof STATED_EXTRAS)[number]; current: string }) {
  const { recovery } = useFlowRecord();
  const [draft, setDraft] = useState<string | null>(null);
  const save = (): "saved" | "empty" => {
    const words = draft?.trim() ?? "";
    const held = recovery?.read("builder", "initialAnswers");
    if (recovery && words) writeAnswer(recovery, "builder", "initialAnswers", { ...(held && typeof held === "object" ? (held as Record<string, string>) : {}), [extraAnswerId(fact)]: words });
    setDraft(null);
    return words ? "saved" : "empty";
  };
  // Typed and not saved when Continue is pressed: saved first, through the one path (openEdits.ts).
  const flush = useRef(save);
  useEffect(() => { flush.current = save; });
  const isOpen = draft !== null;
  useEffect(() => (isOpen ? holdOpenEdit(`review-extra:${fact}`, { label: UNDERSTOOD_EXTRA_LABELS[fact], flush: () => flush.current() }) : undefined), [isOpen, fact]);
  if (!recovery) return null;
  if (draft === null) return <button type="button" data-testid={`flow-review-change-${fact}`} onClick={() => setDraft(current)} className="text-sm font-semibold text-[#2f7d67] underline">{REVIEW_CHANGE}</button>;
  return (
    <span className="mt-1 block space-y-2">
      <textarea aria-label={UNDERSTOOD_EXTRA_LABELS[fact]} data-testid={`flow-review-box-${fact}`} rows={2} value={draft} onChange={(event) => setDraft(event.target.value)} className="w-full rounded-xl border border-[#d8e6df] px-3 py-2" />
      <button type="button" data-testid={`flow-review-save-${fact}`} onClick={save} className="rounded-xl border border-[#2f7d67] bg-white px-4 py-2 text-sm font-semibold text-[#2f7d67]">{REVIEW_CHANGE_SAVE}</button>
    </span>
  );
}

export function ReviewStep({ onDone }: { onDone: () => void }) {
  const { record, recovery } = useFlowRecord();
  const view = useIntakeReviewView();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const confirm = async () => {
    if (!recovery || !view) return;
    // Anything still typed in an open box (a Change left open) is saved first, through the one path (openEdits.ts).
    if (!saveOpenEditsBeforeConfirm(setError)) return;
    setBusy(true);
    setError("");
    try {
      const revision = inputRevision(view.checkpoint);
      await recovery.transition("review", revision);
      await recovery.transition("confirm", revision);
      onDone();
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : String(problem));
    } finally {
      setBusy(false);
    }
  };
  return (
    <StepFrame step="review" heading={FLOW_STEP_HEADINGS.review}>
      <p className="text-sm leading-6 text-[#24463d]">{REVIEW_INTRO}</p>
      <dl className="space-y-3" data-testid="flow-review">
        {/* The lines come from the record through one function (flow/reviewLines.ts); this draws them. */}
        {/* A "Not known yet" line is its own line: the same words on two facts are not one sentence of the story. */}
        {togetherBySentence(reviewLines(record), (line) => ("notKnown" in line && line.notKnown ? `not-known:${line.fact}` : line.words)).map((group) => { const line = group[0]; return (
          <div key={line.fact} data-testid="flow-review-line" data-fact={group.map((each) => each.fact).join(" ")} className="rounded-2xl border border-[#d8e6df] bg-white p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-[#4d675f]">{group.map((each) => (each.kind === "slot" ? FACT_LABEL[each.fact] : each.kind === "answer" ? each.label : UNDERSTOOD_EXTRA_LABELS[each.fact])).join(LABELS_TOGETHER)}</dt>
            <dd className="text-[#16302b]">{line.kind === "slot" && line.notAnswered ? NOT_ANSWERED_YET : line.words}</dd>
            {line.kind === "slot" ? <ChangeAnswer fact={line.fact} court="small-claims" current={line.notKnown ? "" : line.value} adding={line.notAnswered} /> : line.kind === "answer" ? <AnswerChange answerId={line.fact} label={line.label} current={line.notKnown ? "" : line.words} /> : <ExtraChange fact={line.fact} current={line.words} />}
          </div>
        ); })}
      </dl>
      {error ? <p role="alert" className="text-sm text-red-800">{error}</p> : null}
      <WorkingButton type="button" data-testid="flow-review-confirm" working={busy} workingLabel={REVIEW_CONFIRM} onClick={() => void confirm()} className="rounded-xl bg-[#2f7d67] px-5 py-3 text-sm font-semibold text-white">
        {REVIEW_CONFIRM}
      </WorkingButton>
    </StepFrame>
  );
}
