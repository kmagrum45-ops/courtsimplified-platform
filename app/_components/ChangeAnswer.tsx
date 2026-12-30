"use client";

/**
 * "CHANGE": THE ONE CONTROL FOR CHANGING OR REMOVING AN ANSWER ALREADY GIVEN (site owner, 31 Oct:
 * "one change path, latest change wins", rule 6).
 *
 * Wherever an answer shows as held ("already given; it is not asked again" in the review, "What we
 * have so far" on the case page through the review's ?change=<fact>), this opens that fact's own
 * choices and saves through the one write path: caseWrite.ts writeChange (caseFile.ts withChange), put as the case file's
 * change record (CASE_FILE_SECTION.changes), a touched answer from the review. caseFileOf applies the
 * record over every older copy, and the review's confirmation rule counts it as a change of a
 * confirmed fact (intakeReview.ts materialFacts), so a confirmed intake asks to be confirmed again.
 *
 * Choices per fact: the kind of claim per court (Small Claims: "What kind of dispute is this?";
 * civil and Family: the issues list), Yes or No, or a typed answer (a day checked for its year, as
 * every date box is), and "Remove this answer". Side, court, stage and papers are not changed here:
 * they choose the court and its steps, so they are changed with the start questions at the top.
 *
 * The amount, when the claim has parts that add up to it (amounts.ts heldClaimPartsOf; site owner, 29 Dec 2026, item 1):
 * "Which part changed?" with one box per part. Each changed part is saved under its own id, and the total as their sum.
 *
 * With `adding` it is the "Add it" of a fact not answered yet (NotAnsweredYet.tsx, site owner 31 Oct):
 * the same choices and the same write path, and nothing to remove.
 *
 * Restates the person's own answers; states no law.
 */
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { useIntakeRecovery } from "./IntakeRecovery";
import { holdOpenEdit } from "./openEdits";
import { factLabel } from "../../src/lib/case-system/copy/factLabels";
import { CASE_FILE_SECTION, caseFileOf, slotText, type CaseFile, type ChangeInput, type Slot, type SlotFact } from "../../src/lib/case-system/caseFile/caseFile";
import { notSavedYet, readable } from "../../src/lib/case-system/caseFile/pendingFacts";
import { factTypeOf } from "../../src/lib/case-system/caseFile/factTypes";
import { isUnsureAnswer } from "../../src/lib/case-system/caseFile/unsureAnswer";
import { notMarriedOf, withoutMarriedOnly } from "../../src/lib/case-system/family/marriedOnly";
import { writeAnswer, writeChange } from "./caseWrite";
import { claimPartsChangeOf, heldClaimPartsOf } from "../../src/lib/case-system/caseFile/amounts";
import { formatRecordedAmount } from "../../src/lib/case-system/format/recordedAmount";
import { AMOUNT_PART_CHANGE_ASK, AMOUNT_PART_CHANGE_TOTAL, AMOUNT_PART_CHANGE_UNREADABLE } from "../../src/lib/case-system/copy/flowCopy";
import { QUESTION_BANK } from "../../src/lib/case-system/intake/questionBank";
import { CIVIL_ISSUE_OPTIONS, FAMILY_ISSUE_OPTIONS } from "../builder/_components/guidedFields";
import { dateAnswerCheck, formatForCourt } from "../../src/lib/case-system/dates";
import { ADD_IT_LATER, CHANGE_DONT_KNOW_KEEPS, CHANGE_NOT_READABLE_AMOUNT, CHANGE_NOT_READABLE_DATE, CHANGE_NOT_READABLE_NAME, CHANGE_NOT_READABLE_OTHER, CHANGE_NOT_READABLE_PLACE, CHANGE_NOT_READABLE_YES_NO, CHANGE_NOT_SAVED } from "../../src/lib/case-system/copy/askCopy";

/** What "Change" says for an answer it cannot save as written, by the kind of answer the fact holds (factTypes.ts). */
const CHANGE_NOT_READABLE: Record<string, string> = { amount: CHANGE_NOT_READABLE_AMOUNT, name: CHANGE_NOT_READABLE_NAME, place: CHANGE_NOT_READABLE_PLACE, date: CHANGE_NOT_READABLE_DATE, "yes-no": CHANGE_NOT_READABLE_YES_NO };


/** Changed with the start questions at the top of the page: they choose the court and its steps. */
export const CHANGED_AT_THE_START = new Set<SlotFact>(["side", "court", "stage", "papers"]);
const YES_NO = new Set<SlotFact>(["filed", "children", "married", "defenceFiled"]);
const DAYS = new Set<SlotFact>(["servedDate", "claimAgainstYouServedDate", "whenHappened", "conferenceDate", "courtDate"]);

