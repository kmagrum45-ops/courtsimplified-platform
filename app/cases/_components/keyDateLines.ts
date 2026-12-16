import { shortLabel } from "../../builder/_components/StageAnswerPanel";
import { allDateQuestions } from "@/src/lib/case-system/casePosition";
import { dayWithTime, keyDatesOf, type CaseRecord } from "@/src/lib/case-system/caseRecord";
import { formatForPerson } from "@/src/lib/case-system/dates";

export type KeyDateLine = { id: string; date: string; shown: string; source: CaseRecord["dates"][string]["source"]; label: string };

/**
 * THE CASE'S KEY DATES AS A PERSON READS THEM (round of 15 Dec 2026, C3): each day the case record holds, in order, with
 * its time when it was given with one ("Tuesday, February 9, 2027 at 1:30 p.m."), under its question's short label. The
 * Timeline's "Key dates in your case" and the Case file tab draw this one list, so neither can lose the conference's time.
 */
export function keyDateLines(record: Pick<CaseRecord, "dates">): KeyDateLine[] {
  const questions = new Map(allDateQuestions().map((question) => [question.id, question.question]));
  return keyDatesOf(record).map((fact) => ({ id: fact.id, date: fact.value, shown: dayWithTime(fact, formatForPerson), source: fact.source, label: shortLabel(questions.get(fact.id) ?? fact.id) }));
}
