/**
 * THE PARTIES OF A CASE: ONE RECORD (site owner, 14 Nov 2026, rules 1 and 2; Chrome forms test on #550).
 *
 * Where it lives: the case record's own section, `sections.caseFile.parties` (CASE_FILE_SECTION), written only by the
 * browser's one writer (app/_components/caseWrite.ts writeParties) and saved with the case like every other answer.
 * Read only through caseFileOf (`file.parties`). An older case has no record: its parties are read from what it holds
 * (the other party's name, the whole Small Claims form's boxes: caseFile/oldParties.ts), never written back.
 *
 * The person is the party with `you: true`. Every party is on a side: "yours" (the person's side: co-plaintiffs, or
 * co-defendants when the person is sued) or "other". A form puts each side in its own boxes (plaintiffs or defendants by
 * the person's role), each party as its own entry, never two in one name.
 *
 * A detail is known (given), settled ("I'm not sure": never asked again) or still to ask. The other side's phone, email
 * and representative, and anyone's second name, other names and representative, are optional: accepted, never asked.
 *
 * PRIVACY (rule 3): nothing here is sent to a model. The AI client labels every name and detail this record holds
 * (privacy/nameLabels.ts), and no AI request builder may import this module (test:parties-never-to-ai).
 *
 * Pure: no React, no network, no model. States no law.
 */
import { wholeSentences } from "../sentences";
import { PROVINCE_IN_ADDRESS, isOntario, provinceCode } from "./province";
import { isOntarioCity, isPlaceName, partyDetailFits } from "../caseFile/factTypes";

export const PARTY_DETAILS = [
  "companyName", "firstName", "secondName", "lastName", "fullName", "alsoKnownAs",
  "street", "city", "province", "postalCode", "phone", "email",
  "repName", "repLso", "repStreet", "repCity", "repProvince", "repPostalCode", "repPhone", "repEmail",
] as const;
export type PartyDetail = (typeof PARTY_DETAILS)[number];
export type PartySide = "yours" | "other";
export type PartyKind = "person" | "company";
export const INCORPORATED = ["yes", "no", "unknown"] as const;
export type Incorporated = (typeof INCORPORATED)[number];

export type Party = {
  id: string;
  /** The person using the site. */
  you?: true;
  side: PartySide;
  kind?: PartyKind;
  /** The kind came from the story (a story offer's Yes, or the reading's kind filled in), not chosen by the person: shown
   *  as "A person" / "A company or business" with "From your story" and Change (round of 18 Dec 2026, E1). */
  kindFrom?: "story";
  details: Partial<Record<PartyDetail, string>>;
  /** A business on the other side: whether it is incorporated, as the person answered (item 2 of L-1, 27 Dec 2026); "unknown"
   *  is their "I don't know", and then no full legal name is asked for. Only on a company row. */
  incorporated?: Incorporated;
  /** Details the person said "I'm not sure" about: never asked again. */
  unsure: PartyDetail[];
  /**
   * Details shown from what the person gave in another place (the city and province on the home page: withStartLocation;
   * the other side's name they gave in the chat: withHeldOtherName), read each time, never saved here (caseWrite.ts
   * writeParties drops them): one fact, held once (C9).
   */
  heldElsewhere?: PartyDetail[];
  /**
   * The details on this entry the story gave that the person has not confirmed yet (the owner, 28 Dec 2026, top priority:
   * "one entry per party in parties.list from the moment the story is read: the name read from the story goes ON that entry
   * (marked 'from your story, not yet confirmed'), with every detail the story gives. Typed details go on the same entry").
   * Put there by withStoryPartiesHeld when page 1 first reads the story; each is still offered (Yes / No / I'm not sure) and
   * waits in every form box (formMap.ts) until page 2's one "Yes, this is right" (withAllConfirmed) clears the marks.
   */
  fromStory?: PartyDetail[];
};

/** Whether a detail on this entry is the story's, not yet confirmed. */
export const storyMarked = (party: Pick<Party, "fromStory">, detail: PartyDetail): boolean => Boolean(party.fromStory?.includes(detail));

/** The entry with a detail's story mark taken off (the person answered it: Yes, typed over it, No or not sure). */
export function withoutStoryMark(party: Party, detail: PartyDetail): Party {
  if (!storyMarked(party, detail)) return party;
  const marks = (party.fromStory ?? []).filter((each) => each !== detail);
  const { fromStory: _gone, ...rest } = party;
  return marks.length ? { ...rest, fromStory: marks } : rest;
}

/**
 * PEOPLE WHO ARE NOT PARTIES (BIG TEST 1, item 6, 19 Dec 2026): a witness (saw or heard what happened), an expert (examined or
 * inspected and reported; never a business that only wrote a quote, 29 Dec 2026, item 8: T3's Alan Ferreira of Ridgeback Contracting) and a contact person at a company party (T3: Derek
 * Holloway, President of Brightline Renovations Inc.). Held apart from `list`, so a witness is never put in a plaintiff's or
 * defendant's boxes. The person adds each one; a name in the story is never a decision to call that person.
 */
// "involved": a person or business that was part of what happened, such as a tow company or a car rental, without seeing or
// hearing what the case is about (site owner's fix list of 22 Dec 2026, item 6b: "businesses that provided a service are
// \"others involved\", not witnesses"; T5 listed TEST Capital Towing as a witness).
export const PERSON_ROLES = ["witness", "expert", "contact", "involved"] as const;
export type PersonRole = (typeof PERSON_ROLES)[number];
export const PERSON_DETAILS = ["fullName", "organisation", "title", "street", "city", "province", "postalCode", "phone", "email"] as const;
export type PersonDetail = (typeof PERSON_DETAILS)[number];
export type CasePerson = { id: string; role: PersonRole; details: Partial<Record<PersonDetail, string>> };
/** A person the checked reading read from the story (T4 round, item 1b): their role, each detail the quote writes, what they
 *  did in a few words, and the story's sentence. Not yet the person's choice: confirmed once on page 2 (item 3). */
export type ReadPerson = { role: PersonRole; details: Partial<Record<PersonDetail, string>>; did?: string; quote: string };

export type PartiesRecord = {
  version: 1;
  list: Party[];
  /** Story offers the person answered "No, that's not right": never offered again. */
  declined: string[];
  /** Witnesses, experts and contact people (none in a record saved before 19 Dec 2026). Every change spreads the record, and
   *  each place that builds one by hand carries this, so a save never drops it. */
  people?: CasePerson[];
};

/** What caseFileOf holds: the list, and whether it is the person's record (false: read from an older case). */
export type PartiesHeld = { list: Party[]; recorded: boolean; people?: CasePerson[] };

/** The people of the given roles, in the order the person entered them (the Form 13A draft and map: witnesses and experts). */
export function peopleOf(people: readonly CasePerson[] | undefined, roles: readonly PersonRole[]): CasePerson[] {
  return (people ?? []).filter((person) => roles.includes(person.role));
}

/** A person's name as typed, or "" while none is. */
export const personName = (person: CasePerson): string => clean(person.details.fullName);

const joined = (values: readonly (string | undefined)[], between: string): string =>
  values.map((value) => value?.trim()).filter(Boolean).join(between);

/** A person's title and organisation, "General Contractor, TEST Ridgeback Contracting Ltd.", or "" while neither is given
 *  (Form 13A's map puts it in the address box: the name with it does not fit the one-line name box). */
export function personAbout(person: CasePerson): string {
  return joined([person.details.title, person.details.organisation], ", ");
}

/** A person's name with their title and organisation, as the Form 13A draft words it:
 *  "TEST Alan Ferreira (General Contractor, TEST Ridgeback Contracting Ltd.)". One owner, so a person is worded once. */
export function personTitleLine(person: CasePerson): string {
  const about = personAbout(person);
  return `${personName(person)}${about ? ` (${about})` : ""}`;
}

/** A person's address on one line, "street, city, province postal code", or "" while none is given. */
export function personAddress(person: CasePerson): string {
  const { street, city, province, postalCode } = person.details;
  return joined([street, city, joined([province ? provinceCode(province) : undefined, postalCode], " ")], ", ");
}

export const MAX_PARTIES = 40;
const MAX_DETAIL = 300;
const MAX_DECLINED = 400;

const object = (value: unknown): Record<string, unknown> => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {});
const isDetail = (key: unknown): key is PartyDetail => typeof key === "string" && (PARTY_DETAILS as readonly string[]).includes(key);
const clean = (value: unknown): string => (typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "");

/** The record as saved, checked; null when anything in it is not well formed (nothing half-read). */
export function readParties(raw: unknown): PartiesRecord | null {
  const record = object(raw);
  if (record.version !== 1 || !Array.isArray(record.list) || record.list.length > MAX_PARTIES) return null;
  const declined = record.declined === undefined ? [] : record.declined;
  if (!Array.isArray(declined) || declined.length > MAX_DECLINED || !declined.every((key) => typeof key === "string" && key.length <= 600)) return null;
  const list: Party[] = [];
  const ids = new Set<string>();
  for (const rawParty of record.list) {
    const party = object(rawParty);
    if (typeof party.id !== "string" || !/^[A-Za-z0-9_-]{1,40}$/.test(party.id) || ids.has(party.id)) return null;
    ids.add(party.id);
    if (party.side !== "yours" && party.side !== "other") return null;
    if (party.kind !== undefined && party.kind !== "person" && party.kind !== "company") return null;
    if (party.you !== undefined && party.you !== true) return null;
    if (party.kindFrom !== undefined && party.kindFrom !== "story") return null;
    const details: Partial<Record<PartyDetail, string>> = {};
    for (const [key, value] of Object.entries(object(party.details))) {
      if (!isDetail(key) || typeof value !== "string" || value.length > MAX_DETAIL) return null;
      if (value.trim()) details[key] = key === "province" || key === "repProvince" ? provinceCode(value) : value;
    }
    const unsure = party.unsure === undefined ? [] : party.unsure;
    if (!Array.isArray(unsure) || !unsure.every(isDetail)) return null;
    if (party.incorporated !== undefined && !(INCORPORATED as readonly unknown[]).includes(party.incorporated)) return null;
    // The details the story put on this entry and the person has not yet confirmed (Party.fromStory): only details it holds.
    const fromStory = party.fromStory === undefined ? [] : party.fromStory;
    if (!Array.isArray(fromStory) || !fromStory.every(isDetail)) return null;
    const marked = [...new Set(fromStory as PartyDetail[])].filter((detail) => details[detail] !== undefined);
    list.push({ id: party.id, ...(party.you === true ? { you: true as const } : {}), side: party.side, ...(party.kind ? { kind: party.kind as PartyKind } : {}), ...(party.kind && party.kindFrom === "story" ? { kindFrom: "story" as const } : {}), details, unsure: [...new Set(unsure as PartyDetail[])] , ...(party.kind === "company" && party.incorporated ? { incorporated: party.incorporated as Incorporated } : {}), ...(marked.length ? { fromStory: marked } : {}) });
  }
  if (list.filter((party) => party.you).length > 1) return null;
  const people = readPeople(record.people);
  if (people === null) return null;
  return { version: 1, list, declined: declined as string[], ...(people.length ? { people } : {}) };
}

