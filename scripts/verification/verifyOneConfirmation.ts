/**
 * test:one-confirmation — ONE CONFIRMATION OF WHAT THE STORY GIVES (site owner's live test of 20 Dec 2026, T4, items 2 and 3).
 *
 * What it checks, on T4's own story (Marcus Bell v. Daniel Kovac, the city box "ottawa", the story "Barrie"):
 *   1. A typed place is shown in proper case ("ottawa" → "Ottawa"), through the one reader of the start's city (locationOf).
 *   2. Every fact page 2 can list has its group (You · The other side · Witnesses and others · What happened · Money · Court
 *      · Your evidence): a new fact must be placed, never fall into a group by default (asserted against a synthetic fact).
 *   3. What page 2's one "Yes, this is right" confirms (partiesToConfirmOf): every detail of the person and of the other side
 *      the story gives, the witness and the expert it names, and the start's "Ottawa" against the story's "Barrie" as a
 *      choice, never as an offer Yes takes.
 *   4. The person's own name line shows the story's name, waiting, never "Your name: Not known yet".
 *   5. The one Yes (withAllConfirmed) makes all of it the person's, and nothing is left to confirm after; the choice
 *      between the story and the start (withStartChoice) settles the city either way.
 *   6. Page 1 offers no story value with Yes / No / I'm not sure: it shows each one as a plain line, "(from your story, not
 *      yet confirmed)" with Change, in its party's entry, and each person the story names in the people list (site owner,
 *      21 Dec 2026, replacing the 20 Dec rule that hid them); page 2 draws no per-line suggestion (the places they were).
 *
 * The failure it exists to catch: a story value asked or offered on page 1 again, a group a line falls into by accident, the
 * start's city silently winning over the story's, or a Yes that leaves part of the story unconfirmed.
 */
import { readFileSync } from "node:fs";
import { caseFileOf } from "../../src/lib/case-system/caseFile/caseFile";
import { placeShown } from "../../src/lib/case-system/caseFile/factTypes";
import { locationOf } from "../../src/lib/case-system/intakeStory";
import { REVIEW_GROUP_OF_FACT, REVIEWED_FACTS, reviewGroupOf } from "../../src/lib/case-system/flow/reviewLines";
import { STATED_EXTRAS } from "../../src/lib/case-system/flow/storyStated";
import { FLOW_QUESTIONS } from "../../src/lib/case-system/caseFile/missingFacts";
import { partiesRecordOf, partiesToConfirmOf } from "../../src/lib/case-system/parties/otherPartySuggestion";
import { withAllConfirmed, withoutHeldElsewhere, withStartChoice, type PartiesRecord } from "../../src/lib/case-system/parties/parties";
import { ownPartyLines } from "../../src/lib/case-system/caseFile/storyLines";
import { sentences } from "../../src/lib/case-system/sentences";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";

let failed = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
}

// 1. Proper case.
for (const [typed, shown] of [["ottawa", "Ottawa"], ["BARRIE", "Barrie"], ["st. catharines", "St. Catharines"], ["smiths falls", "Smiths Falls"], ["McKellar", "McKellar"], ["  thunder   bay ", "Thunder Bay"]] as const) {
  check(`1. "${typed}" is shown as "${shown}"`, placeShown(typed) === shown, placeShown(typed));
}
check("1. the start's city is read in proper case, wherever it is read (locationOf)", locationOf({ story: { location: { city: "ottawa", province: "Ontario" } } } as never)?.city === "Ottawa");

// 2. Every fact page 2 lists has its group.
const listed = new Set<string>([...REVIEWED_FACTS, ...STATED_EXTRAS, ...FLOW_QUESTIONS.map((item) => item.fact)]);
const unplaced = [...listed].filter((fact) => !REVIEW_GROUP_OF_FACT[fact]);
check("2. every fact page 2 can list is in a group", unplaced.length === 0, unplaced.join(", "));
check("2. a fact no one has placed is in no group (never a group by default)", reviewGroupOf({ kind: "answer", fact: "synthetic-fact-never-placed", label: "x", words: "x", notKnown: false }) === undefined);

