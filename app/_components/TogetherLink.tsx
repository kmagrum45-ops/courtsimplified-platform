/**
 * "YOUR CASE, TOGETHER" AS A LINK WHEREVER AN INSTRUCTION NAMES IT (site owner, 9 Dec 2026, decision 2 after #715: the case
 * page's waiting line). The one place the page's name, in words a page shows, becomes the link to it: the step card's waiting
 * line (flowCopy.ts DATE_WAITS_FOR_CONFIRM), a form box the story fills but the person has not confirmed (formBoxCopy.ts
 * storyNotConfirmed) and the conditional deadline (IfRightDeadline.tsx). The address is pageAddress.ts togetherHref's.
 * `href` null: inside something that is itself a link (a dashboard card), the name in bold instead.
 */
import type { ReactNode } from "react";
import { STORY_DATE_RIGHT_LINK } from "../../src/lib/case-system/copy/flowCopy";

/** The page's name: a link to it, or bold where a link may not go. */
export function TogetherName({ href, testId = "together-link" }: { href: string | null; testId?: string }) {
  return href
    ? <a data-testid={testId} href={href} className="font-semibold text-[#2f7d67] underline">{STORY_DATE_RIGHT_LINK}</a>
    : <span className="font-semibold">{STORY_DATE_RIGHT_LINK}</span>;
}

/** The words with the page's name in them (with or without its quote marks) linked; words without it, as they are. */
export function withTogetherLink(words: string, href: string | null, testId?: string): ReactNode {
  const quoted = `“${STORY_DATE_RIGHT_LINK}”`;
  const name = words.includes(quoted) ? quoted : words.includes(STORY_DATE_RIGHT_LINK) ? STORY_DATE_RIGHT_LINK : null;
  if (!name) return words;
  const at = words.indexOf(name);
  return <>{words.slice(0, at)}<TogetherName href={href} testId={testId} />{words.slice(at + name.length)}</>;
}