const isPersonDetail = (key: unknown): key is PersonDetail => typeof key === "string" && (PERSON_DETAILS as readonly string[]).includes(key);

/** The people as saved, checked; [] when none; null when anything in them is not well formed (nothing half-read). */
function readPeople(raw: unknown): CasePerson[] | null {
  if (raw === undefined) return [];
  if (!Array.isArray(raw) || raw.length > MAX_PARTIES) return null;
  const people: CasePerson[] = [];
  const ids = new Set<string>();
  for (const rawPerson of raw) {
    const person = object(rawPerson);
    if (typeof person.id !== "string" || !/^[A-Za-z0-9_-]{1,40}$/.test(person.id) || ids.has(person.id)) return null;
    ids.add(person.id);
    if (!(PERSON_ROLES as readonly unknown[]).includes(person.role)) return null;
    const details: Partial<Record<PersonDetail, string>> = {};
    for (const [key, value] of Object.entries(object(person.details))) {
      if (!isPersonDetail(key) || typeof value !== "string" || value.length > MAX_DETAIL) return null;
      if (value.trim()) details[key] = key === "province" ? provinceCode(value) : value;
    }
    people.push({ id: person.id, role: person.role as PersonRole, details });
  }
  return people;
}

const COMPANY = /\b(?:Ltd|Limited|Inc|Incorporated|Corp|Corporation|Co|Company|LLP|LP|Ltée|Ltee|Ltd\.?|Inc\.?|Corp\.?)\b\.?$|\b(?:Ltd|Inc|Corp|LLP)\.?\b/i;
/** A name that names a company in its own words ("Ltd.", "Inc.", "Corporation"). */
export const isCompanyName = (name: string): boolean => COMPANY.test(name.trim());

/** A party's name as it is written: the company's name, or the person's names in order, or the name as given whole. */
export function partyName(party: Party): string {
  const { companyName, firstName, secondName, lastName, fullName } = party.details;
  if (party.kind !== "person" && companyName) return companyName;
  const parts = [firstName, secondName, lastName].map(clean).filter(Boolean);
  return parts.length ? parts.join(" ") : clean(fullName) || clean(companyName);
}

/** Known (given), settled ("I'm not sure"), or still to ask. */
export function detailStatus(party: Party, detail: PartyDetail): "known" | "settled" | "ask" {
  if (clean(party.details[detail])) return "known";
  return party.unsure.includes(detail) ? "settled" : "ask";
}

const ADDRESS: PartyDetail[] = ["street", "city", "province", "postalCode"];

/**
 * The details the asker still asks of a party, in order: the kind (a person or a company), the name, the address; and,
 * for the person, their phone and email. Optional details are never asked (rule 1: "and, if given ...").
 */
export function detailsToAsk(party: Party): PartyDetail[] {
  const name: PartyDetail[] = party.kind === "company" ? ["companyName"] : party.kind === "person" ? ["firstName", "lastName"] : [];
  const own: PartyDetail[] = party.you ? ["phone", "email"] : [];
  return [...name, ...ADDRESS, ...own].filter((detail) => detailStatus(party, detail) === "ask");
}

/** Whether the kind (person or company) is still to ask. */
export const kindToAsk = (party: Party): boolean => !party.kind;

// ---- The details typed in the story, offered once each (rule 2) -------------------------------------------------

export type PartyOffer = {
  /** Stable: the same detail in the same story is the same offer ("you:email:a@b.ca"). */
  key: string;
  /** "you", "yours:N" for the Nth party on the person's own side after them (S1's second plaintiff), or "other:N" for the
   *  Nth other party the story names. */
  party: string;
  /** The other party's name as the story gives it (to match a party already held). */
  partyName?: string;
  kind?: PartyKind;
  detail: PartyDetail;
  value: string;
  /** The story's own words the value comes from (or, `from` not "story", the words to show where it came from). */
  quote: string;
  /** Where it came from: the story (default), the start's city, or an answer the person typed (findings 2, 3). */
  from?: "story" | "start" | "answer";
};

// An English street ("100 Sample Road") or a French one, the street word first ("8 rue de l'Église"; Chrome pass 3 on
// #550, S2, 19 Nov 2026: the defendant's Gatineau address, typed as an answer, was not carried to the Parties step).
const STREET = String.raw`\d+[A-Za-z]?(?:-\d+)?\s+(?:(?:[A-Z][\p{L}'.-]*\s+){0,4}(?:Street|St\.?|Road|Rd\.?|Avenue|Ave\.?|Boulevard|Blvd\.?|Drive|Dr\.?|Lane|Ln\.?|Way|Court|Ct\.?|Crescent|Cres\.?|Place|Pl\.?|Terrace|Parkway|Highway|Hwy\.?)|(?:[Rr]ue|[Cc]hemin|[Cc]h\.|[Bb]oulevard|[Bb]oul\.|[Aa]venue|[Aa]v\.|[Rr]oute|[Rr]ang|[Mm]ontée|[Cc]ôte|[Pp]lace|[Pp]romenade)\s+(?:(?:de|du|des|de la|de l'|de l’|la|le|les|l'|l’|d'|d’)\s*)?[\p{L}'’.-]+(?:\s+[\p{Lu}][\p{L}'’.-]*){0,3})`;
/** Every province and territory as an address writes it; the province is kept as written (Ontario as ON). */
const PROVINCE = PROVINCE_IN_ADDRESS;
/** A Canadian postal code ("L4N 2K9", "K1A0B1"). */
const POSTAL_CODE = String.raw`[A-Z]\d[A-Z]\s?\d[A-Z]\d`;
// The unit is part of the street ("75 TEST Dundas Street West, Unit 5", "300 TEST Richmond Street, Apartment 12", "1200 TEST
// Bay Street, Suite 900": S2 and S4 of the build spec, 22 Dec 2026, whose units were read and dropped), and a direction may
// follow the street's word ("400 TEST Simcoe Street North": S1, whose address was not read at all).
const ADDRESS_RE = new RegExp(String.raw`(${STREET}(?:\s+(?:North|South|East|West)\b)?)(?:\s*,\s*((?:Unit|Apt\.?|Apartment|Suite|app\.?|bureau|#)\s*\w+)\s*)?\s*,\s*([\p{Lu}][\p{L}'.-]*(?:\s+[\p{Lu}][\p{L}'.-]*){0,3})\s*,?\s+(${PROVINCE})(?![\p{L}])\.?\s*,?\s*(${POSTAL_CODE})?`, "u");
// An area code in brackets only as "(905)": the bracket that opens "(905-555-0190, sales@...)" is not the phone's (S1 of the
// build spec, 22 Dec 2026: offered as "(905-555-0190").
const PHONE_RE = /(?:\+?1[\s.-]?)?(?:\(\d{3}\)\s?|\b\d{3}[\s.-])\d{3}[\s.-]\d{4}\b/;
const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/;

export type ContactKind = "street address" | "postal code" | "phone number" | "email address";

/**
 * Every street address, postal code, phone number and email the words write, each once, with its kind (T4 round of 20 Dec
 * 2026, item 1a): for the label layer (security/requestNames.ts requestLabels), so none reaches OpenAI as typed. The same
 * patterns the parties reader uses (above), never a second copy. Reads no fact of the case: it decides nothing.
 */
export function contactValuesIn(words: string): { kind: ContactKind; value: string }[] {
  const out: { kind: ContactKind; value: string }[] = [];
  const add = (kind: ContactKind, value: string) => {
    const trimmed = value.trim();
    if (trimmed && !out.some((item) => item.value === trimmed)) out.push({ kind, value: trimmed });
  };
  // Emails first: an email's digits are never read as a phone number, nor its letters as a postal code.
  for (const match of words.matchAll(new RegExp(EMAIL_RE.source, "g"))) add("email address", match[0]);
  const rest = out.reduce((text, item) => text.split(item.value).join(" "), words);
  for (const match of rest.matchAll(new RegExp(PHONE_RE.source, "g"))) add("phone number", match[0]);
  for (const match of rest.matchAll(new RegExp(String.raw`(?<![\p{L}\d])${STREET}(?![\p{L}])`, "gu"))) add("street address", match[0]);
  for (const match of rest.matchAll(new RegExp(String.raw`(?<![\p{L}\d])${POSTAL_CODE}(?![\p{L}\d])`, "gu"))) add("postal code", match[0]);
  return out;
}
const YOU_NAME_RE = /\b[Mm]y (?:full |legal )?name is ([A-Z][\p{L}'-]+(?:\s+[A-Z][\p{L}'-]+){0,3})/u;
const SUING_RE = /\b(?:I am|I'm|we are|we're) (?:suing|making a claim against|claiming against)\s+(.+)$/i;/**
 * The person's own address in a sentence of its own ("I live at 27 TEST Cedar Lane, Barrie, Ontario L4N 2K9."; "My address
 * is ..."). T4, the owner's live story of 20 Dec 2026: read only in the "My name is" sentence, the city came from the AI
 * reading or not at all, so page 2 did not ask "Barrie" against the start's "Ottawa" (live runs of 21 Dec 2026).
 */
// Also "My business address is ..." (S2) and "We are <names>, a married couple living at ..." (S1): build spec Appendix A.
const YOUR_ADDRESS_RE = /^(?:I|We)\s+(?:live|reside|am living|are living)\s+at\b|\b[Mm]y\s+(?:home\s+|mailing\s+|street\s+|business\s+)?address\s+is\b|\b[Oo]ur\s+(?:home\s+|mailing\s+)?address\s+is\b|^(?:I am|I'm|We are|We're)\s+[^.]*?\b(?:living|residing)\s+at\b/;
const SAME_ADDRESS_RE = /\bat the same address\b/i;

/** The story's sentences, kept whole ("Ltd., 100 Sample Road" and "ON K1A 0A1" are not ends of sentences). */
export function storySentences(story: string): string[] {
  // The one sentence splitter (sentences.ts; test:shared-behaviour).
  return wholeSentences(story);
}

type Address = { street: string; city: string; province: string; postalCode?: string; quote: string };
// A province is written as its code by the one owner (province.ts provinceCode; owner fix list 22 Dec 2026, item 7).
function addressIn(text: string): Address | null {
  const match = ADDRESS_RE.exec(text);
  if (!match) return null;
  return { street: [match[1].trim(), match[2]?.trim()].filter(Boolean).join(", "), city: match[3].trim(), province: provinceCode(match[4]), ...(match[5] ? { postalCode: match[5].toUpperCase().replace(/^(\w{3})(\w{3})$/, "$1 $2") } : {}), quote: match[0].trim() };
}

