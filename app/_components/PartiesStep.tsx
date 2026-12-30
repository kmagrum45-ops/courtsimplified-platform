"use client";

/**
 * THE PARTIES STEP: THE ONE PLACE PARTY DETAILS ARE ASKED (site owner, 14 Nov 2026, rules 1 and 2; Chrome forms test on
 * #550: the site never asked the person's name, address, phone or email or the defendant's address, and a second
 * defendant could not be added).
 *
 * Reads the parties from the case record (caseFileOf, file.parties) and writes them back through the one writer
 * (caseWrite.ts writeParties). Asks only what is still to ask (parties.ts detailsToAsk): a detail given, or marked
 * "I'm not sure", is never asked again. The other side's phone, email and representative, and anyone's second name,
 * are taken if given and never asked. Each detail the story gives is offered once with the three choices
 * (UseSuggestion: Yes / No, that's not right / I'm not sure); No is never offered again, Not sure is never asked again.
 * On page 1 of the Small Claims two pages (`confirmOnPageTwo`; site owner's live test of 20 Dec 2026, T4, item 2) a detail
 * the story gives is never asked and never offered with Yes / No here: page 2 shows it with everything else the story gives,
 * and its one "Yes, this is right" makes it the person's (parties/otherPartySuggestion.ts partiesToConfirmOf). Page 1 shows
 * each one in its party's entry as a plain line, "<label>: <value> (from your story, not yet confirmed)", with Change, and
 * each person the story names in the people list the same way (site owner, 21 Dec 2026, after the live T5 test: the 20 Dec
 * rule had hidden them, and the entries looked empty). This step asks only what the story did not answer.
 * More than one party on either side, each its own entry.
 *
 * No model is involved, and nothing here is sent to one (rule 3). States no law.
 */
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { supabase } from "../../src/lib/supabase/client";
import { AGAINST_WORDS, ALSO_KNOWN_AS_LABEL, SAME_ADDRESS_AS, CHILD_PARENT_NAME_HINT, PARTY_DETAIL_LABELS, PARTY_KIND_WORDS, PARTY_MORE_LINKS, PERSON_OR_COMPANY, RESULTS_VERIFIED } from "../../src/lib/case-system/copy/flowCopy";
import { parentAsk } from "../../src/lib/case-system/results/scResults";
import { missingForLink } from "../../src/lib/case-system/parties/partyMore";
import { SourceLink } from "./SourceLink";
import { sourceLinkLabel } from "../../src/lib/content-library/sourceLinkLabel";
import { PARTY_IS_MINOR_ANSWER, PARTY_IS_MINOR_OFFER } from "../../src/lib/case-system/caseFile/readingStated";
import { storyNotesForPage, storyNoteWithoutQuote } from "../../src/lib/case-system/flow/storyNotes";
import { storyGivesOwnDetail } from "../../src/lib/case-system/caseFile/storyOwnDetail";
import { flowCaseFileOf } from "../../src/lib/case-system/flow/flowCaseFile";
import { storyReadOf } from "../../src/lib/case-system/flow/storyStated";
import { FROM_YOUR_STORY } from "../../src/lib/case-system/caseFile/storyOffers";
import { afterPointer } from "./afterPointer";
import { ProvincePicker } from "./ProvincePicker";
import { useIntakeRecovery } from "./IntakeRecovery";
import { writeAnswer, writeParties } from "./caseWrite";
import { UseSuggestion } from "./UseSuggestion";
import CasePeople from "./CasePeople";
import { answeredInIntake, caseFileOf, heldOtherName, knownSideOf } from "../../src/lib/case-system/caseFile/caseFile";
import { partyLabelsOf } from "../../src/lib/case-system/parties/partyLabels";
import SideNeeded, { startQuestionHref } from "./SideNeeded";
import { locationOf } from "../../src/lib/case-system/intakeStory";
import {
  accountEmailToOffer, ACCOUNT_OFFER_KEY, detailStatus, detailsToAsk, partyName, partyOfOffer, withHeldOtherName, withHeldYourName, withNameParts, withStartLocation,
  nameBoxesOfOffer, offersOfParty, withOfferAccepted, withOfferDeclined, withOfferUnsure, withSameAddressAs, SAME_ADDRESS_DETAILS,
  storyMarked, boxesOfOffer, heldBoxDrawnByStoryLine, type CasePerson, type Party, type PartiesRecord, type PartyDetail, type PartyKind, type PartyOffer,
  isCompanyName, againstQuestionOf, withAgainstChosen, asksIncorporated, businessNameOnly, type AgainstChoice, type Incorporated,
} from "../../src/lib/case-system/parties/parties";
import { R_5_06_BUSINESS_NAME, officialUrl, sourceName } from "../../src/lib/case-system/stage-map/citations";
import { SOURCE_SAVED_ON } from "../../src/lib/content-library/nextStepPractical";
import { FROM_YOUR_ACCOUNT, OFFER_CHOICES } from "../../src/lib/case-system/copy/suggestionCopy";
import { factStatus } from "../../src/lib/case-system/caseFile/factStatus";
import { boxView } from "../../src/lib/case-system/caseFile/boxView";
import { partiesToConfirmOf, storyPartyOffersOf } from "../../src/lib/case-system/parties/otherPartySuggestion";
import { OTHER_PARTY_QUESTION, questionAnchor } from "@/src/lib/case-system/flow/pageAddress";

const LABELS: Record<PartyDetail, string> = PARTY_DETAIL_LABELS;
/**
 * The optional boxes, in two groups, each opened by its own link (round of 15 Dec 2026, E9: opening a party's phone and email
 * also opened eight representative boxes). The person's own phone and email are always asked, so their contact group is
 * the second name alone; a company has no second name.
 */
const OPTIONAL_GROUPS = {
  contact: ["secondName", "phone", "email"],
  representative: ["repName", "repLso", "repStreet", "repCity", "repProvince", "repPostalCode", "repPhone", "repEmail"],
} as const satisfies Record<string, readonly PartyDetail[]>;
type OptionalGroup = keyof typeof OPTIONAL_GROUPS;
const optionalOf = (party: Party, group: OptionalGroup): PartyDetail[] =>
  OPTIONAL_GROUPS[group].filter((detail) => !(party.you && (detail === "phone" || detail === "email")) && !(party.kind === "company" && detail === "secondName"));

