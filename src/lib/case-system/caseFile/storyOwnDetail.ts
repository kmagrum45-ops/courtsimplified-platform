import type { CaseFile } from "./caseFile";
import type { PartyDetail } from "../parties/parties";
import { READ_FACT_DETAILS } from "./partyReadFacts";
import { storyReadOf } from "../flow/storyStated";
import { provinceCode } from "../parties/province";

/**
 * Whether the person's story gives the same value as one of their own details already held (the owner's round of 25 Dec 2026,
 * item 10: T5's city and province, held from the start, are written in the story too, so page 1 tags them "from your story" like
 * the story's other lines). The detail's read fact comes from READ_FACT_DETAILS, the reading's one table; the value from
 * storyReadOf, the one merged reader. A province compares by its code ("Ontario" = "ON"), anything else ignoring case.
 */
export function storyGivesOwnDetail(file: CaseFile | null | undefined, detail: PartyDetail, held: string | undefined): boolean {
  if (!file) return false;
  const fact = Object.entries(READ_FACT_DETAILS.you).find(([, d]) => d === detail)?.[0];
  if (!fact) return false;
  const read = (storyReadOf(file) as Partial<Record<string, { value: string | string[] }>>)[fact]?.value;
  const said = typeof read === "string" ? read.trim() : "";
  const kept = (held ?? "").trim();
  if (!said || !kept) return false;
  return detail === "province" ? provinceCode(said) === provinceCode(kept) : said.toLowerCase() === kept.toLowerCase();
}
