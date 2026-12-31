/**
 * "WHEN IT HAPPENED" IS NEVER LATER THAN THE ACT THE CLAIM IS BASED ON (site owner, 16 Dec 2026; caseFile/limitationStart.ts).
 *
 * The general two-year limit is counted from "When it happened" (Limitations Act, 2002, s. 5 (2): "the day the act or
 * omission on which the claim is based took place"). On main run 49915045826 T1's reading gave the breakdown, September 5,
 * 2026, instead of the sale, August 15, 2026: every deadline was three weeks later than the safe date.
 *
 * What it asserts, with no browser, model, database or network:
 *   1. The reading's instruction (readingStated.ts READ_FACTS.whenHappened) asks for the act or omission, never a later
 *      consequence, never a range; its examples are not the test stories (no run of six words from T1, T2 or B1), so the
 *      billed stability eval measures the rule, not a memorised answer; and it gives no example pointing at a day money was
 *      due (run 48965862783: a loan's due day was read for it). The events instruction asks for the claimBasis mark.
 *   2. The mark is kept from the model's answer to the record: eventEntries and checkedEvents keep `claimBasis` only when it
 *      is exactly true. A month the reading writes as the events write it ("2026-07") is kept as that month (the after-run:
 *      T2's right month was dropped in 5 of 10 runs as "value not in the quote").
 *   3. earlierClaimEvent: the earliest marked event that ends before the held day; never an unmarked event (a date in the
 *      story that is not part of the claim), never a demand, a filing or a service, never a later or same-month event.
 *   4. The one setter (flow/storyStated.ts withStoryStated): T1 with the live run's September 5 reading and the sale marked
 *      holds August 15, 2026, quoting the sale's sentence, on the slot AND in storyReadOf (every reader); with nothing
 *      marked it is unchanged (the day moves only on the reading's mark); T2's July and B1's July 13 are unchanged.
 *   5. "Counted from" (site owner, 16 Dec 2026, wording approved): countedFrom.ts names the story event the count starts
 *      from (T1: the sale, also when the cross-check moved September 5 to it), from the events as the person left them
 *      (their words win, a removed event names nothing, two unmarked events on a day name nothing); "(from your story, not
 *      yet confirmed)" until When it happened is the person's own on that day; the approved words exactly; the "If ... is
 *      right" deadline carries it; every deadline list draws the one CountedFrom.tsx line, except the two that share the
 *      next-step card's page (the Overview's Deadline row, "Your next step"'s list: once a page), and no file but
 *      flowCopy.ts writes the words.
 *
 *   6. ONE RULE FOR EVERY STORY (site owner, 20 Dec 2026, T4 round item 5): the events instruction asks for each event's
 *      `act` and `approximate`; checkedEvents keeps only the rule's values; limitationEventOf picks the act's day (the sale,
 *      the work finished, the earliest exact day unfinished work was due or stopped, never "around", the earlier of two) and
 *      never a found-out day; the one setter holds it whichever day the reading gave: T1 August 15, 2026, T2 July 2026, T3
 *      May 29, 2026, T4 May 14, 2026 (its reading of August 3 moved LATER to EARLIER, the day it was finished); laterStartOf
 *      and countedFromOf give T4's August 3 as the later start, never counted; the owner's words with the deadline engine's
 *      last day (T4: Monday, May 15, 2028, the engine moving the Sunday anniversary) and the later-start line exactly.
 *   7. THE COUNTED LINE ONCE, UNDER "COUNT MY DEADLINE" (site owner, 29 Dec 2026, decision 4; item 4 of the live Chrome test,
 *      R80: Priya saw only "Saved to your case."): stepCountWorking gives a line for every counted deadline, the two-year limit
 *      included (the same day and event the card used to show), and the next-step card draws no Counted from line of its own.
 *
 * WHAT FAILURE THIS CATCHES: a deadline counted from a breakdown, a repair or a demand letter when the story's events hold
 * the earlier sale the claim is about; and the opposite error, a date moved to an event that is not part of the claim.
 * The live stability (ten real readings) is the billed eval scripts/eval/whenHappenedStability.ts, run by hand.
 */
