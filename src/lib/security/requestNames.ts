/**
 * THE NAMES A REQUEST'S CASE HOLDS, SET FOR EVERY MODEL CALL IT MAKES (site owner, 2026-10-25).
 *
 * Every AI route runs its work inside the names of its case (privacy/modelNameContext.ts), so
 * the one AI client replaces them with labels in what it sends and puts them back in what it
 * returns. The names come from what the request carries (an intake, a form's input, its story
 * or fields) and, when the request names a saved case of the signed-in person, from that
 * case's saved intake. The confirmed-guidance gate does this for the routes behind it
 * (intakeGuidanceGate.ts); `withRequestNames` does it for the rest.
 */
import { knownNameLabels, type NameLabel } from "../case-system/privacy/nameLabels";
import { namesInStory as namesIn, otherPartyFromStory, otherPartyNameFromStory } from "../../../app/builder/_components/storyAnswers";
import { sentences } from "../case-system/sentences";
import { withNameLabelsFor } from "../case-system/privacy/modelNameContext";
import { businessOtherSideIn } from "../case-system/caseFile/storyFacts";
import { contactValuesIn, partyName, readParties } from "../case-system/parties/parties";
import { CASE_FILE_SECTION } from "../case-system/caseFile/caseFile";
import { getAuthenticatedOwnedCase, getAuthenticatedUser } from "../supabase/serverAuth";
import { fallbackNames } from "../case-system/privacy/nameFallback";

/**
 * The other side's names in the person's words: first as the story readers pick it out ("my ex, Sarah Jones,", "my
 * spouse Test Partner and I", a business named as the other side), then every other side the patterns find.
 */
export function storyNames(story: string): string[] {
  if (!story.trim()) return [];
  const said = (otherPartyNameFromStory(story) ?? otherPartyFromStory(story) ?? businessOtherSideIn(story))?.value;
  const others = namesIn(story).filter((person) => person.role === "other" || person.role === "suing").map((person) => person.name);
  return [...new Set([...(said ? [said] : []), ...others])];
}

/**
 * Every other name in the person's words, as labels: their own ("my name is ...") as "[you]", anyone else ("my son ...",
 * "my landlord ...", "Dr. ...") as "[person N]". The other side is labelled by knownNameLabels, from storyNames.
 */
function peopleLabels(words: string): NameLabel[] {
  let count = 0;
  return namesIn(words)
    .filter((person) => person.role !== "other" && person.role !== "suing")
    .map((person) => ({ name: person.name, label: person.role === "you" ? "[you]" : `[person ${++count}]` }));
}

const object = (value: unknown): Record<string, unknown> => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {});
const text = (value: unknown): string => (typeof value === "string" ? value : "");

/**
 * Every piece of text a value holds, one per line (a request body, a saved intake). The name reader reads all of the
 * person's words, wherever the route carries them: until 22 Nov only the first story field was read, so a name in a
 * tidy-wording box (fields: [{ key, text }]) or a chat answer went to OpenAI as typed.
 */
export function allText(value: unknown, depth = 0): string {
  if (typeof value === "string") return value;
  if (depth > 12 || !value || typeof value !== "object") return "";
  return (Array.isArray(value) ? value : Object.values(value)).map((item) => allText(item, depth + 1)).filter((item) => item.trim()).join("\n");
}

/**
 * The same text with each line once, in the order first given. Every line is still read: a saved case repeats the
 * site's own saved texts (its analysis, the same library sentences many times over), so staging's largest held 2.3
 * million characters in 32,000 lines, only 1,360 of them different, and reading every copy took the server's only
 * thread for seconds on every request behind the guidance gate (28 Nov 2026; test:name-reader-speed). No sentence spans
 * two lines (sentences.ts splits at a line break), so every name found inside a line is still found, in the same order
 * (all 172 staging cases, 28 Nov 2026: none lost). What changes is only the fallback's run of capitalised words across a
 * line break, which joins the end of one saved text to the start of the next ("Brief" + "Current"): with the copies gone,
 * different texts are neighbours.
 */
