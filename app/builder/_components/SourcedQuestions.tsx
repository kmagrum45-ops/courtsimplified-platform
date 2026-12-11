"use client";

import { confirmedNow, useIntakeConfirmed, useIntakeState, useIntakeRecovery, useBeforeIntakeAI, useValidateIntakeResponse, intakeGuidanceHeaders } from "../../_components/IntakeRecovery";
import { mayAskWords } from "../../../src/lib/case-system/caseFile/factStatus";
import { caseFileOf, respondsToTheCase } from "../../../src/lib/case-system/caseFile/caseFile";

import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { IntakeRequest } from "../../_components/intakeRequest";

import { publicSourceUrl } from "../../../src/lib/content-library/publicSourceUrl";
import { supabase } from "../../../src/lib/supabase/client";
import { MAX_KEPT_ANSWERS, withSourcedAnswerList, type SourcedAnswer } from "./sourcedAnswers";
import { featureOn } from "../../../src/lib/case-system/policy/switches";

/**
 * Follow-up questions written from the law that applies to the person's
 * story (/api/intake/sourced-questions, retrieval/sourcedQuestions.ts), shown
 * in all three intakes before the analysis. Each shows the provision it comes
 * from. Answering is optional; the answers are added to what the person told
 * us, in their own words, under a heading that says what they are.
 */

export type ClientSourcedQuestion = {
  id: string;
  question: string;
  why: string;
  citation: string;
  sourceUrl?: string;
};

export type SourcedQuestionsState = "idle" | "loading" | "ready" | "none";

export const MAX_SOURCED_ANSWER_LENGTH = 800;

/** The answered questions as text to add to the story; empty when none are answered. */
export function sourcedAnswersText(questions: readonly ClientSourcedQuestion[], answers: Record<string, string>): string {
  const lines = questions
    .map((question) => {
      const answer = (answers[question.id] ?? "").trim().slice(0, MAX_SOURCED_ANSWER_LENGTH);
      return answer ? `Q: ${question.question}\nA: ${answer}` : "";
    })
    .filter(Boolean);
  return lines.length > 0 ? `Answers to follow-up questions about the law that applies:\n${lines.join("\n")}` : "";
}

/** The story with the answers added, or the story unchanged. */
export function withSourcedAnswers(story: string, questions: readonly ClientSourcedQuestion[], answers: Record<string, string>): string {
  const extra = sourcedAnswersText(questions, answers);
  return extra ? `${story.trim()}\n\n${extra}` : story;
}

export { readSourcedAnswers, sourcedAnswerListText, withSourcedAnswerList, MAX_KEPT_ANSWERS, type SourcedAnswer } from "./sourcedAnswers";

/**
 * Fetches the questions once per story text; a changed story is asked about
 * again, and a reply for an older text is ignored.
 *
 * `earlier`: the answers this case already holds from an earlier visit
 * (build order Step 2A, 2026-10-12). They are sent with the story, so the
 * questions are written around what was already answered instead of asking
 * it again, and they stay in `answeredList()` so they are saved again and
 * reach the analysis. Before, they were lost after the analysis ran.
 */
/**
 * OFF, AND IT STAYS OFF (site owner, 19 Nov 2026): no question the AI writes reaches the person. A question is tied to a
 * fact by its id and asked in the site's own fixed words (questions/factQuestions.ts); these were tied by their wording,
 * so a fact asked in other words was asked again (Chrome pass 3 on #550). Since 11 Dec 2026 it is the aiWrittenQuestions
 * switch in policy/switches.ts, "off" (owner, 19 Nov 2026, confirmed 11 Dec). test:no-ai-question-text fails if it is on.
 */
export const AI_WRITTEN_QUESTIONS: boolean = featureOn("aiWrittenQuestions");

