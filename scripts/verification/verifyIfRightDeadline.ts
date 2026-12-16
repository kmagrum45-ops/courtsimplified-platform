/**
 * "IF <DATE> IS RIGHT, YOUR DEADLINE IS <DEADLINE>" (site owner, 9 Dec 2026, decision 1 after #715; stepDeadlines.ts
 * ifRightDeadline, flowCopy.ts IF_STORY_DATE_RIGHT).
 *
 * What it asserts, with no browser, model, database or network:
 *   1. story 26 (the plaintiff served with the defendant's claim on November 20, 2026, a day the story writes outright, not
 *      yet confirmed): at the step "plaintiff:served-with-defendants-claim" the sentence's deadline is December 10, 2026,
 *      counted from November 20, 2026, and the words say "If November 20, 2026 is right, your deadline is December 10, 2026";
 *      the same with the day held in words ("November 20, 2026", as the record held it on the judge run of #715);
 *   2. the distance in the owner's words: "N days", "tomorrow", "today"; a day gone by says it has passed;
 *   3. the conditional deadline is never the deadline itself: the confirmed count (caseDeadlines' countedStepDeadlines over
 *      withCaseFileDates) still gives none while the day waits;
 *   4. a day the reading worked out ("the day before") gives no sentence: it waits with no deadline until confirmed;
 *   5. once the person confirms the day (no mark) there is no conditional sentence: the deadline is the real one;
 *   6. PROPERTY: for any outright day, the sentence's deadline is the one the confirmed count gives once that same day is
 *      confirmed (one count, never a second): checked over a spread of days;
 *   7. PROPERTY over every step of the map in every court, each deadline's date question held outright (a slot's day or a
 *      page 1 answer with no slot): the distance agrees with "passed", never "(-1 days)" (a statutory counted day gone by whose
 *      time may still run to the next open day gives no sentence);
 *   8. PROPERTY over the same: the sentence's deadline is the one confirming that day counts;
 *   9. (decision 2, 9 Dec 2026) PROPERTY over every copy string that names “Your case, together” in an instruction (flowCopy,
 *      formBoxCopy): drawn through TogetherLink.tsx withTogetherLink, the name is a link to the address given, and the rest of
 *      the words are kept; with no address (a dashboard card, itself a link) it is bold, never a link inside a link;
 *  10. no page draws such a string without withTogetherLink: every app/ file that names one of those copy ids passes it
 *      through withTogetherLink, and a form box's blank reason (which may be one) is drawn through it (FilledForm.tsx);
 *  11. PROPERTY: the link's address keeps the case or the flow in every court (never a link without the case), and no page
 *      on the two pages builds it with the flow's id thrown away.
 *
 * WHAT FAILURE THIS CATCHES: a page that says no deadline at all for a day the story writes outright (the owner's decision),
 * one that counts the unconfirmed day as the real deadline, one that gives a deadline from a worked-out day, or a sentence
 * whose date differs from what confirming the day would count.
 *
 * Run: npm run test:if-right-deadline
 */
import { caseFileOf, slotText, withCaseFileDates } from "../../src/lib/case-system/caseFile/caseFile";
import { otherReadingOf, twoReadingsOf } from "../../src/lib/case-system/caseFile/readingStated";
import { countedStepDeadlines, ifRightDeadline } from "../../src/lib/case-system/caseFile/stepDeadlines";
import { fullDayIn } from "../../src/lib/case-system/casePosition";
import { formatForCourt } from "../../src/lib/case-system/dates";
import { IF_STORY_DATE_RIGHT, IF_STORY_DATE_WHEN } from "../../src/lib/case-system/copy/flowCopy";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { ALL_STAGES, pathwayOf } from "../../src/lib/case-system/stage-map/stageMap";
import { DEADLINE_EVENTS } from "../../src/lib/case-system/deadlines/deadlineEvents";
import * as flowCopy from "../../src/lib/case-system/copy/flowCopy";
import { FORM_BOX_WHY } from "../../src/lib/case-system/copy/formBoxCopy";
import { withTogetherLink } from "../../app/_components/TogetherLink";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { togetherHref } from "../../src/lib/case-system/flow/pageAddress";

let failed = 0;
function check(name: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
}