export function distinctLines(words: string): string {
  return [...new Set(words.split("\n"))].join("\n");
}

/** Every name the request's own body carries: its intake, its form input, its fields, its story, and every other text in it. */
export function bodyNameLabels(body: Record<string, unknown>): NameLabel[] {
  const intake = { ...object(body.fields), ...object(body.input), ...object(body.intake), ...object(body.intakeData), ...object(body.caseData) };
  const words = distinctLines(allText(body));
  return mergeNameLabels(knownNameLabels(intake, storyNames(words)), peopleLabels(words), fallbackLabels(words));
}

/**
 * The conservative fallback (privacy/nameFallback.ts): every stretch of capitalised words the patterns did not find and the
 * allowlist does not cover, as "[name N]". Merged last, so a name the patterns found keeps its own label.
 */
export function fallbackLabels(words: string): NameLabel[] {
  return fallbackNames(words).map((name, index) => ({ name, label: `[name ${index + 1}]` }));
}

/** Two lists of names as one, each name once (the first label wins). */
export function mergeNameLabels(...lists: readonly NameLabel[][]): NameLabel[] {
  const out: NameLabel[] = [];
  for (const item of lists.flat()) if (!out.some((held) => held.name.toLowerCase() === item.name.toLowerCase())) out.push(item);
  return out;
}

/** Every text a saved case holds, each line once: its story, its intake data and its checkpoint's sections. */
function savedCaseWords(master: unknown): string {
  const intake = object(object(master).intakeData);
  const story = text(object(object(object(master).intakeCheckpoint).sections).story && object(object(object(object(master).intakeCheckpoint).sections).story).text) || text(intake.facts);
  return distinctLines([story, allText(intake), allText(object(object(master).intakeCheckpoint).sections)].filter((item) => item.trim()).join("\n"));
}

/** The names a saved case holds: its intake data and its story. */
export function savedCaseNameLabels(master: unknown): NameLabel[] {
  const intake = object(object(master).intakeData);
  const words = savedCaseWords(master);
  return mergeNameLabels(partyNameLabels(object(object(master).intakeCheckpoint).sections), knownNameLabels(intake, storyNames(words)), peopleLabels(words), fallbackLabels(words));
}

/**
 * THE LABELS ONE REQUEST USES, the one assembly (both wrappers: withRequestNames below, intakeGuidanceGate.ts
 * withConfirmedGuidance): the saved case's names, then the request body's, then (T4 round of 20 Dec 2026, item 1a) each
 * street address, postal code, phone number and email the person's words carry that no label already covers, each whole,
 * with the next free number of its kind ("[phone number 2]" after a held "[phone number 1]"), so a value from the story
 * never shares a label with another and is put back exactly. Before, only a value held in the parties record was
 * labelled: T4's three phone numbers, two emails, two postal codes and street names went to OpenAI as typed.
 */
export function requestLabels(master: unknown | null, body: Record<string, unknown>): NameLabel[] {
  const labels = mergeNameLabels(master ? savedCaseNameLabels(master) : [], bodyNameLabels(body));
  const words = [master ? savedCaseWords(master) : "", distinctLines(allText(body))].filter((item) => item.trim()).join("\n");
  const counts: Record<string, number> = {};
  for (const { label } of labels) {
    const kind = /^\[(street address|postal code|phone number|email address) (\d+)\]$/.exec(label);
    if (kind) counts[kind[1]] = Math.max(counts[kind[1]] ?? 0, Number(kind[2]));
  }
  const covered = (value: string) => labels.some((item) => item.name.toLowerCase() === value.toLowerCase());
  const contacts: NameLabel[] = [];
  for (const { kind, value } of contactValuesIn(words)) {
    if (covered(value)) continue;
    counts[kind] = (counts[kind] ?? 0) + 1;
    contacts.push({ name: value, label: `[${kind} ${counts[kind]}]`, whole: true });
  }
  return mergeNameLabels(labels, contacts);
}

