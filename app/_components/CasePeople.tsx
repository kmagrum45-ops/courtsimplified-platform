"use client";

/**
 * WITNESSES, EXPERTS AND CONTACT PEOPLE: THE ONE PLACE THEY ARE ENTERED (BIG TEST 1, item 6, 19 Dec 2026; places list
 * docs/status/places/feat-parties-witness-expert-6.md).
 *
 * Drawn at the end of the Parties step (PartiesStep.tsx), which passes the people the case holds (file.parties.people) and its
 * own save, so every change is made to the record as it is now and goes through the one writer (caseWrite.ts writeParties).
 * The person adds each one; nobody is added from the story (a name in the story is not a decision to call that person).
 * On page 1 the people the story names (`fromStory`: the checked reading's, the same list page 2 confirms or removes) are shown
 * first, each detail a plain line "<label>: <value> (from your story, not yet confirmed)", with no buttons: page 2's one
 * "Yes, this is right" keeps them (site owner, 21 Dec 2026, after the live T5 test).
 * Each box saves when it is left; a held value shows with Change; Remove takes the person away. The Form 13A draft and map
 * read witnesses and experts from the same record (parties.ts peopleOf).
 *
 * No model is involved, and nothing here is sent to one: the label layer hides each name and detail (requestNames.ts).
 * States no law.
 */
import { useState } from "react";
import { afterPointer } from "./afterPointer";
import { ProvincePicker } from "./ProvincePicker";
import { CASE_PEOPLE } from "../../src/lib/case-system/copy/flowCopy";
import { storyNoteWithoutQuote } from "../../src/lib/case-system/flow/storyNotes";
import { PERSON_ROLES, personName, type CasePerson, type PartiesRecord, type PersonDetail, type PersonRole, type ReadPerson } from "../../src/lib/case-system/parties/parties";

/** The boxes each role's entry shows, in order: an expert's or contact's organisation and title after their name. */
const BOXES: Record<PersonRole, PersonDetail[]> = {
  witness: ["fullName", "street", "city", "province", "postalCode", "phone", "email"],
  expert: ["fullName", "organisation", "title", "street", "city", "province", "postalCode", "phone", "email"],
  contact: ["fullName", "title", "phone", "email"],
  // A business or person also involved (fix list 22 Dec, item 6b): its name, organisation and how to reach it.
  involved: ["fullName", "organisation", "street", "city", "province", "postalCode", "phone", "email"],
};

const newId = () => `w-${Math.random().toString(36).slice(2, 10)}`;

