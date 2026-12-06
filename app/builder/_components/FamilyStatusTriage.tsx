"use client";
import { useIntakeRecovery, useIntakeReviewView, useSituation } from "../../_components/IntakeRecovery";
import { offerForQuestion } from "../../../src/lib/case-system/caseFile/offerChoice";
import { sideOf } from "../../../src/lib/case-system/situation/situation";
import { personWordsOnly } from "../../../src/lib/case-system/personWords";
import { reviewPhase, statedInStory } from "../../../src/lib/case-system/intakeReview";
import { askedQuestionsOf, caseFileOf, heldLocation } from "../../../src/lib/case-system/caseFile/caseFile";
import { withCaseFileAnswers } from "../../../src/lib/case-system/caseFile/triageFromCaseFile";

/**
 * The family status-and-routing triage, on screen.
 *
 * WHY IT EXISTS AND WHERE IT SITS. `family/statusTriage.ts` was built, sourced,
 * verified and mutation-covered — and it had no screen. Its only importer was
 * its own verification suite, so the suite passed while no user could reach a
 * question of it. This is that screen; the module is unchanged.
 *
 * It sits ABOVE FamilyIntake and does not block it. The routing question does
 * come before the claim question in family law — that is the module's whole
 * premise — but the module RECORDS FACTS and gates nothing downstream, so
 * putting a multi-step form in front of a user who wants to look around would
 * be a cost with no matching benefit. A visible prompt, answerable or
 * dismissable, and the intake stays open the whole time.
 *
 * WHAT THIS COMPONENT MUST NOT DO. Four things, enumerated in the module as
 * TRIAGE_NON_CONCLUSIONS and asserted by verifyStatusTriage:
 *
 *   - never state that a statutory definition is satisfied
 *   - never say which court the user must use
 *   - never say a proceeding is or is not available to them
 *   - never compute a duration from their dates
 *
 * The one that bites hardest in UI is the municipality list. All 24 rows render,
 * always. Filtering to the user's own match would feel like good UX and would
 * write "your case goes to the Family Court" into the experience without ever
 * saying it — a conclusion that cannot be argued with because it was never
 * stated. `matchesRecordedAnswer` highlights a row; it never removes the others.
 *
 * DISMISSAL NEVER EXPIRES. Same rule as event candidates: silence is not "no".
 * A user who dismisses this sees it again only if they ask for it.
 */

import { useState } from "react";

import {
  buildTriageOutcome,
  emptyStatusRecord,
  livedTogetherFromStory,
  separatedFromStory,
  partialDateWords,
  readPartialDate,
  selectNextTriageQuestion,
  type FamilyStatusRecord,
  type TriageQuestion,
  type TriageQuestionId,
} from "../../../src/lib/case-system/family/statusTriage";
import { storyQuoteFor, storySuggestionFor } from "../../../src/lib/case-system/family/triageStoryQuote";
import { UseSuggestion } from "../../_components/UseSuggestion";
import { useOfferChoices } from "../../_components/offerChoiceSave";
import { OFFER_CHOICES } from "../../../src/lib/case-system/copy/suggestionCopy";
import { publicSourceUrl } from "../../../src/lib/content-library/publicSourceUrl";

export type FamilyTriageState = {
  record: FamilyStatusRecord;
  /** Set when the user puts the triage away. Never cleared by time. */
  dismissed: boolean;
};

export function emptyTriageState(): FamilyTriageState {
  return { record: emptyStatusRecord(), dismissed: false };
}

/** Tolerant of anything previously persisted, including nothing. */
export function triageStateFromStored(value: unknown): FamilyTriageState {
  const empty = emptyTriageState();
  if (!value || typeof value !== "object") return empty;

  const stored = value as Partial<FamilyTriageState>;
  const record =
    stored.record && typeof stored.record === "object"
      ? { ...empty.record, ...stored.record }
      : empty.record;

  return { record, dismissed: stored.dismissed === true };
}

type Props = {
  state: FamilyTriageState;
  onChange: (next: FamilyTriageState) => void;
  /**
   * The city the user confirmed on Home, offered in "Where you live" so they
   * are not asked it twice (page review, 2026-10-07). Still recorded only
   * when they press Record.
   */
  homeCity?: string;
  /** The user's own story, quoted beside a question it answers. Never applied. */
  story?: string;
};


