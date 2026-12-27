/**
 * THE BOX MAP'S ONE TABLE OF FIELDS (owner's standing job for Lane B, 27 Dec 2026, Part 1): every case-record field a
 * Small Claims form box or a page line reads, where that field comes from, the page the person confirms it on, and what
 * shows when it is empty. Read by scripts/verification/buildBoxMap.ts (which writes docs/spec/box-map/) and by
 * scripts/verification/verifyBoxMapStories.ts (the free check), so the map and the check can never disagree.
 *
 * Three readers, all pure:
 *   - FIELDS: one row per field family (the record field, its source, where it is confirmed, what shows when empty);
 *   - fieldOfFact(fact): a form box's `fact` string (forms/maps/*.ts) read as one field family and the party it is about;
 *   - PAGE_BOXES / pageBoxOf(page, label): a page line's label (as scripts/verification/savedReadings/pages.ts draws it from
 *     the page's own shared functions) read as one field family.
 * A fact or label no rule reads is "unmapped": the map lists it, so a new box can never go unnoticed.
 *
 * Written from the code (each `record` names the owning function), never from recall. States no law.
 */

export type FieldFamily = {
  id: string;
  /** What the person would call it. */
  what: string;
  /** The one case-record field, by its owning code. */
  record: string;
  /** Where the field's value comes from: the story reading, a question, the Parties step, or code's own calculation. */
  source: string;
  /** The page where the person confirms it. */
  confirmed: string;
  /** May it be empty, and what shows instead. */
  empty: string;
};

const PARTY_RECORD = "file.parties.list[] (parties/parties.ts PartiesRecord, read once by caseFileOf; forms through formContextOf -> partiesByRole)";
const PARTY_SOURCE = "story reading (page 1 shows it as a line \"from your story\"), or typed on the Parties step";
const CONFIRM_PAGE_TWO = "\"Your case, together\" (page 2): the one \"Yes, this is right\"";
const PARTY_EMPTY = "page: no line; form box: \"Missing: <what>. Add it in The parties\", or \"From your story, not yet confirmed\" while page 2 waits (formMap.ts fillForm)";
const SLOT_EMPTY = "page: no line (page 1 asks the question instead); form box: \"Missing: <what>\"";