const STEP = "plaintiff:served-with-defendants-claim";
const SERVED_Q = "sc-date-defendants-claim-served";
const QUOTE = "They served me with their own claim on November 20, 2026.";
const at = (builder: Record<string, unknown>): Checkpoint => ({ version: 1, flowId: "00000000-0000-4000-8000-000000000726", courtPath: "small-claims", revision: "r26", sections: { story: { text: `I sued my contractor. ${QUOTE}` }, situation: { started: "me" }, builder } } as unknown as Checkpoint);
const fileOf = (value: string, mark: Record<string, unknown> | null) => caseFileOf(at({ initialAnswers: { [SERVED_Q]: value }, ...(mark ? { storyHeld: { [SERVED_Q]: { value, quote: QUOTE, ...mark } } } : {}) }));
const words = (found: NonNullable<ReturnType<typeof ifRightDeadline>>) => IF_STORY_DATE_RIGHT(formatForCourt(found.day), formatForCourt(found.deadline), IF_STORY_DATE_WHEN(found.daysAway), found.passed);
const confirmedCount = (file: ReturnType<typeof fileOf>, today: string) => countedStepDeadlines(STEP, withCaseFileDates({}, file, fullDayIn), today);

// 1. Story 26.
for (const value of ["2026-11-20", "November 20, 2026"]) {
  const file = fileOf(value, {});
  const found = ifRightDeadline(STEP, file, {}, "2026-11-25");
  check(`1. story 26 (held as "${value}"): the deadline is December 10, 2026, counted from November 20, 2026`, found?.deadline === "2026-12-10" && found.day === "2026-11-20", JSON.stringify(found));
  check(`1. story 26 (held as "${value}"): the words`, Boolean(found) && words(found!).startsWith("If November 20, 2026 is right, your deadline is December 10, 2026 ("), found ? words(found) : "none");
  // 3. Never the deadline itself while it waits.
  check(`3. story 26 (held as "${value}"): the confirmed count gives no deadline while the day waits`, confirmedCount(file, "2026-11-25").length === 0, JSON.stringify(confirmedCount(file, "2026-11-25")));
}

// 2. The distance.
{
  const file = fileOf("2026-11-20", {});
  const say = (today: string) => { const found = ifRightDeadline(STEP, file, {}, today); return found ? words(found) : "none"; };
  check("2. fifteen days before: \"(15 days)\"", say("2026-11-25").endsWith("(15 days)."), say("2026-11-25"));
  check("2. the day before: \"(tomorrow)\"", say("2026-12-09").endsWith("(tomorrow)."), say("2026-12-09"));
  check("2. the day itself: \"(today)\"", say("2026-12-10").endsWith("(today)."), say("2026-12-10"));
  check("2. the day after: it has passed", say("2026-12-11") === "If November 20, 2026 is right, your deadline was December 10, 2026, and it has passed.", say("2026-12-11"));
}

// 4. A worked-out day says nothing.
{
  const file = fileOf("2026-11-20", { workedOut: true });
  check("4. a worked-out day gives no conditional deadline", ifRightDeadline(STEP, file, {}, "2026-11-25") === null, JSON.stringify(ifRightDeadline(STEP, file, {}, "2026-11-25")));
  check("4. and no real one either", confirmedCount(file, "2026-11-25").length === 0);
}

// 5. Confirmed: the real deadline, and no conditional sentence.
{
  const file = fileOf("2026-11-20", null);
  check("5. a confirmed day gives no conditional sentence", ifRightDeadline(STEP, file, {}, "2026-11-25") === null, JSON.stringify(ifRightDeadline(STEP, file, {}, "2026-11-25")));
  check("5. and the real deadline is December 10, 2026", confirmedCount(file, "2026-11-25").some((entry) => entry.date === "2026-12-10"), JSON.stringify(confirmedCount(file, "2026-11-25")));
}

// 6. PROPERTY: one count. For a spread of days, the conditional deadline equals what confirming that day counts.
{
  const days: string[] = [];
  for (let month = 1; month <= 12; month += 1) for (const day of [1, 9, 15, 24, 28]) days.push(`2026-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`);
  const differ = days.filter((day) => {
    const found = ifRightDeadline(STEP, fileOf(day, {}), {}, "2026-01-01");
    const real = confirmedCount(fileOf(day, null), "2026-01-01").map((entry) => entry.date);
    return !found || found.day !== day || !real.includes(found.deadline);
  });
  check(`6. PROPERTY: over ${days.length} days the conditional deadline is the one confirming the day counts`, differ.length === 0, differ.join(", "));
}