import { readdirSync, readFileSync } from "node:fs";
import { READ_FACTS, checkedStated } from "../../src/lib/case-system/caseFile/readingStated";
import { earlierClaimEvent, heldWordsOfEvent, laterStartOf, limitationEventOf } from "../../src/lib/case-system/caseFile/limitationStart";
import { checkedEvents, storyEventKey, type StoryEvent } from "../../src/lib/case-system/caseFile/storyEvents";
import { countedFromOf } from "../../src/lib/case-system/caseFile/countedFrom";
import { ifRightDeadline, stepCountedFrom, stepCountWorking } from "../../src/lib/case-system/caseFile/stepDeadlines";
import { COUNTED_FROM, LATER_START } from "../../src/lib/case-system/copy/flowCopy";
import { countedFromWords, laterStartWords } from "../../app/_components/CountedFrom";
import { DEADLINE_TEMPLATES } from "../../src/lib/case-system/deadlines/deadlineTemplates";
import { caseFileOfMaster } from "../../src/lib/case-system/caseFile/caseFileOfMaster";
import { eventEntries } from "../../src/lib/case-system/understanding/understandCase";
import { storyReadOf, withStoryStated } from "../../src/lib/case-system/flow/storyStated";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${!ok && detail ? `\n      ${detail}` : ""}`);
  if (!ok) failures += 1;
};

type Journey = { id: string; city: string; start: string; story: string };
const journeys: Journey[] = [...readFileSync("docs/acceptance/small-claims-journeys.md", "utf8").matchAll(/```json\n([\s\S]*?)\n```/g)]
  .flatMap((block) => { try { const parsed = JSON.parse(block[1]); return Array.isArray(parsed) ? parsed : [parsed]; } catch { return []; } })
  .filter((entry): entry is Journey => typeof entry?.id === "string" && typeof entry?.story === "string");
const story = (id: string) => journeys.find((journey) => journey.id === id)?.story ?? "";
const T1 = story("T1");
const T2 = story("T2");
const B1 = story("B1");
const T3 = story("T3");
const T4 = story("T4");
check("the test stories are read from the journeys document", Boolean(T1 && T2 && B1 && T3 && T4));

// 1. The instruction.
const means = READ_FACTS.whenHappened.means;
check("1. When it happened is the act or omission, never a later consequence, never a range", /act or omission/.test(means) && /never a later consequence/i.test(means) && /never a range/i.test(means) && /never the day the person was served/.test(means));
const sixWordRuns = (text: string) => { const w = text.toLowerCase().replace(/[^a-z0-9$ ]+/g, " ").split(/\s+/).filter(Boolean); return w.slice(0, Math.max(0, w.length - 5)).map((_, i) => w.slice(i, i + 6).join(" ")); };
const meansWords = means.toLowerCase().replace(/[^a-z0-9$ ]+/g, " ").replace(/\s+/g, " ");
const copied = [T1, T2, B1, T3, T4].flatMap(sixWordRuns).filter((run) => meansWords.includes(run));
check("1. its examples are not the test stories (no six words in a row from T1, T2, B1, T3 or T4)", copied.length === 0, copied.slice(0, 3).join(" / "));
check("1. no example points at a day money was due or not paid (run 48965862783)", !/money not paid|was due|not made|not paid/i.test(means));
const prompt = readFileSync("src/lib/case-system/understanding/understandCase.ts", "utf8");
check("1. the events instruction asks for each event's act and its rough-day mark (20 Dec 2026)", /"act" says what the event is to the claim/.test(prompt) && /"act": "sale" \| "statement" \| "loan" \| "work-done" \| "work-due" \| "work-stopped" \| "damage" \| "payment-due" \| "found-out" \| ""/.test(prompt) && /"approximate": boolean/.test(prompt) && /"found-out" \(the first day the person saw or found out/.test(prompt));

// 2. The mark kept.
const entries = eventEntries([{ date: "2026-08-15", label: "Bought used car", quote: "q", claimBasis: true }, { date: "2026-09-05", label: "Car broke", quote: "q", claimBasis: "true" }, { date: "2026-09-06", label: "Car towed", quote: "q" }]);
check("2. eventEntries keeps claimBasis only when it is exactly true", entries[0]?.claimBasis === true && !("claimBasis" in entries[1]) && !("claimBasis" in entries[2]), JSON.stringify(entries));
// T1's events as a real reading gave them (eval run before2, run 1), the sale marked.
const SALE = "I bought a used 2017 Honda Civic from a guy named Jordan Pell on August 15 2026 for $9,800.";
const BREAKDOWN = "On September 5 the transmission died on the 403 and I had to get it towed, that was $150.";
const DEMAND = "I sent him a demand letter on September 20 asking for $4,500 by September 30 and he never paid.";
const T1_EVENTS = [
  { date: "2026-08-15", label: "Bought used Honda Civic", quote: SALE, claimBasis: true },
  { date: "2026-09-05", label: "Transmission died on the 403", quote: BREAKDOWN, claimBasis: false },
  { date: "2026-09-05", label: "Car towed for $150", quote: BREAKDOWN, claimBasis: false },
  { date: "2026-09-20", label: "Sent demand letter for $4,500", quote: DEMAND, claimBasis: false },
];
const kept = checkedEvents(T1_EVENTS, T1);
check("2. checkedEvents keeps the mark on the sale and on nothing else", kept.length === 4 && kept.filter((event) => event.claimBasis).map((event) => event.date).join() === "2026-08-15", JSON.stringify(kept));

const PATIO_QUOTE = "Grace Whitfield is suing me for $12,000 saying the patio I built at 17 Oakridge Crescent in London in July cracked by the end of September.";
const monthKept = checkedStated([{ fact: "whenHappened", value: "2026-07", quote: PATIO_QUOTE }], T2).kept.find((entry) => entry.fact === "whenHappened");
check("2. a month written \"2026-07\" is kept as July 2026 (T2)", monthKept?.value === "July 2026", JSON.stringify(monthKept));
check("2. a month the quote does not give is still refused (\"2026-08\" for T2's July)", !checkedStated([{ fact: "whenHappened", value: "2026-08", quote: PATIO_QUOTE }], T2).kept.length);

// 3. earlierClaimEvent.
const ev = (date: string, label: string, quote: string, claimBasis?: true): StoryEvent => ({ date, label, quote, ...(claimBasis ? { claimBasis } : {}) });
check("3. the earlier marked event is found (T1: the sale before September 5)", earlierClaimEvent("2026-09-05", kept)?.date === "2026-08-15");
check("3. never an unmarked event (a date in the story that is not part of the claim)", earlierClaimEvent("2026-09-05", [ev("2020-03-01", "Met him at work", "I met him at work in March 2020.")]) === null);
check("3. never a later event, even marked", earlierClaimEvent("2026-08-15", [ev("2026-09-05", "Transmission died", BREAKDOWN, true)]) === null);
check("3. never a demand, a filing or a service, even marked", ["Sent demand letter", "Claim filed at court", "Served with the claim"].every((label) => earlierClaimEvent("2026-10-01", [ev("2026-09-20", label, DEMAND, true)]) === null));
check("3. never an event served words describe, even marked", earlierClaimEvent("2026-12-01", [ev("2026-11-13", "Papers handed over", "I was handed a plaintiff's claim in person on November 13 2026.", true)]) === null);
check("3. a month counts as earlier only when its whole month is before the held day", earlierClaimEvent("2026-09-05", [ev("2026-08", "Deck built", "the deck they built in August", true)])?.date === "2026-08" && earlierClaimEvent("2026-08-20", [ev("2026-08", "Deck built", "the deck they built in August", true)]) === null);
check("3. a held month is not moved by an event in the same month (T2: July and the patio in July)", earlierClaimEvent("July 2026", [ev("2026-07", "Patio built", "the patio I built in July", true)]) === null);
check("3. of two earlier marked events, the earliest", earlierClaimEvent("2026-09-05", [ev("2026-08-20", "Statement made", "q", true), ev("2026-08-15", "Car bought", "q", true)])?.date === "2026-08-15");
check("3. nothing held gives nothing", earlierClaimEvent(null, kept) === null && earlierClaimEvent("not a date", kept) === null);
check("3. a month event is held as its month in words", heldWordsOfEvent({ date: "2026-07" }) === "July 2026" && heldWordsOfEvent({ date: "2026-08-15" }) === "2026-08-15");

// 4. The one setter, over a saved case like the live run's (story, city, start answers).
const ID = "11111111-1111-4111-8111-111111111111";
const savedCase = (text: string, city: string, record: Record<string, unknown>) => ({
  courtPath: "small-claims",
  intakeCheckpoint: { version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text, location: { province: "Ontario", city } }, situation: { record }, home: {} } },
});
const STARTING = { where: "starting", filed: "nothing", court: "small-claims" };
const held = (text: string, city: string, record: Record<string, unknown>, stated: unknown[], events: unknown[]) => {
  const file = withStoryStated(caseFileOfMaster(savedCase(text, city, record), "small-claims"), { story: text, reading: { facts: [], matterTitles: [], stated, missing: [], events }, signedIn: true });
  return { slot: file.whenHappened, read: storyReadOf({ ...file, storyText: text }).whenHappened };
};
// The live run's own reading of When it happened (main run 49915045826).
const LIVE = { fact: "whenHappened", value: "2026-09-05", quote: BREAKDOWN };
const fixed = held(T1, "Hamilton", STARTING, [LIVE], T1_EVENTS);
const quoteOf = (slot: typeof fixed.slot) => (slot?.source?.kind === "story" ? slot.source.quote : "");
check("4. T1 with the live run's September 5 and the sale marked holds August 15, 2026 with the sale's words", fixed.slot?.value === "2026-08-15" && quoteOf(fixed.slot) === SALE, JSON.stringify(fixed.slot));
check("4. every reader has the same day (storyReadOf)", fixed.read?.value === "2026-08-15", JSON.stringify(fixed.read));
check("4. the held day is still offered, not confirmed (the person confirms it on page 2)", fixed.slot?.confirmed === false);
const unmarked = held(T1, "Hamilton", STARTING, [LIVE], T1_EVENTS.map(({ claimBasis: _drop, ...rest }) => rest));
check("4. with nothing marked the reading's day stands (moved only on the reading's mark)", unmarked.slot?.value === "2026-09-05", JSON.stringify(unmarked.slot));
const right = held(T1, "Hamilton", STARTING, [{ fact: "whenHappened", value: "2026-08-15", quote: SALE }], T1_EVENTS);
check("4. T1 read right stays August 15", right.slot?.value === "2026-08-15" && quoteOf(right.slot) === SALE, JSON.stringify(right.slot));
const PATIO = "Grace Whitfield is suing me for $12,000 saying the patio I built at 17 Oakridge Crescent in London in July cracked by the end of September.";
const t2 = held(T2, "London", { where: "served", started: "them", court: "small-claims", papers: "small-claims-7A", receivedOn: "2026-11-13" }, [{ fact: "whenHappened", value: "July 2026", quote: PATIO }], [{ date: "2026-07", label: "Patio built", quote: PATIO, claimBasis: true }, { date: "2026-11-13", label: "Handed a plaintiff's claim", quote: "I was handed a plaintiff's claim in person on November 13 2026.", claimBasis: true }]);
check("4. T2 stays July 2026 (the served day, even marked, is never used)", typeof t2.slot?.value === "string" && /July 2026|2026-07/.test(String(t2.slot.value)), JSON.stringify(t2.slot));
const B1_QUOTE = "this happened on july 13 2026.";
const b1 = held(B1, "Ottawa", STARTING, [{ fact: "whenHappened", value: "2026-07-13", quote: B1_QUOTE }], [{ date: "2026-07-13", label: "Ball shattered car window", quote: "he hit the ball and it shatter my car window", claimBasis: true }]);
check("4. B1 stays July 13, 2026", b1.slot?.value === "2026-07-13", JSON.stringify(b1.slot));

// 5. "Counted from" (site owner, 16 Dec 2026, wording approved): the story event the two-year count starts from, one owner.
const t1File = withStoryStated(caseFileOfMaster(savedCase(T1, "Hamilton", STARTING), "small-claims"), { story: T1, reading: { facts: [], matterTitles: [], stated: [LIVE], missing: [], events: T1_EVENTS }, signedIn: true });
const fromSale = countedFromOf(t1File, "2026-08-15");
check("5. T1 counts from the sale, named by its event (the cross-check moved September 5 to it), not yet confirmed", fromSale?.label === "Bought used Honda Civic" && fromSale.confirmed === false, JSON.stringify(fromSale));
check("5. the approved words, unconfirmed", COUNTED_FROM("August 15, 2026", "Bought used Honda Civic", false) === "Counted from August 15, 2026: Bought used Honda Civic (from your story, not yet confirmed)");
check("5. the approved words, after \"Yes, this is right\"", COUNTED_FROM("August 15, 2026", "Bought used Honda Civic", true) === "Counted from August 15, 2026: Bought used Honda Civic");
const confirmedFile = { ...t1File, whenHappened: { ...t1File.whenHappened!, confirmed: true, state: "answered" as const } };
check("5. once the person confirmed When it happened, the line says so (no brackets)", countedFromOf(confirmedFile, "2026-08-15")?.confirmed === true);
check("5. a day page 1 saved as an answer, still marked from the story (storyPending), is not confirmed (live runs of #838, page 2)", countedFromOf({ ...t1File, whenHappened: { state: "answered" as const, value: "2026-08-15", source: { kind: "answer" as const, question: "review:case-date-act-or-omission" }, confirmed: true, storyPending: { quote: SALE } } }, "2026-08-15")?.confirmed === false);
check("5. a confirmed When it happened on another day does not confirm this one", countedFromOf({ ...confirmedFile, whenHappened: { ...confirmedFile.whenHappened, value: "2026-08-16" } }, "2026-08-15")?.confirmed === false);
check("5. the person's own words for the event win (page 2's Change)", countedFromOf({ ...t1File, storyEventEdits: { changed: { [storyEventKey(T1_EVENTS[0])]: { label: "Bought the Civic from Jordan" } }, removed: [] } }, "2026-08-15")?.label === "Bought the Civic from Jordan");
// "Names nothing" is the property: no event label (null, or "" when only a possible later start is said; the owner's live
// test of T5, 24 Dec 2026, item 2: the later start shows wherever the deadline appears, even with no event to name).
const namesNothing = (found: ReturnType<typeof countedFromOf>) => found === null || found.label === "";
check("5. an event the person removed names nothing", namesNothing(countedFromOf({ ...t1File, storyEventEdits: { changed: {}, removed: [storyEventKey(T1_EVENTS[0])] } }, "2026-08-15")));
check("5. of two events on one day, the marked one; two unmarked name nothing (never a guess)",
  countedFromOf({ ...t1File, readEvents: [ev("2026-09-05", "Transmission died", BREAKDOWN), ev("2026-09-05", "Car towed", BREAKDOWN, true)] }, "2026-09-05")?.label === "Car towed" &&
  countedFromOf({ ...t1File, readEvents: [ev("2026-09-05", "Transmission died", BREAKDOWN), ev("2026-09-05", "Car towed", BREAKDOWN)] }, "2026-09-05") === null);
check("5. one unmarked event on the day is named", countedFromOf({ ...t1File, readEvents: [ev("2026-07-13", "Ball shattered car window", "q")] }, "2026-07-13")?.label === "Ball shattered car window");
check("5. no day, a month, or no event on the day gives nothing", countedFromOf(t1File, null) === null && countedFromOf(t1File, "2026-08") === null && namesNothing(countedFromOf(t1File, "2026-08-14")));
const noEventButLater = countedFromOf(t1File, "2026-08-14");
check("5. no event on the day to name, a loss shown after it: the possible later start is still said, naming no event (item 2)",
  noEventButLater === null ? !t1File.readEvents?.some((each) => each.date > "2026-08-14") : noEventButLater.label === "" && Boolean(noEventButLater.laterStart?.day), JSON.stringify(noEventButLater));
// As page 1 saves the held day (an answer marked storyPending, caseFile.ts markStoryPending), not yet confirmed.
const savedHeld = { ...t1File, whenHappened: { state: "answered" as const, value: "2026-08-15", source: { kind: "answer" as const, question: "review:case-date-act-or-omission" }, confirmed: false, storyPending: { quote: SALE } } };
const ifRight = ifRightDeadline("plaintiff:claim-drafted-not-filed", savedHeld, null, "2026-12-16");
check("5. T1's \"If ... is right\" deadline carries the sale as its Counted from", ifRight?.day === "2026-08-15" && ifRight.countedFrom?.label === "Bought used Honda Civic" && ifRight.countedFrom.confirmed === false, JSON.stringify(ifRight));
// The count never reads the shown file (test:one-case-record check 4): the deadlines' owner reaches it only through
// countedFrom.ts caseCountedFromOf, and only to set the label (a countedFrom field), never a day it counts from.
const deadlineOwner = readFileSync("src/lib/case-system/caseFile/stepDeadlines.ts", "utf8");
const labelUses = deadlineOwner.split("\n").filter((line) => /caseCountedFromOf\(/.test(line) && !/^\s*(\*|\/\/)/.test(line));
check("5. stepDeadlines.ts reaches the shown file only for the label (caseCountedFromOf, setting countedFrom), never to count",
  !/flowCaseFile|shownCaseFileOfMaster/.test(deadlineOwner) && labelUses.length >= 2 && labelUses.every((line) => /countedFrom: caseCountedFromOf\(|withLines\(.*caseCountedFromOf\(/.test(line)), labelUses.join(" | "));
// Every page that shows a deadline counted from the day it happened draws the one line; none words it itself.
const RENDERERS = ["app/_components/IfRightDeadline.tsx", "app/builder/_components/StageAnswerPanel.tsx", "app/cases/[id]/case-file/page.tsx", "app/cases/_components/CaseWorkspace.tsx", "app/dashboard/page.tsx"];
// The one line, drawn by CountedFromLine itself or by the one deadline line (CountedDeadline, which draws it; 31 Dec 2026).
const missing = RENDERERS.filter((file) => !/<CountedFromLine found=\{|<CountedDeadline\b[\s\S]{0,400}?found=\{/.test(readFileSync(file, "utf8")));
check("5. every deadline list draws the one Counted from line (CountedFrom.tsx)", missing.length === 0, missing.join(", "));
// Once a page: the case page shows the counted deadline in the Overview's Deadline row and "Your next step"'s list as well
// as in the next-step card, so the line is the card's there (live runs 49972401373 and 49972404928 of #838: rule (f), the
// same sentence twice on the case page). Those two lists never draw it.
// Each draws its deadlines through the one deadline line with lineOnCard (31 Dec 2026), and never the line itself.
const samePage = ["app/cases/_components/CaseFilePanel.tsx", "app/_components/UpcomingDeadlines.tsx"].filter((file) => {
  const text = readFileSync(file, "utf8");
  const drawn = [...text.matchAll(/<(?:CountedDeadline|DeadlineLine)\b[^>]*>/g)].map((match) => match[0]);
  return /<CountedFromLine\b/.test(text) || !drawn.length || drawn.some((tag) => !/\blineOnCard\b/.test(tag));
});
check("5. the lists that share the next-step card's page leave the line to the card (once a page, rule (f))", samePage.length === 0, samePage.join(", "));
// Code only: a doc comment may quote the words.
const codeOnly = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
function buildsTheWords(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return entry.name === "node_modules" ? [] : buildsTheWords(full);
    return /\.(ts|tsx)$/.test(entry.name) && /`Counted from \$\{/.test(codeOnly(readFileSync(full, "utf8"))) ? [full] : [];
  });
}
const ownWords = [...buildsTheWords("app"), ...buildsTheWords("src")];
check("5. the words \"Counted from <day>: <event>\" are built once (flowCopy.ts COUNTED_FROM; the arrival note's own \"Counted from the day you gave\" is another sentence)", ownWords.length === 1 && ownWords[0] === "src/lib/case-system/copy/flowCopy.ts", ownWords.join(", "));

