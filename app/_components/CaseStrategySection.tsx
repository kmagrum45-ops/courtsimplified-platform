"use client";

/**
 * THE CASE PAGE'S STRATEGY SECTION, THE ONE PLACE FOR IT (site owner, 19 Dec 2026, BIG TEST 1 item 9: "Strategy, including
 * "What the other side may say", only inside the strategy section behind its switch ... Remove it from page 2"). Shown only
 * while the strategy switch is on for this visitor (useFeatureOn; CLAUDE.md s. 3, the strategy exception). It holds:
 * - the kind's points the other side may raise, for the person suing (results/scResults.ts `considerations`, Small Claims;
 *   the catalogue's own words and sources; the CPA s. 10 point on the person's "Yes", site owner, 20 Dec 2026, item 7);
 * - the strategy panel (StrategyPanel.tsx: checked answers, on the person's click).
 * What the law provides, never a prediction or a grade. The person being sued's own points stay on their checklist (page 2).
 */
import { useFeatureOn } from "./useFeatureOn";
import StrategyPanel, { STRATEGY_HEADING } from "./StrategyPanel";
import TermsExplained from "./TermsExplained";
import { SourceLink } from "./SourceLink";
import { scResults } from "../../src/lib/case-system/results/scResults";
import { RESULTS_HEADINGS } from "../../src/lib/case-system/copy/flowCopy";
import { bringsTheCase, respondsToTheCase, storyWordsOfFile, type CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { sourceLinkLabel } from "../../src/lib/content-library/sourceLinkLabel";

export default function CaseStrategySection({ caseFile, courtPath, caseId, stepId }: { caseFile: CaseFile | null; courtPath: string | null; caseId: string; stepId: string | null }) {
  const strategyOn = useFeatureOn("strategy");
  if (!strategyOn || !caseFile || !courtPath) return null;
  const results = courtPath === "small-claims" ? scResults(caseFile, undefined, undefined, stepId) : null;
  const otherSide = results && !results.responding ? results.considerations : [];
  const story = storyWordsOfFile(caseFile).trim();
  const side = respondsToTheCase(caseFile) ? "responding" : bringsTheCase(caseFile) ? "bringing" : "";
  // Nothing to set out: no point of the kind, and no story the panel can work from (StrategyPanel's own rule).
  if (!otherSide.length && story.length < 20) return null;
  return (
    <section data-testid="case-strategy" aria-labelledby="case-strategy-heading" className="rounded-3xl border border-[#d8e6df] bg-white p-5 shadow-sm">
      <h2 id="case-strategy-heading" className="text-xl font-bold text-[#10231f]">{STRATEGY_HEADING}</h2>
      {otherSide.length ? (
        <>
          <h3 className="mt-3 text-base font-semibold text-[#16302b]">{RESULTS_HEADINGS.considerations}</h3>
          <ul className="mt-1 space-y-2">
            {otherSide.map((line) => (
              <li key={line.key} data-testid="case-strategy-other-side" data-key={line.key} className="text-sm">
                <span className="font-semibold text-[#16302b]">{line.name}</span>
                <span className="block text-[#24463d]"><TermsExplained text={line.text} court="small-claims" /></span>
                {line.sourceUrl ? <SourceLink url={line.sourceUrl} className="text-xs font-semibold text-[#2f7d67] underline">{sourceLinkLabel(line.sourceUrl, line.text)}</SourceLink> : null}
              </li>
            ))}
          </ul>
        </>
      ) : null}
      <div className="mt-4">
        <StrategyPanel story={story} courtPath={courtPath} side={side} caseId={caseId} />
      </div>
    </section>
  );
}
