/**
 * THE ACCEPTANCE SCRIPT'S RULES, PURE (site owner, 27 Nov 2026, item J): the doc's stories (read from
 * docs/acceptance/small-claims-journeys.md) and the rules applied to one screen's visible text. Used by the browser
 * script (small-claims-journeys.spec.ts) and checked without a browser by test:acceptance-rules.
 */
import fs from "node:fs";
import { cannotRun } from "./rowLedger";
import path from "node:path";
import { FORM_MAPS } from "../../../src/lib/case-system/forms/maps";
import { boxLabel } from "../../../src/lib/case-system/forms/boxLabel";
import { STEP_PRACTICAL } from "../../../src/lib/content-library/nextStepPractical";
import { RESULTS_HEADINGS, RESULTS_NO_KIND } from "../../../src/lib/case-system/copy/flowCopy";
import { KIND_NEUTRAL_NAMES, KIND_PARTS } from "../../../src/lib/case-system/copy/kindNames";
import { EXACT_DAY_ASK } from "../../../src/lib/case-system/copy/askCopy";
export type Journey = { id: string; /** A fresh story run once (runStoriesOf), judged as the owner's T stories are. */ fresh?: true; name: string; city: string; start: string; story: string; stated: Record<string, string>; neverShown: string[]; notStillToAdd?: string[];
  /** The Small Claims court office the story itself names (build spec s. 3: read from the story, never asked), as the owner's
   *  expected values give it; the Case file's office row (E7) reads it when page 1 asked nothing to choose. */ office?: string;
  /** For the person being sued: the amount claimed against them, as the story writes it ("2,000"). Rule (x). */ claimedAgainst?: string; answers?: { outcome?: string; ownDetails?: boolean; kind?: string; /** The person being sued's answer to "a claim of your own?" when the story makes none (S3): "no"; else Yes (T2). */ ownClaim?: "no"; /** A yes/no page 1 asks that the story must not answer for the person (it is asked, not stated), by its fact: what the script picks. */ yesNo?: Record<string, "Yes" | "No">; /** The Parties step's own answers (L-1, owner's live test of 27 Dec 2026): whom the claim is against, "Is it incorporated?", Defendant 1's details typed, "Same address as Defendant 1" on the next, and how many entries the other side ends with. */ parties?: { against?: "person" | "business" | "both"; incorporated?: "yes" | "no" | "unknown"; defendant1?: Record<string, string>; sameAddress?: boolean; you?: Record<string, string>; otherCount?: number } } };
export const DOC = "docs/acceptance/small-claims-journeys.md";

/** The stories, from the doc's own `json` blocks. */
export function journeysOf(markdown: string): Journey[] {
  return [...markdown.matchAll(/```json\n([\s\S]*?)\n```/g)].map((match) => JSON.parse(match[1]) as Journey);
}

/**
 * The stories one live run plays: the doc's, and a FRESH story given to this run only (site owner, 22 Dec 2026: the fresh
 * story F-1, "never seen by the site ... do not add it to the test set until after this run"). The acceptance workflow's
 * `fresh_story` input reaches the run as FRESH_STORY, a story block shaped as the doc's own (id, name, city, start, story,
 * stated, neverShown); it is never written to the doc or any file in the repository, so no check is tuned against it. Its id
 * may not be one of the doc's. The spec and its report (reevaluate.ts, liveTable.ts) read the stories here; the offline
 * checks read the doc alone (journeysOf). Checked by test:replay-every-story.
 */
export function runStoriesOf(markdown: string, fresh: string | undefined = process.env.FRESH_STORY): Journey[] {
  const doc = journeysOf(markdown);
  if (!fresh?.trim()) return doc;
  const story = JSON.parse(fresh) as Journey;
  if (!story.id || !story.story || !story.start || typeof story.stated !== "object" || !Array.isArray(story.neverShown)) throw new Error("FRESH_STORY: a story block needs id, story, start, stated and neverShown, as the doc's own");
  if (doc.some((each) => each.id === story.id)) throw new Error(`FRESH_STORY: id "${story.id}" is already a story of the doc`);
  return [...doc, { ...story, fresh: true }];
}

/** Strings no screen may show, for every story (the doc's rule (c)). The last seven are raw errors and internal names
 *  (site owner, 27 Nov 2026, item D): a timeout's own message must never reach the person. */
export const NEVER_SHOWN_ANYWHERE = ["Not given", " -- ", "signal timed out", "AbortError", "Error:", "undefined", "[object", "null", "elementStateMap",
  // Site owner, 27 Nov 2026 (after the baseline).
  "This card doesn't list", "Your next steps come after the summary", "Initial questions establish your situation",
  // Site owner, 4 Dec 2026, item 1: the plain saved notice stood above page 2 of every story. On no page, ever (it was on
  // the first screen only: NEVER_SHOWN_FIRST_SCREEN, now folded in here).
  "Intake saved to your account"];
/** Strings no screen may show when nothing has been filed (the doc's rule (c); site owner, 27 Nov 2026). */
export const NEVER_SHOWN_NOTHING_FILED = ["Claim served", "Claim filed", "Suggested step"];
/** Rule (c)'s whole list for one story. */
export const neverShownFor = (journey: Journey) => [...NEVER_SHOWN_ANYWHERE, ...(journey.start === "nothing-filed" ? NEVER_SHOWN_NOTHING_FILED : []), ...journey.neverShown];

/** Rule (j): notices that may show at most once on a screen's body (the footer is not counted). */
export const ONE_NOTICE = ["not a law firm", "How AI is used here", "built by people who have represented themselves"];
export function noticeProblems(bodyWithoutFooter: string): string[] {
  const text = bodyWithoutFooter.toLowerCase();
  return ONE_NOTICE.flatMap((notice) => {
    const n = text.split(notice.toLowerCase()).length - 1;
    return n > 1 ? [`"${notice}" ${n} times`] : [];
  });
}

/** Rule (k): a question or an empty field that asks the person's own name, address, phone or email. */
export const OWN_DETAILS = /\byour (?:full |legal )?name\b|\byour (?:mailing |street |home )?address\b|\byour (?:phone|telephone)(?: number)?\b|\byour e-?mail\b|\(you\):\s*(?:first name|second name|last name|name|street|city|province|postal|phone|email)/i;

/** What a screen asks, without its "Why we ask" explanation (a script defect in the baseline: T5-01 read one as a question). */
export const askedPart = (question: string) => question.split(/Why we ask/i)[0].trim();

/** Rule (l): checklist items the story already covers are not "still to add". `checklist` is the whole Form 7A section's text. */
export function prefilledProblems(journey: Journey, stillToAdd: string[], checklist: string): string[] {
  return (journey.notStillToAdd ?? []).flatMap((item) => {
    const key = item.toLowerCase();
    if (!checklist.toLowerCase().includes(key)) return [`"${item}" is not on the checklist at all (renamed or missing: checked, not passed)`];
    return stillToAdd.some((row) => row.toLowerCase().includes(key)) ? [`"${item}" is listed as still to add`] : [];
  });
}

/** Rule (m): seconds from "Show my next step" to the overview. */
export const QUICK_SECONDS = 20;

/** Rule (c) on one screen: which forbidden strings it shows. A plain word ("null", "undefined") counts only as a whole
 *  word, so "annulled" is not "null"; the rest count anywhere. */
// Ordinary legal words that hold a forbidden word (site owner, 28 Nov 2026): "null and void" (a contract term), "an
// undefined time" (the Partnerships Act). Taken out before the check; a raw "null" or "undefined" still fails.
// "(day not given yet)" after a month and year (site owner, 29 Nov 2026): acceptable wording for a date with no day. The
// raw "Not given" placeholder still fails.
const ORDINARY_WORDS = /\bnull and void\b|\ban undefined time\b|\(day not given yet\)/gi;
// Capitals: a story's own forbidden words ignore them (site owner, 29 Nov 2026, Chrome on #580: story 2 forbids
// "defamation"; its kind list showed "Defamation (libel or slander)" and the rule passed). A raw value ("Not given",
// "Error:", "null") is matched as written: ignoring capitals there failed ordinary legal wording on 10 kinds ("notice ...
// was not given as required", "a bank error:"; CI on #581). `ignoreCase` is set for the story's own list only.
export function forbiddenOn(text: string, list: string[], ignoreCase = false): string[] {
  const cleaned = text.replace(ORDINARY_WORDS, " ");
  const seen = ignoreCase ? cleaned.toLowerCase() : cleaned;
  const as = (s: string) => (ignoreCase ? s.toLowerCase() : s);
  return list.filter((s) => (/^\w+$/.test(s) ? new RegExp(`\\b${as(s)}\\b`).test(seen) : seen.includes(as(s))));
}
export const NOT_SURE = "I do not know yet";

