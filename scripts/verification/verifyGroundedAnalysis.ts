/**
 * The analysis cannot show a user a legal statement no verified source makes.
 *
 * WHAT IT PROTECTS. The AI analysis is live, and it used to write law from
 * the model's general knowledge with no sources and no check. Since
 * 2026-09-29 it is given a per-case pack of verified material (the confirmed
 * claim type's catalogue entries and the stage map's verbatim rule quotes and
 * deadlines) and verifyGroundedCognition gates everything it returns. This
 * suite feeds it deliberate hallucinations and asserts none survive:
 *
 *   - an invented citation id                         -> removed
 *   - a real id with words the source does not say    -> removed
 *   - a legal point dressed up as a plain fact        -> removed
 *   - a form suggestion with no source                -> removed
 *   - "what this evidence proves" with no source      -> replaced with neutral text
 *   - an invented claim element                       -> removed; the verified
 *                                                         catalogue elements shown
 *
 * and that correctly grounded statements DO survive, with the right official
 * link attached -- a gate that removed everything would pass the first half
 * and be useless, so the second half is what proves it is a gate.
 *
 * Runs the unit gate directly, then the same hallucinations end to end
 * through the real Small Claims path via the test seam
 * COURTSIMPLIFIED_TEST_PLANTED_COGNITION (ignored on Vercel and under
 * NODE_ENV=production). No network, no model, no database.
 *
 * Run: npm run test:grounded-analysis
 */

import { readFileSync } from "node:fs";
import path from "node:path";