function Citations({ items }: { items: { label: string; sourceUrl: string }[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
      {items.map((citation) => (
        <li key={citation.sourceUrl + citation.label}>
          <a
            className="text-[#2f7d67] underline"
            href={publicSourceUrl(citation.sourceUrl)}
            target="_blank"
            rel="noreferrer"
          >
            {citation.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** The person's story says a family court order already exists. */
import { existingFamilyOrder, existingFamilyOrderQuote } from "../../../src/lib/case-system/familyStoryReading";
import { sideFromStory } from "./storyAnswers";
import { IS_THIS_RIGHT_AFTER, IS_THIS_RIGHT_BEFORE, WHY_ASKED_HIDE, WHY_ASKED_SHOW } from "../../../src/lib/case-system/copy/askCopy";
export { existingFamilyOrder };



export default function FamilyStatusTriage({ state, onChange, homeCity = "", story = "" }: Props) {
  const review = useIntakeReviewView();
  const [situation] = useSituation();
  const confirmed = Boolean(review && reviewPhase(review.workflowStatus, review.checkpoint) === "user-confirmed");
  const [showWhy, setShowWhy] = useState(false);
  // While the story's own answer is offered ("No children", "you were married to each other"), only the offer is shown:
  // never the question beside it (C9, Chrome check of #560, 4a and 4b). After "No, that's not right" the question is asked.
  const offerChoices = useOfferChoices();
  // What the one story reader states ("No children"), for the story's own answers (triageStoryQuote.ts storyAnswerFor).
  const storyStated = statedInStory(story);
  const suggestionWaiting = (id: string) => Boolean(storySuggestionFor(id, story, storyStated)) && !offerChoices.choiceOf(`triage:${id}`);
  const [dateStart, setDateStart] = useState("");
  const [dateEnd, setDateEnd] = useState("");
  const [userMunicipality, setUserMunicipality] = useState(homeCity);
  const [otherMunicipality, setOtherMunicipality] = useState("");

  const { record: ownRecord, dismissed } = state;
  // The case file is the one gate (caseFile.ts): whether there are children, or a marriage,
  // given anywhere else (the form, the questions one at a time) is not asked here again.
  // With the saved case too (getSavedMaster), so an answer kept only on the saved row counts (finding 7).
  const recovery = useIntakeRecovery();
  const file = review ? caseFileOf(review.checkpoint, recovery?.getSavedMaster() ?? undefined) : null;
  const fromFile = file ? withCaseFileAnswers(ownRecord, file) : ownRecord;
  // The lived-together dates the story gives are used, never asked again (B3); "Change" asks them with the story's words
  // in the boxes. Read over the record like the case file's answers, never copied into it.
  const [changingDates, setChangingDates] = useState(false);
  const storyDates = ownRecord.cohabitationStart === null && !changingDates ? livedTogetherFromStory(story) : null;
  // Where the person lives is the city they gave on Home ("City or municipality"), the case record's city: a recorded
  // answer, read over the triage record and never asked here again (Chrome check of #545 at 7bce410, 3.4d).
  // Read through the case file's one reader (heldLocation, C9); the passed-in copy only when there is no case file yet.
  const cityHeld = heldLocation(file)?.city.trim() || homeCity.trim();
  const fromHome = fromFile.userMunicipality === null && cityHeld ? { ...fromFile, userMunicipality: cityHeld } : fromFile;
  const record = storyDates ? { ...fromHome, cohabitationStart: storyDates.start, cohabitationEnd: storyDates.end } : fromHome;
  // Questions set aside on this page with "I'd rather not answer yet": the next one is asked (statusTriage.ts).
  const [deferred, setDeferred] = useState<ReadonlySet<TriageQuestionId>>(new Set());
  // Each question through the one function: one whose fact is known or settled anywhere is not asked here again.
  const question = selectNextTriageQuestion(record, deferred, file);
  const outcome = buildTriageOutcome(record);
  // Someone who already has a family court order (a motion to change, support
  // not being paid) is not choosing where to START a case; the start-a-case
  // court statutes and municipality list were the first thing they read
  // (held-back walkthrough, 2026-10-09). Hidden for them, with a line saying so.
  // Only the person's words are quoted "From your story", never a site question saved with it (personWords.ts).
  const orderQuote = existingFamilyOrderQuote(personWordsOnly(story, askedQuestionsOf(review?.checkpoint)));
  const hasOrderAlready = orderQuote !== null;
  // The rules about where to start a case are for someone starting one: shown
  // once their story is known and says they are, not before and not to a
  // person responding (walkthrough run 38470954003: they led the page for a
  // respondent and for a parent changing a support order).
  // The situation answer is the side; the story only where there is none (step 2).
  const answeredSide = sideOf(situation);
  const startingNewCase = story.trim().length > 0 && !hasOrderAlready && (answeredSide ? answeredSide === "bringing" : sideFromStory(story, "family")?.value !== "responding");

  function update(next: Partial<FamilyStatusRecord>) {
    // The person's own triage record; what the case file already held is read over it, never copied in.
    onChange({ ...state, record: { ...ownRecord, ...next } });
    setShowWhy(false);
  }

  if (dismissed) {
    return (
      <section
        data-testid="family-triage-dismissed"
        className="mt-8 rounded-2xl border border-[#d8e6df] bg-white p-4"
      >
        <p className="text-sm text-[#4d675f]">
          A few questions about your situation are set aside. Nothing expires — answering them later
          works the same as answering them now.{" "}
          <button
            type="button"
            onClick={() => onChange({ ...state, dismissed: false })}
            className="font-semibold text-[#2f7d67] underline"
          >
            Bring them back
          </button>
        </p>
      </section>
    );
  }

  /** The answer controls for whichever question is current. */
  function answers(current: TriageQuestion) {
    const chip =
      "rounded-full border border-[#d8e6df] bg-white px-4 py-2 text-sm font-semibold text-[#24463d]";

    if (current.kind === "yes-no" || current.kind === "yes-no-unsure") {
      const values =
        current.kind === "yes-no-unsure"
          ? ["yes", "no", "unsure"]
          : ["yes", "no"];

      // What the person's own words answer is offered first, with the one control;
      // no choice is shown chosen and nothing is recorded until they press one (owner, 31 Oct).
      const suggestion = storySuggestionFor(current.id, story, storyStated);
      const record = (value: string) => {
        if (current.id === "married-to-other-party") update({ marriedToOtherParty: value as "yes" | "no" | "unsure" });
        if (current.id === "divorce-sought") update({ divorceSought: value as "yes" | "no" | "unsure" });
        if (current.id === "child-together") update({ haveChildTogether: value as "yes" | "no" });
        if (current.id === "case-involves-children") update({ caseInvolvesChildren: value as "yes" | "no" });
      };
      return (
        <>
        {suggestion ? (
          // Said plainly and confirmed in one click (walkthrough run
          // 38525903567, FR: "my ex gf" was asked "Were you married?").
          // The box and its question are drawn by the one control, so they never show without its buttons (PR #550 CI).
          // A question, not a fact of ours: no quote to show here (#469 re-test).
            <UseSuggestion
              offer={offerForQuestion(`triage:${current.id}`, current.id)}
              testId="triage-story-suggestion-yes"
              what={suggestion.say}
              onUse={() => record(suggestion.value)}
              // "Is a divorce sought?" has its own "not sure" answer: recorded as the triage's answer too.
              onUnsure={current.id === "divorce-sought" || current.id === "married-to-other-party" ? () => record("unsure") : undefined}
              className="mt-2 rounded-full bg-[#2f7d67] px-4 py-2 text-sm font-semibold text-white"
              frame={{ testId: "triage-story-suggestion", className: "mt-4 rounded-xl border border-[#2f7d67] bg-white p-3", attrs: { "data-value": suggestion.value } }}
              ask={<span className="block text-sm text-[#10231f]">{IS_THIS_RIGHT_BEFORE}<strong>{suggestion.say}</strong>{IS_THIS_RIGHT_AFTER}</span>}
            />
        ) : null}
        {suggestionWaiting(current.id) ? null : (
        <div className="mt-4 flex flex-wrap gap-3">
          {values.map((value) => (
            <button
              key={value}
              type="button"
              data-testid={`triage-answer-${value}`}
              onClick={() => record(value)}
              className={chip}
            >
              {value === "unsure" ? OFFER_CHOICES.unsure : value === "yes" ? "Yes" : "No"}
            </button>
          ))}
          {/*
            The third state is REQUIRED, not a convenience. RecordedState is
            provided | not-yet | not-asked, and a user who does not know must be
            able to say so rather than guess. "Not yet" is a real recorded
            answer, and nothing treats it as a no.
          */}
          <button
            type="button"
            data-testid="triage-answer-not-yet"
            onClick={() => {
              if (current.id === "married-to-other-party") update({ marriedToOtherParty: "not-yet" });
              if (current.id === "divorce-sought") update({ divorceSought: "not-yet" });
              if (current.id === "child-together") update({ haveChildTogether: "not-yet" });
              if (current.id === "case-involves-children") update({ caseInvolvesChildren: "not-yet" });
              setDeferred((now) => new Set(now).add(current.id));
            }}
            className={chip}
          >
            I&apos;d rather not answer yet
          </button>
        </div>
        )}
        </>
      );
    }

    if (current.kind === "date-range") {
      // When living together ended, from the story ("separated in June 2026"), offered once beside the "Ended" box when the
      // box is empty (Chrome milestone test of #550, row 41). Yes puts it in the box; nothing is recorded unasked.
      const ended = !dateEnd.trim() ? separatedFromStory(story) : null;
      return (
        <div className="mt-4 space-y-3">
          {ended ? (
            <UseSuggestion
              offer={offerForQuestion("triage:cohabitation-end", "cohabitation-dates")}
              testId="triage-cohabitation-end-yes"
              what={`Ended: ${partialDateWords(ended.end)}`}
              note={`From your story: "${ended.quote}"`}
              onUse={() => setDateEnd(partialDateWords(ended.end))}
              className="mt-2 rounded-full bg-[#2f7d67] px-4 py-2 text-sm font-semibold text-white"
            />
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm">
              <span className="font-semibold text-[#10231f]">Started</span>
              <input
                type="text"
                data-testid="triage-cohabitation-start"
                placeholder="For example: 2018, August 2018, or March 3, 2018"
                value={dateStart}
                onChange={(event) => setDateStart(event.target.value)}
                className="mt-1 w-full rounded-xl border border-[#d8e6df] bg-white p-2"
              />
            </label>
            <label className="text-sm">
              <span className="font-semibold text-[#10231f]">Ended, if it has</span>
              <input
                type="text"
                data-testid="triage-cohabitation-end"
                placeholder="For example: 2025, August 2025, or May 1, 2025"
                value={dateEnd}
                onChange={(event) => setDateEnd(event.target.value)}
                className="mt-1 w-full rounded-xl border border-[#d8e6df] bg-white p-2"
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              data-testid="triage-dates-record"
              disabled={!readPartialDate(dateStart) || (dateEnd.trim() !== "" && !readPartialDate(dateEnd))}
              onClick={() => { update({ cohabitationStart: readPartialDate(dateStart), cohabitationEnd: dateEnd.trim() ? readPartialDate(dateEnd) : null }); setChangingDates(false); }}
              className="rounded-full bg-[#2f7d67] px-5 py-2 text-sm font-bold text-white disabled:opacity-60"
            >
              Record these dates
            </button>
            {/* When it ended is known (typed, or the story's separation) and when it started is not: "I'm not sure" for the
                start records the end alone, and the start is never asked again (site owner, 17 Nov; Chrome milestone
                pass 2, finding 6: "separated in June 2026", then "Did you live together? ... from when" with a required
                start). */}
            {readPartialDate(dateEnd) && !readPartialDate(dateStart) ? (
              <button
                type="button"
                data-testid="triage-cohabitation-start-unsure"
                onClick={() => { update({ cohabitationStart: "not-yet", cohabitationEnd: readPartialDate(dateEnd) }); setChangingDates(false); }}
                className={chip}
              >
                {OFFER_CHOICES.unsure} when it started
              </button>
            ) : null}
            <button
              type="button"
              data-testid="triage-answer-not-yet"
              onClick={() => { update({ cohabitationStart: "not-yet", cohabitationEnd: "not-yet" }); setChangingDates(false); }}
              className={chip}
            >
              I&apos;d rather not answer yet
            </button>
          </div>
        </div>
      );
    }

    if (current.kind === "municipality-other") {
      return (
        <div className="mt-4 space-y-3">
          <label className="block text-sm">
            <span className="font-semibold text-[#10231f]">Where the other person lives</span>
            <input
              data-testid="triage-municipality-other"
              value={otherMunicipality}
              onChange={(event) => setOtherMunicipality(event.target.value)}
              className="mt-1 w-full rounded-xl border border-[#d8e6df] bg-white p-2"
            />
          </label>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              data-testid="triage-municipality-record"
              disabled={!otherMunicipality.trim()}
              onClick={() => update({ otherPartyMunicipality: otherMunicipality.trim() })}
              className="rounded-full bg-[#2f7d67] px-5 py-2 text-sm font-bold text-white disabled:opacity-60"
            >
              Record this
            </button>
            <button type="button" data-testid="triage-answer-not-yet" onClick={() => update({ otherPartyMunicipality: "not-yet" })} className={chip}>
              I don&apos;t know
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="mt-4 space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">
            <span className="font-semibold text-[#10231f]">Where you live</span>
            <input
              data-testid="triage-municipality-user"
              value={userMunicipality}
              onChange={(event) => setUserMunicipality(event.target.value)}
              className="mt-1 w-full rounded-xl border border-[#d8e6df] bg-white p-2"
            />
          </label>
          <label className="text-sm">
            <span className="font-semibold text-[#10231f]">Where the other person lives</span>
            <input
              data-testid="triage-municipality-other"
              value={otherMunicipality}
              onChange={(event) => setOtherMunicipality(event.target.value)}
              className="mt-1 w-full rounded-xl border border-[#d8e6df] bg-white p-2"
            />
          </label>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            data-testid="triage-municipality-record"
            disabled={!userMunicipality && !otherMunicipality}
            onClick={() =>
              update({
                userMunicipality: userMunicipality || null,
                // Left empty: not known yet, so the other person's question is not asked again on its own.
                otherPartyMunicipality: otherMunicipality || "not-yet",
              })
            }
            className="rounded-full bg-[#2f7d67] px-5 py-2 text-sm font-bold text-white disabled:opacity-60"
          >
            Record these
          </button>
          <button
            type="button"
            data-testid="triage-answer-not-yet"
            onClick={() => update({ userMunicipality: "not-yet", otherPartyMunicipality: "not-yet" })}
            className={chip}
          >
            I&apos;d rather not answer yet
          </button>
        </div>
      </div>
    );
  }

  return (
    <section
      data-testid="family-status-triage"
      data-complete={question === null ? "true" : "false"}
      className="mt-8 rounded-3xl border border-[#d8e6df] bg-white p-6 shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className="text-xl font-bold text-[#10231f]">A few questions about your situation</h2>
        <button
          type="button"
          data-testid="triage-dismiss"
          onClick={() => onChange({ ...state, dismissed: true })}
          className="text-sm font-semibold text-[#2f7d67] underline"
        >
          Set these aside
        </button>
      </div>

      <p className="mt-2 text-sm leading-6 text-[#4f685f]">
        Ontario&apos;s family statutes cover different situations in different ways. Recording these
        facts means you are shown the rules that are about your situation rather than all of them.
        Nothing here decides anything about your case, and you can answer later.
      </p>

      {question ? (
        <div data-testid="triage-question" data-question={question.id} className="mt-6 rounded-2xl border border-[#d8e6df] bg-[#f8fcfa] p-5">
          {suggestionWaiting(question.id) ? null : (
          <p data-testid="triage-prompt" className="font-semibold text-[#10231f]">
            {question.prompt}
          </p>
          )}
          <button
            type="button"
            onClick={() => setShowWhy((current) => !current)}
            className="mt-2 text-sm font-semibold text-[#2f7d67] underline"
          >
            {showWhy ? WHY_ASKED_HIDE : WHY_ASKED_SHOW}
          </button>
          {showWhy ? <p className="mt-2 text-sm text-[#4f685f]">{question.whyAsked}</p> : null}
          {storyQuoteFor(question.id, story) && !suggestionWaiting(question.id) ? (
            <p data-testid="triage-story-quote" className="mt-2 text-sm text-[#4f685f]">
              You wrote: &ldquo;{storyQuoteFor(question.id, story)}&rdquo;
            </p>
          ) : null}
          {answers(question)}
        </div>
      ) : (
        <p data-testid="triage-all-answered" className="mt-6 font-semibold text-[#24463d]">
          That is everything asked here.
        </p>
      )}

      {/* What the user has said, read back verbatim. Never a derived value. */}
      {/* Only what has been answered: seven "Not answered yet" lines read as
          seven questions at once (held-back walkthrough, 2026-10-09). */}
      {outcome.recorded.some((item) => item.state !== "not-yet") && (
        <div className="mt-6">
          <h3 className="text-sm font-bold uppercase tracking-wide text-[#2f7d67]">
            What is recorded
          </h3>
          <ul className="mt-2 space-y-1 text-sm">
            {outcome.recorded.filter((item) => item.state !== "not-yet").map((item) => (
              <li key={item.label} data-testid="triage-recorded" data-state={item.state}>
                <span className="font-semibold text-[#10231f]">{item.label}:</span> {item.value}
              </li>
            ))}
          </ul>
          {storyDates ? (
            <p data-testid="triage-dates-from-story" className="mt-2 text-sm text-[#4d675f]">
              The dates you lived together are your own words: &ldquo;{storyDates.quote}&rdquo;{" "}
              <button
                type="button"
                data-testid="triage-dates-change"
                onClick={() => { setDateStart(partialDateWords(storyDates.start)); setDateEnd(storyDates.end ? partialDateWords(storyDates.end) : ""); setChangingDates(true); }}
                className="font-semibold text-[#2f7d67] underline"
              >
                Change
              </button>
            </p>
          ) : null}
        </div>
      )}

      {confirmed && outcome.topics.length > 0 && (
        <div className="mt-6">
          <h3 className="text-sm font-bold uppercase tracking-wide text-[#2f7d67]">
            Topics worth reading about
          </h3>
          <ul className="mt-3 space-y-5">
            {outcome.topics.map((topic) => (
              <li key={topic.id} data-testid="triage-topic">
                <p className="font-semibold text-[#10231f]">{topic.title}</p>
                <p className="mt-1 text-sm">{topic.summary}</p>
                <p className="mt-1 text-sm">{topic.body}</p>
                {topic.surfacedBecause.length > 0 && (
                  <p className="mt-1 text-xs text-[#4f685f]">
                    Shown because: {topic.surfacedBecause.join("; ")}.
                  </p>
                )}
                <Citations items={topic.citations} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Folded (walkthrough, 2026-10-08: the court-selection statutes, with a
          list of 24 municipalities, sat above the person's own next step on
          every family run). The next-step card names their court and filing. */}
      {hasOrderAlready ? (
        <p data-testid="triage-existing-order" className="mt-6 text-sm text-[#4f685f]">
          {/* With the person's own words, never as a fact of the site's (#469 re-test). */}
          From your story: &ldquo;{orderQuote}&rdquo; So the rules about where to start a new family case are not shown here.
        </p>
      ) : null}
      {confirmed && startingNewCase && outcome.courtInformation.length > 0 && (
        <details className="mt-6">
          <summary className="cursor-pointer text-sm font-bold uppercase tracking-wide text-[#2f7d67]">
            What the statutes say about which court
          </summary>
          <ul className="mt-3 space-y-4">
            {outcome.courtInformation.map((statement) => (
              <li key={statement.text} data-testid="triage-court-information">
                <p className="text-sm">{statement.text}</p>
                <Citations items={statement.citations} />
              </li>
            ))}
          </ul>
        </details>
      )}

      {/*
        All 24 rows, always. See the header note: filtering to the user's own
        match would state a conclusion by omission.
      */}
      {/* Folded, not filtered: every row stays on the page (page review,
          2026-10-07: 24 rows were the longest thing on a phone screen). */}
      {!confirmed || !startingNewCase ? null : (
      <details className="mt-6">
        <summary className="cursor-pointer text-sm font-bold uppercase tracking-wide text-[#2f7d67]">
          Municipalities named in the Courts of Justice Act
        </summary>
        <ul
          data-testid="triage-municipality-list"
          data-row-count={outcome.municipalities.length}
          className="mt-3 grid grid-cols-1 gap-1 text-sm sm:grid-cols-2"
        >
          {outcome.municipalities.map((row) => (
            <li
              key={row.name}
              data-testid="triage-municipality-row"
              data-matches={row.matchesRecordedAnswer ? "true" : "false"}
              className={row.matchesRecordedAnswer ? "font-semibold text-[#10231f]" : "text-[#4f685f]"}
            >
              {row.name}
              {row.matchesRecordedAnswer ? " — matches what you recorded" : ""}
            </li>
          ))}
        </ul>
        <Citations items={[outcome.municipalitiesCitation]} />
      </details>
      )}
    </section>
  );
}
