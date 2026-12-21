"use client";

import { useIntakeRecovery, useIntakeReviewView, useIntakeState } from "../../_components/IntakeRecovery";
import TribunalNotice, { COURT_LABELS, useTribunalFirst } from "../../_components/TribunalNotice";
import { answerNow, askedAndReplied, caseFileOf, type SlotFact } from "../../../src/lib/case-system/caseFile/caseFile";
import { sideLabelOf, sideWordOf } from "../../../src/lib/case-system/caseFile/side";
import { chatMayAsk } from "../../../src/lib/case-system/caseFile/factStatus";
import { offerForQuestion } from "../../../src/lib/case-system/caseFile/offerChoice";
import { dateAnswerCheck } from "../../../src/lib/case-system/dates";
import { NOTHING_LEFT_TO_ASK } from "../../../src/lib/case-system/copy/askCopy";
import { openSituationChange } from "../../_components/SituationQuestions";
import StoryChangedNotice, { useStoryAnswersOutdated } from "../../_components/StoryChangedNotice";
import StoryGuidance from "../../_components/StoryGuidance";
import { UseSuggestion } from "../../_components/UseSuggestion";
import { useOfferChoices } from "../../_components/offerChoiceSave";

/**
 * ONE QUESTION AT A TIME, OVER THE COURT'S OWN FORM (build order Step 2C,
 * 2026-10-12).
 *
 * Family and civil had only long forms, so every family and civil walkthrough
 * case failed the finish line's conversation check ("acknowledges what the
 * person said, asks one question at a time, says why a question matters").
 * This is a conversation layer over the SAME form state, not a second intake:
 * each question reads and writes one of the form's own fields, so the case
 * record, the analysis and what is saved are exactly what the form produces.
 *
 * - A question whose field already has a value (from the story hand-off, the
 *   saved case on "Update your story", or an earlier answer) is never asked;
 *   it is listed under "What we already have", where the person can change it.
 * - Each question says why it matters, in plain words about what the site does
 *   with the answer -- never a statement of law.
 * - "Skip" is always there; a skipped question is not asked again this visit.
 * - Nothing here calls a model.
 */

import { useMemo } from "react";

import { officialUrl, sourceName, type RuleCitation } from "@/src/lib/case-system/stage-map/citations";

export type GuidedChoice = { value: string; label: string };

export type GuidedField = {
  /** The form field this question fills. */
  key: string;
  /** Initial orientation versus optional later detail. */
  initial?: boolean;
  question: string;
  /**
   * The words asked instead when the case already holds `fact` (guidedFields.ts guidedQuestion): the question without
   * the part that fact answers, so nothing the person said is asked again (Chrome check of #550, 5c).
   */
  askedWhenHeld?: { fact: SlotFact; question: string };
  /** Why it matters, in plain words about what the answer is used for. */
  why: string;
  kind: "text" | "longtext" | "choice" | "multi";
  /** This box takes the person's story: it shows the one story guidance (copy/storyGuidance.ts). */
  story?: boolean;
  options?: GuidedChoice[];
  /** Asked only when this holds for the current values. */
  when?: (values: GuidedValues) => boolean;
  /** Values that count as "not answered yet" (for example "not-sure"). */
  emptyValues?: string[];
  /** Short label for "What we already have". */
  label: string;
  /**
   * The answer the person's own story already gives, with the words it came
   * from (2026-10-13, walkthrough: the chat asked "How much money is
   * involved?" after the story said $68,000). Offered for one click -- "From
   * what you told us: ... Is that right?" -- never filled in unseen.
   */
  fromStory?: (values: GuidedValues) => { value: string | string[]; quote: string } | null;
  /**
   * A reading that goes beyond the words (being served is read as an application
   * having been filed): always its own "Is that right?", never folded into one
   * confirmation with answers the sentence states outright (re-test 2026-10-18).
   */
  confirmAlone?: boolean;
  /**
   * For a text answer the site cannot use as given, what to add, asked
   * before it is kept (review 2026-10-13: "october 6" for the day served was
   * kept with no year, and the step page then asked "Which year was that?").
   * Null when the answer can be kept. A story answer that needs more is not
   * offered for one click; the question is asked instead.
   */
  needsMore?: (value: string) => string | null;
  /**
   * Part of the answer the story gives, when it does not give all of it
   * (walkthrough run 38525903567, FR: "our daugter" was followed by "Tell us
   * about the children: how many, how old ..."). The part it gives is filled
   * in, editable, and only the rest is asked. Never kept unseen: it is saved
   * only when the person presses Next.
   */
  partialFromStory?: (values: GuidedValues) => { prefill: string; question: string; quote: string } | null;
};

