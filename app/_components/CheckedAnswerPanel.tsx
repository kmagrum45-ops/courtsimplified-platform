import type { CheckedAnswerView } from "@/src/lib/case-system/intelligence/intelligenceTypes";
import { ANSWER_BOUNDARY, DECLINE_TO_JUDGE, OUTSIDE_SCOPE } from "@/src/lib/case-system/retrieval/checkedAnswerText";
import { publicSourceUrl } from "@/src/lib/content-library/publicSourceUrl";

/**
 * A checked answer (retrieval/checkedAnswer.ts): the site's plain answer to the
 * person's question or story, one statement at a time, each with the official
 * words that support it. Nothing here is written on the screen that did not
 * pass the check; the fixed lines (boundary, decline, outside scope) are
 * written in code, never by the model.
 */
const KIND_LABEL = { legislation: "Law or rule", guidance: "Official guide", decision: "Court decision" } as const;

/**
 * One numbered list of every source the answer used, in the order first used,
 * with each statement pointing to its numbers (2026-10-09, the owner
 * comparing OpenCase, whose answers end with numbered references). The same
 * citation used twice is one number.
 */
type Reference = { n: number; citation: string; sourceUrl: string; kind: keyof typeof KIND_LABEL };
export type Numbering = { list: Reference[]; numbersFor: number[][] };

export function numberedSources(answer: Pick<CheckedAnswerView, "statements">): Numbering {
  const { list, numbersFor } = numberedSourcesAcross([answer]);
  return { list, numbersFor: numbersFor[0] };
}

/**
 * One numbering across several answers (the strategy's four parts; owner's retest of test B, 27 Dec 2026, item 6: "numbering
 * in order with no repeats"): a citation keeps its first number in every part, the list is drawn once, and each statement's
 * numbers are in order.
 */
export function numberedSourcesAcross(answers: readonly Pick<CheckedAnswerView, "statements">[]): { list: Reference[]; numbersFor: number[][][] } {
  const list: Reference[] = [];
  const numbersFor = answers.map((answer) =>
    answer.statements.map((statement) =>
      [
        ...new Set(
          statement.sources.map((source) => {
            const found = list.find((entry) => entry.citation === source.citation);
            if (found) return found.n;
            const entry = { n: list.length + 1, citation: source.citation, sourceUrl: source.sourceUrl, kind: source.kind };
            list.push(entry);
            return entry.n;
          }),
        ),
      ].sort((a, b) => a - b),
    ),
  );
  return { list, numbersFor };
}

/** The numbered references, drawn once under the answer (or under all the strategy's parts). */
export function ReferencesList({ list }: { list: Reference[] }) {
  if (!list.length) return null;
  return (
    <div data-testid="checked-answer-references" className="mt-4 border-t border-[#d8e6df] pt-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-[#2f7d67]">References</p>
      <ol className="mt-1 space-y-1 text-xs text-[#24463d]">
        {list.map((entry) => {
          const link = publicSourceUrl(entry.sourceUrl);
          return (
            <li key={entry.n}>
              <span className="font-semibold">{entry.n}.</span>{" "}
              {link ? (
                <a href={link} target="_blank" rel="noreferrer" className="underline">
                  {entry.citation}
                </a>
              ) : (
                entry.citation
              )}{" "}
              <span className="text-[#4d675f]">· {KIND_LABEL[entry.kind]}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** A statement's sources as one line, each citation once. */
export function citationLine(sources: { citation: string }[]): string {
  return [...new Set(sources.map((source) => source.citation))].join("; ");
}

/** `numbering`: one numbering shared with other answers (the strategy), whose references list is drawn by the caller. */
export default function CheckedAnswerPanel({ answer, numbering }: { answer: CheckedAnswerView; numbering?: { numbersFor: number[][] } }) {
  if (answer.status === "unavailable") return null;
  if (answer.status === "outside-scope") {
    return (
      <div data-testid="checked-answer" className="text-sm leading-6 text-[#24463d]">
        <p>{OUTSIDE_SCOPE}</p>
      </div>
    );
  }
  const own = numbering ? null : numberedSources(answer);
  const references = { numbersFor: numbering?.numbersFor ?? own?.numbersFor ?? [] };
  return (
    <div data-testid="checked-answer" className="text-sm leading-6 text-[#24463d]">
      {answer.declinedToJudge ? <p className="mb-3 font-semibold text-[#16302b]">{DECLINE_TO_JUDGE}</p> : null}
      {answer.statements.length ? (
        <>
          <p className="mb-3 text-xs text-[#4d675f]">{ANSWER_BOUNDARY}</p>
          <ol className="space-y-3">
            {answer.statements.map((statement, index) => (
              <li key={`${index}-${statement.text.slice(0, 24)}`}>
                <p className="text-[#16302b]">
                  {statement.text}
                  {references.numbersFor[index]?.length ? (
                    <sup className="ml-0.5 text-[10px] font-semibold text-[#2f7d67]">{references.numbersFor[index].join(",")}</sup>
                  ) : null}
                </p>
                {/* A statement with no source (the library's own line saying what it cannot answer) has no
                    sources toggle: an empty one was shown (Charter re-test 27 Oct). */}
                {statement.sources.length > 0 ? (
                <details className="mt-1 text-xs">
                  <summary className="cursor-pointer font-semibold text-[#2f7d67]">
                    {/* Each citation once: two quotes from one section listed it twice (#470 re-test). */}
                    {citationLine(statement.sources)}
                  </summary>
                  {statement.sources.map((source) => {
                    const link = publicSourceUrl(source.sourceUrl);
                    return (
                      <div key={source.passageId} className="mt-1">
                        <blockquote className="border-l-2 border-[#2f7d67] pl-3 text-[#24463d]">“{source.quote}”</blockquote>
                        {source.kind === "decision" ? (
                          <p className="mt-1 text-[#4d675f]">
                            From a court decision. It has not been checked for later decisions that may have changed it.
                          </p>
                        ) : null}
                        {link ? (
                          <a href={link} target="_blank" rel="noreferrer" className="mt-1 inline-block font-semibold text-[#2f7d67] underline">
                            {source.kind === "decision" ? "Read the decision" : "Official text"}
                          </a>
                        ) : null}
                      </div>
                    );
                  })}
                </details>
                ) : null}
              </li>
            ))}
          </ol>
        </>
      ) : null}
      {own ? <ReferencesList list={own.list} /> : null}
      {answer.notConfirmed.length ? (
        <p className="mt-3 text-xs leading-5 text-[#7a5418]">
          We could not confirm these against the official text yet, so we have not answered them: {answer.notConfirmed.join("; ")}.
        </p>
      ) : null}
      {answer.statements.length ? (
        <a href="/how-answers-are-checked" target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs font-semibold text-[#2f7d67] underline">
          How this answer was checked
        </a>
      ) : null}
    </div>
  );
}
