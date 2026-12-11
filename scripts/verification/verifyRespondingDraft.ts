/**
 * The side responding to a case is offered a draft of its response -- Defence
 * (Small Claims Form 9A), Statement of Defence (civil Form 18A), Answer
 * (family Form 10) -- built only from its own answers.
 *
 * WHY (2026-10-06). The site drafted only the document that starts a case;
 * a defendant or respondent, who has the shorter clock, got nothing.
 *
 * WHAT IT CATCHES:
 *   - a form number that is not the responding form in the sourced form
 *     summaries (formSummaries.json);
 *   - a line that is not the person's own answer or a plain label (an
 *     invented fact, or wording that judges the case);
 *   - the draft offered to the side that started the case, or not offered
 *     where the starting document is;
 *   - a draft kind the drafts store would refuse.
 *
 * COSTS NOTHING: pure functions and source reads.
 *
 * Run: npm run test:responding-draft
 */

import { readFileSync } from "node:fs";
import path from "node:path";

import { respondingDocumentDraft, respondingDocumentTitle } from "../../src/lib/case-system/drafts/respondingDocumentDraft";
import { startingDocumentDraft } from "../../src/lib/case-system/drafts/startingDocumentDraft";
import { DRAFT_KIND_LABELS } from "../../src/lib/case-system/drafts/caseDrafts";

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) console.log(`  ok    ${name}`);
  else {
    failures += 1;
    console.log(`  FAIL  ${name}${detail ? `\n        ${detail}` : ""}`);
  }
}

const read = (file: string) => readFileSync(path.join(process.cwd(), file), "utf8");
// Each entry is { summary, details? } (site owner, 11 Dec 2026): the summary is the sentence checked here.
const summaries = Object.fromEntries(Object.entries(JSON.parse(read("src/lib/content-library/forms/formSummaries.json")) as Record<string, Record<string, { summary: string }>>).map(([court, byNumber]) => [court, Object.fromEntries(Object.entries(byNumber).map(([number, entry]) => [number, entry.summary]))])) as Record<string, Record<string, string>>;

const FORM: Record<string, { number: string; describes: RegExp }> = {
  "small-claims": { number: "9A", describes: /defendant uses to dispute/i },
  civil: { number: "18A", describes: /statement of defence/i },
  family: { number: "10", describes: /answer/i },
};
for (const [court, form] of Object.entries(FORM)) {
  const title = respondingDocumentTitle(court) ?? "";
  check(`${court}: the title names Form ${form.number}`, title.includes(`(Form ${form.number})`), title);
  check(`${court}: the sourced summary says Form ${form.number} is the response`, form.describes.test(summaries[court]?.[form.number] ?? ""), summaries[court]?.[form.number]);
}

const intake = {
  yourName: "Sam Example",
  otherParty: "Rapid Tow Ltd.",
  facts: "The car was already damaged when I bought it.",
  timeline: "Served on September 20, 2026.",
  evidence: "The bill of sale and photos.",
  goal: "I want the claim dismissed.",
  extra: { defenceResponse: "I agree I bought the car. I disagree that I owe $4,000." },
};
const draft = respondingDocumentDraft("small-claims", intake, new Date("2026-10-06T00:00:00Z"));
const body = (draft?.sections ?? []).map((section) => section.text).join("\n");
check("the person's own words are in the draft", ["Sam Example", "Rapid Tow Ltd.", "already damaged", "I disagree that I owe", "bill of sale", "dismissed"].every((words) => body.includes(words)), body);
check("nothing judges the case", !/strong|weak|likely|unlikely|you will (win|lose)|chance/i.test(JSON.stringify(draft)));
check("its kind is one the drafts store accepts", Boolean(draft && draft.kind in DRAFT_KIND_LABELS));
const empty = respondingDocumentDraft("family", {}, new Date());
check("what is not given says so, and nothing is invented", Boolean(empty) && (empty?.sections ?? []).every((section) => /Not entered|No .* entered/.test(section.text) || /Respondent \(you\): Not entered/.test(section.text)));
check("an unknown court gets no draft", respondingDocumentDraft("tribunal", intake, new Date()) === null);
// A case started on the Small Claims pages holds no saved intake: its Defence draft still opens (live run of #723, story 5:
// "Defence (Form 9A)" did nothing when pressed, the click stopped on the missing intake; rule (D)).
let noIntake: ReturnType<typeof respondingDocumentDraft> = null;
let thrown = "";
try { noIntake = respondingDocumentDraft("small-claims", undefined, new Date(), { you: "Sam Example", others: ["Rapid Tow Ltd."] }); } catch (error) { thrown = (error as Error).message; }
check("a case with no saved intake still gets its draft (nothing thrown)", !thrown && Boolean(noIntake) && (noIntake?.sections ?? []).some((section) => section.text.includes("Sam Example")), thrown);
// The starting document the same, in each court that has one.
const startingThrown: string[] = [];
for (const court of ["small-claims", "civil", "family"]) {
  try { startingDocumentDraft(court, undefined, new Date()); } catch (error) { startingThrown.push(`${court}: ${(error as Error).message}`); }
}
check("a case with no saved intake still gets its starting document (nothing thrown, every court)", startingThrown.length === 0, startingThrown.join("; "));
check("the drafts page never reads the saved intake's fields without a guard", !/\(master\.intakeData as RespondingDocumentIntake\)\./.test(read("app/cases/[id]/drafts/page.tsx")));

const page = read("app/builder/page.tsx");
// Asserts the property, not today's wording (CLAUDE.md section 5): every
// offer is behind the drafting switch, the pause, and the responding side --
// which may be folded into a named gate such as offerRespondingDraft.
const builderOffers = page.match(/COURT_DOCUMENT_DRAFTING_ENABLED && !FORM_COMPLETION_PAUSED && (\w+) && savedCaseId\(\) && respondingDocumentTitle/g) ?? [];
const builderGates = builderOffers.map((offer) => offer.match(/PAUSED && (\w+) &&/)?.[1] ?? "");
const gateIsResponding = (name: string) =>
  name === "respondingSide" || new RegExp(`const ${name} = respondingSide &&`).test(page);
check("the builder offers it only to the responding side", builderGates.length > 0 && builderGates.every(gateIsResponding));
const drafts = read("app/cases/[id]/drafts/page.tsx");
const draftsGate = drafts.match(/offerRespondingDocument =([^;]+);/)?.[1] ?? "";
check(
  "the Drafts tab offers it only to the responding side",
  ["COURT_DOCUMENT_DRAFTING_ENABLED", "!FORM_COMPLETION_PAUSED", "Boolean(respondingTitle)", "responding"].every((part) =>
    draftsGate.split("&&").map((term) => term.trim()).includes(part),
  ),
);

console.log(`\n${failures === 0 ? "All checks passed." : `${failures} check(s) FAILED.`}`);
if (failures) process.exitCode = 1;
