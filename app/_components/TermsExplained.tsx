"use client";

import { useState } from "react";
import { phraseShown, termsIn, type TermExplanation } from "@/src/lib/content-library/glossary/termExplanations";
import { TERM_GLOSSARY_LINK } from "@/src/lib/case-system/copy/flowCopy";

/**
 * A text with its legal terms explained (F7; the words and which terms: termExplanations.ts). Each term is a button; opening it
 * shows the glossary's opening sentence and a link to the entry BELOW the text, never inside it, so a quoted rule keeps its own
 * words between its quote marks. Text with no term renders exactly as before.
 */
export default function TermsExplained({ text, court, quoted = false }: { text: string; court: string | null | undefined; quoted?: boolean }) {
  const pieces = termsIn(text, court);
  const [open, setOpen] = useState<string[]>([]);
  const terms = pieces.filter((piece): piece is TermExplanation => typeof piece !== "string");
  if (terms.length === 0) return <>{quoted ? `“${text}”` : text}</>;
  const shown = terms.filter((term, index) => open.includes(term.anchor) && terms.findIndex((other) => other.anchor === term.anchor) === index);
  const body = pieces.map((piece, index) =>
    typeof piece === "string" ? (
      piece
    ) : (
      <button
        key={`${piece.anchor}-${index}`}
        type="button"
        data-testid="term-explained"
        data-term={piece.anchor}
        aria-expanded={open.includes(piece.anchor)}
        onClick={() => setOpen((now) => (now.includes(piece.anchor) ? now.filter((anchor) => anchor !== piece.anchor) : [...now, piece.anchor]))}
        className="cursor-help underline decoration-dotted underline-offset-2"
      >
        {phraseShown(piece.phrase, pieces.slice(0, index).map((each) => (typeof each === "string" ? each : each.phrase)).join(""))}
      </button>
    ),
  );
  return (
    <>
      {quoted ? "“" : null}
      {body}
      {quoted ? "”" : null}
      {shown.map((term) => (
        <span key={term.anchor} data-testid="term-explanation" data-term={term.anchor} className="mt-1 block not-italic text-[#24463d]">
          {term.text}{" "}
          <a href={`/glossary#${term.anchor}`} className="font-semibold text-[#2f7d67] underline">
            {TERM_GLOSSARY_LINK}
          </a>
        </span>
      ))}
    </>
  );
}