export function useSourcedQuestions(courtPath: "small-claims" | "civil" | "family", earlier: readonly SourcedAnswer[] = []) {
  const recovery = useIntakeRecovery();
  const beforeIntakeAI = useBeforeIntakeAI();
  const validateIntakeResponse = useValidateIntakeResponse();
  const [state, setState] = useIntakeState<SourcedQuestionsState>("sourced", "state", "idle");
  const [questions, setQuestions] = useIntakeState<ClientSourcedQuestion[]>("sourced", "questions", []);
  const [answers, setAnswers] = useIntakeState<Record<string, string>>("sourced", "answers", {});
  const [askedStory] = useIntakeState("sourced", "askedFor", "");
  const askedFor = useRef(askedStory);
  useEffect(() => { recovery?.put("sourced", "askedFor", askedFor.current, false); });
  const requestRef = useRef(new IntakeRequest());
  useEffect(() => {
    const request = requestRef.current;
    return () => request.cancel();
  }, [courtPath]);
  const earlierRef = useRef<readonly SourcedAnswer[]>(earlier);
  earlierRef.current = earlier;

  const start = useCallback(
    async (story: string, side?: string) => {
      if (!AI_WRITTEN_QUESTIONS) return;
      const view = recovery?.getReview();
      if (!view || !confirmedNow(recovery)) return;
      const text = story.trim();
      if (text.length < 40 || text.length > 8_000) return;
      if (askedFor.current === text) return;
      requestRef.current.cancel();
      askedFor.current = text;
      // The story plus what was answered before, when it fits the route's limit.
      const withEarlier = withSourcedAnswerList(text, earlierRef.current);
      const sentStory = withEarlier.length <= 8_000 ? withEarlier : text;
      setState("loading");
      try {
        await requestRef.current.run(async (signal) => {
        await beforeIntakeAI(signal);
        // Signed-in only, like every route that sends a story to a model.
        const {
          data: { session },
        } = await supabase.auth.getSession();
        const headers = {
          "Content-Type": "application/json",
          ...intakeGuidanceHeaders(recovery),
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        };
        const base = { story: sentStory, courtPath, ...(side ? { side } : {}) };
        // Two calls, each with a whole request's time: research, then the
        // questions from the passages it found (route.ts explains why).
        const firstResponse = await fetch("/api/intake/sourced-questions", { method: "POST", signal, headers, body: JSON.stringify(base) });
        if (!firstResponse.ok) throw new Error("Question research did not finish.");
        const first = (await firstResponse.json()) as { passageIds?: string[]; situation?: string };
        await validateIntakeResponse(signal);
        if (signal.aborted || askedFor.current !== text) return;
        const passageIds = Array.isArray(first.passageIds) ? first.passageIds : [];
        if (passageIds.length === 0) {
          setState("none");
          return;
        }
        const response = await fetch("/api/intake/sourced-questions", {
          method: "POST",
          signal,
          headers,
          body: JSON.stringify({ ...base, passageIds, situation: first.situation ?? "" }),
        });
        const data = (await response.json()) as { ok?: boolean; questions?: ClientSourcedQuestion[] };
        await validateIntakeResponse(signal);
        if (signal.aborted || askedFor.current !== text) return;
        if (!response.ok || !data.ok) throw new Error("Questions did not finish.");
        // A question already answered on an earlier visit, word for word, is not asked again.
        const already = new Set(earlierRef.current.map((item) => item.question.trim().toLowerCase()));
        // And through the one function: a question whose fact the case file holds (known or settled) is not asked again,
        // whatever its words (caseFile/factStatus.ts mayAskWords; Chrome milestone pass 2: the AI's own questions were
        // checked only against earlier questions word for word).
        const review = recovery?.getReview?.();
        const file = review ? caseFileOf(review.checkpoint, recovery?.getSavedMaster() ?? undefined) : null;
        const list = (Array.isArray(data.questions) ? data.questions : [])
          .filter((item) => !already.has(item.question.trim().toLowerCase()))
          .filter((item) => mayAskWords(file, item.question, { court: courtPath, responding: file ? respondsToTheCase(file) : false }))
          .slice(0, 5);
        setQuestions(list);
        setAnswers({});
        setState(list.length > 0 ? "ready" : "none");
        }, 580_000);
      } catch {
        if (askedFor.current === text) {
          askedFor.current = "";
          setState("none");
        }
      }
    },
    [recovery, setState, beforeIntakeAI, courtPath, validateIntakeResponse, setQuestions, setAnswers],
  );

  const setAnswer = useCallback((id: string, value: string) => {
    setAnswers((current) => ({ ...current, [id]: value.slice(0, MAX_SOURCED_ANSWER_LENGTH) }));
  }, [setAnswers]);

  /** Every answer to keep: earlier visits, then this one (a re-answered question takes the new answer). */
  const answeredList = useCallback((): SourcedAnswer[] => {
    const now = questions
      .map((question) => ({ question: question.question, answer: (answers[question.id] ?? "").trim() }))
      .filter((item) => item.answer);
    const replaced = new Set(now.map((item) => item.question.trim().toLowerCase()));
    return [...earlierRef.current.filter((item) => !replaced.has(item.question.trim().toLowerCase())), ...now].slice(-MAX_KEPT_ANSWERS);
  }, [questions, answers]);

  // Off: no question, and "none" so every intake goes straight on (a case saved with questions shows none of them).
  return { state: AI_WRITTEN_QUESTIONS ? state : ("none" as SourcedQuestionsState), questions: AI_WRITTEN_QUESTIONS ? questions : [], answers, setAnswer, start, answeredList };
}