/**
 * A story that opens by naming the person and the other side, each with a city ("TEST Tess Plaintiff, Ottawa, hired TEST
 * Fakebuild Contracting Inc., Ottawa, in January 2026 ..."; "TEST Alex Plaintiff, Ottawa, sues TEST BuildRight Ltd.,
 * Toronto, for ..."; "TEST Sam Applicant, Ottawa, wants a divorce ..."). Chrome's test of #561 (23 Nov 2026): every name,
 * city and "Inc." in these was asked again, because only "My name is ..." and "I am suing ..." were read. Read only when
 * the words after the first name are a place (isPlaceName) and then a verb, so a sentence that merely starts with a name
 * is not read as an introduction. Each value is offered once, never filled in (site owner, 23 Nov 2026).
 */
const NAME_WORDS = String.raw`[\p{Lu}][\p{L}'’&.-]*(?:\s+(?:[\p{Lu}][\p{L}'’&.-]*|&|and|of|de|du))*?`;
const COMPANY_END = String.raw`(?:\s+(?:Inc|Ltd|Ltée|Ltee|Limited|Incorporated|Corp|Corporation|Co|LLC|LLP)\.?)?`;
const INTRO_RE = new RegExp(String.raw`^(${NAME_WORDS}${COMPANY_END}),\s+([\p{Lu}][\p{L}'’. -]*?),\s+(hired|sues|is suing|sued|paid|lent|loaned|owes|rented|bought|sold|contracted|retained|wants|is asking|asks|needs|was|is|has)\b(.*)$`, "u");
const OTHER_AFTER_VERB = new RegExp(String.raw`^\s+(?:from\s+|to\s+)?(?:the\s+)?(${NAME_WORDS}${COMPANY_END})(?:,\s+([\p{Lu}][\p{L}'’. -]*?))?(?=,|\.|\s+(?:for|in|on|to|by|about|because|over|after|since|at)\b|$)`, "u");

type Intro = { you: { name: string; city: string }; other?: { name: string; city?: string } };
function introOf(sentence: string): Intro | null {
  const match = INTRO_RE.exec(sentence.trim());
  if (!match || !isPlaceName(match[2]) || isPlaceName(match[1])) return null;
  const intro: Intro = { you: { name: match[1].trim(), city: match[2].trim() } };
  if (/^(?:hired|sues|is suing|sued|paid|lent|loaned|owes|rented|bought|sold|contracted|retained)$/.test(match[3])) {
    const other = OTHER_AFTER_VERB.exec(match[4]);
    const name = other?.[1]?.trim().replace(/\.$/, (end) => (/\b(?:Inc|Ltd|Ltée|Ltee|Corp|Co)$/.test(other![1].trim().slice(0, -1)) ? end : ""));
    if (name && /\s/.test(name) && !isPlaceName(name)) intro.other = { name, ...(other?.[2] && isPlaceName(other[2]) ? { city: other[2].trim() } : {}) };
  }
  return intro;
}

const isYouSentence = (sentence: string) => YOU_NAME_RE.test(sentence);
const isSuingSentence = (sentence: string) => SUING_RE.test(sentence);

/**
 * Where a name read from "I am suing <name> ..." ends: just after a company's suffix ("Saint-Jérôme Rénovations Ltée"),
 * else before the sentence goes on ("... for my $1,200 deposit", "... because ..."). Read past them, "Saint-Jérôme
 * Rénovations Ltée for my $1" was offered as a person's name (19 Nov 2026).
 */
function nameEnd(name: string | undefined): string | undefined {
  if (!name) return name;
  const company = /^(.*?\s(?:Ltd|Ltée|Ltee|Limited|Inc|Incorporated|Corp|Corporation|Co|LLC|LLP)\.?)(?=\s|$)/u.exec(name);
  if (company) return company[1].trim();
  return name.split(/\s+(?:for|because|over|about|after|since|who|which|to|from|on|in)\s/)[0].trim();
}

function offersOf(party: string, details: { detail: PartyDetail; value: string; quote: string }[], name?: string, kind?: PartyKind): PartyOffer[] {
  return details.map(({ detail, value, quote }) => ({ key: `${party === "you" ? "you" : party.startsWith("yours:") ? `yours:${(name ?? "").toLowerCase()}` : `other:${(name ?? "").toLowerCase()}`}:${detail}:${value.toLowerCase()}`, party, ...(name ? { partyName: name } : {}), ...(kind ? { kind } : {}), detail, value, quote }));
}

function addressDetails(address: Address | null): { detail: PartyDetail; value: string; quote: string }[] {
  if (!address) return [];
  return [
    { detail: "street" as const, value: address.street, quote: address.quote },
    { detail: "city" as const, value: address.city, quote: address.quote },
    { detail: "province" as const, value: address.province, quote: address.quote },
    ...(address.postalCode ? [{ detail: "postalCode" as const, value: address.postalCode, quote: address.quote }] : []),
  ];
}

/**
 * A PERSON OR A COMPANY, FROM THE STORY'S OWN WORDS, WHEN THE READING KEPT NO KIND (site owner, 27 Dec 2026, decision 2 after
 * the live test of S3: Daniel Wong, being sued by his neighbour, was asked "a person or a company?" for himself although his
 * story says "My name is TEST Daniel Wong" and "I am over 18"; the checked reading kept no yourKind).
 *
 * The owner's rule, word for word: "the person telling the story is a person when they give their own first and last name,
 * or say "I am over 18" or "I am an individual"; another named party is a person when the name has no company word (Inc.,
 * Ltd., Corp., LLP, Limited, Incorporated, Company) and the story calls them a neighbour, friend, relative, landlord or
 * similar." Code first, no AI. It only fills a kind nothing else gave: the reading's kind, and a name's own company word,
 * win (parties.ts storyPartyOffers). Never a company: the rule only ever says "a person". What it brings is still offered
 * with the name, and the person confirms or changes it (s. 4). Part of storyPartyOffers (the one place a story party offer
 * gets its kind; test:one-decider), never exported. Pure.
 */
/** The owner's company words. A name holding one is never read as a person here. */
const COMPANY_WORD = /\b(?:Inc|Ltd|Corp|LLP|Limited|Incorporated|Company|Corporation)\b\.?/i;

/** "I am over 18", "I am an individual" (also "I'm"; and "We are over 18" when two people tell it together, S1). */
const SAYS_PERSON = /\b(?:I(?:\s+am|'m|’m)|We(?:\s+are|'re|’re))\s+(?:over\s+(?:the\s+age\s+of\s+)?18|over\s+eighteen|an\s+individual)\b/i;

/** How a person gives their own name: "My name is ...", "I am ...", "I'm ..." ("We are ... and ..." when two tell it, S1). */
const GIVES_NAME = /\b(?:my\s+name\s+is|I\s+am|I'm|I’m|We\s+are|We're|We’re)\s+$/i;

/**
 * The words that call a named party someone a person knows as a person (the owner's "neighbour, friend, relative, landlord
 * or similar"): each as "my <word>".
 */
const KNOWN_AS = /\bmy\s+(?:next-door\s+)?(?:neighbou?r|friend|relative|cousin|brother|sister|mother|father|mom|mum|dad|son|daughter|aunt|uncle|niece|nephew|grandmother|grandfather|landlord|landlady|tenant|roommate|room-mate|housemate|ex|ex-(?:husband|wife|partner|boyfriend|girlfriend)|former\s+(?:husband|wife|partner)|co-?worker|colleague|in-law|brother-in-law|sister-in-law|mother-in-law|father-in-law)\b/i;

const escapeForPattern = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const nameWords = (name: string) => name.trim().split(/\s+/).filter(Boolean);

/** The sentences of the story that hold this name (case and spacing ignored). */
function sentencesNaming(story: string, name: string): string[] {
  const pattern = new RegExp(nameWords(name).map(escapeForPattern).join("\\s+"), "i");
  return wholeSentences(story).filter((sentence) => pattern.test(sentence));
}

/**
 * The person telling the story: "person" when the story gives their own first and last name ("My name is TEST Daniel Wong",
 * the name the reading read, two words or more, no company word), or says "I am over 18" or "I am an individual". Otherwise
 * nothing: the question stays.
 */
function yourKindFromStory(story: string, yourName?: string): PartyKind | undefined {
  if (SAYS_PERSON.test(story)) return "person";
  const name = (yourName ?? "").trim();
  if (nameWords(name).length < 2 || COMPANY_WORD.test(name)) return undefined;
  const pattern = new RegExp(nameWords(name).map(escapeForPattern).join("\\s+"), "i");
  for (const sentence of wholeSentences(story)) {
    const found = pattern.exec(sentence);
    if (found && GIVES_NAME.test(sentence.slice(0, found.index))) return "person";
  }
  return undefined;
}

/**
 * Another named party: "person" when the name has no company word and a sentence naming them calls them "my neighbour",
 * "my friend", "my landlord" or the like. Otherwise nothing.
 */
function otherKindFromStory(story: string, name?: string): PartyKind | undefined {
  const held = (name ?? "").trim();
  if (!held || COMPANY_WORD.test(held)) return undefined;
  return sentencesNaming(story, held).some((sentence) => KNOWN_AS.test(sentence)) ? "person" : undefined;
}

