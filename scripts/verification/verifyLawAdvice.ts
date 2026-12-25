/**
 * THE LAW FOR THIS CASE: THE AI PICKS IDS, RULES CHECK THEM (site owner, 2 Dec 2026, combined prompt: "The AI picks advice
 * by id from docs/law-map/small-claims.json ... The site displays each entry's exact reviewed words with its source and
 * pinpoint ... Rules code is only a checker").
 *
 * What it asserts, with no browser, model, database or network (results/lawAdvice.ts checkedAdvice):
 *   1. an id the law map does not hold is rejected ("not in the map");
 *   2. a step, start, motion or enforcement entry is rejected ("procedure": the stage map's alone, CLAUDE.md s. 2a);
 *   3. a deadline entry is kept only when its rule is behind a deadline the stage map gives the person's step, and
 *      rejected otherwise ("deadline");
 *   4. an entry naming a form is kept only when the step's own forms (the stage map's, practicalFor) list it ("form");
 *   5. a fee entry is kept only when every dollar amount in it is on the fee list (nextStepPractical.ts FEES) ("fee");
 *   6. PROPERTIES over every id of the map and several steps, both sides: every kept line is the map's own reviewed words,
 *      word for word, with its pinpoint and its source's official link; every kept deadline's rule is behind the step's
 *      deadlines; every kept form is the step's; every kept fee amount is on the list; nothing is both kept and rejected;
 *   7. the list the reading chooses from holds no procedure entry and only reviewed entries with an official link;
 *   8. at most MAX_ADVICE ids are checked, each once;
 *   9. the reading's parser (understandCase.ts validAdvice) keeps only map ids, at most MAX_ADVICE, none for another court;
 *   10. a saved reading's ids reach page 2's record (withStoryStated over readingOfSections) signed in, never an id the
 *      map does not hold, never from a guest's reading;
 *   11. "The site's checked law list has no entry for your situation yet" shows only when no law at all is shown for the
 *      case (showsNoLawEntry: no kept entry, no kind's rules below, no step card above).
 *
 * WHAT FAILURE THIS CATCHES: an AI-chosen id reaching the person when it is not in the map, is procedure from a second
 * store, or states a deadline, form or fee the site's own engines do not give this person; "no entry for your situation"
 * said beside law the page shows.
 *
 * Run: npm run test:law-advice
 */
import lawMap from "../../docs/law-map/small-claims.json";
import { adviceCatalogue, checkedAdvice, showsNoLawEntry, MAX_ADVICE } from "../../src/lib/case-system/results/lawAdvice";
import { findStage } from "../../src/lib/case-system/stage-map/stageMap";
import { OFFICIAL_URLS } from "../../src/lib/case-system/stage-map/citations";
import { FEES, practicalFor } from "../../src/lib/content-library/nextStepPractical";
import { validAdvice } from "../../src/lib/case-system/understanding/understandCase";
import { caseFileOf } from "../../src/lib/case-system/caseFile/caseFile";
import { readingOfSections, withStoryStated } from "../../src/lib/case-system/flow/storyStated";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
};

type Item = { id: string; kind: string; says: string; form?: string; source?: { corpusId?: string; pinpoint?: string } };
const ITEMS = (lawMap as { items: Item[] }).items;
const byId = new Map(ITEMS.map((item) => [item.id, item]));
const SERVED = { stepId: "defendant:served-defence-period-running", responding: true };
const why = (id: string, step = SERVED): string => checkedAdvice([id], step).rejected[0]?.why ?? "kept";

// 1 to 5: each rule rejects what it is for.
check("1. an id the law map does not hold is rejected", why("sc.not-a-real-entry") === "not in the map");
const procedure = ITEMS.find((item) => item.kind === "step")!;
check(`2. a step entry (${procedure.id}) is rejected as procedure`, why(procedure.id) === "procedure", why(procedure.id));
const timeCount = ITEMS.find((item) => item.id === "sc.rules.time-computation")!;
check("3. a deadline entry whose rule is behind no deadline of the step (r. 3.01, how to count) is rejected", why(timeCount.id) === "deadline", why(timeCount.id));
const stepRules = (findStage(SERVED.stepId)?.deadlines ?? []).map((deadline) => `${deadline.rule.sourceId} ${deadline.rule.pinpoint}`);
const keptDeadline = ITEMS.filter((item) => item.kind === "deadline").find((item) => why(item.id) === "kept");
check("3. a deadline entry whose rule IS behind the step's deadline is kept", Boolean(keptDeadline), `step rules: ${stepRules.join("; ")}`);
const otherForm = ITEMS.find((item) => item.form === "15B")!;
check(`4. an entry naming a form the step does not list (${otherForm.id}, Form 15B) is rejected`, ["form", "procedure"].includes(why(otherForm.id)), why(otherForm.id));
const feeRejected = ITEMS.filter((item) => why(item.id) === "fee");
check("5. a fee entry with an amount not on the fee list is rejected (at least one in the map)", feeRejected.length > 0, String(feeRejected.length));