// 6. One rule for every story (site owner, 20 Dec 2026, T4 round item 5).
const actEntries = eventEntries([{ date: "2026-05-14", label: "Fence finished", quote: "q", act: "work-done" }, { date: "2026-05-19", label: "Stopped showing up", quote: "q", act: "work-stopped", approximate: true }, { date: "2026-08-03", label: "Fence fell", quote: "q", act: "the fall" }, { date: "2026-08-04", label: "Fence fell", quote: "q", act: "found-out", approximate: "yes" }]);
check("6. eventEntries keeps an act from the rule's list only, and approximate only when exactly true", actEntries[0]?.act === "work-done" && actEntries[1]?.approximate === true && !("act" in actEntries[2]) && actEntries[3]?.act === "found-out" && !("approximate" in actEntries[3]), JSON.stringify(actEntries));
const at = (date: string, label: string, quote: string, act: StoryEvent["act"], approximate?: true): StoryEvent => ({ date, label, quote, act, ...(approximate ? { approximate } : {}) });
check("6. the earlier of two acts (a statement before the sale)", limitationEventOf([at("2026-08-15", "Car bought", "q", "sale"), at("2026-08-10", "Said never in an accident", "q", "statement")])?.date === "2026-08-10");
check("6. never a found-out day, even earliest", limitationEventOf([at("2026-08-03", "Fence fell", "q", "found-out"), at("2026-09-01", "Paid", "q", "payment-due")])?.date === "2026-09-01");
check("6. money lent with a day set for repaying it counts from that day, never the day it was lent (owner, 20 Dec 2026: \"Money not paid: day payment was due\")", limitationEventOf([at("2026-02-01", "Lent $3,000", "q", "loan"), at("2026-06-30", "Repayment due", "q", "payment-due")])?.date === "2026-06-30");
check("6. money lent with no day set for repaying it still counts from the loan", limitationEventOf([at("2026-02-01", "Lent $3,000", "q", "loan")])?.date === "2026-02-01");
check("6. unfinished work: never an approximate day, never a month", limitationEventOf([at("2026-05-19", "Stopped showing up", "q", "work-stopped", true), at("2026-05", "Work due", "q", "work-due")]) === null);
check("6. a month counts for work done (T2's patio in July)", limitationEventOf([at("2026-07", "Patio built", "q", "work-done")])?.date === "2026-07");
check("6. never a demand, a filing or a service, even marked", limitationEventOf([at("2026-09-20", "Sent demand letter", "q", "payment-due")]) === null);
check("6. no act marked gives nothing (the claimBasis rule then applies)", limitationEventOf(kept) === null);
// CI run 50948505627 (21 Dec 2026), T5 runs 5, 7 and 9: the demand letter's pay-by day marked payment-due under a label
// with no "demand" in it was held instead of September 16. Never the moment, whatever the label; a real due day still is.
const T5_DEMAND = "On Tuesday, October 20, 2026, I sent Rideau Auto Care a demand letter by email and by registered mail asking them to pay me $8,895 by November 6, 2026.";
check("6. never the day the person's own demand asks to be paid by, whatever its label (T5)", limitationEventOf([at("2026-11-06", "Payment deadline", T5_DEMAND, "payment-due")]) === null);
check("6. a payment due day in a sentence with no demand is still the moment", limitationEventOf([at("2026-06-01", "Loan repayment due", "He agreed to pay me back by June 1, 2026.", "payment-due")])?.date === "2026-06-01");
check("6. the later start: a found-out day after the counted day, never one on or before it", laterStartOf([at("2026-08-03", "Fence fell", "q", "found-out")], "2026-05-14")?.date === "2026-08-03" && laterStartOf([at("2026-05-14", "Saw it", "q", "found-out")], "2026-05-14") === null && laterStartOf([at("2026-08", "Saw it", "q", "found-out")], "2026-08-15") === null);

