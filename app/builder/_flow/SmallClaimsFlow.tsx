"use client";

/**
 * THE SMALL CLAIMS FLOW IS TWO PAGES (site owner, 1 Dec 2026; behind SC_FLOW_V2). Page 1, "Your case", is the home page's
 * Small Claims start (the location, the story, and every question still missing, saved as typed: CaseQuestions.tsx);
 * page 2, "Your case, together", is this builder's results address (?step=results). The four steps that were here
 * (Understood, Questions, Review, Forms) are gone. Any other builder address for a Small Claims case in this flow (My cases'
 * "Complete initial intake", an old ?step=questions link, a bookmark) opens page 1 of the same case, never a step that no
 * longer exists and never My cases. A ?step=review or ?step=forms address opens page 2, where those parts now are.
 */
import { useEffect } from "react";
import { openCaseFromAddress } from "../../../src/lib/case-system/openCase";
import { changeQuestionOf, pageOneHref, pageTwoHref } from "../../../src/lib/case-system/flow/pageAddress";
import { OPENING_YOUR_CASE } from "../../../src/lib/case-system/copy/flowCopy";

export function SmallClaimsFlow() {
  useEffect(() => {
    const address = new URL(window.location.href);
    const open = openCaseFromAddress(address.searchParams);
    const at = { caseId: open.caseId ?? null, flowId: open.intake ?? null };
    const step = address.searchParams.get("step");
    // The case page's "Change" for a party (?change=otherParty) lands on that party's box, never the top of page 1 (owner, round
    // of 18 Dec 2026, E2).
    window.location.replace(step === "review" || step === "forms" ? pageTwoHref(at) : pageOneHref(at, changeQuestionOf(address.searchParams.get("change"))));
  }, []);
  return <div data-testid="sc-flow-moving" role="status" className="mx-auto max-w-3xl px-6 py-6 text-sm text-[#4d675f]">{OPENING_YOUR_CASE}</div>;
}
