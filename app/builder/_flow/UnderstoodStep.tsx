"use client";

/**
 * THE UNDERSTOOD STEP (site owner, 26 Nov 2026): what the story says, offered ONCE. Each line is a fact the record holds
 * as stated in the story (missingFacts "reading"), with the story's own words. "Yes, all of this is right" makes each
 * the person's answer; each line also has the one offer control (Yes / No, that's not right / I'm not sure). After that no
 * screen asks it again (the Questions page asks only what is missing; a value said not right is asked there, once).
 * A fact not asked of this person (missingFacts shownOnly: the amount, for the person being sued) is shown as read, with
 * no Yes/No and outside "Yes, all"; the Review page lists it with Change (site owner, decision 2, confirmed 1 Dec 2026).
 * Layout only: what to show comes from the record, what is saved goes through the one writer (caseWrite.ts writeAnswer).
 */
import { useState } from "react";
import { StepFrame } from "./StepFrame";
import { useFlowRecord } from "./useFlowRecord";
import { UseSuggestion } from "../../_components/UseSuggestion";
import { WorkingButton } from "../../_components/Working";
import { writeAnswer } from "../../_components/caseWrite";
import { FLOW_QUESTIONS, missingFacts } from "../../../src/lib/case-system/caseFile/missingFacts";
import { understoodOfferKey, type StatedFact } from "../../../src/lib/case-system/flow/storyStated";
import { CLAIM_TYPES } from "../../../src/lib/case-system/intake/claimTypes";
import { formatForCourt, isRealIsoDate } from "../../../src/lib/case-system/dates";
import { FLOW_CONTINUE, FLOW_STEP_HEADINGS, LABELS_TOGETHER, UNDERSTOOD_EXTRA_LABELS, UNDERSTOOD_INTRO, UNDERSTOOD_NOTHING, UNDERSTOOD_YES_ALL } from "../../../src/lib/case-system/copy/flowCopy";
import { FROM_YOUR_STORY } from "../../../src/lib/case-system/caseFile/storyOffers";
import { FACT_LABEL } from "../../_components/ChangeAnswer";
import { linesWithQuotesOnce } from "../../../src/lib/case-system/flow/oncePerScreen";
import { understoodKindWords } from "../../../src/lib/case-system/flow/understoodLines";
import { useOfferChoices } from "../../_components/offerChoiceSave";

/** The question whose answer box keeps each fact (the Questions page's own list): one place, never a second key. */
// A fact no question on that page asks (what was agreed, what was paid, what was tried to settle it) is kept under its own id,
// which the case file reads as that fact (factsOfQuestion.ts: an id it does not map is its own fact).
const questionOf = (fact: StatedFact) => FLOW_QUESTIONS.find((item) => item.fact === fact)?.question ?? fact;
const labelOf = (fact: StatedFact) => (fact in UNDERSTOOD_EXTRA_LABELS ? UNDERSTOOD_EXTRA_LABELS[fact as keyof typeof UNDERSTOOD_EXTRA_LABELS] : FACT_LABEL[fact as Exclude<StatedFact, keyof typeof UNDERSTOOD_EXTRA_LABELS>]);
/** A fact's value as the person reads it: the kind of claim by its name, everything else as the story gave it. */
const shown = (fact: string, value: string) => (fact === "claimKind" ? CLAIM_TYPES.find((type) => type.id === value)?.name ?? value : isRealIsoDate(value) ? formatForCourt(value) : value);

