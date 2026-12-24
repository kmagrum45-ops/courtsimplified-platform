/**
 * AN INTEREST RATE AS FORMS 7A AND 10A WRITE IT (site owner, 22 Dec 2026, decision 1): the number alone ("5"), read from the
 * confirmed answer as the story wrote it ("5", "5%", "5 percent"). The reading keeps a rate only from a quote that writes
 * it (caseFile/readingStated.ts); the boxes read it here (forms/mapHelpers.ts interestBoxes). Pure.
 */
export const rateOf = (value: string): string => { const match = /^\s*(\d+(?:\.\d+)?)\s*(?:%|per\s*cent|percent)?\s*$/i.exec(value); return match ? String(Number(match[1])) : ""; };