// T3 and T4 as a reading gives their events, through checkedEvents and the one setter.
const T3_DUE = "They were supposed to be finished by May 29.";
const T3_STOPPED = "Around May 19 they stopped showing up.";
const T3_LEFT = "On June 12 his crew came and took all their tools and the leftover flooring and left.";
const T3_EVENTS = [
  { date: "2026-03-03", label: "Contract signed for $32,000", quote: "We signed a contract on March 3 for $32,000 including HST.", act: "" },
  { date: "2026-05-19", label: "They stopped showing up", quote: T3_STOPPED, act: "work-stopped", approximate: true },
  { date: "2026-05-29", label: "Supposed to be finished", quote: T3_DUE, act: "work-due", approximate: false },
  { date: "2026-06-12", label: "Crew took tools and left", quote: T3_LEFT, act: "work-stopped", approximate: false },
];
const t3Kept = checkedEvents(T3_EVENTS, T3);
check("6. T3's events are kept with their marks (around May 19 approximate)", t3Kept.length === 4 && t3Kept.find((event) => event.date === "2026-05-19")?.approximate === true && t3Kept.find((event) => event.date === "2026-05-29")?.act === "work-due", JSON.stringify(t3Kept));
const T3_SAID = "We signed a contract on March 3 for $32,000 including HST.";
const t3 = held(T3, "Ottawa", STARTING, [{ fact: "whenHappened", value: "2026-03-03", quote: T3_SAID }], T3_EVENTS);
check("6. T3 holds May 29, 2026 (the finish date passed; around May 19 is not exact, June 12 is later), with its words", t3.slot?.value === "2026-05-29" && quoteOf(t3.slot) === T3_DUE && t3.read?.value === "2026-05-29", JSON.stringify(t3.slot));

