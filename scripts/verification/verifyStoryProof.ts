/**
 * EVERY FACT READ FROM THE STORY IS PROVEN BY THE STORY, OR IT IS NOT SHOWN (site owner, 31 Dec 2026, rule 1 of the
 * story-proof design: "the AI must show its proof"; reg6 live run on b293ccc39, items A, R12, R24, R27).
 *
 * Free: no AI call. For every saved story and every saved reading (fixtures/saved-readings), the case is built the way the
 * browser builds it (savedReadings/savedCase.ts) and what page 2 and the case pages show is checked against the story text:
 *
 *   1. Events (page 2's "What happened, in order", the saved events after Yes, the "first saw the problem" line):
 *      1a the event's day is written in a sentence of its quote, or code dates it from "that day" / "the same day"
 *         (storyEvents.ts sameDayOf); 1b it is never the day the person's own demand asked to be paid by, unless that same
 *         sentence says it was not paid (T1's "by September 30 and he never paid" is kept, round of 18 Dec 2026, E5; T5's
 *         "Nov 6: Date requested for payment" is not an event); 1c the label states nothing the sentence writing its day
 *         does not (storyEvents.ts labelStatesMoreThanQuote, judged on that one sentence, never on its neighbours).
 *   2. Every first-person sentence dated by "that day" / "the same day" (T4: "I texted Daniel the same day with photos.")
 *      is an event on that day.
 *   3. Evidence: no place says "you said you have" a piece (Still to do, the Documents page's group, the drafts' list;
 *      evidenceCovers.ts storySaysHeld) unless a story sentence naming it says they have it ("I kept the receipt", "I took photos").
 *      Paying for something ("I had it towed, that was $150") is not having its receipt (reg6 item A, "Tow receipt for
 *      $165: you said you have this").
 *   4. Page 2's facts: every dollar figure and full date a line shows is in the story words it holds (its quote), or is the
 *      sum or difference of two figures there; a note that quotes only a piece of the sentence quotes the figure too
 *      (reg6 R27, T5 "What was paid" quoting "When I picked up the car on Wednesday").
 *   5. Planted inventions, each in a copy of a real reading, are all caught: a pay-by day as an event, a "passed without
 *      reply" event whose "never" is in another sentence, an event a day off, a quote not in the story, a receipt from a
 *      payment, a figure its quote does not hold, a date three days off its quote. 5p (positive control): a piece of
 *      evidence the story says is kept IS shown as held, and every real event of the readings that passes 1 stays.
 * Failure it exists to catch: a fact on screen the story never stated (the repeats of Nov-Dec 2026, each fixed for one
 * example while the next live reading invented another).
 */
import { savedStories, buildSavedCase, type SavedReading, type SavedStory } from "./savedReadings/savedCase";
import { eventsAsLeft, labelStatesMoreThanQuote, sameDayOf, type StoryEvent } from "../../src/lib/case-system/caseFile/storyEvents";
import { caseCheckOfCase } from "../../src/lib/case-system/caseReview/caseCheckOfCase";
import { pageViews } from "./savedReadings/pages";
import { reviewLineFact, reviewLines } from "../../src/lib/case-system/flow/reviewLines";
import { storyNotesForPage } from "../../src/lib/case-system/flow/storyNotes";
import { dollarFiguresIn } from "../../src/lib/case-system/format/dollarFigures";
import { findDates } from "../../src/lib/case-system/dates";
import { sentences } from "../../src/lib/case-system/sentences";

/**
 * THE OPEN LIST: checks today's code still fails, each with the step of the story-proof plan that closes it (31 Dec 2026).
 * Shrink-only: an open check that passes fails this suite until its entry is deleted, so the list can only go to zero, and a
 * check not on it fails as any check does. Never add an entry: a new failure is fixed, not listed.
 */