/** For routes outside the confirmed-guidance gate: the request's names (and its saved case's, when it names one). */
export function withRequestNames<T extends Request>(handler: (request: T) => Promise<Response>): (request: T) => Promise<Response> {
  return async (request: T) => {
    let body: Record<string, unknown> = {};
    try { body = object(JSON.parse(await request.clone().text())); } catch { /* the handler answers a bad body itself */ }
    let saved: unknown | null = null;
    const caseId = typeof body.caseId === "string" ? body.caseId : null;
    if (caseId) {
      const user = await getAuthenticatedUser(request as never).catch(() => null);
      const owned = user ? await getAuthenticatedOwnedCase(request, user as never, caseId, { masterKeys: ["intakeData", "intakeCheckpoint"] }).catch(() => null) : null;
      if (owned) saved = owned.master_result;
    }
    return withNameLabelsFor(requestLabels(saved, body), () => handler(request));
  };
}

/**
 * EVERY PARTY DETAIL THE CASE RECORD HOLDS, AS LABELS (site owner, 14 Nov 2026, rule 3: names, addresses, phone numbers
 * and emails are never sent to OpenAI). The parties record (CASE_FILE_SECTION.parties) is read here, by the label layer
 * only, so the one AI client replaces each value with its label in anything sent and puts it back in what comes back.
 * No AI request builder reads the record itself (test:parties-never-to-ai). A name is matched whole and by its parts; a
 * street, postal code, phone number or email only whole. Each value gets its own numbered label, so putting it back is
 * exact.
 */
export function partyNameLabels(sections: unknown): NameLabel[] {
  const record = readParties(object(object(sections)[CASE_FILE_SECTION]).parties);
  if (!record) return [];
  const out: NameLabel[] = [];
  let other = 0;
  let party = 0;
  const counts: Record<string, number> = {};
  const next = (kind: string) => { counts[kind] = (counts[kind] ?? 0) + 1; return `[${kind} ${counts[kind]}]`; };
  for (const item of record.list) {
    const label = item.you ? "[you]" : item.side === "other" ? (other++ === 0 ? "[the other party]" : `[other party ${other}]`) : `[party ${++party}]`;
    const { details } = item;
    for (const name of [partyName(item), details.fullName, details.companyName, details.alsoKnownAs].map(text).filter((value) => value.trim())) out.push({ name: name.trim(), label });
    if (details.repName?.trim()) out.push({ name: details.repName.trim(), label: next("representative") });
    for (const key of ["street", "repStreet"] as const) if (details[key]?.trim()) out.push({ name: details[key]!.trim(), label: next("street address"), whole: true });
    for (const key of ["postalCode", "repPostalCode"] as const) if (details[key]?.trim()) out.push({ name: details[key]!.trim(), label: next("postal code"), whole: true });
    for (const key of ["phone", "repPhone"] as const) if (details[key]?.trim()) out.push({ name: details[key]!.trim(), label: next("phone number"), whole: true });
    for (const key of ["email", "repEmail"] as const) if (details[key]?.trim()) out.push({ name: details[key]!.trim(), label: next("email address"), whole: true });
    if (details.repLso?.trim()) out.push({ name: details.repLso.trim(), label: next("licence number"), whole: true });
  }
  // The witnesses, experts and contact people (BIG TEST 1, item 6): each name, street, postal code, phone and email gets its
  // own label, as a party's does. Their organisation and title are kept (owner's design of 19 Dec 2026: organisation names
  // are kept; a company that is a party is labelled above as that party).
  for (const person of record.people ?? []) {
    const { details } = person;
    if (details.fullName?.trim()) out.push({ name: details.fullName.trim(), label: next(person.role === "contact" ? "contact person" : person.role) });
    if (details.street?.trim()) out.push({ name: details.street.trim(), label: next("street address"), whole: true });
    if (details.postalCode?.trim()) out.push({ name: details.postalCode.trim(), label: next("postal code"), whole: true });
    if (details.phone?.trim()) out.push({ name: details.phone.trim(), label: next("phone number"), whole: true });
    if (details.email?.trim()) out.push({ name: details.email.trim(), label: next("email address"), whole: true });
  }
  return mergeNameLabels(out);
}