/** Page 1's story lines in the order the boxes are drawn: the name, then the address, phone and email. */
const LINE_ORDER: readonly PartyDetail[] = ["fullName", "companyName", "firstName", "secondName", "lastName", "alsoKnownAs", "street", "city", "province", "postalCode", "phone", "email"];
/** A detail's label on this party's entry: another name in the party's own point of view (B5), the rest as everywhere. */
// A business not incorporated, or not known to be, is asked for its business name, never a full legal name (item 2 of L-1).
const labelFor = (party: Party, detail: PartyDetail): string => (detail === "alsoKnownAs" ? (party.you ? ALSO_KNOWN_AS_LABEL.you : ALSO_KNOWN_AS_LABEL.other) : detail === "companyName" && businessNameOnly(party) ? AGAINST_WORDS.businessName : LABELS[detail]);

const newId = () => `p-${Math.random().toString(36).slice(2, 10)}`;
/** The answers the case holds (builder.initialAnswers), kept whole when one more is added. */
const heldAnswers = (value: unknown): Record<string, string> => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, string>) : {});

/** The record to edit: the saved one, or what an older case holds (the person always first). */
function startingRecord(list: readonly Party[], declined: readonly string[], placeholderId?: string, people: readonly CasePerson[] = []): PartiesRecord {
  const parties = list.map((party) => ({ ...party, details: { ...party.details }, unsure: [...party.unsure] }));
  if (!parties.some((party) => party.you)) parties.unshift({ id: "you", you: true, side: "yours", details: {}, unsure: [] });
  if (!parties.some((party) => party.side === "other")) parties.push({ id: placeholderId ?? newId(), side: "other", details: {}, unsure: [] });
  // The witnesses, experts and contact people are carried, so a party saved here never drops them (BIG TEST 1, item 6).
  return { version: 1, list: parties, declined: [...declined], ...(people.length ? { people: people.map((person) => ({ ...person, details: { ...person.details } })) } : {}) };
}

// A whole name is split into a first and last name on read (parties.ts withNameParts), shown filled in with Change, never
// offered (the split was offered again after the chat had confirmed the name: site owner, 23 Nov 2026).

