/**
 * The AI half of the case review. The model LOCATES; it does not write.
 *
 * It returns, for each thing worth checking, a fixed finding kind and the
 * exact words from the user's own record that the finding is about. Code then:
 *   - drops any kind not in AI_FINDING_KINDS;
 *   - drops any finding with the wrong number of quotes;
 *   - drops any quote that is not the user's own text (whitespace- and
 *     case-insensitive), or is too short or too long to be a real pointer;
 *   - words the finding with the fixed template from caseReview.ts.
 * A failed, malformed or unavailable model call yields no AI findings and the
 * deterministic findings still stand -- no fallback invents anything.
 *
 * Same verification as storyAnswerProposals.ts, which is the precedent this
 * follows: a claim about what the user said is only shown if the user's own
 * words are there to prove it.
 */

import { createOpenAIClient } from "../openaiClient";
import { modelParams } from "../aiModels";
import { parseRecordedAmount } from "../format/recordedAmount";
import { documentCovers, evidenceLines, roughDateHeld } from "../evidence/evidenceRecord";
import { formatForCourt } from "../dates";
import { withAiCallContext } from "../../audit/aiCallLog";
import {
  AI_FINDING_ARITY,
  AI_FINDING_KINDS,
  caseFileText,
  renderAiFinding,
  type AiFindingKind,
  type CaseReviewFinding,
  type ConfirmedCaseFile,
} from "./caseReview";