/** Every party detail the story gives, as offers (before taking out what is held or turned down). */
function allStoryOffers(story: string): PartyOffer[] {
  const offers: PartyOffer[] = [];
  let others = 0;
  for (const sentence of storySentences(story)) {
    const intro = introOf(sentence);
    if (intro) {
      const yourKind: PartyKind = isCompanyName(intro.you.name) ? "company" : "person";
      offers.push(...offersOf("you", [
        { detail: yourKind === "company" ? "companyName" : "fullName", value: intro.you.name, quote: sentence.trim() },
        { detail: "city", value: intro.you.city, quote: sentence.trim() },
      ], undefined, yourKind));
      if (intro.other) {
        others += 1;
        const kind: PartyKind = isCompanyName(intro.other.name) ? "company" : "person";
        offers.push(...offersOf(`other:${others}`, [
          { detail: kind === "company" ? "companyName" : "fullName", value: intro.other.name, quote: sentence.trim() },
          ...(intro.other.city ? [{ detail: "city" as const, value: intro.other.city, quote: sentence.trim() }] : []),
        ], intro.other.name, kind));
      }
      continue;
    }
    if (isYouSentence(sentence)) {
      const name = YOU_NAME_RE.exec(sentence)![1];
      const phone = PHONE_RE.exec(sentence)?.[0];
      const email = EMAIL_RE.exec(sentence)?.[0];
      offers.push(...offersOf("you", [
        { detail: "fullName", value: name, quote: name },
        ...addressDetails(addressIn(sentence)),
        ...(phone ? [{ detail: "phone" as const, value: phone, quote: phone }] : []),
        ...(email ? [{ detail: "email" as const, value: email, quote: email }] : []),
      ]));
      continue;
    }
    // The person's own address in a sentence of its own, read as the "My name is" sentence's is (addressIn); the sentence
    // is still read for "I am suing" after it, whose address is the other side's.
    const ownPart = sentence.split(SUING_RE)[0];
    const yours = YOUR_ADDRESS_RE.test(sentence.trim()) ? addressIn(ownPart) : null;
    if (yours) {
      // The phone and email the same sentence gives are the person's too ("My business address is ..., phone ..., email ...",
      // S2), but only one of each: two (S1's couple, "James 905-555-0131 ...; Linda 905-555-0132 ...") are each one person's,
      // and whose is the reading's to say.
      const phones = [...ownPart.matchAll(new RegExp(PHONE_RE.source, "g"))].map((match) => match[0]);
      const emails = [...ownPart.matchAll(new RegExp(EMAIL_RE.source, "g"))].map((match) => match[0]);
      offers.push(...offersOf("you", [
        ...addressDetails(yours),
        ...(phones.length === 1 ? [{ detail: "phone" as const, value: phones[0], quote: phones[0] }] : []),
        ...(emails.length === 1 ? [{ detail: "email" as const, value: emails[0], quote: emails[0] }] : []),
      ]));
    }
    const suing = SUING_RE.exec(sentence);
    if (!suing) continue;
    let previous: Address | null = null;
    // "..., and its owner TEST Gary Northwood, ... of 18 TEST Lakeview Road ..." is a second party (S1 of the build spec, 22 Dec
    // 2026: read as one, Gary's address was offered for the corporation).
    for (const rawChunk of suing[1].split(/,?\s+and also\s+|,\s+and\s+(?=the\s|its\s|his\s|her\s|their\s|[A-Z])|;\s*/)) {
      // A part that starts with the person or a pronoun speaking is a new clause, not a party: S4 of the build spec, "...
      // bookings@lakeshorehall-test.example; I dealt with their manager, TEST Rachel Moore." was offered as a second defendant
      // named "I dealt with their manager" (paid run 51358604576, 23 Dec 2026). The person's contact is the reading's to say.
      if (/^(?:I|We|He|She|They|It)\s/.test(rawChunk.trim())) break;
      // "the store manager, Test Manager, at the same address", "its owner TEST Gary Northwood": the role words before the
      // name are not the name.
      const chunk = rawChunk.replace(/^(?:the\s+)?(?:[a-z]+\s+){0,3}[a-z]+,\s*/, "").replace(/^(?:its|his|her|their|the)\s+(?:[a-z]+\s+){0,3}(?=[A-Z])/, "").replace(/[.]$/, (end) => (/\b(?:Ltd|Inc|Corp|Co)$/.test(rawChunk.slice(0, -1)) ? end : ""));
      const name = nameEnd(/^([A-Z][^,]*?)(?=,|\s+at\s+the\s+same\s+address|\s*$)/.exec(chunk)?.[1]?.trim());
      if (!name) continue;
      others += 1;
      const kind: PartyKind = isCompanyName(name) ? "company" : "person";
      const own = addressIn(chunk);
      const address = own ?? (SAME_ADDRESS_RE.test(chunk) ? previous : null);
      if (own) previous = own;
      const phone = PHONE_RE.exec(chunk)?.[0];
      const email = EMAIL_RE.exec(chunk)?.[0];
      offers.push(...offersOf(`other:${others}`, [
        { detail: kind === "company" ? "companyName" : "fullName", value: name, quote: name },
        ...addressDetails(address).map((item) => (own ? item : { ...item, quote: /at the same address/i.exec(chunk)?.[0] ?? item.quote })),
        ...(phone ? [{ detail: "phone" as const, value: phone, quote: phone }] : []),
        ...(email ? [{ detail: "email" as const, value: email, quote: email }] : []),
      ], name, kind));
    }
  }
  return offers;
}


/**
 * What the person gave outside the story that a party detail is (Chrome milestone pass 2, findings 2 and 3): the city and
 * province they gave at the start (S1 to S5, S7: "Ottawa", Ontario, then empty boxes on the Parties step), and an address
 * they typed as the answer to a question about the other side (S1: "100 Sample Road, Ottawa ON K1B 0B1", the store's
 * address, then empty Defendant 1 address boxes). Each is offered once, like a story detail, never filled in for them.
 */
export type GivenElsewhere = {
  /** The city given at the start (intakeStory.ts locationOf). */
  location?: { city: string; province?: string } | null;
  /** The questions the person answered in the intake (the home page's reading, the chat), with their words. */
  answered?: readonly { question: string; answer: string }[];
  /**
   * Every party detail the checked AI reading read from the story, each with its quote (otherPartySuggestion.ts
   * readPartyDetails; T4 round of 20 Dec 2026, item 1b, which replaced the other side's street and city only, round of
   * 10 Dec 2026, Part 2.1): the person's own, with their kind, and the first other party's. The reading wins: a pattern's
   * offer is kept only for a detail the reading did not give.
   */
  readDetails?: { you?: ReadDetails; yourKind?: PartyKind; other?: ReadDetails; otherKind?: PartyKind; others?: ReadOtherPartyDetails[]; yours?: ReadOtherPartyDetails[] };
};

/** Party details the reading read, by detail, each with its quote. */
export type ReadDetails = Partial<Record<PartyDetail, { value: string; quote: string }>>;
/** One of two or more other parties the reading named, with their own details (caseFile/otherPartiesRead.ts; build spec s. 3). */
export type ReadOtherPartyDetails = { name: string; quote: string; kind?: PartyKind; details: ReadDetails };
const NAME_DETAILS: readonly PartyDetail[] = ["fullName", "companyName", "firstName", "secondName", "lastName"];
/** Whether the reading gave this detail (a name in any of its forms counts for every name detail). */
const readGives = (details: ReadDetails | undefined, detail: PartyDetail) => Boolean(details?.[detail] || (NAME_DETAILS.includes(detail) && NAME_DETAILS.some((name) => details?.[name])));
const readList = (details: ReadDetails | undefined) => Object.entries(details ?? {}).flatMap(([detail, item]) => (item ? [{ detail: detail as PartyDetail, value: item.value, quote: item.quote }] : []));

/**
 * A NEW CASE NEVER TAKES ANYTHING FROM ANOTHER CASE (site owner, 10 Dec 2026, round 0.2; replaces rule (k) of 30 Nov 2026).
 * The person's own details used to be carried from their other cases, one detail at a time from the newest case that had
 * it: the owner's second test case showed the first test's name and street with an older case's postal code and phone.
 * Nothing is read from another case now.
 *
 * What the ACCOUNT holds is offered instead, as one set with its own words ("From your account: is this you?"), Yes / No,
 * never mixed with what the story gives. The account holds one such detail: the sign-in email (no profile is kept). A
 * case edit never changes the account: nothing here writes it.
 */
export const ACCOUNT_OFFER_KEY = "account:email";

/** The account's email to offer to the person's own entry, or null: not when the entry holds an email, the person said
 *  they are not sure of it, or said No to this offer. */
export function accountEmailToOffer(record: PartiesRecord, accountEmail: string | null | undefined): string | null {
  const you = record.list.find((party) => party.you);
  const email = clean(accountEmail);
  if (!you || !email || clean(you.details.email) || you.unsure.includes("email") || record.declined.includes(ACCOUNT_OFFER_KEY)) return null;
  return email;
}

/** A question about the other side (the store, the business, the landlord...), not about the person themself. */
const ABOUT_OTHER_SIDE = /\b(?:store|shop|business|company|operator|owner|landlord|tenant|contractor|neighbou?r|employer|seller|buyer|defendant|other (?:party|side|person)|they|their|them)\b/i;
const ABOUT_YOU = /\b(?:your (?:own |home |mailing )?address|where do you live|you live)\b/i;

/**
 * A question naming a business the story names as the place it happened ("at a Circle K": a name after "a", so a business,
 * not a street or a person) asks about that business, the other side (real readings S1 r1-r3, 18 Nov 2026: "What is the
 * street address of the Circle K where you fell?").
 */
function namesStoryBusiness(question: string, story: string): boolean {
  for (const match of story.matchAll(/\bat an? ((?:[A-Z][\w'&.-]*)(?: [A-Z][\w'&.-]*){0,3})/g)) {
    if (question.includes(match[1])) return true;
  }
  return false;
}

/**
 * A province other than Ontario that an answer gives for the start city ("Gatineau, Quebec"): never a value over one the
 * person gave (site owner, 19 Nov 2026; Chrome pass 3 on #550, S2: "Province: ON" offered after "Gatineau, Quebec").
 */
function provinceAnsweredForStartCity(given: GivenElsewhere): { value: string; answer: string } | null {
  const city = given.location?.city?.trim();
  if (!city) return null;
  const cityWithProvince = new RegExp(String.raw`${city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\s*,?\s+(${PROVINCE})(?![\p{L}])`, "u");
  for (const item of given.answered ?? []) {
    const match = cityWithProvince.exec(item.answer);
    if (match && !isOntario(match[1])) return { value: provinceCode(match[1]), answer: item.answer.trim() };
  }
  return null;
}

/**
 * THE PERSON'S OWN CITY AND PROVINCE, FROM THE START (C9, 23 Nov 2026; Chrome check of #558: "The city you gave at the
 * start" was offered again on the Parties step after the person typed it on the home page). The home page's city, and
 * Ontario, are the person's own answers about where they are: the person's own city box shows them as held, with
 * Change, and they are never asked or offered again. Read each time, never saved (`heldElsewhere`; caseWrite.ts drops them),
 * so the home page's city stays the one place it is kept. Not filled: a city or province the person gave here, one they
 * said "I'm not sure" about, the province when the city here is another one, and Ontario when an answer gives another
 * province for that city (offered instead: elsewhereOffers).
 */
export function withStartLocation(list: readonly Party[], given: GivenElsewhere): Party[] {
  const city = given.location?.city?.trim();
  if (!city) return [...list];
  const startProvince = given.location?.province?.trim();
  const ontario = !startProvince || isOntario(startProvince);
  return list.map((party) => {
    if (!party.you) return party;
    const fill: Partial<Record<PartyDetail, string>> = {};
    const ownCity = clean(party.details.city);
    if (!ownCity && !party.unsure.includes("city")) fill.city = city;
    const sameCity = !ownCity || sameName(ownCity, city);
    if (ontario && sameCity && !clean(party.details.province) && !party.unsure.includes("province") && !provinceAnsweredForStartCity(given)) fill.province = "ON";
    const keys = Object.keys(fill) as PartyDetail[];
    return keys.length ? { ...party, details: { ...party.details, ...fill }, heldElsewhere: [...new Set([...(party.heldElsewhere ?? []), ...keys])] } : party;
  });
}

/**
 * THE OTHER SIDE'S NAME THE PERSON ALREADY GAVE (C9, 23 Nov 2026; Chrome check of #558: the name confirmed in the chat was
 * offered again on the Parties step, "Name: ..." with Yes / No). The name the case file holds as the person's own answer
 * (caseFile.ts heldOtherName) is the one other party's name, shown as held with Change, never offered again. Read each
 * time, never saved here. Not filled: a party that already has a name, one whose name the person is not sure of, or when
 * there is more than one other party (whose it is would be a guess). Its first and last name are filled
 * in on read from it (withNameParts), never offered.
 */
