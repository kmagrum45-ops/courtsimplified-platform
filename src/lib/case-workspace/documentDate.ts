/**
 * A DOCUMENT'S DATE IN WORDS, THE ONE OWNER (round of 10 Dec 2026, Part 2.2: "A document can have a date range (T1 texts
 * Aug 10 - Sep 10)"). The Documents list and its detail panel (organisation route), the Timeline (timeline.ts) and the
 * exhibit book's index (exhibitBook.ts) each wrote `formatForCourt(user_date, precision)` themselves; they call this
 * instead, so a range reads the same on every page. A range is whole days only (the CHECK in
 * 20261212180000_document_types_and_date_range.sql); an end day on a month or year date, or one before the start, is
 * not said.
 */
import { formatForCourt, type DatePrecision } from "../case-system/dates";

/** How a day is written: the court's way by default (the exhibit book, the drafts), the person's on a screen (C2). */
export type DayFormat = (isoDate: string, precision?: DatePrecision) => string;

/** The words between the two days of a range. */
export const DOCUMENT_DATE_RANGE_JOIN = "to";

export function documentDateWords(start: string | null | undefined, precision: DatePrecision | null | undefined = "day", end?: string | null, format: DayFormat = formatForCourt): string | null {
  if (!start) return null;
  const first = format(start, precision ?? "day");
  const ranged = Boolean(end) && (precision ?? "day") === "day" && end !== start && (end as string) > start;
  return ranged ? `${first} ${DOCUMENT_DATE_RANGE_JOIN} ${format(end as string, "day")}` : first;
}

/** The edit form's second day, for a document that covers more than one day (CaseWorkspace.tsx). */
export const DOCUMENT_DATE_END_LABEL = "To (if it covers more than one day)";