const T4_DONE = "He finished the fence on May 14, 2026, and I paid the other $4,200 by e-transfer on May 15, 2026.";
const T4_FELL = "On August 3, 2026, a 40-foot section of the fence leaned over and fell into my yard.";
const T4_EVENTS = [
  { date: "2026-04-06", label: "Signed written quote with Daniel Kovac", quote: "On April 6, 2026, I signed a written quote with Daniel Kovac to build a 120-foot cedar fence around my backyard at 27 TEST Cedar Lane for $8,400 including HST.", act: "" },
  { date: "2026-05-14", label: "He finished the fence", quote: T4_DONE, act: "work-done" },
  { date: "2026-08-03", label: "Fence section fell into yard", quote: T4_FELL, act: "found-out" },
  { date: "2026-08-05", label: "Paid $250 to haul away section", quote: "On August 5, 2026, I paid TEST Barrie Junk Removal $250 to haul away the fallen section.", act: "" },
];
const t4 = held(T4, "Barrie", STARTING, [{ fact: "whenHappened", value: "2026-08-03", quote: T4_FELL }], T4_EVENTS);
check("6. T4 read as August 3 (the day it fell) holds May 14, 2026 (the fence was finished), with its words, on every reader", t4.slot?.value === "2026-05-14" && quoteOf(t4.slot) === T4_DONE && t4.read?.value === "2026-05-14", JSON.stringify(t4.slot));
const t4File = withStoryStated(caseFileOfMaster(savedCase(T4, "Barrie", STARTING), "small-claims"), { story: T4, reading: { facts: [], matterTitles: [], stated: [{ fact: "whenHappened", value: "2026-08-03", quote: T4_FELL }], missing: [], events: T4_EVENTS }, signedIn: true });
const t4Counted = stepCountedFrom("plaintiff:claim-drafted-not-filed", t4File, null);
// The owner wrote "your last day is Sunday, May 14, 2028" and asked that the weekday and any move off a weekend come from
// the site's deadline owner, never by hand: the engine (deadlineEngine.ts, Legislation Act s. 88 (2) lists Sunday as a
// holiday, s. 89 (1) runs a period ending on one to the next day that is not) counts the second anniversary, a Sunday, to
// Monday, May 15, 2028. The line says the engine's day.
check("6. T4's card counts from May 14, 2026, names the finished fence, carries August 3 as the later start and the engine's last day (Monday, May 15, 2028)", t4Counted?.day === "2026-05-14" && t4Counted.label === "He finished the fence" && t4Counted.laterStart?.day === "2026-08-03" && t4Counted.lastDay?.date === "2028-05-15", JSON.stringify(t4Counted));
check("6. T4's line in the owner's words, the last day and its weekday the engine's",
  t4Counted !== null && countedFromWords(t4Counted) === "Counted from Thursday, May 14, 2026 (He finished the fence) (from your story, not yet confirmed): your last day is Monday, May 15, 2028.", t4Counted ? countedFromWords(t4Counted) : "none");
