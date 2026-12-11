/**
 * The one-at-a-time questions for family and civil (build order Step 2C,
 * 2026-10-12), each over one of that court's own form fields (GuidedFormChat).
 *
 * The order is the order a person thinks in: who you are in the case, what it
 * is about, where it stands, then the details. Every "why" says what the site
 * does with the answer, in plain words; none states the law, so none needs a
 * source of its own -- the law reaches the person through the sourced stage
 * answers and the checked answers, as before.
 *
 * Option values are the forms' own values, so an answer here is exactly what
 * ticking the same box on the form would record.
 */

import type { GuidedChoice, GuidedField, GuidedValues } from "./GuidedFormChat";
import { SERVED_LINE } from "../../../src/lib/case-system/casePosition";
import { STORY_LABEL } from "../../../src/lib/case-system/copy/storyGuidance";
import { MARRIED_TRIAGE_QUESTION } from "../../../src/lib/case-system/family/statusTriage";
import { factStatus } from "../../../src/lib/case-system/caseFile/factStatus";
import { sideWordOf } from "../../../src/lib/case-system/caseFile/side";
import { sideWordsOf } from "../../../src/lib/case-system/caseFile/sideWords";
import type { CaseFile, SlotFact } from "../../../src/lib/case-system/caseFile/caseFile";
import { quotesOf, statedInStory, type StoryCourt, type StoryValue } from "../../../src/lib/case-system/intakeReview";

const storyOf = (values: GuidedValues) => (typeof values.facts === "string" ? values.facts : "");
/** What the story states (intakeReview.ts statedInStory): the one story reader, read by every field below. */
const read = (values: GuidedValues, court?: StoryCourt) => quotesOf(statedInStory(storyOf(values), [], court));
/**
 * The side the story states, as the court's own word for it (the option value this court's side box holds: "applicant" /
 * "respondent", "plaintiff" / "defendant"). The story reader answers in the owner's tokens (side.ts); the words come from
 * sideWordsOf.
 */
const sideOffer = (found: StoryValue | undefined, court: "civil" | "family") => {
  const side = sideWordOf(found?.value);
  if (!found || !side) return null;
  const words = sideWordsOf(court);
  return { value: (side === "bringing" ? words.starts : words.responds).toLowerCase(), quote: found.quote };
};
/** A list the reader gives (the kinds of claim, the papers filed), in the shape offeredFiled takes. */
const listOf = (found: StoryValue | undefined) => (found && Array.isArray(found.value) ? { value: found.value, quote: found.quote } : null);

/**
 * A filed-documents answer from the story, kept to the options this form
 * offers (an option the form does not list is never offered); null when
 * none of the story's values is one of them.
 */
function offeredFiled(answer: { value: string[]; quote: string } | null, options: GuidedChoice[]) {
  const value = (answer?.value ?? []).filter((item) => options.some((option) => option.value === item));
  return answer && value.length ? { value, quote: answer.quote } : null;
}

/** The person answers the case ("respondent", "defendant", "responding party"): read by the one owner's words (caseFile/side.ts). */
const responds = (values: GuidedValues) => {
  const value = values.yourRole;
  return (Array.isArray(value) ? value : [value]).some((item) => sideWordOf(item) === "responding");
};
const has = (values: GuidedValues, key: string, ...wanted: string[]) => {
  const value = values[key];
  const list = Array.isArray(value) ? value : value ? [value] : [];
  return list.some((item) => wanted.includes(item));
};

/*
 * A family respondent's service date (2026-10-13, walkthrough V2: the chat
 * ended "That's everything we need for now" without asking when a served
 * parent was served, the day their time to answer counts from). It is kept
 * as one line of the family form's own Timeline, because the timeline is
 * what the step page already reads for dates (the one story-date reader,
 * caseFile/storyDates.ts storyDatesOf, on app/builder/page.tsx and
 * app/cases/[id]/page.tsx), so the date reaches the
 * deadline count with no new place to store it. The person sees the line in
 * their Timeline and can change it there.
 */
export { SERVED_LINE };


/** The service date kept in the timeline, or "" when none is. */
export function servedDateOf(timeline: string): string {
  const line = timeline.split("\n").find((entry) => entry.trim().startsWith(SERVED_LINE.trim()));
  return line ? line.trim().slice(SERVED_LINE.trim().length).trim() : "";
}

