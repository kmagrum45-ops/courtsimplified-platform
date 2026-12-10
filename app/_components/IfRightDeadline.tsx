/**
 * "If <date> is right, your deadline is <deadline> (<when>). Confirm it on Your case, together." (site owner, 9 Dec 2026,
 * decision 1 after #715): the one look of the sentence, with its link to page 2, wherever a page says it (page 1, the step
 * card, the case pages, the dashboard). The count is stepDeadlines.ts ifRightDeadline's; the words are flowCopy.ts's.
 * Nothing when there is nothing to say.
 */
import { formatForCourt } from "../../src/lib/case-system/dates";
import type { IfRightDeadline } from "../../src/lib/case-system/caseFile/stepDeadlines";
import { IF_STORY_DATE_CONFIRM_LEAD, IF_STORY_DATE_RIGHT, IF_STORY_DATE_WHEN, STORY_DATE_RIGHT_LINK } from "../../src/lib/case-system/copy/flowCopy";

/** The sentence's words, without the link (the dates box's line, and a check). */
export function ifRightWords(found: IfRightDeadline): string {
  return IF_STORY_DATE_RIGHT(formatForCourt(found.day), formatForCourt(found.deadline), IF_STORY_DATE_WHEN(found.daysAway), found.passed);
}

/** `href` null: inside something that is itself a link (a dashboard card, which opens the case), where a link may not go: the
 * same words, the page name in bold, and the card opens the case, whose pages carry the link. */
export default function IfRightDeadlineLine({ found, href, className, inline = false }: { found: IfRightDeadline | null; href: string | null; className?: string; inline?: boolean }) {
  if (!found) return null;
  const name = href
    ? <a data-testid="if-right-deadline-link" href={href} className="font-semibold text-[#2f7d67] underline">{STORY_DATE_RIGHT_LINK}</a>
    : <span className="font-semibold">{STORY_DATE_RIGHT_LINK}</span>;
  const body = <>{ifRightWords(found)} {IF_STORY_DATE_CONFIRM_LEAD} {name}.</>;
  return inline
    ? <span data-testid="if-right-deadline" data-deadline={found.deadline}>{body}</span>
    : <p data-testid="if-right-deadline" data-deadline={found.deadline} className={className ?? "text-sm font-semibold text-[#8a4b12]"}>{body}</p>;
}