export const FIELDS: readonly FieldFamily[] = [
  { id: "party.name", what: "a party's name (person or company)", record: PARTY_RECORD, source: PARTY_SOURCE, confirmed: CONFIRM_PAGE_TWO, empty: PARTY_EMPTY },
  { id: "party.street", what: "a party's street address", record: PARTY_RECORD, source: PARTY_SOURCE, confirmed: CONFIRM_PAGE_TWO, empty: PARTY_EMPTY },
  { id: "party.city", what: "a party's city or town", record: PARTY_RECORD, source: `${PARTY_SOURCE}; the person's own: also the home page's city box`, confirmed: CONFIRM_PAGE_TWO, empty: PARTY_EMPTY },
  { id: "party.province", what: "a party's province", record: PARTY_RECORD, source: PARTY_SOURCE, confirmed: CONFIRM_PAGE_TWO, empty: PARTY_EMPTY },
  { id: "party.postalCode", what: "a party's postal code", record: PARTY_RECORD, source: PARTY_SOURCE, confirmed: CONFIRM_PAGE_TWO, empty: PARTY_EMPTY },
  { id: "party.phone", what: "a party's phone number", record: PARTY_RECORD, source: PARTY_SOURCE, confirmed: CONFIRM_PAGE_TWO, empty: PARTY_EMPTY },
  { id: "party.email", what: "a party's email address", record: PARTY_RECORD, source: PARTY_SOURCE, confirmed: CONFIRM_PAGE_TWO, empty: PARTY_EMPTY },
  { id: "party.alsoKnownAs", what: "another name a party uses", record: PARTY_RECORD, source: `${PARTY_SOURCE}; "Add other name" link (#957)`, confirmed: CONFIRM_PAGE_TWO, empty: "page: no line; form box: blank, not counted missing (optional); Form 7A's shared box: blank with the exact words to write by hand (formBoxCopy.ts alsoKnownAsByHand)" },
  { id: "party.representative", what: "a party's representative (name, address, phone, email, LSO number)", record: PARTY_RECORD, source: "the Parties step only (the story reading offers no representative)", confirmed: "the Parties step", empty: "form box: blank, \"not given\" (optional)" },
  { id: "party.under18", what: "whether a party is under 18", record: `${PARTY_RECORD}: the party's age answer`, source: "story reading (\"I am over 18\") or the Parties step", confirmed: CONFIRM_PAGE_TWO, empty: "form tick box: by hand, with the reason (\"If this party is under 18, tick this box by hand.\")" },
  { id: "party.more", what: "whether there are further parties (Form 1A ticks)", record: `${PARTY_RECORD}: the count on each side`, source: "code: counted from the parties list", confirmed: CONFIRM_PAGE_TWO, empty: "tick box: unticked" },
  { id: "party.side", what: "which side the person is on, in the court's words", record: "caseFile side slot (caseFile/side.ts knownSideOf; words parties.ts sideWordsOf)", source: "the start question (situation record); the story's side is only a suggestion", confirmed: "the start question (and its Change link)", empty: "nothing filled: no form is filled until the side is known (SideNeeded.tsx)" },
  { id: "people", what: "a witness, expert or contact person", record: "file.parties.people[] (parties.ts CasePerson, peopleOf)", source: "story reading (page 1 lines \"witness:\", \"expert:\", \"contact:\"), or added on the Parties step", confirmed: CONFIRM_PAGE_TWO, empty: "page: no line; Form 13A row: blank \"Fill in by hand.\"; a detail not entered: \"not given\"" },
  { id: "claimNumber", what: "the claim number", record: "answers[\"sc-claim-number\" | \"sc-claim-number-issued\"] (caseFile/claimNumber.ts claimNumberOf)", source: "page 1 question once papers exist; the story's own number read by code (claimNumber.ts claimNumberNamedIn) as a suggestion", confirmed: CONFIRM_PAGE_TWO, empty: "form box: \"For the court office.\" (before the claim is issued) or Missing; page: no line" },
  { id: "courtOffice", what: "the court office", record: "answers[\"sc-court-office\"] (caseFile/courtCity.ts courtOfficeOf)", source: "page 1 question; the story's city read as a suggestion", confirmed: CONFIRM_PAGE_TWO, empty: "form box: blank with FORM_BOX_WHY.courtOfficeNotHeld; page: no line" },
  { id: "courtOffice.address", what: "the court office's address and phone", record: "code: courtCity.ts heldSmallClaimsOffice / smallClaimsOfficeOf (the courts' own location list)", source: "code's calculation from the court office", confirmed: "not confirmed: worked out from the confirmed court office", empty: "form box: blank with FORM_BOX_WHY.courtOfficeNotHeld" },
  { id: "amount", what: "the amount claimed", record: "file.amount slot (formContext.ts heldAmount; caseFile/amounts.ts claimsOf)", source: "story reading (code reads the amount) or page 1 question", confirmed: CONFIRM_PAGE_TWO, empty: SLOT_EMPTY },
  { id: "interest", what: "interest: from when, under what, at what rate", record: "answers[\"interestFrom\" | \"interestUnder\" | \"interestRate\"]", source: "story reading or page 1 question", confirmed: CONFIRM_PAGE_TWO, empty: "form box: blank with the reason, to fill by hand" },
  { id: "reasons", what: "the reasons for the claim or defence", record: "the story (caseFile storyOfFile -> formContext.ts reasonsOf -> forms/claimReasons.ts claimReasonsOf), or the drafted version the person chose (flow.reasonsDraft)", source: "the person's own story, numbered by code; or the AI draft the person chose", confirmed: "the story on page 2; a drafted version on the filled form (\"Use this version\")", empty: "form box: blank" },
  { id: "responseFacts", what: "why the person sued disagrees", record: "answers[\"sc-defendant-response-facts\"]", source: "story reading or page 1 question", confirmed: CONFIRM_PAGE_TWO, empty: "form box: blank, waiting while it is the story's" },
  { id: "admission", what: "what the person sued accepts and how they propose to pay", record: "answers[\"sc-defendant-admission-payment\"], forms/admission.ts responseOf", source: "page 1 question", confirmed: CONFIRM_PAGE_TWO, empty: "form box: blank" },
  { id: "ownClaim", what: "the person sued's own claim (Form 10A)", record: "answers[\"sc-own-claim-for\" | \"sc-own-claim-amount\" | \"sc-own-claim-against\"]", source: "page 1 questions after \"yes\" to their own claim", confirmed: CONFIRM_PAGE_TWO, empty: "form box: blank or Missing" },
  { id: "caseFacts", what: "a case fact shown as a line (kind, dates, outcome, evidence, terms, payments, costs)", record: "the case file's slots (caseFile.ts caseFileOf; lines flow/reviewLines.ts, caseFile/storyLines.ts heldExtraLines)", source: "story reading or page 1 question", confirmed: CONFIRM_PAGE_TWO, empty: "page: no line (page 1 asks the question instead)" },
  { id: "procedure", what: "the step, its forms, fees and deadlines", record: "code: caseStep.ts stepOfCase, nextStepPractical.ts STEP_PRACTICAL, stepDeadlines.ts caseDeadlinesShown", source: "code's calculation (stage map and deadline engine)", confirmed: "not confirmed: worked out from the confirmed case; \"Choose another step\" changes the step", empty: "\"not covered yet\" when the map has no step" },
  { id: "events", what: "the story's dated events", record: "the case's events (caseFile/storyEvents.ts eventsAsLeft; saved through the events route)", source: "story reading: each day the story tells, with its own sentences (caseFile/eventSentences.ts)", confirmed: "\"Your case, together\" (page 2), under \"What happened, in order\", with the one Yes", empty: "no event: the Timeline says none is recorded" },
  { id: "story", what: "the person's story", record: "sections.story (intakeStory.ts; caseFile storyWordsOfFile)", source: "typed on the home page", confirmed: "the home page (Continue); changed through Change", empty: "never empty once a case exists" },
  { id: "byHand", what: "a box the person fills by hand (signature, date signed, court office's own boxes, choices)", record: "none: the box is blank with a reason (formMap.ts BlankBox.why)", source: "none", confirmed: "none", empty: "always blank, with the reason shown" },
  { id: "unmapped", what: "a fact or line no rule of this table reads", record: "?", source: "?", confirmed: "?", empty: "?" },
];