check("6. a statutory counted day an office is closed on is the last day counted, never THE last day (deadlineLineFor's rule)",
  t4Counted !== null && countedFromWords({ ...t4Counted, lastDay: { date: "2028-05-13", statutory: true } }).endsWith("the last day counted is Saturday, May 13, 2028.") && countedFromWords({ ...t4Counted, lastDay: { date: "2028-05-13", statutory: false } }).endsWith("your last day is Saturday, May 13, 2028."));
check("6. T4's later-start line, the owner's words with the day", t4Counted !== null && laterStartWords(t4Counted) === "Your story says you first saw the problem on Monday, August 3, 2026. If you can show you could not have known before then, the two years may start that day instead (Limitations Act, s. 4 and 5(1)). We count from the earlier date so you don't miss it.", t4Counted ? laterStartWords(t4Counted) : "none");
check("6. the owner's words with an open last day", COUNTED_FROM("Saturday, August 15, 2026", "Bought used Honda Civic", true, { day: "Tuesday, August 15, 2028", closed: false }) === "Counted from Saturday, August 15, 2026 (Bought used Honda Civic): your last day is Tuesday, August 15, 2028." && LATER_START("x").startsWith("Your story says you first saw the problem on x."));
check("6. the presumption sentence is the owner's of 20 Dec 2026", DEADLINE_TEMPLATES["presumed-discovery-from-injury"].text === "You have two years from the day you knew, or ought to have known, about your claim (Limitations Act, 2002, s. 4 and s. 5 (1)). The law presumes that is the day it happened, unless you can show otherwise (s. 5 (2)).");
const t1Acts = held(T1, "Hamilton", STARTING, [LIVE], [{ ...T1_EVENTS[0], claimBasis: false, act: "sale" }, { ...T1_EVENTS[1], claimBasis: false, act: "found-out" }, ...T1_EVENTS.slice(2).map((event) => ({ ...event, act: "" }))]);
check("6. T1 by the act marks holds the sale, August 15, 2026", t1Acts.slot?.value === "2026-08-15" && quoteOf(t1Acts.slot) === SALE, JSON.stringify(t1Acts.slot));
const t2Acts = held(T2, "London", { where: "served", started: "them", court: "small-claims", papers: "small-claims-7A", receivedOn: "2026-11-13" }, [{ fact: "whenHappened", value: "July 2026", quote: PATIO }], [{ date: "2026-07", label: "Patio built", quote: PATIO, act: "work-done" }]);
check("6. T2 by the act marks stays July 2026", typeof t2Acts.slot?.value === "string" && /July 2026|2026-07/.test(String(t2Acts.slot.value)), JSON.stringify(t2Acts.slot));