// 3-5. T4, read as a correct reading reads it (the labels put back), with the city box's "ottawa".
// T4's story, word for word as the site owner wrote it (docs/acceptance/small-claims-journeys.md, Story T4).
const T4 = "My name is TEST Marcus Bell. I live at 27 TEST Cedar Lane, Barrie, Ontario L4N 2K9. My phone is 705-555-0134 and my email is marcus.bell@test-mail.example. I am an individual, not a business, I am over 18, and I don't have a lawyer or anyone representing me.\nI am suing TEST Daniel Kovac, who runs a fencing business under the name TEST Kovac Fencing. It is not a corporation; he runs it himself. His business address is 112 TEST Bayfield Street, Barrie, Ontario L4M 3B5. His phone is 705-555-0187 and his email is dan@kovacfencing-test.example. He is over 18.\nOn April 6, 2026, I signed a written quote with Daniel Kovac to build a 120-foot cedar fence around my backyard at 27 TEST Cedar Lane for $8,400 including HST. The quote says the posts would be set in concrete 4 feet deep. I paid him a $4,200 deposit by e-transfer on April 6, 2026. He finished the fence on May 14, 2026, and I paid the other $4,200 by e-transfer on May 15, 2026. I paid $8,400 in total.\nOn August 3, 2026, a 40-foot section of the fence leaned over and fell into my yard. There was no storm that day. When I looked, the posts were only about 18 inches deep, not 4 feet. I texted Daniel the same day with photos. He replied that it was the weather and not his problem. On August 5, 2026, I paid TEST Barrie Junk Removal $250 to haul away the fallen section. On August 10, 2026, Daniel emailed me saying he would not fix or rebuild anything.\nOn August 20, 2026, TEST Laura Chen of TEST Simcoe Fence & Deck Ltd. inspected the fence. Her written report says all the posts are about 18 inches deep instead of the 4 feet in the quote, and the whole fence has to be taken down and rebuilt. She quoted $6,900 including HST to remove and rebuild it.\nOn September 1, 2026, I sent Daniel a demand letter by registered mail asking him to pay me $7,150 by September 18, 2026. Canada Post shows it was delivered on September 4, 2026. He never replied, and I phoned him on September 21, 2026 with no answer.\nMy neighbour, TEST Ravi Mehta of 29 TEST Cedar Lane, Barrie, Ontario L4N 2K9, phone 705-555-0162, watched the fence being built in May and saw how shallow the posts were.\nI want $7,150: $6,900 to rebuild the fence and $250 for the removal. I also want pre-judgment and post-judgment interest under the Courts of Justice Act starting from August 3, 2026, and my court costs. I have not filed anything in court yet. I want to file at the Small Claims Court in Barrie, because the fence is in Barrie and Daniel's business is in Barrie.";
const line = (start: string) => sentences(T4).map((item) => item.trim()).find((item) => item.startsWith(start)) ?? "";
const ME = line("My name is"), HOME = line("I live at"), CONTACT = line("My phone is"), ALONE = line("I am an individual");
const SUING = line("I am suing"), NOTCORP = line("It is not a corporation"), HIS_ADDRESS = line("His business address"), HIS_CONTACT = line("His phone is");
const RAVI = line("My neighbour, TEST Ravi Mehta"), LAURA = line("On August 20, 2026, TEST Laura Chen");
const stated = [
  { fact: "yourName", value: "TEST Marcus Bell", quote: ME },
  { fact: "yourKind", value: "person", quote: ALONE },
  { fact: "yourStreet", value: "27 TEST Cedar Lane", quote: HOME },
  { fact: "yourCity", value: "Barrie", quote: HOME },
  { fact: "yourProvince", value: "Ontario", quote: HOME },
  { fact: "yourPostalCode", value: "L4N 2K9", quote: HOME },
  { fact: "yourPhone", value: "705-555-0134", quote: CONTACT },
  { fact: "yourEmail", value: "marcus.bell@test-mail.example", quote: CONTACT },
  { fact: "otherParty", value: "TEST Daniel Kovac", quote: SUING },
  { fact: "otherPartyKind", value: "person", quote: NOTCORP },
  { fact: "otherPartyBusinessName", value: "TEST Kovac Fencing", quote: SUING },
  { fact: "otherPartyStreet", value: "112 TEST Bayfield Street", quote: HIS_ADDRESS },
  { fact: "otherPartyCity", value: "Barrie", quote: HIS_ADDRESS },
  { fact: "otherPartyProvince", value: "Ontario", quote: HIS_ADDRESS },
  { fact: "otherPartyPostalCode", value: "L4M 3B5", quote: HIS_ADDRESS },
  { fact: "otherPartyPhone", value: "705-555-0187", quote: HIS_CONTACT },
  { fact: "otherPartyEmail", value: "dan@kovacfencing-test.example", quote: HIS_CONTACT },
];
const people = [
  { role: "witness", name: "TEST Ravi Mehta", street: "29 TEST Cedar Lane", city: "Barrie", province: "Ontario", postalCode: "L4N 2K9", phone: "705-555-0162", did: "watched the fence being built", quote: RAVI },
  { role: "expert", name: "TEST Laura Chen", organisation: "TEST Simcoe Fence & Deck Ltd.", did: "inspected the fence", quote: LAURA },
];
const sectionsWith = (parties?: PartiesRecord): Record<string, unknown> => ({
  story: { text: T4, location: { city: "ottawa", province: "Ontario" } },
  home: { readFrom: T4, understood: { understanding: { stated, missing: [], kinds: [], people } } },
  // Saved as the one writer saves it (caseWrite.ts writeParties): never what is read from another place.
  ...(parties ? { caseFile: { parties: { ...parties, list: parties.list.map(withoutHeldElsewhere) } } } : {}),
});
const fileOf = (sections: Record<string, unknown>) => caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000704", courtPath: "small-claims", revision: "r", sections } as unknown as Checkpoint);
const sections = sectionsWith();
const file = fileOf(sections);
const toConfirm = partiesToConfirmOf(file, sections, true, "small-claims");
const offered = (party: string, detail: string) => toConfirm.offers.find((offer) => offer.party === party && offer.detail === detail)?.value;
const wantYou: [string, string][] = [["fullName", "TEST Marcus Bell"], ["street", "27 TEST Cedar Lane"], ["postalCode", "L4N 2K9"], ["phone", "705-555-0134"], ["email", "marcus.bell@test-mail.example"]];
// The reading's "Ontario" is offered as its code "ON" (parties/province.ts; owner fix list 22 Dec 2026, item 7).
const wantOther: [string, string][] = [["fullName", "TEST Daniel Kovac"], ["alsoKnownAs", "TEST Kovac Fencing"], ["street", "112 TEST Bayfield Street"], ["city", "Barrie"], ["province", "ON"], ["postalCode", "L4M 3B5"], ["phone", "705-555-0187"], ["email", "dan@kovacfencing-test.example"]];
const missing = (party: string, want: [string, string][]) => want.filter(([detail, value]) => offered(party, detail) !== value).map(([detail, value]) => `${detail}: ${offered(party, detail) ?? "none"} (wanted ${value})`);
check("3. page 2 confirms every one of the person's details the story gives", missing("you", wantYou).length === 0, missing("you", wantYou).join("; "));
check("3. page 2 confirms every one of the other side's details the story gives", missing("other:1", wantOther).length === 0, missing("other:1", wantOther).join("; "));
check("3. the story's \"Barrie\" is never an offer \"Yes\" takes over the start's city", offered("you", "city") === undefined, String(offered("you", "city")));
const conflict = toConfirm.conflicts.find((item) => item.detail === "city");
check("3. the start's \"Ottawa\" and the story's \"Barrie\" are asked as a choice", conflict?.start === "Ottawa" && conflict.story.value === "Barrie", JSON.stringify(conflict));
check("3. the province agrees (Ontario at the start, Ontario in the story): no choice asked", !toConfirm.conflicts.some((item) => item.detail === "province"));
const names = toConfirm.people.map((person) => `${person.role}:${person.details.fullName}`).sort();
check("3. the witness and the expert the story names are confirmed with everything else", names.join(", ") === "expert:TEST Laura Chen, witness:TEST Ravi Mehta", names.join(", "));
check("3. nothing is confirmed for a guest (the reading is read signed in only)", partiesToConfirmOf(file, sections, false, "small-claims").people.length === 0);