/** The timeline with its service-date line set to this date (replaced, never doubled). */
export function withServedDate(timeline: string, date: string): string {
  const kept = timeline.split("\n").filter((entry) => !entry.trim().startsWith(SERVED_LINE.trim()));
  while (kept.length && !kept[kept.length - 1].trim()) kept.pop();
  const cleaned = date.trim();
  return [...kept, ...(cleaned ? [`${SERVED_LINE}${cleaned}`] : [])].join("\n");
}

/** The family chat's answers that are kept in the Timeline, read back from it. */
export function familyTimelineValues(timeline: string): GuidedValues {
  return { servedDate: servedDateOf(timeline) };
}

/** The Timeline after a chat answer the Timeline keeps; null for any other answer. */
export function familyTimelineAnswer(key: string, value: string, timeline: string): string | null {
  return key === "servedDate" ? withServedDate(timeline, value) : null;
}

export function familyGuidedFields(options: { issues: GuidedChoice[]; filed: GuidedChoice[] }): GuidedField[] {
  const fields: GuidedField[] = [
    {
      key: "facts",
      label: STORY_LABEL,
      question: STORY_LABEL,
      why: "Everything else we show you starts from this, so we read it before asking anything else.",
      kind: "longtext",
      story: true,
    },
    {
      key: "yourRole",
      label: "Your side",
      fromStory: (values) => sideOffer(read(values, "family").side, "family"),
      question: "Are you starting a family case, or responding to one the other person started?",
      why: "Your side decides which forms and deadlines are yours, so we only show you your own.",
      kind: "choice",
      emptyValues: ["not-sure"],
      options: [
        { value: "applicant", label: "I'm starting it (or I want to)" },
        { value: "respondent", label: "The other person started it and I was served" },
      ],
    },
    {
      // Asked once, here, early, by the Family questions themselves (Chrome pass 3 on #550, S7: never asked, so "No" could
      // not be given and the divorce and property content showed). The triage's own words; the triage does not ask it again
      // once the case file holds the answer (statusTriage.ts selectNextTriageQuestion, mayShowQuestion).
      key: "married",
      label: "Married to the other person",
      question: MARRIED_TRIAGE_QUESTION.prompt,
      why: MARRIED_TRIAGE_QUESTION.whyAsked,
      kind: "choice",
      options: [
        { value: "yes", label: "Yes" },
        { value: "no", label: "No" },
        { value: "unsure", label: "I'm not sure" },
      ],
    },
    {
      key: "issues",
      label: "What the case is about",
      // The issues the story names, offered for one click (26 Oct re-test, case 14).
      fromStory: (values) => offeredFiled(listOf(read(values, "family").claimKind), options.issues),
      question: "What is the case about? Pick everything that applies.",
      why: "Each issue has its own forms and steps, so this keeps what you see to the ones that fit.",
      kind: "multi",
      options: options.issues,
    },
    {
      key: "filedDocuments",
      label: "What has been filed",
      // "i got served the papers last week" answers this (walkthrough FR, 2026-10-13).
      fromStory: (values) => offeredFiled(listOf(read(values, "family").filedDocuments), options.filed),
      confirmAlone: true,
      question: "Has anything been filed with the court or given to you yet?",
      why: "This tells us where your case is, so the next step we show is the right one.",
      kind: "multi",
      emptyValues: ["not-sure"],
      options: options.filed,
    },
    {
      key: "childrenInfo",
      label: "The children",
      fromStory: (values) => read(values, "family").children ?? null,
      // "our daugter": "One daughter." filled in, only the age and home asked (FR).
      partialFromStory: (values) => read(values, "family").childrenPartial ?? null,
      question: "Tell us about the children: how many, how old, and who they live with now.",
      why: "Parenting and child support depend on the children's ages and where they live.",
      kind: "longtext",
      when: (values) => has(values, "issues", "decision-making-responsibility", "parenting-time", "child-support", "relocation"),
    },
    {
      key: "servedDate",
      label: "When you were served",
      fromStory: (values) => read(values).servedDate ?? null,
      // The year is asked for here, and an answer without one is asked to
      // add it, so the step page never asks "Which year was that?" (review
      // 2026-10-13). The why says only what the site does with the date: it
      // states no law (the counted limit and its rule are on the step page).
      question: "What day were you served with the court papers, with the year (for example, October 6, 2026)? If you're not sure of the exact day, you can leave this for now.",
      why: "We use this date to work out the timing of your next step for you.",
      kind: "text",
      // Someone who has already filed their answer is past that deadline.
      when: (values) => responds(values) && !has(values, "filedDocuments", "answer"),
    },
    {
      key: "upcomingCourtDate",
      // The court's own words (Jason, 2026-10-24): "Next court date", never "Court date".
      label: "Next court date",
      fromStory: (values) => read(values, "family").courtDate ?? null,
      question: "Is there a court date coming up? If so, what is it and when?",
      why: "A date that's coming up can change what you need to do first.",
      kind: "text",
      when: (values) => responds(values) || has(values, "filedDocuments", "application", "answer", "motion-materials", "conference-brief"),
    },
    {
      key: "goal",
      label: "What you want",
      fromStory: (values) => read(values).wants ?? null,
      question: "What would you like to happen in the end?",
      why: "What you're asking for shapes what goes in your papers.",
      kind: "longtext",
    },
    {
      key: "otherParty",
      label: "The other person",
      // The question asks for a name: only a name the story gives is offered.
      fromStory: (values) => read(values, "family").otherParty ?? null,
      question: "What is the other person's name? You can leave this for later.",
      why: "It goes on your forms. Nothing else depends on it.",
      kind: "text",
    },
    {
      key: "urgent",
      label: "Anything urgent",
      question: "Is anything urgent, like a deadline this week, a safety worry, or someone about to move away with a child?",
      // Safety already answered (the home page's question, or the safety box): asked without it (5c), and without "someone
      // about to move away with a child", which is the same safety fact (the safety question asks about a child being taken
      // away; Chrome pass 3 on #550, S7: asked after "No safety concerns").
      askedWhenHeld: { fact: "safety", question: "Is anything urgent, like a deadline this week?" },
      why: "Urgent situations can have a faster route, and we show those first.",
      kind: "longtext",
    },
  ];
  // The other party is asked on its own (site owner, 27 Oct: it was only ever recorded by riding along with another answer).
  const initial = new Set(["facts", "yourRole", "issues", "childrenInfo", "filedDocuments", "documents", "servedDate", "serviceDetails", "upcomingCourtDate", "amountClaimed", "goal", "legalRemedy", "otherParty", "urgent"]);
  return fields.map(field => ({ ...field, initial: initial.has(field.key) }));
}

