"use client";

import { retrievalSideOf, sideWordOf } from "@/src/lib/case-system/caseFile/side";
import { useState } from "react";

import CheckedAnswerPanel, { numberedSourcesAcross, ReferencesList } from "./CheckedAnswerPanel";
import type { CheckedAnswerView } from "@/src/lib/case-system/intelligence/intelligenceTypes";
import { supabase } from "@/src/lib/supabase/client";
import { useFeatureOn } from "./useFeatureOn";

/**
 * Case strategy (2026-10-08; retrieval/strategy.ts, /api/case/strategy). Shown
 * only while the strategy switch (policy/switches.ts) is on for this visitor
 * (useFeatureOn: "owner" waits for the server to say so); the route decides
 * again with the signed-in viewer (CLAUDE.md s. 3: its switch stays off for
 * real users until the Law Society's A2I approval covers it). Runs on
 * the person's click, never on its own. Every statement is a checked answer;
 * the fixed lines here are written in code and grade nothing.
 */
type Section = { seat: string; title: string; answer: CheckedAnswerView; toStepCard?: number };

/**
 * A part with nothing to show still has its heading and says why, in plain words (the owner's Chrome test of 28 Dec 2026,
 * item H: "every section is present, or a plain message says why not"). Each part runs for up to 150 seconds, side by side
 * (checkedAnswer.ts ANSWER_TIME_MS), so the wait says up to three minutes (item H: "show the true time").
 */
export const STRATEGY_WORKING = "Working through each side and checking every statement against the official law. This can take up to three minutes.";
export const STRATEGY_PART_EMPTY = "Nothing for this part could be confirmed against the official law this time.";
export const STRATEGY_PART_ON_STEP_CARD = "What this part found about your next step, its form and its deadline is on your step card.";
const partIsEmpty = (section: Section) => section.answer.statements.length === 0 && section.answer.notConfirmed.length === 0;

/** The strategy section's heading (the words its card used). */
export const STRATEGY_HEADING = "Case strategy (beta)";

export const STRATEGY_INTRO =
  "Your matter from every side of the courtroom: what has to be proven, what the law gives the other side and the answer to each, what the court must decide, and the steps and tools available. Every statement is checked against the official law. It never says how strong your case is or how it will turn out.";

export default function StrategyPanel({ story, courtPath, side, caseId = null }: { story: string; courtPath: string; side: string; caseId?: string | null }) {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [sections, setSections] = useState<Section[]>([]);
  const strategyOn = useFeatureOn("strategy");
  if (!strategyOn) return null;
  // One numbering across the four parts, the references drawn once (owner's retest of test B, 27 Dec 2026, item 6).
  const numbering = numberedSourcesAcross(sections.map((section) => section.answer));
  if (!story || story.trim().length < 20 || !["small-claims", "civil", "family"].includes(courtPath)) return null;
  // A side that is not known stays unknown: it is never sent as the plaintiff. A saved case gives the route its own side;
  // without one, the strategy waits until the side is answered.
  const role = retrievalSideOf(sideWordOf(side));
  if (!role && !caseId) return null;

  async function build() {
    setState("loading");
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const response = await fetch("/api/case/strategy", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}) },
        // A saved case: the route reads its side, stage, dates, amount and kind of claim itself.
        body: JSON.stringify({ story: story.slice(0, 8000), courtPath, ...(role ? { side: role } : {}), ...(caseId ? { caseId } : {}) }),
      });
      const result = (await response.json()) as { sections?: Section[] };
      setSections(result.sections ?? []);
      setState("done");
    } catch {
      setState("error");
    }
  }

  return (
    <div data-testid="strategy-panel" className="text-sm leading-6 text-[#24463d]">
      <p className="mb-3 text-xs text-[#4d675f]">{STRATEGY_INTRO}</p>
      {state === "idle" ? (
        <button type="button" data-replaced-while-working="the panel shows the working line instead (state leaves idle)" onClick={build} className="rounded-full border border-[#2f7d67] bg-white text-[#2f7d67] px-4 py-2 text-sm font-semibold hover:bg-[#e3efe9]">
          Build my case strategy
        </button>
      ) : null}
      {state === "loading" ? <p className="text-xs text-[#4d675f]">{STRATEGY_WORKING}</p> : null}
      {state === "error" ? <p className="text-xs text-[#7a5418]">The strategy could not be built just now. Please try again.</p> : null}
      {state === "done" && sections.length === 0 ? <p className="text-xs text-[#7a5418]">Nothing could be confirmed against the official law this time.</p> : null}
      {sections.map((section, index) => (
        <section key={section.seat} className="mt-5">
          <h3 className="mb-2 text-base font-bold text-[#10231f]">{section.title}</h3>
          {partIsEmpty(section)
            ? <p data-testid="strategy-part-empty" className="text-xs text-[#7a5418]">{section.toStepCard ? STRATEGY_PART_ON_STEP_CARD : STRATEGY_PART_EMPTY}</p>
            : <CheckedAnswerPanel answer={section.answer} numbering={{ numbersFor: numbering.numbersFor[index] }} />}
        </section>
      ))}
      <ReferencesList list={numbering.list} />
    </div>
  );
}
