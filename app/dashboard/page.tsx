"use client";

/**
 * My cases: every case the signed-in user has, newest first, each opening its
 * case page (/cases/[id]), or resuming its unfinished intake.
 *
 * Rewritten 2026-10-04. The old dashboard graded cases: it created each new
 * case with a starter record carrying a readiness score of 0 and a
 * "medium"-severity risk, counted cases by "outstanding items", showed a
 * completeness bar and workflow chips marked ready/needed, and picked each
 * case's "next action" from a ladder that sent users to review "critical
 * risks" and "credibility" (CLAUDE.md section 3). It also linked into pages
 * that no longer exist. A case now shows what the user confirmed — where it
 * is — and opens the case page, which shows the next step.
 *
 * The builder saves unfinished intake before AI runs. Those records resume
 * intake; completed cases retain their existing case-page destination.
 */

import { formatMomentForPerson } from "@/src/lib/case-system/dates";
import Link from "next/link";
import { caseGuidanceReady } from "@/src/lib/case-system/intakeReview";
import { stepFromRecordOnly } from "@/src/lib/case-system/flow/stepFromRecord";
import { DASHBOARD_LOAD_FAILED, QUESTIONS_NOT_FINISHED_HEADING } from "@/src/lib/case-system/copy/flowCopy";
import { dashboardRecordOf } from "./dashboardCases";

/** What My cases reads of each case: only the parts the cards show, the whole intake checkpoint among them (dashboardCases.ts). */
/** How long the dashboard waits for the person's cases before it says they could not be loaded (reg6 R68). */
const DASHBOARD_LOAD_LIMIT_MS = 20_000;
const DASHBOARD_CASE_COLUMNS = "id,title,court_path,status,current_stage,created_at,updated_at,position:master_result->position,drafts:master_result->drafts,caseTitle:master_result->>caseTitle,lifecycleStage:master_result->>lifecycleStage,workflowStatus:master_result->workflowStatus,guidanceInputRevision:master_result->>guidanceInputRevision,guidanceFactsRevision:master_result->>guidanceFactsRevision,intakeCheckpoint:master_result->intakeCheckpoint";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { supabase } from "../../src/lib/supabase/client";
import { onAuthChange } from "../../src/lib/supabase/authChange";
import { resetIntakeInBrowser } from "../../src/lib/case-system/storage/resetIntake";
import { readCasePosition, settledStage } from "../../src/lib/case-system/casePosition";
import { readCaseDrafts } from "../../src/lib/case-system/drafts/caseDrafts";
import { getStageLabel } from "../builder/_components/builderTypes";
import { caseStageWords, stepOfCase } from "@/src/lib/case-system/caseStep";
import { caseIfRightDeadline } from "@/src/lib/case-system/caseFile/stepDeadlines";
import IfRightDeadlineLine from "@/app/_components/IfRightDeadline";
import { CountedDeadline } from "@/app/_components/CountedFrom";
import type { StagePathway } from "@/src/lib/case-system/stage-map/stageMap";
import { COURT_LABELS, caseTitle, type CaseRecord } from "../cases/_components/CaseHomeContext";
import { nextCountedDate, ontarioToday, reminderLine, type CountedDateReminder } from "../../src/lib/case-workspace/upcomingDeadline";
import type { TimelineItem } from "../../src/lib/case-workspace/timeline";
import { WorkingButton } from "../_components/Working";

/** The most cases whose counted dates are fetched for the cards; the rest show none. */
const REMINDER_CASES = 10;

/**
 * Each case's nearest counted date, from the same Timeline view the case
 * shows (master plan 6D, in-app reminders). A case that fails to load simply
 * shows no line: a reminder is a convenience, never a gate.
 */
async function loadReminders(records: CaseRecord[]): Promise<Record<string, CountedDateReminder>> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.access_token) return {};
  const headers = { Authorization: `Bearer ${session.access_token}` };
  const today = ontarioToday();
  const withStep = records.filter((record) => settledStage(readCasePosition(record.master_result, record.court_path))).slice(0, REMINDER_CASES);
  const entries = await Promise.all(
    withStep.map(async (record) => {
      try {
        const response = await fetch(`/api/workspace/organisation?caseId=${encodeURIComponent(record.id)}&view=timeline`, { headers });
        if (!response.ok) return null;
        const payload = (await response.json()) as { success?: boolean; items?: TimelineItem[] };
        const reminder = payload.success && Array.isArray(payload.items) ? nextCountedDate(payload.items, today) : null;
        return reminder ? ([record.id, reminder] as const) : null;
      } catch {
        return null;
      }
    }),
  );
  return Object.fromEntries(entries.filter((entry): entry is readonly [string, CountedDateReminder] => Boolean(entry)));
}