export function civilGuidedFields(options: { issues: GuidedChoice[]; documents: GuidedChoice[] }): GuidedField[] {
  const fields: GuidedField[] = [
    {
      key: "facts",
      label: STORY_LABEL,
      question: STORY_LABEL,
      why: "Everything else we show you starts from this, so we read it before asking anything else.",
      kind: "longtext",
      story: true,
    },
    {
      key: "yourRole",
      label: "Your side",
      fromStory: (values) => sideOffer(read(values, "civil").side, "civil"),
      question: "Are you suing someone, or is someone suing you?",
      why: "Your side decides which forms and deadlines are yours, so we only show you your own.",
      kind: "choice",
      emptyValues: ["not-sure"],
      options: [
        { value: "plaintiff", label: "I'm suing, or I want to (plaintiff)" },
        { value: "defendant", label: "Someone is suing me (defendant)" },
        { value: "moving-party", label: "I'm bringing a motion in a case" },
        { value: "responding-party", label: "I'm answering someone else's motion" },
      ],
    },
    {
      key: "documents",
      label: "What has been filed",
      // "i got served a statement of claim", "i want to sue the city" (walkthrough SW, 2026-10-13).
      fromStory: (values) => offeredFiled(listOf(read(values, "civil").filedDocuments), options.documents),
      confirmAlone: true,
      question: "Has anything been filed with the court or served yet?",
      why: "This tells us where your case is, so the next step we show is the right one.",
      kind: "multi",
      emptyValues: ["not-sure"],
      options: options.documents,
    },
    {
      key: "issues",
      label: "What the case is about",
      // The kinds the story's words name, offered for the person to confirm (Charter re-test).
      fromStory: (values) => read(values, "civil").claimKind ?? null,
      question: "What kind of case is it? Pick everything that fits.",
      why: "Different kinds of cases have different rules and forms, so this keeps what you see to the ones that fit.",
      kind: "multi",
      options: options.issues,
    },
    {
      key: "amountClaimed",
      label: "Amount",
      // The one offer reader (caseFile/storyOffers.ts); this form holds the story only, not the saved reading.
      fromStory: (values) => read(values, "civil").amount ?? null,
      question: "How much money is involved, if any?",
      why: "The amount decides which court and which procedure your case uses.",
      kind: "text",
    },
    {
      key: "serviceDetails",
      label: "When and how you were served",
      fromStory: (values) => read(values).servedDate ?? null,
      question: "When were you served with the papers, and how (in person, by mail, by email)?",
      why: "We use the date and the way you were served to count your deadline.",
      kind: "text",
      when: (values) => responds(values),
    },
    {
      key: "courtFileNumber",
      label: "Court file number",
      question: "What is the court file number on the papers? You can leave this for later.",
      why: "It goes on everything you file in this case.",
      kind: "text",
      when: (values) => has(values, "documents", "statement-claim", "statement-defence", "notice-application", "notice-motion", "order", "judgment"),
    },
    {
      key: "legalRemedy",
      label: "What you want",
      fromStory: (values) => read(values).wants ?? null,
      question: "What would you like the court to order?",
      why: "What you're asking for shapes what goes in your papers.",
      kind: "longtext",
    },
    {
      key: "otherParty",
      label: "The other side",
      // The chat's own stricter reader, then a business the story names (storyFacts.ts businessOtherSideIn).
      fromStory: (values) => read(values, "civil").otherParty ?? null,
      question: "Who is the other side (a person or a business)? You can leave the name for later.",
      why: "It goes on your forms. Nothing else depends on it.",
      kind: "text",
    },
    {
      key: "urgent",
      label: "Anything urgent",
      question: "Is anything urgent, like a deadline or hearing coming up soon?",
      why: "Urgent situations can have a faster route, and we show those first.",
      kind: "longtext",
    },
  ];
  // The other party is asked on its own (site owner, 27 Oct).
  const initial = new Set(["facts", "yourRole", "issues", "filedDocuments", "documents", "servedDate", "serviceDetails", "upcomingCourtDate", "amountClaimed", "goal", "legalRemedy", "otherParty", "urgent"]);
  return fields.map(field => ({ ...field, initial: initial.has(field.key) }));
}

