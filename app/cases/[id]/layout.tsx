"use client";

/**
 * The case page: one home for a case after intake.
 *
 * WHY (2026-10-04). A case was spread over fourteen pages: three dashboards,
 * four package/export builders, link-only hub pages, and a timeline and a
 * documents workspace that almost nothing linked to. Several read browser
 * storage that nothing fills any more and could only ever show "no case
 * found". The site owner asked for it to be made right, not merely trimmed.
 *
 * This layout loads the case once, shows who and where it is, and gives each
 * part of the work its own section with its own URL, so a deep link, the back
 * button and a bookmark all land where the user was:
 *
 *   /cases/[id]            Overview: where the case is, the next step, dates
 *   /cases/[id]/timeline   What happened, what the user recorded, deadlines
 *   /cases/[id]/documents  Upload, check and date documents; communications
 *   /cases/[id]/forms      Official forms, and which apply to this case
 *   /cases/[id]/drafts     The user's own working drafts, saved on the case
 *   /cases/[id]/case-file  The whole case on one page, to print or save as PDF
 *
 * Nothing on these pages grades the case (CLAUDE.md section 3), and every
 * stage or date shown is one the user confirmed (section 4).
 */

import { formatMomentForPerson } from "@/src/lib/case-system/dates";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import GetHelp from "../../_components/GetHelp";
import NoticeGate from "../../_components/NoticeGate";
import LegalInformationNotice from "../../_components/LegalInformationNotice";
import { loadOwnedCase } from "@/src/lib/case-system/loadCase";
import type { StoredCaseData } from "../../builder/_components/builderTypes";
import { courtPathAsPathway, readCasePosition } from "@/src/lib/case-system/casePosition";
import { stepOfCase } from "@/src/lib/case-system/caseStep";
import { readCaseRecord } from "@/src/lib/case-system/caseRecord";
import { bringsTheCase, respondsToTheCase } from "@/src/lib/case-system/caseFile/caseFile";
import { caseFileOfMaster } from "@/src/lib/case-system/caseFile/caseFileOfMaster";
import { sideLabelOf } from "@/src/lib/case-system/caseFile/side";
import { NOW_LEAD, NOW_TAIL, sideOf, situationLine, situationLineParts, situationOfCase } from "@/src/lib/case-system/situation/situation";
import { caseGuidanceReady, confirmedIntakeRevision, guidanceNeedsUpdate, savedCaseChangedAfterConfirm } from "@/src/lib/case-system/intakeReview";
import { shownCaseFileOfMaster } from "@/src/lib/case-system/flow/flowCaseFile";
import CaseFilePanel from "../_components/CaseFilePanel";
import { caseIfRightDeadline, caseStageLine } from "@/src/lib/case-system/caseFile/stepDeadlines";
import { togetherHref } from "@/src/lib/case-system/flow/pageAddress";
import IfRightDeadlineLine from "@/app/_components/IfRightDeadline";
import { stepFromRecordOnly } from "@/src/lib/case-system/flow/stepFromRecord";
import { CASE_NEXT_STEP_READY, CONTINUE_QUESTIONS, QUESTIONS_NOT_FINISHED, QUESTIONS_NOT_FINISHED_HEADING } from "@/src/lib/case-system/copy/flowCopy";
import SafetyHalt from "@/app/_components/SafetyHalt";
import { caseHalted } from "@/src/lib/case-system/intake/dangerWords";
import {
  CaseHomeContext,
  CaseCheckContext,
  COURT_LABELS,
  builderHref,
  caseTitle,
  type CaseHome,
  type CaseRecord,
} from "../_components/CaseHomeContext";
import { DraftWaitingContext, FillFromCaseContext, useCaseFill } from "../../_components/FillFromCase";
import { casePracticalOf } from "../_components/casePractical";
import { caseCheckHref, useCaseCheck } from "@/app/_components/useCaseCheck";
import PreparationBar from "@/app/_components/PreparationBar";
import type { CaseCheckFix } from "@/src/lib/case-system/caseReview/caseCheck";

const SECTIONS = [
  { href: "", label: "Overview" },
  { href: "/timeline", label: "Timeline" },
  { href: "/documents", label: "Documents" },
  { href: "/forms", label: "Forms" },
  { href: "/drafts", label: "Drafts" },
  { href: "/case-file", label: "Case file" },
] as const;

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};