// 7 and 8. PROPERTY over every step of the map, every court: each deadline's own date question held from the story outright
// (a slot's day or a page 1 answer with no slot). 7: a sentence's distance agrees with "passed" (never "(-1 days)": a
// statutory counted day gone by whose time may still run to the next open day gives no sentence; review of f35262c9).
// 8: a sentence's deadline is one the confirmed count gives once that same day is confirmed (one count, in every court).
{
  const addDays = (iso: string, n: number) => { const d = new Date(`${iso}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const disagree: string[] = [];
  const notOneCount: string[] = [];
  let sentences = 0;
  for (const stage of ALL_STAGES) {
    const court = pathwayOf(stage);
    for (const deadline of stage.deadlines) {
      const question = (DEADLINE_EVENTS as Record<string, { questionId?: string } | undefined>)[deadline.countFromEvent as string]?.questionId;
      if (!question) continue;
      for (const day of ["2026-03-04", "2026-11-20"]) {
        const held = (mark: boolean) => caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000727", courtPath: court, revision: "r27", sections: { story: { text: "x" }, situation: { started: "me" }, builder: { initialAnswers: { [question]: day }, ...(mark ? { storyHeld: { [question]: { value: day, quote: "x" } } } : {}) } } } as unknown as Checkpoint);
        for (const after of [0, 5, 11, 40, 400]) {
          const today = addDays(day, after);
          const found = ifRightDeadline(stage.id, held(true), {}, today);
          if (!found) continue;
          sentences += 1;
          if (found.passed !== found.daysAway < 0) disagree.push(`${stage.id} ${deadline.id} from ${day} on ${today}: ${JSON.stringify(found)}`);
          const real = countedStepDeadlines(stage.id, withCaseFileDates({}, held(false), fullDayIn), today).map((entry) => entry.date);
          if (!real.includes(found.deadline)) notOneCount.push(`${stage.id} ${deadline.id} from ${day}: ${found.deadline} vs ${real.join(",")}`);
        }
      }
    }
  }
  check(`7. PROPERTY: over every step's deadlines (${sentences} sentences), the distance agrees with "passed"`, sentences > 0 && disagree.length === 0, disagree.slice(0, 5).join("\n      "));
  check("8. PROPERTY: over every step's deadlines, the sentence's deadline is the one confirming the day counts", sentences > 0 && notOneCount.length === 0, notOneCount.slice(0, 5).join("\n      "));
}

// 9 and 10. "Your case, together" in an instruction is a link to it (decision 2).
{
  const NAME = "Your case, together";
  const instructions: { id: string; words: string }[] = [];
  for (const [id, value] of Object.entries(flowCopy)) {
    if (typeof value === "string" && value.includes(NAME) && value !== NAME) instructions.push({ id, words: value });
  }
  for (const [key, value] of Object.entries(FORM_BOX_WHY)) {
    if (typeof value === "string" && value.includes(NAME)) instructions.push({ id: `FORM_BOX_WHY.${key}`, words: value });
  }
  const linked = instructions.filter(({ words }) => {
    const html = renderToStaticMarkup(createElement("p", null, withTogetherLink(words, "/builder?step=results")));
    // The words as a person reads them: tags dropped and React's escaping undone (an apostrophe is "&#x27;").
    const text = html.replace(/<[^>]+>/g, "").replace(/&#x27;/g, "'").replace(/&quot;/g, "\"").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
    return /<a [^>]*href="\/builder\?step=results"[^>]*>Your case, together<\/a>/.test(html) && text.replace(/[“”]/g, "") === words.replace(/[“”]/g, "");
  });
  check(`9. PROPERTY: each of the ${instructions.length} instruction(s) naming the page is drawn with the name linked, its words kept`, instructions.length > 0 && linked.length === instructions.length, instructions.filter((item) => !linked.includes(item)).map((item) => item.id).join(", "));
  const noLink = renderToStaticMarkup(createElement("p", null, withTogetherLink(instructions[0]?.words ?? NAME, null)));
  check("9. with no address (inside a link) the name is bold and never a link", !noLink.includes("<a ") && noLink.includes(`<span class="font-semibold">${NAME}</span>`), noLink);

  const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? walk(join(dir, entry.name)) : /\.tsx?$/.test(entry.name) ? [join(dir, entry.name)] : []));
  const ids = instructions.filter((item) => !item.id.startsWith("FORM_BOX_WHY.")).map((item) => item.id);
  const unlinked: string[] = [];
  for (const file of walk("app")) {
    // The code as it runs: comments (block, JSX and line) and whole import statements (one line or many) taken out.
    const code = readFileSync(file, "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^\s*\/\/.*$/gm, "")
      .replace(/^\s*import\b[\s\S]*?\bfrom\s*["'][^"']+["'];?/gm, "");
    for (const id of ids) {
      for (const found of code.matchAll(new RegExp(`\\b${id}\\b`, "g"))) {
        if (!code.slice(0, found.index).endsWith("withTogetherLink(")) unlinked.push(`${file} ${id}`);
      }
    }
  }
  check("10. no page draws an instruction naming the page without withTogetherLink", unlinked.length === 0, unlinked.join("\n      "));
  check("10. a form box's blank reason is drawn through withTogetherLink", /withTogetherLink\(result\.why\b/.test(readFileSync("app/_components/FilledForm.tsx", "utf8")));

  // 11. The link never drops the case (pageAddress.ts: a link without it opens "Opening your cases..." with no case): with only
  // the flow's id (page 2 before the case is saved) it keeps the flow, in every court; and no page on the two pages builds it
  // with the flow's id thrown away (review of 6bfafcef).
  const courts = ["small-claims", "civil", "family"] as const;
  check("11. PROPERTY: the address keeps the case or the flow, in every court", courts.every((court) => togetherHref({ caseId: null, flowId: "flow-1" }, court).includes("intake=flow-1") && togetherHref({ caseId: "case-1", flowId: null }, court).includes("caseId=case-1") && togetherHref({ caseId: null, flowId: null }, court) !== togetherHref({ caseId: "case-1", flowId: null }, court)), courts.map((court) => togetherHref({ caseId: null, flowId: "flow-1" }, court)).join(" "));
  const dropsFlow = [...walk("app/builder"), ...walk("app/_components")].filter((file) => /togetherHref\(\{[^}]*flowId: null/.test(readFileSync(file, "utf8")));
  check("11. no page on the two pages builds the link with the flow's id thrown away", dropsFlow.length === 0, dropsFlow.join(", "));
}

// 12-14. CHECK 21 (site owner, 11 Dec 2026, "Check 21 wins"): a story day the step card reads that the case file does not
// hold (the rules reader's hint, the Small Claims case picture) counts no deadline on the card and says no conditional for
// it: the conditional comes only from the case file's days, the one count every page uses.
{
  const today = "2026-11-25";
  // 12. A story day only the card offers (the case picture's, the rules reader's hints; not held in the case file) counts no
  // deadline and says none, on the card as on every page (check 21; story 21 of the live runs of #733, rule (D): the card
  // said "If November 3 is right" from such a day while the Case file and the Timeline said no deadline could be worked
  // out). The conditional is said only for days the case file holds, by the same count every page uses.
  const bare = caseFileOf(at({}));
  check("12. a day the case file does not hold: no conditional (ifRightDeadline reads the case file only)", ifRightDeadline(STEP, bare, {}, today) === null && ifRightDeadline(STEP, null, {}, today) === null);
  check("12. and the confirmed count over the person's dates gives none for it", countedStepDeadlines(STEP, withCaseFileDates({}, bare, fullDayIn), today).length === 0);
  // PROPERTY (one deadline on every page): the card's conditional is the saved case's for the same case file.
  const panelSource = readFileSync("app/builder/_components/StageAnswerPanel.tsx", "utf8");
  const cardCall = panelSource.match(/const ifRight = ifRightDeadline\(([^;]*)\);/)?.[1] ?? "";
  // The call's arguments, split at top-level commas (a property, not today's text: renaming or reformatting passes).
  const topLevelArgs = (text: string): string[] => {
    const out: string[] = []; let depth = 0; let current = "";
    // Type arguments ("Record<string, string>") nest too; an arrow's ">" does not close one.
    for (const ch of text) { if ("({[<".includes(ch)) depth++; if (")}]".includes(ch) || (ch === ">" && !current.endsWith("="))) depth--; if (ch === "," && depth === 0) { out.push(current.trim()); current = ""; } else current += ch; }
    if (current.trim()) out.push(current.trim());
    return out;
  };
  const cardArgs = topLevelArgs(cardCall);
  // The card's own story-day sources (the rules reader's hints, the case picture's offered days, the days on the card).
  const CARD_STORY_DAYS = /\b(?:storyDates|storyHints|offeredDates|suggestedDates|datesFromPicture|storyDatesOf|cardStoryDays|storyDayOffered)\b/;
  check("12. PROPERTY: the card counts the conditional from the case file alone (its second argument is the file; none of its story days is passed)", cardArgs.length >= 3 && cardArgs[1] === "file" && !cardArgs.some((arg) => CARD_STORY_DAYS.test(arg)), cardCall);
  const countSource = readFileSync("src/lib/case-system/caseFile/stepDeadlines.ts", "utf8");
  const countParams = topLevelArgs(countSource.match(/export function ifRightDeadline\(([\s\S]*?)\)\s*:/)?.[1] ?? "");
  check("12. PROPERTY: the one count takes the step, the case file, the person's dates, today and the notices: no sixth input of days", countParams.length === 5, countParams.join(" | "));

  // 13. The step panel sends the deadline route only the person's dates and never keeps a story day with the case by itself:
  // nothing in it marks a date as kept from the story (datesFromStory, B6 "Based on the date in your story"), the old
  // auto-keep (Step 2B) that saved a story day as soon as it was shown.
  const panel = panelSource.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  check("13. the step panel marks no date as kept from the story (no datesFromStory sent or saved)", !/\bdatesFromStory\b/.test(panel));
  check("13. the step panel's deadline request sends the person's dates as they are", /body: JSON\.stringify\(\{[^}]*\bdateAnswers: answers \}/.test(panel));
  // One rule for what a date question shows: the dates box and "asked for dates" read storyDayOffered and foldsHere; a No or
  // "I'm not sure" is read back from the saved offer choice (date:<id>), so it holds after a reload.
  check("13. the dates box reads one rule (storyDayOffered, foldsHere)", /const fromStory = storyDayOffered\(question\.id\);/.test(panel) && /if \(foldsHere\(question\.id\)\)/.test(panel));
  check("13. a No or \"I'm not sure\" on a story day is read back from the saved offer choice", /const storyDayChoice = \(id: string\) => offerChoices\.choiceOf\(`date:\$\{id\}`\);/.test(panel) && /storyDayChoice\(id\) === "unsure"/.test(panel) && /!storyDayChoice\(id\) \? storyDates\[id\]/.test(panel));

  // 14. The municipal 10-day notice keeps its warning and says the injury day as conditional ("If <day> is right").
  const notice = readFileSync("app/builder/_components/MunicipalNoticeFirst.tsx", "utf8");
  check("14. the municipal notice says its story injury day through IF_STORY_INJURY_DAY_RIGHT", /IF_STORY_INJURY_DAY_RIGHT\(injuryDateWords\(notice\.injury\)/.test(notice));
  check("14. the words: \"If March 3, 2026 is right (your story says: “…”), here is the count:\"", flowCopy.IF_STORY_INJURY_DAY_RIGHT("March 3, 2026", " I fell on March 3. ") === "If March 3, 2026 is right (your story says: “I fell on March 3.”), here is the count:");
}

// 15. A day written in numbers with two readings (site owner, 11 Dec 2026, story 15: "A date with two possible readings
//     (03/04/2026) is shown 'from your story, not yet confirmed' with both readings offered"). Both days are shown, neither
//     says a conditional deadline, "Yes" never chooses, and the person's choice counts the real one.
{
  const TWO = "They served me with their own claim on 11/10/2026.";
  check("15. otherReadingOf: the other reading of a two-reading day", otherReadingOf("2026-11-10", TWO) === "2026-10-11" && otherReadingOf("2026-10-11", TWO) === "2026-11-10", `${otherReadingOf("2026-11-10", TWO)} ${otherReadingOf("2026-10-11", TWO)}`);
  check("15. otherReadingOf: a day held in words has the same other reading", otherReadingOf("November 10, 2026", TWO) === "2026-10-11");
  check("15. otherReadingOf: none for a one-reading day (11/20/2026), a day in words, or a value that is neither reading", otherReadingOf("2026-11-20", "on 11/20/2026") === null && otherReadingOf("2026-11-20", QUOTE) === null && otherReadingOf("2026-11-12", TWO) === null);
  const twoQuoteAt = (builder: Record<string, unknown>): Checkpoint => ({ version: 1, flowId: "00000000-0000-4000-8000-000000000727", courtPath: "small-claims", revision: "r27", sections: { story: { text: `I sued my contractor. ${TWO}` }, situation: { started: "me" }, builder } } as unknown as Checkpoint);
  const held = caseFileOf(twoQuoteAt({ initialAnswers: { [SERVED_Q]: "2026-11-10" }, storyHeld: { [SERVED_Q]: { value: "2026-11-10", quote: TWO, otherReading: otherReadingOf("2026-11-10", TWO) } } }));
  const slot = held.claimAgainstYouServedDate;
  check("15. the held day carries its other reading on the slot", slot.storyPending?.otherReading === "2026-10-11", JSON.stringify(slot.storyPending));
  // Page 2's two buttons take both days from the mark alone: page 1's change record clears the case file's answers for the
  // question, so a value read from there is empty and the buttons never showed (review of 22798a77).
  check("15. the mark alone gives both days, held first", JSON.stringify(slot.storyPending ? twoReadingsOf(slot.storyPending) : null) === JSON.stringify(["2026-11-10", "2026-10-11"]), JSON.stringify(slot.storyPending && twoReadingsOf(slot.storyPending)));
  const twoReadingsPart = readFileSync("app/builder/_flow/CaseTogether.tsx", "utf8").match(/function TwoReadings\([\s\S]*?\n\}\n/)?.[0] ?? "";
  check("15. page 2's buttons read the mark, never the case file's answers", /twoReadingsOf\(mark\)/.test(twoReadingsPart) && !/\.answers\b/.test(twoReadingsPart), twoReadingsPart.slice(0, 300));
  check("15. every page's words for it show both days, neither chosen", slotText(slot, formatForCourt) === "November 10, 2026 or October 11, 2026", slotText(slot, formatForCourt));
  check("15. no conditional deadline from either reading", ifRightDeadline(STEP, held, {}, "2026-11-12") === null, JSON.stringify(ifRightDeadline(STEP, held, {}, "2026-11-12")));
  check("15. and no real one", confirmedCount(held, "2026-11-12").length === 0, JSON.stringify(confirmedCount(held, "2026-11-12")));
  const chosen = caseFileOf(twoQuoteAt({ initialAnswers: { [SERVED_Q]: "2026-10-11" }, storyHeld: {} }));
  // The same count as any confirmed October 11 (the one count; a weekend end moves it, so no date is pinned here).
  const chosenCount = JSON.stringify(confirmedCount(chosen, "2026-10-12"));
  check("15. the person's choice (October 11, 2026) is theirs and counts the real deadline", !chosen.claimAgainstYouServedDate.storyPending && chosenCount !== "[]" && chosenCount === JSON.stringify(confirmedCount(fileOf("2026-10-11", null), "2026-10-12")), chosenCount);
  // "Yes, this is right" keeps every mark with two readings (it never chooses for the person; CLAUDE.md s. 4).
  const together = readFileSync("app/builder/_flow/CaseTogether.tsx", "utf8");
  // (sync or async: "Yes, this is right" also saves the story's events since 16 Dec 2026, C4)
  const confirm = together.slice(together.search(/const confirmStory = (?:async )?\(\) => \{/), together.indexOf("setStoryConfirmedNow(true);"));
  check("15. \"Yes, this is right\" keeps the marks with two readings", /writeAnswer\(recovery, "builder", "storyHeld", Object\.fromEntries\([^;]*otherReading/.test(confirm) && !/"storyHeld", \{\}\)/.test(confirm), confirm);
}

if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\n\"If <date> is right\": every check passed.");