export function UnderstoodStep({ onDone }: { onDone: () => void }) {
  const { record, recovery } = useFlowRecord();
  const [saving, setSaving] = useState(false);
  const lines = missingFacts(record, "reading");
  const offers = lines.filter((item) => !item.shownOnly);
  const choices = useOfferChoices();
  const accept = (items: typeof offers) => {
    if (!recovery || !items.length) return;
    const before = recovery.read("builder", "initialAnswers");
    const answers = { ...(before && typeof before === "object" ? (before as Record<string, string>) : {}) };
    for (const item of items) { const question = questionOf(item.field as StatedFact); if (question && item.value) answers[question] = item.value; }
    writeAnswer(recovery, "builder", "initialAnswers", answers);
  };
  return (
    <StepFrame step="reading" heading={FLOW_STEP_HEADINGS.reading}>
      <p className="text-sm leading-6 text-[#24463d]">{offers.length ? UNDERSTOOD_INTRO : UNDERSTOOD_NOTHING}</p>
      <ul className="space-y-3" data-testid="understood-lines">
        {/* "Kind of claim" first on every read (flow/understoodLines.ts; site owner, 29 Nov 2026, finding E): the kind the
            person picked, or "not chosen yet". Shown, never offered: the person picks it on the Questions page. */}
        <li data-testid="understood-kind" data-fact="claimKind" className="rounded-2xl border border-[#d8e6df] bg-white p-4">
          <span className="block text-xs font-semibold uppercase tracking-wide text-[#4d675f]">{FACT_LABEL.claimKind}</span>
          <span className="mt-1 block text-sm text-[#16302b]">{understoodKindWords(record)}</span>
        </li>
        {/* One sentence of the story once on the screen (flow/oncePerScreen.ts): facts that are the same sentence are one line. */}
        {linesWithQuotesOnce(lines).map(({ items: all, quote }) => { const items = all.filter((each) => !each.shownOnly); if (!items.length) { const item = all[0]; return (
          <li key={item.field} data-testid="understood-shown" data-fact={all.map((each) => each.field).join(" ")} className="rounded-2xl border border-[#d8e6df] bg-white p-4">
            <span className="block text-xs font-semibold uppercase tracking-wide text-[#4d675f]">{all.map((each) => labelOf(each.field as StatedFact)).join(LABELS_TOGETHER)}</span>
            <span className="mt-1 block text-sm text-[#16302b]">{shown(item.field, item.value ?? "")}</span>
            {quote ? <span className="mt-1 block text-xs text-[#4d675f]">{FROM_YOUR_STORY} “{quote}”</span> : null}
          </li>
        ); } const item = items[0]; const also = (choice: "no" | "unsure") => { for (const other of items.slice(1)) void choices.record({ key: understoodOfferKey(other.field as StatedFact), fact: other.facts[0] ?? null }, choice); }; return (
          <li key={item.field} data-testid="understood-line" data-fact={items.map((each) => each.field).join(" ")} className="rounded-2xl border border-[#d8e6df] bg-white p-4">
            <UseSuggestion
              offer={{ key: understoodOfferKey(item.field as StatedFact), fact: item.facts[0] ?? null }}
              ask={<span className="text-xs font-semibold uppercase tracking-wide text-[#4d675f]">{all.map((each) => labelOf(each.field as StatedFact)).join(LABELS_TOGETHER)}</span>}
              what={shown(item.field, item.value ?? "")}
              note={quote ? <>{FROM_YOUR_STORY} “{quote}”</> : null}
              testId={`understood-yes-${item.field}`}
              onUse={() => accept(items)}
              onNo={() => also("no")}
              onUnsure={() => also("unsure")}
            />
          </li>
        ); })}
      </ul>
      <div className="flex flex-wrap gap-3">
        {/* Every line decided before going on: an open line would be neither confirmed nor asked (the Questions page asks only
            what is missing). "Yes, all" decides the open lines; Continue shows once none is left. */}
        {offers.length > 0 ? (
          <WorkingButton type="button" data-testid="understood-yes-all" working={saving} workingLabel={FLOW_CONTINUE} onClick={() => { setSaving(true); accept(offers); setSaving(false); onDone(); }} className="rounded-xl bg-[#2f7d67] px-5 py-3 text-sm font-semibold text-white">
            {UNDERSTOOD_YES_ALL}
          </WorkingButton>
        ) : null}
        {offers.length === 0 ? (
          <button type="button" data-testid="understood-continue" onClick={onDone} className="rounded-xl bg-[#2f7d67] px-5 py-3 text-sm font-semibold text-white">
            {FLOW_CONTINUE}
          </button>
        ) : null}
      </div>
    </StepFrame>
  );
}