/**
 * The "Before you start" notice first, when this person has no recorded acceptance (an older saved case, a new device):
 * every section here can start work (the next-step answer, the law explanation, the case review, decision help, the
 * timeline's event reading, form generation, the wording tidy-up), so nothing of the case is drawn before it is accepted
 * (site owner, 16 Nov 2026; NoticeGate.tsx).
 */
export default function CaseLayout({ children }: { children: React.ReactNode }) {
  return <NoticeGate><CaseLayoutBody>{children}</CaseLayoutBody></NoticeGate>;
}

function CaseLayoutBody({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();
  const caseId = typeof params.id === "string" ? params.id : Array.isArray(params.id) ? params.id[0] : "";

  const [caseRecord, setCaseRecord] = useState<CaseRecord | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing" | "failed">("loading");
  const [loadError, setLoadError] = useState("");
  const ownerRef = useRef<string | null>(null);
  const loadVersion = useRef(0);

  const loadOnce = useCallback(async () => {
    const version = ++loadVersion.current;
    const { supabase } = await import("@/src/lib/supabase/client");
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (version !== loadVersion.current) return;
    ownerRef.current = user?.id ?? null;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(`/cases/${caseId}`)}`);
      return;
    }
    // The one loader (loadCase.ts): it waits for this case's saves still on their way, reads by id and owner, and tries a
    // failed read twice more before saying so; page 1, page 2 and the builder read the case the same way.
    const { data, error } = await loadOwnedCase<CaseRecord>(supabase, caseId, user.id, { columns: "id,title,court_path,status,current_stage,created_at,updated_at,master_result" });
    if (version !== loadVersion.current) return;
    if (error) {
      setLoadError(error.message);
      setState("failed");
      return;
    }
    if (!data) {
      setState("missing");
      return;
    }
    setCaseRecord(data as CaseRecord);
    setState("ready");
  }, [caseId, router]);

  /*
   * ONE READ OF THE CASE AT A TIME (2026-10-14, run 38525903567: GET
   * /rest/v1/cases 500 57014 while the case page opened). The whole case is
   * read here, and the page asked for it again from several places at once:
   * the first open, the look-again 2.5 seconds later, and once after every
   * save of the deadline box. A reload asked for while a read is going does
   * not start a second one beside it: it runs once more after it, however
   * many were asked for, so the newest save is still read.
   */
  const loadingRef = useRef<Promise<void> | null>(null);
  const againRef = useRef(false);
  const load = useCallback((): Promise<void> => {
    if (loadingRef.current) {
      againRef.current = true;
      return loadingRef.current;
    }
    const run = (async () => {
      try {
        do {
          againRef.current = false;
          await loadOnce();
        } while (againRef.current);
      } finally {
        loadingRef.current = null;
      }
    })();
    loadingRef.current = run;
    return run;
  }, [loadOnce]);

  useEffect(() => {
    if (caseId) void load();
  }, [caseId, load]);

  useEffect(() => {
    let active = true;
    let unsubscribe = () => {};
    const invalidateLoads = () => { loadVersion.current++; };
    void import("@/src/lib/supabase/client").then(({ supabase }) => {
      if (!active) return;
      const { data } = supabase.auth.onAuthStateChange((event, session) => {
        if (event === "INITIAL_SESSION" || ownerRef.current === (session?.user.id ?? null)) return;
        ownerRef.current = session?.user.id ?? null;
        loadVersion.current++;
        setCaseRecord(null); setState("loading");
        void load();
      });
      unsubscribe = () => data.subscription.unsubscribe();
    });
    return () => { active = false; invalidateLoads(); unsubscribe(); };
  }, [load]);

  const home = useMemo<CaseHome | null>(() => {
    if (!caseRecord) return null;
    const master = asRecord(caseRecord.master_result);
    const position = readCasePosition(master, caseRecord.court_path);
    const courtPath = courtPathAsPathway(caseRecord.court_path);
    // The side: the case file's, the one owner (caseFile/side.ts).
    const responding = respondsToTheCase(caseFileOfMaster(master, caseRecord.court_path));
    return {
      caseRecord,
      position,
      courtPath,
      responding,
      record: readCaseRecord(master, caseRecord.court_path),
      // The step the Overview's card opens on, worked out the card's way
      // (caseStep.ts): a notice step first where the card puts it first
      // (walkthrough 2026-10-13, R5: the Case file named the court-starting
      // step while the Overview counted the notice step's deadlines).
      stepId: stepOfCase(master, courtPath),
      reload: load,
    };
  }, [caseRecord, load]);
  // The case every tab fills forms from, read once (FillFromCase.tsx useCaseFill; round of 10 Dec 2026, Part 4.2): the step card's
  // "Fill in Form N from my case" on the Overview and the Forms tab.
  // `load` reads the case again after a save made on a filled form (the drafted reasons, ReasonsDraft.tsx).
  const fill = useCaseFill(caseRecord?.id, caseRecord?.master_result, caseRecord?.court_path, caseRecord ? builderHref(caseRecord, { openReview: true }) : "", load);
  // Whether a drafted reason waits to be chosen (FillFromCase.tsx DraftWaitingContext; the owner's decision 1 on #946).
  const [draftWaiting, setDraftWaiting] = useState(false);
  const waiting = useMemo(() => ({ waiting: draftWaiting, setWaiting: setDraftWaiting }), [draftWaiting]);
  // The case check, read once for every case page (BIG TEST 1 item 9, the preparation bar; site owner, 20 Dec 2026): the step's
  // forms the Forms tab fills (casePractical.ts), read again when the page shown or the case's last save changes.
  // Worked out as the case home is above (the side, the step), from the case row.
  const checkForms = useMemo(() => {
    if (!caseRecord) return [];
    const master = asRecord(caseRecord.master_result);
    const courtPath = courtPathAsPathway(caseRecord.court_path);
    const responding = respondsToTheCase(caseFileOfMaster(master, caseRecord.court_path));
    const stepId = stepOfCase(master, courtPath);
    // The current step's forms in the case's own court only (site owner, 22 Dec 2026, item 9: "count only what applies to the
    // person's CURRENT step and side"): a step that names the other court's form ("civil:14A" beside Form 7A) never has that
    // form's boxes counted under this court's form of the same number.
    return (casePracticalOf({ master, courtPath, stepId, city: readCaseRecord(master, caseRecord.court_path).city, responding }).practical?.forms ?? []).filter((form) => form.court === caseRecord.court_path).map((form) => form.number);
  }, [caseRecord]);
  // `checkRun`: "Check my case file" reads the check again, so "Things to sort out" shows the run's own (retest of test B, item 5).
  const [checkRun, setCheckRun] = useState(0);
  const check = useCaseCheck(caseRecord?.id, checkForms, `${pathname ?? ""}|${caseRecord?.updated_at ?? ""}|${checkRun}`);
  const caseCheck = useMemo(() => caseRecord ? { check, checkForms, fixHref: (fix: CaseCheckFix) => caseCheckHref(fix, caseRecord.id, builderHref(caseRecord, { openReview: true }), fill ? fill.addHref : null), refresh: () => setCheckRun((run) => run + 1) } : null, [caseRecord, check, checkForms, fill]);

  if (state === "loading" || caseRecord && caseRecord.id !== caseId) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-[#4f685f]" aria-live="polite">
        Opening your case…
      </main>
    );
  }

  if (state === "failed") {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <div className="rounded-3xl border border-[#d8e6df] bg-white p-8">
          <h1 className="text-2xl font-bold text-[#10231f]">Your case could not be loaded just now</h1>
          <p className="mt-3 text-[#4f685f]">Nothing has been lost. Please try again in a moment.</p>
          <p data-testid="case-load-error" className="mt-2 text-xs text-[#7a5418]">Details: {loadError.slice(0, 200)}</p>
          <button
            type="button"
            onClick={() => {
              setState("loading");
              void load();
            }}
            className="mt-6 inline-flex rounded-full bg-[#2f7d67] px-5 py-3 font-semibold text-white"
          >
            Try again
          </button>
          <GetHelp compact heading="Need help with your case in the meantime?" />
        </div>
      </main>
    );
  }

  if (state === "missing" || !home) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <div className="rounded-3xl border border-[#d8e6df] bg-white p-8">
          <h1 className="text-2xl font-bold text-[#10231f]">This case could not be opened</h1>
          <p className="mt-3 text-[#4f685f]">
            It may have been deleted, or it belongs to a different account. Your other cases are on your
            dashboard.
          </p>
          <Link href="/dashboard" className="mt-6 inline-flex rounded-full bg-[#2f7d67] px-5 py-3 font-semibold text-white">
            Go to my cases
          </Link>
          <GetHelp compact heading="Need help with your case?" />
        </div>
      </main>
    );
  }

  const base = `/cases/${encodeURIComponent(caseId)}`;
  const record = home.caseRecord;
  // A HALTED CASE SHOWS THE SAFETY PAGE FIRST, on every case page and tab (site owner, 8 Dec 2026, decisions 1 and 3): the
  // halt marker or a danger result (dangerWords.ts caseHalted) shows only the safety page; the routes refuse too.
  if (caseRecord && caseHalted(caseRecord.master_result)) return <SafetyHalt page />;
  if (caseRecord && !caseGuidanceReady(caseRecord.master_result, caseRecord.court_path, caseRecord.id)) return <main className="mx-auto max-w-3xl p-8" data-testid="case-intake-gate">{situationLine(situationOfCase(caseRecord.master_result), stepOfCase(caseRecord.master_result, courtPathAsPathway(caseRecord.court_path)) || null) ? <p data-testid="situation-line" className="mb-4 text-sm font-semibold text-[#16302b]">{situationLine(situationOfCase(caseRecord.master_result), stepOfCase(caseRecord.master_result, courtPathAsPathway(caseRecord.court_path)) || null)} · <Link data-testid="situation-change" href={`${builderHref(caseRecord)}${builderHref(caseRecord).includes("?") ? "&" : "?"}situation=change`} className="text-[#2f7d67] underline">Change</Link></p> : null}{/* Confirmed, with no next step made yet (the page stopped before it, #477 re-test case 11): said as it is, with the way on, never "review again". */}
    {/* Confirmed, but an answer was added after the next steps were made (D1 review): they are made again, nothing is confirmed again. */}
    {guidanceNeedsUpdate(caseRecord.master_result, caseRecord.court_path, caseRecord.id) ? <><h1 className="text-2xl font-bold">Your information is confirmed</h1><p data-testid="case-guidance-outdated" className="my-4">Your next steps were made before your latest answer. Update them so they include it; nothing needs to be confirmed again.</p><Link data-testid="case-update-next-steps" className="inline-flex rounded-full bg-[#2f7d67] px-5 py-3 font-semibold text-white" href={builderHref(caseRecord, { startNextStep: true })}>Update my next steps</Link>
    </> : confirmedIntakeRevision(caseRecord.master_result, caseRecord.court_path, caseRecord.id) ? <><h1 className="text-2xl font-bold">Your information is confirmed</h1>{stepFromRecordOnly(caseRecord.court_path) ? <p data-testid="case-confirmed-step-ready" className="my-4">{CASE_NEXT_STEP_READY}</p> : <p data-testid="case-confirmed-no-step" className="my-4">Your next step has not been shown yet. Open it from your confirmed information; nothing needs to be answered again.</p>}<Link data-testid="case-show-next-step" className="inline-flex rounded-full bg-[#2f7d67] px-5 py-3 font-semibold text-white" href={builderHref(caseRecord, { startNextStep: true })}>Show my next step</Link></> : stepFromRecordOnly(caseRecord.court_path) ? <>
      {/* Small Claims has no review to confirm again (round 0.3, 10 Dec 2026): page 1 is not finished, so it says so. */}
      <h1 className="text-2xl font-bold">{QUESTIONS_NOT_FINISHED_HEADING}</h1>
      <p data-testid="case-questions-not-finished" role="status" className="my-4">{QUESTIONS_NOT_FINISHED}</p>
      <Link data-testid="case-continue-questions" className="inline-flex rounded-full bg-[#2f7d67] px-5 py-3 font-semibold text-white" href={builderHref(caseRecord)}>{CONTINUE_QUESTIONS}</Link>
    </> : savedCaseChangedAfterConfirm(caseRecord.master_result, caseRecord.court_path, caseRecord.id) ? <>
      {/* Confirmed, then an answer changed (rule 6): said in the review's own words, with the case file as it is
          now, so the newest answer shows here at once, before confirming again (founder's Chrome check of #536, 1 Nov). */}
      <h1 className="text-2xl font-bold">Please review and confirm your information again</h1>
      <p data-testid="case-confirm-again" role="status" className="my-4 font-semibold text-[#8a4b12]">You changed an answer, so please review and confirm again.</p>
      <Link data-testid="case-review-again" className="inline-flex rounded-full bg-[#2f7d67] px-5 py-3 font-semibold text-white" href={builderHref(caseRecord, { openReview: true })}>Review and confirm</Link>
    </> : <><h1 className="text-2xl font-bold">Review your initial information before receiving case guidance</h1><p className="my-4">Your saved documents, evidence and other case information remain on this case. Complete the initial questions, review your answers and confirm them, then generate guidance for the current information. Older completion records do not establish this confirmation.</p><Link className="underline" href={builderHref(caseRecord)}>Continue this case’s intake and review</Link></>}
    {/* Every screen of this gate (next step not shown yet, next steps to update, confirm again, not confirmed yet) shows
        "What we have so far" and "Update your story", as the case page does (Chrome check of #544 on 99e2ec0, 7 Nov, F11:
        the "not shown yet" screen had neither, so the story could be edited only by typing the builder's address). */}
    <div className="mt-6"><Link data-testid="case-gate-update-story" href={builderHref(caseRecord)} className="inline-flex rounded-full border border-[#2f7d67] bg-white px-4 py-2 text-sm font-semibold text-[#2f7d67]">Update your story</Link></div>
      <div className="mt-6 text-left">
        <CaseFilePanel
          file={shownCaseFileOfMaster(caseRecord.master_result, caseRecord.court_path)}
          court={caseRecord.court_path}
          changeHref={builderHref(caseRecord)}
          situationHref={`${builderHref(caseRecord)}${builderHref(caseRecord).includes("?") ? "&" : "?"}situation=change`}
          stepHref={builderHref(caseRecord)}
          stageLine={(stepId) => caseStageLine(caseRecord.master_result, caseRecord.court_path, stepId)}
          step={stepOfCase(caseRecord.master_result, caseRecord.court_path as Parameters<typeof stepOfCase>[1]) || null}
        />
      </div>
    {/* No bare line of two links to the guides and the forms catalogue here (full review of 3 Dec 2026, I: a
        stray unstyled line under the case file); the site's header links to Guides and Forms on every page. */}
    <div className="mt-6"><GetHelp /></div><LegalInformationNotice /></main>;
  // Both sides are named, from the one rule (caseFile/side.ts) and the one set of words (parties.ts sideWordsOf): only the
  // responding side had a line, so applicant and plaintiff pages said nothing about the side (#470 re-test).
  const starting = !home.responding && bringsTheCase(caseFileOfMaster(asRecord(record.master_result), record.court_path));
  // The words are the one function's (sideWords.ts sideLabelOf), the same as the case page, the overview and the forms.
  const side = home.courtPath ? sideLabelOf(home.responding ? "responding" : starting ? "bringing" : null, home.courtPath) || null : null;

  return (
    <CaseHomeContext.Provider value={home}>
      <main className="mx-auto w-full max-w-6xl px-4 py-8 text-[#16302b] sm:px-6">
        <header className="rounded-3xl border border-[#d8e6df] bg-white p-6 shadow-sm print:hidden">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold uppercase tracking-wide text-[#2f7d67]">
                {(record.court_path && COURT_LABELS[record.court_path]) || "Court not chosen yet"}
              </p>
              <h1 data-testid="case-home-title" className="mt-1 text-3xl font-bold text-[#10231f]">
                {caseTitle(record)}
              </h1>
              <p className="mt-2 text-sm text-[#4f685f]">
                {/* The person's own answers from before their story (situation.ts), with Change; the older side line only for a case saved before them. */}
                {situationLineParts(situationOfCase(record.master_result), stepOfCase(record.master_result, home.courtPath) || null)
                  ? <><span data-testid="side-line" data-fact="side" className="font-semibold text-[#16302b]">{sideLabelOf(sideOf(situationOfCase(record.master_result)), home.courtPath)}</span>{" · "}<span data-testid="situation-line" className="font-semibold text-[#16302b]">{situationLineParts(situationOfCase(record.master_result), stepOfCase(record.master_result, home.courtPath) || null)!.head}{stepOfCase(record.master_result, home.courtPath) ? <>{NOW_LEAD}<span data-fact="step">{caseStageLine(record.master_result, record.court_path, stepOfCase(record.master_result, home.courtPath)) ?? situationLineParts(situationOfCase(record.master_result), stepOfCase(record.master_result, home.courtPath) || null)!.step}</span>{NOW_TAIL}</> : null}</span>{" · "}<Link data-testid="situation-change" href={`${builderHref(record)}${builderHref(record).includes("?") ? "&" : "?"}situation=change`} className="font-semibold text-[#2f7d67] underline">Change</Link>{" · "}</>
                  : side ? <><span data-testid="side-line" data-fact="side">{side}</span>{" · "}</> : ""}
                {record.updated_at ? `Last updated ${formatMomentForPerson(record.updated_at)}` : ""}
              </p>
              {/* A day the story writes outright, not yet confirmed: the deadline it would give, as conditional (site owner, 9 Dec
                  2026, decision 1 after #715). Not on the Overview, whose step card says it, nor the case file page or the
                  Timeline, whose Deadlines say it (round of 10 Dec 2026, 1.1): once per screen. */}
              {pathname !== base && !pathname?.startsWith(`${base}/case-file`) && !pathname?.startsWith(`${base}/timeline`) ? (
                <IfRightDeadlineLine
                  found={caseIfRightDeadline(record.master_result, record.court_path, stepOfCase(record.master_result, home.courtPath) || null)}
                  href={togetherHref({ caseId: record.id, flowId: null }, record.court_path)}
                  className="mt-2 text-sm font-semibold text-[#8a4b12]"
                />
              ) : null}
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href={builderHref(record)}
                className="rounded-full border border-[#2f7d67] bg-white px-4 py-2 text-sm font-semibold text-[#2f7d67]"
              >
                Update your story
              </Link>
              <Link
                href="/dashboard"
                className="rounded-full border border-[#d8e6df] bg-[#f8fcfa] px-4 py-2 text-sm font-semibold text-[#24463d]"
              >
                All my cases
              </Link>
            </div>
          </div>

          {/* On a phone the names wrap onto a second line, never past the screen's edge (site owner, 9 Dec 2026, decision 4: "Forms"
              and "Drafts" were cut off on 224 phone pages when the row scrolled sideways). */}
          <nav aria-label="Case sections" className="-mb-2 mt-6">
            <ul className="flex flex-wrap gap-x-1 border-b border-[#e3efe9]">
              {SECTIONS.map((section) => {
                const href = `${base}${section.href}`;
                const active = section.href === "" ? pathname === base : pathname?.startsWith(href);
                return (
                  <li key={section.label}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      data-testid={`case-tab-${section.href.replace("/", "") || "overview"}`}
                      className={`inline-block whitespace-nowrap border-b-2 px-3 py-3 text-sm font-semibold transition sm:px-4 ${
                        active
                          ? "border-[#2f7d67] text-[#10231f]"
                          : "border-transparent text-[#4f685f] hover:border-[#bcd9cd] hover:text-[#10231f]"
                      }`}
                    >
                      {section.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          {/* The small copy of the preparation bar, at the top of every case page but the Overview, which shows it in full. */}
          {pathname !== base && caseCheck?.check ? <PreparationBar check={caseCheck.check} fixHref={caseCheck.fixHref} compact stillToDoHref={`${base}#still-to-do`} /> : null}
        </header>

        <CaseCheckContext.Provider value={caseCheck}>
          <FillFromCaseContext.Provider value={fill}>
            <DraftWaitingContext.Provider value={waiting}>
              <div className="mt-6">{children}</div>
            </DraftWaitingContext.Provider>
          </FillFromCaseContext.Provider>
        </CaseCheckContext.Provider>

        <div className="mt-10 print:hidden">
          <LegalInformationNotice />
        </div>
      </main>
    </CaseHomeContext.Provider>
  );
}
