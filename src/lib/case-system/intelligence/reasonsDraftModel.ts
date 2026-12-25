/**
 * A1b'S ONE AI CALL: THE PARAGRAPHS OF WHAT HAPPENED, DRAFTED AS A LAWYER ITEMIZES A CLAIM OR A DEFENCE (site owner,
 * 23 Dec 2026). Server only. Given only the person's reasons (formContext.ts reasonsOf) and the case's confirmed events
 * (their days and their words), and no other case fact, it returns the middle paragraphs of the approved frames (20 Dec 2026, changes a-g) and, for Form 7A, the items
 * of the calculation with the person's words for each. Everything it returns goes through forms/reasonsDraft.ts
 * checkedReasonsDraft, which drops any sentence with a word, a day, an amount or a number the record does not give, and
 * refuses the whole draft when a day or an amount the person wrote is lost. The parties, the amount paragraph, the
 * calculation lines, the interest sentence and the documents are written by code (forms/claimReasons.ts), never here.
 *
 * The deep tier (a court document: the strongest model reasons about the whole story; CLAUDE.md s. 2a), JSON, with a time
 * limit: a call that fails or runs out of time returns null and the form keeps the reasons built by code. Names reach the
 * model as labels: the route runs inside the case's names (withConfirmedGuidance, privacy/modelNameContext.ts).
 *
 * Audited under the case reader's call type ("case-reader"): the database's CHECK list fixes the call types, and a new one
 * needs a migration (never applied without the owner). Told apart by its prompt.
 */
import { createOpenAIClient } from "../openaiClient";
import { modelParams } from "../aiModels";
import { withAiCallContext } from "../../audit/aiCallLog";
import { checkedReasonsDraft, type CheckedDraft, type DraftInput } from "../forms/reasonsDraft";

/** How long the call may take before the form keeps the reasons built by code. */
export const REASONS_DRAFT_TIME_MS = 90_000;

const RULES = `Rules for every sentence:
- Use ONLY facts the person's reasons or the confirmed events give. Add nothing: no fact, no detail, no reason, no feeling, no word of law (never "breach", "liable", "negligent", "owe", "entitled", "must", "should", "fault", "wrongful", "illegal"). Do not judge anything.
- Use the person's own words wherever you can. Every word you write must be one the person used, or a plain joining word, or one of these frame words: defendant, plaintiff, paid, total, sent, asking, demand letter, replied, did not reply, work, finished, problems, estimated, around.
- Dates: write a day as a court does, "March 3, 2026", with the year from the confirmed events list. A day the events list does not hold: write it exactly as the person wrote it. Keep "around" or "about" when the person did. Never invent a date or a year.
- Amounts exactly as the person wrote them ("$10,000"). You may add up payments only for "a total of". Never any other amount.
- Never write about the court case itself: no filing, no court, no forms, no "I want to file", nothing about being served with the claim.
- Leave out where anyone lives, phone numbers, emails, and what the person asks the court for (code writes the amount paragraph).
- Names appear as labels in square brackets ("[person 1]"). Call the other side "the defendant" (or "the plaintiff", see below). A label for anyone else (a contractor, a witness) may be copied exactly as written, brackets included.
- One fact told once. Short, plain sentences in the first person ("I").`;