export default function CasePeople({ people, save, fromStory = [] }: {
  people: readonly CasePerson[];
  /** Page 1 only: the people the story names that the case does not hold yet, shown as lines (page 2 confirms them). */
  fromStory?: readonly ReadPerson[];
  /** The Parties step's save: the change is made to the record as it is now, then written by the one writer. */
  save: (change: (current: PartiesRecord) => PartiesRecord) => void;
}) {
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const changePerson = (id: string, change: (person: CasePerson) => CasePerson) =>
    save((current) => ({ ...current, people: (current.people ?? []).map((person) => (person.id === id ? change(person) : person)) }));
  const setDetail = (id: string, detail: PersonDetail, value: string) =>
    changePerson(id, (person) => {
      const details = { ...person.details };
      if (value) details[detail] = value;
      else delete details[detail];
      return { ...person, details };
    });
  const drop = (key: string) => setDrafts((current) => { const next = { ...current }; delete next[key]; return next; });

  const box = (person: CasePerson, detail: PersonDetail) => {
    const key = `${person.id}:${detail}`;
    const held = (person.details[detail] ?? "").trim();
    const label = CASE_PEOPLE.labels[detail];
    if (held && drafts[key] === undefined) {
      return (
        <p key={key} data-testid="case-person-held" data-detail={detail} className="text-sm">
          <span className="font-semibold">{label}:</span> {held}{" "}
          <button type="button" data-testid="case-person-change" className="text-[#2f7d67] underline" onClick={() => setDrafts((current) => ({ ...current, [key]: held }))}>{CASE_PEOPLE.change}</button>
        </p>
      );
    }
    return (
      <label key={key} className="block text-sm" data-testid="case-person-ask" data-detail={detail}>
        <span className="font-semibold">{label}</span>
        {(() => {
          const onValue = (value: string) => setDrafts((current) => ({ ...current, [key]: value }));
          // The save; each box runs it after the click that took the focus (afterPointer), so a button below never moves under it.
          const onDone = () => {
            const draft = drafts[key];
            if (draft === undefined) return;
            const typed = draft.trim();
            // Typed: saved. Emptied while it showed the saved words: taken away. Unchanged: nothing.
            if (typed !== held) setDetail(person.id, detail, typed);
            drop(key);
          };
          // A province is chosen from the one picker (owner fix list 22 Dec 2026, item 7).
          if (detail === "province") return <ProvincePicker testId={`case-person-input-${detail}`} label={`${CASE_PEOPLE.role[person.role]}: ${label}`} className="mt-1 w-full rounded border p-2" value={drafts[key] ?? ""} autoFocus={drafts[key] !== undefined && held !== ""} onValue={onValue} onDone={onDone} />;
          return <input type={detail === "email" ? "email" : "text"} aria-label={`${CASE_PEOPLE.role[person.role]}: ${label}`} data-testid={`case-person-input-${detail}`} className="mt-1 w-full rounded border p-2"
            value={drafts[key] ?? ""} autoFocus={drafts[key] !== undefined && held !== ""}
            onChange={(event) => onValue(event.target.value)} onBlur={() => afterPointer(onDone)}
            onKeyDown={(event) => { if (event.key === "Enter") (event.target as HTMLInputElement).blur(); }} />;
        })()}
      </label>
    );
  };

  return (
    <div data-testid="case-people" className="space-y-3 border-t border-[#e3ece7] pt-4">
      <h3 className="font-semibold text-[#16302b]">{CASE_PEOPLE.heading}</h3>
      <p className="text-sm text-[#4d675f]">{CASE_PEOPLE.intro}</p>
      {fromStory.map((person, at) => (
        <article key={`story-${person.role}-${at}`} data-testid="case-person-from-story" data-role={person.role} className="space-y-1 rounded-lg border border-[#e3ece7] p-3">
          <h4 className="font-semibold">{CASE_PEOPLE.role[person.role]}</h4>
          {BOXES[person.role].filter((detail) => (person.details[detail] ?? "").trim()).map((detail) => (
            <p key={detail} data-testid="case-person-story" data-detail={detail} className="text-sm">
              <span className="font-semibold">{CASE_PEOPLE.labels[detail]}:</span> {(person.details[detail] ?? "").trim()}{" "}
              <span className="text-[#4f685f]">{storyNoteWithoutQuote({ quote: "" })}</span>
            </p>
          ))}
        </article>
      ))}
      {people.map((person) => {
        const number = people.filter((other) => other.role === person.role).indexOf(person) + 1;
        const name = personName(person);
        return (
          <article key={person.id} data-testid="case-person" data-role={person.role} data-person-id={person.id} className="space-y-2 rounded-lg border border-[#e3ece7] p-3">
            <h4 className="font-semibold">{CASE_PEOPLE.role[person.role]} {number}{name ? `: ${name}` : ""}</h4>
            <p className="text-sm text-[#4d675f]">{CASE_PEOPLE.roleHint[person.role]}</p>
            {BOXES[person.role].map((detail) => box(person, detail))}
            <button type="button" data-testid="case-person-remove" className="text-left text-sm text-[#8a4b12] underline"
              onClick={() => save((current) => ({ ...current, people: (current.people ?? []).filter((other) => other.id !== person.id) }))}>
              {CASE_PEOPLE.remove} {CASE_PEOPLE.role[person.role].toLowerCase()}{name ? ` (${name})` : ""}
            </button>
          </article>
        );
      })}
      <div className="flex flex-wrap gap-2">
        {PERSON_ROLES.map((role) => (
          <button key={role} type="button" data-testid={`case-person-add-${role}`} className="rounded-xl border border-[#d8e6df] px-4 py-2 text-sm font-semibold text-[#16302b]"
            onClick={() => save((current) => ({ ...current, people: [...(current.people ?? []), { id: newId(), role, details: {} }] }))}>
            {CASE_PEOPLE.add[role]}
          </button>
        ))}
      </div>
    </div>
  );
}