// 4. The person's name line.
const nameLine = ownPartyLines(file, { nameAlways: true, waiting: toConfirm.offers }).find((item) => item.fact === "you:name");
check("4. \"Your name\" shows the story's name, waiting for the one Yes (never \"Not known yet\")", nameLine?.value === "TEST Marcus Bell" && Boolean(nameLine.waits), JSON.stringify(nameLine));
const cityLine = ownPartyLines({ ...file, parties: { ...file.parties, list: toConfirm.record.list } }, { nameAlways: true, waiting: toConfirm.offers }).find((item) => item.fact === "you:city");
check("4. the start's city is shown in proper case on the person's own line", cityLine?.value === "Ottawa", JSON.stringify(cityLine));

// 5. The one Yes, then the choice.
let next = 0;
const confirmed = withAllConfirmed(partiesRecordOf(file, sections), toConfirm.offers, toConfirm.people, () => `p-${(next += 1)}`);
const afterSections = sectionsWith(confirmed);
const after = partiesToConfirmOf(fileOf(afterSections), afterSections, true, "small-claims");
const you = confirmed.list.find((party) => party.you);
const other = confirmed.list.find((party) => party.side === "other");
check("5. after the one Yes, the person holds every detail the story gave", wantYou.every(([detail, value]) => (detail === "fullName" ? `${you?.details.fullName ?? ""}` : you?.details[detail as keyof typeof you.details]) === value), JSON.stringify(you?.details));
check("5. after the one Yes, the other side holds every detail the story gave", wantOther.every(([detail, value]) => other?.details[detail as keyof typeof other.details] === value), JSON.stringify(other?.details));
check("5. after the one Yes, the case holds the witness and the expert", (confirmed.people ?? []).length === 2, JSON.stringify(confirmed.people));
check("5. after the one Yes, nothing is left to confirm but the choice between the story and the start", after.offers.length === 0 && after.people.length === 0 && after.conflicts.length === 1, JSON.stringify({ offers: after.offers.map((offer) => offer.key), people: after.people.length, conflicts: after.conflicts.length }));
if (!after.conflicts[0]) { console.log(`\n${failed} check(s) failed (no choice left to make)`); process.exit(1); }
const storyChosen = withStartChoice(confirmed, after.conflicts[0], "story");
const storySections = sectionsWith(storyChosen);
const storyFile = fileOf(storySections);
check("5. choosing the story's city makes it the person's (Barrie), and nothing is asked again", storyFile.parties.list.find((party) => party.you)?.details.city === "Barrie" && partiesToConfirmOf(storyFile, storySections, true, "small-claims").conflicts.length === 0);
const startChosen = withStartChoice(confirmed, after.conflicts[0], "start");
const startSections = sectionsWith(startChosen);
const startFile = fileOf(startSections);
check("5. choosing the start's city keeps it (Ottawa), and the story's is never offered again", startFile.parties.list.find((party) => party.you)?.details.city === "Ottawa" && partiesToConfirmOf(startFile, startSections, true, "small-claims").conflicts.length === 0 && !partiesToConfirmOf(startFile, startSections, true, "small-claims").offers.some((offer) => offer.party === "you" && offer.detail === "city"));