export default function PartiesStep({ heading = "The parties", storyInView = false, confirmOnPageTwo = false }: {
  heading?: string;
  /** Page 1 of the Small Claims two pages: what the story gives is confirmed on page 2, never offered here (T4, item 2). */
  confirmOnPageTwo?: boolean;
  /** The story is on the same page, just above (page 1 of the Small Claims two pages): an offer says it is from the story
   *  without quoting its sentence a second time on the screen (acceptance rule (p), story once; 1 Dec 2026). */
  storyInView?: boolean;
}) {
  const recovery = useIntakeRecovery();
  const view = useSyncExternalStore(recovery?.subscribe ?? (() => () => {}), recovery?.getReview ?? (() => null), () => null);
  const file = useMemo(() => (view ? caseFileOf(view.checkpoint, recovery?.getSavedMaster() ?? undefined) : null), [view, recovery]);
  const savedDeclined = useMemo(() => {
    const saved = (view?.checkpoint.sections as Record<string, Record<string, unknown>> | undefined)?.caseFile?.parties as { declined?: string[] } | undefined;
    return Array.isArray(saved?.declined) ? saved!.declined : [];
  }, [view]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  // The empty other party shown before any is saved keeps one id while this step is on screen: a new id on every draw
  // remade its entry each time (a box typed in lost its words) and a change to it could find no party.
  const placeholder = useRef(newId());
  const [error, setError] = useState("");
  // A new case never takes anything from another case (site owner, 10 Dec 2026, round 0.2; replaces rule (k)). The ACCOUNT's
  // sign-in email, the one detail it holds, is offered once to the person's own entry with Yes / No (parties.ts
  // accountEmailToOffer); never saved without their Yes, and nothing here changes the account.
  const [accountEmail, setAccountEmail] = useState<string | null>(null);
  const ownerId = recovery?.ownerId ?? null;
  const thisCase = recovery?.getCaseId() ?? null;
  useEffect(() => {
    if (!ownerId) return;
    let active = true;
    void supabase.auth.getUser().then(({ data }) => { if (active) setAccountEmail(data.user?.email ?? null); }).catch(() => {});
    return () => { active = false; };
  }, [ownerId]);
  // Person or company from the story (site owner, 9 Dec 2026, decision 2): written once, as page 1 writes every stated
  // fact (flow/storyAnswers.ts); "Change" asks the question again.
  const fillKindFromStory = useRef<(() => void) | null>(null);
  const kindFilled = useRef(false);
  const [kindAgain, setKindAgain] = useState<Record<string, boolean>>({});
  useEffect(() => { fillKindFromStory.current?.(); });
  const [showOptional, setShowOptional] = useState<Record<string, boolean>>({});
  // A box typed in stays a box while the focus is still in its party's entry, showing what was saved: it became one line
  // the moment it was left, so the boxes below moved up under the next click and typing landed in the wrong box (Chrome
  // pass 2 on #550, 1.9: "City or town: 100 Sample Road", Province "Ottawa"). It folds into the kept line when the focus
  // leaves the entry, after the pointer is released (afterPointer), so a button below never moves under a click.
  const [inEntry, setInEntry] = useState<string | null>(null);
  const [typedHere, setTypedHere] = useState<Record<string, true>>({});
  // A suggested name the person said No to, put in its boxes to correct (declineOffer): by box key, the words declined, so
  // leaving a box unchanged saves nothing (CLAUDE.md s. 4) and keeps the words there.
  const [declinedNames, setDeclinedNames] = useState<Record<string, string>>({});
  // Change on a page-1 story line (owner, 21 Dec 2026): by box key, the story's words put in that box. Leaving it unchanged
  // saves nothing (CLAUDE.md s. 4) and the line comes back; words typed are the person's.
  const [storyBoxes, setStoryBoxes] = useState<Record<string, string>>({});
  const step = useRef<HTMLElement | null>(null);
  // The focus left this party's entry (read once it has moved: after the click, or after Tab): its typed boxes fold into
  // their kept lines. Focus dropped to nothing (an element taken away) counts as left.
  const leftEntry = (id: string) => {
    const entry = Array.from(step.current?.querySelectorAll<HTMLElement>("[data-party-id]") ?? []).find((element) => element.dataset.partyId === id);
    if (entry && entry.contains(document.activeElement)) return;
    setInEntry((current) => (current === id ? null : current));
    setTypedHere((current) => Object.fromEntries(Object.entries(current).filter(([key]) => !key.startsWith(`${id}:`))));
    // A story line's Change left with nothing typed: its boxes close and the line shows again (owner, 21 Dec 2026).
    const opened = Object.keys(storyBoxes).filter((key) => key.startsWith(`${id}:`));
    if (opened.length) {
      setStoryBoxes((current) => Object.fromEntries(Object.entries(current).filter(([key]) => !opened.includes(key))));
      setDrafts((current) => Object.fromEntries(Object.entries(current).filter(([key]) => !opened.includes(key))));
    }
  };
  if (!recovery || !file) return null;

  // Family: every party is a person (a parent, a spouse): never asked "A person or a company?" (Chrome milestone test of
  // #550, row 42 note). Read as a person here, and saved as one with the first detail given.
  const familyCourt = (view?.checkpoint.courtPath ?? file.area) === "family";
  const asPerson = (party: Party): Party => (familyCourt && !party.kind ? { ...party, kind: "person" } : party);
  // The person's own city and province from the home page (C9): shown as held in their entry, never asked again here.
  const givenOf = (sections: Record<string, unknown> | undefined) => ({ location: locationOf((sections ?? {}) as never), answered: answeredInIntake(sections) });
  const recordOf = (list: readonly Party[], declined: readonly string[], placeholderId?: string, people: readonly CasePerson[] = []): PartiesRecord => { const held = startingRecord(list, declined, placeholderId, people); return { ...held, list: held.list.map(asPerson) }; };
  // The person's own name typed in the Family form (C9): held in their own entry, never asked again here.
  const familyYourName = (sections: Record<string, unknown> | undefined) => { const name = (sections?.family as Record<string, unknown> | undefined)?.yourName; return typeof name === "string" ? name : null; };
  const withHeld = (held: PartiesRecord, sections: Record<string, unknown> | undefined, otherName: string): PartiesRecord => ({ ...held, list: withNameParts(withHeldYourName(withHeldOtherName(withStartLocation(held.list, givenOf(sections)), otherName), familyYourName(sections))) });
  const placeholderId = placeholder.current;
  const record = withHeld(recordOf(file.parties.list, savedDeclined, placeholderId, file.parties.people), view?.checkpoint.sections as Record<string, unknown> | undefined, heldOtherName(file));
  // Every change is made to the record as it is NOW, never to the copy this screen was drawn with: a box saved when the
  // focus left it and the button that took the focus each change the record, and the second built on the old copy undid
  // the first (Chrome milestone test of #550, row 12: the first click after typing "did nothing"; full local run of
  // 3774a858: "A person" and "Add another" lost to the name typed just before).
  const latest = (): PartiesRecord => {
    const checkpoint = recovery.getReview()?.checkpoint;
    if (!checkpoint) return record;
    const saved = (checkpoint.sections as Record<string, Record<string, unknown>> | undefined)?.caseFile?.parties as { declined?: string[] } | undefined;
    const now = caseFileOf(checkpoint, recovery.getSavedMaster() ?? undefined);
    return withHeld(recordOf(now.parties.list, Array.isArray(saved?.declined) ? saved!.declined : [], placeholderId, now.parties.people), checkpoint.sections as Record<string, unknown> | undefined, heldOtherName(now));
  };
  // The court's own words for each side (Family's applicant and respondent; row 42) only once the side is KNOWN. While it is
  // not, "Party" and "Other party", with the prompt to answer the start question (round 11, row 109): never "Plaintiff 1 (you)".
  const court = view?.checkpoint.courtPath ?? file.area;
  const sideNow = knownSideOf(file);
  const labels = partyLabelsOf(court, sideNow);
  const sideWord = (party: Party) => (party.side === "other" ? labels.other : labels.yours);
  const save = (change: (current: PartiesRecord) => PartiesRecord) => { try { writeParties(recovery, change(latest())); setError(""); } catch (problem) { setError((problem as Error).message); } };
  const update = (id: string, change: (party: Party) => Party) => save((current) => ({ ...current, list: current.list.map((party) => (party.id === id ? change(party) : party)) }));
  // A detail typed here is the person's own: saved, no longer read from the start (heldElsewhere).
  const give = (id: string, detail: PartyDetail, value: string) => update(id, (party) => ({ ...party, details: { ...party.details, [detail]: value.trim() }, unsure: party.unsure.filter((item) => item !== detail), heldElsewhere: party.heldElsewhere?.filter((item) => item !== detail) }));
  const unsure = (id: string, detail: PartyDetail) => update(id, (party) => ({ ...party, unsure: [...new Set([...party.unsure, detail])] }));
  // The person's own choice clears where the kind came from; the story's (the reading's kind filled in) keeps it, so the
  // kind shows as "From your story" with Change (round of 18 Dec 2026, E1).
  const setKind = (id: string, kind: PartyKind, fromStory = false) => update(id, (party) => ({ ...party, kind, kindFrom: fromStory ? "story" : undefined }));
  // The account's email, offered once to the person's own entry (round 0.2), Yes or No only: Yes saves it as typed here, No
  // is kept in `declined` so it is never offered again. Never beside a suggestion from the story ("never mixed with story
  // values"): it waits until the person's own entry has none left (the PR #723 review).
  const emailOffer = accountEmailToOffer(record, accountEmail);

  // The offers: the other party's name (the answer the case holds, else the story's: the same name page 2, the case page
  // and the Forms page suggest), what the person gave outside the story (the city at the start, an address typed as an
  // answer; findings 2, 3), and the other party's street and city the reading read (Part 2.1). One owner,
  // parties/otherPartySuggestion.ts storyPartyOffersOf, which every form box and draft line reads too (owner, 14 Dec 2026).
  const offers = storyPartyOffersOf(file, view?.checkpoint.sections as Record<string, unknown> | undefined, Boolean(recovery?.ownerId), court, record);
  // The people the checked reading kept that the case does not hold, shown on page 1 as lines (page 2's own list:
  // partiesToConfirmOf; owner, 21 Dec 2026).
  const storyPeople = file && confirmOnPageTwo ? partiesToConfirmOf(file, view?.checkpoint.sections as Record<string, unknown> | undefined, Boolean(recovery?.ownerId), court).people : [];
  // The three choices' changes are parties.ts's (one owner with the other party's suggestion on the other pages).
  const acceptOffer = (offer: PartyOffer) => save((current) => withOfferAccepted(current, offer, newId));
  // The boxes a story value fills: a name its name boxes (as No on a suggested name does), any other detail its own box.
  // The row's kind decides the boxes (item 1 of L-1, 27 Dec 2026: a company row's Change opened a person's boxes it never draws).
  const storyLineOpen = (party: Party, offer: PartyOffer) => Object.keys(boxesOfOffer(offer, party)).some((detail) => storyBoxes[`${party.id}:${detail}`] !== undefined);
  // Change on a page-1 story line: its boxes, filled with the story's words, the cursor in the first. A name for a party
  // holding no kind takes the kind the story's name brought, as the story's (kindFrom), so the name boxes are drawn.
  const changeStoryLine = (party: Party, offer: PartyOffer) => {
    const boxes = boxesOfOffer(offer, party);
    const keys = Object.keys(boxes);
    if (!keys.length) return;
    if (!party.kind && offer.kind && keys.some((detail) => detail === "firstName" || detail === "lastName" || detail === "companyName")) {
      save((current) => ({ ...current, list: current.list.map((item) => (item.id === party.id && !item.kind ? { ...item, kind: offer.kind, kindFrom: "story" as const } : item)) }));
    }
    const filled = Object.fromEntries(Object.entries(boxes).map(([detail, value]) => [`${party.id}:${detail}`, String(value ?? "")]));
    setDrafts((current) => ({ ...current, ...filled }));
    setStoryBoxes((current) => ({ ...current, ...filled }));
    setTypedHere((current) => ({ ...current, ...Object.fromEntries(Object.keys(filled).map((key) => [key, true as const])) }));
    setInEntry(party.id);
    window.requestAnimationFrame(() => {
      const entry = Array.from(step.current?.querySelectorAll<HTMLElement>("[data-party-id]") ?? []).find((element) => element.dataset.partyId === party.id);
      entry?.querySelector<HTMLInputElement>(`input[data-testid="parties-input-${keys[0]}"]`)?.focus();
    });
  };
  // No on a suggested name opens it filled for editing (round of 18 Dec 2026, E1: "T2's Stoneline name vanished"): its boxes
  // hold the suggestion as drafts, never saved unless changed, with the cursor in the first. A kind the offer brought, the
  // party holding none, is kept as the story's (shown "From your story" with Change), so the name boxes are drawn.
  const declineOffer = (offer: PartyOffer) => {
    const target = partyOfOffer(record, offer) ?? record.list.find((party) => party.side === "other" && !partyName(party) && offer.party === "other:1");
    const boxes = target ? nameBoxesOfOffer(offer, target.kind) : {};
    const keys = Object.keys(boxes);
    save((current) => {
      const declined = withOfferDeclined(current, offer);
      if (!target || !keys.length || !offer.kind) return declined;
      return { ...declined, list: declined.list.map((party) => (party.id === target.id && !party.kind ? { ...party, kind: offer.kind, kindFrom: "story" as const } : party)) };
    });
    if (!target || !keys.length) return;
    const filled = Object.fromEntries(Object.entries(boxes).map(([detail, value]) => [`${target.id}:${detail}`, value as string]));
    setDrafts((current) => ({ ...current, ...filled }));
    setDeclinedNames((current) => ({ ...current, ...filled }));
    window.requestAnimationFrame(() => {
      const entry = Array.from(step.current?.querySelectorAll<HTMLElement>("[data-party-id]") ?? []).find((element) => element.dataset.partyId === target.id);
      entry?.querySelector<HTMLInputElement>(`input[data-testid="parties-input-${keys[0]}"]`)?.focus();
    });
  };
  const unsureOffer = (offer: PartyOffer) => save((current) => withOfferUnsure(current, offer));
  // "X of Y" (item 2 of L-1, 27 Dec 2026): who the claim is against, asked once, on the row the story's person is for (or the
  // first other row); the answer is rows (parties.ts withAgainstChosen). Small Claims and Civil, never Family.
  const against = familyCourt ? null : againstQuestionOf(record, offers);
  const againstRowId = against ? (against.rowId ?? record.list.find((party) => party.side === "other")?.id ?? null) : null;
  const chooseAgainst = (choice: AgainstChoice) => { if (against) save((current) => withAgainstChosen(current, against, choice, newId)); };
  const setIncorporated = (id: string, incorporated: Incorporated) => update(id, (party) => ({ ...party, incorporated }));
  // Only the offers for this row (parties.ts offersOfParty): never a copy on every nameless row (item 1 of L-1, 27 Dec 2026).
  const offersFor = (party: Party) => offersOfParty(record, offers, party);
  // The first party on the same side, when this is a further one and the first holds an address this one does not.
  const trimmed = (value?: string) => (value ?? "").trim();
  const sameAddressFrom = (party: Party): Party | undefined => {
    if (party.you) return undefined;
    const first = record.list.find((other) => other.side === party.side && !other.you);
    if (!first || first.id === party.id || !trimmed(first.details.street)) return undefined;
    return SAME_ADDRESS_DETAILS.some((detail) => trimmed(first.details[detail]) && trimmed(first.details[detail]) !== trimmed(party.details[detail])) ? first : undefined;
  };
  const unheldOffers = offers.filter((offer) => offer.party !== "you" && !partyOfOffer(record, offer) && offer.party !== "other:1");
  // Whether the other side is a person or a company, as the reading read it from the story with its quote (decision 2),
  // through the one owner of what the story states (storyReadOf). Only for the first other party, never in Family (every
  // party there is a person), and only while the person has not chosen.
  const storyFile = flowCaseFileOf(view!.checkpoint, recovery.getSavedMaster() ?? undefined, Boolean(recovery.ownerId));
  const storyKind = (storyReadOf(storyFile) as Partial<Record<string, { value: string | string[]; quote: string }>>).otherPartyKind;
  // The child did it (round of 10 Dec 2026, Part 3.6, second part): the first other party's entry asks for the parent's
  // name, read from the same record and the same leading child item page 2 draws first (scResults.ts parentAsk). The
  // story's "under 18" is offered with Yes / No / I'm not sure (site owner, 15 Dec 2026): Yes is kept as the person's
  // answer (PARTY_IS_MINOR_ANSWER); No and "I'm not sure" go through the shared handler and take the story's words away.
  const parentOffer = parentAsk(storyFile);
  const firstOther = record.list.find((party) => party.side === "other");
  // On page 1 of the two pages, the kind the story's name for the other side brings ("Inc." is a company) is the story's too,
  // shown the same way: its name waits for page 2, and the story answered whether it is a person or a company (T4, item 2).
  const nameOfferKind = confirmOnPageTwo && firstOther ? offersFor(firstOther).find((offer) => offer.kind && (!offer.from || offer.from === "story") && (offer.detail === "fullName" || offer.detail === "companyName" || offer.detail === "firstName")) : undefined;
  const kindRead = storyKind && (storyKind.value === "person" || storyKind.value === "company") ? { kind: storyKind.value as PartyKind, quote: storyKind.quote } : nameOfferKind?.kind ? { kind: nameOfferKind.kind, quote: nameOfferKind.quote } : null;
  fillKindFromStory.current = () => {
    // Small Claims only (everywhere review of #715: it also ran in Civil, which comes with item F).
    if (court !== "small-claims" || !kindRead || !firstOther || firstOther.kind || familyCourt || kindFilled.current) return;
    kindFilled.current = true;
    setKind(firstOther.id, kindRead.kind, true);
  };
  const kindReadFor = (party: Party) => Boolean(kindRead && firstOther && party.id === firstOther.id && party.kind === kindRead.kind);
  // The kind from the story: the reading's, or one a story offer brought with its Yes (Party.kindFrom; round of 18 Dec 2026, E1:
  // T1's "Jordan Pell" set a person and the entry showed no kind and no Change).
  const personOrCompanyFromStory = (party: Party) => Boolean(party.kind && (kindReadFor(party) || party.kindFrom === "story") && !kindAgain[party.id]);

  // The person's own city and province held from the start that the story gives too (T5: "Ottawa, Ontario") carry the same
  // "from your story" tag as the story's other lines on page 1 (the owner's round of 25 Dec 2026, item 10).
  // A detail the story put on the entry and the person has not confirmed (Party.fromStory; owner, 28 Dec 2026) carries the
  // same tag, until page 2's Yes or the person's own typing over it.
  const storyGivesStart = (party: Party, detail: PartyDetail): boolean =>
    Boolean(confirmOnPageTwo && party.you && (party.heldElsewhere ?? []).includes(detail)) && storyGivesOwnDetail(storyFile, detail, party.details[detail]);
  const box = (party: Party, detail: PartyDetail, optional = false) => {
    const key = `${party.id}:${detail}`;
    const status = detailStatus(party, detail);
    // The story gives this detail: it is offered (Yes / No / Not sure), not asked as an empty box beside the offer.
    if (status === "ask" && party.you && detail === "email" && emailOffer) return null;
    if (status === "ask" && storyBoxes[key] === undefined && offersFor(party).some((offer) => offer.detail === detail || ((detail === "firstName" || detail === "lastName" || detail === "companyName") && (offer.detail === "fullName" || offer.detail === "companyName")))) return null;
    // A held detail a story line already draws: its story line is the one line (parties.ts heldBoxDrawnByStoryLine; the
    // owner's order of 29 Dec 2026, item 2: it was drawn twice, the story line and this held line; and a first or last name
    // split from the story's whole name, M-1 live run on 2082f9ff). Change on that line opens this box (storyBoxes); a box
    // being typed in stays.
    if (status === "known" && storyBoxes[key] === undefined && !typedHere[key] && heldBoxDrawnByStoryLine(party, offersFor(party), detail)) return null;
    // A box the person is editing stays that box while the focus is in its entry, typed or emptied (an emptied name part
    // turned into an empty question at once, asking for a name the case still held by its other part: carry runs of
    // 24 Nov, "remove a value"). It folds when the focus leaves the entry (leftEntry).
    const typing = (status === "known" || status === "ask") && inEntry === party.id && Boolean(typedHere[key]);
    if (status === "known" && !typing) {
      return (
        <p key={key} data-testid="parties-detail-held" data-detail={detail} className="text-sm">
          <span className="font-semibold">{labelFor(party, detail)}:</span> {party.details[detail]}{" "}
          {storyGivesStart(party, detail) || storyMarked(party, detail) ? <><span data-testid="parties-detail-story-tag" className="text-[#4f685f]">{storyNoteWithoutQuote({ quote: "" })}</span>{" "}</> : null}
          <button type="button" data-testid="parties-detail-change" className="text-[#2f7d67] underline" onClick={() => {
            // Change opens the same box, pre-filled and typeable (boxView, "answered"): the answer stays held until the
            // person types another or empties the box and leaves it. It used to be taken away at once for a detail typed
            // here, which showed an empty box asking for a name the case still held (carry runs of 24 Nov, "remove a value").
            setDrafts((current) => ({ ...current, [key]: party.details[detail] ?? "" }));
            setInEntry(party.id);
            setTypedHere((current) => ({ ...current, [key]: true }));
            // The cursor goes into the box it opens (round of 18 Dec 2026, E1: "Province 'Change' opens a box"). The button
            // pressed is taken away as the box is drawn; with no focus left in the entry, leftEntry folded it straight back.
            window.requestAnimationFrame(() => {
              const entry = Array.from(step.current?.querySelectorAll<HTMLElement>("[data-party-id]") ?? []).find((element) => element.dataset.partyId === party.id);
              entry?.querySelector<HTMLElement>(`[data-testid="parties-input-${detail}"]`)?.focus();
            });
          }}>Change</button>
        </p>
      );
    }
    // The one other party's name the record holds as "not sure" or removed in another place (the chat, the review, the
    // questions): not asked again here (one asker; the carry and story-pack runs of #563: "What is the other person's
    // name?" answered "I do not know yet", then First name and Last name asked here).
    const nameDetail = detail === "firstName" || detail === "lastName" || detail === "fullName" || detail === "companyName" || detail === "secondName";
    const settledElsewhere = !typing && status === "ask" && nameDetail && party.side === "other" && !partyName(party) && record.list.filter((item) => item.side === "other").length === 1 && factStatus(file, "otherParty") === "settled";
    // "Not sure" here, or the name "not sure" or removed elsewhere: the box stays, typeable, with the note that it is not
    // asked again (boxView, site owner 24 Nov 2026 rule 1: a box people type into exists in every state). Not a question:
    // its own testid, never "parties-detail-ask".
    const settledNote = status === "settled" || settledElsewhere ? boxView({ state: "unsure" }, drafts[key] ?? "").note : null;
    return (
      <label key={key} className="block text-sm" data-testid={typing ? "parties-detail-typing" : settledNote !== null || status === "settled" || settledElsewhere ? "parties-detail-unsure" : "parties-detail-ask"} data-detail={detail}>
        <span className="font-semibold">{labelFor(party, detail)}</span>{optional ? <span className="text-[#4d675f]">{detail === "alsoKnownAs" ? (party.you ? "" : ALSO_KNOWN_AS_LABEL.ifAny) : " (if you have it)"}</span> : null}
        {settledNote ? <span className="ml-1 text-[#4d675f]" data-testid="not-answered-yet" data-detail={detail}>{settledNote}</span> : null}
        <span className="mt-1 flex flex-wrap gap-2">
          {(() => {
            const label = `${sideWord(party)}${party.you ? " (you)" : ""}: ${labelFor(party, detail)}`;
            const value = drafts[key] ?? (typing ? party.details[detail] ?? "" : "");
            const onValue = (typed: string) => { setDrafts((current) => ({ ...current, [key]: typed })); setTypedHere((current) => (current[key] ? current : { ...current, [key]: true })); };
            // The save itself; each box runs it after the click that took the focus (afterPointer, on the box).
            const onDone = () => {
              const draft = drafts[key];
              if (draft === undefined) return;
              const typed = draft.trim();
              // The suggestion declined, left as it was: nothing saved, the words kept in the box to correct.
              if (declinedNames[key] !== undefined && typed === declinedNames[key].trim()) return;
              // Change on a story line, left as the story has it (or emptied): nothing saved; the line comes back when the focus
              // leaves the entry (leftEntry). Typed words are the person's, saved below.
              const fromStory = storyBoxes[key];
              if (fromStory !== undefined && (!typed || typed === fromStory.trim())) return;
              if (fromStory !== undefined) setStoryBoxes((current) => { const next = { ...current }; delete next[key]; return next; });
              const held = typing ? (party.details[detail] ?? "").trim() : "";
              // Typed: saved. Emptied while it still shows the saved words: taken away AND kept as not asked again (boxView,
              // "removed": the same box with "Not sure yet (not asked again)", and it stays removed; site owner 24 Nov 2026
              // rule 1). It was taken away into an open question, asked again at once (carry runs of 24 Nov, "remove a
              // value"). Typing in its box later gives it again (give() clears the mark). Unchanged: nothing.
              if (typed && typed !== held) give(party.id, detail, typed);
              else if (!typed && held) update(party.id, (current) => { const details = { ...current.details }; delete details[detail]; return { ...current, details, unsure: [...new Set([...current.unsure, detail])] }; });
              setDrafts((current) => { const next = { ...current }; delete next[key]; return next; });
            };
            // A province is chosen from the one picker (owner fix list 22 Dec 2026, item 7), never typed in a box of its own.
            if (detail === "province" || detail === "repProvince") return <ProvincePicker testId={`parties-input-${detail}`} label={label} className="min-w-0 flex-[1_1_14rem] rounded border p-2" value={value} onValue={onValue} onDone={onDone} />;
            return <input type={detail.toLowerCase().includes("email") ? "email" : "text"} aria-label={label} data-testid={`parties-input-${detail}`} className="min-w-0 flex-[1_1_14rem] rounded border p-2" value={value} onChange={(event) => onValue(event.target.value)} onBlur={() => afterPointer(onDone)}
              onKeyDown={(event) => { if (event.key === "Enter") (event.target as HTMLInputElement).blur(); }} />;
          })()}
          {/* Kept while the box is typed in: Tab from a box lands on this button, and the box's save then turned it into a
              typed box; taking the button away there dropped the focus to nothing, so the entry never heard it was left and
              stayed open (local run of the Parties spec, 18 Nov). Pressed after typing, the typed words are taken back out. */}
          {optional || status === "settled" || settledElsewhere ? null : <button type="button" data-testid="parties-detail-not-sure" className="rounded border px-3 py-1" onClick={() => {
            if (!typing) return unsure(party.id, detail);
            setDrafts((current) => { const next = { ...current }; delete next[key]; return next; });
            update(party.id, (held) => { const details = { ...held.details }; delete details[detail]; return { ...held, details, unsure: [...new Set([...held.unsure, detail])] }; });
          }}>{OFFER_CHOICES.unsure}</button>}
        </span>
      </label>
    );
  };

  // This page's story notes: each sentence of the story quoted once (flow/storyNotes.ts).
  const notes = storyNotesForPage();
  return (
    <section ref={step} data-testid="parties-step" id="parties" className="space-y-4 rounded-xl border border-[#d8e6df] bg-white p-4">
      <h2 className="text-lg font-semibold text-[#16302b]">{heading}</h2>
      <p className="text-sm text-[#4d675f]">Each person or company is its own entry. Your details are kept in your case and written into the forms when you download them.</p>
      {sideNow ? null : <SideNeeded href={startQuestionHref(thisCase, court)} />}
      {record.list.map((party, at) => {
        const asked = detailsToAsk(party);
        const own = offersFor(party);
        const number = record.list.filter((other) => other.side === party.side).indexOf(party) + 1;
        // Each group open when a detail of it is held, or its own link was pressed.
        const groupOpen = (group: OptionalGroup) => optionalOf(party, group).some((detail) => detailStatus(party, detail) === "known") || Boolean(showOptional[`${party.id}:${group}`]);
        const groups = (Object.keys(OPTIONAL_GROUPS) as OptionalGroup[]).filter((group) => optionalOf(party, group).length > 0);
        // A link offers only what is missing: neither held nor given by the story (partyMore.ts; owner fix list 22 Dec 2026, item
        // 10: T5 showed the story's phone and email, then "Add a phone number or email"). The representative is missing until named.
        const fromStory = own.flatMap((offer) => Object.keys(boxesOfOffer(offer)));
        const linkMissing = (group: OptionalGroup) => missingForLink(party, group === "representative" ? ["repName"] : optionalOf(party, group), fromStory);
        return (
          <article key={party.id} data-testid="parties-party" data-party={party.you ? "you" : party.side} data-party-id={party.id}
            // The first other party's entry is the box "Change" beside their name or "Their address" opens (pageAddress.ts
            // OTHER_PARTY_QUESTION; owner, round of 18 Dec 2026, E2).
            id={!party.you && record.list.findIndex((other) => !other.you) === at ? questionAnchor(OTHER_PARTY_QUESTION) : undefined}
            className="space-y-2 rounded-lg border border-[#e3ece7] p-3"
            // Entering another entry folds the one left: that redraw waits for the press too (afterPointer). Pressing Yes on the
            // other side's name moved the focus here at the press, the person's own entry folded at once, and the button
            // moved 244 px up under the pointer before its release, so the click never reached it (phone live run of #644,
            // story 8, traced: pointerdown on Yes at 721 px, pointerup on the City box, Yes at 477 px).
            onFocus={() => afterPointer(() => setInEntry(party.id))}
            onBlur={() => afterPointer(() => window.setTimeout(() => leftEntry(party.id), 0))}>
            <h3 className="font-semibold">{sideWord(party)} {number}{party.you ? " (you)" : ""}{partyName(party) ? `: ${partyName(party)}` : ""}</h3>
            {parentOffer && !parentOffer.confirmed && party.id === firstOther?.id ? (
              <UseSuggestion offer={{ key: PARTY_IS_MINOR_OFFER, fact: null }} frame={{ testId: "parties-child-parent", className: "text-sm text-[#24463d]" }} testId="parties-child-yes" noTestId="parties-child-no" unsureTestId="parties-child-unsure"
                ask={CHILD_PARENT_NAME_HINT}
                note={parentOffer.line.sourceUrl ? <><SourceLink url={parentOffer.line.sourceUrl} className="underline">{sourceLinkLabel(parentOffer.line.sourceUrl, parentOffer.line.text)}</SourceLink>{parentOffer.line.verifiedAt ? ` (${RESULTS_VERIFIED(parentOffer.line.verifiedAt)})` : ""}</> : null}
                onUse={() => writeAnswer(recovery, "builder", "initialAnswers", { ...heldAnswers(recovery.read("builder", "initialAnswers")), [PARTY_IS_MINOR_ANSWER]: "Yes" })} />
            ) : null}
            {against && party.id === againstRowId ? (
              <div role="group" aria-label={AGAINST_WORDS.question} data-testid="parties-against" className="space-y-2 rounded border border-[#d8e6df] p-2 text-sm">
                <p className="font-semibold">{AGAINST_WORDS.question}</p>
                <span className="flex flex-col gap-2">
                  <button type="button" data-testid="parties-against-person" className="rounded border px-3 py-1 text-left" onClick={() => chooseAgainst("person")}>{AGAINST_WORDS.person(against.name.value, against.business.value)}</button>
                  <button type="button" data-testid="parties-against-business" className="rounded border px-3 py-1 text-left" onClick={() => chooseAgainst("business")}>{AGAINST_WORDS.business(against.business.value)}</button>
                  <button type="button" data-testid="parties-against-both" className="rounded border px-3 py-1 text-left" onClick={() => chooseAgainst("both")}>{AGAINST_WORDS.both(against.name.value, against.business.value)}</button>
                  {/* "I don't know" is accepted (R84, owner 29 Dec 2026): the business name stays on the person's entry (owner, 27 Dec 2026). */}
                  <button type="button" data-testid="parties-against-unknown" className="rounded border px-3 py-1 text-left" onClick={() => chooseAgainst("unknown")}>{AGAINST_WORDS.unknown}</button>
                </span>
                <span data-testid="parties-against-rule" className="block text-xs">
                  <span className="italic">“{R_5_06_BUSINESS_NAME.quote}”</span>{" "}
                  <a href={officialUrl(R_5_06_BUSINESS_NAME)} target="_blank" rel="noreferrer" className="underline">{sourceName(R_5_06_BUSINESS_NAME)}</a>, {R_5_06_BUSINESS_NAME.pinpoint}
                  {SOURCE_SAVED_ON[R_5_06_BUSINESS_NAME.sourceId] ? ` · checked ${SOURCE_SAVED_ON[R_5_06_BUSINESS_NAME.sourceId]}` : ""}
                </span>
              </div>
            ) : null}
            {asksIncorporated(party) ? (
              <div role="group" aria-label={AGAINST_WORDS.incorporated(partyName(party))} data-testid="parties-incorporated" className="flex flex-wrap gap-2 text-sm">
                <span className="font-semibold">{AGAINST_WORDS.incorporated(partyName(party))}</span>
                <button type="button" data-testid="parties-incorporated-yes" className="rounded border px-3 py-1" onClick={() => setIncorporated(party.id, "yes")}>{AGAINST_WORDS.yes}</button>
                <button type="button" data-testid="parties-incorporated-no" className="rounded border px-3 py-1" onClick={() => setIncorporated(party.id, "no")}>{AGAINST_WORDS.no}</button>
                <button type="button" data-testid="parties-incorporated-unknown" className="rounded border px-3 py-1" onClick={() => setIncorporated(party.id, "unknown")}>{AGAINST_WORDS.unknown}</button>
              </div>
            ) : null}
            {/* Page 1: each value the story gives, as a plain line with Change, never a box and never Yes / No (owner, 21 Dec
                2026). Names first, then the address, phone and email, as the boxes are ordered. */}
            {confirmOnPageTwo ? [...own].sort((a, b) => LINE_ORDER.indexOf(a.detail) - LINE_ORDER.indexOf(b.detail)).filter((offer) => !storyLineOpen(party, offer)).map((offer) => (
              <p key={offer.key} data-testid="parties-detail-story" data-detail={offer.detail} className="text-sm">
                <span className="font-semibold">{labelFor(party, offer.detail)}:</span> {offer.value}{" "}
                <span className="text-[#4f685f]">{offer.from && offer.from !== "story" ? `(${offer.quote})` : storyNoteWithoutQuote({ quote: "" })}</span>{" "}
                <button type="button" data-testid="parties-story-change" className="text-[#2f7d67] underline" onClick={() => changeStoryLine(party, offer)}>Change</button>
              </p>
            )) : own.map((offer) => (
              <UseSuggestion key={offer.key} offer={{ key: offer.key, fact: null, recordedBy: "screen" }} testId="parties-offer-yes" noTestId="parties-offer-no" unsureTestId="parties-offer-unsure" what={`${LABELS[offer.detail]}: ${offer.value}`} note={offer.from && offer.from !== "story" ? offer.quote : storyInView ? FROM_YOUR_STORY : `${FROM_YOUR_STORY} "${offer.quote}"`} onUse={() => acceptOffer(offer)} onNo={() => declineOffer(offer)} onUnsure={() => unsureOffer(offer)} />
            ))}
            {/* Not asked while the story's name for this party is offered with its kind ("Inc." is a company): the offer
                settles it on Yes, and after "No" this is asked (one asker; the question logs of #563: asked beside the offer). */}
            {personOrCompanyFromStory(party) ? (
              <p className="flex flex-wrap gap-2 text-sm" data-testid="parties-kind-from-story">
                <span className="font-semibold">{party.kind === "company" ? PARTY_KIND_WORDS.company : PARTY_KIND_WORDS.person}</span>
                <span className="text-[#4f685f]">{storyInView || !kindReadFor(party) ? FROM_YOUR_STORY.replace(/:$/, "") : notes.says(kindRead!.quote) ?? FROM_YOUR_STORY.replace(/:$/, "")}</span>
                <button type="button" data-testid="parties-kind-change" className="text-[#2f7d67] underline" onClick={() => setKindAgain((current) => ({ ...current, [party.id]: true }))}>Change</button>
              </p>
            ) : null}
            {/* Change on the story's kind always asks it again, even while the story's name for the party waits (T4, item 2). */}
            {kindAgain[party.id] || (!party.kind && !own.some((offer) => offer.kind && (offer.detail === "fullName" || offer.detail === "companyName"))) ? (
              <div role="group" aria-label={`Is ${partyName(party) || "this party"} a person or a company?`} className="flex flex-wrap gap-2 text-sm" data-testid="parties-kind">
                <span className="font-semibold">{PERSON_OR_COMPANY(partyName(party) || `${sideWord(party)} ${number}`)}</span>
                <button type="button" data-testid="parties-kind-person" className="rounded border px-3 py-1" onClick={() => { setKind(party.id, "person"); setKindAgain((current) => ({ ...current, [party.id]: false })); }}>{PARTY_KIND_WORDS.person}</button>
                <button type="button" data-testid="parties-kind-company" className="rounded border px-3 py-1" onClick={() => { setKind(party.id, "company"); setKindAgain((current) => ({ ...current, [party.id]: false })); }}>{PARTY_KIND_WORDS.company}</button>
              </div>
            ) : null}
            {(party.kind === "company" ? (["companyName"] as PartyDetail[]) : party.kind === "person" ? (["firstName", "lastName"] as PartyDetail[]) : []).map((detail) => (asked.includes(detail) || detailStatus(party, detail) !== "ask" ? box(party, detail) : null))}
            {/* Another name the party uses, for every party once its kind is known (B5: "Ruiz Landscaping" had nowhere to go). */}
            {/* As a link, not an empty box (the owner's live test of S3, 27 Dec 2026, item 5 (e): "show other-name as an 'Add
                other name' link, not empty boxes"); the box at once when the party holds one, is typing one, or the story offers one. */}
            {party.kind || storyBoxes[`${party.id}:alsoKnownAs`] !== undefined
              ? party.details.alsoKnownAs || storyBoxes[`${party.id}:alsoKnownAs`] !== undefined || showOptional[`${party.id}:alsoKnownAs`] || offersFor(party).some((offer) => offer.detail === "alsoKnownAs")
                ? box(party, "alsoKnownAs", true)
                : <button type="button" data-testid="parties-also-known-as-open" className="block text-left text-sm text-[#2f7d67] underline" onClick={() => setShowOptional((current) => ({ ...current, [`${party.id}:alsoKnownAs`]: true }))}>{ALSO_KNOWN_AS_LABEL.add}</button>
              : null}
            {/* One address for several parties (item 3 of L-1, 27 Dec 2026): a further party on the same side copies the first's
                address and phone, each its own detail after that (parties.ts withSameAddressAs). */}
            {sameAddressFrom(party) ? (
              <button type="button" data-testid="parties-same-address" className="block text-left text-sm text-[#2f7d67] underline" onClick={() => save((current) => withSameAddressAs(current, party.id, sameAddressFrom(party)!.id))}>{SAME_ADDRESS_AS(`${sideWord(party)} 1`)}</button>
            ) : null}
            {(["street", "city", "province", "postalCode"] as PartyDetail[]).map((detail) => box(party, detail))}
            {/* Once the kind is chosen, so the name boxes above come first (round of 18 Dec 2026, E1: "name boxes before the
                account-email question"); the email box stays hidden while the offer waits (box, above). */}
            {party.you && party.kind && emailOffer && own.length === 0 ? (
              <UseSuggestion key={ACCOUNT_OFFER_KEY} offer={{ key: ACCOUNT_OFFER_KEY, fact: null, recordedBy: "screen" }} testId="parties-account-yes" noTestId="parties-account-no" yesNoOnly what={`${LABELS.email}: ${emailOffer}`} note={FROM_YOUR_ACCOUNT}
                onUse={() => give(party.id, "email", emailOffer)} onNo={() => save((current) => ({ ...current, declined: [...new Set([...current.declined, ACCOUNT_OFFER_KEY])] }))} />
            ) : null}
            {party.you ? (["phone", "email"] as PartyDetail[]).map((detail) => box(party, detail)) : null}
            {groups.flatMap((group) => (groupOpen(group) ? optionalOf(party, group).map((detail) => box(party, detail, true)) : []))}
            {/* The card's links, apart from each other (full review of 3 Dec 2026, I: "(if you have them)Remove this
                defendant" ran together, two inline buttons with nothing between them). */}
            <div data-testid="parties-links" className="flex flex-wrap gap-x-6 gap-y-2">
              {groups.map((group) => (groupOpen(group) || !linkMissing(group).length
                ? null
                : <button key={group} type="button" data-testid="parties-optional-open" data-group={group} className="text-left text-sm text-[#2f7d67] underline" onClick={() => setShowOptional((current) => ({ ...current, [`${party.id}:${group}`]: true }))}>{group === "contact" ? PARTY_MORE_LINKS.contact(linkMissing(group)) : PARTY_MORE_LINKS.representative(party.you === true)}</button>))}
              {!party.you ? <button type="button" data-testid="parties-remove" className="text-left text-sm text-[#8a4b12] underline" onClick={() => save((current) => ({ ...current, list: current.list.filter((other) => other.id !== party.id) }))}>Remove this {sideWord(party).toLowerCase()}</button> : null}
            </div>
          </article>
        );
      })}
      {unheldOffers.length && !confirmOnPageTwo ? (
        <div data-testid="parties-story-others" className="space-y-2">
          <p className="text-sm font-semibold">Your story also names:</p>
          {unheldOffers.filter((offer) => offer.detail === "companyName" || offer.detail === "fullName").map((offer) => (
            <UseSuggestion key={offer.key} offer={{ key: offer.key, fact: null, recordedBy: "screen" }} testId="parties-offer-yes" noTestId="parties-offer-no" unsureTestId="parties-offer-unsure" what={`${offer.party.startsWith("yours:") ? labels.yours : labels.anotherOther}: ${offer.value}`} note={offer.from && offer.from !== "story" ? offer.quote : storyInView ? FROM_YOUR_STORY : `${FROM_YOUR_STORY} "${offer.quote}"`} onUse={() => acceptOffer(offer)} onNo={() => declineOffer(offer)} onUnsure={() => declineOffer(offer)} />
          ))}
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <button type="button" data-testid="parties-add-other" className="rounded-xl border border-[#2f7d67] px-4 py-2 text-sm font-semibold text-[#2f7d67]" onClick={() => save((current) => ({ ...current, list: [...current.list, { id: newId(), side: "other", details: {}, unsure: [] }] }))}>{labels.addOther}</button>
        <button type="button" data-testid="parties-add-yours" className="rounded-xl border border-[#d8e6df] px-4 py-2 text-sm font-semibold text-[#16302b]" onClick={() => save((current) => ({ ...current, list: [...current.list, { id: newId(), side: "yours", details: {}, unsure: [] }] }))}>{labels.addYours}</button>
      </div>
      {/* Witnesses, experts and contact people (BIG TEST 1, item 6): the same record, saved by the same save. */}
      <CasePeople people={record.people ?? []} save={save} fromStory={confirmOnPageTwo ? storyPeople : []} />
      {error ? <p role="alert" className="text-sm text-[#8a4b12]">{error}</p> : null}
    </section>
  );
}