export function isAnswered(field: GuidedField, value: GuidedValues[string]): boolean {
  if (Array.isArray(value)) return value.filter((item) => !(field.emptyValues ?? []).includes(item)).length > 0;
  const text = (value ?? "").trim();
  return text.length > 0 && !(field.emptyValues ?? []).includes(text);
}

/**
 * The words a field is asked in, from the record: a question that asks about a fact the case already holds as well as
 * something else is asked without that part (askedWhenHeld). Family's "Is anything urgent, like a deadline this week, a
 * safety worry, ...?" after the person said "No safety concerns" (Chrome check of #550, 5c).
 */
export function guidedQuestion(field: Pick<GuidedField, "question" | "askedWhenHeld">, file: CaseFile | null | undefined): string {
  const held = field.askedWhenHeld && file ? factStatus(file, field.askedWhenHeld.fact) : null;
  return held === "known" || held === "settled" ? field.askedWhenHeld!.question : field.question;
}

// The questions still to ask are decided by the one asker (caseFile/heldAnswer.ts missingFields).

/** The Family and Civil forms' choice lists: one copy, read by the forms and by the review (plain words, not stored values). */
/**
 * The Small Claims form's filed papers (SmallClaimsIntake.tsx), here with the other areas' lists so a
 * screen names them in words ("Anything filed yet: Yes: plaintiffs-claim", reviewer 26 Oct).
 */
export const SMALL_CLAIMS_FILED_OPTIONS: GuidedChoice[] = [
  { value: "nothing", label: "Nothing filed yet" },
  // The one label for a filed claim (the overview reads it through caseWords.ts documentInWords): filed only, as the
  // question asks; service is its own answer (Chrome check of #541, 2 Nov: "filed and served" after service was No).
  { value: "plaintiffs-claim", label: "Plaintiff’s Claim filed" },
  { value: "defence", label: "Defence already filed / received" },
  { value: "affidavit-service", label: "Affidavit of Service filed with the court" },
  { value: "offer-settle", label: "Offer to Settle prepared" },
  { value: "settlement-conference", label: "Settlement conference scheduled or completed" },
  { value: "default-judgment", label: "Default judgment step started" },
  { value: "witness-list", label: "Witness list prepared" },
  { value: "enforcement-documents", label: "Enforcement documents started" },
  { value: "not-sure", label: "Not sure" },
];