import {
  buildSourcePack,
  hasLegalContent,
  libraryTypeById,
  periodNotInSource,
  verifyGroundedCognition,
} from "../../src/lib/case-system/intelligence/groundedCognition";
import { civilLibraryIdsForIssues } from "../../src/lib/case-system/orchestration/civilIntakeCanonicalAdapter";
import { familyLibraryIdsForIssues } from "../../src/lib/case-system/orchestration/familyIntakeCanonicalAdapter";
import { CLAIM_TYPES } from "../../src/lib/case-system/intake/claimTypes";
import { mayAskWords } from "../../src/lib/case-system/caseFile/factStatus";
import { emptyCaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { renderableProfiles } from "../../src/lib/case-system/claim-types/catalogue";
import { findStage } from "../../src/lib/case-system/stage-map/stageMap";
import { analyzeSmallClaimsWithBrain } from "../../src/lib/case-system/intelligence/smallClaimsIntelligenceEngine";
import { mapGuidedIntakeToSmallClaimsInput } from "./fixtures/guidedIntakeToSmallClaimsInput";
import { withSwitchStates } from "./switchStatesForTests";

const ROOT = path.resolve(import.meta.dirname, "..", "..");

let failures = 0;
function check(label: string, ok: boolean, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : ` -- ${detail}`}`);
  if (!ok) failures += 1;
}

const claimType = CLAIM_TYPES.find((item) => item.id === "sc-claim-unpaid-debt-services")!;
const pack = buildSourcePack({ stage: "already-started", side: "plaintiff", claimTypeId: claimType.id });

// ---- The pack
const deadline = pack.items.find((item) => item.id.startsWith("deadline:"));
const rule = pack.items.find((item) => item.id.startsWith("rule:"));
check("pack: includes the claim type's elements", claimType.plaintiffElements.every((el) => pack.byId.has(`element:${el.id}`)));
check("pack: includes the stage's verbatim rules", Boolean(rule), "no rule item");
check("pack: includes the stage's deadlines", Boolean(deadline), "no deadline item");
check("pack: every item has an official https link", pack.items.every((item) => /^https:\/\//.test(item.sourceUrl)));
check("pack: no stage items for a stage with no mapped positions", buildSourcePack({ stage: "not-sure", side: "plaintiff" }).items.length === 0);

// Connected 2026-09-30: the claim type's defences, and the authored claim-type
// profiles' notice deadlines, are in the pack. Asserted as properties of the
// data, not by id, so adding a defence or a profile never breaks this.
check(
  "pack: every defence the claim type lists is in it",
  claimType.applicableDefenceConceptIds.every((id) => pack.byId.has(`defence:${id}`)),
);
// Since the owner's item B2 (1 Jan 2027) a notice before suing joins the pack by the case file's checked facts
// (nextStepPractical.ts noticesOfFacts), never by the kind of claim: each notice the facts give brings its step's rules, verbatim, and
// no other notice's; a kind alone brings none. test:notice-step checks the three stories on every reader.
const fallPack = buildSourcePack({ stage: "starting-case", side: "plaintiff", claimTypeId: "sc-claim-slip-and-fall-occupier-liability" });
const iceFallPack = buildSourcePack({ stage: "starting-case", side: "plaintiff", claimTypeId: "sc-claim-slip-and-fall-occupier-liability", notices: { kinds: ["occupier"] } });
const claimBarring = renderableProfiles().flatMap((profile) => (profile.notices ?? []).filter((notice) => notice.claimBarring));
check("pack: the claim-barring profiles carry no notice list any more (the facts decide)", claimBarring.length === 0, String(claimBarring.length));
const snowIceRules = findStage("before-filing:notice-snow-ice-private")?.deadlines.filter((deadline) => deadline.rule.sourceId === "occupiers-liability-act").map((deadline) => deadline.rule.quote) ?? [];
check(
  "pack: a fall with the snow-and-ice notice in its facts has that notice's rule, verbatim; the kind alone has none",
  snowIceRules.length > 0 && snowIceRules.every((quote) => iceFallPack.items.some((item) => item.text.includes(quote))) && !snowIceRules.some((quote) => fallPack.items.some((item) => item.text.includes(quote))),
);
// Civil and family (2026-09-30): the library entries a user's issues point to
// join the pack, and Small Claims procedure does not.
const civilIds = civilLibraryIdsForIssues(["contract", "negligence", "charter"]);
const familyIds = familyLibraryIdsForIssues(["child-support", "parenting-time", "safety-concerns"], "we are getting a divorce");
check("civil: every mapped issue names a real library entry", civilIds.length > 0 && civilIds.every((id) => libraryTypeById(id)?.courtArea === "civil"));
check("family: every mapped issue names a real library entry", familyIds.length > 0 && familyIds.every((id) => libraryTypeById(id)?.courtArea === "family"));
check("family: the person's own mention of divorce offers the divorce entry", familyIds.includes("family-matter-divorce"));
const civilPack = buildSourcePack({ stage: "starting-case", side: "plaintiff", courtPath: "civil", extraClaimTypeIds: civilIds });
check("civil pack: carries the civil library's verified entries", civilIds.every((id) => libraryTypeById(id)!.plaintiffElements.every((el) => civilPack.byId.has(`element:${el.id}`))));
check("civil pack: carries no Small Claims procedure", !civilPack.items.some((item) => item.id.startsWith("rule:") || item.id.startsWith("deadline:")));
const familyPack = buildSourcePack({ stage: "starting-case", side: "plaintiff", courtPath: "family", extraClaimTypeIds: familyIds });
check("family pack: carries no Small Claims procedure", !familyPack.items.some((item) => item.id.startsWith("rule:") || item.id.startsWith("deadline:")));
check("family pack: every item has a checkable link", familyPack.items.length > 0 && familyPack.items.every((item) => /^https:\/\/|^docs\/sources\//.test(item.sourceUrl)));

check(
  "pack: a claim type with no related profile gets no notice items",
  !pack.items.some((item) => item.id.startsWith("notice:")),
);

const quoteOf = (text: string) => text.replace(/\s+/g, " ").trim().slice(0, 60);
const good = deadline!;
const goodQuote = quoteOf(good.text);
const element = claimType.plaintiffElements[0];

// ---- The gate, directly
const model = {
  claimClassifications: [
    {
      claimType: "debt",
      status: "detected",
      explanation: "You described doing the work and not being paid.",
      elements: [
        { elementKey: element.id, label: "anything", explanation: "You said you agreed the price by text.", missingFacts: ["A copy of those texts"] },
        { elementKey: "invented-element", label: "Proof of malice", explanation: "The plaintiff must prove malice under s. 12 of the Act." },
      ],
    },
  ],
  litigationRisks: [
    { title: "Invented rule", explanation: "Under Rule 99.99 the claim is barred.", sourceIds: ["rule:made-up:r. 99.99"], quote: "the claim is barred after two weeks" },
    { title: "Misquoted real source", explanation: "The deadline is 90 days.", sourceIds: [good.id], quote: "the deadline is ninety days from anything at all" },
    { title: "Grounded", explanation: "A time limit applies at this stage.", sourceIds: [good.id], quote: goodQuote },
  ],
  formRecommendations: [
    { formNumber: "99Z", title: "Form 99Z", reason: "Use this form." },
    { formNumber: "9A", title: "Grounded form", reason: "A time limit applies at this stage.", sourceIds: [good.id], quote: goodQuote },
  ],
  evidenceIssueLinks: [{ issueLabel: "Invoice", requiredProof: "This proves the debt under the Sale of Goods Act.", explanation: "You recorded an invoice." }],
  // C9 (23 Nov 2026): every AI-written question carries the fact it asks; one naming no fact is dropped.
  missingInformation: [
    { field: "x", question: "What are the exact dates of the agreement and the invoice?", reason: "You must serve within 6 months under the rules." },
    { field: "x", question: "What company name appears on the agreement, invoices, and payment recipient details, and do you have those records?", reason: "Recording it helps." },
    { field: "x", question: "What are the specific terms of the contract with the contractor?", reason: "Recording it helps." },
    // The one fixture question that was still dropped for naming no fact (smallClaimsFullSurvey.md): whether anything is filed.
    { field: "x", question: "Has the claim been officially filed with the court?", reason: "Recording it helps." },
    // A question about nothing the case file could ever hold (a synthetic one, never a real fact), so it must be dropped.
    { field: "x", question: "What is the zzqx-test colour of the contractor's van?", reason: "Recording it helps." },
  ],
  nextBestActions: [
    "File your Defence within 20 days of service.",
    "Gather the invoice and your texts in one place.",
    { text: "Watch the time limit that applies now.", sourceIds: [good.id], quote: goodQuote },
  ],
  systemWarnings: ["Anything."],
};

const { cognition, report } = verifyGroundedCognition(model as Record<string, unknown>, pack);
const out = JSON.stringify(cognition);

check("gate: an invented citation is removed", !out.includes("Invented rule"));
check("gate: a real citation with words the source does not say is removed", !out.includes("Misquoted real source"));
check("gate: a correctly grounded risk is kept", out.includes('"title":"Grounded"'));
check("gate: the kept risk carries its official link", (cognition.litigationRisks as { sourceUrl?: string }[])[0]?.sourceUrl === good.sourceUrl);
check("gate: a form with no source is removed", (cognition.formRecommendations as unknown[]).length === 0);
check(
  "gate: a statement keeps no period its own source does not state (20 days is not 30)",
  periodNotInSource("You have 30 days to respond.", "within 20 days of being served") === "30-day" &&
    periodNotInSource("You have twenty days.", "within 20 days of being served") === null &&
    periodNotInSource("Two years after the claim was discovered.", "the second anniversary of the day on which the claim was discovered") === null &&
    periodNotInSource("Three years after the claim was discovered.", "the second anniversary of the day on which the claim was discovered") === "3-year" &&
    periodNotInSource("You have a year to appeal.", "within 30 days after the order") === "1-year",
);
check("gate: forms come from the stage map, so even a form with a verified quote is removed (CLAUDE.md s. 2a)", !out.includes("Grounded form"));
check("gate: a legal next step with no source is removed", !out.includes("File your Defence within 20 days"));
check("gate: a practical next step with no law in it is kept", out.includes("Gather the invoice and your texts"));
check("gate: a grounded next step is kept with its link", JSON.stringify(cognition.nextBestActionSources).includes(good.sourceUrl));
check("gate: an invented claim element is removed", !out.includes("Proof of malice") && !out.includes("invented-element"));
check(
  "gate: a catalogue element is kept under the catalogue's own name and link",
  out.includes(JSON.stringify(element.name).slice(1, -1)) && out.includes(element.sourceUrl),
);
check(
  "gate: every catalogue element is shown even if the model left some out",
  claimType.plaintiffElements.every((el) => out.includes(`"elementKey":"${el.id}"`)),
);
check("gate: unsourced 'what this proves' is replaced", !out.includes("Sale of Goods Act"));
check("gate: a question is kept, its unsourced legal reason replaced", out.includes("What are the exact dates of the agreement and the invoice?") && !out.includes("serve within 6 months"));
// C9: every AI-written question that is kept carries its fact, so every page drops it once the case file holds that fact.
const kept = ((cognition as Record<string, unknown>).missingInformation as { question: string; fact?: string }[]) ?? [];
check("C9: every AI-written question kept carries a fact id", kept.length > 0 && kept.every((item) => typeof item.fact === "string" && item.fact.length > 0), JSON.stringify(kept));
check("C9: the AI's company-name question carries otherParty (Chrome check of #560, 3i)", kept.some((item) => item.fact === "otherParty" && /company name appears/.test(item.question)));
check("C9: an AI question naming no fact is dropped (a synthetic question no fact will ever name)", !out.includes("zzqx-test colour") && report.dropped.some((item) => /names no fact/.test(item.reason) && /zzqx-test colour/.test(JSON.stringify(item))));
// The terms question was dropped for naming no fact (it was useful): it now carries what was agreed (C9, 23 Nov 2026).
check("C9: the AI's \"Has the claim been officially filed with the court?\" is kept and carries filed (smallClaimsFullSurvey.md)", kept.some((item) => item.fact === "filed" && /officially filed/.test(item.question)), JSON.stringify(kept));
check("C9: the AI's terms question is kept and carries agreementTerms (\"the specific terms of the contract\")", kept.some((item) => item.fact === "agreementTerms" && /specific terms of the contract/.test(item.question)), JSON.stringify(kept));
{
  const held = { ...emptyCaseFile(), whenHappened: { state: "answered" as const, value: "2026-05-01", confirmed: true, source: { kind: "answer" as const, question: "held" } }, otherParty: { state: "answered" as const, value: "Fakebuild Test Contracting Inc.", confirmed: true, source: { kind: "answer" as const, question: "held" } }, filed: { state: "answered" as const, value: "yes", confirmed: true, source: { kind: "answer" as const, question: "held" } }, agreementTerms: { state: "answered" as const, value: "Redo the roof for $6,000 by June.", confirmed: true, source: { kind: "answer" as const, question: "depth-contractor-agreement" } } };
  check("C9: each kept AI question is dropped by the pages once the case file holds its fact", kept.every((item) => !mayAskWords(held, item.question, {}) && mayAskWords(emptyCaseFile(), item.question, {})), JSON.stringify(kept.map((item) => [item.fact, mayAskWords(held, item.question, {})])));
}
check("gate: the model's warnings are never passed on", (cognition.systemWarnings as unknown[]).length === 0);
check("gate: every removal is recorded with a reason", report.dropped.length >= 6 && report.dropped.every((item) => item.reason.length > 0));
check("detector: flags a plain-looking legal statement", hasLegalContent("You have 20 days to respond."));
check("detector: passes a plain fact", !hasLegalContent("You recorded an invoice and some text messages."));

// ---- End to end through the real Small Claims path
(async () => {
  process.env.COURTSIMPLIFIED_TEST_PLANTED_COGNITION = JSON.stringify({
    courtPath: "small-claims",
    province: "Ontario",
    stage: "already-started",
    confidence: "high",
    primaryClaimTypes: ["debt"],
    caseFileRecorded: ["An invoice is recorded."],
    caseFileNotRecorded: [],
    ...model,
  });
  delete process.env.VERCEL_ENV;

  const input = mapGuidedIntakeToSmallClaimsInput(
    {
      facts: { role: "plaintiff", amountClaimedText: "$2,400", evidenceText: "The invoice.", claimFiled: true },
      answeredIds: [],
      matchedClaimType: { claimTypeId: claimType.id, claimTypeName: claimType.name },
    } as never,
    { province: "Ontario", city: "Ottawa" },
    "I did ten hours of cleaning and was never paid the $2,400 we agreed. I filed my claim last week.",
  );
  // The model's wording is shown (the aiTextToUsers switch "everyone"), whatever the switch file says today: the gate is what is tested.
  const result = JSON.stringify(await withSwitchStates({ aiTextToUsers: "everyone" }, () => analyzeSmallClaimsWithBrain(input, { allowExternalCognition: true })));

  // THE PLANTED FIELD, NOT A WORD OVER THE WHOLE RESULT (owner, round 13, 6 Dec 2026). "Sale of Goods Act" as a bare string failed in CI
  // three times and passed on retry: the whole analysis can legitimately name that Act elsewhere (a sourced passage, the claim kind's
  // own text), and a string over the whole result cannot tell that from the planted unsourced claim. The property the check protects: the
  // model's unsourced "what this proves" sentence (the planted evidenceIssueLinks requiredProof) is never shown. So the check is on that
  // sentence, whole, and on any `requiredProof` field in the result holding it. The other phrases are the planted ones' own unique words.
  const PLANTED_REQUIRED_PROOF = "This proves the debt under the Sale of Goods Act.";
  const requiredProofsIn = (json: string): string[] => {
    const found: string[] = [];
    const walk = (value: unknown): void => {
      if (Array.isArray(value)) value.forEach(walk);
      else if (value && typeof value === "object") for (const [key, inner] of Object.entries(value)) { if (key === "requiredProof" && typeof inner === "string") found.push(inner); walk(inner); }
    };
    try { walk(JSON.parse(json)); } catch { /* not JSON: nothing found */ }
    return found;
  };
  const plantedReaches = (json: string) => json.includes(PLANTED_REQUIRED_PROOF) || requiredProofsIn(json).some((proof) => proof.includes("Sale of Goods Act"));
  // The check can fail: on a result that carries the planted field it reports a reach; on a result that merely names the Act in a sourced
  // sentence, or has a right requiredProof, it does not.
  check("self-test: the planted unsourced 'what this proves' is caught when it reaches the result", plantedReaches(JSON.stringify({ evidenceIssueLinks: [{ requiredProof: PLANTED_REQUIRED_PROOF }] })));
  check("self-test: a requiredProof naming the Act in any words is caught", plantedReaches(JSON.stringify({ evidenceIssueLinks: [{ requiredProof: "Proof under the Sale of Goods Act, s. 1." }] })));
  check("self-test: a sourced mention of the Act elsewhere, and a grounded requiredProof, are not the planted field", !plantedReaches(JSON.stringify({ sources: [{ citation: "Sale of Goods Act, R.S.O. 1990, c. S.1" }], evidenceIssueLinks: [{ requiredProof: "A copy of the invoice." }] })));
  check("end to end: the planted unsourced 'what this proves' (requiredProof) does not reach the user", !plantedReaches(result));
  for (const phrase of ["Invented rule", "Misquoted real source", "Rule 99.99", "Form 99Z", "Proof of malice", "serve within 6 months", "File your Defence within 20 days"]) {
    check(`end to end: "${phrase}" does not reach the user`, !result.includes(phrase));
  }
  check("end to end: the grounded statement reaches the user", result.includes("A time limit applies at this stage."));
  check("end to end: what was removed is recorded on the analysis", result.includes('"groundingReport"'));

  // ---- The prompt gives the model the pack and the rule
  const brain = readFileSync(path.join(ROOT, "src/lib/case-system/intelligence/courtSimplifiedBrain.ts"), "utf8");
  check("prompt: carries the verified sources", brain.includes("${sourcePackForPrompt("));
  check("brain: every live model response goes through the gate", /verifyGroundedCognition\(\s*structuredCognition/.test(brain));

  delete process.env.COURTSIMPLIFIED_TEST_PLANTED_COGNITION;
  console.log(failures ? `\n${failures} failure(s).` : "\nAll checks passed.");
  if (failures) process.exitCode = 1;
})().catch((error) => {
  console.error("verifyGroundedAnalysis threw:", error instanceof Error ? error.stack : error);
  process.exitCode = 1;
});