/** Words that make a question ask a fact (rule (b)): the fact's question, in the words screens use. */
export const ASKS: Record<string, RegExp> = {
  // What the person accepts they owe is its own question, not the amount (site owner, 28 Nov 2026; story 5).
  // A question about the person's OWN claim (the person being sued's defendant's claim) asks that claim's facts, never the
  // claim against them (site owner, 1 Dec 2026: "its amount is its own, never the claim against them"): its amount, who it
  // is against and when it arose are not the story's amount, other party or date (two pages, stories 5 and 10).
  amount: /^(?![\s\S]*\baccept you owe\b)(?![\s\S]*\byour own claim\b)[\s\S]*?(?:\bhow much\b|\bamount\b|\$\s?\d)/i,
  // The date on the issued claim is not when it happened (site owner, 28 Nov 2026; stories 5 and 6).
  // Not the claim's issue date, and not a date agreed for the work to be finished (the completion date, its own fact;
  // 30 Nov 2026, sizing cause 8): neither is when the situation happened.
  // Nor the date of a court step ("If a defence has been filed, what date was it filed?", "If you were served with a
  // defendant's claim, what date was it served?"): each is that step's own date (two pages, story 11, 1 Dec 2026).
  whenHappened: /^(?![\s\S]*\bclaim has been issued\b)(?![\s\S]*\bdate agreed for the work\b)(?![\s\S]*\byour own claim\b)(?![\s\S]*\bif\b[^?]*\bhas been (?:filed|served|made|entered|scheduled|set)\b)(?![\s\S]*\bif you were served\b)[\s\S]*?(?:\bwhen\b|\bwhat date\b|\bdate\b)/i,
  // Asks WHO the other side is (a script defect in the baseline: T6-08 "Has the other party been formally served" is not that).
  otherParty: /^(?![\s\S]*\byour own claim\b)[\s\S]*?(?:\bwho (?:is|are|was|were|did)\b|\bname of\b|\bother (?:party|side|person)(?:'s| is called)\b|\bwho (?:you are|are you) (?:suing|claiming against)\b)/i,
  wants: /\basking the court\b|\bwant the court\b|\boutcome\b|\bwhat do you want\b/i,
  servedDate: /\bwhen (?:were|was) (?:you|it|the claim|the papers)\b[^?]*\bserved\b|\b(?:date|day) (?:you were|of) serv|\bserved on what\b/i,
  contractPrice: /\bcontract (?:price|amount)\b|\bagreed price\b|\bhow much was the (?:contract|job|work|renovation)\b|\bprice (?:of|for) the (?:contract|job|work)\b/i,
  // Every fact a story states has its question words here (test:acceptance-rules fails on a stated fact without them).
  whatFor: /\bwhat (?:was|were) (?:the )?(?:work|job|service|repair|loan|money|damage) (?:for|about)?\b|\bwhat (?:did you|was it) (?:pay|paid|hire|lend|lent)\b|\bwhat is (?:the claim|it) (?:for|about)\b/i,
  paymentMethod: /\bhow did you (?:pay|send)\b|\bpayment method\b|\bhow (?:was it|were they) paid\b/i,
  workDone: /\bwas (?:the|any) work (?:done|started|finished)\b|\bhow much (?:of the )?work\b|\bdid they (?:start|finish|do)\b/i,
  // "did you tell the original contractor about the problem" (Chrome on #580, story 9).
  demand: /\bdemand\b|\bdid you ask (?:them|him|her)\b|\bhave you (?:asked|contacted|told) (?:them|him|her)\b|\bdid you (?:tell|contact|ask|email|text|write to) (?:them|him|her|the (?:original |other )?(?:contractor|landlord|tenant|seller|company|person|business))\b/i,
  interestCosts: /\binterest\b|\bcourt costs\b/i,
  relationship: /\brelationship\b|\bhow do you know\b/i,
  dueDate: /\bdue\b|\bpromised to (?:pay|repay)\b|\b(?:pay|repay)(?:ment)? (?:date|by)\b|\bwhen (?:was|were) (?:it|he|she|they) (?:to|supposed to) (?:pay|repay)\b/i,
  paidBack: /\b(?:paid|repaid) (?:anything|any of it|back|you)\b|\bpartial payment\b|\bhow much (?:has|have) (?:been )?(?:paid|repaid)\b/i,
  // "What exact words were said or written" (Chrome on #580, stories 3 and 7).
  // Not a question asking for the exact words: a story's gist is never its exact words (site owner, 30 Nov 2026, decision
  // 3), so asking for them is not asking what the story states.
  whatSaid: /^(?![\s\S]*\b(?:exact|precise) words\b)[\s\S]*?(?:\bwhat (?:did|was) (?:she|he|they|it) say\b|\bwhat (?:was|were) (?:the )?words?\b|\bwhat was said\b|\bwhat words (?:were|was|did)\b)/i,
  howSaid: /\bhow (?:was it|did (?:she|he|they)) (?:said|say|publish|post|send|spread)\b|\btext message\b|\bin writing or\b/i,
  whoHeard: /\bwho (?:saw|heard|received|read|was told)\b|\bto whom\b/i,
  evidence: /\bwhat (?:evidence|proof|documents|records)\b|\bdo you have (?:any )?(?:proof|evidence|documents|records|screenshots|receipts|photos|pictures)\b/i,
  filed: /\bhave you (?:already )?filed\b|\bhas anything been filed\b|\banything filed\b|\bfiled (?:a|any|the) claim\b/i,
  // Where the claim was filed, in either wording (finding 5, 2 Dec 2026: page 1's "Which Small Claims court office is the
  // claim filed at?").
  filedWhere: /\bwhere (?:did you|was it|was the claim|have you) file|\bcourt office\b[^?]*\bfiled\b|\bfiled at\b/i,
  rightPlace: /\bwhich (?:court|courthouse|office|place)\b|\bwhere (?:should|will|do) you file\b/i,
  agreementInWriting: /\bin writing\b|\bwritten (?:contract|agreement)\b|\bsign(?:ed)? (?:a|the|any) (?:contract|agreement)\b/i,
  finishDate: /\bfinish (?:date|by)\b|\bcomplet(?:e|ed|ion) (?:date|by)\b|\bwhen (?:was|were) (?:it|they|the work) (?:to be|supposed to be) (?:done|finished)\b/i,
  // Whether the other side filed a Defence (story 11 states none was filed, and the default; site owner, 1 Dec 2026).
  defenceFiled: /\bfiled (?:a|any|their|her|his) defence\b|\bdefence (?:been |was )?filed\b|\bhas the other (?:party|side) filed\b/i,
  paidUpFront: /\bhow much (?:did|have) you (?:already )?paid\b|\bamount (?:you )?(?:already )?paid\b|\bpaid (?:up front|so far|already)\b|\bdeposit\b/i,
};


/**
 * THE ANSWER KEY ON THE REAL PAGE (site owner, 2 Dec 2026: "a story passes only if the words, fees, forms and dates on the
 * screen match the answer key"). docs/acceptance/answer-key.json says, for each story, what page 2 ("Your case, together")
 * must show and must never show, each item with its saved legal source. One row per item, with the words seen.
 */
export const ANSWER_KEY = "docs/acceptance/answer-key.json";
export type KeyItem = { label: string; pattern: string; source: string };
/**
 * A key entry is a pattern, or (site owner, 7 Dec 2026, decision on #682, story 11) a step whose forms the page must show:
 * { stepForms: "<step id>" }, expanded from the library (nextStepPractical.ts STEP_PRACTICAL), so the key never types the forms.
 */
type RawKeyItem = KeyItem | { label: string; stepForms: string; source: string };
type AnswerKey = { groups: Record<string, { show: RawKeyItem[]; never: RawKeyItem[] }>; stories: Record<string, { name?: string; groups: string[]; show?: RawKeyItem[]; never?: RawKeyItem[]; asks?: KeyItem[] }> };
/** One key item per form the library lists for the step; a step the library does not hold is one item that can never pass. */
export function expandKeyItem(item: RawKeyItem): KeyItem[] {
  if (!("stepForms" in item)) return [item];
  const forms = STEP_PRACTICAL[item.stepForms]?.forms ?? [];
  if (!forms.length) return [{ label: `${item.label}: the library has no forms for step ${item.stepForms}`, pattern: "(?!)", source: item.source }];
  return forms.map((form) => ({ label: `${item.label}: Form ${form}`, pattern: `\\bForm ${form.replace(/\./g, "\\.")}(?!\\w|\\.\\d)`, source: item.source }));
}
let keyCache: AnswerKey | null = null;
/** A fresh story run once (runStoriesOf) brings its own answer key, never committed (owner, 22 Dec 2026: F-1 stays out of the
 *  test set until after its run): its block's "answerKey" ({ groups, show, never }), beside the committed stories' keys. */
function withFreshKey(key: AnswerKey, fresh: string | undefined = process.env.FRESH_STORY): AnswerKey {
  if (!fresh?.trim()) return key;
  const story = JSON.parse(fresh) as { id?: string; answerKey?: AnswerKey["stories"][string] };
  if (!story.id || !story.answerKey || key.stories[story.id]) return key;
  return { ...key, stories: { ...key.stories, [story.id]: { ...story.answerKey, groups: story.answerKey.groups ?? [] } } };
}
export function answerKey(): AnswerKey {
  keyCache ??= withFreshKey(JSON.parse(fs.readFileSync(path.join(process.cwd(), ANSWER_KEY), "utf8")) as AnswerKey);
  return keyCache;
}
/** The owner's name for a story (the answer keys), used in every report: "3 Rebecca defamation". */
export function storyLabel(storyId: string, key: AnswerKey = answerKey()): string {
  const name = key.stories[storyId]?.name;
  return name ? `${storyId} ${name}` : storyId;
}
/** What the key expects of one story's page 2: every item to show and every item never to show. */
export function keyFor(storyId: string, key: AnswerKey = answerKey()): { show: KeyItem[]; never: KeyItem[] } | null {
  const story = key.stories[storyId];
  if (!story) return null;
  const groups = story.groups.map((name) => key.groups[name]).filter(Boolean);
  return {
    show: [...groups.flatMap((group) => group.show), ...(story.show ?? [])].flatMap(expandKeyItem),
    never: [...groups.flatMap((group) => group.never), ...(story.never ?? [])].flatMap(expandKeyItem),
  };
}
/** What page 1 must ask (a yes/no fact the story leaves open; owner, 2 Dec 2026), checked on the screen that holds every
 *  question page 1 asked. */
export const PAGE_ONE_ALL_ASKED = "Page 1: questions answered";
export function pageOneKeyRows(storyId: string, questions: readonly string[], key: AnswerKey = answerKey()): { rule: string; problems: string[]; seen: string }[] {
  const asks = key.stories[storyId]?.asks ?? [];
  const text = questions.join("\n");
  return asks.map((item) => {
    const found = new RegExp(item.pattern, "i").exec(text);
    return { rule: `(key) page 1 asks ${item.label}`, problems: found ? [] : [`not asked on page 1 (key: /${item.pattern}/, ${item.source})`], seen: found ? around(text, found.index, found[0].length) : "not asked" };
  });
}
/** The words around a match, as the person reads them, for the table. */
const around = (text: string, at: number, length: number) => text.slice(Math.max(0, at - 60), at + length + 60).replace(/\s+/g, " ").trim();
export function answerKeyRows(storyId: string, text: string): { rule: string; problems: string[]; seen: string }[] {
  const expected = keyFor(storyId);
  if (!expected) return [{ rule: "(key) answer key", problems: [`story ${storyId} has no answer key`], seen: "" }];
  return [
    ...expected.show.map((item) => {
      const found = new RegExp(item.pattern, "i").exec(text);
      return { rule: `(key) shows ${item.label}`, problems: found ? [] : [`not on the page (key: /${item.pattern}/, ${item.source})`], seen: found ? around(text, found.index, found[0].length) : "not on the page" };
    }),
    ...expected.never.map((item) => {
      const found = new RegExp(item.pattern, "i").exec(text);
      return { rule: `(key) never shows ${item.label}`, problems: found ? [`shown: "${around(text, found.index, found[0].length)}" (${item.source})`] : [], seen: found ? around(text, found.index, found[0].length) : "not shown" };
    }),
  ];
}

export type Row = { step: string; screen: string; rule: string; pass: boolean; seen: string };

/** Chrome's second route (I1c): "Stop initial questions and review" right after the start, instead of the chat. */
export const STOP_AND_REVIEW = ["8b"];
/** Rule (k): stories 8 and 8b run one after the other in ONE signed-in account. */
export const SAME_ACCOUNT = ["8", "8b"];
export type Route = "chat" | "stop-and-review";
/**
 * The story runs the spec makes, in groups that share an account: one copy, read by the spec (which runs them) and by the
 * report (reevaluate.ts, which fails any run that saved no screens). Every story by the chat, 8 and 8b together; then the
 * stop-and-review route, which in the new flow follows story 8 in the same account (site owner, 29 Nov 2026, Chrome on #580
 * (L)), so rule (k) checks nothing from story 8's case reaches it there too. The old flow keeps its own account.
 */
export function storyGroups<J extends { id: string }>(chosen: J[], flow: "v2" | "old", routes?: string): { journeys: J[]; route: Route }[] {
  const groups: { journeys: J[]; route: Route }[] = [];
  for (const journey of chosen) {
    if (SAME_ACCOUNT.includes(journey.id) && chosen.filter((j) => SAME_ACCOUNT.includes(j.id)).length === SAME_ACCOUNT.length) {
      if (journey.id === SAME_ACCOUNT[0]) groups.push({ journeys: SAME_ACCOUNT.map((id) => chosen.find((j) => j.id === id)!), route: "chat" });
    } else groups.push({ journeys: [journey], route: "chat" });
    if (STOP_AND_REVIEW.includes(journey.id) && routes !== "chat") {
      const eight = chosen.find((j) => j.id === SAME_ACCOUNT[0]);
      groups.push({ journeys: flow === "v2" && eight ? [eight, journey] : [journey], route: "stop-and-review" });
    }
  }
  return groups;
}
/** Every run (story and route) the groups make. */
export const expectedRuns = <J extends { id: string }>(chosen: J[], flow: "v2" | "old", routes?: string) =>
  storyGroups(chosen, flow, routes).flatMap((group) => group.journeys.map((journey) => ({ journey: journey.id, route: group.route })));
/**
 * The expected runs that saved no screens (site owner, 1 Dec 2026). A runner that never started (#599's CI replay, attempt
 * 1: the local Supabase port was "already in use") left stories 5, 6, 7 and 9 out of the table, which still read "0 FAIL".
 */
export const missingRuns = (expected: { journey: string; route: string }[], saved: { journey: string; route?: string }[]) =>
  expected.filter((run) => !saved.some((one) => one.journey === run.journey && (one.route ?? "chat") === run.route));

/** Sentences of 60+ characters, and each source in the one source list, counted on one screen's text (rule (f)). */
export function duplicatesOn(text: string, cards: string[] = []): string[] {
  // Each card of a list (the Forms tab's catalogue: one card per form) carries its own per-form lines, such as "Version May 1, 2025, checked ...
  // on ontariocourtforms.on.ca", once per card by design. So the cards are counted one by one, and the page without them as a whole: a
  // sentence repeated across the page, or twice inside one card, still fails.
  if (cards.length) {
    let rest = text;
    for (const card of cards) rest = rest.replace(card, "\n");
    return [...new Set([...duplicatesOn(rest), ...cards.flatMap((card) => duplicatesOn(card))])];
  }
  const out: string[] = [];
  // A section, rule or paragraph number does not end a sentence ("under s. 18(15) a court may": site owner, 28 Nov 2026).
  // A statement's source label ("Rules of the Small Claims Court, O. Reg. 258/98, r. 8.02 (a) · checked 2026-09-27") is not
  // a sentence: two statements citing one section each carry the same label, which the owner allows (below). Counting the
  // label failed story 24 on 2 Dec 2026, where a service line and "When the papers were served" both cite r. 8.02 (a).
  const SOURCE_LABEL = /·\s*checked \d{4}-\d{2}-\d{2}$/;
  const sentences = text.split(/(?<!\b(?:s|ss|r|rr|para|paras|No|Reg|O|v|c|cl|sch)\.)(?<=[.!?])\s+|\n+/i).map((s) => s.replace(/\s+/g, " ").trim()).filter((s) => s.length >= 60 && !SOURCE_LABEL.test(s));
  const counts = new Map<string, number>();
  for (const sentence of sentences) counts.set(sentence, (counts.get(sentence) ?? 0) + 1);
  for (const [sentence, n] of counts) if (n > 1) out.push(`${n}x sentence: "${sentence.slice(0, 120)}"`);
  // Each statement keeps its own source (site owner, 28 Nov 2026): one section cited by different statements is allowed.
  // The one source list (the lines under "Sources") names each source once, whatever date or brackets follow it.
  const lines = text.split("\n").map((line) => line.trim());
  for (let start = lines.indexOf("Sources"); start >= 0; start = lines.indexOf("Sources", start + 1)) {
    const listed = new Map<string, number>();
    for (const line of lines.slice(start + 1)) {
      if (line === "CourtSimplified" || (listed.size > 0 && !line)) break;
      const source = line.replace(/\s*\([^)]*\)\s*$/, "").replace(/\s*·.*$/, "").trim().toLowerCase();
      if (source) listed.set(source, (listed.get(source) ?? 0) + 1);
    }
    for (const [source, n] of listed) if (n > 1) out.push(`${n}x in the source list: ${source.slice(0, 120)}`);
  }
  return out;
}

// The story's own words, written two ways the site writes them back: an amount with or without "$", commas or ".00",
// and a month by its first three letters ("sept 14 2025" is "September 14, 2025"). A script defect in the baseline
// (story 3: "$10,000.00" and "September 14, 2025" were flagged as not in the story).
const MONTH = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?/g;
const norm = (value: string) => value.toLowerCase().replace(/[“”"‘’']/g, "").replace(/\$(\d{1,3}(?:,\d{3})+|\d+)(?:\.00)?\b|\b(\d{1,3}(?:,\d{3})+)(?:\.00)?\b|\b(\d+) dollars\b/g, (_m, a?: string, b?: string, c?: string) => `$${(a ?? b ?? c ?? "").replace(/,/g, "")}`).replace(MONTH, "$1").replace(/(\d),(?= \d{4})/g, "$1").replace(/\s+/g, " ").trim();
const STOP = new Set(["that", "this", "with", "from", "your", "have", "want", "they", "them", "their", "what", "were", "been", "back", "only", "will", "would", "about", "into", "also", "case"]);
const tokens = (value: string) => norm(value).split(/[^a-z0-9$,]+/).map((t) => t.replace(/,$/, "")).filter((t) => /\d/.test(t) || (t.length >= 4 && !STOP.has(t)));

/** Rule (g): what fails ("invented") and what passes as a paraphrase of a stated fact, on one screen. */
export function storyLabelSplit(text: string, story: string): { invented: string[]; paraphrase: string[] } {
  const invented: string[] = [];
  const paraphrase: string[] = [];
  const said = norm(story);
  const quotes = [...text.matchAll(/From your story(?: we found)?:\s*[“"]([^”"]+)[”"]/g)].map((match) => match[1]);
  for (const quote of quotes) if (!said.includes(norm(quote))) invented.push(`quote not in the story: "${quote.slice(0, 100)}"`);
  // A kind's title above "From your story" (site owner, 29 Nov 2026, Chrome on #580: "KIND OF CLAIM / A deposit nobody gave
  // back / From your story: "deposit back""): the title is the site's words, not the person's. Its line says "Kind of
  // claim"; only the person's own words are shown as from the story.
  const shown = text.split("\n").map((line) => line.trim());
  shown.forEach((line, at) => {
    if (!/^From your story(?: we found)?:/i.test(line)) return;
    const before = shown.slice(0, at).filter(Boolean);
    const value = before[before.length - 1] ?? "";
    const label = before[before.length - 2] ?? "";
    if (/^(?:KIND OF CLAIM|WHAT IT'?S ABOUT|KIND OF DISPUTE)$/i.test(label) && value && !said.includes(norm(value))) invented.push(`the kind's title "${value.slice(0, 80)}" is shown as from your story (${line.slice(0, 80)})`);
  });
  const block = text.match(/Confirmed from the story:\s*\n((?:\s*•[^\n]*\n?)+)/);
  if (block) for (const line of block[1].split("\n").map((l) => l.replace(/^\s*•\s*/, "").trim()).filter(Boolean)) {
    const label = line.includes(":") ? line.slice(0, line.indexOf(":")) : "";
    const value = line.includes(":") ? line.slice(line.indexOf(":") + 1) : line;
    const phrase = norm(value).replace(/[.!?]+$/, "");
    const shown = `"Confirmed from the story: ${line.slice(0, 100)}"`;
    // The person's own words: always fine.
    if (said.includes(phrase)) continue;
    // A goal, a kind of claim, or a question shown as a fact: the site's words, never the person's (site owner, 27 Nov).
    if (/asking the court|want|order|outcome/i.test(label)) {
      const stated = story.split(/(?<=[.!?])\s+/).find((sentence) => /\bI want\b|\bI(?:'m| am) asking\b/i.test(sentence));
      invented.push(stated ? `${shown}: the goal in the site's words, labelled as the story's (the story says "${stated.slice(0, 80)}")` : `${shown}: a goal the story never states`);
      continue;
    }
    if (/what it'?s about|kind of (?:claim|dispute)/i.test(label)) { invented.push(`${shown}: a kind of claim the story never states`); continue; }
    if (/\?\s*$/.test(value) || /^\s*in your own words\b/i.test(value) || /\?/.test(label)) { invented.push(`${shown}: a question shown as a fact`); continue; }
    // A paraphrase of a stated fact: every number, date and name in it is in a quote shown with it (or, with none
    // shown, a sentence of the story) that is itself in the story.
    const exact = (value.match(/\$?\d[\d,]*(?:\.\d+)?/g) ?? []).map(norm).concat((value.match(MONTH) ?? []).map((m) => m.toLowerCase().slice(0, 3)));
    const names = (value.match(/\b[A-Z][a-z]+(?:\s[A-Z][a-z]+)*\b/g) ?? []).filter((n, i) => i > 0 || !/^(?:When|The|A|An|You|Your|He|She|They|It|Nothing|No|Not)$/.test(n)).map((n) => n.toLowerCase());
    const sources = [...quotes.filter((q) => said.includes(norm(q))), ...story.split(/(?<=[.!?])\s+/)].map(norm);
    const covered = (exact.length || names.length) && sources.some((source) => exact.every((t) => source.includes(t)) && names.every((n) => source.includes(n)));
    if (covered) paraphrase.push(`${shown}: a paraphrase; its numbers, dates and names are in the story`);
    else invented.push(`${shown}: the story never says "${phrase.slice(0, 80)}"`);
  }
  return { invented, paraphrase };
}

/** Rule (g): only what is invented fails; a paraphrase of a stated fact passes (storyLabelSplit). */
export function storyLabelProblems(text: string, story: string): string[] {
  return storyLabelSplit(text, story).invented;
}


/**
 * One saved screen (screens.json): what the live run read, kept so any rule change is re-checked offline
 * (reevaluate.ts) without the AI. `text` is the body's visible text, `bodyWithoutFooter` the same with the footer's
 * text taken out, `questions` what the screen asked, `emptyFields` the labels of empty boxes on it.
 */
export type SavedScreen = { step: string; screen: string; text: string; bodyWithoutFooter: string; questions: string[]; emptyFields: string[]; console: string[]; fieldValues?: string[]; flow?: string;
  /** The text of a filled Form 10A (the person's own claim) on the screen: read by rule (sued) without it. */ ownClaimForms?: string[];
  /** The text of each card of a list on the screen (the Forms tab's catalogue cards), so rule (f) counts a per-card line once per card. */ cards?: string[];
  /** The review's and the case page's lines, by fact (rule (i) by fact). */ lines?: FactLine[];
  /** Every element that names its fact (data-fact): the agreement check reads each fact's words from these first. */ facts?: { fact: string; testid?: string; claim?: string; slot?: string; partyName?: boolean; text: string }[];
  /** Captured only for the agreement check and the counter (the forms page, after Back, the case file page): the page rules do not apply to it. */ agreementOnly?: boolean;
  /** The person confirmed or typed the other side's name on page 1 (rule (y) applies only then). */ otherPartyGiven?: boolean;
  /** At phone size (LIVE_VIEWPORT=phone): how far the page runs past the screen, and what is cut off at its edge. */ phone?: { overflowPx: number; cutOff: string[] };
  /** The save band's height when it shows no words (item 1, 4 Dec 2026); 0 when it shows words or takes no room. */ emptyBandPx?: number;
  /** The day the page was captured, in Ontario (decision 2, 4 Dec 2026): a stage line is checked against the dates on the page as of that day. */ capturedOn?: string;
  /** Every filled button or link on the screen as drawn (a solid dark or green fill with white words), by its words (site owner, 21 Dec
   *  2026, decision 3: each screen has exactly one filled button, the next thing to do). */ filledButtons?: string[] };

/** The problems with a screen's filled buttons: more than one at once (decision 3, 21 Dec 2026), or none measured. */
export function oneFilledButton(filled: string[] | undefined): string[] {
  if (filled === undefined) return [cannotRun("the page's buttons could not be measured")];
  return filled.length > 1 ? [`${filled.length} filled buttons at once: ${filled.map((words) => `"${words}"`).join(", ")}`] : [];
}

/** The rules applied to one screen's text: (c), (f), (g), (j), (b) on its questions, (e). Live and offline alike. */
export function screenRows(journey: Journey, saved: SavedScreen): Row[] {
  const row = (rule: string, problems: string[]): Row => ({ step: saved.step, screen: saved.screen, rule, pass: problems.length === 0, seen: problems.join("; ").slice(0, 600) || "ok" });
  const firstScreen = /-01$/.test(saved.step) || saved.screen === "Builder: start";
  const forbidden = [...neverShownFor(journey), ...(firstScreen ? NEVER_SHOWN_FIRST_SCREEN : []), ...(saved.flow === "v2" ? NEVER_SHOWN_NEW_FLOW : [])];
  const rows = [
    row("(c) never shown", [...forbiddenOn(saved.text, forbidden.filter((s) => !journey.neverShown.includes(s))), ...forbiddenOn(saved.text, journey.neverShown, true)].map((s) => `shows "${s.trim()}"`)),
    row("(n) not answered yet", notAnsweredButAnswered(saved.text)),
    row("(o) question twice", questionTwice(saved.text)),
    row("(p) story once", storyTwice(journey.story, saved.text, saved.fieldValues)),
    row("(q) one control", doubleControls(saved.text)),
    row("(f) duplicates", duplicatesOn(saved.text, saved.cards ?? [])),
    row("(g) from your story", storyLabelProblems(saved.text, journey.story)),
    row("(j) one notice", noticeProblems(saved.bodyWithoutFooter)),
    row("(u) role", roleProblems(journey, saved)),
    row("(stage line) the fact and its dates, never disagreeing, never left out", stageLineProblems(saved.text, saved.capturedOn)),
    // Decision 4 (4 Dec 2026): read without the footer, so only the page's own content counts as drawn below it.
    row("(loading) no loading line above content already drawn", loadingAboveContent(saved.bodyWithoutFooter || saved.text)),
    // Site owner, 4 Dec 2026, items 2, 4 and 5 (each on every screen, read as the screen shows it).
    row("(capital) a line begins with a capital", lowercaseLines(saved.lines ?? [])),
    row("(fee) never a fee sentence alone", feeAlone(saved.text)),
    // A filled Form 10A (the defendant's own claim) is made BY the person being sued against the plaintiff: its boxes are the claim's, so its
    // "Defendant" and "who your claim is against" lines are not the person spoken to as the one suing. Taken out of the text this rule reads.
    row("(sued) never spoken to as the one suing", suedSpokenToAsSuing(journey, (saved.ownClaimForms ?? []).reduce((text, card) => text.replace(card, "\n"), saved.text))),
  ];
  // Item 1 (4 Dec 2026): the save band takes no room when it shows nothing (an empty strip stood above page 2).
  // A screen whose words could not be read would pass every rule above on nothing (owner, 18 Dec 2026: a row that cannot run is
  // a FAIL, never a pass): (read) says so, and (band), measured with the words, fails with it.
  // Site owner, 21 Dec 2026, decision 3: "Each screen has exactly one filled button: the next thing to do." Two or more filled at once
  // fail; a screen that could not be measured is a FAIL, never a pass.
  rows.push(row("(main) one filled button", oneFilledButton(saved.filledButtons)));
  rows.push(row("(read) the screen's words were read", saved.text.trim() ? [] : [cannotRun("the page's words could not be read, so this screen's rules read nothing")]));
  rows.push(row("(band) no empty strip", saved.emptyBandPx === undefined ? [cannotRun("the page could not be measured")] : saved.emptyBandPx > 1 ? [`the save band shows nothing but is ${saved.emptyBandPx}px tall`] : []));
  // A Yes / No / I'm not sure card is a question too, wherever it shows (cardsOn: a script defect in the baseline read
  // the chat's cards as an empty list, so I1a and I1b were never checked).
  // A card is judged by its label (what it asks), not the value it offers ("Return of my $12,500 deposit" asks the outcome).
  // In the new flow (SC_FLOW_V2) a Yes / No / I'm not sure card is only ever the ONE offer of a stated fact: the
  // Understood step's lines ("Here is what we understood", where rule (b) says a stated fact is shown) and the Parties
  // step's offered name. A review line ("KIND OF CLAIM / A deposit nobody gave back / Change") shows what is held and
  // asks nothing. Neither is a question (site owner, 27 Nov 2026, item 4: a script defect, 22 + 22 rows on #568's
  // switch-on run). The Questions page's own questions are still counted.
  const cards = saved.flow === "v2" ? [] : cardsOn(saved.text);
  // A line held to the month that asks its exact day is the one ask the site owner set for page 2 (8 Dec 2026, decision 1;
  // 21 Dec 2026, decision 1): the fact is held and shown, only its day is asked (paid run 51220747902 read T2's
  // "When it happened: July 2026 (day not given yet). Can you give the exact date?" as asking when it happened again).
  const shownNotAsked = (q: string) => saved.flow === "v2" && (REVIEW_LINE.test(q) || q.includes(EXACT_DAY_ASK));
  // A card's whole text passed as a question is the same card cardsOn reads: counted once (a script defect, 27 Nov).
  // A new-flow question is its first line, the question bank's words: the rest of its box is the "why we ask" line and,
  // for the kind, every kind's name as an option ("What kind of dispute is this?" read as asking the date and the other
  // side: a script defect, 7 rows on the same run).
  const ownWords = (q: string) => (saved.flow === "v2" ? q.split("\n")[0] : q);
  // A new-flow question is never a card: a yes / no question is a list whose choices read "Yes" and "No" on their own lines,
  // which BUTTON_LINE took for a card, so (b) never looked at a yes / no question on the page (story 11 on the preview, 1 Dec
  // 2026: "Has the other party filed a Defence?" asked though the story says none was filed, and no row failed; finding 4).
  // A card is still told by its own words ("No, that's not right", the one offer of a stated fact), which a list never has.
  const offerCard = (q: string) => (saved.flow === "v2" ? /\bNo, that's not right\b/.test(q) : BUTTON_LINE.test(q));
  const asked = [...saved.questions.filter((q) => !offerCard(q) && !shownNotAsked(q)).map(ownWords).map(askedPart), ...cards].filter(Boolean);
  const asks = (q: string) => (cards.includes(q) ? q.split(": ")[0] : q);
  if (asked.length) rows.push(row("(b) never asked", asked.flatMap((q) => Object.entries(ASKS).filter(([fact, words]) => journey.stated[fact] && words.test(asks(q))).map(([fact]) => `asks ${fact} (the story says it): "${q.replace(/\s+/g, " ").slice(0, 140)}"`))));
  if (asked.length) rows.push(row("(a) once", askedTwice(ASKS, asked, asks)));
  rows.push(row("(e) console", saved.console));
  // (x) Each amount by its role (site owner, 1 Dec 2026, finding 3): for the person being sued, the amount line of "What we
  // have" (page 2) shows the amount claimed against them, never a cost, a quote or a payment from the same story.
  if (journey.claimedAgainst && saved.screen === "Next step: Your case, together") {
    const line = (saved.lines ?? []).find((each) => each.fact.split(/\s+/).includes("amount"));
    const want = journey.claimedAgainst.replace(/[$,]/g, "");
    const shown = (line?.text ?? "").replace(/[$,]|\.00\b/g, "");
    rows.push(row("(x) amount by role", !line ? ["no amount line on page 2"] : new RegExp(`(?<!\\d)${want}(?!\\d)`).test(shown) ? [] : [`the amount line shows "${(line.text ?? "").replace(/\n/g, " ").slice(0, 80)}", not the $${journey.claimedAgainst} claimed against them`]));
  }

  // (y) The other party by name (3 Dec 2026, review cause B; the run of #644 passed while story 17's page 2 said "The other
  // party: Not known yet" for Sam Testlender). On page 2 and the case page, a story that names the other side shows that
  // name on the line that holds the other party, never a relationship word.
  // Only once the person confirmed or typed it: the stop-and-review route presses "Show me my case" without confirming.
  if (journey.stated.otherParty && saved.otherPartyGiven && (saved.screen === "Next step: Your case, together" || saved.screen === "Case page")) {
    const line = (saved.lines ?? []).find((each) => each.fact.split(/\s+/).includes("otherParty"));
    const named = new RegExp(journey.stated.otherParty, "i");
    rows.push(row("(y) other party named", !line ? ["no line names the other party"] : named.test(line.text) ? [] : [`the other party line shows "${line.text.replace(/\s+/g, " ").slice(0, 80)}", not ${journey.stated.otherParty}`]));
  }
  // (y2) EVERY element that renders the other party (data-fact="otherParty") names the party the story names, on page 2, the
  // case page and the case page after a reload, and never a relationship word ("Your ex", "Your landlord"): the owner's
  // Chrome run, 7 Dec 2026 (page 2 "not shown", story 17's case page "Your ex"). Where (y) reads the one line, this reads
  // every marked element and fails when none is marked.
  if (journey.stated.otherParty && saved.otherPartyGiven && (saved.screen === "Next step: Your case, together" || saved.screen === "Case page" || saved.screen === "Case page after a reload")) {
    const named = new RegExp(journey.stated.otherParty, "i");
    const els = (saved.facts ?? []).filter((each) => each.fact.split(/\s+/).includes("otherParty")).map((each) => each.text);
    const problems = !els.length ? ["no element is marked data-fact=otherParty"] : els.flatMap((text) => [...(named.test(text) ? [] : [`an element marked otherParty shows "${text.replace(/\s+/g, " ").slice(0, 80)}", not ${journey.stated.otherParty}`]), ...(/\byour (?:ex|landlord|roommate|neighbour|neighbor)\b/i.test(text) ? [`it uses a relationship word: "${text.replace(/\s+/g, " ").slice(0, 80)}"`] : [])]);
    rows.push(row("(y2) every other-party element names them", problems));
  }
  // Phone size (owner, 2 Dec 2026, item 5): nothing cut off. The page never runs past the screen's width, and no button, box
  // or link sits past its edge (buttons reachable; autosave is the same rules' (saved) and reload rows at phone size).
  if (saved.phone) rows.push(row("(phone) nothing cut off", [...(saved.phone.overflowPx > 1 ? [`the page is ${saved.phone.overflowPx}px wider than the phone's screen`] : []), ...saved.phone.cutOff.map((name) => `cut off at the screen's edge: "${name}"`)]));
  // The answer key on the Overview: its words, fees, forms and dates (docs/acceptance/answer-key.json). Page 2 holds the facts to
  // confirm only since the fix list of 22 Dec 2026 (items 2 and 3: the next-step card, the deadlines and the checklist moved to
  // the Overview, with the facts once confirmed), so the key is read where they are (paid run 51220747902 read it on page 2).
  if (saved.screen === "Case page") for (const item of answerKeyRows(journey.id, saved.text)) rows.push({ ...row(item.rule, item.problems), seen: item.problems.length ? item.problems.join("; ").slice(0, 600) : item.seen.slice(0, 600) });
  if (saved.screen === PAGE_ONE_ALL_ASKED) for (const item of pageOneKeyRows(journey.id, saved.questions)) rows.push({ ...row(item.rule, item.problems), seen: item.problems.length ? item.problems.join("; ").slice(0, 600) : item.seen.slice(0, 600) });
  return rows;
}

/** Rule (i): an answer the person gave, and where it was given. `facts`: the facts the question asked (its data-facts), so
 *  the answer is looked for on the line that holds that fact. "unsure": "I don't know yet" (typed, or the button). */
export type Given = { what: string; value: string; where: "chat-yes" | "checklist-have" | "checklist-not" | "typed" | "own" | "unsure" | "choice"; facts?: string[]; shownAs?: string[] };
/**
 * The other words a screen may show for a chosen kind of claim: a combined kind is shown by the approved name of the part
 * the story names, or its approved neutral name (site owner, 10 Dec 2026, round 3.5; copy/kindNames.ts). Rule (i) passes
 * when the screen shows the library name or one of these, so the check reads the approved list, never a copy of it.
 */
export const kindShownAs = (kindId: string): string[] => [...(KIND_PARTS[kindId]?.parts ?? []), ...(KIND_NEUTRAL_NAMES[kindId] ? [KIND_NEUTRAL_NAMES[kindId]] : [])];
/** Whether `text` shows the answer, in its own words or in words the site may show for it (`shownAs`). */
const showsAnswer = (text: string, answer: Given) => [answer.value, ...(answer.shownAs ?? [])].some((value) => shows(text, value));
/** A line of the review or the case page, with the facts it holds (its data-fact). */
export type FactLine = { fact: string; text: string };
const NOT_KNOWN = /\b(?:not known|not sure|don'?t know|do not know|unknown)\b/i;

/**
 * Rule (i), every answer by its fact (site owner, 29 Nov 2026, Chrome on #580 (A) and (B)): what is typed on the Questions
 * page, or chosen, shows on the line that holds its fact, on the review and on the case page; "I don't know yet" shows there
 * as not known, never blank and never "Not answered yet: add it when you know". An answer whose fact has no line fails.
 */
export function answersShownProblems(given: Given[], lines: FactLine[], review = true): string[] {
  return given.filter((answer) => answer.facts?.length).flatMap((answer) => {
    const mine = lines.filter((line) => line.fact.split(/\s+/).some((fact) => answer.facts!.includes(fact)));
    if (!mine.length) return [`"${answer.what}" (${answer.value.slice(0, 50)}) has no line here (facts ${answer.facts!.join(", ")})`];
    const text = mine.map((line) => line.text).join("\n");
    const held = text.split("\n").map((l) => l.trim()).filter((l) => l && l !== l.toUpperCase() && !/^(?:Change|Add it)$/.test(l)).join(" ");
    if (answer.where === "unsure") {
      if (/Not answered yet|add it when you know/i.test(text) || !NOT_KNOWN.test(held)) return [`"${answer.what}" was answered "I don't know yet" and shows "${held.slice(0, 80) || "(blank)"}"`];
      if (review && !/\bChange\b/.test(text)) return [`"${answer.what}" shows as not known with no Change link`];
      return [];
    }
    return showsAnswer(text, answer) ? [] : [`"${answer.what}" (${answer.value.slice(0, 60)}) is not on its line: "${held.slice(0, 80) || "(blank)"}"`];
  });
}

/** The person's own details story 8 types where a screen asks them (made up; rule (i) checks they are kept). */
export const OWN_TEST_DETAILS: Record<string, string> = { firstName: "Testplaintiff", lastName: "Acceptance", alsoKnownAs: "Testplaintiff Acceptance Services", street: "100 Test Street", city: "Ottawa", province: "ON", postalCode: "K1A 0A1", phone: "613-555-0100", email: "acceptance.plaintiff@example.test" };

/**
 * Rule (k), a second case in the same account: a new case never takes anything from another case (site owner, 10 Dec 2026,
 * round 0.2; replaces the rule of 29 Nov and 3 Dec that carried the person's own details into it). Story 8b never types the
 * own details story 8 typed, so any of them on a story 8b screen came from story 8's case. The city and province are left
 * out: a story may name the same city in its own words. The last name is looked for in the boxes only: in a page's text it
 * is a plain word the page may print for its own reason ("Acceptance": Form 14B's title "Acceptance of Offer to Settle" is on
 * every Forms page; phone run of #723), and the first name, in the text whenever the whole name is, is enough there.
 */
export function carriedFromCaseProblems(firstCase: Record<string, string>, second: SavedScreen[]): string[] {
  const values = Object.entries(firstCase).filter(([detail]) => detail !== "city" && detail !== "province");
  const inText = new Set(values.filter(([detail]) => detail !== "lastName").map(([, value]) => value));
  return [...new Set(second.flatMap((screen) => values.map(([, value]) => value).filter((value) => (inText.has(value) && shows(screen.text, value)) || (screen.fieldValues ?? []).some((field) => shows(field, value))).map((value) => `"${value}" from story 8's case is on "${screen.screen}"`)))];
}

/** Rule (r) (site owner, 29 Nov 2026, Chrome on #580 (E)): every run of the same story shows the same labels. */
export function labelsStableProblems(runs: string[][]): string[] {
  const seen = runs.filter((labels) => labels.length);
  return seen.length > 1 && seen.some((labels) => JSON.stringify(labels) !== JSON.stringify(seen[0])) ? [seen.map((labels, i) => `run ${i + 1}: ${labels.join(", ")}`).join(" / ")] : [];
}

/** Rule (u), the person's role (site owner, 29 Nov 2026, Chrome on #580 (I)): a person who started the case (every start
 *  but "served") is not asked about their own Defence, and is not given the defendant's step. */
export function roleProblems(journey: Journey, saved: SavedScreen): string[] {
  if (journey.start.startsWith("served")) return [];
  // The person's OWN Defence (site owner, 30 Nov 2026): "you" filing or serving one, "your Defence", or a Form 9A asked of
  // them. Whether the other party has filed one is the person suing's own question.
  const own = /\byou(?:r)?\b[^?]*\b(?:Defence|Form 9A)\b/i;
  const asked = saved.questions.map((q) => askedPart(q.split("\n")[0])).filter((q) => own.test(q)).map((q) => `asks a person who started the case: "${q.slice(0, 100)}"`);
  const step = /^Next step/.test(saved.screen) && /\bA defendant who disputes the claim must\b/.test(saved.text) ? ["gives a person who started the case the defendant's step: \"A defendant who disputes the claim must ...\""] : [];
  return [...asked, ...step];
}
/** Whether `text` shows `value`, read the way rule (g) reads the story (amounts and months written either way). */
export const shows = (text: string, value: string) => norm(text).includes(norm(value).replace(/[.!?]+$/, ""));
/** Rule (i) on one screen: every answer given before it is still shown there. */
export function keptProblems(given: Given[], text: string): string[] {
  // A button's own words are never an answer the person gave (a script defect, 27 Nov: "No, that's not right").
  return given.filter((answer) => answer.value && !BUTTON_ONLY.test(answer.value.trim()) && !showsAnswer(text, answer)).map((answer) => `"${answer.what}" (${answer.value.slice(0, 60)}) is not shown`);
}
/** The value a "from your story" row offers: the words after its label, without the buttons. */
export function offeredValue(row: string): { what: string; value: string } {
  const line = row.split("\n").map((l) => l.trim()).filter(Boolean).filter((l) => !BUTTON_ONLY.test(l) && !/^From your story\b/i.test(l));
  const first = line[0] ?? "";
  const colon = first.indexOf(":");
  return colon > 0 ? { what: first.slice(0, colon).trim(), value: (first.slice(colon + 1).trim() || line[1] || "").trim() } : { what: first.slice(0, 60), value: line[1] ?? first };
}

const OWN_KIND = (q: string) => (/mail/i.test(q) ? "email" : /phone/i.test(q) ? "phone" : /address|street|city|province|postal/i.test(q) ? "address" : /name/i.test(q) ? "name" : q);
export function ownDetailsAsked(screens: SavedScreen[]): string[] {
  return [...new Set(screens.flatMap((s) => [...s.questions.map(askedPart), ...s.emptyFields]).filter((q) => OWN_DETAILS.test(q)).map(OWN_KIND))];
}

/**
 * The Yes / No / I'm not sure cards on a screen, read from its visible text: each card's label and the value it offers
 * ("When it happened: January 2026"). The chat's cards (story-proposal-row) and any other card with those three buttons.
 */
export function cardsOn(text: string): string[] {
  const out: string[] = [];
  const BUTTONS = /\n\s*Yes\s*\n\s*No(?:, that's not right)?\s*\n\s*I'm not sure\b/g;
  let from = 0;
  for (const match of text.matchAll(BUTTONS)) {
    // A card's own story quote and the AI note sit around it; neither is the next card's label.
    const before = text.slice(from, match.index).split("\n").map((l) => l.trim()).filter(Boolean).filter((l) => !/^(?:From your story|Suggested by AI|AI suggestion|Here's what I understood|•|Confirmed from the story)/i.test(l));
    from = (match.index ?? 0) + match[0].length;
    const [label, value] = before.length >= 2 && !/[.:?]$/.test(before[before.length - 2]) ? [before[before.length - 2], before[before.length - 1]] : [before[before.length - 1] ?? "", ""];
    if (label) out.push(value ? `${label}: ${value}` : label);
  }
  return out;
}

/** Rule (c), first screen of each story (I2i). Its one string, the saved notice, is now never shown on any page
 *  (NEVER_SHOWN_ANYWHERE, item 1 of 4 Dec 2026); kept so a first-screen-only string has its place. */
export const NEVER_SHOWN_FIRST_SCREEN: string[] = [];

/**
 * (capital) A line of the record begins with a capital (site owner, 4 Dec 2026, item 2: "What was agreed: borrowed $4,000
 * …", "The facts you disagree with: the money was a gift …"). Every part of a page 2 or case page line (its label, its
 * value) read as the screen shows it; a word that carries a capital inside it ("iPhone"), an address or a number is left
 * as it is (caseFile/asLine.ts).
 */
export function lowercaseLines(lines: FactLine[]): string[] {
  return lines.flatMap((line) => line.text.split(/\n+/).map((part) => part.trim()).filter((part) => {
    const first = part.split(/\s/)[0] ?? "";
    return /^[a-z]/.test(first) && !/[A-Z]/.test(first) && !/[@/:\d]/.test(first);
  }).map((part) => `a line begins in lowercase: "${part.slice(0, 80)}"`));
}

/**
 * (fee) Never a fee sentence alone (site owner, 4 Dec 2026, item 4: story 6's step card read "Where you are: Filed in the
 * wrong court…" and then only "The fee to file a notice of motion served on another party is $127."). A fee is stated with
 * the step it is for, or under "What it costs"; a line of the page that is one fee sentence and nothing else is an orphan.
 */
export function feeAlone(text: string): string[] {
  return text.split(/\n+/).map((line) => line.trim()).filter((line) => /^The fee to [^.]* is \$[\d,]+(?:\.\d\d)?\.$/.test(line)).map((line) => `a fee sentence on its own: "${line}"`);
}

/**
 * (sued) The person being sued is never spoken to as the one who brought the case (site owner, 4 Dec 2026, item 5: "the
 * one where your claim arose" on the card of a person who brought no claim). Their OWN claim (a Defendant's Claim) is
 * "your own claim"; "your claim or defence" names either. Applies to every story that starts served.
 */
export const BROUGHT_THE_CASE = /\byour claim\b(?! or defence)|\byour case against\b|\bwhen you filed (?:the|your) claim\b|\byou filed (?:the|your) claim\b|\byou sued\b|\byou are suing\b|\bthe person you (?:sued|are suing)\b/i;
export function suedSpokenToAsSuing(journey: Journey, text: string): string[] {
  if (!journey.start.startsWith("served")) return [];
  return text.split(/\n+/).flatMap((line) => line.split(/(?<=[.!?])\s+/)).filter((sentence) => BROUGHT_THE_CASE.test(sentence)).map((sentence) => `speaks to the person being sued as the one suing: "${sentence.trim().slice(0, 140)}"`);
}

/**
 * (stage line) Once a step's time has run out, "Where you are" is the plain fact and the date it was counted from, nothing
 * more (site owner, 4 Dec 2026, item 3: story 17 read "Where you are: Defence period missed, not yet noted in default").
 * A "Where you are" line that says time passed, was missed, expired or ran out is one of the two shapes: "the N days to
 * ... have passed (counted from <Month d, yyyy>, the day you were served)", or, with the day served not known, "more than
 * N days have passed since you were served". Never a date-less "passed", never a step title saying it was missed.
 */
export function stageLineProblems(text: string, capturedOn?: string): string[] {
  const problems = cardStageLineProblems(text);
  if (!capturedOn) return problems;
  // A "Deadline" row on the case page (a counted day) dated before the capture day says it has passed (5 Dec 2026, dates:
  // one "has it passed?"). No story reaches such a row on a live page yet (checked 5 Dec: 0 of 34 saved pages); the rule
  // is ready for the first that does.
  const rowLines = text.split(/\n+/).map((line) => line.trim());
  rowLines.forEach((line, index) => {
    if (line !== "Deadline") return;
    const row = rowLines[index + 1] ?? "";
    const day = /\b([A-Z][a-z]+ \d{1,2}, \d{4})\b/.exec(row)?.[1];
    const iso = day ? isoOfWords(day) : null;
    if (iso && iso < capturedOn && !/already passed/i.test(row)) problems.push(`a Deadline row for ${day} does not say it has passed on ${capturedOn}: "${row.slice(0, 120)}"`);
  });
  // Every place the page says where the case is ("Where the case is", "Your step", "Court stage", the card), against the
  // day served the page shows and the day it was captured (decision 2, 4 Dec 2026: story 17's case page said "time to
  // defend still running" beside "served November 2, 2026" on December 4). A few days' slack, so a last day the engine
  // moved past a weekend or holiday is never called wrong.
  const SLACK = 4;
  const lines = text.split(/\n+/).map((line) => line.trim());
  // A screen writes a day with its weekday ("Monday, November 2, 2026": C2, site owner 16 Dec); WEEKDAY skips it.
  const served = new RegExp(`· served ${WEEKDAY}([A-Z][a-z]+ \\d{1,2}, \\d{4})`).exec(text)?.[1] ?? null;
  const servedIso = served ? isoOfWords(served) : null;
  for (const line of lines) {
    const running = /\btime to (defend|answer)(?: still)? running\b/i.exec(line);
    if (running && servedIso) {
      const days = running[1].toLowerCase() === "answer" ? 30 : 20;
      if (addDaysIso(servedIso, days + SLACK) < capturedOn) problems.push(`says the time is still running, but the page says served ${served} and it is ${capturedOn}: "${line.slice(0, 120)}"`);
    }
    const counted = new RegExp(`\\bthe (\\d+) days to [a-z ]+ have passed \\(counted from ${WEEKDAY}([A-Z][a-z]+ \\d{1,2}, \\d{4})`, "i").exec(line);
    if (counted) {
      const from = isoOfWords(counted[2]);
      if (from && addDaysIso(from, Number(counted[1]) - SLACK) >= capturedOn) problems.push(`says the ${counted[1]} days have passed, but counted from ${counted[2]} they have not on ${capturedOn}: "${line.slice(0, 120)}"`);
    }
    const ends = new RegExp(`\\bThe \\d+ days end on ${WEEKDAY}([A-Z][a-z]+ \\d{1,2}, \\d{4})\\.`).exec(line);
    if (ends) {
      const end = isoOfWords(ends[1]);
      if (end && end < capturedOn) problems.push(`says the days end on ${ends[1]}, which had passed on ${capturedOn}: "${line.slice(0, 120)}"`);
    }
  }
  return problems;
}

/** An optional weekday before a day on a screen ("Monday, "), as a RegExp source with no capture group. */
const WEEKDAY = "(?:(?:Sun|Mon|Tues|Wednes|Thurs|Fri|Satur)day, )?";
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** "November 2, 2026" as "2026-11-02"; null when it is not a date in those words. */
export function isoOfWords(words: string): string | null {
  const match = /^([A-Z][a-z]+) (\d{1,2}), (\d{4})$/.exec(words.trim());
  const month = match ? MONTHS.indexOf(match[1]) : -1;
  return match && month >= 0 ? `${match[3]}-${String(month + 1).padStart(2, "0")}-${match[2].padStart(2, "0")}` : null;
}
const addDaysIso = (iso: string, days: number): string => new Date(Date.parse(`${iso}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

/** The card's own "Where you are" line against the card's own dates (no capture day needed). */
function cardStageLineProblems(text: string): string[] {
  const COUNTED = new RegExp(`^Where you are: the \\d+ \\w+ to [a-z ]+ have passed \\(counted from ${WEEKDAY}[A-Z][a-z]+ \\d{1,2}, \\d{4}, the day you were served\\)$`);
  const NO_DATE = /^Where you are: more than \d+ \w+ have passed since you were served$/;
  const DATES = new RegExp(`^Where you are: you were served on ${WEEKDAY}([A-Z][a-z]+ \\d{1,2}, \\d{4})\\. The \\d+ \\w+ end on ${WEEKDAY}([A-Z][a-z]+ \\d{1,2}, \\d{4})\\.$`);
  // A step title that says the time is still running (stageMap.ts: "time to defend still running", "time to answer
  // still running", "time to defend running").
  const RUNNING_TITLE = /^Where you are: .*\btime to (?:defend|answer)(?: still)? running\b/i;
  const lines = text.split(/\n+/).map((line) => line.trim());
  const problems = lines.filter((line) => /^Where you are:/.test(line) && /\b(?:passed|missed|expired|ran out|run out)\b/i.test(line))
    .filter((line) => !COUNTED.test(line) && !NO_DATE.test(line)).map((line) => `a time-ran-out line not in its shapes: "${line.slice(0, 140)}"`);
  // Never disagrees with the dates on the same page (decision 2, 4 Dec 2026).
  const passedOnPage = /That date has already passed\.|The last day counted for this was /.test(text);
  for (const line of lines) {
    // "Still running" beside a counted day the card says has passed: the line was left out (the #465 fault).
    if (RUNNING_TITLE.test(line) && passedOnPage) problems.push(`says the time is still running beside a date that has passed: "${line.slice(0, 140)}"`);
    const dates = DATES.exec(line);
    if (!dates) continue;
    // The end date the line gives is never one the page calls passed.
    const end = dates[2];
    const endMarkedPassed = lines.some((other) => other !== line && other.includes(end) && /That date has already passed\.|The last day counted for this was /.test(other));
    if (endMarkedPassed) problems.push(`says the days end on ${end}, but the page says that date has passed: "${line.slice(0, 140)}"`);
    if (lines.some((other) => COUNTED.test(other))) problems.push(`gives both "have passed" and "end on ${end}" on one page`);
  }
  // Never silently left out: every next-step card has its "Where you are" line.
  const cards = lines.filter((line) => /^YOUR NEXT STEP$/.test(line)).length; // the card's own label (shown in capitals); the section heading above it reads "Your next step"
  const where = lines.filter((line) => /^Where you are: \S/.test(line)).length;
  if (cards > where) problems.push(`${cards - where} next-step card(s) with no "Where you are" line`);
  return problems;
}

/**
 * (loading) No page shows a loading line above content already drawn (site owner, 4 Dec 2026, decision 4: story 17's
 * phone capture on #648 read "Your step: …", then "Loading…", then the step card it was about to replace). A page that
 * is only loading is caught by the harness waiting for its content; a "Loading…" line with drawn content below it fails.
 */
export function loadingAboveContent(text: string): string[] {
  const lines = text.split(/\n+/).map((line) => line.trim()).filter(Boolean);
  return lines.flatMap((line, index) => {
    if (!/^Loading(?:…|\.\.\.)?$/i.test(line)) return [];
    const below = lines.slice(index + 1).filter((other) => !/^Loading(?:…|\.\.\.)?$/i.test(other));
    return below.length > 0 ? [`"${line}" above content already drawn (next line: "${below[0].slice(0, 80)}")`] : [];
  });
}

/** Rule (c), the new Small Claims flow (I2k): the story is sent once, by itself. */
export const NEVER_SHOWN_NEW_FLOW = ["Send my story"];

/** Rule (a): a fact asked more than once on one screen (an empty box and a card for the same date, I1c). */
export function askedTwice(journeyAsks: Record<string, RegExp>, asked: string[], labelOf: (q: string) => string): string[] {
  const counts = new Map<string, string[]>();
  for (const q of asked) for (const [fact, words] of Object.entries(journeyAsks)) if (words.test(labelOf(q))) counts.set(fact, [...(counts.get(fact) ?? []), q]);
  return [...counts].filter(([, qs]) => qs.length > 1).map(([fact, qs]) => `${fact} asked ${qs.length} times: ${qs.map((q) => `"${q.replace(/\s+/g, " ").slice(0, 60)}"`).join(", ")}`);
}

/**
 * Rule (o): a question twice on one screen, whatever its length (I1c): the same normalised text ending in "?" twice; and a
 * fact shown as "not asked again" while the same screen asks it ("Kind of claim: … it is not asked again" above "What
 * kind of dispute is this?").
 */
/** The official forms' own box labels, as a filled form's row shows them ("Label: what it holds"): words of the court's form,
 * not prompts the site writes (site owner, 28 Nov 2026). From the form maps through the one label owner (forms/boxLabel.ts,
 * which FilledForm.tsx shows), never a copied list or rule. */
const BOX_LABELS = [...new Set(FORM_MAPS.flatMap((map) => Object.keys(map.boxes).map((box) => boxLabel(map, box))))];
/** A party's own label ("Plaintiff 1", "Defendant 2"): kept, so the same question for two parties is two questions (site
 * owner, 30 Nov 2026), and the same party asked it twice is still one question twice. */
const PARTY_LABEL = /^(?:Plaintiff|Defendant) \d+$/;
const withoutBoxLabels = (text: string) => text.split("\n").map((line) => { const label = BOX_LABELS.find((box) => line.startsWith(`${box}:`) && !PARTY_LABEL.test(box)); return label ? line.slice(label.length + 1) : line; }).join("\n");

export function questionTwice(text: string): string[] {
  const out: string[] = [];
  text = withoutBoxLabels(text);
  const asked = [...text.matchAll(/[^\n.!?]*\?/g)].map((m) => m[0].trim()).filter((q) => q.length > 3 && !/^Is this right\?$/i.test(q));
  const counts = new Map<string, number>();
  for (const q of asked) counts.set(norm(q), (counts.get(norm(q)) ?? 0) + 1);
  for (const [q, n] of counts) if (n > 1) out.push(`${n}x question: "${q.slice(0, 100)}"`);
  for (const line of text.split("\n")) {
    if (!/not asked again/i.test(line)) continue;
    const label = line.split(":")[0].trim();
    const key = label.split(/\s+/)[0]?.toLowerCase() ?? "";
    const word = key.length >= 4 && !["when", "what", "your", "this", "that"].includes(key) ? key : label.toLowerCase();
    if (label && asked.some((q) => q.toLowerCase().includes(word))) out.push(`"${label}" is shown as not asked again, and the screen asks it: "${asked.find((q) => q.toLowerCase().includes(word))!.slice(0, 80)}"`);
  }
  return out;
}

/**
 * Rule (h) on the next step (site owner, 30 Nov 2026): with a kind of claim chosen, the checklist with its "I have this"
 * / "I don't have this" buttons; with the kind unknown, one plain line asking for it (RESULTS_NO_KIND, the shared copy),
 * once, and never a blank checklist (its heading with no items).
 */
export function checklistOrKindLine({ kindChosen, checklistShown, text }: { kindChosen: boolean; checklistShown: boolean; text: string }): string[] {
  if (checklistShown) return [];
  if (kindChosen) return ["a kind of claim was chosen and there is no checklist with \"I have this\" / \"I don't have this\""];
  const out: string[] = [];
  const lines = text.split("\n").map((line) => line.trim());
  // The line may end with its own way to the kind question ("Add it", two pages, 1 Dec 2026).
  const asked = lines.filter((line) => line === RESULTS_NO_KIND || line.startsWith(`${RESULTS_NO_KIND} `)).length;
  if (asked !== 1) out.push(asked === 0 ? `the kind is unknown and the line asking for it is not shown ("${RESULTS_NO_KIND}")` : `the line asking for the kind is shown ${asked} times`);
  if (lines.includes(RESULTS_HEADINGS.checklist)) out.push(`the kind is unknown and a blank checklist is shown ("${RESULTS_HEADINGS.checklist}" with no items)`);
  return out;
}

/** Rule (n): "Not answered yet" / "Not known yet" / "add it when you know" for a fact the same screen shows as answered
 *  (I2c; "Not known yet" since 30 Nov 2026, the site's one wording for a fact not known). */
export function notAnsweredButAnswered(text: string): string[] {
  const out: string[] = [];
  for (const match of text.matchAll(/([A-Z][^\n:]{2,60}):?\s*\n?\s*(?:Not answered yet|Not known yet|[^\n]*add it when you know)/g)) {
    const label = match[1].trim();
    const at = match.index ?? 0;
    const rest = text.slice(0, at) + text.slice(at + match[0].length);
    const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // The label must start its line ("Amount" inside a sentence is not the fact shown as answered).
    const answered = new RegExp(`(?:^|\\n)[\\s•]*${escaped}\\s*:?\\s*\\n?\\s*(?!Not answered yet|Not known yet|Not sure|add it)([^\\n]{2,})`, "i").exec(rest);
    const near = /Answered:\s*[^\n]+/.exec(text.slice(at, at + 400));
    if (near) out.push(`"${label}: Not answered yet" next to "${near[0].slice(0, 60)}"`);
    // "I do not know yet" is not an answer: "Not answered yet" beside it is true.
    else if (answered && !/^\s*(?:Add it|Change|I do not know yet|I don't know|Not sure|Not known yet|Not answered yet)\b/i.test(answered[1])) out.push(`"${label}: Not answered yet" while the screen shows "${label}: ${answered[1].trim().slice(0, 60)}"`);
  }
  return out;
}

/** Rule (p): the story's first sentence at most once on a screen, counting what is typed in boxes (I1f). */
export function storyTwice(story: string, text: string, fieldValues: string[] = []): string[] {
  const first = norm(story.split(/(?<=[.!?])\s/)[0] ?? story);
  if (first.length < 12) return [];
  const all = norm([text, ...fieldValues].join("\n"));
  const n = all.split(first).length - 1;
  return n > 1 ? [`the story's first sentence ${n} times ("${first.slice(0, 60)}")`] : [];
}

/** Rule (q): a card with an "Is this right? Yes" control has no separate "Not right" button too (I1j). */
export function doubleControls(text: string): string[] {
  return [...text.matchAll(/From your story we found:[\s\S]*?Yes, that's right/g)].filter((m) => /\n\s*Not right\s*\n/.test(m[0])).map((m) => `a card has "Yes, that's right" and "Not right": "${m[0].replace(/\s+/g, " ").slice(0, 90)}"`);
}

/** Rule (r): the labels of "Here is what we understood" (I2d), in order. */
export function understoodLabels(text: string): string[] {
  const block = text.split("Here is what we understood")[1]?.split(/This is our reading|What we still need to know/)[0] ?? "";
  return block.split("\n").map((l) => l.trim()).filter((l) => l.length > 2 && l === l.toUpperCase() && /[A-Z]/.test(l));
}

/** The card buttons' own words (never a question's label, never an answer the person gave). */
const BUTTON_ONLY = /^(?:Yes|No|No, that's not right|I'm not sure|Change|Yes, that's right|Not right)$/i;
/** A question's text that is a whole card (its buttons inside it). */
const BUTTON_LINE = /\bNo, that's not right\b|\nYes\n/;
/** A new-flow review line: a label, what is held, and its Change or Add it control (page 2, CaseTogether.tsx). */
export const REVIEW_LINE = /\n(?:Change|Add it)\s*$/;

/**
 * (D) ONE DEADLINE ON EVERY PAGE (round of 10 Dec 2026, item 1.1; site owner: "a check fails if any page (Overview, case page,
 * dashboard, Timeline Deadlines, Case file, Forms) shows a different deadline value for the same case"). T1's header said "If
 * August 15, 2026 is right, your deadline is August 15, 2028" while the Timeline's Deadlines said "No deadlines can be worked
 * out yet". Read from the pages' own marks (data-deadline: the day; data-deadline-id: which deadline, where the page names it;
 * the "If … is right" line's testid), never their wording. A page may show fewer deadlines than another (the header shows only
 * the conditional one); what fails is a page saying there are none while another shows one, two "If … is right" days, or one
 * deadline on two days.
 */
export type DeadlineMarks = { screen: string; shown: { day: string; id: string | null; ifRight: boolean }[]; saysNone: boolean };
export function deadlineProblems(pages: DeadlineMarks[]): string[] {
  const problems: string[] = [];
  const showing = pages.filter((page) => page.shown.some((mark) => mark.day));
  for (const page of pages.filter((each) => each.saysNone)) {
    const others = showing.filter((other) => other.screen !== page.screen);
    if (others.length) problems.push(`${page.screen} says no deadline can be worked out, while ${others.map((other) => `${other.screen} shows ${[...new Set(other.shown.map((mark) => mark.day))].join(", ")}`).join("; ")}`);
  }
  const daysOf = (pick: (mark: DeadlineMarks["shown"][number]) => boolean) => {
    const seen = new Map<string, Set<string>>();
    for (const page of pages) for (const mark of page.shown.filter(pick)) seen.set(mark.day, (seen.get(mark.day) ?? new Set()).add(page.screen));
    return seen;
  };
  const ifRight = daysOf((mark) => mark.ifRight && Boolean(mark.day));
  if (ifRight.size > 1) problems.push(`"If … is right" deadline on two days: ${[...ifRight].map(([day, screens]) => `${day} (${[...screens].join(", ")})`).join(" vs ")}`);
  for (const id of new Set(pages.flatMap((page) => page.shown.map((mark) => mark.id).filter((each): each is string => Boolean(each))))) {
    const days = daysOf((mark) => mark.id === id && Boolean(mark.day));
    if (days.size > 1) problems.push(`${id} on two days: ${[...days].map(([day, screens]) => `${day} (${[...screens].join(", ")})`).join(" vs ")}`);
  }
  return problems;
}