/** What a text answer still needs before it is kept, or null (GuidedField.needsMore). */
export function answerNeedsMore(field: GuidedField, value: string | string[]): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  // A field's own check, else the one check every date box uses (dates.ts).
  // Family's served date is counted from (the Timeline line): one date, as every counted box.
  return field.needsMore ? field.needsMore(value.trim()) : dateAnswerCheck(field.question, value.trim(), { oneDate: field.key === "servedDate" });
}

export type GuidedValues = Record<string, string | string[] | undefined>;

export { isAnswered } from "./guidedFields";
import { guidedQuestion, isAnswered } from "./guidedFields";
import { missingFields } from "../../../src/lib/case-system/caseFile/heldAnswer";
import { isTypedUnsure } from "../../../src/lib/case-system/caseFile/unsureAnswer";

/**
 * `text` cut to at most `max` characters at the end of a whole word, with an
 * ellipsis; unchanged when it fits. Never mid-word (walkthrough run
 * 38525903567: "how do i get it l…").
 */
export function cutAtWord(text: string, max: number): string {
  if (text.length <= max) return text;
  const room = text.slice(0, max + 1);
  const lastBreak = room.search(/\s+\S*$/);
  const head = lastBreak > 0 ? room.slice(0, lastBreak) : room.slice(0, max);
  return `${head.replace(/[\s,;:.\u2014-]+$/, "")}…`;
}

/**
 * A plain line repeating the answer back, so the person sees it was heard.
 * A long answer in their own words is not pasted back cut short, typos and
 * all (walkthrough run 38525903567, FM and FR: "Got it: ... how do i get it
 * l…", "...our daugter..."): it is named instead. Anything else that is too
 * long is cut at a whole word.
 */
export function acknowledgement(field: GuidedField, value: string | string[]): string {
  const labels = (Array.isArray(value) ? value : [value])
    .map((item) => field.options?.find((option) => option.value === item)?.label ?? item)
    .filter(Boolean);
  if (labels.length === 0) return "Okay, we'll leave that for now.";
  const shown = labels.join("; ");
  if (shown.length <= 160) return `Got it: ${withFullStop(shown)}`;
  if (field.kind === "longtext" && !Array.isArray(value)) return `Got it. We have ${field.label.charAt(0).toLowerCase()}${field.label.slice(1)}, in your own words.`;
  return `Got it: ${withFullStop(cutAtWord(shown, 157))}`;
}

/** The text with one closing full stop: "Leo, age 7." was shown as "Leo, age 7.." (#470 re-test). */
export function withFullStop(text: string): string {
  return /[.!?…]$/.test(text.trim()) ? text.trim() : `${text.trim()}.`;
}

/** What the transcript shows above an answer: the question, or for an answer confirmed from the story, that it came from the story. */
export function heardAs(field: GuidedField, fromStory: boolean): string {
  // 2026-10-13 (walkthrough R2): a one-click "Yes" was listed under the full
  // question ("Are you starting a family case...?"), so the transcript read
  // as though the question the story answered had been asked again.
  return fromStory ? `${field.label}, from what you told us` : field.question;
}

function display(field: GuidedField, value: GuidedValues[string], court?: string): string {
  // A held side is shown through the one function (side.ts sideLabelOf), never as the option's own label (row 99, side finish 2).
  if (field.label === "Your side" && typeof value === "string") {
    const held = sideLabelOf(sideWordOf(value), court);
    if (held) return held;
  }
  const list = Array.isArray(value) ? value : value ? [value] : [];
  const shown = list.map((item) => field.options?.find((option) => option.value === item)?.label ?? item).join("; ");
  return cutAtWord(shown, 160);
}

