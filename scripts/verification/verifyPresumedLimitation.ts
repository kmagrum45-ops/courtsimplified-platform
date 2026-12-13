/**
 * The general two-year limit is counted from an injury date under the
 * Limitations Act's presumption -- and says that it is a presumption -- on the
 * injury notice steps and the before-filing limitation steps.
 *
 * WHY (page review, 2026-10-06). The site owner's own story (slipped on store
 * ice 13 January 2025) was told "you have 60 days" with no sign that the time
 * had gone, and never saw its last day to sue, 13 January 2027, three months
 * away. The discovery date itself is never asked (deadlineEvents.ts says why);
 * s. 5 (2) presumes it is the day of the act or omission unless the contrary
 * is proved, so that is what is counted, in those words.
 *
 * WHAT IT CATCHES:
 *   - an injury notice step that loses the two-year date;
 *   - a two-year date shown without the presumption sentence (a counted date
 *     presented as settled when the Act lets it be displaced), in the full
 *     answer or on the next-step card's own deadline line (item 1.6, 12 Dec 2026);
 *   - the sentence missing from the "If ... is right" line on the step cards or from the Small Claims results
 *     step, or carried by any deadline but the two-year limit (separate review of #769);
 *   - a section the sentence names with no citation of its own whose quote is in the vendored Act;
 *   - a counted date in the past not saying it has passed;
 *   - the presumption quote drifting from the vendored Limitations Act;
 *   - a claim with no injury asked for an injury date (2026-10-07).
 *
 * COSTS NOTHING: the stage-answer route, no model.
 *
 * Run: npm run test:presumed-limitation
 */

import { readFileSync } from "node:fs";
import path from "node:path";

// Renderer contract; actual HTTP confirmation/ownership is checked by test:intake-guidance-gate.
import { createStageAnswerPost } from "../../app/api/case/stage-answer/route";
const POST = createStageAnswerPost();
import { S_LIMITATIONS_5_2_PRESUMPTION } from "../../src/lib/case-system/stage-map/citations";
import { DEADLINE_TEMPLATES } from "../../src/lib/case-system/deadlines/deadlineTemplates";
import { dateQuestionsForStep } from "../../src/lib/case-system/casePosition";
// The date as every screen shows it (holidays.ts formatLongDate): the check reads the counted day, not a format (3 Dec 2026).
import { formatLongDate } from "../../src/lib/case-system/deadlines/holidays";
const shown = (iso: string) => formatLongDate(iso as never);
import { caseFileOf, withCaseFileDates } from "../../src/lib/case-system/caseFile/caseFile";
import { countedStepDeadlines, ifRightDeadline } from "../../src/lib/case-system/caseFile/stepDeadlines";
import { fullDayIn } from "../../src/lib/case-system/casePosition";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { ALL_STAGES, pathwayOf } from "../../src/lib/case-system/stage-map/stageMap";
import { DEADLINE_EVENTS } from "../../src/lib/case-system/deadlines/deadlineEvents";
import { limitationLine } from "../../src/lib/case-system/results/scResults";
import IfRightDeadlineLine from "../../app/_components/IfRightDeadline";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) console.log(`ok    ${name}`);
  else {
    failures += 1;
    console.log(`FAIL  ${name}${detail ? `\n      ${detail}` : ""}`);
  }
}

async function deadlineText(stageId: string, dateAnswers: Record<string, string>): Promise<string> {
  const response = await POST(
    new Request("http://local/api/case/stage-answer", {
      method: "POST",
      body: JSON.stringify({ stageId, courtPath: "small-claims", confirmedFacts: {}, dateAnswers }),
    }),
  );
  const body = (await response.json()) as { answer?: { sections?: { heading: string; text: string }[] } };
  return body.answer?.sections?.find((section) => /deadline/i.test(section.heading))?.text ?? "";
}

