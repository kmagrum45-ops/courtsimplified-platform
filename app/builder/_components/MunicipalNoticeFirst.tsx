"use client";

import { useMemo } from "react";
import { useIntakeState } from "../../_components/IntakeRecovery";

import GetHelp from "../../_components/GetHelp";
import { officialUrl, sourceName, type RuleCitation } from "@/src/lib/case-system/stage-map/citations";
import type { CaseNotices } from "@/src/lib/content-library/nextStepPractical";
import { injuryDateWords, municipalNoticeFirst, noticeAnswerKey, showsFullNotice, turnsOnJudge, type NoticeAnswer } from "@/src/lib/content-library/municipalNoticeFirst";
import { SOURCE_SAVED_ON } from "@/src/lib/content-library/nextStepPractical";
import { IF_STORY_INJURY_DAY_RIGHT } from "@/src/lib/case-system/copy/flowCopy";
import { CountedDeadline } from "../../_components/CountedFrom";

/**
 * The 10-day notice to a municipality, shown in the intake BEFORE the
 * questions the law raises (round 4 review, 2026-10-14: a Toronto sidewalk
 * fall was asked about snow and ice under a law that does not apply to
 * Toronto, and never told the notice date had passed). Fixed words, built by
 * src/lib/content-library/municipalNoticeFirst.ts from the stage map's
 * deadline and the deadline engine; never model text. Shown only when the
 * case file's checked facts give the municipal notice (nextStepPractical.ts noticesOfFacts,
 * item B2 of 1 Jan 2027): `notices`. A screen that passes none (the old Civil
 * intake, which holds no case file) shows nothing.
 *
 * ASKED FIRST (CLAUDE.md s. 4; round 4 review, 2026-10-14). Whether the fall
 * was on a way the municipality keeps is read from the person's story by the
 * checked reading, and a reading can be wrong. So the box first asks, with the reason in one line;
 * the counted date, the bar and the exceptions show only after "Yes" or "Not
 * sure" (a missed notice can bar the claim, so an unsure person sees it too).
 * "No" folds it to one line with Change. A misreading costs one click, never
 * a wrong legal warning.
 */

export { noticeAnswerKey, showsFullNotice } from "@/src/lib/content-library/municipalNoticeFirst";
export type { NoticeAnswer } from "@/src/lib/content-library/municipalNoticeFirst";

function Rule({ rule }: { rule: RuleCitation }) {
  const saved = SOURCE_SAVED_ON[rule.sourceId];
  return (
    <span className="mt-1 block text-xs">
      <span className="italic">“{rule.quote}”</span>{" "}
      <a href={officialUrl(rule)} target="_blank" rel="noreferrer" className="underline">
        {sourceName(rule)}
      </a>
      , {rule.pinpoint}
      {saved ? ` · checked ${saved}` : ""}
    </span>
  );
}