export function withHeldOtherName(list: readonly Party[], name: string | null | undefined): Party[] {
  const held = name?.trim();
  if (!held || !partyDetailFits("fullName", held)) return [...list];
  const others = list.filter((party) => party.side === "other");
  if (others.length !== 1) return [...list];
  const other = others[0];
  if (partyName(other) || other.unsure.some((detail) => detail === "firstName" || detail === "lastName" || detail === "companyName" || detail === "fullName")) return [...list];
  const detail: PartyDetail = other.kind === "company" || (!other.kind && isCompanyName(held)) ? "companyName" : "fullName";
  return list.map((party) => (party === other ? { ...party, details: { ...party.details, [detail]: held }, heldElsewhere: [...new Set([...(party.heldElsewhere ?? []), detail])] } : party));
}

/**
 * THE PERSON'S OWN NAME, GIVEN IN ANOTHER PLACE (C9, 23 Nov 2026): the Family form's "Your name". Shown in the person's own
 * entry as held, with Change, and never asked again on the Parties step. Read each time, never saved here. Not filled: an
 * entry that already has a name, a name the person is not sure of, words that are not a name.
 */
export function withHeldYourName(list: readonly Party[], name: string | null | undefined): Party[] {
  const held = name?.trim();
  if (!held || !partyDetailFits("fullName", held)) return [...list];
  return list.map((party) => {
    if (!party.you || partyName(party) || party.unsure.some((detail) => detail === "firstName" || detail === "lastName" || detail === "fullName")) return party;
    return { ...party, kind: party.kind ?? "person", details: { ...party.details, fullName: held }, heldElsewhere: [...new Set([...(party.heldElsewhere ?? []), "fullName" as const])] };
  });
}

/**
 * THE FIRST AND LAST NAME, FROM A FULL NAME ALREADY GIVEN (site owner, 23 Nov 2026: "A first/last split is a derived fact:
 * once the full name is confirmed anywhere, the first and last name boxes are filled in automatically (split on our
 * server, no AI, nothing sent anywhere), shown as filled in with Change, and never offered or asked again"). Replaces the
 * "From the name you gave" offer (Chrome check of #558: it showed again after the chat confirmed the name).
 *
 * A person's whole name (`fullName`, given in the chat, the review, or kept from the story) is split at its last space:
 * everything before it is the first name, the last word the last name. Read each time, never saved (`heldElsewhere`), so
 * the whole name stays the one place it is kept; a first or last name the person types here is theirs and wins. Not
 * split: a company (by its kind or its name), a one-word name, a party whose first or last name is held or "not sure".
 */
export function withNameParts(list: readonly Party[]): Party[] {
  return list.map((party) => {
    const whole = clean(party.details.fullName);
    if (!whole || party.kind === "company" || isCompanyName(whole)) return party;
    const parts = whole.split(/\s+/);
    // A one-word name the person gave is their first name ("Alex", "Jean-Marc"): filled the same way, never asked again; only
    // the last name, which they have not given, is left to ask (the story-pack and ask-once runs of #563).
    if (parts.length < 2) {
      if (clean(party.details.firstName) || party.unsure.includes("firstName")) return party;
      return { ...party, details: { ...party.details, firstName: whole }, heldElsewhere: [...new Set([...(party.heldElsewhere ?? []), "firstName" as const])] };
    }
    // Each part on its own: one the person typed (or is not sure of) is kept, the other still filled.
    const split: Partial<Record<PartyDetail, string>> = { firstName: parts.slice(0, -1).join(" "), lastName: parts[parts.length - 1] };
    const fill = (["firstName", "lastName"] as const).filter((detail) => !clean(party.details[detail]) && !party.unsure.includes(detail));
    if (!fill.length) return party;
    return {
      ...party,
      details: { ...party.details, ...Object.fromEntries(fill.map((detail) => [detail, split[detail]])) },
      heldElsewhere: [...new Set([...(party.heldElsewhere ?? []), ...fill])],
    };
  });
}

/** A party without what was read from another place: what the one writer saves (caseWrite.ts writeParties). */
export function withoutHeldElsewhere(party: Party): Party {
  if (!party.heldElsewhere?.length) return party;
  const details = { ...party.details };
  for (const detail of party.heldElsewhere) delete details[detail];
  const { heldElsewhere: _dropped, ...rest } = party;
  return { ...rest, details };
}

function elsewhereOffers(record: PartiesRecord, given: GivenElsewhere, namedOther?: string, story = ""): PartyOffer[] {
  const offers: PartyOffer[] = [];
  // The city and Ontario given at the start are the person's own answers, held (withStartLocation), never offered again
  // (C9). A province answered later for that city (S2: "Gatineau, Quebec") is still offered, with the answer quoted.
  const answeredProvince = provinceAnsweredForStartCity(given);
  if (answeredProvince) {
    offers.push(...offersOf("you", [{ detail: "province", value: answeredProvince.value, quote: `You answered “${answeredProvince.answer}”` }]).map((offer) => ({ ...offer, from: "answer" as const })));
  }
  // Nothing from the person's other cases (accountEmailToOffer; site owner, 10 Dec 2026, round 0.2).
  const firstOther = record.list.find((party) => party.side === "other");
  for (const { question, answer } of given.answered ?? []) {
    const address = addressIn(answer);
    if (!address) continue;
    const quoted = addressDetails({ ...address, quote: `You answered “${answer.trim()}” to “${question.trim()}”` });
    if (ABOUT_YOU.test(question)) offers.push(...offersOf("you", quoted).map((offer) => ({ ...offer, from: "answer" as const })));
    else if ((ABOUT_OTHER_SIDE.test(question) || namesStoryBusiness(question, story)) && record.list.filter((party) => party.side === "other").length <= 1) {
      // For the one other party: by its held name, else the name the case or reading gives, else unnamed (S1, all three
      // real readings: Defendant 1 had no name yet, so the store's address was never offered).
      const name = (firstOther && partyName(firstOther)) || namedOther;
      const kind = firstOther && partyName(firstOther) ? firstOther.kind : name && isCompanyName(name) ? "company" as const : undefined;
      offers.push(...offersOf("other:1", quoted, name, kind).map((offer) => ({ ...offer, from: "answer" as const })));
    }
  }
  return offers;
}

const sameName = (a: string, b: string) => a.replace(/[.,]/g, "").trim().toLowerCase() === b.replace(/[.,]/g, "").trim().toLowerCase();

/** The party an offer is for, among those held: the person, or the other party with the story's name. */
export function partyOfOffer(record: Pick<PartiesRecord, "list">, offer: PartyOffer): Party | undefined {
  if (offer.party === "you") return record.list.find((party) => party.you);
  // A further party on the person's own side (S1's second plaintiff), by name.
  if (offer.party.startsWith("yours:")) return record.list.find((party) => party.side === "yours" && !party.you && offer.partyName && (sameName(partyName(party), offer.partyName) || sameName(clean(party.details.fullName), offer.partyName) || sameName(clean(party.details.companyName), offer.partyName)));
  // An unnamed offer for the first other party (an address typed as an answer) is for the one other party held.
  const others = record.list.filter((party) => party.side === "other");
  if (offer.party === "other:1" && !offer.partyName) return others.length === 1 ? others[0] : undefined;
  const byName = record.list.find((party) => party.side === "other" && offer.partyName && (sameName(partyName(party), offer.partyName) || sameName(clean(party.details.fullName), offer.partyName) || sameName(clean(party.details.companyName), offer.partyName)));
  if (byName || !offer.partyName) return byName;
  // A named party no row holds yet is the Nth other row when that row has no name, whatever else it holds (the owner's live
  // test of L-1, 27 Dec 2026, item 1: the address typed into Defendant 1's boxes before the story's "TEST Mike Doyle" was
  // accepted stayed on a nameless row, and "Yes, this is right" made Mike a second row with no address). One row per party.
  const nth = others[Number(offer.party.split(":")[1]) - 1];
  return nth && !partyName(nth) ? nth : undefined;
}

/**
 * "X OF Y" (the owner's live test of L-1, 27 Dec 2026, item 2): the story names a person "of" a business whose name has no
 * company word (Inc., Ltd., Corp., Limited, Incorporated, LLP: isCompanyName), so the story's other party is a person with
 * a business name (the reading's otherPartyBusinessName, offered as alsoKnownAs). Who the claim is against is the person's
 * choice, asked once on page 1: the person (using the business name too, O. Reg. 258/98 r. 5.06 (1)), the business, or
 * both. Null once a row holds either name (the answer, or the person's own typing) or either offer was turned down.
 */
export type AgainstQuestion = { name: PartyOffer; business: PartyOffer; rowId: string | null };
export type AgainstChoice = "person" | "business" | "both" | "unknown";
export function againstQuestionOf(record: Pick<PartiesRecord, "list">, offers: readonly PartyOffer[]): AgainstQuestion | null {
  for (const business of offers) {
    if (business.detail !== "alsoKnownAs" || !business.party.startsWith("other:") || !clean(business.value) || isCompanyName(business.value)) continue;
    const name = offers.find((offer) => offer.party === business.party && (offer.detail === "fullName" || offer.detail === "firstName") && offer.kind !== "company" && !isCompanyName(offer.value));
    if (!name) continue;
    const named = (party: Party) => [partyName(party), clean(party.details.fullName), clean(party.details.companyName)].filter(Boolean);
    if (record.list.some((party) => party.side === "other" && named(party).some((held) => sameName(held, name.value) || sameName(held, business.value)))) continue;
    return { name, business, rowId: partyOfOffer(record, name)?.id ?? null };
  }
  return null;
}
/**
 * The answer, as rows (one row per party, item 1): "person" -- the story's person on their row, with the business name as
 * the other name they use; "business" -- that row is the business, and the person's name and the business-name offer are
 * set aside (never offered again); "both" -- the person as for "person", and the business its own new row; "unknown" ("I don't
 * know", accepted: R84, owner 29 Dec 2026) -- as "person", the business name staying on the person's entry (owner, 27 Dec 2026
 * night: "Brightline on Mike's entry: keep it"). The kind is the person's choice, never "from your story". Pure.
 */