type Choices =
  | { kind: "choice"; options: { value: string; label: string }[] }
  | { kind: "multi"; options: { value: string; label: string }[] }
  | { kind: "yes-no" }
  | { kind: "text"; day: boolean };

/** The choices "Change" offers for a fact in a court, or null when it is changed at the start. */
export function changeChoices(
  fact: SlotFact,
  court: string | null | undefined,
  /**
   * The case as held (Family: someone not married is not offered married-only topics, marriedOnly.ts), the topics ticked
   * now, the topics the case already holds (`saved`: shown while being changed, ticked or not, so one unticked can be
   * ticked back), and "Show all topics".
   */
  context: { file?: CaseFile | null; story?: string; chosen?: readonly string[]; saved?: readonly string[]; showAll?: boolean } = {},
): Choices | null {
  if (CHANGED_AT_THE_START.has(fact)) return null;
  // The story is changed with its own story box (StoryEditor, storyBasis.ts), never as a one-line answer.
  if (fact === "story") return null;
  if (fact === "claimKind") {
    if (court === "civil") return { kind: "multi", options: CIVIL_ISSUE_OPTIONS };
    if (court === "family") return { kind: "multi", options: context.showAll ? FAMILY_ISSUE_OPTIONS : withoutMarriedOnly(FAMILY_ISSUE_OPTIONS, notMarriedOf(context.file, context.story), [...new Set([...(context.chosen ?? []), ...(context.saved ?? [])])]) };
    const choices = QUESTION_BANK.find((question) => question.id === "sc-orient-dispute-category")?.choices ?? [];
    return { kind: "choice", options: choices.map((choice) => ({ value: choice, label: choice })) };
  }
  if (YES_NO.has(fact)) return { kind: "yes-no" };
  return { kind: "text", day: DAYS.has(fact) };
}

/**
 * The words a typed Change box opens with: the held answer as the case file writes it (caseFile.ts slotText, the one
 * value-to-words function), a day in the court's words with no weekday ("August 15, 2026"), "" for nothing held or a list.
 */
export function changeBoxText(current: unknown): string {
  if (current === undefined || current === null || current === "" || Array.isArray(current) || typeof current === "boolean") return "";
  return slotText({ state: "answered", value: current } as Slot, (iso) => formatForCourt(iso)).trim();
}