export default function MunicipalNoticeFirst({ story, notices = null }: { story: string; city?: string; notices?: CaseNotices | null }) {
  const notice = useMemo(() => municipalNoticeFirst(notices, story), [notices, story]);
  const key = noticeAnswerKey(story);
  const [kept, setKept] = useIntakeState<{ key: string; answer: NoticeAnswer } | null>("urgent-warning", "municipalNotice", null);
  // Reuse the same owned case / exact-flow guest checkpoint as the intake.
  // A changed story cannot inherit the earlier warning answer.
  const answer = kept?.key === key ? kept.answer : null;
  const setAnswer = (next: NoticeAnswer) => {
    setKept({ key, answer: next });
  };
  if (!notice) return null;
  const passed = notice.counted?.passed ?? false;
  const who = notice.place === "toronto" ? "the City of Toronto" : "a municipality (a city, town, township or region)";
  if (!showsFullNotice(answer)) {
    if (answer === "no") {
      return (
        <section data-testid="municipal-notice-first" data-answer="no" className="rounded-xl border border-[#d9d2c3] px-4 py-2 text-sm text-[#4a463d]">
          You said it did not happen on a public sidewalk, road or bridge, so the 10-day notice to a municipality is not shown.{" "}
          <button type="button" className="underline" onClick={() => setAnswer(null)}>
            Change
          </button>
        </section>
      );
    }
    return (
      <section
        data-testid="municipal-notice-first"
        data-answer="unanswered"
        className="rounded-xl border border-[#f0c88a] bg-[#fffaf2] px-4 py-3 text-sm leading-6 text-[#5a3a0e]"
      >
        <h3 className="text-base font-semibold">
          {/* A question, not a fact of ours: no quote to show here (#469 re-test). */}
          Were you hurt on a public sidewalk, road or bridge that {who} looks after?
        </h3>
        <p className="mt-1">
          Why we ask: if it was, the law says a claim or action about the condition of the sidewalk, road or bridge cannot go ahead unless written notice is served on,
          or sent by registered mail to, the municipality's clerk within 10 days of the injury, with some exceptions. So this comes before anything else.
          <Rule rule={notice.rule} />
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" data-testid="municipal-notice-yes" className="rounded-lg border px-3 py-1 font-semibold" onClick={() => setAnswer("yes")}>
            Yes
          </button>
          <button type="button" data-testid="municipal-notice-no" className="rounded-lg border px-3 py-1" onClick={() => setAnswer("no")}>
            No, it happened somewhere else
          </button>
          <button type="button" data-testid="municipal-notice-not-sure" className="rounded-lg border px-3 py-1" onClick={() => setAnswer("not-sure")}>
            Not sure
          </button>
        </div>
      </section>
    );
  }
  return (
    <section
      data-testid="municipal-notice-first"
      data-answer={answer ?? "unanswered"}
      role={passed ? "alert" : undefined}
      className={`rounded-xl border px-4 py-3 text-sm leading-6 ${passed ? "border-[#e2a3a3] bg-[#fff5f5] text-[#5c1414]" : "border-[#f0c88a] bg-[#fffaf2] text-[#5a3a0e]"}`}
    >
      <h3 className="text-base font-semibold">{notice.heading}</h3>
      <p className="mt-1">
        {notice.ruleSay}
        <Rule rule={notice.rule} />
      </p>
      {notice.alsoToronto ? (
        <p className="mt-2">
          {notice.alsoToronto.say}
          <Rule rule={notice.alsoToronto.rule} />
        </p>
      ) : null}
      {notice.injury && notice.counted ? (
        <div data-testid="municipal-notice-first-date" className="mt-2">
          {/* Check 21 (site owner, 11 Dec 2026): the injury day is read from the story and not confirmed, so the count is said
              as conditional; the warning itself stays as urgent as before. */}
          <p data-testid="municipal-notice-if-right">{IF_STORY_INJURY_DAY_RIGHT(injuryDateWords(notice.injury), notice.injury.quote)}</p>
          {/* The one deadline line (site owner, 31 Dec 2026); its "counted from" is the if-right line above (the story's
              injury day, not confirmed), so the line is not drawn twice. */}
          <CountedDeadline as="p" testId="municipal-notice-deadline" date={notice.counted.date} lineOnCard className={`mt-1 font-semibold ${passed || notice.counted.urgent ? "text-[#8a1c1c]" : ""}`}>
            {notice.counted.statement}
            {notice.counted.passedLine ? ` ${notice.counted.passedLine}` : ""}
          </CountedDeadline>
          {notice.counted.cite ? <Rule rule={notice.counted.cite} /> : null}
          {notice.counted.barWarning ? <p className="mt-1 font-semibold">{notice.counted.barWarning}</p> : null}
        </div>
      ) : (
        <p className="mt-2">Give the date of the injury in your story and the last day will be counted for you.</p>
      )}
      {notice.notABar.length > 0 ? (
        <div className="mt-2">
          <p>The law itself says when missing the notice is not a bar:</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {notice.notABar.map((rule) => (
              <li key={rule.pinpoint}>
                <Rule rule={rule} />
                {/* Only under the rule that turns on what a judge finds (s. 42 (8), s. 44 (12)); the death rule applies by itself. */}
                {turnsOnJudge(rule) ? <span className="mt-1 block">{notice.judgeDecides}</span> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <GetHelp heading="Get help now about the notice date" why={notice.helpWhy} compact={!passed} />
      <p className="mt-2 text-xs">
        {answer === "not-sure" ? "Shown because you were not sure where it happened. " : "You said it happened on a public sidewalk, road or bridge. "}
        <button type="button" className="underline" onClick={() => setAnswer(null)}>
          Change
        </button>
      </p>
    </section>
  );
}
