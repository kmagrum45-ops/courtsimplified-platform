/**
 * Chrome's milestone pass 2 on PR #550 (bbcade40, 17 Nov 2026): each finding, by its number, at the shared piece that
 * owns it, so it cannot come back on any route.
 *
 * WHAT IT CATCHES. The page tests passed while Chrome, with the real AI, found facts asked twice. Each check below is the
 * rule the fix puts in one place; the browser proof, on the real AI's recorded readings, is the story pack's
 * "chrome pass 2" group and the ask-once stories sc-/family-/civil-chrome2-* (tests/browser/fixtures/real-ai/).
 *
 * Run: npm run test:chrome-pass-2
 */
import { readFileSync } from "node:fs";
import { courtQuestionShown } from "../../src/lib/case-system/understanding/betterDestination";
import { timelineIn } from "../../src/lib/case-system/caseFile/storyFacts";
import { reviewEntries, statedInStory } from "../../src/lib/case-system/intakeReview";
import { suggestApplicability } from "../../src/lib/case-system/forms/applicabilitySuggestions";
import type { CaseRecord } from "../../src/lib/case-system/caseRecord";
import { partyOfOffer, storyPartyOffers, withHeldOtherName, withHeldYourName, withNameParts, withStartLocation, withoutHeldElsewhere, type PartiesRecord } from "../../src/lib/case-system/parties/parties";
import { answeredInIntake, caseFileOf, heldLivingSituation, heldLocation, heldYourName, slotText } from "../../src/lib/case-system/caseFile/caseFile";
import { amountWithCostsNote } from "../../src/lib/case-system/format/recordedAmount";
import { FORM_7A } from "../../src/lib/case-system/forms/maps/form7A";
import { fillForm, pdfValues } from "../../src/lib/case-system/forms/formMap";
import { formContextOf } from "../../src/lib/case-system/forms/formContext";
import { factStatus, mayAskWords, mayShowQuestion, settledNotSure } from "../../src/lib/case-system/caseFile/factStatus";
import { fitsFactType, partyDetailFits } from "../../src/lib/case-system/caseFile/factTypes";
import { storySuggestionFor } from "../../src/lib/case-system/family/triageStoryQuote";
import { emptyStatusRecord, selectNextTriageQuestion } from "../../src/lib/case-system/family/statusTriage";
import { factOfAskedText } from "../../src/lib/case-system/caseFile/factsOfQuestion";
import { homeAsks } from "../../src/lib/case-system/caseFile/factQuestions";
import { foldsAsNotAnswered } from "../../app/_components/NotAnsweredYet";

let failed = 0;
function check(name: string, ok: boolean, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
}
const source = (file: string) => readFileSync(file, "utf8");

/** One finding's checks: a crash (a function the fix adds, missing before it) fails that finding alone. */
function section(name: string, run: () => void) {
  try { run(); } catch (error) { check(`${name} could not run`, false, error instanceof Error ? error.message.split("\n")[0] : String(error)); }
}

