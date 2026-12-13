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
 *   - a provision the sentence cites whose quote is not in the vendored Act;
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
  check(
    "the presumption sentence cites s. 5 (2), the presumption it states",
    presumption.cites?.pinpoint === S_LIMITATIONS_5_2_PRESUMPTION.pinpoint,
  );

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

  const corpus = readFileSync(path.resolve(__dirname, "../../docs/sources/corpus/limitations-act-2002.txt"), "utf8").replace(/\s+/g, " ");
  for (const cite of [presumption.cites, ...(presumption.alsoCites ?? [])]) {
    if (cite) check(`the presumption sentence's ${cite.pinpoint} quote is in the vendored Limitations Act`, corpus.includes(cite.quote.replace(/\s+/g, " ")));
  }

  if (failures > 0) {
    console.log(`\n${failures} check(s) failed.`);
    process.exit(1);
  }
  console.log("\nAll presumed-limitation checks passed.");
}

void main();