// 6: properties over every id, several steps, both sides.
const STEPS = [SERVED, { stepId: "plaintiff:served-with-defendants-claim", responding: false }, { stepId: "defendant:considering-defendants-claim", responding: true }, { stepId: "defendant:noted-in-default", responding: true }];
const FEE_AMOUNTS = new Set(Object.values(FEES).filter((fee) => fee.court === "small-claims").map((fee) => fee.amount));
const problems: string[] = [];
for (const step of STEPS) {
  const result = checkedAdvice(ITEMS.map((item) => item.id), step);
  const all = ITEMS.map((item) => checkedAdvice([item.id], step));
  const rules = (findStage(step.stepId)?.deadlines ?? []).map((deadline) => deadline.rule);
  const forms = new Set((practicalFor(step.stepId, "small-claims", "", step.responding, "", "", { sideKnown: true })?.forms ?? []).map((form) => form.number));
  if (result.kept.length + result.rejected.length > MAX_ADVICE) problems.push(`${step.stepId}: more than ${MAX_ADVICE} ids checked`);
  for (const { kept, rejected } of all) {
    if (kept.length && rejected.length) problems.push(`${kept[0].id}: kept and rejected`);
    for (const line of kept) {
      const item = byId.get(line.id)!;
      if (line.says !== item.says) problems.push(`${line.id}: words differ from the map`);
      if (line.pinpoint !== item.source?.pinpoint) problems.push(`${line.id}: pinpoint differs`);
      if (line.url !== OFFICIAL_URLS[item.source?.corpusId as keyof typeof OFFICIAL_URLS]) problems.push(`${line.id}: not its source's official link`);
      if (["step", "start", "motion", "enforcement"].includes(item.kind)) problems.push(`${line.id}: procedure kept`);
      if (item.kind === "deadline" && !rules.some((rule) => rule.sourceId === item.source?.corpusId)) problems.push(`${step.stepId} ${line.id}: a deadline not behind the step's`);
      if (item.form && !forms.has(item.form)) problems.push(`${step.stepId} ${line.id}: Form ${item.form} is not the step's`);
      if (/\bfees?\b/i.test(item.says)) for (const amount of [...item.says.matchAll(/\$\s?(\d[\d,]*)/g)].map((found) => Number(found[1].replace(/,/g, "")))) if (!FEE_AMOUNTS.has(amount)) problems.push(`${line.id}: $${amount} is not on the fee list`);
    }
  }
}
check("6. every kept line, every id, four steps: the map's words, pinpoint and link; no procedure; deadline, form and fee checked", problems.length === 0, problems.slice(0, 10).join("\n      "));

// 7: the reading's list.
const listed = adviceCatalogue().split("\n").map((line) => line.split(":")[0]);
const badListed = listed.filter((id) => { const item = byId.get(id); return !item || ["step", "start", "motion", "enforcement"].includes(item.kind) || !(item.source?.corpusId && item.source.corpusId in OFFICIAL_URLS); });
check("7. the reading chooses only from reviewed, linked entries that are not procedure", listed.length > 50 && badListed.length === 0, `${listed.length} listed; bad: ${badListed.join(", ")}`);

// 8: at most MAX_ADVICE, each once.
const many = checkedAdvice([...ITEMS.slice(0, 20).map((item) => item.id), ITEMS[0].id], SERVED);
check(`8. at most ${MAX_ADVICE} ids are checked, each once`, many.kept.length + many.rejected.length === MAX_ADVICE && new Set([...many.kept, ...many.rejected].map((line) => line.id)).size === MAX_ADVICE);

// 9: the reading's ids, kept by the reading's own parser: map ids only, at most MAX_ADVICE, none for another court.
check("9. the reading keeps only ids the map holds, at most the most, and none for another court", JSON.stringify(validAdvice(["sc.jurisdiction.limit", "made-up", 7, "sc.jurisdiction.limit"], "small-claims")) === JSON.stringify(["sc.jurisdiction.limit"]) && validAdvice(["sc.jurisdiction.limit"], "civil").length === 0 && validAdvice(ITEMS.map((item) => item.id), "small-claims").length === MAX_ADVICE);

// 10: the saved reading reaches page 2's record (useFlowRecord: withStoryStated over readingOfSections), signed in only.
const STORY = "My neighbour borrowed $4,000 from me and has not paid it back.";
const sections = { story: { text: STORY }, home: { readFrom: STORY, understood: { understanding: { advice: ["sc.jurisdiction.limit", "sc.made-up-entry"], kinds: [] } } } };
const base = caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000614", courtPath: "small-claims", revision: "r", sections } as unknown as Checkpoint);
const signedIn = withStoryStated(base, { story: STORY, reading: readingOfSections(sections, STORY), signedIn: true });
const guest = withStoryStated(base, { story: STORY, reading: readingOfSections(sections, STORY), signedIn: false });
check("10. signed in, the reading's map ids reach the record; an id the map does not hold never does", JSON.stringify(signedIn.adviceIds) === JSON.stringify(["sc.jurisdiction.limit"]), JSON.stringify(signedIn.adviceIds));
check("10. a guest's reading is never used", !guest.adviceIds?.length, JSON.stringify(guest.adviceIds));

// 11: "no entry for your situation yet" only when no law at all is shown for the case (owner's live test of T5, 24 Dec 2026,
// item 3: it showed under a step card quoting its rules).
check("11. the \"no entry\" line shows only when no law is shown: not with a step on the card, not above the kind's rules, not with a kept entry", showsNoLawEntry({ kept: 0, lawBelow: false, stepShown: false }) && !showsNoLawEntry({ kept: 0, lawBelow: false, stepShown: true }) && !showsNoLawEntry({ kept: 0, lawBelow: true, stepShown: false }) && !showsNoLawEntry({ kept: 1, lawBelow: false, stepShown: false }));

if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\nThe law for this case: every check passed.");
