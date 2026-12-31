"use client";

import type { CaseRecord as FactRecord } from "@/src/lib/case-system/caseRecord";
import { createContext, useContext } from "react";

import type { CasePosition } from "@/src/lib/case-system/casePosition";
import type { CaseCheck, CaseCheckFix } from "@/src/lib/case-system/caseReview/caseCheck";
import { isGeneratedTitle } from "@/src/lib/case-system/caseTitle";
import { caseTitleOf } from "@/src/lib/case-system/caseFile/caseTitleOf";
import { caseFileOfMaster, otherPartyHeldOfMaster } from "@/src/lib/case-system/caseFile/caseFileOfMaster";
import { storyLines } from "@/src/lib/case-system/caseFile/storyLines";
import { respondingFromRecord } from "@/src/lib/case-system/caseFile/caseFile";

/** The case row the case page loads once and every section reads. */
export type CaseRecord = {
  id: string;
  title: string | null;
  court_path: string | null;
  status: string | null;
  current_stage: string | null;
  created_at: string | null;
  updated_at: string | null;
  master_result: Record<string, unknown> | null;
};

export type CaseHome = {
  caseRecord: CaseRecord;
  position: CasePosition;
  /** "small-claims" | "civil" | "family", or null for a case with no court yet. */
  courtPath: "small-claims" | "civil" | "family" | null;
  /** Whether the user is on the responding side, from their own answers. */
  responding: boolean;
  /**
   * Everything the person has told us, read once (caseRecord.ts, master plan
   * Phase 1). Pages read facts from here rather than from master_result.
   */
  record: FactRecord;
  /** The step the person chose, or the one their confirmed stage points to; "" when neither. */
  stepId: string;
  reload: () => Promise<void>;
};

export const CaseHomeContext = createContext<CaseHome | null>(null);

/**
 * The case check, read once by the case layout for every case page (caseReview/caseCheck.ts caseCheckOf, through useCaseCheck):
 * the preparation bar at the top of each page, and the Overview's bar, "Still to do" and "Things to sort out", from one result.
 * null while it loads or when it could not run.
 */
export const CaseCheckContext = createContext<{ check: CaseCheck | null; checkForms: string[]; fixHref: (fix: CaseCheckFix) => string | null; refresh?: () => void } | null>(null);

export function useCaseHome(): CaseHome {
  const value = useContext(CaseHomeContext);
  if (!value) throw new Error("useCaseHome must be used inside the case page layout.");
  return value;
}

export async function authHeaders(): Promise<Record<string, string> | null> {
  const { supabase } = await import("@/src/lib/supabase/client");
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session?.access_token
    ? { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` }
    : null;
}

export const COURT_LABELS: Record<string, string> = {
  "small-claims": "Ontario Small Claims Court",
  civil: "Ontario Superior Court of Justice (civil)",
  // Not "family court": the Family Court is one branch that sits only in some
  // places (FLR r. 1 (3)); a Sudbury case is not in it (page review, 2026-10-06).
  family: "Ontario family case",
};

export function caseTitle(record: CaseRecord): string {
  const title = (record.title || "").trim();
  if (!isGeneratedTitle(title)) return title;
  // A list of cases (the dashboard) loads no case file: it reads the title the one writer saved when the other party was
  // (factRecord.ts applyFactWrites). A page with the whole case reads the case file below, as before.
  const master = (record.master_result ?? {}) as Record<string, unknown>;
  // (The dashboard's slim record carries a few checkpoint ids, never its sections: that is what "no case file" means.)
  const sections = (master.intakeCheckpoint as Record<string, unknown> | undefined)?.sections;
  const loaded = Boolean(sections && typeof sections === "object" && Object.keys(sections).length);
  if (!loaded && typeof master.caseTitle === "string" && master.caseTitle.trim()) return master.caseTitle.trim();
  // Who the case is with, from the case file (the "The other party" line), else the saved copy of the answers: after a
  // restart the copy had no name while the case file did, and the heading went back to "Small Claims case" (F15).
  // Every other party (the owner, 27 Dec 2026, night, item 3: "Your case with TEST Mike Doyle and TEST Brightline Renovations",
  // everywhere the title appears), by the one rule (caseTitle.ts titleNamesOf).
  const owner = otherPartyHeldOfMaster(record.master_result, record.court_path);
  if (owner.names.length && !owner.settled) return caseTitleOf(owner, record.court_path);
  // None held: the other party the story names, the same line "What we have so far" shows (storyLines.ts; Chrome
  // milestone test of #550, S6: "Small Claims case" when the story said who was suing). Never a witness.
  // Small Claims names only a party the record holds, by name (3 Dec 2026, review cause B2: "Your ex" for Sam Testlender).
  if (record.court_path === "small-claims") return caseTitleOf(owner, record.court_path);
  const file = caseFileOfMaster(record.master_result, record.court_path);
  const told = storyLines(file.storyText ?? "", file, respondingFromRecord(file)).find((line) => line.fact === "otherParty")?.value ?? "";
  return caseTitleOf(owner, record.court_path, told.replace(/^The /, "the "));
}

/**
 * The builder for this case, under its own court. A case whose court is not one
 * the builder knows gets its own page instead: a builder address with no court
 * used to open under Family (never a default court, 30 Oct; test:open-case).
 */
export function builderHref(record: Pick<CaseRecord, "id" | "court_path">, options: { startNextStep?: boolean; openReview?: boolean } = {}): string {
  const court = record.court_path;
  if (court !== "small-claims" && court !== "family" && court !== "civil") return `/cases/${encodeURIComponent(record.id)}`;
  const params = new URLSearchParams({ caseId: record.id, path: court });
  // The case page's "Show my next step" / "Update my next steps": the builder's overview (?step=results), where the step is
  // started once (IntakeReviewPanel, ?next=start) from the route the answers came from, never by opening that route
  // (Chrome check of #544, 6 Nov, F6: both opened the whole form, the route last used).
  if (options.startNextStep) { params.set("step", "results"); params.set("next", "start"); }
  // The case page’s "Review and confirm": the builder opens the review once (IntakeReviewPanel, ?review=open).
  if (options.openReview) params.set("review", "open");
  return `/builder?${params.toString()}`;
}