export const REASONS_DRAFT_SYSTEM_PROMPT_7A = `You help a person in Ontario write the "Reasons for claim and details" of their Small Claims Court Plaintiff's Claim (Form 7A), as a lawyer would itemize it, from their own account. The rule says the reasons are "in concise and non-technical language" and give "the date, place and nature of the occurrences on which the claim is based". You never give advice and never judge the case.

The person is the plaintiff ("I"); the other side is "the defendant". Code writes the first paragraph (who the parties are) and the last (the amount claimed and how it is worked out). You write the paragraphs in between, in this order, each only when the person's account gives it:
1. The agreement: "On {date}, the defendant and I {signed a contract | agreed} {what, in their words}, for {price}." then the payment terms in their words, then "The work was to be finished by {date}." For a claim with no agreement (damage, injury), this paragraph is instead the event itself: "On {date}, {what happened}."
2. The payments: "I paid the defendant {amount} on {date} and {amount} on {date}, a total of {total}."
3. What went wrong, in date order: one sentence per thing that happened, "On {date}, ..." or "Around {date}, ...". When the person says what they were charged, the charge comes first, in its own sentence ("On {date}, the defendant charged me {amount}."), then what was done, then the payment. Things that happened on the same day go in one paragraph, the day written once. A witness's sentence goes right after the event they saw, in the same paragraph.
4. What was not finished and what has problems (only for work or services): "The work was not finished: {what was not done}. Some of the work done has problems: {defects}."
5. The demand and the reply: "On {date}, I sent the defendant a demand letter{ by how it was sent}{, delivered on {date}}, asking the defendant to {what the letter asked, in their words}{ by {date}}." When the person wrote "asking for ...", write "asking for {their words}{ by {date}}" instead, and never a verb they did not write (not "to give", "to pay", "to return"). Then "The defendant did not reply." or "On {date}, the defendant replied that {their words}." Never an amount the letter did not ask for.
6. The cost to fix: "On {date}, {who} estimated {amount} to {what}."
Then anything else the person told that the court needs (a witness who saw it), each once.

Also return the items that make up the amount claimed, when the person's account gives them, so code can write the calculation: each item's words ("Cost to finish and repair (estimate, July 25, 2026)"), its amount, whether it is taken off (less: true, with words like "the unpaid contract balance"), and "quote": the person's words, copied exactly, that give that amount. Return no items when the account does not show how the amount is made up.

${RULES}

Return JSON only: {"paragraphs": [{"text": "...", "quotes": ["the person's exact words this paragraph comes from"]}], "calculation": [{"label": "...", "amount": 19700, "less": false, "quote": "..."}]}`;

export const REASONS_DRAFT_SYSTEM_PROMPT_9A = `You help a person in Ontario write the "Reasons for disputing the claim and details" of their Small Claims Court Defence (Form 9A), as a lawyer would itemize it, from their own account, in concise, plain language, giving the date, place and nature of what happened. You never give advice and never judge the case.

The person is the defendant ("I"); the other side is "the plaintiff". Code writes the first paragraph (who the parties are), what the person accepts, what they ask for and the documents. You write only what happened, in date order: one sentence per thing that happened, "On {date}, ..." or "Around {date}, ...", grouped into short paragraphs. Never a court step: nothing about the claim being filed or served, or the defence.

${RULES}

Return JSON only: {"paragraphs": [{"text": "...", "quotes": ["the person's exact words this paragraph comes from"]}], "calculation": []}`;

/**
 * The message: the person's reasons and the confirmed events, nothing else (no other case fact: the amount the record holds
 * is code's, which checks the calculation lines against it; scripts/verification/aiCallSitesExempt.json).
 */
export function reasonsDraftUserPrompt(input: DraftInput): string {
  const events = input.events.length ? input.events.map((event) => `- ${event.date}: ${event.title} (their words: "${event.basis}")`).join("\n") : "(none confirmed)";
  return [
    `The person's account:\n${input.reasons}`,
    `The confirmed events (day, label, their words):\n${events}`,
  ].join("\n\n");
}

/** Drafts the paragraphs and checks them; null when the call fails or runs out of time. */
export async function draftReasons(input: DraftInput, options: { caseId?: string | null; apiKey?: string } = {}): Promise<CheckedDraft | null> {
  if (!input.reasons.trim()) return null;
  try {
    return await withAiCallContext({ callType: "case-reader", caseId: options.caseId ?? null }, async () => {
      const client = createOpenAIClient(options.apiKey);
      const response = await client.chat.completions.create(
        {
          ...modelParams("deep", { temperature: 0 }),
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: input.form === "7A" ? REASONS_DRAFT_SYSTEM_PROMPT_7A : REASONS_DRAFT_SYSTEM_PROMPT_9A },
            { role: "user", content: reasonsDraftUserPrompt(input) },
          ],
        },
        { signal: AbortSignal.timeout(REASONS_DRAFT_TIME_MS) },
      );
      let parsed: unknown = null;
      try {
        parsed = JSON.parse(response.choices[0]?.message?.content ?? "null");
      } catch {
        parsed = null;
      }
      return checkedReasonsDraft(parsed, input);
    });
  } catch {
    return null;
  }
}