export function withAgainstChosen(record: PartiesRecord, question: AgainstQuestion, choice: AgainstChoice, newId: () => string): PartiesRecord {
  const businessRow = (party: Party): Party => ({ ...party, kind: "company", kindFrom: undefined, details: { ...party.details, companyName: clean(question.business.value) } });
  // The business goes into a nameless other row the person already added ("Add another defendant"), never a row beside it.
  const withBusinessRow = (from: PartiesRecord, notId?: string): PartiesRecord => {
    const blank = from.list.find((party) => party.side === "other" && party.id !== notId && !partyName(party));
    return blank
      ? { ...from, list: from.list.map((party) => (party.id === blank.id ? businessRow(party) : party)) }
      : { ...from, list: [...from.list, businessRow({ id: newId(), side: "other", details: {}, unsure: [] })] };
  };
  if (choice === "business") {
    const declined = { ...record, declined: [...new Set([...record.declined, question.name.key, question.business.key])] };
    const row = question.rowId ? declined.list.find((party) => party.id === question.rowId && !partyName(party)) : undefined;
    return row ? { ...declined, list: declined.list.map((party) => (party.id === row.id ? businessRow(party) : party)) } : withBusinessRow(declined);
  }
  const person: PartyOffer = { ...question.name, kind: "person" };
  let next = withOfferAccepted(record, person, newId);
  next = withOfferAccepted(next, { ...question.business, partyName: question.name.value, kind: "person" }, newId);
  const held = partyOfOffer(next, person);
  next = { ...next, list: next.list.map((party) => (party.id === held?.id ? { ...party, kind: "person" as const, kindFrom: undefined } : party)) };
  return choice === "both" ? withBusinessRow(next, held?.id) : next;
}
/** Whether a business on the other side is asked if it is incorporated (item 2): named with no company word, not answered. */
export const asksIncorporated = (party: Party): boolean => party.side === "other" && party.kind === "company" && !party.incorporated && Boolean(clean(party.details.companyName)) && !isCompanyName(clean(party.details.companyName));
/** A business that is not incorporated, or not known to be: its name box asks for its business name, never a full legal name. */
export const businessNameOnly = (party: Party): boolean => party.kind === "company" && (party.incorporated === "no" || party.incorporated === "unknown");

/**
 * The offers one entry shows (the one owner, page 1's Parties step): only those for that row (partyOfOffer), never every
 * nameless row's copy (item 1 of L-1, 27 Dec 2026: "Add another defendant" pre-filled Defendant 2 as Mike Doyle).
 */
export function offersOfParty(record: Pick<PartiesRecord, "list">, offers: readonly PartyOffer[], party: Party): PartyOffer[] {
  return offers.filter((offer) => partyOfOffer(record, offer)?.id === party.id);
}

/** The details "Same address as ..." copies: the address and the phone (item 3 of L-1, 27 Dec 2026). */
export const SAME_ADDRESS_DETAILS = ["street", "city", "province", "postalCode", "phone"] as const satisfies readonly PartyDetail[];
/**
 * One address for several parties (the owner's live test of L-1, 27 Dec 2026, item 3: "offer 'Same address as Defendant 1',
 * copying the phone too"): the address and phone `from` holds, copied into `to`, each its own detail after that (a change to
 * one never changes the other). A detail `from` does not hold is left as `to` has it. Pure.
 */
export function withSameAddressAs(record: PartiesRecord, toId: string, fromId: string): PartiesRecord {
  const from = record.list.find((party) => party.id === fromId);
  if (!from || fromId === toId) return record;
  const copied = Object.fromEntries(SAME_ADDRESS_DETAILS.map((detail) => [detail, clean(from.details[detail])]).filter(([, value]) => value));
  return { ...record, list: record.list.map((party) => (party.id === toId ? { ...party, details: { ...party.details, ...copied }, unsure: party.unsure.filter((detail) => !(detail in copied)) } : party)) };
}

/** A name given whole that the record already holds split ("Test Plaintiff" as first and last name) is held. */
function nameHeld(party: Party, detail: PartyDetail): boolean {
  // Any part of a name, once the party has a name (one asker; the carry runs of #563: "First name: Jordan" offered after the
  // name was typed in the form's box).
  if (detail !== "fullName" && detail !== "companyName" && detail !== "firstName" && detail !== "lastName" && detail !== "secondName") return false;
  return Boolean(partyName(party)) || party.unsure.includes("firstName") || party.unsure.includes("lastName") || party.unsure.includes("companyName");
}

/**
 * A STORY OFFER QUOTES ITS SENTENCE, NEVER ONLY ITS OWN VALUE (R27, regression run reg7 of 1 Jan 2027: T4's page 2 showed
 * "THE OTHER PARTY TEST Daniel Kovac (from your story, not yet confirmed)" with no words of the story, and quoted the sentence
 * that names him, "I am suing TEST Daniel Kovac, who runs a fencing business …", only on the business-name line below). Some
 * offers carry only the value as their quote (the name read from the reading's facts, caseFile/storyOffers.ts
 * offeredOtherParty; the names, phones and emails the story's own sentences give, above), and a quote that holds nothing
 * beyond the value the line already shows is no quote (flow/storyNotes.ts pending: "a read fact never shows without its
 * quote", site owner, 24 Dec 2026). Such an offer quotes the story's sentence that holds it. An offer from the start or an
 * answer (`from`) keeps its own words. Pure.
 */
const bareWords = (text: string): string => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
export function withSentenceQuote(offer: PartyOffer, story: string): PartyOffer {
  if (offer.from && offer.from !== "story") return offer;
  const quote = offer.quote.trim();
  const words = bareWords(quote);
  if (!words || !` ${bareWords(offer.value)} `.includes(` ${words} `)) return offer;
  const sentence = wholeSentences(story).find((line) => line.includes(quote)) ?? wholeSentences(story).find((line) => ` ${bareWords(line)} `.includes(` ${words} `));
  return sentence ? { ...offer, quote: sentence } : offer;
}

/**
 * The party details the story gives that are still to offer: each once, never one the person turned down, never one
 * the record already holds (given or "I'm not sure").
 */
export function storyPartyOffers(story: string, record: PartiesRecord, named?: { value: string; quote: string } | null, given: GivenElsewhere = {}): PartyOffer[] {
  const declined = new Set(record.declined);
  const seen = new Set<string>();
  // The reading first (T4 round, item 1b: the one owner of what the story states), then the story's own sentences for a
  // detail the reading did not give, then what the person gave elsewhere for a detail neither gives (findings 2 and 3).
  const read = given.readDetails ?? {};
  const oneOther = record.list.filter((party) => party.side === "other").length <= 1;
  // With more than one other party, the reading's business name for the first is kept when it is offered under that party's
  // name (it goes to the row holding it, partyOfOffer): Brightline, Mike's business name, left his row when a second defendant
  // was added (the owner's live test of L-1, 27 Dec 2026, item 1). The reading reads it as the other party's own other name
  // (readingStated.ts otherPartyBusinessName). Its address and phone name no party, so they stay for one other party only
  // (review of 13 Dec 2026: "Alice lives at ..." was offered for Bob).
  const otherNamed = Boolean(named?.value.trim());
  const namedOnly = (details: ReadDetails | undefined): ReadDetails | undefined => (details?.alsoKnownAs ? { alsoKnownAs: details.alsoKnownAs } : undefined);
  // Two or more other parties the reading named, each with their own details (build spec s. 3, F-1): each offered under
  // their own name, as other:1, other:2 ... in the reading's order; the story's own sentences only for a party it does not name.
  const readOthers = read.others && read.others.length > 1 ? read.others : undefined;
  const readOther = readOthers ? undefined : oneOther ? read.other : otherNamed ? namedOnly(read.other) : undefined;
  const readYou = offersOf("you", readList(read.you), undefined, read.yourKind);
  const readOtherOffers = (readOthers ?? []).flatMap((party, at) => {
    const kind: PartyKind = party.kind ?? (isCompanyName(party.name) ? "company" : "person");
    return offersOf(`other:${at + 1}`, [{ detail: kind === "company" ? "companyName" : party.name.includes(" ") ? "fullName" : "firstName", value: party.name, quote: party.quote }, ...readList(party.details)], party.name, kind);
  });
  const readsOther = (offer: PartyOffer) => Boolean(readOthers) && offer.party !== "you";
  // The further parties on the person's own side the reading named (S1's second plaintiff), each under their own name.
  const readYoursOffers = (read.yours ?? []).flatMap((party, at) => {
    const kind: PartyKind = party.kind ?? (isCompanyName(party.name) ? "company" : "person");
    return offersOf(`yours:${at + 2}`, [{ detail: kind === "company" ? "companyName" : party.name.includes(" ") ? "fullName" : "firstName", value: party.name, quote: party.quote }, ...readList(party.details)], party.name, kind);
  });
  const told = [...readYou, ...readYoursOffers, ...readOtherOffers, ...allStoryOffers(story).filter((offer) => !readsOther(offer) && !(offer.party === "you" && readGives(read.you, offer.detail)) && !(offer.party === "other:1" && readGives(readOther, offer.detail)))];
  const fromStory = [...told, ...elsewhereOffers(record, given, named?.value.trim() || undefined, story).filter((offer) => !told.some((item) => item.party === offer.party && item.detail === offer.detail) && !(offer.party === "other:1" && readGives(readOther, offer.detail)))];
  // The other party's name the case already holds, or the story reading showed (caseFile/storyOffers.ts), offered for the
  // first other party when the story's own sentences name none: "Alex" was the case title and the reading's other party,
  // and Defendant 1's first name was an empty box (Chrome milestone test of #550, S5). A one-word name is a first name.
  const name = named?.value.trim();
  if (name && !fromStory.some((offer) => offer.party === "other:1" && (offer.detail === "fullName" || offer.detail === "companyName"))) {
    const kind: PartyKind = isCompanyName(name) ? "company" : "person";
    const detail: PartyDetail = kind === "company" ? "companyName" : name.includes(" ") ? "fullName" : "firstName";
    fromStory.push(...offersOf("other:1", [{ detail, value: name, quote: named!.quote }], name, kind));
  }
  // The checked reading's kind for the one other party wins over the name's look (isCompanyName knows only words like "Inc."
  // and "Ltd."): T3's "a company called Brightline Renovations" was offered as a person's full name, so Form 7A split it into
  // first name "Brightline" and last name "Renovations" (paid run 51358604576). A company's name is its company name.
  const otherKind = readOthers ? undefined : read.otherKind;
  if (otherKind) {
    fromStory.forEach((offer, at) => {
      if (offer.party !== "other:1" || offer.kind === otherKind) return;
      const isName = offer.detail === "fullName" || offer.detail === "companyName" || offer.detail === "firstName";
      const detail: PartyDetail = !isName ? offer.detail : otherKind === "company" ? "companyName" : offer.value.includes(" ") ? "fullName" : "firstName";
      [fromStory[at]] = offersOf("other:1", [{ detail, value: offer.value, quote: offer.quote }], offer.partyName, otherKind);
    });
  }
  // The other party's details the reading read (T1: "he lives at 88 Barton Street East in Hamilton"; T4: the postal code,
  // phone, email and business name), for the first other party, under the name the offers give that party. The reading's
  // details name no party, so they are offered only when one other party is held (the same rule as an answered address
  // above): with two, "Alice lives at ..." was offered for Bob (review of 13 Dec 2026).
  const firstOther = fromStory.find((offer) => offer.party === "other:1" && offer.partyName);
  fromStory.push(...offersOf("other:1", readList(readOther), firstOther?.partyName ?? name, firstOther?.kind));
  // A kind nothing above gave, from the story's own words (site owner, 27 Dec 2026, decision 2; yourKindFromStory and otherKindFromStory above): the
  // person telling the story is a person when they give their own first and last name or say "I am over 18" / "I am an
  // individual" (S3: Daniel Wong was asked "a person or a company?" for himself); another named party is a person when the
  // name has no company word and the story calls them "my neighbour", "my landlord" and the like. Only ever fills a gap.
  const yourName = fromStory.find((offer) => offer.party === "you" && (offer.detail === "fullName" || offer.detail === "firstName"))?.value;
  const yourKind = read.yourKind ?? yourKindFromStory(story, yourName);
  fromStory.forEach((offer, at) => {
    if (offer.kind) return;
    const otherName = offer.partyName ?? fromStory.find((item) => item.party === offer.party && (item.detail === "fullName" || item.detail === "firstName" || item.detail === "companyName"))?.value;
    const kind = offer.party === "you" ? yourKind : otherKindFromStory(story, otherName);
    if (kind) fromStory[at] = { ...offer, kind };
  });
  // The province of an Ontario city the story gives (round of 15 Dec 2026, E6: T1's Defendant 1 had "Hamilton" offered and
  // "Province" still asked): "ON", with the city's own quote, for each party whose city is offered and whose province the
  // story does not write. Offered like any story detail (Yes / No / I'm not sure), never filled without a Yes (s. 4).
  // The city each such province comes from: offered only while the party holds no city, or holds that same city (a person
  // who answered "Kanata" is never offered Ontario from the story's "Ottawa").
  const provinceOfCity = new Map<PartyOffer, string>();
  for (const city of fromStory.filter((offer) => offer.detail === "city" && isOntarioCity(offer.value))) {
    if (fromStory.some((offer) => offer.party === city.party && offer.detail === "province")) continue;
    const [province] = offersOf(city.party, [{ detail: "province", value: "ON", quote: city.quote }], city.partyName, city.kind);
    provinceOfCity.set(province, city.value);
    fromStory.push(province);
  }
  const sameCity = (one: string, two: string) => one.trim().toLowerCase() === two.trim().toLowerCase();
  return fromStory.filter((offer) => {
    if (declined.has(offer.key) || seen.has(offer.key)) return false;
    // Only a value of the detail's type: a place is never offered as a name (factTypes.ts; decision 1, 18 Nov 2026).
    if (!partyDetailFits(offer.detail, offer.value)) return false;
    seen.add(offer.key);
    const party = partyOfOffer(record, offer);
    if (!party) return true;
    const fromCity = provinceOfCity.get(offer);
    const heldCity = (party.details.city ?? "").trim();
    if (fromCity !== undefined && heldCity && !sameCity(heldCity, fromCity)) return false;
    // A detail the entry holds from the story, not yet confirmed, is still offered with the value it holds (one entry per
    // party, owner 28 Dec 2026): the same "From your story" line, Yes / No / I'm not sure, until it is answered.
    if (storyMarked(party, offer.detail)) return clean(party.details[offer.detail]) === clean(offer.value);
    return detailStatus(party, offer.detail) === "ask" && !nameHeld(party, offer.detail);
  }).map((offer) => withSentenceQuote(offer, story));
}