// 6. The places the per-line choices were.
const source = (path: string) => readFileSync(path, "utf8");
check("6. page 1's Parties step confirms on page 2 (CaseQuestions passes confirmOnPageTwo)", /<PartiesStep\b[^>]*\bconfirmOnPageTwo\b/.test(source("app/builder/_flow/CaseQuestions.tsx")));
const step = source("app/_components/PartiesStep.tsx");
// The branch page 1 draws for a party's story values: from "{confirmOnPageTwo ?" to the review panel's ": own.map(".
const pageOneBranch = (() => { const start = step.indexOf("{confirmOnPageTwo ? "); const end = start < 0 ? -1 : step.indexOf(") : own.map((offer) => (", start); return start < 0 || end < 0 ? "" : step.slice(start, end); })();
check("6. with confirmOnPageTwo, each story value is drawn in its party's entry as a line with the owner's words and Change", Boolean(pageOneBranch) && pageOneBranch.includes("parties-detail-story") && pageOneBranch.includes("storyNoteWithoutQuote({ quote: \"\" })") && pageOneBranch.includes("parties-story-change"));
check("6. with confirmOnPageTwo, no story value is offered with Yes / No / I'm not sure", Boolean(pageOneBranch) && !/UseSuggestion|parties-offer-(yes|no|unsure)/.test(pageOneBranch));
check("6. without confirmOnPageTwo (the review panel), the story values keep their three choices", step.includes(") : own.map((offer) => (\n              <UseSuggestion "));
check("6. page 1's people list shows the people the story names (page 2's own list), only with confirmOnPageTwo", /<CasePeople\b[^>]*fromStory=\{confirmOnPageTwo \? storyPeople : \[\]\}/.test(step) && /const storyPeople = [^;\n]*partiesToConfirmOf\([^;\n]*\)\.people\b/.test(step));
check("6. the people list draws them as lines with the owner's words and no buttons", (() => { const people = source("app/_components/CasePeople.tsx"); const start = people.indexOf("{fromStory.map("); const end = people.indexOf("</article>", start); const block = start < 0 || end < 0 ? "" : people.slice(start, end); return block.includes("storyNoteWithoutQuote({ quote: \"\" })") && !block.includes("<button"); })());
check("6. with confirmOnPageTwo, \"Your story also names\" is not drawn", step.includes("{unheldOffers.length && !confirmOnPageTwo ? ("));
const together = source("app/builder/_flow/CaseTogether.tsx");
check("6. page 2 draws no per-line suggestion (no UseSuggestion, no OtherPartySuggestion of its own)", !/<UseSuggestion\b|<OtherPartySuggestion\b/.test(together));
check("6. page 2 draws its lines in the owner's groups (TOGETHER_GROUPS)", together.includes("TOGETHER_GROUPS.map("));

if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\nOne confirmation of what the story gives: every check passed.");
