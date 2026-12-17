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
 *
 * WHAT FAILURE THIS CATCHES: a deadline counted from a breakdown, a repair or a demand letter when the story's events hold
 * the earlier sale the claim is about; and the opposite error, a date moved to an event that is not part of the claim.
 * The live stability (ten real readings) is the billed eval scripts/eval/whenHappenedStability.ts, run by hand.
 */
import { readFileSync } from "node:fs";
import { READ_FACTS, checkedStated } from "../../src/lib/case-system/caseFile/readingStated";
import { earlierClaimEvent, heldWordsOfEvent } from "../../src/lib/case-system/caseFile/limitationStart";
import { checkedEvents, type StoryEvent } from "../../src/lib/case-system/caseFile/storyEvents";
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

console.log(failures ? `\n${failures} check(s) failed.` : "\nAll checks passed.");
process.exit(failures ? 1 : 0);
