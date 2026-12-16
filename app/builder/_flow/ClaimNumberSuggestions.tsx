"use client";

/**
 * PAGE 1: THE CLAIM NUMBER READ FROM THE PERSON'S OWN COURT PAPERS (round of 15 Dec 2026, B2; places list
 * docs/status/places/fix-claim-number-one-owner.md).
 *
 * Under the claim-number question: each number the case's read court papers give (the documents route's claim-number view,
 * caseFile/claimNumber.ts claimNumberIn), with the document it came from, named as the person named it, and the words it
 * was read from. "Use this" puts it in the box and saves it through the page's own save (CaseQuestions `type`), so
 * claimNumberOf reads it as every form does. Nothing is chosen for the person (CLAUDE.md s. 4). Signed in, with a case
 * only; with no court paper read, nothing shows.
 */
import { useEffect, useState } from "react";
import { authHeaders } from "../../cases/_components/CaseHomeContext";
import { CLAIM_NUMBER_FROM_DOCUMENTS } from "../../../src/lib/case-system/copy/flowCopy";

type Suggestion = { value: string; words: string; document: string };

export function ClaimNumberSuggestions({ caseId, field, value, onUse }: { caseId: string | null; field: string; value: string; onUse: (number: string) => void }) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  useEffect(() => {
    if (!caseId) return;
    let live = true;
    void (async () => {
      const headers = await authHeaders().catch(() => null);
      if (!headers) return;
      const response = await fetch(`/api/workspace/organisation?caseId=${encodeURIComponent(caseId)}&view=claim-number`, { headers }).catch(() => null);
      const payload = response?.ok ? ((await response.json().catch(() => null)) as { suggestions?: Suggestion[] } | null) : null;
      if (live && Array.isArray(payload?.suggestions)) setSuggestions(payload.suggestions);
    })();
    return () => { live = false; };
  }, [caseId]);
  const offered = suggestions.filter((suggestion) => suggestion.value.toUpperCase() !== value.trim().toUpperCase());
  if (!offered.length) return null;
  return (
    <div data-testid={`flow-claim-number-suggestions-${field}`} className="mt-2 text-xs text-[#4d675f]">
      <p>{CLAIM_NUMBER_FROM_DOCUMENTS.heading}</p>
      <ul className="mt-1 space-y-1">
        {offered.map((suggestion) => (
          <li key={suggestion.value} data-testid="flow-claim-number-suggestion" data-value={suggestion.value}>
            <span className="font-semibold text-[#16302b]">{suggestion.value}</span>
            {suggestion.document ? <span>{` (${suggestion.document}: ${CLAIM_NUMBER_FROM_DOCUMENTS.says} "${suggestion.words}")`}</span> : null}{" "}
            <button type="button" data-testid="flow-claim-number-use" onClick={() => onUse(suggestion.value)} className="rounded-xl border border-[#2f7d67] px-2 py-0.5 text-xs font-semibold text-[#2f7d67]">
              {CLAIM_NUMBER_FROM_DOCUMENTS.use}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
