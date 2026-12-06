"use client";

/**
 * "WHICH SIDE ARE YOU ON?" -- THE ONE PROMPT WHEN THE SIDE IS NOT KNOWN (site owner, 6 Dec 2026, round 11).
 *
 * A filled form, the generated PDF and the Parties step each put the person in the plaintiff's box when the side was not
 * known. They now stop and show this instead, with a link to the start question that asks the side. The words are in
 * flowCopy.ts (SIDE_NEEDED_FIRST, SIDE_NEEDED_LINK); they are the site's UI words and state no law.
 */
import { SIDE_NEEDED_FIRST, SIDE_NEEDED_LINK } from "../../src/lib/case-system/copy/flowCopy";

export default function SideNeeded({ href }: { href: string }) {
  return (
    <p data-testid="side-needed" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
      {SIDE_NEEDED_FIRST}{" "}
      <a data-testid="side-needed-link" href={href} className="font-semibold underline">{SIDE_NEEDED_LINK}</a>
    </p>
  );
}

/**
 * Where the start question that asks the side is changed or answered: the builder's start questions for this case
 * (`situation=change`, the same link the case page and the Forms tab give "Change" to).
 */
export function startQuestionHref(caseId: string | null | undefined, court: string | null | undefined): string {
  const params = new URLSearchParams();
  if (court === "small-claims" || court === "family" || court === "civil") params.set("path", court);
  if (caseId) params.set("caseId", caseId);
  params.set("situation", "change");
  return `/builder?${params.toString()}`;
}
