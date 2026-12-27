"use client";

import { useState } from "react";

import { supabase } from "../../../src/lib/supabase/client";
import type { CaseReviewFinding } from "../../../src/lib/case-system/caseReview/caseReview";
import CaseCheckList from "../../_components/CaseCheckList";
import { publicSourceUrl } from "../../../src/lib/content-library/publicSourceUrl";
import type { CaseCheck, CaseCheckFix } from "../../../src/lib/case-system/caseReview/caseCheck";
import { REVIEW_NOTHING_FOUND, REVIEW_NOTHING_MORE } from "../../../src/lib/case-system/copy/caseWords";

/**
 * Case review panel. Shows what the review found in the user's own record and
 * lets them mark each item done or not relevant.
 *
 * Nothing here changes the case: marking an item only hides it on this screen
 * (CLAUDE.md section 4). Items an AI located carry the "AI suggestion" label
 * the A2I application committed to. No count is framed as progress or a score.
 */
/**
 * `keyDates`: the case's key dates as the page counts them (the case page's Timeline card, caseRecord.ts keyDatesOf), named in
 * what the check read (E8); absent where the page holds no record (the builder).
 */
/**
 * `formNumbers`: the step's forms (casePractical.ts leadForms), whose blank boxes the check lists (BIG TEST 1, item 3).
 * `fixHref`: where each item is fixed on this page's case (the builder's parties, amount, story or the fact's own Change;
 * the Documents tab); without it the items are listed with no link.
 * `checkShown`: the page already lists the check's items (the case page's "Things to sort out"), so this panel adds only what the
 * AI review located, and `onChecked` reads the page's check again after a run so that list is the run's own.
 * After a run the panel always shows a result (the owner's retest of test B, 27 Dec 2026, item 5: "shows nothing after running
 * (empty under 'Check again'), as in earlier tests"): what the AI located; else, where the page lists the check, that the full read
 * found nothing more (or nothing at all, when the check has no items either); else the check's own list.
 */
export default function CaseReviewPanel({ caseId, formNumbers = [], fixHref, checkShown = false, onChecked }: { caseId: string | null; formNumbers?: readonly string[]; fixHref?: (fix: CaseCheckFix) => string | null; checkShown?: boolean; onChecked?: () => void }) {
  const [findings, setFindings] = useState<CaseReviewFinding[] | null>(null);
  const [aiRan, setAiRan] = useState(false);
  const [check, setCheck] = useState<CaseCheck | null>(null);
  const [hidden, setHidden] = useState<Record<string, "done" | "not-relevant">>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function runReview() {
    if (!caseId) return;
    setLoading(true);
    setError("");
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const response = await fetch("/api/case/review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({ caseId, forms: formNumbers }),
      });
      const json = await response.json();
      if (!response.ok || !json.ok) {
        setError(json.error || "The review could not run right now.");
        return;
      }
      // The record's own gaps are in the check (caseCheck.ts); the review adds only what the AI located.
      setFindings((json.result.findings as CaseReviewFinding[]).filter((finding) => finding.aiLocated));
      setAiRan(json.result.aiRan === true);
      setCheck((json.check as CaseCheck | undefined) ?? null);
      setHidden({});
      onChecked?.();
    } catch {
      setError("The review could not run right now.");
    } finally {
      setLoading(false);
    }
  }

  const visible = (findings || []).filter((finding) => !hidden[finding.id]);
  const items = (check?.items ?? []).filter((item) => !hidden[item.id]);

  return (
    <section data-testid="case-review" className="rounded-3xl border border-[#d8e6df] bg-white p-6">
      <h2 className="text-xl font-bold text-[#10231f]">Check my case file</h2>
      <p className="mt-2 text-sm text-[#4d675f]">
        Reads everything you&apos;ve entered and points out what&apos;s missing, unclear or doesn&apos;t
        match. It doesn&apos;t judge your case or tell you what to do.
      </p>

      {!caseId ? (
        <p className="mt-3 text-sm text-[#4d675f]">Save your case first, then you can run a check.</p>
      ) : (
        <button
          type="button"
          onClick={() => void runReview()}
          disabled={loading}
          className="mt-4 rounded-xl border border-[#2f7d67] bg-white px-5 py-3 text-sm font-semibold text-[#2f7d67] disabled:opacity-50"
        >
          {loading ? "Checking..." : findings ? "Check again" : "Check my case file"}
        </button>
      )}

      {error ? <p className="mt-3 text-sm font-semibold text-[#a63b3b]">{error}</p> : null}

      {findings ? (
        <div className="mt-5">
          {!aiRan ? (
            <p className="mb-3 text-xs text-[#6b8078]">
              Only the basic checks ran this time; the full read of your story wasn&apos;t available.
            </p>
          ) : null}
          {/* What the check read and found (BIG TEST 1, item 3), drawn by the one list (CaseCheckList.tsx); not here where the page
              lists the check above this panel (the case page's "Things to sort out"). */}
          {check && !checkShown ? (
            <div className="mb-3">
              <CaseCheckList check={check} items={items} fixHref={fixHref} coveredTestId="case-review-covered" noneTestId="case-review-nothing-found" showNone={false} onHide={(id, how) => setHidden((current) => ({ ...current, [id]: how }))} />
            </div>
          ) : null}
          {visible.length === 0 ? (items.length ? (checkShown ? (
            <p data-testid="case-review-nothing-more" className="text-sm text-[#4d675f]">{REVIEW_NOTHING_MORE}</p>
          ) : null) : (
            <p data-testid="case-review-nothing-found" className="text-sm text-[#4d675f]">{REVIEW_NOTHING_FOUND}</p>
          )) : (
            <ul className="space-y-3">
              {visible.map((finding) => (
                <li key={finding.id} className="rounded-2xl border border-[#d8e6df] p-4 text-sm text-[#16302b]">
                  {finding.aiLocated ? (
                    <span className="mb-2 inline-block rounded-full bg-[#eef6f2] px-2 py-0.5 text-xs font-semibold text-[#2f7d67]">
                      AI suggestion
                    </span>
                  ) : null}
                  <p>{finding.text}</p>
                  {finding.source ? (
                    <a
                      href={publicSourceUrl(finding.source.sourceUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-block text-xs font-semibold text-[#2f7d67] underline"
                    >
                      {finding.source.sourceName}
                    </a>
                  ) : null}
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setHidden((current) => ({ ...current, [finding.id]: "done" }))}
                      className="rounded-full border border-[#2f7d67] bg-white px-4 py-1.5 text-xs font-bold text-[#2f7d67]"
                    >
                      Done
                    </button>
                    <button
                      type="button"
                      onClick={() => setHidden((current) => ({ ...current, [finding.id]: "not-relevant" }))}
                      className="rounded-full border border-[#d8e6df] bg-white px-4 py-1.5 text-xs font-bold text-[#4d675f]"
                    >
                      Not relevant
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </section>
  );
}
