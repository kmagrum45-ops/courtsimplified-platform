/**
 * WHICH FORM A CASE PAGE OFFERS FILLED FROM THE CASE (round of 10 Dec 2026, Part 4.2): the one rule behind every "Fill in
 * Form N from my case" button (app/_components/FillFromCase.tsx).
 *
 *   - a form the site has a map for, for the side that files it (filledFormFor; the person being sued is never offered the
 *     Plaintiff's Claim, round 20, fact "form");
 *   - the Defendant's Claim (Form 10A) only once the person said they have that claim (ownClaimOf; the owner's 28 Nov rule,
 *     page 2 asks it once).
 *
 * States no law. No model. Checked by test:filled-form-reachable and test:form-one-owner.
 */
import { bringsTheCase } from "../caseFile/caseFile";
import { ownClaimOf } from "../results/scResults";
import type { FormContext, FormMapDefinition } from "./formMap";
import { filledFormFor } from "./maps";

export function fillableMap(ctx: FormContext | null | undefined, court: string, number: string): FormMapDefinition | null {
  if (!ctx) return null;
  const map = filledFormFor(court, number, ctx.sideKnown ? bringsTheCase(ctx.file) : null);
  if (!map) return null;
  if (map.id === "small-claims/10A" && ownClaimOf(ctx.file) !== "yes") return null;
  return map;
}