export const FAMILY_FILED_OPTIONS: GuidedChoice[] = [
  // Was "Application already filed / served", which did not say by whom, and
  // whose word "served" made the role guesser call an applicant a respondent.
  { value: "application", label: "Application filed (by either person)" },
  { value: "answer", label: "Answer / response already filed" },
  { value: "financial-statement", label: "Financial statement already completed" },
  { value: "affidavit", label: "Affidavit already prepared" },
  { value: "motion-materials", label: "Motion materials already filed" },
  { value: "conference-brief", label: "Conference brief already filed" },
  { value: "order-agreement", label: "Existing court order or agreement" },
  { value: "nothing", label: "Nothing filed yet" },
  { value: "not-sure", label: "Not sure" },
];

export const FAMILY_ISSUE_OPTIONS: GuidedChoice[] = [
  { value: "decision-making-responsibility", label: "Decision-making responsibility / custody" },
  { value: "parenting-time", label: "Parenting time / access" },
  { value: "child-support", label: "Child support" },
  { value: "spousal-support", label: "Spousal support" },
  { value: "divorce", label: "Divorce" },
  { value: "property-division", label: "Dividing property (equalization)" },
  { value: "sale-of-home", label: "Selling the family home" },
  { value: "matrimonial-home", label: "Who lives in the family home (matrimonial home, exclusive possession)" },
  { value: "safety-concerns", label: "Safety concerns" },
  { value: "relocation", label: "Relocation / moving with child" },
  { value: "disclosure", label: "Disclosure problems" },
  { value: "enforcement", label: "Enforcement / arrears" },
  { value: "adoption", label: "Adoption — step-parent, relative, or adult adoption" },
  { value: "other", label: "Other family issue" },
];

export const CIVIL_ISSUE_OPTIONS: GuidedChoice[] = [
  { value: "contract", label: "Contract / agreement dispute" },
  { value: "negligence", label: "Negligence / harm / damages" },
  { value: "institutional-negligence", label: "Institutional negligence / system failure" },
  { value: "professional-negligence", label: "Professional negligence" },
  { value: "human-rights", label: "Human Rights / discrimination" },
  { value: "disability-accommodation", label: "Disability accommodation issue" },
  { value: "employment-human-rights", label: "Employment discrimination / accommodation" },
  { value: "housing-human-rights", label: "Housing discrimination" },
  { value: "education-human-rights", label: "School / education discrimination" },
  { value: "charter", label: "Charter / constitutional issue" },
  { value: "government-public-authority", label: "Government / public authority conduct" },
  { value: "police-conduct", label: "Police / law enforcement conduct" },
  { value: "judicial-review", label: "Judicial review / review of decision" },
  { value: "tribunal-overlap", label: "Tribunal and court overlap" },
  { value: "defamation", label: "Defamation / reputational harm" },
  { value: "privacy", label: "Privacy / records / disclosure issue" },
  { value: "property", label: "Property / land / possession issue" },
  { value: "debt", label: "Debt / money owed" },
  { value: "employment", label: "Employment-related civil issue" },
  { value: "fraud-misrepresentation", label: "Fraud / misrepresentation" },
  { value: "intentional-tort", label: "Intentional harm / harassment / assault-related civil issue" },
  { value: "injunction", label: "Injunction / urgent court order" },
  { value: "estate", label: "Estate / probate / trust issue" },
  { value: "motion", label: "Motion in an existing case" },
  { value: "appeal", label: "Appeal / leave to appeal" },
  { value: "enforcement", label: "Enforcement / collection after judgment" },
  { value: "other", label: "Other civil issue" },
];

export const CIVIL_DOCUMENT_OPTIONS: GuidedChoice[] = [
  { value: "statement-claim", label: "Statement of Claim already filed / served" },
  { value: "statement-defence", label: "Statement of Defence already filed / received" },
  { value: "notice-application", label: "Notice of Application already filed / received" },
  { value: "notice-motion", label: "Notice of Motion already filed / received" },
  { value: "affidavit-service", label: "Affidavit of Service completed" },
  { value: "affidavit", label: "Affidavit already prepared" },
  { value: "tribunal-application", label: "Tribunal application already started" },
  { value: "human-rights-application", label: "Human Rights application already started" },
  { value: "judicial-review-materials", label: "Judicial review materials started" },
  { value: "demand-letter", label: "Demand letter / warning letter sent" },
  { value: "order", label: "Order already made" },
  { value: "judgment", label: "Judgment already obtained" },
  { value: "discovery", label: "Discovery / Affidavit of Documents started" },
  { value: "trial-record", label: "Trial record / trial materials started" },
  { value: "nothing", label: "Nothing filed yet" },
  { value: "not-sure", label: "Not sure" },
];
