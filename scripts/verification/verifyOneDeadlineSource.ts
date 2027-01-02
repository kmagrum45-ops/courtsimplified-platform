/**
 * THE CASE PAGE AND THE CASE FILE PAGE SHOW THE SAME DEADLINES, FROM ONE SOURCE (Chrome check of #544, 6 Nov 2026, F4).
 *
 * Chrome, Small Claims: the case page's next step said "Based on the date you gave us, the last day for this is Friday
 * 3 March 2028" and "Saved to your case"; the case file page said "Deadlines worked out from your dates: None yet". The
 * next-step card counts the step's deadlines from the case record's dates (the step page's dates, with the case file's
 * dates added: caseFile.ts withCaseFileDates, here the chat's "March 3, 2026"). The case file page listed only the
 * deadlines its timeline route had counted from saved events and dates, and the case page's "What we have so far" only
 * those counted from the step page's own dates: three counts, two of them empty.
 *
 * The rule checked (site owner, 6 Nov): both pages show the same deadlines from one source, stepDeadlines.ts
 * caseDeadlines, which counts as the card does (the step's own deadlines, computedDeadlinesFor) over the case record's
 * dates; how a deadline is worked out is not changed. Checked on a synthetic Small Claims case shaped like Chrome's, and
 * by reading the two pages: each draws its deadline list from caseDeadlines.
 *
 * Since the round of 10 Dec 2026, item 1.1 (site owner: "stepDeadlines.ts is the one owner, the organisation route's copy
 * is deleted, and a check fails if any page ... shows a different deadline value for the same case"): the Timeline's
 * Deadlines (caseTimelineDeadlines) give the same counted deadlines as caseDeadlines and the same "If … is right" deadline
 * as the header and dashboard (caseIfRightDeadline), for a confirmed date and for T1's unconfirmed story date; every list
 * goes through the card's one notice filter (a Toronto sidewalk fall); the organisation route counts nothing of its own;
 * and each page draws its deadline from stepDeadlines.ts.
 *
 * Since 1 Jan 2027 (R80, 4G): "Count my deadline" confirms the counted day, "Your last day is <date>", from the same list.
 *
 * WHAT FAILURE THIS CATCHES: one page showing a deadline and another saying there is none, or a different one, for the same
 * case (T1: the header said August 15, 2028; the Timeline "No deadlines can be worked out yet").
 *
 * Run: npm run test:one-deadline-source
 */
import { readdirSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CountedDeadline, countMyDeadlineHref, DATES_BOX_ID } from "../../app/_components/CountedFrom";
import { COUNT_MY_DEADLINE, YOUR_LAST_DAY } from "../../src/lib/case-system/copy/flowCopy";
import * as stepDeadlines from "../../src/lib/case-system/caseFile/stepDeadlines";
import { countedStepDeadlines } from "../../src/lib/case-system/caseFile/stepDeadlines";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};
const ID = "00000000-0000-4000-8000-000000000545";
// Chrome's case 1 in shape: starting, nothing filed; the chat answered when it happened; no step chosen, no step-page dates.
const master = {
  courtPath: "small-claims",
  position: { stepId: null, dateAnswers: {}, service: {}, confirmedStage: "starting-case", confirmedStageFrom: "answers" },
  intakeAnswers: [{ questionId: "sc-orient-when-happened", answerText: "March 3, 2026" }],
  intakeCheckpoint: {
    version: 1, flowId: ID, courtPath: "small-claims", revision: ID,
    sections: {
      story: { text: "Synthetic: I hired a deck builder in March 2026. They never finished the deck and kept the money I paid.", location: { province: "Ontario", city: "Kingston" } },
      situation: { record: { court: "small-claims", filed: "nothing", where: "starting", courtFrom: "choice" } },
      builder: { step: "guided" },
      guided: { facts: { timelineText: "March 3, 2026" }, earlierAnswers: [{ questionId: "sc-orient-when-happened", answerText: "March 3, 2026" }], answeredIds: ["sc-orient-when-happened"] },
    },
  },
};
const STEP = "plaintiff:claim-drafted-not-filed";