/**
 * THE THREE CHOICES ON A STORY OFFER, AS CHANGES TO THE PARTIES RECORD (one owner; site owner, 8 Dec 2026, decision 2: one
 * confirmation, anywhere, updates every page). Page 1's Parties step (PartiesStep.tsx) and the other party's suggestion on page
 * 2, the case page and the Forms page (OtherPartySuggestion.tsx) both make these changes, so a Yes, a No or a Not sure in one
 * place is the same record everywhere. Pure.
 */
/** Yes: the detail into the party it is for, or, a party not held yet, a new other party with it (the blank one reused). */
export function withOfferAccepted(record: PartiesRecord, offer: PartyOffer, newId: () => string): PartiesRecord {
  const held = partyOfOffer(record, offer);
  // A kind the offer brings is from the story only when the offer is the story's (not the start's city or an answer).
  const fromStory = !offer.from || offer.from === "story";
  if (held) return { ...record, list: record.list.map((party) => (party.id === held.id ? withoutStoryMark({ ...party, ...(offer.kind && !party.kind ? { kind: offer.kind, ...(fromStory ? { kindFrom: "story" as const } : {}) } : {}), details: { ...party.details, [offer.detail]: offer.value } }, offer.detail) : party)) };
  // A further party on the person's own side not held yet: a new party on their side (S1's second plaintiff).
  if (offer.party.startsWith("yours:")) {
    const yoursAdded: Party = { id: newId(), side: "yours", ...(offer.kind ? { kind: offer.kind, ...(fromStory ? { kindFrom: "story" as const } : {}) } : {}), details: { [offer.detail]: offer.value }, unsure: [] };
    if (offer.detail !== "fullName" && offer.detail !== "companyName" && offer.detail !== "firstName" && offer.partyName) yoursAdded.details[offer.kind === "company" ? "companyName" : "fullName"] = offer.partyName;
    return { ...record, list: [...record.list, yoursAdded] };
  }
  const blankOther = record.list.find((party) => party.side === "other" && !partyName(party) && !Object.keys(party.details).length);
  // The kind already held on the blank party (person or company from the story, PartiesStep) is kept when the offer
  // carries none (everywhere review of #715, 9 Dec 2026: accepting the name offer lost it).
  const added: Party = { id: blankOther?.id ?? newId(), side: "other", ...(offer.kind ? { kind: offer.kind, ...(fromStory ? { kindFrom: "story" as const } : {}) } : blankOther?.kind ? { kind: blankOther.kind, ...(blankOther.kindFrom ? { kindFrom: blankOther.kindFrom } : {}) } : {}), details: { [offer.detail]: offer.value }, unsure: [] };
  if (offer.detail !== "fullName" && offer.detail !== "companyName" && offer.detail !== "firstName" && offer.partyName) added.details[offer.kind === "company" ? "companyName" : "fullName"] = offer.partyName;
  return { ...record, list: blankOther ? record.list.map((party) => (party.id === blankOther.id ? added : party)) : [...record.list, added] };
}
/**
 * THE STORY'S PARTIES ON THE RECORD FROM THE MOMENT THE STORY IS READ (the owner, 28 Dec 2026, top priority, item 1: "one
 * entry per party in parties.list from the moment the story is read ... Typed details go on the same entry"). Each offer the
 * story gives (never the start's city or a typed answer: those are the person's own) goes on its party's entry as the Parties
 * step's own Yes would put it (withOfferAccepted: the name, a new entry for a party not held yet, the kind), and every value it
 * adds is marked as the story's (`fromStory`), so it is still offered, waits in every form box, and is confirmed by page 2's one
 * "Yes, this is right" (withAllConfirmed). A value the entry already holds is never changed; nothing new: the same record.
 * Written once, by page 1 (CaseQuestions.tsx), through caseWrite.ts writeParties. Pure.
 */
export function withStoryPartiesHeld(record: PartiesRecord, offers: readonly PartyOffer[], newId: () => string): PartiesRecord {
  let current = record;
  // A party whose shape is the person's to choose first ("Who are you making the claim against?": againstQuestionOf) waits
  // for that answer: the answer makes its rows, and its other details go on them then.
  const asked = againstQuestionOf(record, offers)?.name.party;
  for (const offer of offers) {
    if (offer.from && offer.from !== "story") continue;
    if (asked && offer.party === asked) continue;
    const target = partyOfOffer(current, offer);
    if (target && (storyMarked(target, offer.detail) || clean(target.details[offer.detail]))) continue;
    const before = new Map(current.list.map((party) => [party.id, party]));
    const after = withOfferAccepted(current, offer, newId);
    current = { ...after, list: after.list.map((party) => {
      const was = before.get(party.id);
      const added = (Object.keys(party.details) as PartyDetail[]).filter((detail) => clean(party.details[detail]) && clean(was?.details[detail]) !== clean(party.details[detail]));
      return added.length ? { ...party, fromStory: [...new Set([...(party.fromStory ?? []), ...added])] } : party;
    }) };
  }
  return current;
}

/**
 * A detail the story put on an entry stays the story's only while it holds the value the story put there: typed over, it is
 * the person's own (Party.fromStory; owner, 28 Dec 2026). Emptied, readParties drops the mark with the value. Pure; every
 * save of a changed parties record runs it (caseWrite.ts writeParties, OtherPartySuggestion.tsx usePartiesSave).
 */
export function withTypedUnmarked(before: PartiesRecord | null | undefined, after: PartiesRecord): PartiesRecord {
  return { ...after, list: after.list.map((party) => {
    const was = before?.list.find((item) => item.id === party.id);
    if (!was || !party.fromStory?.length) return party;
    return party.fromStory.reduce((current, detail) => (storyMarked(was, detail) && clean(was.details[detail]) !== clean(current.details[detail]) ? withoutStoryMark(current, detail) : current), party);
  }) };
}

/** No, that's not right: never offered again (its key kept in `declined`). */
export function withOfferDeclined(record: PartiesRecord, offer: PartyOffer): PartiesRecord {
  return { ...withoutStoryValue(record, offer), declined: [...new Set([...record.declined, offer.key])] };
}
/** The record with the story's value of this offer taken off the entry that holds it, when it is still the story's (marked). */
function withoutStoryValue(record: PartiesRecord, offer: PartyOffer): PartiesRecord {
  const held = partyOfOffer(record, offer);
  if (!held || !storyMarked(held, offer.detail)) return record;
  return { ...record, list: record.list.map((party) => { if (party.id !== held.id) return party; const details = { ...party.details }; delete details[offer.detail]; return withoutStoryMark({ ...party, details }, offer.detail); }) };
}
/**
 * The boxes a declined name offer opens filled with, for the person to correct (round of 18 Dec 2026, E1: "'No, that's not
 * right' on a suggested name opens it filled for editing (T2's Stoneline name vanished)"): a company's name in its box; a
 * person's whole name split as withNameParts splits it (the last word the last name, one word the first name); a first or
 * last name in its own box. Nothing for any other detail. Never saved by this: the step keeps them as drafts. Pure.
 */
export function nameBoxesOfOffer(offer: PartyOffer, kind?: PartyKind): Partial<Record<PartyDetail, string>> {
  const value = clean(offer.value);
  if (!value) return {};
  // The boxes of the row's kind, when it has one (item 1 of L-1, 27 Dec 2026: "A company or business" then "Change" opened a
  // person's name boxes a company row never draws, so the name went with no box to type one).
  const asKind = kind ?? offer.kind;
  if (kind === "person" && (offer.detail === "companyName" || offer.detail === "fullName")) {
    const parts = value.split(" ");
    return parts.length < 2 ? { firstName: value } : { firstName: parts.slice(0, -1).join(" "), lastName: parts[parts.length - 1] };
  }
  if (offer.detail === "companyName" || (offer.detail === "fullName" && (asKind === "company" || isCompanyName(value)))) return { companyName: value };
  if (kind === "company" && (offer.detail === "firstName" || offer.detail === "lastName")) return { companyName: value };
  if (offer.detail === "fullName") {
    const parts = value.split(" ");
    return parts.length < 2 ? { firstName: value } : { firstName: parts.slice(0, -1).join(" "), lastName: parts[parts.length - 1] };
  }
  if (offer.detail === "firstName" || offer.detail === "lastName") return { [offer.detail]: value };
  return {};
}
/** The boxes one offer fills on its party's entry: the name boxes of the row's kind, else the offer's own detail. Pure. */
export function boxesOfOffer(offer: PartyOffer, party?: Pick<Party, "kind">): Partial<Record<PartyDetail, string>> {
  const named = nameBoxesOfOffer(offer, party?.kind);
  return Object.keys(named).length ? named : { [offer.detail]: offer.value };
}
/**
 * WHETHER PAGE 1 DRAWS THIS DETAIL AS ONE OF THE ENTRY'S STORY LINES (the owner's order of 29 Dec 2026, item 2: the Parties
 * step drew a detail the story put on the entry twice, its story line and a held line beside it). A detail the story put on
 * the entry (`fromStory`) is still offered until page 2's Yes (storyPartyOffers), so its offer's line is the one line, and
 * the entry's own box for it draws nothing. `offers` are the entry's own (offersOfParty). Pure.
 */