const START_OPTIONS = [
  {
    path: "small-claims",
    title: "Small Claims Court",
    description: "Money owed, damaged property, unpaid work, deposits and other claims up to the Small Claims limit.",
  },
  {
    path: "family",
    title: "Family court",
    description: "Parenting time, decision-making, child and spousal support, property and other family matters.",
  },
  {
    path: "civil",
    title: "Superior Court (civil)",
    description: "Larger civil claims and the matters that go to the Superior Court of Justice.",
  },
] as const;

function stageLine(record: CaseRecord): string {
  // The step picked, by its own title, else the confirmed stage (conference audit, 2026-10-26).
  const words = caseStageWords(record.master_result, record.court_path as StagePathway | null);
  if (words) return `Court stage: ${words}`;
  const position = readCasePosition(record.master_result, record.court_path);
  const stage = settledStage(position);
  if (stage) {
    return `Court stage: ${getStageLabel(stage) || "confirmed"}`;
  }
  // The court stage, not the intake: "Where the case is" read as the intake not
  // being confirmed right after confirming it (re-test 2026-10-18).
  return "Court stage: not confirmed yet";
}

function CaseCard({ record, highlighted, reminder }: { record: CaseRecord; highlighted?: boolean; reminder?: CountedDateReminder }) {
  const drafts = readCaseDrafts(record.master_result).length;
  return (
    <Link
      href={!caseGuidanceReady(record.master_result, record.court_path, record.id) && record.court_path
        ? `/builder?path=${encodeURIComponent(record.court_path)}&caseId=${encodeURIComponent(record.id)}`
        : `/cases/${encodeURIComponent(record.id)}`}
      data-testid="dashboard-case"
      className={`block rounded-3xl border bg-white p-6 shadow-sm transition hover:border-[#2f7d67] hover:shadow-md ${
        highlighted ? "border-[#2f7d67]" : "border-[#d8e6df]"
      }`}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-[#2f7d67]">
        {(record.court_path && COURT_LABELS[record.court_path]) || "Court not chosen yet"}
      </p>
      <h3 className="mt-1 text-xl font-bold text-[#10231f]">{caseTitle(record)}</h3>
      <p className="mt-2 text-sm text-[#24463d]">{caseGuidanceReady(record.master_result, record.court_path, record.id) ? stageLine(record) : stepFromRecordOnly(record.court_path) ? QUESTIONS_NOT_FINISHED_HEADING : "Complete initial intake and review"}</p>
      {reminder && (caseGuidanceReady(record.master_result, record.court_path, record.id) || reminder.passed || reminder.daysAway <= 7) ? (
        // The one deadline line, with its "Counted from" line (site owner, 31 Dec 2026).
        <CountedDeadline
          as="p"
          testId="dashboard-reminder"
          date={reminder.date}
          found={reminder.countedFrom}
          className={`mt-3 rounded-2xl px-3 py-2 text-sm ${
            reminder.passed || reminder.daysAway <= 7 ? "bg-[#fdf3e3] text-[#7a5418]" : "bg-[#e8f6f4] text-[#1c5c55]"
          }`}
        >
          {!caseGuidanceReady(record.master_result, record.court_path, record.id) && "Urgent procedural warning — previously recorded date; verify it: "}{reminderLine(reminder)}
        </CountedDeadline>
      ) : caseGuidanceReady(record.master_result, record.court_path, record.id) ? (
        // A day the story writes outright, not yet confirmed: the deadline it would give, as conditional (site owner, 9 Dec
        // 2026, decision 1 after #715). The card is itself a link, so the page name is not one here.
        <IfRightDeadlineLine
          found={caseIfRightDeadline(record.master_result, record.court_path, stepOfCase(record.master_result, record.court_path as StagePathway | null) || null)}
          href={null}
          className="mt-3 rounded-2xl bg-[#fdf3e3] px-3 py-2 text-sm text-[#7a5418]"
        />
      ) : null}
      <p className="mt-3 text-xs text-[#4f685f]">
        {record.updated_at ? `Updated ${formatMomentForPerson(record.updated_at)}` : ""}
        {drafts ? ` · ${drafts} draft${drafts === 1 ? "" : "s"}` : ""}
      </p>
      <span className="mt-4 inline-block text-sm font-semibold text-[#2f7d67]">Open case →</span>
    </Link>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [cases, setCases] = useState<CaseRecord[]>([]);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [leaving, setLeaving] = useState(false);
  const [reminders, setReminders] = useState<Record<string, CountedDateReminder>>({});
  const ownerRef = useRef<string | null>(null);
  const loadVersion = useRef(0);

  async function loadDashboard() {
    const version = ++loadVersion.current;
    setLoading(true);
    setError("");
    // Never held on "Loading your cases…" (reg6 R68, 31 Dec 2026: over a minute, L-1): past the limit the page says the cases
    // could not be loaded, in the words it always used; cards that arrive later still show, and the line goes.
    const limit = setTimeout(() => {
      if (version !== loadVersion.current) return;
      setError(DASHBOARD_LOAD_FAILED);
      setLoading(false);
    }, DASHBOARD_LOAD_LIMIT_MS);
    try {
      await loadCases(version);
    } finally {
      clearTimeout(limit);
    }
  }

  async function loadCases(version: number) {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (version !== loadVersion.current) return;
    ownerRef.current = user?.id ?? null;
    if (userError || !user) {
      router.push("/login?next=%2Fdashboard");
      return;
    }
    setEmail(user.email || "");
    const { data, error: loadError } = await supabase
      .from("cases")
      .select(DASHBOARD_CASE_COLUMNS)
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false });
    if (version !== loadVersion.current) return;
    if (loadError) {
      setError(DASHBOARD_LOAD_FAILED);
      setCases([]);
    } else {
      setError("");
      const records = ((data || []) as unknown as Record<string, unknown>[]).map((row) => dashboardRecordOf(row, DASHBOARD_CASE_COLUMNS));
      setCases(records);
      // After the cards show, not before: a slow count never holds up the page.
      void loadReminders(records).then(value => { if (version === loadVersion.current) setReminders(value); });
    }
    setLoading(false);
  }

  async function logout() {
    setLeaving(true);
    // Everything, not a hand-kept list: the registry drives it. AuthStorageGuard
    // also clears on SIGNED_OUT; clearing first means nothing survives even if
    // the sign-out request fails.
    resetIntakeInBrowser();
    // Navigates whatever the sign-out answers, so the button never stays on "Logging out…" (fresh review, 28 Oct).
    await supabase.auth.signOut().catch(() => {});
    router.push("/login");
  }

  useEffect(() => {
    void loadDashboard();
    const invalidateLoads = () => { loadVersion.current++; };
    const stopListening = onAuthChange((event, session) => {
      if (event === "INITIAL_SESSION" || ownerRef.current === (session?.user.id ?? null)) return;
      ownerRef.current = session?.user.id ?? null;
      loadVersion.current++;
      setCases([]); setReminders({});
      void loadDashboard();
    });
    return () => { invalidateLoads(); stopListening(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-[#4f685f]" aria-live="polite">
        Loading your cases…
      </main>
    );
  }

  const [latest, ...others] = cases;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 text-[#16302b] sm:px-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#10231f]">My cases</h1>
          {email ? <p className="mt-1 text-sm text-[#4f685f]">Signed in as {email}</p> : null}
        </div>
        <WorkingButton
          working={leaving}
          workingLabel="Logging out…"
          onClick={() => void logout()}
          className="rounded-full border border-[#d8e6df] bg-white px-4 py-2 text-sm font-semibold text-[#24463d]"
        >
          Log out
        </WorkingButton>
      </header>

      {error ? (
        <p role="alert" className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          {error}
        </p>
      ) : null}

      {/* At the top, not about 6,800px down below every case (L28). */}
      <section aria-labelledby="start-heading" className="mt-8" data-testid="dashboard-start">
        <h2 id="start-heading" className="text-lg font-bold text-[#10231f]">
          Start a new case
        </h2>
        <div className="mt-3 grid gap-4 md:grid-cols-3">
          {START_OPTIONS.map((option) => (
            <Link
              key={option.path}
              href={`/?path=${option.path}`}
              className="rounded-3xl border border-[#d8e6df] bg-white p-5 transition hover:border-[#2f7d67]"
            >
              <p className="font-bold text-[#10231f]">{option.title}</p>
              <p className="mt-1 text-sm text-[#4f685f]">{option.description}</p>
            </Link>
          ))}
        </div>
        <p className="mt-3 text-sm text-[#4f685f]">
          Not sure which court?{" "}
          <Link href="/" className="font-semibold text-[#2f7d67] underline">
            Find your court
          </Link>
        </p>
      </section>

      {latest ? (
        <section aria-labelledby="latest-heading" className="mt-8">
          <h2 id="latest-heading" className="text-lg font-bold text-[#10231f]">
            Pick up where you left off
          </h2>
          <div className="mt-3">
            <CaseCard record={latest} highlighted reminder={reminders[latest.id]} />
          </div>
        </section>
      ) : (
        <section className="mt-8 rounded-3xl border border-[#d8e6df] bg-white p-6">
          <h2 className="text-xl font-bold text-[#10231f]">You have no cases yet</h2>
          <p className="mt-2 text-sm text-[#4f685f]">
            Start with the court your matter is in. If you are not sure, the home page can help you find it.
          </p>
        </section>
      )}

      {others.length ? (
        // Older cases folded away, so the page leads with what to do now (L28).
        <details aria-labelledby="all-heading" className="mt-8" data-testid="dashboard-other-cases">
          <summary className="cursor-pointer">
            <h2 id="all-heading" className="inline text-lg font-bold text-[#10231f]">
              Your other cases ({others.length})
            </h2>
          </summary>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {others.map((record) => (
              <CaseCard key={record.id} record={record} reminder={reminders[record.id]} />
            ))}
          </div>
        </details>
      ) : null}

    </main>
  );
}