// 7. The counted line once (decision 4, 29 Dec 2026), drawn with each counted deadline on the card since the site owner's order
// of 31 Dec 2026 ("every page shows that one"; R9): stepCountWorking is the same builder's lines.
const t4Working = stepCountWorking("plaintiff:claim-drafted-not-filed", t4File, null);
check("7. T4: \"Count my deadline\" shows the two-year limit's line (the finished fence, May 14, 2026; last day May 15, 2028)", t4Working.length === 1 && t4Working[0].day === "2026-05-14" && t4Working[0].label === "He finished the fence" && t4Working[0].lastDay?.date === "2028-05-15", JSON.stringify(t4Working));
check("7. it is the same line the card used to show (the same day, event and later start)", t4Counted !== null && t4Working[0] !== undefined && JSON.stringify(t4Working[0]) === JSON.stringify(t4Counted));
{
  const card = readFileSync("app/builder/_components/StageAnswerPanel.tsx", "utf8");
  const cardBody = card.slice(card.indexOf("export function NextStepCard("), card.indexOf("\nexport", card.indexOf("export function NextStepCard(") + 10));
  check("7. the line shows once on the card: with each counted deadline, from the one builder, and never again in the dates box",
    cardBody.length > 1000 && /found=\{deadline\.id \? lines\[deadline\.id\] : null\}/.test(cardBody) && /stepDeadlinesWithLines\(stageId, file, dateAnswers/.test(card) && !/<CountedFromLine\b/.test(card));
}

console.log(failures ? `\n${failures} check(s) failed.` : "\nAll checks passed.");
process.exit(failures ? 1 : 0);
