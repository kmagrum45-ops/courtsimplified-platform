/**
 * THE AI'S OTHER PARTY, FROM THE CASE FILE: read from the other party's one owner (caseFile/otherParty.ts otherPartyOf), as LABELS only
 * (round 20, 7 Dec 2026). The AI is never given a name: it gets how many other parties the case holds, each one's label ("[the other party]",
 * "[other party 2]", the same labels privacy/nameLabels.ts puts on the names) and its kind when the person said whether it is a person or a
 * company. The name text itself stays out of the context; the one AI client puts the names back in the reply (openaiClient.ts).
 */
import type { CaseFile } from "../caseFile";
import { otherPartyAiLabel, otherPartyOf } from "../otherParty";

export const CARRIES = true;

export type OtherPartyForAi = { held: boolean; count: number; labels: string[]; kinds: ("person" | "company" | null)[] };

export function otherPartyForAi(file: CaseFile): OtherPartyForAi {
  const other = otherPartyOf(file);
  return { held: other.held, count: other.names.length, labels: other.names.map((_, index) => otherPartyAiLabel(index + 1).split(", ")[index]), kinds: other.parties.map((party) => party.kind) };
}