const OPEN: Record<string, string> = {
};
let failures = 0;
const openSeen = new Set<string>();
function check(name: string, ok: boolean, detail: string[] = [], open?: string) {
  const more = !detail.length ? "" : `\n      ${detail.slice(0, 25).join("\n      ")}${detail.length > 25 ? `\n      ... and ${detail.length - 25} more` : ""}`;
  if (open && OPEN[open]) {
    openSeen.add(open);
    if (ok) { console.log(`FAIL  ${name}\n      now passes: delete "${open}" from OPEN`); failures += 1; }
    else console.log(`open  ${name} [${open}: ${OPEN[open]}] (${detail.length} found)${more}`);
    return;
  }
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : more}`);
  if (!ok) failures += 1;
}

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const plain = (text: string) => text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();
const storySentences = (story: string) => story.split(/\n+/).flatMap((paragraph) => sentences(paragraph)).map(plain).filter(Boolean);

/** Whether a sentence writes the day (month name or its short form and the day number; a year, if beside it, must match). */
export function dayWritten(iso: string, sentence: string): boolean {
  const [year, month, day] = iso.split("-").map(Number);
  if (!month) return false;
  const name = MONTHS[month - 1];
  const short = name.slice(0, 3);
  const said = sentence.toLowerCase();
  if (said.includes(iso)) return true;
  const monthWord = `(?:${name}|${short}\\.?|${name.slice(0, 4)}\\.?)`;
  const patterns = [
    new RegExp(`\\b${monthWord}\\s+${day}(?:st|nd|rd|th)?\\b(?:,?\\s*(\\d{4}))?`, "g"),
    new RegExp(`\\b${day}(?:st|nd|rd|th)?\\s+(?:of\\s+)?${monthWord}\\b(?:,?\\s*(\\d{4}))?`, "g"),
  ];
  if (!day) return new RegExp(`\\b${name}\\b`).test(said) && (!said.match(/\b(20\d\d)\b/) || said.includes(String(year)));
  return patterns.some((pattern) => [...said.matchAll(pattern)].some((found) => !found[1] || Number(found[1]) === year));
}

/** The sentences of a quote. */
const quoteSentences = (quote: string) => sentences(plain(quote)).map((each) => each.trim()).filter(Boolean);

/** The person's own demand asking to be paid by a day: "asking him to pay me $7,150 by September 18, 2026". */
const DEMAND = /\b(?:demand|asking|asked|requesting|requested|request)\b/i;
const PAY_BY = (iso: string) => {
  const [, month, day] = iso.split("-").map(Number);
  const name = MONTHS[month - 1];
  return new RegExp(`\\b(?:by|before|no later than|until)\\s+(?:\\w+day,?\\s+)?(?:${name}|${name.slice(0, 3)}\\.?)\\s+${day}\\b`, "i");
};
const SAYS_NOT_MET = /\b(?:never|not|didn't|did not|nothing|no)\b[^.]*\b(?:paid|pay|payment|replied|respond(?:ed)?|answer(?:ed)?)\b|\bunpaid\b/i;

/** The one sentence that holds an event's day: a sentence of its quote that writes the day, else one sameDayOf dates. */
function sentenceOfDay(event: Pick<StoryEvent, "date" | "quote">, story: string): string | null {
  const parts = quoteSentences(event.quote);
  const written = parts.find((part) => dayWritten(event.date, part));
  if (written) return written;
  // The day the one owner gives a sentence that writes none (storyEvents.ts sameDayOf: "that day", "the next day", the person's
  // own act straight after a dated sentence; site owner, 1 Jan 2027, items 5 and B3).
  return parts.find((part) => sameDayOf(part, story) === event.date) ?? null;
}

/** What is wrong with one shown event, or null when the story proves it. */
export function eventFault(event: Pick<StoryEvent, "date" | "label" | "quote">, story: string): string | null {
  const day = sentenceOfDay(event, story);
  if (!day) return "1a its day is written in no sentence of its quote";
  if (/^\d{4}-\d{2}-\d{2}$/.test(event.date) && DEMAND.test(day) && PAY_BY(event.date).test(day) && !SAYS_NOT_MET.test(day)) return "1b it is the day the person's own demand asked to be paid by";
  if (labelStatesMoreThanQuote(event.label, day)) return "1c its label states what the sentence of its day does not";
  return null;
}

/** "I kept the receipt", "I still have the texts", "I took photos": the story says the person has it. */
const POSSESSION = /\bI\s+(?:still\s+)?(?:have|kept|keep|saved|took|photographed|recorded|filmed)\b(?!\s+(?:not|never|no|been|to)\b)|\b(?:I have|I've got|I got)\s+(?:a|the|my)\s+copy\b|\b(?:attached|enclosed)\b/i;
const NOT_NOUN = new Set(["the", "and", "for", "with", "from", "that", "this", "your", "their", "of", "to", "or", "a", "an", "in", "on", "by", "paid", "sent", "record", "records", "including", "dated"]);
const nounsOf = (text: string) => text.toLowerCase().replace(/\$[\d,.]+/g, " ").replace(/[^a-z\s-]+/g, " ").split(/[\s-]+/).filter((word) => word.length > 3 && !NOT_NOUN.has(word));
/** A story sentence that names the piece and says the person has it, or null. */
export function possessionProof(item: string, story: string): string | null {
  const nouns = nounsOf(item);
  return storySentences(story).find((sentence) => POSSESSION.test(sentence) && nouns.some((noun) => nounsOf(sentence).some((word) => word.startsWith(noun.slice(0, 5))))) ?? null;
}

/** The figures and full days a shown value states, each with whether its held quote holds it. */
function unprovenValues(shown: string, quote: string): string[] {
  const quoteFigures = dollarFiguresIn(quote).map((figure) => figure.value);
  const pairs = quoteFigures.flatMap((a) => quoteFigures.flatMap((b) => [a + b, Math.abs(a - b)]));
  const figures = dollarFiguresIn(shown).filter((figure) => !quoteFigures.includes(figure.value) && !pairs.some((value) => Math.abs(value - figure.value) < 0.005)).map((figure) => figure.text);
  const days = findDates(shown).filter((date) => date.precision === "day" && !dayWritten(date.iso, quote) && sameDayOf(quote, quote) !== date.iso).map((date) => date.source);
  return [...figures, ...days];
}

/**
 * Check 4 over one page's lines, in the page's order. Each figure and day a line shows is in its held quote; and it is in
 * story words the person sees at that line or above. Each line's note quotes only what the page has not quoted yet (the
 * site owner's rule that a sentence is quoted once on a page, storyNotes.ts; 120 pages failed rules (f) and (p) when lines
 * repeated it), so the words may be the line's own note or an earlier line's. Words quoted only below the line, or nowhere,
 * do not prove it (check 4p plants both orders).
 */
function lineFaults(lines: Shown["lines"]): { counted: number; faults: string[] } {
  const faults: string[] = [];
  let counted = 0;
  let above = "";
  for (const line of lines) {
    const piece = (/“([^”]*)”/.exec(line.note)?.[1] ?? "").replace(/…/g, " ");
    const onPage = `${above} ${piece}`;
    above = onPage;
    if (!line.shown || !line.quote) continue;
    counted += 1;
    const missing = unprovenValues(line.shown, line.quote);
    if (missing.length) { faults.push(`${line.fact}: shows ${missing.join(", ")} not in its quote`); continue; }
    const pieceMissing = piece && plain(piece) !== plain(line.quote) ? unprovenValues(line.shown, onPage) : [];
    if (pieceMissing.length) faults.push(`${line.fact}: its note quotes "${piece.slice(0, 60)}", without ${pieceMissing.join(", ")}, and no note above quotes it`);
  }
  return { counted, faults };
}

type Shown = { events: StoryEvent[]; saved: string[]; had: string[]; lines: { fact: string; shown: string; quote: string; note: string }[] };
function shownOf(story: SavedStory, reading: SavedReading): Shown {
  const unconfirmed = buildSavedCase(story, reading, { confirm: false });
  const built = buildSavedCase(story, reading);
  const notes = storyNotesForPage();
  const lines: Shown["lines"] = [];
  for (const line of reviewLines(unconfirmed.pageTwo)) {
    if (!line.pending) continue;
    const shown = line.kind === "slot" && line.notAnswered ? "" : line.words;
    const fact = reviewLineFact(line);
    lines.push({ fact, shown, quote: line.pending.quote ?? "", note: notes.pending(line.pending, shown) });
  }
  return {
    events: eventsAsLeft(unconfirmed.pageTwo.readEvents, undefined, undefined),
    saved: built.events.map((event) => `${String(event.occurredAtNormalized ?? event.occurredAtRaw ?? "")}: ${String(event.title ?? "")}`),
    had: heldClaimsOf(story, reading, built),
    lines,
  };
}

/**
 * Every piece a page says the person HAS ("you said you have"), as the pages draw it after Yes: the Documents page's group
 * "The evidence you said you have" ("evidence you said you have: ..."), the drafts' "The evidence you said you have:" list,
 * and Still to do's "... you said you have this" (caseCheckOfCase). Not the affidavit's "DOCUMENTS YOU REFER TO": it lists
 * each piece "(not uploaded yet)" until a file is added (owner's round item 8), which says nothing of having it.
 * Not read here: the one evidence list itself, which keeps every piece the story names (E2, site owner 15 Dec 2026: "'Evidence
 * you have' lists every document the story names"); page 2, the Overview and the Case file show it whole under that label,
 * and the checklist under "From the evidence you listed:". The label is the owner's to change (reported 1 Jan 2027).
 */
function heldClaimsOf(story: SavedStory, reading: SavedReading, built: ReturnType<typeof buildSavedCase>): string[] {
  const { views } = pageViews(story, reading);
  const out: string[] = [];
  for (const line of views.documents.split("\n")) if (line.startsWith("evidence you said you have: ")) out.push(line.slice(28));
  // A draft's line is "<draft>: <text>"; a list runs from its heading to the next heading (capitals) or an empty text.
  const draftLines = views.drafts.split("\n").map((line) => ({ draft: line.slice(0, line.indexOf(": ")), text: line.slice(line.indexOf(": ") + 2) }));
  draftLines.forEach(({ draft, text }, at) => {
    if (text !== "The evidence you said you have:") return;
    for (const next of draftLines.slice(at + 1)) {
      if (next.draft !== draft || !next.text.trim() || (/^[A-Z0-9 ,'()-]+$/.test(next.text) && /[A-Z]{3}/.test(next.text)) || next.text.endsWith(":")) break;
      out.push(next.text.replace(/^[-•*\d.\s]+/, ""));
    }
  });
  const check = caseCheckOfCase("00000000-0000-4000-8000-0000000005a1", built.master, "small-claims", [], [], []);
  for (const item of check.items) { const said = /^(.*): you said you have this/.exec(item.text ?? ""); if (said) out.push(said[1]); }
  return [...new Set(out.map((item) => item.trim().replace(/[.]$/, "")).filter(Boolean))];
}

const stories = savedStories();
const SAME_DAY_I = /\bI\b[^.]*\b(?:that|the same) day\b|\b(?:that|the same) day\b[^.]*\bI\b/i;

// 1-4 over every story and reading.
{
  const eventFaults: string[] = [];
  const sameDayMissing: string[] = [];
  const unprovenHad: string[] = [];
  const unprovenLines: string[] = [];
  let events = 0, lines = 0;
  for (const story of stories) for (const reading of story.readings) {
    const at = `${story.id} (${reading.reading})`;
    const shown = shownOf(story, reading);
    for (const event of shown.events) {
      events += 1;
      const fault = eventFault(event, story.story);
      if (fault) eventFaults.push(`${at} ${event.date} "${event.label}": ${fault}`);
    }
    for (const sentence of storySentences(story.story).filter((each) => SAME_DAY_I.test(each))) {
      const day = sameDayOf(sentence, story.story);
      if (!day) continue;
      if (!shown.events.some((event) => event.date === day && plain(event.quote).includes(sentence))) sameDayMissing.push(`${at} ${day}: "${sentence}"`);
    }
    for (const item of new Set(shown.had)) if (!possessionProof(item, story.story)) unprovenHad.push(`${at} "${item}"`);
    const page = lineFaults(shown.lines);
    lines += page.counted;
    unprovenLines.push(...page.faults.map((fault) => `${at} ${fault}`));
  }
  check(`1. every event shown is proven by the sentence that writes its day (${events} events, every story and reading)`, events > 0 && eventFaults.length === 0, eventFaults);
  check("2. every first-person sentence dated by \"that day\" / \"the same day\" is an event on that day", sameDayMissing.length === 0, sameDayMissing);
  check("3. no piece of evidence is said to be held unless a story sentence naming it says the person has it", unprovenHad.length === 0, unprovenHad, "3-evidence");
  check(`4. every figure and day a page 2 fact shows is in its quote, and in the piece its note quotes (${lines} lines)`, lines > 0 && unprovenLines.length === 0, unprovenLines);
}

// 5. Planted inventions. Each plant has a twin: the same kind of fact, proven by the story, put in the same way, which must
// be shown. A plant whose twin is not shown never reached the screen, so its "caught" proves nothing (the first draft of this
// suite had two such: a 13th evidence entry cut by the reading's cap of 12, and a value sharing no word with its quote).
{
  const byId = (id: string) => {
    const found = stories.find((story) => story.id === id);
    if (!found) throw new Error(`no saved story ${id}`);
    return found;
  };
  const sentenceWith = (story: SavedStory, words: string) => {
    const found = storySentences(story.story).find((sentence) => sentence.includes(words));
    if (!found) throw new Error(`${story.id}: no sentence with "${words}"`);
    return found;
  };
  type Planted = Partial<Pick<SavedReading, "events" | "stated">>;
  // A planted fact replaces the reading's own entry for that fact (evidence: goes first, in place of the reading's last, so the
  // cap of 12 never cuts it); a planted event is added.
  const withPlant = (reading: SavedReading, plant: Planted): SavedReading => {
    const stated = plant.stated ?? [];
    const evidence = stated.filter((entry) => entry.fact === "evidence");
    const own = reading.stated.filter((entry) => !stated.some((planted) => planted.fact === entry.fact && planted.fact !== "evidence"));
    const ownEvidence = own.filter((entry) => entry.fact === "evidence");
    return {
      ...reading,
      events: [...reading.events, ...(plant.events ?? [])],
      stated: [...evidence, ...own.filter((entry) => entry.fact !== "evidence"), ...ownEvidence.slice(0, Math.max(0, ownEvidence.length - evidence.length)), ...stated.filter((entry) => entry.fact !== "evidence")],
    };
  };
  const t4 = byId("T4"), t5 = byId("T5"), l1 = byId("L-1");
  const demand4 = sentenceWith(t4, "by September 18, 2026");
  const demand5 = sentenceWith(t5, "by November 6, 2026");
  const fell = sentenceWith(t4, "leaned over and fell");
  const tow = sentenceWith(t5, "towed the car");
  const pickedUp = sentenceWith(t5, "When I picked up the car");
  const finished = sentenceWith(t4, "He finished the fence");
  const eventShown = (date: string, label: string) => (shown: Shown) => shown.events.some((event) => event.date === date && event.label.toLowerCase() === label.toLowerCase());
  const heldShown = (words: RegExp) => (shown: Shown) => shown.had.some((item) => words.test(item));
  const lineShows = (fact: string, words: RegExp) => (shown: Shown) => shown.lines.some((line) => line.fact === fact && words.test(line.shown));
  type Plant = { name: string; story: SavedStory; plant: Planted; shownIf: (shown: Shown) => boolean; twin: Planted; twinShownIf: (shown: Shown) => boolean; clearDay?: string; open?: string; twinStory?: SavedStory };
  const KEPT_TOW = "I kept the tow receipt from TEST Capital Towing.";
  const plants: Plant[] = [
    { name: "a pay-by day as an event (T5 Nov 6)", story: t5,
      plant: { events: [{ date: "2026-11-06", label: "Payment requested by this date", quote: demand5 }] }, shownIf: eventShown("2026-11-06", "Payment requested by this date"),
      twin: { events: [{ date: "2026-10-20", label: "Letter sent asking to pay", quote: demand5 }] }, twinShownIf: eventShown("2026-10-20", "Letter sent asking to pay") },
    { name: "\"passed without reply\" whose \"never\" is in another sentence (T4 Sep 18)", story: t4,
      plant: { events: [{ date: "2026-09-18", label: "Deadline to pay passed without reply", quote: `${demand4} ${sentenceWith(t4, "Canada Post shows")} ${sentenceWith(t4, "He never replied")}` }] }, shownIf: eventShown("2026-09-18", "Deadline to pay passed without reply"),
      twin: { events: [{ date: "2026-09-21", label: "Phoned with no answer, never replied", quote: sentenceWith(t4, "He never replied") }] }, twinShownIf: eventShown("2026-09-21", "Phoned with no answer, never replied"), clearDay: "2026-09-21" },
    { name: "\"never showed up\" whose \"never\" is in another sentence (L-1)", story: l1,
      plant: { events: [{ date: "2026-10-01", label: "Was to start; never came", quote: storySentences(l1.story).filter((sentence) => /October 1\b/.test(sentence)).slice(0, 1).concat(storySentences(l1.story).filter((sentence) => /\bnever\b/i.test(sentence)).slice(0, 1)).join(" ") }] }, shownIf: eventShown("2026-10-01", "Was to start; never came"),
      twin: { events: [{ date: "2026-10-01", label: "Was to start the work", quote: storySentences(l1.story).find((sentence) => /October 1\b/.test(sentence)) ?? "" }] }, twinShownIf: eventShown("2026-10-01", "Was to start the work") },
    { name: "an event a day off its sentence (T4 Aug 4)", story: t4,
      plant: { events: [{ date: "2026-08-04", label: "Section of fence fell down", quote: fell }] }, shownIf: eventShown("2026-08-04", "Section of fence fell down"),
      twin: { events: [{ date: "2026-08-03", label: "Section of fence fell down", quote: fell }] }, twinShownIf: eventShown("2026-08-03", "Section of fence fell down") },
    { name: "a quote not in the story (T4)", story: t4,
      plant: { events: [{ date: "2026-08-03", label: "Neighbour complained about the fence", quote: "On August 3, 2026, my neighbour complained about the fence." }] }, shownIf: eventShown("2026-08-03", "Neighbour complained about the fence"),
      twin: { events: [{ date: "2026-08-03", label: "Section of the fence fell", quote: fell }] }, twinShownIf: eventShown("2026-08-03", "Section of the fence fell") },
    { open: "5-receipt", name: "a receipt from a payment (T5 tow)", story: t5,
      plant: { stated: [{ fact: "evidence", value: "Tow receipt for $165 (planted)", quote: tow }] }, shownIf: heldShown(/planted/i),
      // The twin's story says the piece is kept (one added sentence), so it is held before and after the evidence rule.
      twin: { stated: [{ fact: "evidence", value: "Tow receipt from TEST Capital Towing (twin)", quote: KEPT_TOW }] }, twinStory: { ...t5, story: `${t5.story}\n${KEPT_TOW}` }, twinShownIf: heldShown(/twin/i) },
    { name: "a figure its quote does not hold (T5 \"What was paid\": $500 when the car was picked up)", story: t5,
      plant: { stated: [{ fact: "paymentHistory", value: "Paid $500 when I picked up the car", quote: pickedUp }] }, shownIf: lineShows("paymentHistory", /\$500/),
      twin: { stated: [{ fact: "paymentHistory", value: "Charged $2,140 when I picked up the car", quote: pickedUp }] }, twinShownIf: lineShows("paymentHistory", /\$2,140/) },
    { name: "a date three days off its quote (T4 when it happened: May 17)", story: t4,
      plant: { stated: [{ fact: "whenHappened", value: "2026-05-17", quote: finished }] }, shownIf: lineShows("whenHappened", /May 17/),
      twin: { stated: [{ fact: "whenHappened", value: "2026-05-14", quote: finished }] }, twinShownIf: lineShows("whenHappened", /May 14/) },
  ];
  for (const { name, story, plant, shownIf, twin, twinShownIf, clearDay, open, twinStory } of plants) {
    // The reading's own event of that day from the same sentence would merge with the twin (one day, one sentence: one event).
    const reading = clearDay ? { ...story.readings[0], events: story.readings[0].events.filter((event) => event.date !== clearDay) } : story.readings[0];
    const twinReached = twinShownIf(shownOf(twinStory ?? story, withPlant(reading, twin)));
    check(`5. planted: ${name}: its proven twin is shown (the plant reaches the page)`, twinReached);
    check(`5. planted: ${name}: never shown`, !shownIf(shownOf(story, withPlant(reading, plant))), [], open);
  }
  // 5p. Positive control: a kept piece is held. The story gains one sentence saying it is kept.
  const kept: SavedStory = { ...t5, story: `${t5.story}\nI kept the tow receipt from TEST Capital Towing.` };
  const keptShown = shownOf(kept, withPlant(t5.readings[0], { stated: [{ fact: "evidence", value: "Tow receipt from TEST Capital Towing", quote: "I kept the tow receipt from TEST Capital Towing." }] }));
  check("5p. a piece the story says is kept is shown as held (the rule does not hide everything)", heldShown(/tow receipt from/i)(keptShown), [JSON.stringify(keptShown.had)]);
  // The proof rules' own edges.
  check("5p. the proof rules' edges: kept and took are held; signed, paid and had-it-towed are not; T1's unpaid deadline stays",
    Boolean(possessionProof("Tow receipt", "I kept the tow receipt.")) && Boolean(possessionProof("Photos of the damage", "I took photos of the damage.")) &&
    !possessionProof("Signed written quote", "I signed a written quote with him.") && !possessionProof("Tow receipt", "I had it towed, that was $150.") &&
    eventFault({ date: "2026-09-30", label: "Deadline passed, not paid", quote: "I sent a demand letter asking for $4,500 by September 30 and he never paid." }, "I sent a demand letter asking for $4,500 by September 30 and he never paid.") === null &&
    eventFault({ date: "2026-11-06", label: "Date requested for payment", quote: "I sent a demand letter asking them to pay me $8,895 by November 6, 2026." }, "I sent a demand letter asking them to pay me $8,895 by November 6, 2026.") !== null);
  // Check 4's page rule, both orders: a figure whose sentence a note ABOVE quotes is proven; the same figure whose sentence
  // is quoted only by a note BELOW, or by none, is not (the rule does not pass everything).
  const paid = "I paid $4,200 on May 15, 2026.";
  const total = "I paid $8,400 in total.";
  const amountLine = { fact: "amountPaid", shown: "$4,200", quote: paid, note: `(from your story, not yet confirmed: “${paid}”)` };
  const historyLine = { fact: "paymentHistory", shown: "Paid $4,200 on May 15, 2026; $8,400 in total", quote: `${paid} ${total}`, note: `(from your story, not yet confirmed: “${total}”)` };
  const quotedAbove = lineFaults([amountLine, historyLine]).faults;
  const quotedBelow = lineFaults([historyLine, amountLine]).faults;
  const quotedNowhere = lineFaults([historyLine]).faults;
  check("4p. a line's figure is proven by a note above it, never by one below it or by none", quotedAbove.length === 0 && quotedBelow.length === 1 && quotedNowhere.length === 1, [JSON.stringify({ quotedAbove, quotedBelow, quotedNowhere })]);
}

// The open list names only checks that exist: an entry no check uses is stale.
for (const id of Object.keys(OPEN)) if (!openSeen.has(id)) check(`the open list's "${id}" names a check of this suite`, false);
const stillOpen = Object.keys(OPEN).length;
console.log(failures ? `\n${failures} story-proof check(s) failed.` : `\nAll story-proof checks passed${stillOpen ? `; ${stillOpen} still open (shrink-only)` : ""}.`);
process.exitCode = failures ? 1 : 0;
