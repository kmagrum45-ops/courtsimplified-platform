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
 * WHAT FAILURE THIS CATCHES: a deadline counted from a breakdown, a repair or a demand letter when the story's events hold
 * the earlier sale the claim is about; and the opposite error, a date moved to an event that is not part of the claim.
 * The live stability (ten real readings) is the billed eval scripts/eval/whenHappenedStability.ts, run by hand.
 */
import { readdirSync, readFileSync } from "node:fs";
import { READ_FACTS, checkedStated } from "../../src/lib/case-system/caseFile/readingStated";
import { earlierClaimEvent, heldWordsOfEvent } from "../../src/lib/case-system/caseFile/limitationStart";
import { checkedEvents, storyEventKey, type StoryEvent } from "../../src/lib/case-system/caseFile/storyEvents";
import { countedFromOf } from "../../src/lib/case-system/caseFile/countedFrom";
import { ifRightDeadline } from "../../src/lib/case-system/caseFile/stepDeadlines";
import { COUNTED_FROM } from "../../src/lib/case-system/copy/flowCopy";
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
check("the test stories are read from the journeys document", Boolean(T1 && T2 && B1));

// 1. The instruction.
const means = READ_FACTS.whenHappened.means;
check("1. When it happened is the act or omission, never a later consequence, never a range", /act or omission/.test(means) && /never a later consequence/i.test(means) && /never a range/i.test(means) && /never the day the person was served/.test(means));
const sixWordRuns = (text: string) => { const w = text.toLowerCase().replace(/[^a-z0-9$ ]+/g, " ").split(/\s+/).filter(Boolean); return w.slice(0, Math.max(0, w.length - 5)).map((_, i) => w.slice(i, i + 6).join(" ")); };
const meansWords = means.toLowerCase().replace(/[^a-z0-9$ ]+/g, " ").replace(/\s+/g, " ");
const copied = [T1, T2, B1].flatMap(sixWordRuns).filter((run) => meansWords.includes(run));
check("1. its examples are not the test stories (no six words in a row from T1, T2 or B1)", copied.length === 0, copied.slice(0, 3).join(" / "));
check("1. no example points at a day money was due or not paid (run 48965862783)", !/money not paid|was due|not made|not paid/i.test(means));
const prompt = readFileSync("src/lib/case-system/understanding/understandCase.ts", "utf8");
check("1. the events instruction asks for claimBasis", /"claimBasis" is true only for the act or omission the claim is based on/.test(prompt) && /"claimBasis": boolean/.test(prompt));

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
check("5. an event the person removed names nothing", countedFromOf({ ...t1File, storyEventEdits: { changed: {}, removed: [storyEventKey(T1_EVENTS[0])] } }, "2026-08-15") === null);
check("5. of two events on one day, the marked one; two unmarked name nothing (never a guess)",
  countedFromOf({ ...t1File, readEvents: [ev("2026-09-05", "Transmission died", BREAKDOWN), ev("2026-09-05", "Car towed", BREAKDOWN, true)] }, "2026-09-05")?.label === "Car towed" &&
  countedFromOf({ ...t1File, readEvents: [ev("2026-09-05", "Transmission died", BREAKDOWN), ev("2026-09-05", "Car towed", BREAKDOWN)] }, "2026-09-05") === null);
check("5. one unmarked event on the day is named", countedFromOf({ ...t1File, readEvents: [ev("2026-07-13", "Ball shattered car window", "q")] }, "2026-07-13")?.label === "Ball shattered car window");
check("5. no day, a month, or no event on the day gives nothing", countedFromOf(t1File, null) === null && countedFromOf(t1File, "2026-08") === null && countedFromOf(t1File, "2026-08-14") === null);
// As page 1 saves the held day (an answer marked storyPending, caseFile.ts markStoryPending), not yet confirmed.
const savedHeld = { ...t1File, whenHappened: { state: "answered" as const, value: "2026-08-15", source: { kind: "answer" as const, question: "review:case-date-act-or-omission" }, confirmed: false, storyPending: { quote: SALE } } };
const ifRight = ifRightDeadline("plaintiff:claim-drafted-not-filed", savedHeld, null, "2026-12-16");
check("5. T1's \"If ... is right\" deadline carries the sale as its Counted from", ifRight?.day === "2026-08-15" && ifRight.countedFrom?.label === "Bought used Honda Civic" && ifRight.countedFrom.confirmed === false, JSON.stringify(ifRight));
// The count never reads the shown file (test:one-case-record check 4): the deadlines' owner reaches it only through
// countedFrom.ts caseCountedFromOf, and only to set the label (a countedFrom field), never a day it counts from.
const deadlineOwner = readFileSync("src/lib/case-system/caseFile/stepDeadlines.ts", "utf8");
const labelUses = deadlineOwner.split("\n").filter((line) => /caseCountedFromOf\(/.test(line) && !/^\s*(\*|\/\/)/.test(line));
check("5. stepDeadlines.ts reaches the shown file only for the label (caseCountedFromOf, setting countedFrom), never to count",
  !/flowCaseFile|shownCaseFileOfMaster/.test(deadlineOwner) && labelUses.length >= 2 && labelUses.every((line) => /countedFrom: caseCountedFromOf\(|withCountedFrom\(.*caseCountedFromOf\(/.test(line)), labelUses.join(" | "));
// Every page that shows a deadline counted from the day it happened draws the one line; none words it itself.
const RENDERERS = ["app/_components/IfRightDeadline.tsx", "app/builder/_components/StageAnswerPanel.tsx", "app/cases/[id]/case-file/page.tsx", "app/cases/_components/CaseWorkspace.tsx", "app/dashboard/page.tsx"];
const missing = RENDERERS.filter((file) => !/<CountedFromLine found=\{/.test(readFileSync(file, "utf8")));
check("5. every deadline list draws the one Counted from line (CountedFrom.tsx)", missing.length === 0, missing.join(", "));
// Once a page: the case page shows the counted deadline in the Overview's Deadline row and "Your next step"'s list as well
// as in the next-step card, so the line is the card's there (live runs 49972401373 and 49972404928 of #838: rule (f), the
// same sentence twice on the case page). Those two lists never draw it.
const samePage = ["app/cases/_components/CaseFilePanel.tsx", "app/_components/UpcomingDeadlines.tsx"].filter((file) => /CountedFromLine|countedFrom/.test(readFileSync(file, "utf8")));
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

console.log(failures ? `\n${failures} check(s) failed.` : "\nAll checks passed.");
process.exit(failures ? 1 : 0);