export default function ChangeAnswer({ fact, court, startOpen = false, current, adding = false, openLabel }: { fact: SlotFact; court: string | null | undefined; startOpen?: boolean; current?: unknown; /** The open button's words when not "Change" (page 2's exact day: askCopy.ts ADD_EXACT_DATE). */ openLabel?: string; /** For a fact not answered yet ("I don't know"): "Add it", nothing to remove (askCopy.ts NOT_KNOWN_YET). */ adding?: boolean }) {
  const recovery = useIntakeRecovery();
  const [open, setOpen] = useState(startOpen);
  // The box opens with the answer held, in the words every page shows it (round of 15 Dec 2026, E4: T1's "Evidence you
  // have" and T2's date opened empty): a day as the court writes it ("August 15, 2026", the box's own example), an amount
  // as "$4,500", a month as given. Nothing is held for "Add it".
  const held = adding ? "" : changeBoxText(current);
  const [typed, setTyped] = useState(startOpen ? held : "");
  const [note, setNote] = useState("");
  const [picks, setPicks] = useState<string[]>(Array.isArray(current) ? current.filter((item): item is string => typeof item === "string") : []);
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => { if (startOpen) box.current?.scrollIntoView({ block: "center" }); }, [startOpen]);
  const [showAll, setShowAll] = useState(false);
  const file = recovery ? caseFileOf(recovery.getReview().checkpoint) : null;
  const saved = Array.isArray(current) ? current.filter((item): item is string => typeof item === "string") : [];
  const choices = changeChoices(fact, court, { file, chosen: picks, saved, showAll });
  // An amount made of parts (site owner, 29 Dec 2026, item 1: "if parts exist, editing the total asks which part changed"):
  // one box per part, opened with its figure; the total is always their sum (amounts.ts heldClaimPartsOf, claimPartsChangeOf).
  const parts = fact === "amount" && !adding ? heldClaimPartsOf(file) : null;
  const [partTyped, setPartTyped] = useState<Record<string, string>>({});
  // Hidden from the story's words alone: never for good ("Show all topics"; CLAUDE.md s. 4).
  const hiddenByStory = fact === "claimKind" && court === "family" && !showAll && notMarriedOf(file) === "story" && (choices?.kind === "multi" && choices.options.length < FAMILY_ISSUE_OPTIONS.length);
  // The line's name for the person's side, read as the page reads it: with the saved case, which can hold the side alone.
  const label = factLabel(fact, recovery ? caseFileOf(recovery.getReview().checkpoint, recovery.getSavedMaster() ?? undefined) : null);
  const editId = useId();
  /** The one write path (caseWrite.ts writeChange): the change record, a touched answer from the review. */
  const save = (change: ChangeInput) => {
    if (!recovery) return;
    // With the server's number for the fact this tab saw (G2(b)), so a change made on an older view is never applied silently.
    writeChange(recovery, fact, change);
    setOpen(false); setTyped(""); setNote("");
  };
  /**
   * What is typed or ticked here and not saved yet, saved as "Save" saves it: by "Save" itself, and by any Confirm
   * pressed while this box is open (openEdits.ts flushOpenEdits; founder's Chrome check of #541, step 3).
   */
  const saveUnsent = (): "saved" | "blocked" | "empty" => {
    if (!choices) return "empty";
    if (choices.kind === "multi") {
      const was = Array.isArray(current) ? current.filter((item): item is string => typeof item === "string") : [];
      if (picks.length === 0 || JSON.stringify([...picks].sort()) === JSON.stringify([...was].sort())) return "empty";
      save({ state: "answered", value: picks });
      return "saved";
    }
    if (parts) {
      const worked = claimPartsChangeOf(parts, partTyped);
      if (worked.unreadable.length) { setNote(AMOUNT_PART_CHANGE_UNREADABLE(worked.unreadable.join(", "))); return "blocked"; }
      if (!worked.changed) return "empty";
      // Each changed part under its own id (page 1's answers), then the total as their sum through the one change path.
      const answers = recovery?.read("builder", "initialAnswers");
      if (recovery) writeAnswer(recovery, "builder", "initialAnswers", { ...(answers && typeof answers === "object" && !Array.isArray(answers) ? answers : {}), ...worked.answers });
      save({ state: "answered", value: String(worked.total) });
      setPartTyped({});
      return "saved";
    }
    if (choices.kind !== "text") return "empty";
    const words = typed.trim();
    // The held answer left as it opened is no change: a Confirm pressed with the box open never saves the story's value
    // as the person's own answer.
    if (!words || words === held.trim()) return "empty";
    // "I don't know" never replaces a held answer (caseFile.ts applyOne; factRecord.ts normalised): said here, not dropped
    // with the box closed (site owner, 10 Dec 2026, round 0.4). Removing an answer is "Remove this answer".
    // An answer the case file cannot read for this fact is never sent (pendingFacts.ts readable, the same test): said here.
    const more = !adding && isUnsureAnswer(words) ? CHANGE_DONT_KNOW_KEEPS
      : (choices.day ? dateAnswerCheck(label, words, { dateQuestion: true, oneDate: true }) : null)
        ?? (isUnsureAnswer(words) || readable(fact, words) ? null : CHANGE_NOT_READABLE[factTypeOf(fact) ?? ""] ?? CHANGE_NOT_READABLE_OTHER);
    setNote(more ?? "");
    if (more) return "blocked";
    save({ state: "answered", value: words });
    return "saved";
  };
  // Held while open, so a Confirm pressed with typing still here saves it first (re-held each render: the latest typing).
  useEffect(() => (open && recovery ? holdOpenEdit(editId, { label: label ?? fact, flush: saveUnsent }) : undefined));
  // A change the server held back (pendingFacts.ts, "held"): said beside this answer too, not only in the note at the top.
  const changes = useSyncExternalStore(
    (listener) => recovery?.subscribe(listener) ?? (() => {}),
    () => recovery?.read(CASE_FILE_SECTION, "changes"),
    () => undefined,
  );
  const heldBack = notSavedYet(changes).some((waiting) => waiting.fact === fact);
  if (!recovery || !choices) return null;
  const saveTyped = () => { saveUnsent(); };
  if (!open) return <span data-testid="change-answer" data-fact={fact}>{" "}<button type="button" data-testid="change-answer-open" onClick={() => { setTyped(held); setOpen(true); setPartTyped(Object.fromEntries((parts ?? []).map((part) => [part.id, part.figure]))); }} className="font-semibold text-[#2f7d67] underline">{openLabel ?? (adding ? ADD_IT_LATER : "Change")}</button>{heldBack ? <span role="alert" data-testid="change-answer-not-saved" className="mt-1 block text-sm text-[#8a4b12]">{CHANGE_NOT_SAVED}</span> : null}</span>;
  return (
    <span ref={box} data-testid="change-answer" data-fact={fact} data-open="true" className="mt-2 block rounded-xl border border-[#d8e6df] p-3">
      <span className="block font-semibold">{adding ? "Add" : "Change"}: {label}</span>
      {parts ? (
        <span className="mt-1 block space-y-2" role="group" aria-label={AMOUNT_PART_CHANGE_ASK} data-testid="change-amount-parts">
          <span className="block">{AMOUNT_PART_CHANGE_ASK}</span>
          {parts.map((part) => (
            <label key={part.id} className="block" data-testid="change-amount-part" data-part={part.id}>
              <span className="block text-sm">{part.words}</span>
              <input type="text" inputMode="decimal" data-testid="change-amount-part-box" aria-label={part.words} value={partTyped[part.id] ?? part.figure} onChange={(event) => setPartTyped((now) => ({ ...now, [part.id]: event.target.value }))} className="rounded border px-2 py-1" />
            </label>
          ))}
          <span className="block text-sm text-[#4d675f]" data-testid="change-amount-parts-total">{AMOUNT_PART_CHANGE_TOTAL(formatRecordedAmount(String(claimPartsChangeOf(parts, partTyped).total)))}</span>
          <button type="button" data-testid="change-answer-save" disabled={!claimPartsChangeOf(parts, partTyped).changed} onClick={saveTyped} className="rounded border px-3 py-1 disabled:opacity-50">Save</button>
        </span>
      ) : choices.kind === "choice" ? (
        <span className="mt-1 flex flex-wrap gap-2">{choices.options.map((option) => <button key={option.value} type="button" data-testid="change-answer-choice" onClick={() => save({ state: "answered", value: option.value })} className="rounded border px-3 py-1">{option.label}</button>)}</span>
      ) : choices.kind === "multi" ? (
        <span className="mt-1 block" role="group" aria-label={`Change: ${label}`}>
          {choices.options.map((option) => <label key={option.value} className="mr-3 block"><input type="checkbox" data-testid="change-answer-pick" value={option.value} checked={picks.includes(option.value)} onChange={() => setPicks((list) => (list.includes(option.value) ? list.filter((item) => item !== option.value) : [...list, option.value]))} /> {option.label}</label>)}
          {hiddenByStory ? <button type="button" data-testid="change-answer-show-all" onClick={() => setShowAll(true)} className="mt-1 block text-sm font-semibold text-[#2f7d67] underline">Show all topics</button> : null}
          <button type="button" data-testid="change-answer-save" disabled={picks.length === 0} onClick={() => save({ state: "answered", value: picks })} className="mt-2 rounded border px-3 py-1 disabled:opacity-50">Save these</button>
        </span>
      ) : choices.kind === "yes-no" ? (
        <span className="mt-1 flex gap-2">{([true, false] as const).map((value) => <button key={String(value)} type="button" data-testid="change-answer-choice" onClick={() => save({ state: "answered", value })} className="rounded border px-3 py-1">{value ? "Yes" : "No"}</button>)}</span>
      ) : (
        <span className="mt-1 flex flex-wrap items-center gap-2">
          <input type="text" data-testid="change-answer-text" aria-label={`New answer: ${label}`} placeholder={choices.day ? "For example: October 12, 2026" : "Your answer"} value={typed} onChange={(event) => setTyped(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") saveTyped(); }} className="min-w-[14rem] flex-1 rounded border px-2 py-1" />
          <button type="button" data-testid="change-answer-save" disabled={!typed.trim() || typed.trim() === held.trim()} onClick={saveTyped} className="rounded border px-3 py-1 disabled:opacity-50">Save</button>
        </span>
      )}
      {note ? <span data-testid="change-answer-needs-more" className="mt-1 block text-sm text-[#8a4b12]">{note}</span> : null}
      <span className="mt-2 flex flex-wrap gap-3">
        {adding ? null : <button type="button" data-testid="change-answer-remove" onClick={() => save({ state: "removed" })} className="text-sm font-semibold text-[#8a4b12] underline">Remove this answer</button>}
        <button type="button" data-testid="change-answer-cancel" onClick={() => { setOpen(false); setNote(""); }} className="text-sm underline">Cancel</button>
      </span>
    </span>
  );
}
