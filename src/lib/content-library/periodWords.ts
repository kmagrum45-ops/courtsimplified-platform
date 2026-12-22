/**
 * A STAGE-MAP PERIOD IN WORDS, ONE COPY (27 Nov 2026). The next-step card (StageAnswerPanel's period line) and the new
 * Small Claims results step's deadlines block both write a period with no date counted yet as
 * "{what}. {count} {unit} after {countFrom}." from the stage map's own fields: this is the only place that wording is
 * put together, so the two can never word one period differently. States no law of its own.
 *
 * THE TWO-YEAR LIMITATION IS NEVER WORDED FROM ITS PERIOD (site owner's fix list of 22 Dec 2026, item 4: "One deadline
 * sentence everywhere. Delete "2 years after the day the claim was discovered"; every place shows the counted date from
 * the one owner or links to it"). Counted, it is the engine's sentence (the owner's of 20 Dec 2026, presumed from the day
 * it happened); not counted, it is the owner's sentence of 21 Dec 2026, which says where the date is confirmed. T5 showed
 * both on one case: "2 years after the day the claim was discovered" on page 2, "September 16, 2028" on the Overview.
 */
import { LIMITATION_NOT_COUNTED } from "../case-system/copy/caseWords";

/** A limitation deadline: the stage map's basic two-year limitation deadlines (Small Claims and Civil; Family has none). */
export const isLimitationDeadline = (id: string) => /(^|:)basic-limitation/.test(id);

export const periodUnit = (count: number, word: string): string => `${count} ${count === 1 ? word.replace(/s$/, "") : word}`;

type Period = { id?: string; what: string; count: number; unit: string; countFrom: string };

/** The words after the period's name: its length and what it counts from, or, for the limitation, that it isn't counted yet. */
export const periodRest = (period: Period): string =>
  period.id && isLimitationDeadline(period.id) ? LIMITATION_NOT_COUNTED : `${periodUnit(period.count, period.unit)} after ${period.countFrom}.`;

export const periodLine = (period: Period): string => `${period.what}. ${periodRest(period)}`;
