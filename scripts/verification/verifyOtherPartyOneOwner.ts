/**
 * THE OTHER PARTY HAS ONE OWNER, AND NO NEW COPY OF IT (site owner's memory job, round 20, 7 Dec 2026; places list
 * docs/status/places/fix-other-party-one-owner.md).
 *
 * What it checks:
 *  1. The owner (caseFile/otherParty.ts otherPartyOf): every other party in the parties record, each its own name and kind;
 *     the case file's otherParty slot when the record names no one (page 2 said "Not known yet" while the slot held a name);
 *     an older analysis copy only when the case holds nothing; a removal wins over every copy; "not sure" brings no copy back;
 *     a case file that is not loaded gives only the older copy. The AI label holds no name text.
 *  2. The old reader is gone: nothing in app/, src/ or scripts/ still defines or calls the function the owner replaced
 *     (an empty search), and the saved-case reader (otherPartyOfMaster) answers from the owner.
 *  3. The screens that show the other party read the owner (otherPartyOf) and mark what they render with data-fact="otherParty".
 *  4. THE GUARD: a file that reads the parties record for the other party's names by itself (partyNames(...).others, or a list
 *     filtered by side "other") must be the owner or be DECLARED below, with why. A file not declared fails as a new copy; a
 *     declared file that no longer does it fails as stale; the places table's OWN-WAY count may only shrink (OWN_WAY_CEILING).
 *     It prints "OWN-WAY PLACES: N of M" counted from the places list's table; a separate reviewer re-runs the search.
 *  5. The question that asks for the other party's kind and name is recognised as asking it (factsOfQuestion.ts), so the
 *     person is never asked what the case holds (owner's Chrome run, story 1: "individual contractor or a company, and what
 *     name appears on it?" after the story named the contractor).
 *  6. The story's name, not yet confirmed: one suggestion on every page, from the one owner (otherPartySuggestion.ts).
 *  7. The someone else is never the other side (site owner, 16 Dec 2026): the one suing the person ("I'm being sued by
 *     NAME", "NAME is suing me") is offered, and told to the AI as the other side, before any business the story names; a
 *     name saved or read as the own claim's someone else is never offered as a plaintiff or defendant (T2's page 1
 *     offered its concrete supplier as Plaintiff 1).
 *
 * Failure it exists to catch: the same fact kept in many places that disagree (the 4 Dec 2026 list: 96 places, 10
 * disagreements; page 2 "Other party: not shown", the case page "Your ex", a question asking for a name already held).
 *
 * Run: npm run test:other-party-one-owner
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { otherPartyOf, otherPartyAiLabel, OTHER_PARTY_AI_LABEL, OTHER_PARTY_LABEL } from "../../src/lib/case-system/caseFile/otherParty";
import { otherPartyForAi, CARRIES as AI_CARRIES } from "../../src/lib/case-system/caseFile/aiContext/otherParty";
import { otherPartyOfMaster } from "../../src/lib/case-system/caseFile/caseFileOfMaster";
import { factOfAskedText } from "../../src/lib/case-system/caseFile/factsOfQuestion";
import { nameBoxesOfOffer, readParties, withOfferAccepted, withOfferDeclined, withOfferUnsure, type Party } from "../../src/lib/case-system/parties/parties";
import { namedOtherParty, otherPartySuggestionOf, partiesRecordOf, partiesToConfirmOf, storyPartyOffersOf } from "../../src/lib/case-system/parties/otherPartySuggestion";
import { offeredOtherParty } from "../../src/lib/case-system/caseFile/storyOffers";
import { otherSideIn } from "../../src/lib/case-system/caseFile/storyFacts";
import { storyNames } from "../../src/lib/security/requestNames";
import { OWN_CLAIM_PARTY_ID, ownClaimChoice } from "../../src/lib/case-system/forms/maps/form10A";
import { caseFileOf } from "../../src/lib/case-system/caseFile/caseFile";
import type { Slot } from "../../src/lib/case-system/caseFile/caseFile";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};
const read = (file: string) => fs.readFileSync(file, "utf8");

// 1. The owner.
const party = (id: string, side: "yours" | "other", details: Party["details"], extra: Partial<Party> = {}): Party => ({ id, side, details, unsure: [], ...extra });
const list: Party[] = [
  party("a", "yours", { fullName: "Test Plaintiff" }, { you: true }),
  party("b", "other", { companyName: "Circle K Convenience Stores Ltd." }, { kind: "company" }),
  party("c", "other", { firstName: "Test", lastName: "Manager" }, { kind: "person" }),
];
const slot = (state: Slot["state"], value?: string, removed = false): Slot => ({ state, value, confirmed: state === "answered", ...(removed ? { removed: true as const } : {}) });
const file = (parties: Party[], recorded: boolean, otherParty: Slot) => ({ parties: { list: parties, recorded }, otherParty });

const both = otherPartyOf(file(list, true, slot("answered", "Circle K Convenience Stores Ltd.")));
check("every other party, each its own name, in order", JSON.stringify(both.names) === JSON.stringify(["Circle K Convenience Stores Ltd.", "Test Manager"]) && both.words === "Circle K Convenience Stores Ltd.; Test Manager", JSON.stringify(both));
check("each carries its kind when the person said", both.parties[0].kind === "company" && both.parties[1].kind === "person", JSON.stringify(both.parties));
check("the record is the source and the label is the owner's", both.source === "record" && both.label === OTHER_PARTY_LABEL && both.held);
check("the person's own party is never the other party", !both.names.includes("Test Plaintiff"));

const fromSlot = otherPartyOf(file([], false, slot("answered", "Sam Testlender")));
check("the slot names the other party when the record names no one (page 2 said \"Not known yet\")", fromSlot.words === "Sam Testlender" && fromSlot.source === "slot" && fromSlot.held, JSON.stringify(fromSlot));
const recordNoOther = otherPartyOf(file([list[0]], true, slot("answered", "Sam Testlender")));
check("a record with only the person's own party falls to the slot", recordNoOther.words === "Sam Testlender");

check("an older analysis copy is read only when nothing else is held", otherPartyOf(file([], false, slot("not-asked")), "Old Name").words === "Old Name" && otherPartyOf(file([], false, slot("not-asked")), "Old Name").source === "older-copy");
check("the case's own answer beats an older copy", otherPartyOf(file([], false, slot("answered", "New Name")), "Old Name").words === "New Name");
check("a removal wins over the record, the slot and every older copy", !otherPartyOf(file(list, true, slot("answered", "X", true)), "Old Name").held);
check("\"not sure\" brings no older copy back", !otherPartyOf(file([], false, slot("unsure")), "Old Name").held);
check("no case file loaded: only the older copy can say", otherPartyOf(null, "Old Name").words === "Old Name" && !otherPartyOf(null).held && !otherPartyOf(undefined, "  ").held);
check("nothing held says nothing, with the label still the owner's", !otherPartyOf(file([], false, slot("not-asked"))).held && otherPartyOf(file([], false, slot("not-asked"))).words === "" && otherPartyOf(file([], false, slot("not-asked"))).label === OTHER_PARTY_LABEL);

check("the AI label holds no name text", !/Circle K|Manager|Sam|Testlender/.test(both.aiLabel) && both.aiLabel === `${OTHER_PARTY_AI_LABEL}, [other party 2]` && otherPartyAiLabel(1) === OTHER_PARTY_AI_LABEL && otherPartyAiLabel(0) === "", both.aiLabel);
const nameLabels = read("src/lib/case-system/privacy/nameLabels.ts");
check("the AI label is the one privacy/nameLabels.ts puts on the first other party", nameLabels.includes(OTHER_PARTY_AI_LABEL) || nameLabels.includes("[the other party]"));

// 2. The old reader is gone; the saved-case reader answers from the owner.
const OLD_NAME = "other" + "SideWords";
const filesIn = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  if (["node_modules", ".next", ".git"].includes(entry.name)) return [];
  const full = path.join(dir, entry.name);
  return entry.isDirectory() ? filesIn(full) : /\.(ts|tsx|mjs)$/.test(entry.name) ? [full.replace(/\\/g, "/")] : [];
});
const siteAndScripts = ["app", "src", "scripts"].flatMap(filesIn);
const stillUsingOld = siteAndScripts.filter((f) => read(f).includes(OLD_NAME));
check(`the function the owner replaced is gone (empty search for ${OLD_NAME} in app/, src/, scripts/)`, stillUsingOld.length === 0, stillUsingOld.join(", "));
const master = { intakeData: { courtPath: "small-claims", otherParty: "Older Copy" } };
check("the saved-case reader answers from the owner (an older copy only when nothing is held)", otherPartyOfMaster(master, "small-claims") === "Older Copy");

// 3. The screens read the owner and mark what they render. The Case file tab prints the case page's own lines
// (CaseFactsPanel printed; D2, round of 15 Dec 2026), so it reads and marks the other party through CaseFilePanel.
check("the Case file tab prints the case page's other party (CaseFactsPanel printed) and draws none of its own", /<CaseFactsPanel printed \/>/.test(read("app/cases/[id]/case-file/page.tsx")) && !/otherPartyOf\(|data-party-name/.test(read("app/cases/[id]/case-file/page.tsx")));
const SCREENS: [string, boolean][] = [
  ["app/builder/_flow/CaseTogether.tsx", true], ["app/cases/_components/CaseFilePanel.tsx", true],
  ["app/builder/_components/IntelligenceOverviewPanel.tsx", true], ["app/api/workspace/exhibit-book/route.ts", false], ["app/_components/IntakeReviewPanel.tsx", false],
];
for (const [screen, marks] of SCREENS) {
  const text = read(screen);
  check(`${screen} reads the owner (otherPartyOf, or its saved-case or intake reader)`, /\botherPartyOf\(|\botherPartyHeldOf(?:Master|Intake)\(/.test(text));
  if (marks) check(`${screen} marks the other party it renders with data-fact`, /data-fact=(?:"otherParty"|\{label === "Parties recorded" \? "otherParty")/.test(text) || (screen.endsWith("CaseFilePanel.tsx") && text.includes("data-fact={group.join")));
}
// The case file's line names live in copy/factLabels.ts (Part 1.7), the table the Change dialog reads through factLabel.
check("the Change dialog's label and the review's label are the owner's", read("src/lib/case-system/copy/factLabels.ts").includes("otherParty: OTHER_PARTY_LABEL") && read("app/_components/ChangeAnswer.tsx").includes("factLabel(fact,") && read("src/lib/case-system/intakeReview.ts").includes("otherParty: OTHER_PARTY_LABEL"));

function otherPartyForAiNoName(): boolean {
  const out = otherPartyForAi(file(list, true, slot("answered", "Circle K Convenience Stores Ltd.")) as never);
  return AI_CARRIES === true && out.count === 2 && out.labels.join("|") === "[the other party]|[other party 2]" && !JSON.stringify(out).match(/Circle K|Manager/);
}
// 4. THE GUARD: who still reads the parties record's other side by itself.
//    A file counts when it takes the names from the record (partyNames(...).others or a list filtered by side "other").
const OWNER = "src/lib/case-system/caseFile/otherParty.ts";
const OWN_READ = /partyNames\((?:[^()]|\([^()]*\))*\)\.others|partiesByRole\(|side [!=]== "other"/;
const DECLARED: Record<string, string> = {
  "src/lib/case-system/parties/parties.ts": "the record's own module: partyName, partyNames, partiesByRole (the owner builds on them)",
  "src/lib/case-system/caseFile/caseFile.ts": "builds the case file's slot and held names from the record (the owner's source)",
  "src/lib/case-system/forms/formContext.ts": "the filled forms' parties, by role and kind (Job 6: forms)",
  "src/lib/security/requestNames.ts": "the AI's name reader: labels every name in the record (the privacy owner)",
  "app/_components/PartiesStep.tsx": "the Parties step: where the record is asked and changed",
  "app/_components/caseWrite.ts": "the record's one writer",
};
const readers = siteAndScripts.filter((f) => (f.startsWith("app/") || f.startsWith("src/")) && f !== OWNER && OWN_READ.test(read(f)));
const newCopies = readers.filter((f) => !(f in DECLARED));
check("no file outside the owner and the declared list reads the record's other-party names by itself (a new copy fails)", newCopies.length === 0, newCopies.join(", "));
const stale = Object.keys(DECLARED).filter((f) => !fs.existsSync(f) || !OWN_READ.test(read(f)));
check("every declared file still does (a declared file that stopped is removed from the list, never left)", stale.length === 0, stale.join(", "));
const moved = SCREENS.map(([f]) => f).filter((f) => readers.includes(f));
check("none of the screens moved to the owner reads the record's names itself", moved.length === 0, moved.join(", "));

// Part 2 (7 Dec 2026): the readers moved to the owner, and Form 10A's Defendant boxes read it.
for (const [file, needle] of [["src/lib/case-system/forms/formContext.ts", "otherPartyOf(file)"], ["src/lib/case-system/forms/maps/form10A.ts", "otherPartyOf(ctx.file)"], ["src/lib/case-system/parties/partiesHeld.ts", "otherPartyOf(file)"], ["src/lib/case-system/caseFile/caseTitleOf.ts", "otherPartyOf("], ["src/lib/case-system/caseReview/caseReview.ts", "otherPartyOfMaster("], ["src/lib/case-system/drafts/startingDocumentDraft.ts", "otherPartyHeldOfIntake(intake"]] as const) {
  check(`${file} reads the owner`, read(file).includes(needle));
}
check("Form 10A's Defendant boxes are no longer blank by default (they read the other party)", !read("src/lib/case-system/forms/maps/form10A.ts").includes("], againstWhomBox),"));
check("the AI context builder carries the other party as labels (never the name text)", otherPartyForAiNoName());

// R4 (reviewer of #691): an AI-read name is a suggestion until the person confirms it once. A court-choice click, or no click at all, never writes the
// reading's other party as an ANSWER (home.otherParty) on the Small Claims pages, where the card hides the reading's facts.
{
  const gate = read("app/_components/HomeLocationGate.tsx");
  check("R4: no Small Claims page calls goToIntake with the reading accepted (no click)", !gate.includes("goToIntake(path, answers, true)"));
  check("R4: a court-choice click accepts the reading's name only off Small Claims (the card shows it there)", gate.includes('key.startsWith("understanding:") && chosenPath !== "small-claims"'));
  check("R4: the Small Claims card hides the reading's facts, so a name it holds is never shown as accepted", read("app/_components/CaseUnderstandingCard.tsx").includes('chosenPath !== "small-claims"'));
}
// An older saved case: only an analysis copy names the other party. The owner reads it through the master, and a removal beats it.
{
  const old = { intakeData: { courtPath: "small-claims", otherParty: "Older Copy" } };
  check("an older case's analysis copy reaches the owner through the master", otherPartyOfMaster(old, "small-claims") === "Older Copy");
  const oldest = { otherPartyName: "Oldest Copy", intakeData: { courtPath: "small-claims" } };
  check("an older master's own otherPartyName is one of the owner's older copies", otherPartyOfMaster(oldest, "small-claims") === "Oldest Copy");
}

// The places table, counted.
// The part-2 table, re-applied on main on 8 Dec 2026 as fix/other-party-part-3 (#691's branch was stacked on #679's).
const placesPath = fs.existsSync("docs/status/places/fix-other-party-part-3.md") ? "docs/status/places/fix-other-party-part-3.md" : "docs/status/places/fix-other-party-one-owner.md";
const rows = [...read(placesPath).matchAll(/^\| (\d+) \| ([^|]+?) \| /gm)].map((m) => ({ n: Number(m[1]), state: m[2].trim() }));
const ownWay = rows.filter((r) => r.state === "OWN-WAY").length;
const OWN_WAY_CEILING = 19; // shrink-only: lower it when a place moves; the number below is what the table holds.
const r6 = rows.filter((row) => row.state.startsWith("R6")).length;
console.log(`OWN-WAY PLACES: ${ownWay} of ${rows.length} (R6 reasons for a reviewer to accept: ${r6})`);
check("the places table lists every one of the 99 places once", rows.length === 99 && new Set(rows.map((r) => r.n)).size === 99);
check(`the own-way count may only shrink (ceiling ${OWN_WAY_CEILING}); lower the ceiling when it drops`, ownWay <= OWN_WAY_CEILING && ownWay === OWN_WAY_CEILING, `table holds ${ownWay}`);
let behind = "";
try { behind = execFileSync("git", ["show", `origin/main:${placesPath}`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); } catch { /* the list is new on this branch */ }
if (behind) { const was = [...behind.matchAll(/^\| \d+ \| OWN-WAY \| /gm)].length; check(`the own-way count is not above origin/main's (${was})`, ownWay <= was); }