export const fieldFamily = (id: string): FieldFamily => FIELDS.find((field) => field.id === id) ?? FIELDS[FIELDS.length - 1];

/** Who a form box's fact is about: the case's plaintiff side or defendant side (by position), a further party on Form 1A, a
 *  witness row of Form 13A, the person themself, or nobody (a case fact). */
export type FactParty =
  | { kind: "plaintiff" | "defendant"; index: number }
  | { kind: "plaintiffs" | "defendants" }
  | { kind: "additional"; index: number }
  | { kind: "people"; index: number }
  | { kind: "you" }
  | { kind: "none" };

export type FactField = { field: string; detail?: string; party: FactParty; reads: number };

const DETAIL_FIELD: Record<string, string> = {
  firstName: "party.name", secondName: "party.name", lastName: "party.name", companyName: "party.name", fullName: "party.name",
  street: "party.street", city: "party.city", province: "party.province", postalCode: "party.postalCode", phone: "party.phone", email: "party.email",
  alsoKnownAs: "party.alsoKnownAs", number: "party.more", side: "party.side",
};

/**
 * A form box's `fact` string read as one field. `reads` counts the places the fact string names (its " | " alternatives):
 * more than one is listed in the flags, with the owner each alternative is.
 */
export function fieldOfFact(fact: string): FactField {
  const reads = fact.split("|").length;
  const first = fact.split("|")[0].trim();
  let match: RegExpExecArray | null;
  if ((match = /^(plaintiffs|defendants)\[(\d+)\]\.(rep\w+)/.exec(first))) return { field: "party.representative", detail: match[3], party: { kind: match[1] === "plaintiffs" ? "plaintiff" : "defendant", index: Number(match[2]) }, reads };
  if ((match = /^additional\[(\d+)\]\.(rep\w+)/.exec(first))) return { field: "party.representative", detail: match[2], party: { kind: "additional", index: Number(match[1]) }, reads };
  if ((match = /^(plaintiffs|defendants)\[(\d+)\]\.(\w+)/.exec(first))) return { field: DETAIL_FIELD[match[3]] ?? "unmapped", detail: match[3], party: { kind: match[1] === "plaintiffs" ? "plaintiff" : "defendant", index: Number(match[2]) }, reads };
  if ((match = /^additional\[(\d+)\]\.(\w+)/.exec(first))) return { field: DETAIL_FIELD[match[2]] ?? "unmapped", detail: match[2], party: { kind: "additional", index: Number(match[1]) }, reads };
  if ((match = /^(plaintiffs|defendants)\[(\d+)\]: under 18/.exec(first)) || /^ownClaim\.party: under 18/.test(first)) return { field: "party.under18", party: match ? { kind: match[1] === "plaintiffs" ? "plaintiff" : "defendant", index: Number(match[2]) } : { kind: "none" }, reads };
  if ((match = /^(plaintiffs|defendants)\[0\] name \(/.exec(first))) return { field: "party.name", detail: "fullName", party: { kind: match[1] === "plaintiffs" ? "plaintiff" : "defendant", index: 0 }, reads };
  if ((match = /^(plaintiffs|defendants)\[0\] street address/.exec(first))) return { field: "party.street", detail: "street", party: { kind: match[1] === "plaintiffs" ? "plaintiff" : "defendant", index: 0 }, reads };
  if ((match = /^(plaintiffs|defendants)\[\*\] names/.exec(first))) return { field: "party.name", detail: "names", party: { kind: match[1] === "plaintiffs" ? "plaintiffs" : "defendants" }, reads };
  if (/^parties: (more than one|the only)/.test(first)) return { field: "party.more", party: { kind: "none" }, reads };
  if ((match = /^people\[(\d+)\] \(witness or expert\) (\w+)/.exec(first))) return { field: "people", detail: match[2], party: { kind: "people", index: Number(match[1]) }, reads };
  if (/^the person's own name, address, email and phone|^the person's own name, street address and phone/.test(first)) return { field: "party.name", detail: "contactBlock", party: { kind: "you" }, reads };
  if (/^the person's own street address and phone/.test(first)) return { field: "party.street", detail: "addressAndPhone", party: { kind: "you" }, reads };
  if (/^the person's own name/.test(first)) return { field: "party.name", detail: "names", party: { kind: "you" }, reads };
  if (/^the person's side/.test(first)) return { field: "party.side", party: { kind: "none" }, reads };
  if (/^the claim number/.test(first)) return { field: "claimNumber", party: { kind: "none" }, reads };
  if (/^the court office's (address|phone)/.test(first)) return { field: "courtOffice.address", detail: /phone/.test(first) ? "phone" : "address", party: { kind: "none" }, reads };
  if (/^the court office/.test(first)) return { field: "courtOffice", party: { kind: "none" }, reads };
  if (first === "amount") return { field: "amount", party: { kind: "none" }, reads };
  if (/^answers\["interest/.test(first)) return { field: "interest", detail: /\["(\w+)"\]/.exec(first)?.[1], party: { kind: "none" }, reads };
  if (/^answers\["sc-own-claim/.test(first)) return { field: "ownClaim", detail: /\["([\w-]+)"\]/.exec(first)?.[1], party: { kind: "none" }, reads };
  if (/^answers\["sc-defendant-admission/.test(first)) return { field: "admission", party: { kind: "none" }, reads };
  if (/^why the person disagrees/.test(first)) return { field: "responseFacts", party: { kind: "none" }, reads };
  if (/^story/.test(first)) return { field: "reasons", party: { kind: "none" }, reads };
  return { field: "unmapped", party: { kind: "none" }, reads };
}

/** The pages the box map covers, in the person's order (owner's list, 27 Dec 2026). */
export const PAGE_ORDER = ["intake", "understood", "page1", "page2", "overview", "nextStep", "timeline", "documents", "caseFile", "drafts", "forms"] as const;
export type MapPage = (typeof PAGE_ORDER)[number];

export const PAGE_TITLES: Record<MapPage, string> = {
  intake: "Intake (home page: area, city, story, the start questions)",
  understood: "\"Here is what we understood\" (the AI reading's card)",
  page1: "Page 1: the people and the questions",
  page2: "\"Your case, together\" (page 2)",
  overview: "Overview (the case page)",
  nextStep: "Next step (the next-step card on the Overview)",
  timeline: "Timeline (the case's events)",
  documents: "Documents (the evidence checklist and the list of evidence you have)",
  caseFile: "Case file",
  drafts: "Drafts",
  forms: "Forms (each form of the step, filled)",
};

/**
 * Each page's lines: the label as the page view draws it (scripts/verification/savedReadings/pages.ts, built from the page's own
 * shared functions), the field it shows, and who it is about. `you`/`other`/`further`/`people`: whose detail; `none`: a case fact.
 */
export type PageBox = { pages: readonly MapPage[]; label: RegExp; field: string; detail?: string; who: "you" | "other" | "further" | "people" | "none"; drawnBy: string };

const P1 = ["page1"] as const;
const P2 = ["page2"] as const;
const AFTER_YES = ["overview", "caseFile"] as const;
const BOTH = ["page1", "page2", "overview", "caseFile"] as const;

const PARTIES_TO_CONFIRM = "parties/otherPartySuggestion.ts partiesToConfirmOf (the Parties step's offers)";
const PAGE_TWO_PARTIES = "flow/pageTwoParties.ts pageTwoParties (CaseTogether.tsx)";
const PAGE_ONE_STORY = "caseFile/flowAnswers.ts pageOneStoryLines (CaseQuestions.tsx \"case-questions-story-line\")";
const HELD_EXTRA = "caseFile/storyLines.ts heldExtraLines (CaseFilePanel.tsx)";
const REVIEW = "flow/reviewLines.ts reviewLines (CaseTogether.tsx, CaseFilePanel.tsx)";

// Page 1 never offers the person's own city or province: the record already holds them from the home page's start answers
// (otherPartySuggestion.ts partiesRecordOf -> withStartLocation), so page 1 has no box for them.
const detailBoxes = (detail: string, field: string): PageBox[] => [
  ...(detail === "city" || detail === "province" ? [] : [{ pages: P1, label: new RegExp(`^you ${detail}$`), field, detail, who: "you" as const, drawnBy: PARTIES_TO_CONFIRM }]),
  { pages: P1, label: new RegExp(`^other:\\d+ ${detail}$`), field, detail, who: "other", drawnBy: PARTIES_TO_CONFIRM },
];

export const PAGE_BOXES: readonly PageBox[] = [
  // ---- The parties
  { pages: P1, label: /^you (fullName|companyName|firstName|lastName)$/, field: "party.name", detail: "fullName", who: "you", drawnBy: PARTIES_TO_CONFIRM },
  { pages: P1, label: /^other:\d+ (fullName|companyName|firstName|lastName)$/, field: "party.name", detail: "fullName", who: "other", drawnBy: PARTIES_TO_CONFIRM },
  ...detailBoxes("street", "party.street"), ...detailBoxes("city", "party.city"), ...detailBoxes("province", "party.province"),
  ...detailBoxes("postalCode", "party.postalCode"), ...detailBoxes("phone", "party.phone"), ...detailBoxes("email", "party.email"),
  ...detailBoxes("alsoKnownAs", "party.alsoKnownAs"),
  // A further party on the person's own side: "yours:<n> <detail>" (n counts from 2: the person is 1).
  { pages: P1, label: /^yours:\d+ (fullName|companyName|firstName|lastName)$/, field: "party.name", detail: "fullName", who: "further", drawnBy: PARTIES_TO_CONFIRM },
  ...(["street", "city", "province", "postalCode", "phone", "email", "alsoKnownAs"] as const).map((detail): PageBox => ({ pages: P1, label: new RegExp(`^yours:\\d+ ${detail}$`), field: detail === "alsoKnownAs" ? "party.alsoKnownAs" : `party.${detail}`, detail, who: "further", drawnBy: PARTIES_TO_CONFIRM })),
  { pages: [...P2, ...AFTER_YES], label: /^Your name$/, field: "party.name", detail: "fullName", who: "you", drawnBy: `${PAGE_TWO_PARTIES}; after Yes ${HELD_EXTRA}` },
  { pages: [...P2, ...AFTER_YES], label: /^Your street address$/, field: "party.street", detail: "street", who: "you", drawnBy: `${PAGE_TWO_PARTIES}; after Yes ${HELD_EXTRA}` },
  { pages: [...P2, ...AFTER_YES], label: /^Your city or town$/, field: "party.city", detail: "city", who: "you", drawnBy: `${PAGE_TWO_PARTIES}; after Yes ${HELD_EXTRA}` },
  { pages: [...P2, ...AFTER_YES], label: /^Your province$/, field: "party.province", detail: "province", who: "you", drawnBy: `${PAGE_TWO_PARTIES}; after Yes ${HELD_EXTRA}` },
  { pages: [...P2, ...AFTER_YES], label: /^Your postal code$/, field: "party.postalCode", detail: "postalCode", who: "you", drawnBy: `${PAGE_TWO_PARTIES}; after Yes ${HELD_EXTRA}` },
  { pages: [...P2, ...AFTER_YES], label: /^Your phone number$/, field: "party.phone", detail: "phone", who: "you", drawnBy: `${PAGE_TWO_PARTIES}; after Yes ${HELD_EXTRA}` },
  { pages: [...P2, ...AFTER_YES], label: /^Your email address$/, field: "party.email", detail: "email", who: "you", drawnBy: `${PAGE_TWO_PARTIES}; after Yes ${HELD_EXTRA}` },
  { pages: [...P2, ...AFTER_YES], label: /^Other name you use \(also known as\)$/, field: "party.alsoKnownAs", detail: "alsoKnownAs", who: "you", drawnBy: `${PAGE_TWO_PARTIES}; after Yes ${HELD_EXTRA}` },
  { pages: P2, label: /^The other party$/, field: "party.name", detail: "fullName", who: "other", drawnBy: PAGE_TWO_PARTIES },
  { pages: AFTER_YES, label: /^otherParty$/, field: "party.name", detail: "names", who: "other", drawnBy: "caseFile/otherParty.ts otherPartyOf (CaseFilePanel.tsx)" },
  { pages: [...P2, ...AFTER_YES], label: /^Their address$/, field: "party.street", detail: "address", who: "other", drawnBy: `${PAGE_TWO_PARTIES}; after Yes OtherPartyAddressLine (CaseFilePanel.tsx)` },
  { pages: [...P2, ...AFTER_YES], label: /^Their phone number$/, field: "party.phone", detail: "phone", who: "other", drawnBy: `${PAGE_TWO_PARTIES}; after Yes ${HELD_EXTRA}` },
  { pages: [...P2, ...AFTER_YES], label: /^Their email address$/, field: "party.email", detail: "email", who: "other", drawnBy: `${PAGE_TWO_PARTIES}; after Yes ${HELD_EXTRA}` },
  { pages: [...P2, ...AFTER_YES], label: /^Business name or other name they use$/, field: "party.alsoKnownAs", detail: "alsoKnownAs", who: "other", drawnBy: `${PAGE_TWO_PARTIES}; after Yes ${HELD_EXTRA}` },
  { pages: P2, label: /^Also named$/, field: "party.name", detail: "line", who: "further", drawnBy: PAGE_TWO_PARTIES },
  { pages: P2, label: /^Also on your side$/, field: "party.name", detail: "line", who: "further", drawnBy: PAGE_TWO_PARTIES },
  { pages: AFTER_YES, label: /^Address of .+$/, field: "party.street", detail: "address", who: "further", drawnBy: HELD_EXTRA },
  { pages: AFTER_YES, label: /^Phone number of .+$/, field: "party.phone", detail: "phone", who: "further", drawnBy: HELD_EXTRA },
  { pages: AFTER_YES, label: /^Email address of .+$/, field: "party.email", detail: "email", who: "further", drawnBy: HELD_EXTRA },
  { pages: AFTER_YES, label: /^Plaintiff$/, field: "party.name", detail: "line", who: "further", drawnBy: HELD_EXTRA },
  // ---- The people
  { pages: [...P1, ...P2], label: /^(witness|expert|contact)$/, field: "people", detail: "line", who: "people", drawnBy: `${PARTIES_TO_CONFIRM} people` },
  { pages: AFTER_YES, label: /^(Witness|Expert|Contact person at a company|Also involved)$/, field: "people", detail: "line", who: "people", drawnBy: HELD_EXTRA },
  { pages: [...P1, ...P2], label: /^involved$/, field: "people", detail: "line", who: "people", drawnBy: REVIEW },
  // ---- The case's facts
  { pages: P1, label: /^Claim number$/, field: "claimNumber", who: "none", drawnBy: PAGE_ONE_STORY },
  { pages: P1, label: /^Court office (you will file at|where the claim is filed)$/, field: "courtOffice", who: "none", drawnBy: PAGE_ONE_STORY },
  { pages: BOTH, label: /^Claim number$/, field: "claimNumber", who: "none", drawnBy: REVIEW },
  { pages: BOTH, label: /^Court office (you will file at|where the claim is filed)$/, field: "courtOffice", who: "none", drawnBy: REVIEW },
  { pages: AFTER_YES, label: /^Court office address$/, field: "courtOffice.address", who: "none", drawnBy: HELD_EXTRA },
  { pages: BOTH, label: /^amount( · wants)?$/, field: "amount", who: "none", drawnBy: REVIEW },
  { pages: AFTER_YES, label: /^(own|against)$/, field: "amount", detail: "claims", who: "none", drawnBy: "caseFile/amounts.ts claimsOf" },
  { pages: BOTH, label: /^part$/, field: "amount", detail: "part", who: "none", drawnBy: `${REVIEW} (the claim's parts, caseFile/moneyOnce.ts)` },
  { pages: BOTH, label: /^Interest( claimed from| claimed under| rate agreed)?$/, field: "interest", who: "none", drawnBy: REVIEW },
  { pages: BOTH, label: /^Your side of what happened$/, field: "responseFacts", who: "none", drawnBy: REVIEW },
  { pages: BOTH, label: /^What you accept you owe$/, field: "admission", who: "none", drawnBy: REVIEW },
  { pages: BOTH, label: /^(claimKind|whenHappened|servedDate|Date on the issued claim|defenceFiled|Day the defence was filed|conferenceDate|outcome|wants|evidence|agreementTerms( · Contract price)?|Contract price|Court costs|What was paid( · .+)?|Paid by you|Paid to you|Amount paid for the car|What you have tried to settle it|When the work was to be finished|Whether the contractor was told first)$/, field: "caseFacts", who: "none", drawnBy: REVIEW },
  { pages: P1, label: /^asks$/, field: "caseFacts", detail: "question", who: "none", drawnBy: "the question engine (missingFacts.ts, page 1's questions)" },
  // ---- Procedure (code)
  { pages: ["overview", "caseFile", "nextStep"], label: /^(step|forms|fees|deadline)$/, field: "procedure", who: "none", drawnBy: "caseStep.ts stepOfCase; nextStepPractical.ts STEP_PRACTICAL; stepDeadlines.ts caseDeadlinesShown" },
  { pages: ["caseFile"], label: /^(fee|key date|step recorded)$/, field: "procedure", who: "none", drawnBy: "casePractical.ts casePracticalOf; keyDateLines.ts; caseEventAdapter.ts eventsOldestFirst" },
  { pages: ["page2"], label: /^\d{4}-\d\d-\d\d$/, field: "events", who: "none", drawnBy: "caseFile/storyEvents.ts eventsAsLeft (CaseTogether.tsx \"What happened, in order\")" },
  { pages: ["caseFile"], label: /^story( \(continued\))?$/, field: "story", who: "none", drawnBy: "caseFile.ts storyWordsOfFile" },
];

/**
 * What page 1 really draws: the parties' entries (PartiesStep.tsx, each story value "<label>: <value> (from your story, not
 * yet confirmed)", #939), the people (CasePeople.tsx) and the questions still missing (CaseQuestions.tsx). Of the case facts
 * the story gives, page 1 also draws the claim number and the court office (flowAnswers.ts pageOneStoryLines, #967); those
 * lines are added by boxMap/pageOne.ts, not matched here. The amount is page 2 only (site owner, 27 Dec 2026).
 * scripts/verification/savedReadings/pages.ts's page 1 view also carries the review lines page 2 draws (reviewWords of the
 * page 1 file), which page 1 does not draw, so the box map and its check leave them out of page 1.
 */
export const PAGE_ONE_DRAWS = /^(asks|you \w+|other:\d+ \w+|yours:\d+ \w+|witness|expert|contact)$/;

/** The page box a line's label is, on a page; null when no rule reads it (listed as unmapped). */
export function pageBoxOf(page: MapPage, label: string): PageBox | null {
  return PAGE_BOXES.find((box) => box.pages.includes(page) && box.label.test(label)) ?? null;
}