export function storyLineDraws(party: Party, offers: readonly PartyOffer[], detail: PartyDetail): boolean {
  return offers.some((offer) => Object.keys(boxesOfOffer(offer, party)).includes(detail));
}
/**
 * THE HELD BOX PAGE 1 LEAVES OUT, BECAUSE A STORY LINE ALREADY DRAWS ITS VALUE (one owner; PartiesStep.tsx box() and
 * test:saved-readings check 11 ask it). Two kinds of held detail: one the story put on the entry (`fromStory`), drawn by its
 * offer's line; and a first or last name split from the whole name on read (withNameParts, `heldElsewhere`, never marked),
 * drawn by the whole name's line when that line puts the same value in it. The second was missed by #1005: Lane B's M-1 live
 * run on production 2082f9ff (29 Dec 2026, TM-1-05) showed "Name: TEST Priya Nair (from your story ...)" and then "First
 * name: TEST Priya" and "Last name: Nair". A part the person typed is not held elsewhere, so it is always drawn. Pure.
 */
export function heldBoxDrawnByStoryLine(party: Party, offers: readonly PartyOffer[], detail: PartyDetail): boolean {
  if (storyMarked(party, detail)) return storyLineDraws(party, offers, detail);
  if ((detail !== "firstName" && detail !== "lastName") || !party.heldElsewhere?.includes(detail)) return false;
  const held = clean(party.details[detail]);
  return Boolean(held) && offers.some((offer) => clean(boxesOfOffer(offer, party)[detail]) === held);
}
/** I'm not sure: the detail is never asked again for a party held; for a party not held yet, the offer is set aside. */
export function withOfferUnsure(record: PartiesRecord, offer: PartyOffer): PartiesRecord {
  const held = partyOfOffer(record, offer);
  if (!held) return withOfferDeclined(record, offer);
  const cleared = withoutStoryValue(record, offer);
  return { ...cleared, list: cleared.list.map((party) => (party.id === held.id ? { ...party, unsure: [...new Set([...party.unsure, offer.detail])] } : party)) };
}

/**
 * THE STORY AND THE START DISAGREE ON WHERE THE PERSON IS (site owner's live test of 20 Dec 2026, T4, item 3: the city box
 * said "ottawa", the story "I live at 27 TEST Cedar Lane, Barrie"). The start's city and province are held in the person's
 * own entry (withStartLocation), so the story's were never offered and the disagreement was shown nowhere. The story's city
 * or province offered against the person's entry without what the start holds, where the start holds a different one: page 2
 * asks "Your story says Barrie. You entered Ottawa at the start. Which is right?", and the person's choice is the answer
 * (withStartChoice). Never chosen by "Yes, this is right" (CLAUDE.md s. 4). Pure.
 */
export type StartConflict = { detail: "city" | "province"; story: PartyOffer; start: string };
/** The record with the start's details taken out of the person's entry: the one owner's offers on it are the story's for them. */
export function withoutStartHeld(record: PartiesRecord): PartiesRecord {
  return { ...record, list: record.list.map((party) => (party.you ? withoutHeldElsewhere(party) : party)) };
}
/** `offers`: storyPartyOffers on withoutStartHeld(record), the one owner (otherPartySuggestion.ts partiesToConfirmOf). */
export function startConflicts(record: PartiesRecord, offers: readonly PartyOffer[]): StartConflict[] {
  const you = record.list.find((party) => party.you);
  const fromStart = (you?.heldElsewhere ?? []).filter((detail): detail is StartConflict["detail"] => detail === "city" || detail === "province");
  if (!you || !fromStart.length) return [];
  const same = (detail: StartConflict["detail"], one: string, two: string) => (detail === "province" ? provinceCode(one) === provinceCode(two) : sameName(one, two));
  return offers.flatMap((offer): StartConflict[] => {
    if (offer.party !== "you" || (offer.from && offer.from !== "story") || (offer.detail !== "city" && offer.detail !== "province")) return [];
    const detail = offer.detail;
    const held = clean(you.details[detail]);
    return fromStart.includes(detail) && held && !same(detail, held, offer.value) ? [{ detail, story: offer, start: held }] : [];
  });
}
/** The person's choice between the story and the start: the story's value becomes their own; the start's turns the story's down. */
export function withStartChoice(record: PartiesRecord, conflict: StartConflict, choice: "story" | "start"): PartiesRecord {
  if (choice === "start") return withOfferDeclined(record, conflict.story);
  return { ...record, list: record.list.map((party) => (party.you ? { ...party, details: { ...party.details, [conflict.detail]: conflict.story.value }, unsure: party.unsure.filter((item) => item !== conflict.detail), heldElsewhere: party.heldElsewhere?.filter((item) => item !== conflict.detail) } : party)) };
}

/**
 * PAGE 2'S ONE "YES, THIS IS RIGHT", FOR THE PARTIES (T4 round, item 3): every detail the story gives that is still offered,
 * each with the Parties step's own Yes (withOfferAccepted), and each person the reading kept added to the case's people.
 * Pure.
 */
export function withAllConfirmed(record: PartiesRecord, offers: readonly PartyOffer[], people: readonly ReadPerson[], newId: () => string): PartiesRecord {
  const offered = offers.reduce((current, offer) => withOfferAccepted(current, offer, newId), record);
  // Every value the story put on an entry is the person's now (the owner, 28 Dec 2026: the one Yes confirms them all).
  const accepted = { ...offered, list: offered.list.map((party) => (party.fromStory?.length ? (party.fromStory.reduce(withoutStoryMark, party)) : party)) };
  if (!people.length) return accepted;
  return { ...accepted, people: [...(accepted.people ?? []), ...people.map((person): CasePerson => ({ id: newId(), role: person.role, details: { ...person.details } }))] };
}

/**
 * The story without its sentences that only give the parties' details (they are offered, never numbered as facts), and
 * without a party's address block written inside a sentence that tells more (the owner's Chrome test of 28 Dec 2026, item E:
 * M-1's "On August 20, 2026, TEST Rideau Movers Inc., 2250 TEST Walkley Road, Unit 6, Ottawa, Ontario K1G 3T4, email
 * bookings@..., gave me a written estimate ..." printed the company's postal code and email in Form 7A's reasons, and the
 * draft's match check read them too). Contact details go in the party boxes, never in the reasons.
 */
export function storyWithoutPartyDetails(story: string): string {
  return storySentences(story).filter((sentence) => !isYouSentence(sentence) && !isSuingSentence(sentence)).map(withoutContactBlocks).join(" ");
}

// One comma-separated piece of an address block: a unit, a city or province, a label with its value, or a piece holding a
// street, a postal code, a phone number or an email.
const BLOCK_LABEL = /^(?:unit|suite|apt\.?|apartment|email|e-mail|phone|tel\.?|telephone|cell|fax)\b/i;
const PLACE_WORDS = /^[\p{Lu}][\p{L}'.-]*(?:\s+[\p{Lu}][\p{L}'.-]*){0,2}$/u;
/**
 * A sentence with each address block written between commas after a name taken out (", 2250 TEST Walkley Road, Unit 6,
 * Ottawa, Ontario K1G 3T4, email bookings@..., gave me" -> " gave me"): only a run of pieces that holds an email, a phone
 * number or a postal code (the one contact reader, contactValuesIn), with a piece before it and after it. A street told as
 * part of what happened ("to move me from 77 TEST Bank Street, Unit 3, to my new home") holds none of them and stays. Pure.
 */
export function withoutContactBlocks(sentence: string): string {
  const pieces = sentence.split(/,\s+/);
  if (pieces.length < 3) return sentence;
  const contact = (piece: string) => contactValuesIn(piece).some((each) => each.kind !== "street address");
  // A block starts at a street, a contact value or a label, never at a name ("Acme Inc." reads like a place); a city or a
  // province only continues one.
  const starts = (piece: string) => contactValuesIn(piece).length > 0 || BLOCK_LABEL.test(piece.trim());
  const inBlock = (piece: string) => starts(piece) || PLACE_WORDS.test(piece.trim());
  const kept: string[] = [];
  let at = 0;
  while (at < pieces.length) {
    let end = at;
    if (at > 0 && starts(pieces[at])) while (end < pieces.length - 1 && inBlock(pieces[end])) end += 1;
    const run = pieces.slice(at, end);
    if (end > at && run.some(contact)) {
      // The name before the block and the words after it join with a space, as if the block had never been written.
      kept[kept.length - 1] = `${kept[kept.length - 1]} ${pieces[end]}`;
      at = end + 1;
      continue;
    }
    kept.push(pieces[at]);
    at += 1;
  }
  return kept.join(", ");
}

/** The plaintiffs and defendants, in order, by the person's role: each party its own entry. */
export function partiesByRole(list: readonly Party[], personSues: boolean): { plaintiffs: Party[]; defendants: Party[] } {
  const yours = [...list.filter((party) => party.you), ...list.filter((party) => party.side === "yours" && !party.you)];
  const other = list.filter((party) => party.side === "other");
  return personSues ? { plaintiffs: yours, defendants: other } : { plaintiffs: other, defendants: yours };
}

/**
 * THE NAMES EVERY SCREEN SHOWS FOR THE PARTIES, from the parties record (site owner, 16 Nov 2026; Chrome milestone test
 * of #550, row 21: the case snapshot's "Parties recorded" and the case file page's "Other side" named only Circle K, while
 * the record held Circle K and Test Manager). The person's own name, and each other party its own name, in order; the
 * case's other-party answer only when the record names none. One function: the case snapshot, the case file page and
 * "What we have so far" all read it.
 */
export function partyNames(list: readonly Party[], fallback: { you?: string; other?: string } = {}): { you: string; others: string[] } {
  const you = list.find((party) => party.you);
  const others = list.filter((party) => party.side === "other").map(partyName).filter(Boolean);
  return { you: (you ? partyName(you) : "") || (fallback.you ?? "").trim(), others: others.length ? others : fallback.other?.trim() ? [fallback.other.trim()] : [] };
}

// The court's words for each side live in caseFile/sideWords.ts (no party data), re-exported here for every existing import.
export { sideWordsOf } from "../caseFile/sideWords";
