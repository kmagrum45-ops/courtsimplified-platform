/**
 * LONG LAW TEXT, FOLDED THE ONE WAY (site owner, 19 Dec 2026, BIG TEST 1 item 9: "Long law text: one plain sentence first, then
 * "Read more" folds with the rule's own words and source. Applies to the checklist items, "The law for this kind of claim",
 * next-step cards, deadlines."). The line's first sentence shows; its other sentences and its titled source (SourceLink,
 * sourceLinkLabel) fold under "Read more". Nothing is reworded or removed: the split is splitLead's (format/previewText.ts, at a
 * sentence end found by sentences.ts, which knows "s. 10(1)" and "r. 8.02"), and lead + rest is the text. `lead`: a line that
 * leads with its own short name (a deadline), the whole text under "Read more". Checked by test:ui-faults.
 */
import type { ReactNode } from "react";
import TermsExplained from "./TermsExplained";
import { SourceLink } from "./SourceLink";
import { splitLead } from "../../src/lib/case-system/format/previewText";
import { sourceLinkLabel } from "../../src/lib/content-library/sourceLinkLabel";
import { READ_MORE } from "../../src/lib/case-system/copy/caseWords";

/** The first sentence, and the rest (empty when the text is one sentence). */
export function readMoreParts(text: string, lead?: string | null): { lead: string; rest: string } {
  const own = lead?.trim();
  if (own) return { lead: own, rest: own === text.trim() ? "" : text.trim() };
  return splitLead(text, 0);
}

export default function ReadMore({
  text,
  lead,
  sourceUrl,
  court,
  testId = "read-more",
  children,
}: {
  text: string;
  lead?: string | null;
  sourceUrl?: string | null;
  court: string | null | undefined;
  testId?: string;
  /** What else folds with the rest (the next-step card's rules for its sentences). */
  children?: ReactNode;
}) {
  const parts = readMoreParts(text, lead);
  const source = sourceUrl ? <SourceLink url={sourceUrl} className="font-semibold text-[#2f7d67] underline">{sourceLinkLabel(sourceUrl, text)}</SourceLink> : null;
  return (
    <>
      <span data-testid={`${testId}-lead`} className="block whitespace-pre-line"><TermsExplained text={parts.lead} court={court} /></span>
      {parts.rest || source || children ? (
        <details data-testid={testId} className="mt-1">
          <summary className="cursor-pointer text-xs font-semibold text-[#2f7d67]">{READ_MORE}</summary>
          {parts.rest ? <span className="mt-1 block whitespace-pre-line"><TermsExplained text={parts.rest} court={court} /></span> : null}
          {source ? <span className="mt-1 block text-xs">{source}</span> : null}
          {children}
        </details>
      ) : null}
    </>
  );
}