async function main() {
  for (const stageId of ["before-filing:notice-snow-ice-private", "before-filing:notice-municipality"]) {
    check(`${stageId} asks for the injury date`, dateQuestionsForStep(stageId).some((question) => question.id === "sc-date-injury"));
  }
  // Page review 2026-10-07: a debt claimant was asked "If this involves an
  // injury..." and never got a date. A step with no injury deadline asks for
  // the day the claim is based on, and never for an injury.
  const general = dateQuestionsForStep("before-filing:deciding-whether-to-sue");
  check(
    "a step with no injury deadline asks the day the claim is based on, not an injury date",
    general.some((question) => question.id === "case-date-act-or-omission") && !general.some((question) => question.id === "sc-date-injury"),
    JSON.stringify(general.map((question) => question.id)),
  );
  const debt = await deadlineText("before-filing:deciding-whether-to-sue", { "case-date-act-or-omission": "2025-07-15" });
  check("a debt claim's two-year date is counted from that day", debt.includes(shown("2027-07-15")), debt.slice(-400));
  const injuryOnly = await deadlineText("before-filing:deciding-whether-to-sue", { "sc-date-injury": "2025-01-13" });
  check("an injury date still counts the two years where it was given", injuryOnly.includes(shown("2027-01-13")));

  const ice = await deadlineText("before-filing:notice-snow-ice-private", { "sc-date-injury": "2025-01-13" });
  check("the ice-slip notice date is counted and said to have passed", ice.includes(shown("2025-03-14")) && /already passed/.test(ice), ice.slice(-600));
  check("the two-year date is counted from the injury", ice.includes(shown("2027-01-13")));
  // The presumption sentence (deadlineTemplates, the one copy of its words; the site owner's own since 12 Dec 2026) comes
  // before the date, whatever its words: a property, so a re-worded sentence passes and a dropped one fails.
  const presumption = DEADLINE_TEMPLATES["presumed-discovery-from-injury"];
  const presumptionAt = ice.indexOf(presumption.text);
  check(
    "the two-year date is introduced by the presumption sentence",
    presumptionAt >= 0 && presumptionAt < ice.indexOf(shown("2027-01-13")),
    ice.slice(-800),
  );
  // Every section the sentence names ("s. 5 (2)", "s. 4", "s. 5 (1)", whatever they become) has a citation of its own
  // whose quote is in the vendored Act (separate review of #769: the old check read the template's list, so a dropped
  // citation for a section the words still name passed). Which one is the main citation is not pinned.
  const corpus = readFileSync(path.resolve(__dirname, "../../docs/sources/corpus/limitations-act-2002.txt"), "utf8").replace(/\s+/g, " ");
  const cites = [presumption.cites, ...(presumption.alsoCites ?? [])].filter((cite): cite is NonNullable<typeof cite> => Boolean(cite));
  const named = [...presumption.text.matchAll(/\bs\.\s*(\d+)(?:\s*\((\d+)\))?/g)].map((match) => (match[2] ? `s. ${match[1]} (${match[2]})` : `s. ${match[1]}`));
  check("the presumption sentence names the sections it rests on", named.length > 0 && named.includes(S_LIMITATIONS_5_2_PRESUMPTION.pinpoint), presumption.text);
  for (const section of new Set(named)) {
    const cite = cites.find((entry) => entry.pinpoint === section);
    check(`the presumption sentence's ${section} has a citation whose quote is in the vendored Limitations Act`, Boolean(cite) && corpus.includes(cite!.quote.replace(/\s+/g, " ")), cite ? cite.quote.slice(0, 120) : `no citation for ${section}: ${cites.map((entry) => entry.pinpoint).join(", ")}`);
  }

  // The next-step card's own deadline line carries the same sentence (round of 10 Dec, item 1.6): the card is where the
  // two-year date is explained, and it showed only "Based on the date you gave us, the last day for this is ...".
  const card = await POST(
    new Request("http://local/api/case/stage-answer", {
      method: "POST",
      body: JSON.stringify({ stageId: "before-filing:deciding-whether-to-sue", courtPath: "small-claims", confirmedFacts: {}, dateAnswers: { "case-date-act-or-omission": "2025-07-15" } }),
    }),
  );
  const cardBody = (await card.json()) as { nextStep?: { deadlines?: { id?: string; date: string; presumption?: string | null }[] } };
  const cardLimit = cardBody.nextStep?.deadlines?.find((deadline) => deadline.date === "2027-07-15");
  check("the next-step card's two-year deadline carries the presumption sentence", cardLimit?.presumption === presumption.text, JSON.stringify(cardLimit ?? cardBody.nextStep?.deadlines ?? null).slice(0, 400));

  // Only the two-year limit carries it: on the ice-slip step the 60-day notice and every other deadline have none.
  const iceCard = await POST(
    new Request("http://local/api/case/stage-answer", {
      method: "POST",
      body: JSON.stringify({ stageId: "before-filing:notice-snow-ice-private", courtPath: "small-claims", confirmedFacts: {}, dateAnswers: { "sc-date-injury": "2025-01-13" } }),
    }),
  );
  const iceDeadlines = ((await iceCard.json()) as { nextStep?: { deadlines?: { date: string; presumption?: string | null }[] } }).nextStep?.deadlines ?? [];
  const wrongly = iceDeadlines.filter((deadline) => deadline.date !== "2027-01-13" && deadline.presumption);
  check(
    "no deadline but the two-year limit carries the presumption sentence on the card",
    iceDeadlines.some((deadline) => deadline.date === "2027-01-13" && deadline.presumption === presumption.text) && wrongly.length === 0,
    JSON.stringify(iceDeadlines).slice(0, 500),
  );

  // The "If <date> is right" line (stepDeadlines ifRightDeadline): over every step of the map, a day held from the story
  // outright gives a sentence whose presumption is exactly the one the confirmed count gives that same deadline (so the
  // sentence comes with the two-year limit and nothing else), and at least one step carries it.
  let ifRightWith = 0;
  const ifRightWrong: string[] = [];
  let shownWith: ReturnType<typeof ifRightDeadline> = null;
  for (const stage of ALL_STAGES) {
    const court = pathwayOf(stage);
    for (const deadline of stage.deadlines) {
      const question = (DEADLINE_EVENTS as Record<string, { questionId?: string } | undefined>)[deadline.countFromEvent as string]?.questionId;
      if (!question) continue;
      const day = "2025-07-15";
      const held = (mark: boolean) => caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000769", courtPath: court, revision: "r769", sections: { story: { text: "x" }, situation: { started: "me" }, builder: { initialAnswers: { [question]: day }, ...(mark ? { storyHeld: { [question]: { value: day, quote: "x" } } } : {}) } } } as unknown as Checkpoint);
      const found = ifRightDeadline(stage.id, held(true), {}, "2026-12-12");
      if (!found) continue;
      const confirmed = countedStepDeadlines(stage.id, withCaseFileDates({}, held(false), fullDayIn), "2026-12-12").find((entry) => entry.date === found.deadline);
      if ((found.presumption ?? null) !== (confirmed?.presumption ?? null)) ifRightWrong.push(`${stage.id} ${deadline.id}: ${found.presumption ? "has" : "lacks"} it, the confirmed count ${confirmed?.presumption ? "has" : "lacks"} it`);
      if (found.presumption) {
        ifRightWith += 1;
        if (found.presumption !== presumption.text) ifRightWrong.push(`${stage.id}: other words "${found.presumption.slice(0, 60)}"`);
        shownWith ??= found;
      }
    }
  }
  check("the \"If ... is right\" line carries the presumption sentence exactly where the count does", ifRightWith > 0 && ifRightWrong.length === 0, `${ifRightWith} with it; ${ifRightWrong.slice(0, 5).join("; ")}`);
  // And the step card shows it (explain), the short pages do not.
  if (shownWith) {
    const explained = renderToStaticMarkup(createElement(IfRightDeadlineLine, { found: shownWith, href: "/x", explain: true }));
    const short = renderToStaticMarkup(createElement(IfRightDeadlineLine, { found: shownWith, href: "/x" }));
    check("the step card's \"If ... is right\" line shows the presumption sentence; the short line does not", explained.includes(presumption.text) && !short.includes(presumption.text));
  }

  // The Small Claims results step: the two-year line says the presumption sentence before its date.
  const record = caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000770", courtPath: "small-claims", revision: "r770", sections: { story: { text: "x" }, situation: { started: "me" }, builder: { initialAnswers: { "case-date-act-or-omission": "2025-07-15" } } } } as unknown as Checkpoint);
  const results = limitationLine(record)?.name ?? "";
  check(
    "the results step's two-year line carries the presumption sentence before its date",
    results.includes(presumption.text) && results.indexOf(presumption.text) < results.indexOf(shown("2027-07-15")),
    results.slice(0, 600),
  );

  if (failures > 0) {
    console.log(`\n${failures} check(s) failed.`);
    process.exit(1);
  }
  console.log("\nAll presumed-limitation checks passed.");
}

void main();