type CaseDeadlines = (master: unknown, courtPath: string, stepId: string | null) => { id: string; what: string; date: string; countedFrom?: unknown }[];
const caseDeadlines = (stepDeadlines as unknown as { caseDeadlines?: CaseDeadlines }).caseDeadlines;
// What the Overview and the case file page list (Part 3.7): the step's deadlines (caseDeadlines) and the own claim's, both
// from stepDeadlines.ts. The Forms page's step logic keeps caseDeadlines alone (another step's deadline never moves the step).
const caseDeadlinesShown = (stepDeadlines as unknown as { caseDeadlinesShown?: CaseDeadlines }).caseDeadlinesShown;
{
  const counted = caseDeadlines ? caseDeadlines(master, "small-claims", STEP) : null;
  check("F4: one source counts the step's deadline from the chat's date, as the next-step card does (3 March 2028)", Boolean(counted?.some((item) => item.date === "2028-03-03")), JSON.stringify(counted));
  check("the count is the card's own (countedStepDeadlines over the same dates); nothing worked out differently (its Counted from line aside, section 4D)", JSON.stringify(counted?.map(({ countedFrom: _line, ...entry }) => entry)) === JSON.stringify(countedStepDeadlines(STEP, { "case-date-act-or-omission": "2026-03-03" })), JSON.stringify(counted));
  const none = caseDeadlines ? caseDeadlines({ ...master, intakeAnswers: [], intakeCheckpoint: { ...master.intakeCheckpoint, sections: { ...master.intakeCheckpoint.sections, guided: {} } } }, "small-claims", STEP) : null;
  check("no date given: no deadline", Array.isArray(none) && none.length === 0, JSON.stringify(none));
}
// Both pages draw their list from it.
const casePage = readFileSync("app/cases/[id]/page.tsx", "utf8");
// Since #682 the case page (and the Forms tab) draw "What we have so far" through CaseFactsPanel, which passes the deadlines.
const factsPanel = readFileSync("app/cases/_components/CaseFactsPanel.tsx", "utf8");
const caseFilePage = readFileSync("app/cases/[id]/case-file/page.tsx", "utf8");
check("the case page's \"What we have so far\" deadlines come from stepDeadlines.ts (caseDeadlinesShown)", /<CaseFactsPanel \/>/.test(casePage) && /deadlines=\{(?:printed \? \[\] : )?caseDeadlinesShown\(/.test(factsPanel));
check("the case file page's \"Deadlines worked out from your dates\" come from stepDeadlines.ts (caseDeadlinesShown)", /= caseDeadlinesShown\(/.test(caseFilePage) && /\{counted\.map\(/.test(caseFilePage));

// ROUND OF 10 DEC 2026, ITEM 1.1 (site owner, 10 Dec 2026): "stepDeadlines.ts is the one owner, the organisation route's
// copy is deleted, and a check fails if any page (Overview, case page, dashboard, Timeline Deadlines, Case file, Forms)
// shows a different deadline value for the same case." T1 (Hamilton used car): the header said "If August 15, 2026 is
// right, your deadline is August 15, 2028" while the Timeline's Deadlines said "No deadlines can be worked out yet": the
// Timeline's route counted on its own, with its own step, its own dates and no "If … is right" deadline.
type TimelineDeadlines = (master: unknown, courtPath: string, stepId: string | null, today?: string) => { computed: { deadlineId: string; date: string }[]; ifRight: unknown };
const caseTimelineDeadlines = (stepDeadlines as unknown as { caseTimelineDeadlines?: TimelineDeadlines }).caseTimelineDeadlines;
const TODAY = "2026-12-10";
const dated = (list: readonly { id?: string; deadlineId?: string; date: string }[] | null | undefined) => JSON.stringify((list ?? []).map((item) => `${item.id ?? item.deadlineId}=${item.date}`).sort());
// 1. The same values, each page's own function over the same cases: the counted deadlines (case page, Case file, Forms)
// and the "If … is right" deadline (the header on every tab, the dashboard, the Case file) are the Timeline's.
const T1_SENTENCE = "I bought a used 2017 Honda Civic from a guy named Jordan Pell on August 15 2026 for $9,800.";
const t1 = {
  ...master,
  intakeAnswers: [],
  intakeCheckpoint: {
    ...master.intakeCheckpoint,
    sections: {
      ...master.intakeCheckpoint.sections,
      story: { text: `${T1_SENTENCE} I want my $4,500.`, location: { province: "Ontario", city: "Hamilton" } },
      guided: {},
      builder: { step: "guided", initialAnswers: { "sc-orient-when-happened": "2026-08-15" }, storyHeld: { "sc-orient-when-happened": { value: "2026-08-15", quote: T1_SENTENCE } } },
    },
  },
};
const cases: [string, Record<string, unknown>][] = [
  ["a confirmed date (the chat's March 3, 2026)", master],
  ["T1, a story date not yet confirmed (August 15, 2026)", t1],
];
for (const [name, record] of cases) {
  const timeline = caseTimelineDeadlines ? caseTimelineDeadlines(record, "small-claims", STEP, TODAY) : null;
  const pages = caseDeadlinesShown?.(record, "small-claims", STEP);
  check(`1.1 ${name}: the Timeline's counted deadlines are the case page's, Case file's and Forms page's (caseDeadlinesShown)`, Boolean(timeline) && dated(timeline?.computed) === dated(pages), `timeline ${dated(timeline?.computed)} vs pages ${dated(pages)}`);
  const header = stepDeadlines.caseIfRightDeadline(record, "small-claims", STEP, TODAY);
  check(`1.1 ${name}: the Timeline's "If … is right" deadline is the header's and the dashboard's (caseIfRightDeadline)`, Boolean(timeline) && JSON.stringify(timeline?.ifRight ?? null) === JSON.stringify(header), `timeline ${JSON.stringify(timeline?.ifRight)} vs header ${JSON.stringify(header)}`);
}
// T1 gives a deadline to compare (two empty answers would agree on nothing), and counts none outright (check 21).
check("1.1 T1: the header's deadline is August 15, 2028, counted from the story's August 15, 2026", (stepDeadlines.caseIfRightDeadline(t1, "small-claims", STEP, TODAY) as { deadline?: string } | null)?.deadline === "2028-08-15", JSON.stringify(stepDeadlines.caseIfRightDeadline(t1, "small-claims", STEP, TODAY)));
check("1.1 T1: the unconfirmed story date counts no deadline outright, on any page", (caseDeadlines?.(t1, "small-claims", STEP) ?? [1]).length === 0 && (caseTimelineDeadlines?.(t1, "small-claims", STEP, TODAY).computed ?? [1]).length === 0);
// 2. One notice filter. The next-step card leaves out notices for other kinds of claim once one applies to the case
// (keptForNotices, 2026-10-13); the case page, Case file and Forms lists (caseDeadlines) listed every notice on the step.
// Which notice applies is the case file's checked reading's (nextStepPractical.ts noticesOfFacts; site owner, 1 Jan 2027, item B2): the
// saved case carries the reading's stand-in facts, each with the story's own words.
{
  const NOTICE_STEP = "civil:before-filing:notice-required-before-suing";
  const injury = { "sc-date-injury": "2026-12-01" };
  const fallStory = "Synthetic: I slipped on an icy City of Toronto sidewalk on Queen Street and broke my wrist.";
  const fallQuote = "I slipped on an icy City of Toronto sidewalk on Queen Street and broke my wrist.";
  const fall = {
    courtPath: "civil",
    position: { stepId: NOTICE_STEP, dateAnswers: injury, service: {} },
    intakeData: { facts: fallStory, extra: { yourCity: "Toronto" } },
    intakeCheckpoint: {
      version: 1, flowId: "00000000-0000-4000-8000-0000000b2201", courtPath: "civil", revision: "00000000-0000-4000-8000-0000000b2202",
      sections: { story: { text: fallStory }, home: { readFrom: fallStory, understood: { understanding: { stated: [
        { fact: "injuryOnPublicWay", value: "Yes", quote: fallQuote },
        { fact: "municipalityKeepsWay", value: "Yes", quote: fallQuote },
        { fact: "whereHappened", value: "Toronto", quote: fallQuote },
      ], missing: [], events: [], people: [] } } } },
    },
  };
  const all = countedStepDeadlines(NOTICE_STEP, injury, TODAY).map((item) => item.id);
  const listed = (caseDeadlines?.(fall, "civil", NOTICE_STEP) ?? []).map((item) => item.id);
  const timeline = caseTimelineDeadlines ? caseTimelineDeadlines(fall, "civil", NOTICE_STEP, TODAY).computed.map((item) => item.deadlineId) : null;
  check("1.1 a Toronto sidewalk fall: the step counts the Toronto notice and a notice for another kind of claim (the test has something to leave out)", all.includes("deadline:civil:toronto-notice-10-days") && all.some((id) => /crown|occupier|municipal/.test(id)), JSON.stringify(all));
  check("1.1 a Toronto sidewalk fall: the case page, Case file and Forms list the Toronto notice and leave out the others, as the next-step card does", listed.includes("deadline:civil:toronto-notice-10-days") && !listed.some((id) => /crown|occupier|municipal-notice/.test(id)), JSON.stringify(listed));
  check("1.1 a Toronto sidewalk fall: the Timeline lists the same", timeline !== null && JSON.stringify([...timeline].sort()) === JSON.stringify([...listed].sort()), `timeline ${JSON.stringify(timeline)} vs pages ${JSON.stringify(listed)}`);
}
// 3. Every page reads the owner, and the Timeline's route counts nothing of its own: no deadline engine call, no step of
// its own, no story date reader of its own (an unconfirmed story day counts no deadline, check 21).
{
  const route = readFileSync("app/api/workspace/organisation/route.ts", "utf8");
  check("1.1 the Timeline's route reads its deadlines from stepDeadlines.ts (caseTimelineDeadlines)", /caseTimelineDeadlines\(/.test(route));
  check("1.1 the Timeline's route reads the step the header and dashboard read (stepOfCase)", /stepOfCase\(/.test(route));
  for (const [what, pattern] of [["its own count (computedDeadlinesFor)", /computedDeadlinesFor\(/], ["its own step (caseStepFor)", /caseStepFor\(/], ["its own story dates (storyDatesOf)", /storyDatesOf\(/], ["its own notice filter (keptForNotices)", /keptForNotices\(/]] as const) {
    check(`1.1 the Timeline's route has no ${what}`, !pattern.test(route));
  }
  const pages: [string, RegExp][] = [
    ["app/cases/[id]/layout.tsx", /caseIfRightDeadline\(/],
    ["app/dashboard/page.tsx", /caseIfRightDeadline\(/],
    ["app/cases/[id]/case-file/page.tsx", /caseIfRightDeadline\(/],
    ["app/cases/[id]/forms/page.tsx", /caseStageLine\(/],
    ["app/cases/_components/casePractical.ts", /caseDeadlines\(/],
    ["app/cases/_components/CaseFactsPanel.tsx", /caseDeadlinesShown\(/],
  ];
  for (const [file, owner] of pages) {
    const source = readFileSync(file, "utf8");
    check(`1.1 ${file} reads its deadline from stepDeadlines.ts and counts none of its own`, owner.test(source) && /caseFile\/stepDeadlines"/.test(source) && !/computedDeadlinesFor\(/.test(source));
  }
  // The card's dates box says the same "If … is right" deadline, through the same notice filter.
  const card = readFileSync("app/builder/_components/StageAnswerPanel.tsx", "utf8");
  check("1.1 the next-step card's \"If … is right\" deadline uses the same notice filter (the case file's notices)", /ifRightDeadline\(stageId, file, dateAnswers, undefined, notices\)/.test(card) && /const notices = useMemo\(\(\) => caseNoticesOf\(file\), \[file\]\);/.test(card));
  // The Timeline's Deadlines view shows the "If … is right" line too, and says none can be worked out only when it has neither.
  const workspace = readFileSync("app/cases/_components/CaseWorkspace.tsx", "utf8");
  check("1.1 the Timeline's Deadlines view shows the \"If … is right\" deadline with the header's own line (IfRightDeadlineLine)", /<IfRightDeadlineLine\b/.test(workspace));
  check("1.1 it says \"No deadlines can be worked out yet\" only with no counted deadline and no \"If … is right\" one, once loaded", /items\.length === 0 && !ifRight && !loading \?/.test(workspace));
  // The Case file counts nothing of its own (review of #727: civil and family showed the full answer's deadline text, counted
  // by /api/case/stage-answer over its own dates, when caseDeadlines counted nothing), and says "If … is right" beside the
  // counted ones, as every other tab (it said it only when nothing was counted).
  const caseFile = readFileSync("app/cases/[id]/case-file/page.tsx", "utf8");
  check("1.1 the Case file asks no other route to count its deadlines", !/\/api\/case\/stage-answer/.test(caseFile));
  check("1.1 the Case file's \"If … is right\" deadline is not hidden by counted ones", /const ifRight = caseIfRightDeadline\(/.test(caseFile));
  // Every page marks the deadline it shows with which deadline it is, so the live rule (D) compares the card's too.
  check("1.1 the next-step card marks each counted deadline with its day and id", /<CountedDeadline key=\{[^\n]*?\} testId="next-step-deadline" id=\{deadline\.id\} date=\{deadline\.date\}/.test(card));
}

// ---- 4. ONE OWNER, LOCKED (site owner, 31 Dec 2026: "one owner builds the deadline and its 'counted from' line, and every
// page shows that one"; "shrink the allowed lists to zero for that fact and lock it"). Lane B's full run reg5 on 7ed4b8cc0:
// R9 (the Overview and the next-step card showed September 16, 2028 without the later-start line), R80 ("Count my deadline"
// showed no date for M-1), R97 (the Timeline and the Case file showed the deadline without "Count my deadline"). Four
// properties, each over every file in app/ and src/, with a shrink-only list (deadlineOneOwnerAllowed.json) that must be
// empty for this fact: a listed file that no longer breaks the rule fails too, so the list is cut as the copies go.
//   A. one count: nothing outside stepDeadlines.ts and the engine calls the counting functions;
//   B. one look: a counted deadline is drawn only by the one deadline line (CountedFrom.tsx, IfRightDeadline.tsx), which
//      always draws its "Counted from" line;
//   C. one wording: the "Counted from" words are put together only in flowCopy.ts;
//   D. one builder: every deadline the owner gives a page carries its "Counted from" line, ending on the deadline's own day;
//   E. the own claim's deadline is counted once, by ownClaimStep;
//   G. every component listing the Timeline's items draws a counted one through the one deadline line (R9, reg6 012);
//   H. every counted deadline on a case tab with no next-step card has "Count my deadline", to the card's dates box (R97).
{
  const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return entry.name === "node_modules" ? [] : walk(file);
    return /\.(ts|tsx)$/.test(entry.name) ? [file] : [];
  });
  const code = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const files = [...walk("app"), ...walk("src")].map((file) => ({ file, text: code(readFileSync(file, "utf8")) }));
  const allowed = JSON.parse(readFileSync("scripts/verification/deadlineOneOwnerAllowed.json", "utf8")) as Record<"count" | "look" | "words", { file: string; why: string }[]>;
  const rules: { key: "count" | "look" | "words"; what: string; owners: RegExp; breaks: RegExp }[] = [
    {
      key: "count",
      what: "counts a deadline itself (computedDeadlinesFor, countFromDate, computedDeadlineProse) instead of asking stepDeadlines.ts",
      owners: /^src\/lib\/(case-system\/caseFile\/stepDeadlines|content-library\/computedDeadline|case-system\/deadlines\/deadlineEngine)\.ts$/,
      breaks: /\b(computedDeadlinesFor|countFromDate|computedDeadlineProse)\(/,
    },
    {
      key: "look",
      what: "draws a counted deadline itself (data-deadline, a *-deadline test id, or its Counted from line) instead of the one deadline line",
      owners: /^app\/_components\/(CountedFrom|IfRightDeadline)\.tsx$/,
      breaks: /data-deadline=|data-testid="[a-z-]+-deadline"|<CountedFromLine\b/,
    },
    {
      key: "words",
      what: "words a \"Counted from\" line itself instead of flowCopy.ts COUNTED_FROM",
      owners: /^src\/lib\/case-system\/copy\/flowCopy\.ts$/,
      breaks: /["'`>]\s*Counted from\b|\bcounted from (?:the day you gave|the first day|what you gave)/,
    },
  ];
  for (const rule of rules) {
    const breaking = files.filter(({ file, text }) => !rule.owners.test(file) && rule.breaks.test(text)).map(({ file }) => file);
    const listed = (allowed[rule.key] ?? []).map((entry) => entry.file);
    const unlisted = breaking.filter((file) => !listed.includes(file));
    const stale = listed.filter((file) => !breaking.includes(file));
    check(`4${rule.key === "count" ? "A" : rule.key === "look" ? "B" : "C"}: no file ${rule.what} (${breaking.length} today, ${listed.length} on the shrink-only list)`, unlisted.length === 0, unlisted.join(", "));
    check(`4${rule.key === "count" ? "A" : rule.key === "look" ? "B" : "C"}: every file on the list still breaks it (delete the line once its copy is gone)`, stale.length === 0, stale.join(", "));
  }
  const total = Object.values(allowed).reduce((sum, list) => sum + list.length, 0);
  check("4: the deadline's list is empty: the fact is locked (site owner, 31 Dec 2026)", total === 0, `${total} entries left in deadlineOneOwnerAllowed.json`);
  // D. Every deadline the owner gives the pages carries its "Counted from" line, on the deadline's own last day.
  for (const [name, record] of cases) {
    const shown = (stepDeadlines.caseDeadlinesShown(record, "small-claims", STEP, TODAY) ?? []) as { id: string; date: string; countedFrom?: { lastDay?: { date: string } | null } | null }[];
    const bare = shown.filter((entry) => entry.countedFrom?.lastDay?.date !== entry.date).map((entry) => entry.id);
    check(`4D ${name}: every deadline the pages are given carries its "Counted from" line, ending on its own day`, bare.length === 0, bare.join(", "));
  }
  // F. A day with no story event to name (countedFrom.ts gives label "" when the day holds several events and none is the
  // act: reg6 R80, M-1's September 12) still gets its line from the one builder: the map's words for the day, ending on the
  // deadline's own day, the story's later start kept under it. It was the later start alone, with no day counted from.
  {
    const entry = { id: "deadline:f", date: "2028-09-12", statutory: true, fromDay: "2026-09-12" } as unknown as Parameters<typeof stepDeadlines.withDeadlineLines>[0][number];
    const limit = { id: "deadline:f", countFrom: "the day the claim was discovered" } as unknown as Parameters<typeof stepDeadlines.withDeadlineLines>[1][number];
    const unnamed = stepDeadlines.withDeadlineLines([entry], [limit], {}, () => ({ day: "2026-09-12", label: "", confirmed: false, laterStart: { day: "2026-09-13", label: "Found the damage" } }))[0]?.countedFrom;
    const named = stepDeadlines.withDeadlineLines([entry], [limit], {}, () => ({ day: "2026-09-12", label: "Move completed", confirmed: true }))[0]?.countedFrom;
    check("4F: a day with no event to name is named by the map's words, ends on the deadline's day, and keeps the later start", unnamed?.label === limit.countFrom && unnamed?.lastDay?.date === entry.date && unnamed?.laterStart?.day === "2026-09-13", JSON.stringify(unnamed));
    check("4F: a day with an event to name still names the event", named?.label === "Move completed", JSON.stringify(named));
  }
  // G. Every list of the Timeline's items draws a counted one through the one deadline line (R9: reg6 012-T5-timeline, the
  // Timeline tab's list drew the September 16, 2028 deadline itself, with its date, title and notes but no "Counted from"
  // line and no later start, while the Deadlines tab, over the same items, drew both). B could not see it: that list drew
  // no test id or data-deadline of its own. Fails when a component that is given TimelineItems and draws their titles
  // does not use CountedDeadline.
  {
    const lists = files.filter(({ file }) => file.endsWith(".tsx")).flatMap(({ file, text }) =>
      [...text.matchAll(/\nfunction (\w+)\(\{[^)]*?\}: \{[^}]*?\bTimelineItem\[\][\s\S]*?\n\}\n/g)]
        .filter((found) => /\bitem\.title\b/.test(found[0]))
        .map((found) => ({ name: `${file} ${found[1]}`, drawsLine: found[0].includes("<CountedDeadline") })));
    check(`4G: the Timeline's item lists are found (${lists.map((list) => list.name).join(", ")})`, lists.length >= 2, `${lists.length} found`);
    const bare = lists.filter((list) => !list.drawsLine).map((list) => list.name);
    check("4G: every list of Timeline items draws a counted deadline through the one deadline line (CountedDeadline)", bare.length === 0, bare.join(", "));
  }
  // H. "Count my deadline" beside every counted deadline on a case tab with no next-step card (R97, owner 29 Dec 2026: "the
  // deadline and \"Count my deadline\" still show on Overview, Timeline and Case file"; reg6 036 and 045 showed the deadline
  // with no way to it). The link is the one deadline line's, to the card's dates box on the case page, in the button's own
  // words (flowCopy.ts COUNT_MY_DEADLINE). Fails when a case tab draws a counted deadline with neither the link nor the card's
  // own line (lineOnCard), when the words are typed anywhere but flowCopy.ts, or when the link stops reaching the box.
  {
    const markup = (countHref?: string) => renderToStaticMarkup(createElement(CountedDeadline, { testId: "t", date: "2028-09-16", found: null, countHref, children: "x" }));
    const linked = markup(countMyDeadlineHref("case-1"));
    check("4H: the one deadline line draws \"Count my deadline\" to the card's dates box when given the case", linked.includes(`href="/cases/case-1#${DATES_BOX_ID}"`) && linked.includes(`>${COUNT_MY_DEADLINE}</a>`), linked);
    check("4H: and no link when not given one (the case page and page 2 have the button itself)", !markup().includes("count-my-deadline-link"), markup());
    check("4H: the card's dates box carries the id the link goes to", /id=\{DATES_BOX_ID\} data-testid="stage-answer-dates"/.test(readFileSync("app/builder/_components/StageAnswerPanel.tsx", "utf8")));
    const typed = files.filter(({ file, text }) => file !== "src/lib/case-system/copy/flowCopy.ts" && /["'`>]\s*Count my deadline\b/.test(text)).map(({ file }) => file);
    check("4H: the words \"Count my deadline\" are typed only in flowCopy.ts", typed.length === 0, typed.join(", "));
    const tabs = files.filter(({ file }) => file.startsWith("app/cases/") && file.endsWith(".tsx")).flatMap(({ file, text }) => {
      const drawn = (text.match(/<(?:CountedDeadline|DeadlineLine)\b/g) ?? []).length;
      const reached = (text.match(/\bcountHref=/g) ?? []).length + (text.match(/\blineOnCard\b/g) ?? []).length;
      return drawn > reached ? [`${file} (${drawn} drawn, ${reached} with the link or the card)`] : [];
    });
    check("4H: every counted deadline on a case tab has \"Count my deadline\" or sits under the card that has it", tabs.length === 0, tabs.join("; "));
  }
  // E. The own claim's 20 days are counted once, by ownClaimStep (site owner, 31 Dec 2026: "the own-claim deadline counted
  // in one place only"). The Overview, case file page and Timeline list take ownClaimStep's count and its line; they had
  // recounted it with other days, so the list and the own claim's card could show two days. Fails when the list's own-claim
  // step counts or builds a line of its own again.
  const ownList = /function ownClaimDeadline\([\s\S]*?\n\}\n/.exec(code(readFileSync("src/lib/case-system/caseFile/stepDeadlines.ts", "utf8")))?.[0] ?? "";
  check("4E: the deadline lists take the own claim's count from ownClaimStep and count nothing of their own", ownList.includes("ownClaimStep(") && !/\b(countedDeadlinesOf|computedDeadlinesFor|countFromDate|withLines|withDeadlineLines)\(/.test(ownList), ownList ? "" : "ownClaimDeadline not found in stepDeadlines.ts");
}

// 4G. R80 (reg6/reg7: "Count my deadline" showed only "Saved to your case."; site owner, 1 Jan 2027: "the confirmation shows the
// counted date ('Your last day is <date>')"). The confirmation beside the button reads lastDayOf over the one builder's list, the
// list the card draws, and lastDayOf gives the day to act by.
{
  const panel = readFileSync("app/builder/_components/StageAnswerPanel.tsx", "utf8");
  const confirm = panel.slice(panel.indexOf('dateStatus === "saved" ?'), panel.indexOf('dateStatus === "saved" ?') + 400);
  check("4G: the confirmation after \"Count my deadline\" names the counted day (YOUR_LAST_DAY of lastDay), not only \"Saved to your case.\"",
    /YOUR_LAST_DAY\(formatForPerson\(lastDay\.date\), lastDay\.passed\)/.test(confirm) && !/^[^?]*\? <span[^>]*>Saved to your case\.<\/span>/.test(confirm), confirm);
  check("4G: lastDay is lastDayOf over the builder's list the card's lines come from",
    /const stepCounted = stepDeadlinesWithLines\(/.test(panel) && /lastDayOf\(stepCounted\)/.test(panel) && /stepCounted\.map\(/.test(panel));
  const d = (id: string, date: string, passed: boolean) => ({ id, what: id, date, passed });
  const { lastDayOf } = stepDeadlines;
  check("4G: lastDayOf gives the earliest day not yet passed", lastDayOf([d("b", "2027-03-01", false), d("a", "2026-12-01", true), d("c", "2027-02-01", false)])?.id === "c");
  check("4G: lastDayOf gives the latest passed day when all have passed", lastDayOf([d("a", "2026-10-01", true), d("b", "2026-12-01", true)])?.id === "b");
  check("4G: lastDayOf gives none when nothing was counted", lastDayOf([]) === null && lastDayOf([d("x", "not a date", false)]) === null);
  check("4G: the words say the day", YOUR_LAST_DAY("Monday, March 1, 2027", false) === "Your last day is Monday, March 1, 2027." && YOUR_LAST_DAY("Tuesday, December 1, 2026", true) === "Your last day was Tuesday, December 1, 2026.");
}

console.log(failures ? `\n${failures} check(s) failed.` : "\nThe case page and the case file page show the same deadlines, from one source.");
process.exit(failures ? 1 : 0);
