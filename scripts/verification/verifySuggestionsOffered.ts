/**
 * A SUGGESTION IS OFFERED, NEVER PRE-TICKED, WITH THE ONE CONTROL (owner's Chrome check, 31 Oct).
 *
 * The owner's rule: a suggestion read from the person's story, or made by the site, is OFFERED, never
 * pre-ticked, pre-selected or pre-filled, in all three courts. Everywhere it is offered with the same
 * control, three choices since 14 Nov 2026 (Chrome check of #550, 2.4 and 8.3: what is offered, then "Yes", "No,
 * that's not right", "I'm not sure"; "Use the suggestion" is no longer a label): ONE component
 * (app/_components/UseSuggestion.tsx) and ONE copy (src/lib/case-system/copy/suggestionCopy.ts). The person uses it or
 * ignores it (CLAUDE.md s. 4).
 *
 * What it checks, from the source:
 *   1. The component renders the shared copy (the three choices) and marks its Yes `data-use-suggestion`; no screen
 *      marks a Yes of its own, and "Use the suggestion" is gone from every screen. Every offer passes its target
 *      (offer=...) and its No and Not sure go through the one handler (offerChoiceSave.ts), unless its screen keeps
 *      them in a record of its own (declared, RECORDED_BY_SCREEN, with both onNo and onUnsure); none is set aside on
 *      the page only (site owner, 14 Nov 2026; this replaced the SET_ASIDE_ONLY list).
 *   2. Every suggestion place in SUGGESTION_PLACES imports and renders <UseSuggestion>.
 *   3. No screen offers a suggestion with words of its own ("Use suggested", "Use “…” (from your
 *      story)", "(suggested from your story)", "Yes, save this date", "Count my deadline from",
 *      "Save this answer", "— as you wrote").
 *   4. Nothing is pre-ticked, pre-selected or pre-filled from a suggestion: no `checked` /
 *      `defaultChecked` / `defaultValue` / `value` bound to a suggestion, no state initialised from one
 *      (except DECLARED, each with its reason), and each place's own way of pre-ticking is gone (the
 *      chat's partial answer is not the box's value; the Timeline's kind of step starts empty; the
 *      stage list starts on "Choose one"; the forms page counts a suggestion as no answer; the
 *      Family triage marks no choice as the story's).
 *   5. A Small Claims step is the person's on every page that draws the next-step panel (caseStep.ts
 *      stepShownAsTheirs; owner's round of 18 Dec 2026, E4: the Overview asked "Suggested step: Yes / No" again
 *      for the step page 2 showed as theirs); Civil and Family keep the suggestion.
 *
 * The old Small Claims screens were removed 2 Dec 2026: the chat ("Here's what I understood" and the
 * kind-of-claim card) and the whole form left SUGGESTION_PLACES, and their own checks went with them.
 *
 * WHAT FAILURE THIS CATCHES: a new or changed screen that shows a story suggestion ticked, selected or
 * typed into a box before the person chose it, or offers it with a button worded its own way. On
 * 2be6a4c1 it fails: the story card's rows started ticked (`keep: true`), the Family chat filled the
 * children box with the story's words, the Timeline pre-selected the kind of step, the forms page saved
 * an unchosen suggestion with "Save confirmations", and five screens worded the offer five ways.
 *
 * A place is listed, not discovered: a new suggestion place is added to SUGGESTION_PLACES (one line).
 * Removing a place's suggestion entirely (so it no longer offers one) means deleting its line, which
 * the check says plainly.
 *
 * Run: npm run test:suggestions-offered
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { OFFER_CHOICES, WORDING_FIX_CHOICES, suggestionLabel } from "../../src/lib/case-system/copy/suggestionCopy";
import { UNLABELLED_UPLOAD_NAME } from "../../src/lib/case-system/copy/flowCopy";
import { stepShownAsTheirs } from "../../src/lib/case-system/caseStep";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};
const root = process.cwd();
const read = (file: string) => {
  try {
    return readFileSync(path.join(root, file), "utf8").replace(/\r\n/g, "\n");
  } catch {
    return "";
  }
};
/** The code without its comments, so a comment quoting old words is not read as a screen's words. */
const code = (text: string) =>
  text
    // A JSX comment opens on its brace's line ("{\n  /** ..." is a type, not a comment).
    .replace(/\{[ \t]*\/\*[\s\S]*?\*\/[ \t]*\}/g, "")
    // Only a block comment that opens a line: "image/*" in a string is not one (it ate whole files).
    .replace(/^\s*\/\*[\s\S]*?\*\//gm, "")
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/([^:"'`])\/\/[^\n"'`]*$/gm, "$1");

function filesUnder(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(path.join(root, dir))) {
    const rel = `${dir}/${name}`;
    if (statSync(path.join(root, rel)).isDirectory()) filesUnder(rel, out);
    else if (/\.tsx?$/.test(name)) out.push(rel);
  }
  return out;
}

// ---- 1. One component, one copy string ---------------------------------------------------------
const COMPONENT = "app/_components/UseSuggestion.tsx";
const COPY = "src/lib/case-system/copy/suggestionCopy.ts";
const component = read(COMPONENT);
check("the copy's three choices are the site owner's words, and Yes is named with what is offered", OFFER_CHOICES.yes === "Yes" && OFFER_CHOICES.no === "No, that's not right" && OFFER_CHOICES.unsure === "I'm not sure" && suggestionLabel("X") === "Yes: X" && suggestionLabel(null) === "Yes");
check("the component reads its words from the shared copy and renders all three", /from "\.\.\/\.\.\/src\/lib\/case-system\/copy\/suggestionCopy"/.test(component) && /suggestionLabel\(what\)/.test(component) && /\{OFFER_CHOICES\.yes\}/.test(component) && /\{OFFER_CHOICES\.no\}/.test(component) && /\{OFFER_CHOICES\.unsure\}/.test(component));
check("the component marks every Yes data-use-suggestion", /data-use-suggestion=""/.test(component));
const screens = [...filesUnder("app"), ...filesUnder("src")].filter((file) => file !== COPY && file !== COMPONENT);
const spelled = screens.filter((file) => code(read(file)).includes("Use the suggestion"));
check("\"Use the suggestion\" is no longer a label anywhere (site owner, 14 Nov 2026)", spelled.length === 0, spelled.join(", "));
const ownYes = screens.filter((file) => /data-use-suggestion=/.test(code(read(file))));
check("no screen marks a Yes of its own: every offer's Yes is the component's", ownYes.length === 0, ownYes.join(", "));

// ---- 2. Every suggestion place uses the component -----------------------------------------------
const SUGGESTION_PLACES: { file: string; place: string }[] = [
  { file: "app/_components/IntakeReviewPanel.tsx", place: "the review: choices, typed answers, the multi-choice boxes and the story's words" },
  { file: "app/builder/_components/GuidedFormChat.tsx", place: "civil/Family questions: the story's answer and the part of an answer the story gives" },
  { file: "app/builder/_components/StageConfirmation.tsx", place: "the stage suggested for the case" },
  { file: "app/builder/_components/StageAnswerPanel.tsx", place: "the step suggested and the dates from the story" },
  { file: "app/builder/_components/EventCandidateSurface.tsx", place: "\"Things that may have happened in your case\": the kind of step" },
  { file: "app/builder/_components/FamilyStatusTriage.tsx", place: "the Family triage's answer from the story" },
  { file: "app/forms/FormsWorkspace.tsx", place: "the forms page's answers suggested from the case" },
  { file: "app/builder/_components/IntelligenceOverviewPanel.tsx", place: "the overview's kind of claim the story matches" },
  { file: "app/_components/CaseUnderstandingCard.tsx", place: "the court the story seems to belong in" },
  { file: "app/builder/_flow/CourtPaperSuggestions.tsx", place: "page 1's claim number (B2, 15 Dec 2026) and settlement conference day and time (G1b, 17 Dec 2026) read from the person's own court papers" },
  { file: "app/_components/DocumentGivesMore.tsx", place: "page 2's and the case page's conference line: a notice's more precise day and time (D3, 18 Dec 2026)" },
];
for (const { file, place } of SUGGESTION_PLACES) {
  const source = code(read(file));
  check(
    `${place} (${file}) offers it with <UseSuggestion>`,
    /import \{ UseSuggestion \} from "[^"]*UseSuggestion"/.test(source) && /<UseSuggestion\b/.test(source),
    source ? "no <UseSuggestion> here: offer the suggestion with it, or delete this line if the place no longer offers one" : "file not found: delete this line",
  );
}

// ---- 2b. The wording fixes: two choices and "Changed" (round "BIG TEST 1" of 19 Dec 2026, 8d) ------------------------
// A fix is the person's own words tidied, not a fact read from the story: the owner set "Use this" / "Keep mine", and
// "Changed" after choosing. Asserted from the one place the words are held, so a screen that words them itself fails.
{
  const tidy = code(read("app/builder/_components/TidyWordingReview.tsx"));
  check("2b. the wording fixes offer \"Use this\" and \"Keep mine\" only, from WORDING_FIX_CHOICES", WORDING_FIX_CHOICES.use === "Use this" && WORDING_FIX_CHOICES.keep === "Keep mine" && /\{WORDING_FIX_CHOICES\.use\}/.test(tidy) && /\{WORDING_FIX_CHOICES\.keep\}/.test(tidy) && !/<UseSuggestion\b/.test(tidy) && !/OFFER_CHOICES/.test(tidy));
  check("2b. a used fix says \"Changed\" where the suggestion was", WORDING_FIX_CHOICES.changed === "Changed" && /data-testid="tidy-wording-changed"[\s\S]{0,300}\{WORDING_FIX_CHOICES\.changed\}/.test(tidy) && /setChanged\(/.test(tidy));
}

// ---- 3. No offer worded its own way --------------------------------------------------------------
const OWN_WORDS: [string, RegExp][] = [
  ["Use suggested", />\s*Use suggested\s*</],
  ["Use “…” (from your story)", /Use (?:“|&ldquo;)[^<]*(?:”|&rdquo;) \(from your story\)/],
  ["(suggested from your story)", /\(suggested from your story\)/],
  ["Yes, save this date", /Yes, save this date/],
  ["Count my deadline from", /Count my deadline from/],
  ["Save this answer", /Save this answer/],
  ["— as you wrote", /— as you wrote/],
  ["Looks right, continue", /Looks right, continue/],
];
for (const [words, pattern] of OWN_WORDS) {
  const found = screens.filter((file) => file.endsWith(".tsx") && pattern.test(code(read(file))));
  check(`no screen offers a suggestion as "${words}"`, found.length === 0, found.join(", "));
}

// ---- 4. Nothing pre-ticked, pre-selected or pre-filled -------------------------------------------
/** State that starts from something the person gave, not from a suggestion. Each with its reason. */
const DECLARED: { file: string; pattern: RegExp; why: string }[] = [
  {
    file: "app/builder/_components/ChildSupportIntake.tsx",
    pattern: /useState\(suggested\)/,
    why: "the child-support builder starts from the person's own family-intake answers (their name, the other party, their children answer), classed own-answer in verifyFactSources; carried, not suggested (never ask twice)",
  },
];
const tsx = screens.filter((file) => file.endsWith(".tsx"));
const boundToSuggestion = /(?:checked|defaultChecked|defaultValue|value)=\{[^}]*(?:[Ss]uggest|fromStory|[Pp]roposal)/;
const stateFromSuggestion = /useState(?:<[^>]*>)?\([^)]*(?:[Ss]uggest|fromStory|[Pp]roposal)/;
const prefilled = tsx.flatMap((file) =>
  code(read(file))
    .split("\n")
    .filter((line) => (boundToSuggestion.test(line) || stateFromSuggestion.test(line)) && !DECLARED.some((entry) => entry.file === file && entry.pattern.test(line)))
    .map((line) => `${file}: ${line.trim().slice(0, 140)}`),
);
check("no box, tick or selection is bound to a suggestion, and no state starts from one", prefilled.length === 0, prefilled.join("\n      "));
for (const entry of DECLARED) check(`declared: ${entry.file} still has what it declares (delete the entry if not)`, entry.pattern.test(read(entry.file)), entry.why);

const reviewPanel = code(read("app/_components/IntakeReviewPanel.tsx"));
check("the review's offers (8.3): every one through the one control, its No and Not sure the review's own choices", !/<UseSuggestion testId=/.test(reviewPanel) && /noTestId="review-offer-no" unsureTestId="review-offer-unsure" onNo=\{\(\) => chooseOffer\(key, "no", questionId\)\} onUnsure=\{\(\) => chooseOffer\(key, "unsure", questionId\)\}/.test(reviewPanel) && (reviewPanel.match(/reviewOffer\(/g) ?? []).length >= 5);

const chat = code(read("app/builder/_components/GuidedFormChat.tsx"));
check("the civil/Family chat: the part of an answer the story gives is not the box's value", /const boxValue = partial && !edited\.has\(current\.key\) \? "" :/.test(chat) && !/\? partial\.prefill :/.test(chat));
check("the civil/Family chat: it is offered, and filled in only on its use", /<UseSuggestion[^>]*onUse=\{\(\) => editBox\(partial\.prefill\)\}/.test(chat));
check("the civil/Family chat: the story's answer is offered with the one control's three choices, each recorded by the chat", /<UseSuggestion\s+offer=\{[^\n]*?\}\s+testId="guided-form-from-story-yes"\s+noTestId="guided-form-from-story-no"\s+unsureTestId="guided-form-from-story-unsure"[\s\S]{0,300}onNo=[\s\S]{0,120}onUnsure=/.test(chat));

// ---- 5. Every offer's No and Not sure are recorded, through the one handler ------------------------------------
/**
 * Site owner, 14 Nov 2026 (decision 2 on the batch report): no offer's No or Not sure is set aside on the page only. Every
 * <UseSuggestion> passes `offer` (its key and the case file's fact, offerChoice.ts), and the control sends each No and Not
 * sure to the one handler (offerChoiceSave.ts), which keeps it, so neither is asked again anywhere. This replaces the
 * SET_ASIDE_ONLY list of 14 Nov, which declared the twelve offers that recorded nothing; there is now no such list.
 * test:offer-choices checks what each of the 13 records.
 *
 * Two kinds of offer are declared, each with why:
 *   - RECORDED_BY_SCREEN: the screen keeps the choice in a record of its own (offer.recordedBy "screen") and must pass
 *     both onNo and onUnsure;
 *   - NO_FACT: the offer fills no case-file fact (offer.fact null): its choice is kept under its key only.
 */
const RECORDED_BY_SCREEN: Record<string, string> = {
  "IntakeReviewPanel.tsx": "the review keeps each story offer's choice in builder.reviewOfferChoices, and its Not sure ticks the question's own \"I do not know yet\"",
  "PartiesStep.tsx": "the Parties step keeps a declined offer and an unsure detail in the parties record (parties.ts declined, unsure)",
  "OtherPartySuggestion.tsx": "the other party's suggestion on page 2, the case page and the Forms page makes the Parties step's own change to the parties record (parties.ts withOfferAccepted / Declined / Unsure; site owner, 8 Dec 2026, decision 2)",
  "story-proposal-yes": "the story card keeps each row's choice until its own Continue, which records it with the row's answer",
};
const NO_FACT: Record<string, string> = {
  "IntakeReviewPanel.tsx": "recorded by the review itself (above)",
  "PartiesStep.tsx": "the parties record is its own record, not a case-file fact",
  "OtherPartySuggestion.tsx": "the parties record is its own record, not a case-file fact (the Parties step's offer, made on other pages)",
  "story-proposal-yes": "recorded by the card itself (above)",
  "guided-form-from-story-yes": "the chat's own Not sure answers the question (recorded \"not sure\"); the key keeps the No",
  "event-candidate-use-suggestion": "the Timeline's kind of step is the event's own answer, no case-file fact",
  "stage-answer-date-suggestion-": "a date question settles itself only (caseFile.ts unsureDates, key date:<question>): one fact can have several date questions",
  "stage-accept": "the card confirms its own \"I am not sure\" stage on Not sure, and opens its list on No",
  "forms-suggested-save": "the forms page's applicability answer is its own record",
  "case-understanding-continue-suggested": "the person still chooses a court to go on, so Not sure settles no fact",
  "own-claim-party-from-story": "the someone else an own claim is against (Part 3.7) is page 1's answers under form10A.ts OWN_CLAIM_PARTY_ID, not a case-file slot; the key keeps the No and Not sure",
  "CourtPaperSuggestions.tsx": "what the person's court papers give is page 1's answer, not a case-file slot: the claim number (B2, 15 Dec 2026; caseFile/claimNumber.ts, sc-claim-number) and the settlement conference day and time (G1b, 17 Dec 2026; caseFile/conferenceNotice.ts, sc-date-settlement-conference); the key keeps the No and Not sure, and each question keeps its own I'm not sure",
  "DocumentGivesMore.tsx": "a notice's more precise conference day and time (D3, 18 Dec 2026) is offered under page 1's own key (sc-date-settlement-conference:<value>), so one No on any page is kept once; Not sure must never settle conferenceDate, which the case already holds",
};
const offers = screens.filter((file) => file.endsWith(".tsx")).flatMap((file) => [...code(read(file)).matchAll(/<UseSuggestion\b([\s\S]*?)\/>/g)].map((match) => ({ file, props: match[1], id: /testId=\{?[`"]([^`"$]+)/.exec(match[1])?.[1] ?? path.basename(file) })));
const declaredFor = (list: Record<string, string>, offer: { file: string; id: string }) => Object.keys(list).some((declared) => offer.id.startsWith(declared) || path.basename(offer.file) === declared);
const noTarget = offers.filter((offer) => !/\boffer=\{/.test(offer.props));
check("every offer passes its target (offer=...) to the one control", noTarget.length === 0, noTarget.map((offer) => `${offer.file}: ${offer.id}`).join(", "));
const byScreen = offers.filter((offer) => /recordedBy: "screen"/.test(offer.props));
const byScreenUndeclared = byScreen.filter((offer) => !declaredFor(RECORDED_BY_SCREEN, offer));
check("an offer kept by its own screen is declared, with why (RECORDED_BY_SCREEN)", byScreenUndeclared.length === 0, byScreenUndeclared.map((offer) => `${offer.file}: ${offer.id}`).join(", "));
// Yes and No only, each declared with why: the account's details (site owner, 10 Dec 2026, round 0.2: "From your account: is
// this you?" Yes/No), newer than the three choices of 14 Nov and naming this offer.
const YES_NO_ONLY: Record<string, string> = {
  "parties-account-yes": "the account's email on the Parties step: the round of 10 Dec 2026 (0.2) asks for Yes / No",
};
const yesNoOnly = offers.filter((offer) => /\byesNoOnly\b/.test(offer.props));
const yesNoUndeclared = yesNoOnly.filter((offer) => !declaredFor(YES_NO_ONLY, offer));
check("an offer with Yes and No only is declared, with why (YES_NO_ONLY)", yesNoUndeclared.length === 0, yesNoUndeclared.map((offer) => `${offer.file}: ${offer.id}`).join(", "));
const byScreenWithout = byScreen.filter((offer) => !(/onNo=/.test(offer.props) && (/onUnsure=/.test(offer.props) || /\byesNoOnly\b/.test(offer.props))));
check("an offer kept by its own screen records both its No and its Not sure there (onNo and onUnsure; onNo alone for a declared Yes/No offer)", byScreenWithout.length === 0, byScreenWithout.map((offer) => `${offer.file}: ${offer.id}`).join(", "));
const noFact = offers.filter((offer) => /fact: null/.test(offer.props));
const noFactUndeclared = noFact.filter((offer) => !declaredFor(NO_FACT, offer));
check("an offer that fills no case-file fact is declared, with why (NO_FACT)", noFactUndeclared.length === 0, noFactUndeclared.map((offer) => `${offer.file}: ${offer.id}`).join(", "));
const control = code(read("app/_components/UseSuggestion.tsx"));
check("the one control sends every No and Not sure to the one handler, unless the screen keeps it", /offer: OfferTarget;/.test(control) && /const shared = offer\.recordedBy !== "screen";/.test(control) && /if \(shared\) void choices\.record\(offer, choice\);/.test(control));
check("nothing else saves an offer's choice: only the one handler calls writeOfferChoice", screens.filter((file) => /writeOfferChoice\(/.test(code(read(file)))).every((file) => /offerChoiceSave\.ts$|caseWrite\.ts$/.test(file)));
console.log(`note  ${offers.length} offers; ${byScreen.length} kept by their own screen, ${noFact.length} for no case-file fact, none set aside on the page only`);

const events = code(read("app/builder/_components/EventCandidateSurface.tsx"));
check("the Timeline's kind of step starts empty, the suggestion offered beside it", /eventType: "",/.test(events) && !/eventType: suggestion/.test(events) && /suggestedType: suggestion\.eventType/.test(events));

const stage = code(read("app/builder/_components/StageConfirmation.tsx"));
check("the stage list starts on \"Choose one\", never on the suggestion", !/useState<UniversalStage[^>]*>\(suggestedStage\)/.test(stage) && !/setChoice\(suggestedStage\)/.test(stage));

const step = code(read("app/builder/_components/StageAnswerPanel.tsx"));
check("a step the site suggested is named as a suggestion until the person uses it or chooses", /"Suggested step: " : "Your step: "/.test(step) && /testId="stage-answer-use-suggestion"/.test(step));
// E4 (round of 18 Dec 2026: "Overview never re-asks 'Suggested step: Yes / No' once a step is chosen"): a Small Claims
// step is the person's on every page that draws the panel, Civil and Family keep the suggestion; one rule
// (caseStep.ts stepShownAsTheirs), and the label, its line and its Yes / No each read it, never fromOwnAnswers alone.
check("a Small Claims step is the person's on every page (stepShownAsTheirs), Civil and Family keep the suggestion", stepShownAsTheirs("small-claims") && !stepShownAsTheirs("civil") && !stepShownAsTheirs("family")
  && /const theirs = fromOwnAnswers \|\| stepShownAsTheirs\(courtPath\);/.test(step)
  && (step.match(/!theirs \?/g) ?? []).length === 2 && /\{theirs && stageId \? null :/.test(step)
  && !/!fromOwnAnswers \?/.test(step) && !/\{fromOwnAnswers && stageId/.test(step));

const forms = code(read("app/forms/FormsWorkspace.tsx"));
const answerFor = /function answerFor\([^)]*\)[^{]*\{([\s\S]*?)\n  \}/.exec(forms)?.[1] ?? "";
check("the forms page: a suggestion is no answer (nothing unchosen is selected or saved by \"Save confirmations\")", Boolean(answerFor) && !/suggestionFor/.test(answerFor));

const triage = code(read("app/builder/_components/FamilyStatusTriage.tsx"));
check("the Family triage: no choice is shown as the story's before the person presses it", !/data-from-story/.test(triage) && !/fromStory === value/.test(triage));

const review = code(read("app/_components/IntakeReviewPanel.tsx"));
check("the review's multi-choice boxes show only what the person ticked or saved", /checked=\{ticked\.includes\(option\.value\)\}/.test(review) && !/checked=\{[^}]*suggested/.test(review));

// The claim-number suggestion's document with no label and no type (owner, 16 Dec 2026): named in the owner's words with its
// file name, and the file name is shown with a suggestion there only.
{
  const route = code(read("app/api/workspace/organisation/route.ts"));
  check("an unlabelled document is \"an uploaded document not labelled yet (<file name>)\", the owner's words", UNLABELLED_UPLOAD_NAME("C1-claim-against-you.pdf") === "an uploaded document not labelled yet (C1-claim-against-you.pdf)");
  check("the claim-number view names a document that way only when it has no label and no type", /const unlabelled = new Set\(read\.filter\(\(row\) => !\(row\.user_label \?\? ""\)\.trim\(\) && !row\.user_type\)/.test(route) && /unlabelled\.has\(row\.id\) \? UNLABELLED_UPLOAD_NAME\([\s\S]{0,80}?original_name[\s\S]{0,12}?\) : [\s\S]{0,60}?documentLine\(shownDocuments\.get\(row\.id\)!\)/.test(route));
  const users = (readdirSync("app", { recursive: true }) as string[]).map((file) => path.join("app", file)).concat((readdirSync("src", { recursive: true }) as string[]).map((file) => path.join("src", file)))
    .filter((file) => /\.tsx?$/.test(file) && /\bUNLABELLED_UPLOAD_NAME\b/.test(readFileSync(file, "utf8"))).map((file) => file.replace(/\\/g, "/")).sort();
  check("no other place shows a file name with a suggestion (UNLABELLED_UPLOAD_NAME is used by the claim-number view only)", JSON.stringify(users) === JSON.stringify(["app/api/workspace/organisation/route.ts", "src/lib/case-system/copy/flowCopy.ts"]), users.join(", "));
}

console.log(failures ? `\n${failures} check(s) FAILED.` : "\nAll checks passed.");
process.exitCode = failures ? 1 : 0;