const MAX_AI_FINDINGS = 8;
const MIN_QUOTE = 3;
const MAX_QUOTE = 200;

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Words that say what a quote is ABOUT -- not numbers, not filler. Two quotes
 * that share none are about different things and cannot "differ".
 *
 * 2026-09-28: the prompt alone did not stop gpt-4o-mini pairing amounts for
 * different things -- "$2000 deposit" v "$3200 to finish", "$14,900" (price)
 * v "$4,000" (loss), "$2,800" claimed v "$1,200" admitted -- across three
 * story review runs. A real mismatch names the same thing twice ("paid him a
 * $2000 deposit" v "the 1500 deposit"), so a shared subject word is required.
 */
const FILLER = new Set([
  "about", "after", "again", "also", "back", "been", "before", "from", "have", "into", "just", "more",
  "much", "only", "over", "paid", "said", "says", "some", "than", "that", "their", "them", "then",
  "they", "this", "total", "were", "what", "when", "which", "will", "with", "would", "your",
]);

function subjectWords(quote: string): Set<string> {
  return new Set(
    normalize(quote)
      .replace(/[^a-z\s]/g, " ")
      .split(/\s+/)
      .filter((word) => word.length >= 4 && !FILLER.has(word)),
  );
}

function shareSubject(a: string, b: string): boolean {
  const left = subjectWords(a);
  for (const word of subjectWords(b)) if (left.has(word)) return true;
  return false;
}

/** Pure. The whole safety of the AI half lives here. */
export function validateCaseReviewOutput(raw: unknown, file: ConfirmedCaseFile): CaseReviewFinding[] {
  if (!raw || typeof raw !== "object") return [];
  const list = (raw as { findings?: unknown }).findings;
  if (!Array.isArray(list)) return [];

  const haystack = normalize(caseFileText(file));
  // What the user has NOT already listed as evidence. A document-mentioned
  // finding that quotes their own evidence answer tells them to add what they
  // just said they have (story review battery, 2026-09-28, SC1/SC2/SC5).
  // Nor what they WANT: a goal ("The house sold and the money divided equally") is not something
  // that happened, so asking for proof of it is wrong (founder's Chrome re-test of #536, Family, 1 Nov).
  const beyondEvidence = normalize(caseFileText({ ...file, evidenceText: "", goalText: "" }));
  const seen = new Set<string>();
  const kept: CaseReviewFinding[] = [];

  for (const item of list) {
    if (kept.length >= MAX_AI_FINDINGS) break;
    if (!item || typeof item !== "object") continue;
    const { kind, quotes } = item as { kind?: unknown; quotes?: unknown };
    if (typeof kind !== "string" || !(AI_FINDING_KINDS as string[]).includes(kind)) continue;
    const typedKind = kind as AiFindingKind;
    if (!Array.isArray(quotes) || quotes.length !== AI_FINDING_ARITY[typedKind]) continue;

    const clean = quotes.map((quote) => (typeof quote === "string" ? quote.trim() : ""));
    const allGrounded = clean.every(
      (quote) => quote.length >= MIN_QUOTE && quote.length <= MAX_QUOTE && haystack.includes(normalize(quote)),
    );
    if (!allGrounded) continue;
    if (typedKind === "document-mentioned" && !beyondEvidence.includes(normalize(clean[0]))) continue;
    // Never proof a saved document already covers, nor the exact day of a rough date the case already holds (the one
    // evidence record, evidence/evidenceRecord.ts; round of 15 Dec 2026, A1: T1 and T2 were asked for both).
    if (typedKind === "document-mentioned" && file.evidence && documentCovers(file.evidence, clean[0])) continue;
    if (typedKind === "date-approximate" && roughDateHeld(clean[0], file.heldDays ?? [])) continue;
    // "You said 'About $5,200'. A written quote would give you a figure" --
    // a quote with a number in it is a figure, whatever the model thought.
    if (typedKind === "unknown-amount-mentioned" && /\d/.test(clean[0])) continue;
    // Nor when they have already recorded a figure: "the rest back" after
    // recording 4000 is not an unknown amount (story review, SC3).
    if (typedKind === "unknown-amount-mentioned" && parseRecordedAmount(file.amountText) !== null) continue;
    if (typedKind === "entries-differ") {
      const [a, b] = clean.map(normalize);
      if (a === b || a.includes(b) || b.includes(a)) continue;
      if (!shareSubject(clean[0], clean[1])) continue;
    }

    const key = `${typedKind}|${clean.map(normalize).sort().join("|")}`;
    if (seen.has(key)) continue;
    seen.add(key);

    kept.push({
      id: `${typedKind}:ai:${kept.length}`,
      kind: typedKind,
      text: renderAiFinding(typedKind, clean),
      quotes: clean,
      aiLocated: true,
    });
  }

  return kept;
}

const SYSTEM_PROMPT = `You help a person keep their own court case file complete and consistent. You read what they wrote and point at places in THEIR OWN WORDS that are worth checking. You never give legal advice, never say whether they have a case, never judge who is right, and never write sentences for them.

Return findings of these kinds only:
- "document-mentioned": in their STORY they mention something that happened which a document, receipt, invoice, message, email or photo could show -- a payment they made, a bill they were charged, messages they sent, damage they saw. Quote the event from the story, not their list of evidence. For example, from "I paid him a $2000 deposit by e-transfer" quote "paid him a $2000 deposit"; from "another contractor charged me 3200" quote "charged me 3200". Most stories about money have at least one. One quote per event. Not for an event that a document already in their case file shows (the documents are listed after their words, when they have any): an invoice already saved shows the repair it bills, a bill of sale the purchase.
- "date-approximate": they give a date only roughly ("in march", "a few weeks later", "last summer"). One quote. Not when their case file already holds the exact day of that event (the days are listed after their words).
- "entries-differ": two things they wrote give different values for THE SAME thing -- the same payment, the same event, the same date. Amounts for different things never disagree: a deposit and a later bill, what is claimed and what is admitted, a price and a repair cost are all different things. Two quotes.
- "unknown-amount-mentioned": they say they do not know or have not decided how much to claim ("not sure how much", "whatever is fair"). Not when they give a number, and not when they only say they were not paid. One quote.

Each quote must be words copied exactly, character for character, from what they wrote. Copy a short phrase (a few words), not a whole sentence. If nothing fits, return an empty list. Leaving something out is always safe.

Return JSON: {"findings": [{"kind": "...", "quotes": ["..."]}]}.`;

/**
 * What the model reads: the person's words, then what their case file already holds as context it never quotes (round of
 * 15 Dec 2026, A1 follow-up): each document of the one evidence record (evidenceLines: its label, type, date and exhibit,
 * never a file name) and the days the case holds. Live run 49613007408 on #805: told nothing of the documents, the model
 * asked for proof of "replaced the transmission for $4,350" beside the saved mechanic's invoice. A quote must still be in
 * their words: validateCaseReviewOutput checks each against caseFileText, which holds no line of this context.
 */
export function caseReviewRequest(file: ConfirmedCaseFile, text: string): string {
  const documents = file.evidence ? evidenceLines(file.evidence) : [];
  const days = [...new Set(file.heldDays ?? [])].sort().map((day) => formatForCourt(day));
  const held = [
    ...(documents.length ? [`Documents and evidence already in their case file (context only, never quote from here):\n${documents.map((line) => `- ${line}`).join("\n")}`] : []),
    ...(days.length ? [`Days their case file already holds (context only, never quote from here):\n${days.map((day) => `- ${day}`).join("\n")}`] : []),
  ];
  return [`What they wrote:\n"""\n${text}\n"""`, ...held].join("\n\n");
}

export async function locateCaseReviewFindings(
  file: ConfirmedCaseFile,
  apiKey: string,
): Promise<CaseReviewFinding[]> {
  const text = caseFileText(file);
  if (!text) return [];
  return withAiCallContext({ callType: "case-review" }, async () => {
    const client = createOpenAIClient(apiKey);
    const response = await client.chat.completions.create({
      ...modelParams("deep", { temperature: 0 }),
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: caseReviewRequest(file, text) },
      ],
    });
    let parsed: unknown = {};
    try {
      parsed = JSON.parse(response.choices[0]?.message?.content ?? "{}");
    } catch {
      parsed = {};
    }
    return validateCaseReviewOutput(parsed, file);
  });
}