// 5. The question that asks the other party's kind and name.
const QUESTIONS = ["Was your agreement with an individual contractor or a company, and what name appears on it?", "What company name appears on the agreement, invoices, and payment recipient details, and do you have those records?", "Who is the other side?"];
check("a question asking the other party's kind and name is recognised as asking the other party", QUESTIONS.every((q) => factOfAskedText(q) === "otherParty"), QUESTIONS.map((q) => String(factOfAskedText(q))).join(", "));
check("a question about the person's own side is not", factOfAskedText("Are you an individual or a company?") !== "otherParty", String(factOfAskedText("Are you an individual or a company?")));

// 6. THE STORY'S NAME, NOT YET CONFIRMED (site owner, 8 Dec 2026, decision 2; places list fix-other-party-suggestion.md): one
// suggestion on page 2, the case page and the Forms page, from one owner (parties/otherPartySuggestion.ts); a choice there is the
// Parties step's own change to the parties record (parties.ts withOffer*), so one confirmation is read everywhere; a suggestion
// is never a held name, so no form box fills from it. Live run 48076228529: stories 8 and 8b (stop-and-review) said "Not known
// yet" on page 2 and nothing on the case page and the Forms page.
{
  // Story 8 of the acceptance journeys (docs/acceptance/small-claims-journeys.md), word for word.
  const STORY = "My neighbour Jordan Testfield borrowed $4,000 from me on March 3, 2026 and promised to pay it back by June 1, 2026. He has not paid anything. I texted him twice asking for the money and he stopped answering.";
  const fileOf = (parties?: unknown) => caseFileOf({ version: 1, flowId: "suggest", courtPath: "small-claims", revision: "suggest", sections: { story: { text: STORY }, ...(parties ? { caseFile: { parties } } : {}) } } as never);
  const plain = fileOf();
  const offer = otherPartySuggestionOf(plain, undefined, false);
  check("6. the story's name is suggested while none is confirmed", offer?.value === "Jordan Testfield", JSON.stringify(offer));
  check("6. a suggestion is never a held name: otherPartyOf (every form box) holds none", !otherPartyOf(plain).held);
  const sections = (record: unknown) => ({ story: { text: STORY }, caseFile: { parties: record } });
  const accepted = offer ? withOfferAccepted(partiesRecordOf(plain, undefined), offer, () => "p-test") : null;
  const afterYes = fileOf(accepted);
  check("6. Yes is the Parties step's change: the name is held and no longer suggested", otherPartyOf(afterYes).words === "Jordan Testfield" && otherPartySuggestionOf(afterYes, sections(accepted), false) === null, otherPartyOf(afterYes).words);
  // Round of 18 Dec 2026, E1: "the defendant shows 'A person (from your story)' with Change". The kind a story offer brings
  // with its Yes is kept as the story's (Party.kindFrom), so the Parties step shows it with Change; one the person typed
  // elsewhere is not the story's; the record keeps it through a save and a read.
  const acceptedOther = accepted?.list.find((party) => party.side === "other");
  check("6. the kind a story name brings with its Yes is the story's (kindFrom)", Boolean(offer?.kind) && acceptedOther?.kind === offer?.kind && acceptedOther?.kindFrom === "story", JSON.stringify(acceptedOther));
  const fromAnswer = offer ? withOfferAccepted(partiesRecordOf(plain, undefined), { ...offer, from: "answer" }, () => "p-test").list.find((party) => party.side === "other") : undefined;
  check("6. a kind from an answer typed elsewhere is not the story's", Boolean(fromAnswer?.kind) && fromAnswer?.kindFrom === undefined, JSON.stringify(fromAnswer));
  const reread = readParties(JSON.parse(JSON.stringify(accepted)));
  check("6. the record keeps the kind's source through a save and a read, and refuses any other source", reread?.list.find((party) => party.side === "other")?.kindFrom === "story" && readParties({ ...accepted, list: accepted!.list.map((party) => ({ ...party, kindFrom: "guess" })) }) === null);
  const step = fs.readFileSync(path.join(process.cwd(), "app/_components/PartiesStep.tsx"), "utf8");
  check("6. the Parties step shows a kind from the story with Change, and the person's own choice clears its source", /party\.kindFrom === "story"/.test(step) && /data-testid="parties-kind-from-story"/.test(step) && /kindFrom: fromStory \? "story" : undefined/.test(step) && /setKind\(firstOther\.id, kindRead\.kind, true\)/.test(step) && !/setKind\(party\.id, "(?:person|company)", true\)/.test(step));
  // Round of 18 Dec 2026, E1: "'No, that's not right' on a suggested name opens it filled for editing (T2's Stoneline name
  // vanished)". The boxes a declined name opens with, and the step: No fills them as drafts, never saved unless changed.
  const boxesOf = (detail: string, value: string, kind?: "person" | "company") => JSON.stringify(nameBoxesOfOffer({ ...offer!, detail: detail as never, value, kind }));
  check("6. No on a suggested name: its boxes open filled (a company's name whole, a person's split, the last word the last name)",
    boxesOf("companyName", "Stoneline Concrete Ltd.", "company") === JSON.stringify({ companyName: "Stoneline Concrete Ltd." })
    && boxesOf("fullName", "Jordan Pell", "person") === JSON.stringify({ firstName: "Jordan", lastName: "Pell" })
    && boxesOf("fullName", "Mary Ann Testfield", "person") === JSON.stringify({ firstName: "Mary Ann", lastName: "Testfield" })
    && boxesOf("fullName", "Alex", "person") === JSON.stringify({ firstName: "Alex" })
    && boxesOf("fullName", "Testgoods Inc.") === JSON.stringify({ companyName: "Testgoods Inc." })
    && boxesOf("street", "88 Barton Street East") === "{}", boxesOf("fullName", "Jordan Pell", "person"));
  check("6. the Parties step's No fills the boxes as drafts and leaves an unchanged one unsaved", /const declineOffer = \(offer: PartyOffer\) => \{/.test(step) && /nameBoxesOfOffer\(offer(?:, [\w.?]+)?\)/.test(step) && /setDrafts\(\(current\) => \(\{ \.\.\.current, \.\.\.filled \}\)\)/.test(step)
    && /if \(declinedNames\[key\] !== undefined && typed === declinedNames\[key\]\.trim\(\)\) return;/.test(step) && /withOfferDeclined\(current, offer\)/.test(step));
  const declined = offer ? withOfferDeclined(partiesRecordOf(plain, undefined), offer) : null;
  check("6. No: never suggested again, and nothing is held", otherPartySuggestionOf(fileOf(declined), sections(declined), false) === null && !otherPartyOf(fileOf(declined)).held);
  const unsure = offer ? withOfferUnsure(partiesRecordOf(plain, undefined), offer) : null;
  check("6. Not sure: never suggested again", otherPartySuggestionOf(fileOf(unsure), sections(unsure), false) === null);
  check("6. self-test: with no name in the story, nothing is suggested", otherPartySuggestionOf(caseFileOf({ version: 1, flowId: "none", courtPath: "small-claims", revision: "none", sections: { story: { text: "I paid a deposit and the work was never done." } } } as never), undefined, false) === null);
  const code = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8").split("\n").filter((line) => !/^\s*(\*|\/\/|\/\*\*|\{\/\*)/.test(line)).join("\n");
  // Page 2 shows the name inside its one confirmation (T4 items 2 and 3, 20 Dec 2026): read through usePartiesToConfirm,
  // whose offers are the one owner's (storyPartyOffersOf), and the same name the case page suggests.
  check("6. page 2, the case page and the Forms page draw the one suggestion", /useOtherPartySuggestion\(/.test(code("app/cases/_components/CaseFilePanel.tsx")) && /<OtherPartySuggestion offer=\{suggested\} \/>/.test(code("app/cases/_components/CaseFilePanel.tsx"))
    && /usePartiesToConfirm\(record\)/.test(code("app/builder/_flow/CaseTogether.tsx")) && !/useOtherPartySuggestion\(|otherPartySuggestionOf\(/.test(code("app/builder/_flow/CaseTogether.tsx")));
  const pageTwoName = partiesToConfirmOf(plain, undefined, false).offers.find((item) => item.party.startsWith("other") && ["fullName", "companyName"].includes(item.detail));
  check("6. page 2 offers the same name the case page suggests", Boolean(offer) && pageTwoName?.value === offer?.value, `${pageTwoName?.value} | ${offer?.value}`);
  // Since 14 Dec 2026 through storyPartyOffersOf, the one owner of the step's offers, which reads namedOtherParty.
  check("6. the Parties step reads the same name and makes the same changes", /storyPartyOffersOf\(file,/.test(code("app/_components/PartiesStep.tsx")) && /export function storyPartyOffersOf[\s\S]*?namedOtherParty\(file,/.test(code("src/lib/case-system/parties/otherPartySuggestion.ts")) && /withOfferAccepted\(current, offer, newId\)/.test(code("app/_components/PartiesStep.tsx")) && !/offeredOtherParty\(/.test(code("app/_components/PartiesStep.tsx")));
  // The control also draws the address since 14 Dec 2026 (item 2), tagged as a detail of the party, never as the name.
  check("6. the suggested name is tagged as the other party shown, and marked as the name alone", /whatAttrs=\{[^\n]*\{ "data-fact": "otherParty", "data-suggested": "yes", "data-party-name": "" \}/.test(code("app/_components/OtherPartySuggestion.tsx")) && !/"data-fact": "otherPartyAddress"/.test(code("app/_components/OtherPartySuggestion.tsx")));
  // The cross-page check reads the name from its own marked element (owner, 15 Dec 2026): every page that shows a held name marks it.
  check("6. every page that shows the held name marks the name alone (data-party-name)", ["app/builder/_flow/CaseTogether.tsx", "app/cases/_components/CaseFilePanel.tsx", "app/builder/_components/IntelligenceOverviewPanel.tsx"].every((file) => /"data-fact"?[:=]\s*"otherParty"[^\n]*data-party-name|data-fact="otherParty" data-party-name=""/.test(code(file))));
}

// 7. THE SOMEONE ELSE IS NEVER THE OTHER SIDE (site owner, 16 Dec 2026; places list docs/status/places/fix-story-party-roles.md).
// T2's page 1 offered "TEST Stoneline Concrete Ltd." as Plaintiff 1: no reader knew "I'm being sued by NAME", so the first
// business the story named, the concrete supplier, won. A party named only as someone else (the own claim's, saved on page 1
// or read from the story) is never offered as a plaintiff or defendant; the one suing them is.
{
  const STORIES: [string, string, string][] = [
    // [story, the one suing them, the someone else]
    ["I'm being sued by TEST Grace Holt for $12,000 for a patio my company TEST Ruiz Landscaping built at her house in London. We finished the work in July and she paid the deposit by e-transfer. She says the patio cracked. The concrete came from TEST Stoneline Concrete Ltd. and their warranty letter says the mix was guaranteed. What do I do now?", "Grace Holt", "Stoneline"],
    ["I'm being sued by Grace Whitfield for $12,000 for a patio my company Ruiz Landscaping built at her house in London. The concrete came from Stoneline Concrete Ltd. and their warranty letter says the mix was guaranteed.", "Grace Whitfield", "Stoneline"],
    ["I run a small landscaping business, Ruiz Landscaping, it's just me. Grace Whitfield is suing me for $12,000 saying the patio I built in London cracked. The gravel base and the concrete were done by my subcontractor Stoneline Concrete Ltd., who gave a two year warranty on their work. I think if anyone owes her it's Stoneline, not me.", "Grace Whitfield", "Stoneline"],
    ["I got sued by Pat Testclient over a kitchen I renovated. The cabinets came from Testcabinet Supply Inc. and they were the wrong size.", "Pat Testclient", "Testcabinet"],
  ];
  for (const [story, suing, someoneElse] of STORIES) {
    const sc = offeredOtherParty(story, [], { court: "small-claims" });
    const side = otherSideIn(story);
    check(`7. "${story.slice(0, 40)}...": the other side offered is the one suing (${suing}), never ${someoneElse}`, sc?.value === suing && side?.value === suing && !`${sc?.value} ${side?.value}`.includes(someoneElse), JSON.stringify({ sc, side }));
    const words = storyNames(story);
    check(`7. "${story.slice(0, 40)}...": the AI is told ${suing} is the other side, never ${someoneElse}`, words[0] === suing && !words.some((name) => name.includes(someoneElse)), JSON.stringify(words));
  }
  check("7. self-test: a business the story names as suing them is still the other side", offeredOtherParty("I'm being sued by Testgoods Ltd. for $3,000 for a sofa I returned.", [], { court: "small-claims" })?.value.startsWith("Testgoods Ltd") === true, JSON.stringify(offeredOtherParty("I'm being sued by Testgoods Ltd. for $3,000 for a sofa I returned.", [], { court: "small-claims" })));
  check("7. self-test: a claimant's business is unchanged", offeredOtherParty("I bought a used car from Testmotors Ltd. and the transmission failed a week later.", [], { court: "small-claims" })?.value === "Testmotors Ltd.");
  // Held: the someone else saved on page 1, the story naming no one else, is never offered as the other side.
  const SUPPLIER_ONLY = "I built a patio and the client says it cracked. The concrete came from Testcrete Concrete Ltd. and their warranty letter says the mix was guaranteed.";
  const supplierFile = (answers: Record<string, string>) => caseFileOf({ version: 1, flowId: "someone-else", courtPath: "small-claims", revision: "r", sections: { story: { text: SUPPLIER_ONLY }, builder: { initialAnswers: { defendantsClaim: "Yes", "sc-own-claim-against": ownClaimChoice("someone-else"), ...answers } } } } as never);
  check("7. self-test: with nothing saved, the story's only business is offered (the reader alone cannot tell)", namedOtherParty(supplierFile({}), undefined, false, "small-claims")?.value === "Testcrete Concrete Ltd.", JSON.stringify(namedOtherParty(supplierFile({}), undefined, false, "small-claims")));
  const saved = supplierFile({ [`${OWN_CLAIM_PARTY_ID}kind`]: "company", [`${OWN_CLAIM_PARTY_ID}companyName`]: "Testcrete Concrete Ltd." });
  check("7. the someone else saved on page 1 is never offered as the other side", namedOtherParty(saved, undefined, false, "small-claims") === null && otherPartySuggestionOf(saved, undefined, false) === null && !storyPartyOffersOf(saved, undefined, false).some((offer) => offer.party.startsWith("other") && offer.value.includes("Testcrete")), JSON.stringify(storyPartyOffersOf(saved, undefined, false)));
  // Read: the checked reading names the supplier as the own claim's someone else, and (confused) as the other side too.
  const QUOTE = "The concrete came from Testcrete Concrete Ltd. and their warranty letter says the mix was guaranteed.";
  const read = (stated: unknown[]) => ({ story: { text: SUPPLIER_ONLY }, situation: { record: { where: "served", papers: "small-claims-7A", court: "small-claims", courtFrom: "papers" } }, home: { readFrom: SUPPLIER_ONLY, understood: { understanding: { stated, kinds: [] } } }, builder: { initialAnswers: { defendantsClaim: "Yes" } } });
  const both = read([{ fact: "otherParty", value: "Testcrete Concrete Ltd.", quote: QUOTE }, { fact: "ownClaimParty", value: "Testcrete Concrete Ltd.", quote: QUOTE }]);
  const bothFile = caseFileOf({ version: 1, flowId: "someone-else-read", courtPath: "small-claims", revision: "r", sections: both } as never);
  check("7. the someone else the reading names is never offered as the other side", namedOtherParty(bothFile, both, true, "small-claims") === null && !storyPartyOffersOf(bothFile, both, true).some((offer) => offer.party.startsWith("other") && offer.value.includes("Testcrete")), JSON.stringify(namedOtherParty(bothFile, both, true, "small-claims")));
}

console.log(failures ? `\n${failures} check(s) failed.` : "\nAll other-party one-owner checks passed.");
process.exit(failures ? 1 : 0);