/**
 * ONE QUESTION AT A TIME (finish line: "asks one question at a time, says why
 * a question matters"). Walkthrough, 2026-10-08: every guided run showed four
 * or five of these together under "Answer any you can", and the critic failed
 * the conversation check on all 15 that reached it. Now the person sees one
 * question with why it matters, answers or skips it, and moves to the next;
 * what they answered stays listed above, and every answer is kept exactly as
 * before (withSourcedAnswers).
 */
export function SourcedQuestionsCard(props: Parameters<typeof SourcedQuestionsCardContent>[0]) {
  return useIntakeConfirmed() ? <SourcedQuestionsCardContent {...props} /> : null;
}

function SourcedQuestionsCardContent({
  state,
  questions,
  answers,
  setAnswer,
  footer,
}: {
  state: SourcedQuestionsState;
  questions: readonly ClientSourcedQuestion[];
  answers: Record<string, string>;
  setAnswer: (id: string, value: string) => void;
  footer?: ReactNode;
}) {
  const [index, setIndex] = useIntakeState("sourced", "index", 0);
  // A new set of questions (a changed story) starts again at the first.
  const previousQuestions = useRef(questions);
  useEffect(() => {
    if (previousQuestions.current !== questions) setIndex(0);
    previousQuestions.current = questions;
  }, [questions, setIndex]);
  if (state === "loading") {
    return (
      <div data-testid="sourced-questions-loading" className="rounded-xl border border-[#d9e7e1] bg-[#f6fbf9] p-4 text-sm text-[#4d675f]">
        Reading the law that applies to what you told us, to see what else matters for your situation…
      </div>
    );
  }
  if (state !== "ready" || questions.length === 0) return null;
  const current = Math.min(index, questions.length);
  const done = current >= questions.length;
  const question = done ? null : questions[current];
  const link = question ? publicSourceUrl(question.sourceUrl) : undefined;
  const answered = questions.slice(0, current).filter((item) => (answers[item.id] ?? "").trim());
  return (
    <section data-testid="sourced-questions" className="rounded-xl border border-[#d9e7e1] bg-[#f6fbf9] p-4 text-sm text-[#1f3b33]">
      <h3 className="text-base font-semibold">A few questions the law raises for your situation</h3>
      <p className="mt-1 text-[#4d675f]">
        We read the law that applies to what you told us. It makes a few more points matter that your story does not
        cover yet. One at a time; skip any you do not know.
      </p>
      {answered.length > 0 ? (
        <ul data-testid="sourced-questions-answered" className="mt-3 space-y-1 text-xs text-[#4d675f]">
          {answered.map((item) => (
            <li key={item.id}>
              <span className="font-semibold">{item.question}</span> — {answers[item.id]}
            </li>
          ))}
        </ul>
      ) : null}
      {question ? (
        <div className="mt-3" data-testid="sourced-question-current">
          <p className="text-xs font-semibold text-[#2f7d67]">
            Question {current + 1} of {questions.length}
          </p>
          <label htmlFor={`sq-${question.id}`} className="mt-1 block font-semibold">
            {question.question}
          </label>
          <p className="mt-1 text-xs text-[#4d675f]">
            Why this matters: {question.why}{" "}
            {link ? (
              <a href={link} target="_blank" rel="noreferrer" className="font-semibold underline">
                {question.citation}
              </a>
            ) : (
              <span className="font-semibold">{question.citation}</span>
            )}
          </p>
          <textarea
            id={`sq-${question.id}`}
            value={answers[question.id] ?? ""}
            onChange={(event) => setAnswer(question.id, event.target.value)}
            rows={2}
            maxLength={MAX_SOURCED_ANSWER_LENGTH}
            className="mt-2 w-full rounded-lg border border-[#c9dcd4] bg-white p-2"
          />
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              data-testid="sourced-question-next"
              onClick={() => setIndex(current + 1)}
              className="rounded-full bg-[#2f7d67] px-4 py-1.5 text-sm font-semibold text-white"
            >
              {(answers[question.id] ?? "").trim() ? "Next" : "Skip this one"}
            </button>
            {current > 0 ? (
              <button type="button" onClick={() => setIndex(current - 1)} className="rounded-full border border-[#c9dcd4] bg-white px-4 py-1.5 text-sm font-semibold text-[#24463d]">
                Back
              </button>
            ) : null}
          </div>
        </div>
      ) : (
        <p data-testid="sourced-questions-done" className="mt-3 text-[#4d675f]">
          That is all the questions. Your answers are added to what you told us.{" "}
          <button type="button" onClick={() => setIndex(0)} className="font-semibold text-[#2f7d67] underline">
            Review them
          </button>
        </p>
      )}
      {footer}
    </section>
  );
}
