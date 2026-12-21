"use client";

/**
 * The case check for a page that shows it without a button (the Forms tab's "Missing information" and "To check before
 * filing"; BIG TEST 1, item 3): the review route's check alone (app/api/case/review/route.ts with checkOnly: no model call;
 * caseReview/caseCheck.ts caseCheckOf, the one owner "Check my case file" shows too). null while it loads or when it could not run.
 */
import { useEffect, useState } from "react";
import { supabase } from "../../src/lib/supabase/client";
import type { CaseCheck, CaseCheckFix } from "../../src/lib/case-system/caseReview/caseCheck";
import type { AddPlace } from "../../src/lib/case-system/forms/formMap";
import { CASE_CHECK_WORDS } from "../../src/lib/case-system/copy/caseWords";
import { addWords } from "./FilledForm";

/** `refresh`: read the check again when it changes (the case layout's: the page shown and the case's last save). */
export function useCaseCheck(caseId: string | null | undefined, formNumbers: readonly string[], refresh = ""): CaseCheck | null {
  const [check, setCheck] = useState<CaseCheck | null>(null);
  const forms = formNumbers.join(",");
  useEffect(() => {
    if (!caseId) return;
    let live = true;
    void (async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const response = await fetch("/api/case/review", {
          method: "POST",
          headers: { "Content-Type": "application/json", ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}) },
          body: JSON.stringify({ caseId, forms: forms ? forms.split(",") : [], checkOnly: true }),
        });
        const json = (await response.json().catch(() => null)) as { ok?: boolean; check?: CaseCheck } | null;
        if (live) setCheck(response.ok && json?.ok && json.check ? json.check : null);
      } catch {
        if (live) setCheck(null);
      }
    })();
    return () => { live = false; };
  }, [caseId, forms, refresh]);
  return check;
}

/**
 * Where an item of the check is fixed, the same on every page that shows it: a form box at its own place on the builder
 * (FillFromCase.tsx addHref: the parties, the amount or the story), a document on the Documents tab, the recorded events on the
 * Timeline, a fact at its own Change.
 */
export function caseCheckHref(fix: CaseCheckFix, caseId: string, review: string, addHref: ((place: AddPlace, fact: string) => string) | null): string | null {
  if (fix.place === "documents") return `/cases/${encodeURIComponent(caseId)}/documents`;
  if (fix.place === "timeline") return `/cases/${encodeURIComponent(caseId)}/timeline`;
  if (fix.place === "fact") return `${review}&change=${fix.fact}`;
  if (fix.place === "review") return review;
  return addHref ? addHref(fix.place, fix.fact) : null;
}

/** The link's words: a form box's own "Add it" words (FilledForm.tsx addWords), or the check's own. */
export function caseCheckFixWords(fix: CaseCheckFix): string {
  return fix.place === "documents" ? CASE_CHECK_WORDS.fixDocuments : fix.place === "timeline" ? CASE_CHECK_WORDS.fixTimeline : fix.place === "fact" ? CASE_CHECK_WORDS.fixFact : fix.place === "review" ? CASE_CHECK_WORDS.fixReview : addWords(fix.place, fix.fact);
}
