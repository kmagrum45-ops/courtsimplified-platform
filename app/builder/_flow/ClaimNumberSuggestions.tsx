"use client";

/**
 * PAGE 1: THE CLAIM NUMBER READ FROM THE PERSON'S OWN COURT PAPERS (round of 15 Dec 2026, B2; places list
 * docs/status/places/fix-claim-number-one-owner.md).
 *
 * Under the claim-number question: each number the case's read court papers give (the documents route's claim-number view,
 * caseFile/claimNumber.ts claimNumberIn), offered with the one control (UseSuggestion: "Yes: <number>", "No, that's not
 * right", "I'm not sure"), with the document it came from, named as the person named it, and the words it was read from.
 * Yes puts it in the box and saves it through the page's own save (CaseQuestions `type`), so claimNumberOf reads it as
 * every form does. No and Not sure are kept by the one handler, so the offer is not made again. Nothing is chosen for the
 * person (CLAUDE.md s. 4). Signed in, with a case only; with no court paper read, nothing shows.
 */
import { useEffect, useState } from "react";
import { authHeaders } from "../../cases/_components/CaseHomeContext";
import { UseSuggestion } from "../../_components/UseSuggestion";
import { CLAIM_NUMBER_FROM_DOCUMENTS } from "../../../src/lib/case-system/copy/flowCopy";

type Found = { value: string; words: string; document: string };

export function ClaimNumberSuggestions({ caseId, field, value, onUse }: { caseId: string | null; field: string; value: string; onUse: (number: string) => void }) {
  const [found, setFound] = useState<Found[]>([]);
  useEffect(() => {
    if (!caseId) return;
    let live = true;
    void (async () => {
      const headers = await authHeaders().catch(() => null);
      if (!headers) return;
      const response = await fetch(`/api/workspace/organisation?caseId=${encodeURIComponent(caseId)}&view=claim-number`, { headers }).catch(() => null);
      const payload = response?.ok ? ((await response.json().catch(() => null)) as { suggestions?: Found[] } | null) : null;
      if (live && Array.isArray(payload?.suggestions)) setFound(payload.suggestions);
    })();
    return () => { live = false; };
  }, [caseId]);
  const offered = found.filter((each) => each.value.toUpperCase() !== value.trim().toUpperCase());
  if (!offered.length) return null;
  return (
    <div className="mt-2 space-y-2">
      {offered.map((each) => (
        <UseSuggestion
          key={each.value}
          offer={{ key: `${field}:${each.value}`, fact: null }}
          what={each.value}
          onUse={() => onUse(each.value)}
          testId="flow-claim-number-use"
          note={`${CLAIM_NUMBER_FROM_DOCUMENTS.from}${each.document ? ` ${each.document}: ${CLAIM_NUMBER_FROM_DOCUMENTS.says} "${each.words}"` : ""}`}
          frame={{ testId: "flow-claim-number-suggestion", attrs: { "data-number": each.value } }}
        />
      ))}
    </div>
  );
}
