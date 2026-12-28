/**
 * "YOUR SIDE OF WHAT HAPPENED", EACH FACT ONCE ON PAGE 2: THE ONE OWNER (site owner, 27 Dec 2026, late night, decision 3,
 * B4b option B: trim "Your side" of anything already listed as an event or as evidence).
 *
 * The owner's retest of test B, item 4: "Each fact once on 'Your case, together' (the arborist and windstorm appeared several
 * times)". S3's side reads "There was a severe windstorm and an Environment Canada wind warning on the night the branch
 * fell. An arborist inspected the tree on June 2, 2026 and wrote that it was healthy." Its second sentence is the June 2
 * event ("Arborist inspected the tree") and the evidence ("Arborist's written assessment dated June 2, 2026 ..."), so page 2
 * shows only the first.
 *
 * A sentence of the side is left out of what page 2 SHOWS when it is already listed:
 *   - as an event: it names the day of one of the page's dated events ("June 2" for 2026-06-02), or
 *   - as evidence: it is about an item of evidence the page lists, its first word after "a", "an", "the" or a possessive
 *     being that item's first word ("An arborist inspected ..." and "Arborist TEST Sam Patel ...").
 * A sentence that only mentions evidence on the way ("There was a severe windstorm and an Environment Canada wind warning
 * ...") stays: it is the person's own account, and the windstorm is said nowhere else.
 *
 * Display only. The answer is kept whole: Form 9A's reasons and the Change box read the person's own words, never this.
 * Pure: no React, no network, no AI. States no law.
 */

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const OPENERS = /^(?:a|an|the|my|our|his|her|their|its)$/i;

type DatedEvent = { date: string };

/** The side's sentences (cut after a full stop followed by a capital). */
function sentencesOf(words: string): string[] {
  return words.split(/(?<=[.!?])\s+(?=[A-Z])/).map((each) => each.trim()).filter(Boolean);
}

/** "June 2" for 2026-06-02; null for a month-only date. */
function dayWords(date: string): string | null {
  const [, month, day] = date.match(/^\d{4}-(\d{2})-(\d{2})$/) ?? [];
  return month && day ? `${MONTHS[Number(month) - 1]} ${Number(day)}` : null;
}

/** The first word that says what a sentence or an evidence item is about, lower case, without a possessive. */
function headWord(text: string): string {
  const words = text.replace(/[^A-Za-z'’\s-]/g, " ").split(/\s+/).filter(Boolean);
  const first = words.find((word) => !OPENERS.test(word)) ?? "";
  return first.replace(/['’]s$/i, "").toLowerCase();
}

/**
 * What page 2 shows for the side: its sentences not already listed as an event or as evidence, and the ones left out.
 * `evidence`: the page's evidence items (its evidence line, split at "; ").
 */
export function sideNotListed(words: string, events: readonly DatedEvent[], evidence: readonly string[]): { shown: string; listed: string[] } {
  const days = events.map((event) => dayWords(event.date)).filter((day): day is string => Boolean(day));
  const heads = new Set(evidence.map(headWord).filter((head) => head.length > 2));
  const kept: string[] = [];
  const listed: string[] = [];
  for (const sentence of sentencesOf(words)) {
    const byDay = days.some((day) => new RegExp(`\\b${day}(?!\\d)`).test(sentence));
    const byEvidence = heads.has(headWord(sentence));
    (byDay || byEvidence ? listed : kept).push(sentence);
  }
  return { shown: kept.join(" "), listed };
}
