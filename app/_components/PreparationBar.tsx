"use client";

/**
 * THE PREPARATION BAR (site owner, 20 Dec 2026; BIG TEST 1, item 9): "How prepared your case is", with the line always under it,
 * "12 of 18 done", its colour by the share done, and, on the Overview, "Still to do": each item not done with one button. Every
 * number and item is the case check's own (caseReview/caseCheck.ts caseCheckOf, its `preparation`), the same function as "Check
 * my case file", so the two never disagree. Counted by code only, each item once, equal weight. Never a grade (CLAUDE.md s. 3):
 * no word here judges the case, and the words are by id (copy/caseWords.ts PREPARATION_WORDS). Checked by test:case-check.
 */
import Link from "next/link";
import { preparationButtonWords, type CaseCheck, type CaseCheckFix } from "../../src/lib/case-system/caseReview/caseCheck";
import { PREPARATION_WORDS, preparationColour } from "../../src/lib/case-system/copy/caseWords";

const COLOURS: Record<ReturnType<typeof preparationColour>, string> = {
  orange: "#e07b1f",
  yellow: "#e3c22b",
  "light-green": "#8fcf7a",
  green: "#2f9e5a",
};

export default function PreparationBar({
  check,
  fixHref,
  compact = false,
  stillToDoHref,
}: {
  check: CaseCheck;
  fixHref: (fix: CaseCheckFix) => string | null;
  /** The small copy at the top of every case page: the bar, the count and the line, with a link to the Overview's list. */
  compact?: boolean;
  stillToDoHref?: string;
}) {
  const { done, total, todo, counted = [] } = check.preparation;
  // Each counted item by part, for the live run's report (item 9, 22 Dec 2026: "report the before/after count for T5 and what
  // each item is"): "evidence 0/6 · facts 30/30 · boxes 9/11 · limitation 1/1", and every item, done or not, as JSON.
  const parts = (["evidence", "facts", "boxes", "limitation"] as const).map((part) => {
    const of = counted.filter((item) => item.part === part);
    return `${part} ${of.filter((item) => item.done).length}/${of.length}`;
  }).join(" · ");
  const colour = preparationColour(done, total);
  const share = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <section data-testid={compact ? "preparation-bar-compact" : "preparation-bar"} data-colour={colour} data-parts={parts} {...(compact ? {} : { "data-counted": JSON.stringify(counted) })} aria-label={PREPARATION_WORDS.label} className={compact ? "mt-4" : "rounded-3xl border border-[#d8e6df] bg-white p-5 shadow-sm"}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className={compact ? "text-sm font-semibold text-[#10231f]" : "text-xl font-bold text-[#10231f]"}>{PREPARATION_WORDS.label}</h2>
        <p data-testid="preparation-count" className="text-sm font-semibold text-[#16302b]">{total > 0 ? PREPARATION_WORDS.count(done, total) : PREPARATION_WORDS.nothingYet}</p>
      </div>
      <div role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-valuetext={PREPARATION_WORDS.count(done, total)} className={`mt-2 w-full overflow-hidden rounded-full bg-[#e3efe9] ${compact ? "h-2" : "h-3"}`}>
        <div data-testid="preparation-fill" className="h-full rounded-full" style={{ width: `${share}%`, backgroundColor: COLOURS[colour] }} />
      </div>
      <p data-testid="preparation-line" className="mt-2 text-xs text-[#4f685f]">{PREPARATION_WORDS.line}</p>
      {compact ? (
        todo.length && stillToDoHref ? <Link data-testid="preparation-still-to-do-link" href={stillToDoHref} className="mt-1 inline-block text-xs font-semibold text-[#2f7d67] underline">{PREPARATION_WORDS.stillToDo}</Link> : null
      ) : (
        <div id="still-to-do" className="mt-4">
          {todo.length ? (
            <>
              <h3 className="text-base font-semibold text-[#10231f]">{PREPARATION_WORDS.stillToDo}</h3>
              <ul data-testid="preparation-still-to-do" className="mt-2 space-y-2">
                {todo.map((item) => {
                  const href = item.fix ? fixHref(item.fix) : null;
                  return (
                    <li key={item.id} data-testid="preparation-todo" data-kind={item.kind} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#d8e6df] bg-[#f8fcfa] px-4 py-3 text-sm text-[#16302b]">
                      <span>{item.text}</span>
                      {href ? <a data-testid="preparation-todo-button" href={href} className="rounded-full border border-[#2f7d67] bg-white px-4 py-1.5 text-xs font-bold text-[#2f7d67]">{preparationButtonWords(item)}</a> : null}
                    </li>
                  );
                })}
              </ul>
            </>
          ) : total > 0 ? (
            <p data-testid="preparation-all-done" className="text-sm text-[#4f685f]">{PREPARATION_WORDS.allDone}</p>
          ) : null}
        </div>
      )}
    </section>
  );
}
