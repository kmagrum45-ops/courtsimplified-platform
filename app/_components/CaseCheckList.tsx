"use client";

/**
 * THE CASE CHECK'S ITEMS, DRAWN ONE WAY (BIG TEST 1, item 3, with Part 2 item 5: "Check my case file", "Missing information"
 * and "Things to sort out" as one function; site owner, 21 Dec 2026). Every page that lists what the check found draws it
 * here: what it checked ("Checked: 9 documents, 14 dates, 25 Form 7A boxes."), then each item by name with where to fix it and
 * its source, or, only once the check ran and found nothing, the computed nothing-found line. The case page's "Things to sort
 * out", the Forms tab's "To check before filing" and "Check my case file" (CaseReviewPanel.tsx). The check itself is
 * caseReview/caseCheck.ts caseCheckOf; the link is useCaseCheck.ts caseCheckFixWords. No item is worded here.
 */
import { publicSourceUrl } from "../../src/lib/content-library/publicSourceUrl";
import type { CaseCheck, CaseCheckFix, CaseCheckItem } from "../../src/lib/case-system/caseReview/caseCheck";
import { REVIEW_NOTHING_FOUND, caseCheckedWords } from "../../src/lib/case-system/copy/caseWords";
import { caseCheckFixWords } from "./useCaseCheck";

export default function CaseCheckList({
  check,
  items,
  fixHref,
  coveredTestId,
  noneTestId,
  showNone = true,
  onHide,
}: {
  check: CaseCheck;
  /** The items this place lists (the Forms tab leaves the form boxes to "Missing information"). */
  items: readonly CaseCheckItem[];
  fixHref?: ((fix: CaseCheckFix) => string | null) | null;
  coveredTestId: string;
  noneTestId: string;
  /** Whether to say nothing was found when there are no items (false where other findings may follow: the AI review). */
  showNone?: boolean;
  /** "Done" and "Not relevant": hide an item on this screen only (CLAUDE.md s. 4); absent, no buttons. */
  onHide?: (id: string, how: "done" | "not-relevant") => void;
}) {
  return (
    <div className="space-y-3">
      <p data-testid={coveredTestId} className="text-sm text-[#16302b]">{caseCheckedWords(check.checked)}</p>
      {items.length ? (
        <ul data-testid="case-check-items" className="space-y-3">
          {items.map((item) => {
            const href = item.fix && fixHref ? fixHref(item.fix) : null;
            return (
              <li key={item.id} data-testid="case-check-item" data-kind={item.kind} data-form={item.form ?? ""} className="rounded-2xl border border-[#d8e6df] bg-white p-4 text-sm text-[#16302b]">
                <p>
                  {item.text}
                  {href && item.fix ? <>{" "}<a href={href} className="font-semibold text-[#2f7d67] underline">{caseCheckFixWords(item.fix)}</a></> : null}
                </p>
                {item.source ? (
                  <a href={publicSourceUrl(item.source.sourceUrl)} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs font-semibold text-[#2f7d67] underline">{item.source.sourceName}</a>
                ) : null}
                {onHide ? (
                  <div className="mt-3 flex gap-2">
                    <button type="button" onClick={() => onHide(item.id, "done")} className="rounded-full border border-[#2f7d67] bg-white px-4 py-1.5 text-xs font-bold text-[#2f7d67]">Done</button>
                    <button type="button" onClick={() => onHide(item.id, "not-relevant")} className="rounded-full border border-[#d8e6df] bg-white px-4 py-1.5 text-xs font-bold text-[#4d675f]">Not relevant</button>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : showNone ? (
        <p data-testid={noneTestId} className="rounded-2xl border border-[#d8e6df] bg-[#f8fcfa] px-4 py-3 text-sm text-[#4f685f]">{REVIEW_NOTHING_FOUND}</p>
      ) : null}
    </div>
  );
}