export default function GuidedFormChat({
  fields,
  values,
  onAnswer,
  onDone,
  onShowForm,
  busy = false,
  doneLabel = "Continue to your next steps",
  closing = null,
  fromStart = [],
  startWords = {},
  tribunalCourt,
}: {
  fields: readonly GuidedField[];
  values: GuidedValues;
  onAnswer: (key: string, value: string | string[]) => void;
  /** The form's own Continue: the same path as the long form. */
  onDone: () => void;
  onShowForm: () => void;
  busy?: boolean;
  doneLabel?: string;
  /** A plain answer to what the person asked, said when the questions are done, with the rules it restates (motionToChange.ts chatClosingFor). */
  closing?: { say: string; rules: RuleCitation[] } | null;
  /** Fields the situation questions answered (situation.ts): their Change opens those questions. */
  fromStart?: readonly string[];
  /**
   * The start answers' own words for a field set there ("I started this case (applicant)" for a case
   * already going), shown instead of the field's option label ("I'm starting it (or I want to)",
   * 26 Oct re-test, case 16). From situationAnswers, the one place they are worded.
   */
  startWords?: Readonly<Record<string, string | undefined>>;
  /**
   * The court this chat belongs to (Family, Civil): with it, the one tribunal rule runs on the story before the first
   * follow-up question, and a matter it gives to a tribunal is said first (C1, site owner 9 Nov 2026).
   */
  tribunalCourt?: keyof typeof COURT_LABELS;
}) {
  // The story is this chat's own first answer ("facts"), read from the values it was given.
  const tribunalFirst = useTribunalFirst(typeof values.facts === "string" ? values.facts : "");
  const [skipped, setSkipped] = useIntakeState<Set<string>>("form-chat", "skipped", new Set());
  // The conversation as it went: each question and the field it was about (`key`; older entries are
  // matched by their words). What is SHOWN under each is the answer the case holds now (heardNow below).
  const [heard, setHeard] = useIntakeState<{ question: string; reply: string; key?: string }[]>("form-chat", "heard", []);
  const [changing, setChanging] = useIntakeState<string | null>("form-chat", "changing", null);
  // Story answers the person said were not right: asked plainly instead.
  const [notFromStory, setNotFromStory] = useIntakeState<Set<string>>("form-chat", "notFromStory", new Set());
  // Offers already answered (this visit or an earlier one): never made again.
  const offerChoices = useOfferChoices();
  // What the answer just given still needs (answerNeedsMore), shown under the box.
  const [needsMore, setNeedsMore] = useIntakeState<string | null>("form-chat", "needsMore", null);
  // Questions whose story-filled part the person has edited (partialFromStory).
  const [edited, setEdited] = useIntakeState<Set<string>>("form-chat", "edited", new Set());

  // Known when this opened: listed, not asked (the story, the saved case).
  const [knownAtStart] = useIntakeState("form-chat", "knownAtStart", () =>
    fields.filter((field) => (field.when ? field.when(values) : true) && isAnswered(field, values[field.key])).map((field) => field.key),
  );

  // The case file is the one gate (caseFile.ts): a fact the person gave anywhere else, or
  // said "not sure" to, is not asked here; this chat's own answers and skips are in it too.
  const reviewView = useIntakeReviewView();
  const recovery = useIntakeRecovery();
  // The one continue rule (intakeReview.ts continueNeeds): this route's continue is held while the review still needs something.
  const checkpoint = reviewView?.checkpoint ?? null;
  const savedMaster = recovery?.getSavedMaster() ?? undefined;
  // The saved case's own case file (its saved position too), as the review and the case page read it.
  const caseFile = useMemo(() => (checkpoint ? caseFileOf(checkpoint, savedMaster) : null), [checkpoint, savedMaster]);
  /**
   * Each field's answer as the case holds it NOW (rule 5, newest wins): the person's latest change of its
   * fact (caseFile.ts answerNow, the change record) over this form's own value. Every place this chat repeats
   * an answer back reads it, never the words it said when the answer was first given (founder's Chrome check
   * of #536, 1 Nov: "Got it: Contract / agreement dispute." after the kind was changed in the review).
   */
  const shownValues = useMemo<GuidedValues>(() => Object.fromEntries(fields.map((field) => {
    const now = answerNow(caseFile, field.key, values[field.key]);
    return [field.key, now.removed ? undefined : (now.value as GuidedValues[string])];
  })), [caseFile, fields, values]);
  const heldElsewhere = useMemo(() => {
    if (!checkpoint || !caseFile) return new Set<string>();
    // The one gate for every chat (factStatus.ts chatMayAsk, the one function): a fact the file holds,
    // answered or "not sure", is not asked here, not even as the story's suggestion ("Is that right?";
    // site owner, 31 Oct: a not-sure fact is asked nowhere again, which replaced the story's one more offer).
    return new Set(fields.filter((field) => !isAnswered(field, values[field.key]) && !chatMayAsk(caseFile, field.key)).map((field) => field.key));
  }, [checkpoint, caseFile, fields, values]);
  // The conversation check (caseFile.ts askedAndReplied): a question this chat asked and the person replied to is not asked again.
  const replied = useMemo(() => heard.flatMap(({ question, reply }) => [{ role: "assistant", text: question }, { role: "user", text: reply }]), [heard]);
  // Each question in the words the record leaves to ask (guidedQuestion: a part the case already holds is not asked).
  const pending = useMemo(() => missingFields(null, fields, values, skipped, isAnswered).map((field) => ({ ...field, question: guidedQuestion(field, caseFile) })).filter((field) => !heldElsewhere.has(field.key) && !askedAndReplied(replied, field.question)), [fields, values, skipped, heldElsewhere, replied, caseFile]);
  const current = changing ? fields.find((field) => field.key === changing) ?? null : pending[0] ?? null;
  // A follow-up question (anything after the story itself) waits behind the tribunal notice until the person sets it aside.
  const tribunalShown = Boolean(tribunalCourt && tribunalFirst.tribunal && current && current.key !== "facts" && !changing);
  const questionHeld = tribunalShown && tribunalFirst.held;
  // An unsent reply belongs to its question, including when the form changes which question comes next.
  const [drafts, setDrafts] = useIntakeState<Record<string, string | string[]>>("form-chat", "drafts", {});
  const draft = drafts[current?.key ?? "complete"] ?? "";
  function setDraft(value: string | string[], key = current?.key ?? "complete") {
    setDrafts((previous) => ({ ...previous, [key]: value }));
  }

  function answer(value: string | string[], fromStory = false) {
    if (!current) return;
    const cleaned = Array.isArray(value) ? value : value.trim();
    // Changing an answer and keeping it: nothing new was said.
    if (changing && ((Array.isArray(cleaned) && cleaned.length === 0) || cleaned === "")) {
      setDraft("");
      setChanging(null);
      setNeedsMore(null);
      return;
    }
    const more = answerNeedsMore(current, cleaned);
    if (more) {
      setNeedsMore(more);
      setDraft(cleaned);
      return;
    }
    setNeedsMore(null);
    // "I do not know yet" typed is the same as "Skip, I'm not sure": recorded as not sure, never as the answer
    // (the one reader, unsureAnswer.ts; founder's Chrome check of #541, 2 Nov).
    if ((Array.isArray(cleaned) && cleaned.length === 0) || cleaned === "" || isTypedUnsure(cleaned)) {
      setSkipped((now) => new Set(now).add(current.key));
      setHeard((now) => [...now, { question: current.question, reply: "Okay, we'll leave that for now.", key: current.key }]);
    } else {
      onAnswer(current.key, cleaned);
      setHeard((now) => [...now, { question: heardAs(current, fromStory), reply: acknowledgement(current, cleaned), key: current.key }]);
    }
    setDraft("");
    setChanging(null);
  }

  /*
   * ONE SENTENCE, ONE CONFIRMATION. "I was served with her Application on October
   * 9, 2026" answers your side, what has been filed and the day you were served;
   * asking "Is that right?" three times about the same sentence read as not
   * listening (PR #463 re-test, 2026-10-18). Pending questions the same sentence
   * answers are offered together; "Yes" records each, "No" asks this one plainly.
   */
  function storyGroup(quote: string) {
    // Including a question the group itself makes due: accepting "I was served"
    // as your side is what makes "what day were you served" a question at all.
    const group: { field: GuidedField; offer: { value: string | string[]; quote: string } }[] = [];
    const assumed: GuidedValues = { ...values };
    for (let changed = true; changed;) {
      changed = false;
      for (const field of fields) {
        // Only questions this chat asks: a field outside them rode along with "Yes" and was lost with
        // "No" (Charter re-test 27 Oct: the other party, bundled with "What you want", never asked again).
        if (field.initial === false) continue;
        // A "pick everything" question is never answered inside a group: its boxes are shown, so more than one can be
        // picked (Chrome check of production c38e69fd, B6: "Use the suggestion" for the amount took the kind too).
        if (group.some((item) => item.field.key === field.key) || notFromStory.has(field.key) || skipped.has(field.key) || heldElsewhere.has(field.key) || field.confirmAlone || field.kind === "multi") continue;
        if ((field.when && !field.when(assumed)) || isAnswered(field, assumed[field.key])) continue;
        const offer = field.fromStory?.(assumed) ?? null;
        if (!offer || offer.quote !== quote || answerNeedsMore(field, offer.value)) continue;
        group.push({ field, offer });
        assumed[field.key] = offer.value;
        changed = true;
      }
    }
    return group;
  }
  function acceptGroup(group: { field: GuidedField; offer: { value: string | string[] } }[]) {
    for (const { field, offer } of group) onAnswer(field.key, offer.value);
    setHeard((now) => [...now, ...group.map(({ field, offer }) => ({ question: heardAs(field, true), reply: acknowledgement(field, offer.value), key: field.key }))]);
    setDraft("");
    setChanging(null);
  }

  // Answers based on an earlier version of the story (storyBasis.ts): not shown, not asked from.
  const storyChanged = useStoryAnswersOutdated();

  const known = fields.filter((field) => knownAtStart.includes(field.key) && isAnswered(field, shownValues[field.key]));

  /**
   * The conversation as shown: each field once, at its latest place, with the answer the case holds now
   * (shownValues): "Got it: <the newest answer>", or nothing of an answer the person removed.
   */
  const heardNow = (() => {
    const fieldOf = (item: { question: string; key?: string }) => fields.find((field) => (item.key ? field.key === item.key : field.question === item.question || heardAs(field, true) === item.question));
    const rows = heard.map((item) => {
      const field = fieldOf(item);
      if (!field) return { ...item, id: item.question };
      const now = answerNow(caseFile, field.key, values[field.key]);
      const value = shownValues[field.key];
      const reply = now.removed ? "You removed this answer." : value !== undefined && isAnswered(field, value) ? acknowledgement(field, value) : "Okay, we'll leave that for now.";
      return { question: now.changed ? `${field.label}, as you changed it` : item.question, reply, id: field.key };
    });
    return rows.filter((row, index) => !rows.slice(index + 1).some((later) => later.id === row.id));
  })();

  if (storyChanged) {
    return (
      <div data-testid="guided-form-chat" className="rounded-3xl border border-[#cde7dc] bg-[#f8fcfa] p-5">
        <h3 className="text-lg font-bold text-[#10231f]">A few questions, one at a time</h3>
        <StoryChangedNotice where="questions" />
      </div>
    );
  }

  return (
    <div data-testid="guided-form-chat" className="rounded-3xl border border-[#cde7dc] bg-[#f8fcfa] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-bold text-[#10231f]">A few questions, one at a time</h3>
        <button type="button" data-testid="guided-form-show-form" onClick={onShowForm} className="text-sm font-semibold text-[#2f7d67] underline">
          Show the whole form instead
        </button>
      </div>

      {known.length > 0 ? (
        <div data-testid="guided-form-known" className="mt-4 rounded-2xl border border-[#d8e6df] bg-white p-4">
          <p className="text-sm font-semibold text-[#16302b]">What we already have from what you told us</p>
          <ul className="mt-2 space-y-1 text-sm text-[#2b4640]">
            {known.map((field) => (
              <li key={field.key}>
                <span className="font-semibold">{field.label}:</span> <span data-fact={field.label === "Your side" ? "side" : undefined}>{(fromStart.includes(field.key) && startWords[field.key]) || display(field, shownValues[field.key], tribunalCourt)}</span>{" "}
                <button
                  type="button"
                  data-testid="guided-form-known-change"
                  onClick={() => {
                    // An answer given in the situation questions changes there, in its one place (step 2).
                    if (fromStart.includes(field.key)) { openSituationChange(); return; }
                    setChanging(field.key);
                    setDraft(shownValues[field.key] ?? (field.kind === "multi" ? [] : ""), field.key);
                  }}
                  className="text-[#2f7d67] underline"
                >
                  Change
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {heardNow.length > 0 ? (
        <ol className="mt-4 space-y-2 text-sm">
          {heardNow.map((item, index) => (
            <li key={`${item.question}-${index}`}>
              <p className="text-[#4d675f]">{item.question}</p>
              <p data-testid="guided-form-ack" className="font-semibold text-[#16302b]">{item.reply}</p>
            </li>
          ))}
        </ol>
      ) : null}

      {tribunalShown && tribunalCourt && tribunalFirst.tribunal ? (
        <TribunalNotice
          tribunal={tribunalFirst.tribunal}
          courtLabel={COURT_LABELS[tribunalCourt]}
          context="GuidedFormChat:tribunal-first"
          onContinue={questionHeld ? tribunalFirst.setAside : undefined}
        />
      ) : null}

      {questionHeld ? null : current ? (
        <div data-testid="guided-form-question" data-key={current.key} className="mt-5 rounded-2xl border-2 border-[#2f7d67] bg-white p-4">
          {(() => {
            // An offer already answered (this visit or an earlier one) is not made again: the question is asked plainly.
            const offered = !changing && !notFromStory.has(current.key) && !offerChoices.choiceOf(`chat-story:${current.key}`) ? current.fromStory?.(values) ?? null : null;
            if (!offered || answerNeedsMore(current, offered.value)) return null;
            const words = (field: GuidedField, value: string | string[]) => (Array.isArray(value) ? value : [value])
              .map((item) => field.options?.find((option) => option.value === item)?.label ?? item)
              .join("; ");
            const together = current.confirmAlone ? [] : storyGroup(offered.quote);
            const group = together.some(({ field }) => field.key === current.key) ? together : [{ field: current, offer: offered }];
            // Three explicit choices (site owner, 11 Nov 2026): Yes keeps it; No, that's not right asks it once;
            // I'm not sure records not sure for this question (never asked again, "add it when you know").
            // The one three-choice control every offer is made with (UseSuggestion.tsx; 14 Nov 2026) draws the box and the
            // question too, so they never show without the buttons (PR #550 CI).
            return (
              <UseSuggestion
                offer={{ key: `chat-story:${current.key}`, fact: null }}
                testId="guided-form-from-story-yes"
                noTestId="guided-form-from-story-no"
                unsureTestId="guided-form-from-story-unsure"
                onUse={() => (group.length > 1 ? acceptGroup(group) : answer(offered.value, true))}
                onNo={() => setNotFromStory((now) => new Set(now).add(current.key))}
                onUnsure={() => answer(current.kind === "multi" ? [] : "")}
                className="rounded-xl bg-[#2f7d67] px-4 py-2 text-sm font-semibold text-white"
                frame={{ testId: "guided-form-from-story", attrs: { "data-value": JSON.stringify(offered.value), "data-group": group.map(({ field }) => field.key).join(" ") } }}
                ask={<>
                  {group.map(({ field, offer }) => <span key={field.key} className="block font-semibold text-[#10231f]">{field.label}: {cutAtWord(words(field, offer.value), 160)}</span>)}
                  <span className="mt-1 mb-3 block text-sm text-[#4d675f]">
                    From what you told us: &ldquo;{cutAtWord(offered.quote, 200)}&rdquo; Is that right?
                  </span>
                </>}
              />
            );
          })() ?? (() => {
          // Part of the answer from the story, OFFERED (owner, 31 Oct: never typed into the box
          // unseen); only the rest is asked. The box starts empty until the person uses it or types.
          const partial = !changing && !notFromStory.has(current.key) && !offerChoices.choiceOf(`chat-partial:${current.key}`) ? current.partialFromStory?.(values) ?? null : null;
          const boxValue = partial && !edited.has(current.key) ? "" : typeof draft === "string" ? draft : "";
          const editBox = (text: string) => {
            setEdited((now) => new Set(now).add(current.key));
            setDraft(text);
          };
          return (
          <>
          <p className="font-semibold text-[#10231f]">{partial ? partial.question : current.question}</p>
          {/* The quote and its offer are one control (UseSuggestion.tsx): once used, typed over or answered, both go. */}
          {partial && !edited.has(current.key) ? (
            <UseSuggestion offer={offerForQuestion(`chat-partial:${current.key}`, current.key)} testId="guided-form-partial-use" what={partial.prefill} onUse={() => editBox(partial.prefill)} className="mt-2 rounded-xl border border-[#2f7d67] bg-white px-4 py-2 text-left text-sm font-semibold text-[#2f7d67]"
              ask={<span data-testid="guided-form-partial-from-story" className="mt-1 mb-2 block text-sm text-[#4d675f]">From what you told us: &ldquo;{cutAtWord(partial.quote, 200)}&rdquo; You can use what that says, then add the rest.</span>} />
          ) : null}
          <p className="mt-1 text-sm text-[#4d675f]">Why we ask: {current.why}</p>
          {current.story ? <StoryGuidance id="guided-form-story-guidance" length={String(boxValue ?? "").length} /> : null}
          {current.kind === "choice" ? (
            <div className="mt-3 grid gap-2">
              {(current.options ?? []).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  data-testid={`guided-option-${option.value}`}
                  // The answer it holds is marked, so changing it shows what it was (#471 re-test).
                  aria-pressed={shownValues[current.key] === option.value}
                  onClick={() => answer(option.value)}
                  className="rounded-xl border border-[#d8e6df] px-4 py-2 text-left text-sm font-semibold text-[#16302b] hover:border-[#2f7d67] aria-pressed:bg-[#e3efe9] aria-pressed:text-[#10231f]"
                >
                  {option.label}
                </button>
              ))}
            </div>
          ) : current.kind === "multi" ? (
            <div className="mt-3 grid gap-2 md:grid-cols-2">
              {(current.options ?? []).map((option) => {
                const list = Array.isArray(draft) ? draft : [];
                const on = list.includes(option.value);
                return (
                  <label key={option.value} className="flex items-start gap-2 text-sm text-[#16302b]">
                    <input
                      type="checkbox"
                      data-testid={`guided-check-${option.value}`}
                      checked={on}
                      onChange={() => setDraft(on ? list.filter((item) => item !== option.value) : [...list, option.value])}
                      className="mt-1"
                    />
                    {option.label}
                  </label>
                );
              })}
            </div>
          ) : current.kind === "longtext" ? (
            <textarea
              aria-label={partial ? partial.question : current.question}
              aria-describedby={current.story ? "guided-form-story-guidance" : undefined}
              value={boxValue}
              onChange={(event) => editBox(event.target.value)}
              className="mt-3 min-h-28 w-full rounded-2xl border border-[#d8e6df] px-4 py-3"
            />
          ) : (
            <input
              aria-label={partial ? partial.question : current.question}
              value={boxValue}
              onChange={(event) => editBox(event.target.value)}
              className="mt-3 w-full rounded-2xl border border-[#d8e6df] px-4 py-3"
            />
          )}
          {needsMore ? (
            <p data-testid="guided-form-needs-more" className="mt-2 text-sm font-semibold text-[#8a4b12]">
              {needsMore}
            </p>
          ) : null}
          <div className="mt-3 flex flex-wrap gap-2">
            {current.kind !== "choice" ? (
              <button
                type="button"
                data-testid="guided-form-next"
                onClick={() => answer(current.kind === "multi" ? draft : boxValue)}
                className="rounded-xl bg-[#2f7d67] px-4 py-2 text-sm font-semibold text-white"
              >
                Next
              </button>
            ) : null}
            <button
              type="button"
              data-testid="guided-form-skip"
              onClick={() => answer(current.kind === "multi" ? [] : "")}
              className="rounded-xl border border-[#d8e6df] bg-white px-4 py-2 text-sm font-semibold text-[#2f7d67]"
            >
              {changing ? "Keep what I had" : "Skip, I'm not sure"}
            </button>
          </div>
          </>
          );
          })()}
        </div>
      ) : (
        <div className="mt-5">
          {closing ? (
            <div data-testid="guided-form-closing" className="mb-3 rounded-2xl border border-[#cde7dc] bg-white p-4">
              <p className="text-sm font-semibold leading-6 text-[#16302b]">{closing.say}</p>
              <details className="mt-2 text-xs leading-5 text-[#4d675f]">
                <summary className="cursor-pointer">The rules this restates</summary>
                <ul className="mt-1 space-y-2">
                  {closing.rules.map((rule) => (
                    <li key={rule.pinpoint}>
                      &ldquo;{rule.quote}&rdquo;{" "}
                      <a href={officialUrl(rule)} target="_blank" rel="noreferrer" className="underline">
                        {sourceName(rule)}
                      </a>
                      , {rule.pinpoint}
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          ) : null}
          <p data-testid="guided-nothing-left" className="text-sm text-[#16302b]">{NOTHING_LEFT_TO_ASK} You can change any answer above.</p>
          <button
            type="button"
            data-testid="guided-form-done"
            onClick={onDone}
            disabled={busy}
            className="mt-3 rounded-2xl bg-[#2f7d67] px-6 py-3 font-semibold text-white disabled:opacity-60"
          >
            {busy ? "Reading what you told us..." : doneLabel}
          </button>
        </div>
      )}
    </div>
  );
}