section("Finding 1", () => {
  // Finding 1: "Where this seems to belong: Small Claims Court. ... you choose where to continue." after Small Claims was
  // chosen on My cases (every story; S2 with "not clear yet").
  check("F1 the court chosen, the reading agrees: the court is not asked again", courtQuestionShown("small-claims", "small-claims", true) === false);
  check("F1 the court chosen, the reading is not clear: the court is not asked again", courtQuestionShown("unclear", "small-claims", null) === false);
  check("F1 the court chosen, the reading points to another court: that other place is offered (once)", courtQuestionShown("civil", "small-claims", true) === true);
  check("F1 the court chosen, the reading points to a tribunal: said", courtQuestionShown("tribunal", "small-claims", null) === true);
  check("F1 no court chosen yet: the reading's suggestion is offered", courtQuestionShown("small-claims", null, true) === true);
  const card = source("app/_components/CaseUnderstandingCard.tsx");
  check("F1 the reading card draws \"Where this seems to belong\" only behind the rule", /\{askCourt \? \(\s*<p[^>]*data-testid="case-understanding-court-question"[\s\S]{0,200}Where this seems to belong/.test(card) && (card.match(/Where this seems to belong/g) ?? []).length === 1);
});

section("Findings 2 and 3", () => {
  // Findings 2 and 3: the city and province given at the start, and the store's address typed as an answer, came back as
  // empty boxes on the Parties step (S1 to S5, S7; S1).
  const S1 = "On Oct 4, 2026 at about 6:40 pm I slipped on a wet floor near the milk fridge at a Circle K in Ottawa. There was no wet-floor sign. I fell on my right hip.";
  const parties = (list: PartiesRecord["list"]): PartiesRecord => ({ version: 1, declined: [], list });
  const you = { id: "you", you: true as const, side: "yours" as const, kind: "person" as const, details: {}, unsure: [] };
  const store = { id: "o1", side: "other" as const, kind: "company" as const, details: { companyName: "Circle K Convenience Stores Ltd." }, unsure: [] };
  const sections = { home: { understoodAnswers: [{ question: "What is the address of the store where you fell?", answer: "100 Sample Road, Ottawa ON K1B 0B1" }] } };
  const offered = storyPartyOffers(S1, parties([you, store]), null, { location: { city: "Ottawa", province: "Ontario" }, answered: answeredInIntake(sections) });
  const offer = (party: string, detail: string) => offered.find((item) => item.party === party && item.detail === detail)?.value;
  // C9 (23 Nov 2026; Chrome check of #558): the city and province given at the start are the person's own answers. Their
  // own city box holds them (withStartLocation), and they are never offered again ("The city you gave at the start").
  const startHeld = withStartLocation([you], { location: { city: "Ottawa", province: "Ontario" } })[0];
  check("F2 the city given at the start is held in the person's own city box, never offered again", startHeld.details.city === "Ottawa" && offer("you", "city") === undefined, JSON.stringify({ startHeld, offered }));
  check("F2 Ontario at the start is held as the person's province, never offered again", startHeld.details.province === "ON" && offer("you", "province") === undefined);
  check("F2 what was read from the start is never saved in the parties record (the home page keeps it)", JSON.stringify(withoutHeldElsewhere(startHeld).details) === "{}" && withoutHeldElsewhere(startHeld).heldElsewhere === undefined, JSON.stringify(withoutHeldElsewhere(startHeld)));
  const ownCity = withStartLocation([{ ...you, details: { city: "Kanata" } }], { location: { city: "Ottawa", province: "Ontario" } })[0];
  check("F2 a city the person gave here is never replaced, and Ontario is not added for it", ownCity.details.city === "Kanata" && ownCity.details.province === undefined && !ownCity.heldElsewhere, JSON.stringify(ownCity));
  const unsureCity = withStartLocation([{ ...you, unsure: ["city" as const] }], { location: { city: "Ottawa" } })[0];
  check("F2 a city the person said they are not sure of is not filled", unsureCity.details.city === undefined, JSON.stringify(unsureCity));
  // C9: the case file holds the home page's city and province (heldLocation); the court chat reads it before its own copy,
  // so it never asks "What province or territory did this happen in?" of a person who gave it.
  const located = caseFileOf({ version: 1, flowId: "f", courtPath: "small-claims", revision: "r", sections: { story: { text: "x", location: { province: "Ontario", city: "Ottawa" } } } } as never);
  check("F2 the case file holds the city and province given at the start (heldLocation)", JSON.stringify(heldLocation(located)) === JSON.stringify({ city: "Ottawa", province: "Ontario" }), JSON.stringify(heldLocation(located)));
  check("F2 a question about the person's own city is not asked once the case file holds it (the one function), e.g. the Family status question", !mayShowQuestion(located, "municipalities") && mayShowQuestion(caseFileOf(null), "municipalities"));
  check("F2 the Family status questions read the city through heldLocation", /const cityHeld = heldLocation\(file\)\?\.city\.trim\(\) \|\| homeCity\.trim\(\);/.test(source("app/builder/_components/FamilyStatusTriage.tsx")));
  check("F2 the court chat reads the held location first", /const held = heldLocation\(reviewView \? caseFileOf\(reviewView\.checkpoint\) : null\);/.test(source("app/builder/_components/CourtAssistantChat.tsx")) && /province: held\?\.province \|\| fromData\.province/.test(source("app/builder/_components/CourtAssistantChat.tsx")));
  check("F2 only the person's own entry is filled, never the other side's", withStartLocation([you, store], { location: { city: "Ottawa" } })[1].details.city === undefined);
  // (`owned`: the list with the one other party's whole name taken in once the person edits it, rule 1; caseWrite.ts.)
  check("F2 the one writer drops what was read from the start before saving", /readParties\(JSON\.parse\(JSON\.stringify\(\{ \.\.\.record, list: (?:record\.list|owned)\.map\(withoutHeldElsewhere\) \}\)\)\)/.test(source("app/_components/caseWrite.ts")));
  // C9 (Chrome check of #558, step 5a): the other side's name confirmed in the chat was offered again on the Parties step
  // ("Name: Test Partner", Yes / No). Held there now, as the one other party's name, never offered again.
  const blank = { id: "o1", side: "other" as const, details: {}, unsure: [] };
  const chatName = { value: "Test Partner", quote: "Test Partner" };
  const named = withHeldOtherName([you, blank], chatName.value);
  const namedOffers = storyPartyOffers("My spouse Test Partner and I separated in March 2025.", parties(named), chatName, {});
  check("C9 the name given in the chat is the other party's held name on the Parties step, never offered again", named[1].details.fullName === "Test Partner" && JSON.stringify(named[1].heldElsewhere) === '["fullName"]' && !namedOffers.some((item) => item.party === "other:1" && (item.detail === "fullName" || item.detail === "companyName" || item.detail === "firstName")), JSON.stringify({ named: named[1], namedOffers }));
  check("C9 a company's name given in the chat is held as the company's name", withHeldOtherName([you, blank], "Circle K Convenience Stores Ltd.")[1].details.companyName === "Circle K Convenience Stores Ltd.");
  check("C9 a name the party already has is never replaced, and with two other parties neither is guessed", withHeldOtherName([you, store], "Test Partner")[1].details.companyName === "Circle K Convenience Stores Ltd." && withHeldOtherName([you, blank, { ...blank, id: "o2" }], "Test Partner").every((party) => !party.details.fullName));
  // The first and last name (site owner, 23 Nov 2026): derived from the whole name already given, filled in with Change,
  // never offered ("From the name you gave" showed after the chat confirmed the name: Chrome check of #558, step 5a).
  const split = withNameParts(named)[1];
  check("C9 the whole name given in the chat fills the first and last name, never offered", split.details.firstName === "Test" && split.details.lastName === "Partner" && ["firstName", "lastName"].every((detail) => split.heldElsewhere?.includes(detail as never)), JSON.stringify(split));
  const three = withNameParts([{ ...blank, kind: "person" as const, details: { fullName: "Mary Ann Smith" } }])[0];
  check("C9 a three-word name: the last word is the last name, the rest the first name", three.details.firstName === "Mary Ann" && three.details.lastName === "Smith", JSON.stringify(three.details));
  const typedFirst = withNameParts([{ ...blank, details: { fullName: "Test Partner", firstName: "Testa" } }])[0];
  check("C9 a part the person typed is kept, and the other part is still filled", typedFirst.details.firstName === "Testa" && typedFirst.details.lastName === "Partner" && JSON.stringify(typedFirst.heldElsewhere) === '["lastName"]', JSON.stringify(typedFirst));
  check("C9 not split: a one-word name, a company, a part the person is not sure of", !withNameParts([{ ...blank, details: { fullName: "Alex" } }])[0].details.lastName && !withNameParts([{ ...blank, kind: "company" as const, details: { fullName: "Test Builder Ltd." } }])[0].details.firstName && !withNameParts([{ ...blank, details: { fullName: "Test Partner" }, unsure: ["lastName" as const] }])[0].details.lastName);
  check("C9 the split is never saved (the whole name is kept once)", withoutHeldElsewhere(split).details.firstName === undefined && withoutHeldElsewhere(split).details.lastName === undefined);
  const partiesStep = source("app/_components/PartiesStep.tsx");
  check("C9 the Parties step never offers the split (no \"From the name you gave\"); the case file and the step both apply withNameParts", !/From the name you gave/.test(partiesStep) && /withNameParts\(withHeldYourName\(withHeldOtherName\(/.test(partiesStep) && /withNameParts\(withHeldYourName\(withHeldOtherName\(file\.parties\.list/.test(source("src/lib/case-system/caseFile/caseFile.ts")));
  // The person's own name (C9): typed in the Family form, it is their held name on the Parties step; held there, the Family
  // form shows it with Change and never asks it.
  const familyFile = caseFileOf({ version: 1, flowId: "f", courtPath: "family", revision: "r", sections: { family: { yourName: "Test Person" } } } as never);
  const ownEntry = withHeldYourName([you], "Test Person")[0];
  check("C9 the Family form's name is the person's held name on the Parties step (split into first and last), never asked again", ownEntry.details.fullName === "Test Person" && withNameParts([ownEntry])[0].details.lastName === "Person" && withoutHeldElsewhere(ownEntry).details.fullName === undefined, JSON.stringify(ownEntry));
  check("C9 the case file reads the Family form's name as the person's own (heldYourName) wherever a you entry exists", heldYourName({ ...familyFile, parties: { recorded: true, list: withHeldYourName([you], "Test Person") } }) === "Test Person");
  check("C9 the Family form shows a name the parties hold, with Change, never an empty box", /\{heldName && !yourName\.trim\(\) && !changingName \? \(/.test(source("app/builder/_components/FamilyIntake.tsx")) && /const heldName = reviewView \? heldYourName\(caseFileOf\(reviewView\.checkpoint\)\) : "";/.test(source("app/builder/_components/FamilyIntake.tsx")));
  check("C9 a name the person is not sure of is not filled; words that are not a name are not filled",!withHeldOtherName([you, { ...blank, unsure: ["firstName" as const] }], "Test Partner")[1].details.fullName && !withHeldOtherName([you, blank], "Gatineau")[1].details.fullName);
  check("C9 the held name is never saved in the parties record (the case file keeps it)", withoutHeldElsewhere(named[1]).details.fullName === undefined);
  // The Parties step's name to offer is read through parties/otherPartySuggestion.ts namedOtherParty since 8 Dec 2026 (decision 2:
  // the same name page 2, the case page and the Forms page suggest); that function reads the held name with heldOtherName too.
  // Since 14 Dec 2026 the Parties step reads its offers through storyPartyOffersOf (the one owner the form boxes read too),
  // which reads the name through namedOtherParty.
  const suggestionSource = source("src/lib/case-system/parties/otherPartySuggestion.ts");
  check("C9 the case file and the Parties step read the held name with one function", /withHeldOtherName\(file\.parties\.list, heldOtherName\(file\)\)/.test(source("src/lib/case-system/caseFile/caseFile.ts")) && /heldOtherName\(file\)\)/.test(source("app/_components/PartiesStep.tsx")) && /storyPartyOffersOf\(file,/.test(source("app/_components/PartiesStep.tsx")) && /export function storyPartyOffersOf[\s\S]*?namedOtherParty\(file,/.test(suggestionSource) && /const held = heldOtherName\(file\);/.test(suggestionSource));
  check("F3 the store's address, typed as an answer, is offered for Defendant 1", offer("other:1", "street") === "100 Sample Road" && offer("other:1", "city") === "Ottawa" && offer("other:1", "postalCode") === "K1B 0B1", JSON.stringify(offered));
  const held = storyPartyOffers(S1, parties([{ ...you, details: { city: "Kanata", province: "ON" } }, { ...store, details: { ...store.details, street: "1 Other Road", city: "Ottawa", province: "ON", postalCode: "K1B 0B2" } }]), null, { location: { city: "Ottawa", province: "Ontario" }, answered: answeredInIntake(sections) });
  check("F2/F3 once held (or answered otherwise), neither is offered again", held.every((item) => !["city", "province", "street", "postalCode"].includes(item.detail)), JSON.stringify(held));
  const declined = storyPartyOffers(S1, { ...parties([you, store]), declined: offered.map((item) => item.key) }, null, { location: { city: "Ottawa" }, answered: answeredInIntake(sections) });
  check("F2/F3 turned down once (No), never offered again", declined.length === 0, JSON.stringify(declined));
  const notOther = storyPartyOffers(S1, parties([you, store]), null, { answered: [{ question: "Where did the fall happen?", answer: "Inside, near the milk fridge." }] });
  check("F3 self-test: an answer with no address offers nothing", notOther.every((item) => item.detail !== "street"));
  // S1 on all three real readings: Defendant 1 held with no name yet (the reading named no business), the store's
  // address still offered for it, and it stays with that party once the person names it.
  const unnamed = { id: "o1", side: "other" as const, kind: "company" as const, details: {}, unsure: [] };
  const toUnnamed = storyPartyOffers(S1, parties([you, unnamed]), null, { answered: [{ question: "What is the store's exact street address?", answer: "100 Sample Road, Ottawa ON K1B 0B1" }] });
  const unnamedStreet = toUnnamed.find((item) => item.party === "other:1" && item.detail === "street");
  check("F3 Defendant 1 with no name yet: the store's address typed as an answer is still offered for it", unnamedStreet?.value === "100 Sample Road" && partyOfOffer(parties([you, unnamed]), unnamedStreet)?.id === "o1", JSON.stringify(toUnnamed));
  // Round 2 (18 Nov), all three S1 readings asked it by the store's name: "What is the street address of the Circle K where
  // you fell?". The story says it happened "at a Circle K": a business named as the place, so its address is the other side's.
  const byName = storyPartyOffers(S1, parties([you, unnamed]), null, { answered: [{ question: "What is the street address of the Circle K where you fell?", answer: "100 Sample Road, Ottawa ON K1B 0B1" }] });
  check("F3 round 2: the address of \"the Circle K where you fell\" is offered for Defendant 1", byName.find((item) => item.party === "other:1" && item.detail === "street")?.value === "100 Sample Road", JSON.stringify(byName));
  const atThe = storyPartyOffers("I was hit by another driver at the corner of Bank Street. The other driver ran the light.", parties([you, unnamed]), null, { answered: [{ question: "What is the street address of the Bank Street corner?", answer: "100 Sample Road, Ottawa ON K1B 0B1" }] });
  check("F3 round 2 self-test: a place the story does not name as a business is not the other side's address", atThe.every((item) => item.detail !== "street"), JSON.stringify(atThe));
  check("F3 self-test: with two other parties and no name, an unnamed address is not pinned on either", partyOfOffer(parties([you, unnamed, { ...unnamed, id: "o2" }]), unnamedStreet ?? toUnnamed[0]) === undefined);
  // The Parties step reads its offers through the one owner (storyPartyOffersOf, 14 Dec 2026), which passes both.
  const parties2 = source("app/_components/PartiesStep.tsx");
  // The one owner gathers both in givenOf (T4 items 2 and 3, 20 Dec 2026, which added the reading's party details beside them).
  const owner = source("src/lib/case-system/parties/otherPartySuggestion.ts");
  check("F2/F3 the Parties step passes the start's city and the intake's answers to the offers", /storyPartyOffersOf\(file, view\?\.checkpoint\.sections/.test(parties2) && /storyPartyOffers\(storyOfFile\(file\), record, [^\n]*givenOf\(file, sections, signedIn\)\)/.test(owner) && /function givenOf\([^\n]*\n\s*return \{ location: locationOf\([^\n]*answered: answeredInIntake\(sections\)/.test(owner));
});

section("Finding 4", () => {
  // Finding 4 (S6): the home reading asked again whether a defence was filed, after "Nothing else yet. I was just served".
  const served = caseFileOf({ version: 1, flowId: "f4", courtPath: "small-claims", revision: "f4", sections: { situation: { record: { where: "served", stage: "just-served", papers: "small-claims-7A", receivedOn: "2026-10-20", court: "small-claims" } } } } as never);
  const S6_ASKED = [
    "Have you responded to the claim or received any further court papers since October 20?",
    "Have you submitted a defence or received any further court papers since you were served?",
  ];
  for (const words of S6_ASKED) {
    check(`F4 "${words.slice(0, 48)}..." names the defence fact`, factOfAskedText(words, { responding: true }) === "defenceFiled", String(factOfAskedText(words, { responding: true })));
    check(`F4 ...and is not asked once "just served" is held`, mayAskWords(served, words, { court: "small-claims", responding: true }) === false);
  }
  check("F4 \"received any further court papers\" alone names the stage", factOfAskedText("Have you received any further court papers?") === "stage");
  check("F4 self-test: a question about what is disputed names no fact", factOfAskedText("What do you dispute about the claim?", { responding: true }) === null);
  check("F4 self-test: with nothing held, the defence question may be asked", mayAskWords(caseFileOf({ version: 1, flowId: "f4b", courtPath: "small-claims", revision: "f4b", sections: {} } as never), S6_ASKED[0], { court: "small-claims", responding: true }) === true);
});

section("Findings 6 and 7", () => {
  // Findings 6 and 7 (S7, not married): "Did you live together? ... from roughly when" with a required start after
  // "separated in June 2026"; "Do you and the other person have a child together?" after "We have a 6-year-old".
  const S7 = "My partner and I separated in June 2026. We have a 6-year-old. I want a parenting schedule.";
  check("F7 \"We have a 6-year-old\" is offered as a child together (once, from the story)", storySuggestionFor("child-together", S7)?.value === "yes", JSON.stringify(storySuggestionFor("child-together", S7)));
  check("F7 \"We have a 6-year-old\" says the case involves children", storySuggestionFor("case-involves-children", S7)?.value === "yes");
  const notMarried = { ...emptyStatusRecord(), marriedToOtherParty: "no" as const, cohabitationStart: "2018", cohabitationEnd: "2026-06" };
  const childrenHeld = caseFileOf({ version: 1, flowId: "f7", courtPath: "family", revision: "f7", sections: { family: { children: "Yes, a 6-year-old who lives with me." } } } as never);
  check("F7 setup: the case file holds that the case involves children", factStatus(childrenHeld, "children") === "known", factStatus(childrenHeld, "children"));
  check("F7 the triage does not ask \"a child together\" once the case file holds the children", selectNextTriageQuestion(notMarried, new Set(), childrenHeld)?.id !== "child-together", String(selectNextTriageQuestion(notMarried, new Set(), childrenHeld)?.id));
  check("F7 self-test: with nothing held, it is asked", selectNextTriageQuestion(notMarried, new Set(), caseFileOf({ version: 1, flowId: "f7b", courtPath: "family", revision: "f7b", sections: {} } as never))?.id === "child-together");
  const triage = source("app/builder/_components/FamilyStatusTriage.tsx");
  check("F7 the triage page picks its next question through the case file", /selectNextTriageQuestion\(record, deferred, file\)/.test(triage) && /caseFileOf\(review\.checkpoint, recovery\?\.getSavedMaster\(\)/.test(triage));
  check("F6 the start of living together can be \"I'm not sure\" once when it ended is known: the end is recorded alone", /data-testid="triage-cohabitation-start-unsure"[\s\S]{0,200}cohabitationStart: "not-yet", cohabitationEnd: readPartialDate\(dateEnd\)/.test(triage));
});

section("Finding 5", () => {
  // Finding 5 (S6): the chat's "A claim of your own against them" answered Yes kept the AI's sentence as the answer, and the
  // Forms tab then asked "Are you making a Defendant's Claim...?" cold.
  const DEFENDANTS_CLAIM = [{ field_path: "formApplicability.smallClaims.isMakingDefendantsClaim", choices: [{ value: true }, { value: false }, { value: "not-sure" }] }];
  const sued = { courtPath: "small-claims", side: { value: "responding" }, story: "I was served with a Small Claims claim on Oct 20, 2026. A contractor says I owe $4,200 for a kitchen job. I already paid $2,000 and the work was bad.", position: {}, claimKind: null } as unknown as CaseRecord;
  const chatAnswer = "The contractor's work was bad: the cabinets are crooked and the countertop is cracked. I already paid $2,000.";
  const servedMaster = { intakeCheckpoint: { version: 1, flowId: "00000000-0000-4000-8000-0000000000f5", courtPath: "small-claims", revision: "00000000-0000-4000-8000-0000000000f6", sections: { story: { text: sued.story }, situation: { record: { where: "served", stage: "just-served", papers: "small-claims-7A", court: "small-claims" } }, builder: { step: "guided" }, guided: { earlierAnswers: [{ questionId: "sc-defendant-counterclaim", answerText: chatAnswer }] } } } };
  // Decision 1 (site owner, 18 Nov 2026, option c): a yes/no fact takes only a yes or no; the story's sentence is never
  // offered for it in the chat (test:fact-types), and a sentence is never taken as their Yes on the Forms tab. Their Yes
  // or No is kept, so the Forms tab never asks it again.
  const offeredClaim = suggestApplicability(DEFENDANTS_CLAIM, sued, servedMaster)[0];
  check("F5 a sentence answer to \"a claim of your own\" is never taken as their Yes on the Forms tab", !offeredClaim || !(offeredClaim.reason ?? "").includes("cabinets are crooked"), JSON.stringify(offeredClaim));
  const saidYes = { intakeCheckpoint: { ...servedMaster.intakeCheckpoint, sections: { ...servedMaster.intakeCheckpoint.sections, guided: { earlierAnswers: [{ questionId: "sc-defendant-counterclaim", answerText: "Yes" }] } } } };
  const keptYes = suggestApplicability(DEFENDANTS_CLAIM, sued, saidYes)[0];
  check("F5 their Yes to \"a claim of your own\" is kept on the Forms tab, never asked cold", keptYes?.value === true && keptYes.firm === true, JSON.stringify(keptYes));
  const noAnswer = suggestApplicability(DEFENDANTS_CLAIM, sued, { intakeCheckpoint: { ...servedMaster.intakeCheckpoint, sections: { ...servedMaster.intakeCheckpoint.sections, guided: {} } } })[0];
  check("F5 self-test: never answered, nothing is offered from it", !noAnswer || !noAnswer.reason.includes("when asked whether the plaintiff"), JSON.stringify(noAnswer));
});

section("Finding 10", () => {
  // Finding 10 (S3): "$2,400 plus my costs" was kept as the amount with its words, so Form 7A said "Missing: the amount".
  check("F10 \"$2,400 plus my costs\" is the sum 2,400 with \"plus my costs\" kept as its note", JSON.stringify(amountWithCostsNote("$2,400 plus my costs")) === JSON.stringify({ amount: 2400, note: "plus my costs" }), JSON.stringify(amountWithCostsNote("$2,400 plus my costs")));
  check("F10 self-test: \"about $10,000 plus costs\" stays as typed (not a plain sum)", amountWithCostsNote("about $10,000 plus costs") === null);
  check("F10 self-test: \"10000 CAD plus interest\" stays as typed", amountWithCostsNote("10000 CAD plus interest") === null);
  const fence = caseFileOf({ version: 1, flowId: "f10", courtPath: "small-claims", revision: "f10", sections: { builder: { initialAnswers: { "sc-amount-claimed": "$2,400 plus my costs" } } } } as never);
  check("F10 the case file holds the amount 2,400, its note beside it", fence.amount.value === 2400 && fence.amount.note === "plus my costs", JSON.stringify(fence.amount));
  check("F10 every screen shows both: \"$2,400 plus my costs\"", slotText(fence.amount, (iso) => iso) === "$2,400 plus my costs", slotText(fence.amount, (iso) => iso));
  const fenceForm = pdfValues(fillForm(FORM_7A, formContextOf({ version: 1, flowId: "f10", courtPath: "small-claims", revision: "f10", sections: { builder: { initialAnswers: { "sc-amount-claimed": "$2,400 plus my costs" } } } } as never)));
  check("F10 Form 7A's principal amount is 2,400.00, never \"Missing\"", Object.values(fenceForm).includes("2,400.00"), JSON.stringify(Object.entries(fenceForm).filter(([key]) => /amount|principal/i.test(key))));
});

section("Findings 9 and 11", () => {
  // Findings 9 and 11: the review's Timeline stayed empty after "separated in June 2026" (S7) and "delivered in August 2026"
  // (S8): the timeline reader counted only full days.
  const S8 = "A company owes me $85,000 for goods I delivered in August 2026 and has not paid. The company is Testgoods Ltd.";
  const S7 = "My partner and I separated in June 2026. We have a 6-year-old. I want a parenting schedule.";
  check("F11 \"delivered in August 2026\" is a line of the story's timeline", timelineIn(S8)?.value.includes("August 2026") === true, JSON.stringify(timelineIn(S8)));
  check("F9 \"separated in June 2026\" is a line of the story's timeline", timelineIn(S7)?.value.includes("June 2026") === true, JSON.stringify(timelineIn(S7)));
  check("F9/F11 self-test: a story with no date gives no timeline", timelineIn("My contractor left the work unfinished and kept my deposit.") === null);
  const civilTimeline = reviewEntries({ version: 1, flowId: "f11", courtPath: "civil", revision: "f11", sections: { story: { text: S8 }, civil: { input: { timeline: "" } } } } as never).find((entry) => entry.field === "timeline");
  check("F11 the Civil review's empty Timeline box offers the story's dated lines", civilTimeline?.fromStory?.value.includes("August 2026") === true, JSON.stringify(civilTimeline));
  const familyTimeline = reviewEntries({ version: 1, flowId: "f9", courtPath: "family", revision: "f9", sections: { story: { text: S7 }, family: { timeline: "" } } } as never).find((entry) => entry.field === "timeline");
  check("F9 the Family review's empty Timeline box offers the story's dated lines", familyTimeline?.fromStory?.value.includes("June 2026") === true, JSON.stringify(familyTimeline));
  const living = reviewEntries({ version: 1, flowId: "f9b", courtPath: "family", revision: "f9b", sections: { story: { text: S7 }, family: { currentLivingSituation: "" }, home: { understoodAnswers: [{ question: "Where does your child normally live, and how long have they lived there?", answer: "With me in Ottawa since birth." }] } } } as never).find((entry) => entry.field === "currentLivingSituation");
  check("F9 the Family review's empty \"Current living situation\" holds what they answered on the home page, with Change, never offered (C9)", living?.answeredElsewhere?.value === "With me in Ottawa since birth." && !living?.fromStory, JSON.stringify(living));
  const notAsked = reviewEntries({ version: 1, flowId: "f9c", courtPath: "family", revision: "f9c", sections: { story: { text: S7 }, family: { currentLivingSituation: "" }, home: { understoodAnswers: [{ question: "Are there any safety concerns involving you or your child?", answer: "No safety concerns." }] } } } as never).find((entry) => entry.field === "currentLivingSituation");
  check("F9 self-test: an answer to another question is not offered or held there", !notAsked?.fromStory && !notAsked?.answeredElsewhere, JSON.stringify(notAsked));
  check("F9 the review shows an answer given elsewhere as held, with Change (never an offer)", /entry\.answeredElsewhere && empty\(entry\.value\) \? <p className="mt-1" data-testid="intake-entry-answered-elsewhere"/.test(source("app/_components/IntakeReviewPanel.tsx")));
  // The real AI's other words for the same questions (S7a reading r3, S7b readings r2 and r3), word for word.
  for (const question of [
    "In what city or town and province does your child usually live?",
    "In what city and province or country does your child usually live?",
    "What town or city and province or country does your child usually live in?",
    "What parenting arrangement do you currently have, and what schedule would you like?",
  ]) {
    const entry = reviewEntries({ version: 1, flowId: "f9d", courtPath: "family", revision: "f9d", sections: { story: { text: S7 }, family: { currentLivingSituation: "" }, home: { understoodAnswers: [{ question, answer: "With me in Ottawa since birth." }] } } } as never).find((item) => item.field === "currentLivingSituation");
    check(`F9 "${question.slice(0, 50)}..." answered: held in "Current living situation", never offered`, entry?.answeredElsewhere?.value === "With me in Ottawa since birth." && !entry?.fromStory && heldLivingSituation(caseFileOf({ version: 1, flowId: "f9e", courtPath: "family", revision: "f9e", sections: { story: { text: S7 }, home: { understoodAnswers: [{ question, answer: "With me in Ottawa since birth." }] } } } as never)) === "With me in Ottawa since birth.", JSON.stringify(entry));
  }
});

// The home reading's offers (S2 r3, S8 r2, S6 r1) were removed on 19 Nov 2026 with the home card's offer: the home page
// asks only a fixed question whose answer neither the record nor the story gives (factQuestions.ts homeAsks;
// test:home-asks-unstated), and offers nothing; a stated value is offered once by the intake. What still applies here is
// how an AI-worded question is read for the other screens that filter them (factOfAskedText, mayAskWords).
section("Home reading: no offer on the home page; the words still read as before elsewhere", () => {
  const S2 = "My contractor left the work unfinished and kept my $1,200 deposit.";
  check("S2: the home page does not ask the amount the story gives", !homeAsks(null, "sc-amount-claimed", S2));
  check("S2: the intake's story reader still states it, to offer once", statedInStory(S2).amount === "1200", JSON.stringify(statedInStory(S2)));
  const seller = "Who was the seller under the agreement: you personally, a business you operate, or a corporation?";
  check("S8 r2: a question about the person's own side is not the other party", factOfAskedText(seller) !== "otherParty", String(factOfAskedText(seller)));
  check("S6 r1: \"If you want money from the contractor, how much are you seeking?\" is not asking the claim's amount", factOfAskedText("If you want money from the contractor, how much are you seeking?") === null && factOfAskedText("How much money are you seeking?") === "amount");
});

section("Finding 8", () => {
  // Finding 8 (S7): "No safety concerns" given on the home page, then the urgent question named a safety worry again. The
  // real AI asks the safety question in several words (S7a reading r2 below); each is the safety fact.
  for (const question of [
    "Are there any safety concerns involving you or your child?",
    "Are there any concerns about violence, your child's safety, or your child being taken away without agreement?",
    "Are there any safety concerns involving you, your child or your partner?",
    "Are there any immediate safety concerns for you or your child?",
  ]) check(`F8 "${question.slice(0, 60)}..." asks the safety fact`, factOfAskedText(question) === "safety", String(factOfAskedText(question)));
  check("F8 self-test: a question about safety rules is not the safety fact", factOfAskedText("What safety rules did the store have to follow?") !== "safety");
});

section("A cleared box stays a box (form-box-follows-record, 18 Nov)", () => {
  // Moving the form's quiet line onto the one function (stillNeeded) folded a box the person CLEARED ("removed", which the
  // one function counts as settled) into "Not answered yet", so the box was gone (browser run, all three courts).
  const base = caseFileOf({ version: 1, flowId: "fold", courtPath: "small-claims", revision: "fold", sections: {} } as never);
  const cleared = { ...base, amount: { state: "not-asked" as const, confirmed: true, removed: true as const } };
  const notSure = { ...base, amount: { state: "unsure" as const, confirmed: true } };
  check("a cleared box is not folded into \"Not answered yet\"", !foldsAsNotAnswered(cleared, ["amount"], ""));
  check("self-test: a confirmed \"I'm not sure\" with an empty box folds", foldsAsNotAnswered(notSure, ["amount"], ""));
  check("self-test: an unconfirmed \"not sure\" is still to ask: not folded", !foldsAsNotAnswered({ ...base, amount: { state: "unsure" as const, confirmed: false } }, ["amount"], ""));
  // Everywhere a box folds on "settled": the two boxes that do (found by searching "=== \"settled\"" with a fold).
  check("the one test: settled by \"not sure\", never by clearing", !settledNotSure(cleared, "amount") && settledNotSure(notSure, "amount"));
  check("both folding boxes use it (NotAnsweredYet, AskedField)", /settledNotSure\(file, item\.fact\)/.test(source("app/_components/NotAnsweredYet.tsx")) && /settledNotSure\(file, decision\.fact\)/.test(source("app/_components/AskedField.tsx")));
});

// Chrome check of #560 (23 Nov 2026), Family, the story's exact words. 4a: after "We have no children." the status questions
// asked "Does what you are dealing with involve any children?" and offered "Is this right: the case involves children?".
// 4b: after "My spouse and I married in June 2015" they asked "Were you and the other person married to each other?".
section("Chrome check of #560: 4a children, 4b married", () => {
  const STORY = "TEST CASE (made up). My spouse and I married in June 2015. We separated in March 2026. We have no children. We own a house in Ottawa. I want the property divided and spousal support.";
  const children = storySuggestionFor("case-involves-children", STORY, statedInStory(STORY));
  check("4a \"We have no children.\" is never offered as \"the case involves children\": only \"No children\", once", children?.value === "no" && children.say === "No children", JSON.stringify(children));
  check("4a ... and never as a child together", storySuggestionFor("child-together", STORY, statedInStory(STORY))?.value !== "yes");
  check("4a control: \"We have a 6-year-old\" still says the case involves children", storySuggestionFor("case-involves-children", "We separated in May. We have a 6-year-old.")?.value === "yes");
  const married = storySuggestionFor("married-to-other-party", STORY);
  check("4b \"My spouse and I married in June 2015\" is offered as married (once), never asked cold", married?.value === "yes", JSON.stringify(married));
  const triage = source("app/builder/_components/FamilyStatusTriage.tsx");
  check("4a/4b while the story's answer is offered, the question and its own buttons are not shown beside it", /\{suggestionWaiting\(question\.id\) \? null : \(\s*<p data-testid="triage-prompt"/.test(triage) && /\{suggestionWaiting\(current\.id\) \? null : \(\s*<div className="mt-4 flex flex-wrap gap-3">/.test(triage));
  check("4a the status questions pass the one story reader's value (statedInStory) to the story's answers", /const storyStated = statedInStory\(story\);/.test(triage) && /storySuggestionFor\(current\.id, story, storyStated\)/.test(triage));
});

// Chrome check of #560, civil. 3i: "Parties recorded: Fakebuild Test Contracting Inc.", then under "What to confirm next":
// "What company name appears on the agreement, invoices, and payment recipient details, and do you have those records?"
// It asks the other side's name (fact otherParty), so it is never asked once that is held. Anything else wrong, 1: the
// Parties step showed "Company's full legal name: A contractor company" from the story offer "The other side: A contractor
// company": a description is never kept as anyone's name.
section("Chrome check of #560: 3i the company name, and a description as a legal name", () => {
  const ASKED = "What company name appears on the agreement, invoices, and payment recipient details, and do you have those records?";
  const named = { ...caseFileOf(null), otherParty: { state: "answered" as const, value: "Fakebuild Test Contracting Inc.", confirmed: true, source: { kind: "answer" as const, question: "parties" } } };
  check("3i the company-name question is never asked once the other side's name is recorded", !mayAskWords(named, ASKED, { court: "civil" }) && mayAskWords(caseFileOf(null), ASKED, { court: "civil" }));
  check("1 \"A contractor company\" is never a name (a description), in the case file or the parties", !fitsFactType("otherParty", "A contractor company").ok && !partyDetailFits("companyName", "A contractor company"));
  const blankOther = { id: "o1", side: "other" as const, details: {}, unsure: [] };
  check("1 a description given as the other side is never put in the legal name box (the name stays empty until a person gives one)", !withHeldOtherName([{ id: "you", you: true as const, side: "yours" as const, details: {}, unsure: [] }, blankOther], "A contractor company")[1].details.companyName);
  check("1 control: a real name, \"The Home Depot\" or \"Fakebuild Test Contracting Inc.\", is still a name", fitsFactType("otherParty", "The Home Depot").ok && partyDetailFits("companyName", "Fakebuild Test Contracting Inc."));
});

console.log(failed ? `\n${failed} check(s) FAILED.` : "\nAll Chrome pass 2 checks passed.");
process.exit(failed ? 1 : 0);
