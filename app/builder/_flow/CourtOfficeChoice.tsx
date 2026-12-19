"use client";

/**
 * PAGE 1: WHICH SMALL CLAIMS COURT OFFICE THE PERSON BRINGING THE CASE WILL FILE AT (round of 10 Dec 2026, Part 4.6; site
 * owner, 13 Dec 2026, option A, with both bases of r. 6.01 (1) suggested; places list
 * docs/status/places/fix-court-office-to-file.md).
 *
 * A choice from the official list (caseFile/courtCity.ts SMALL_CLAIMS_OFFICES, the 59 Small Claims locations of the courts'
 * own pages), searchable by city. Above it, the offices the story or the parties step suggests, each with its basis and
 * "not yet confirmed" (caseFile/courtOfficeSuggestions.ts); under it, the owner's approved plain line and r. 6.01 (1) word
 * for word with its source. Choosing saves the office's city as the answer, through the page's own save (CaseQuestions
 * `type`), so courtOfficeOf reads it as every page does. Nothing is chosen for the person (rule 4).
 *
 * `filed`: the office a case already started is at (round of 18 Dec 2026, C3: "The person being sued gets the same court
 * office chooser"). The same list and "You chose", without the suggestions, notes, plain line and r. 6.01 (1), which are
 * about where to start a claim, not where one already is.
 */
import { useMemo, useState } from "react";
import { Source } from "../../_components/NextStepPractical";
import { SMALL_CLAIMS_OFFICES, smallClaimsOfficeOf, type SmallClaimsOffice } from "../../../src/lib/case-system/caseFile/courtCity";
import { courtOfficeSuggestions, type CourtOfficeSuggestions } from "../../../src/lib/case-system/caseFile/courtOfficeSuggestions";
import type { CaseFile } from "../../../src/lib/case-system/caseFile/caseFile";
import { R_6_01_WHERE_TO_START } from "../../../src/lib/case-system/stage-map/citations";
import { COURT_OFFICE_TO_FILE } from "../../../src/lib/case-system/copy/flowCopy";
import { SUGGESTED_OFFICE_FROM } from "../../../src/lib/case-system/caseFile/storyOffers";

const button = "rounded-xl border border-[#2f7d67] px-3 py-1 text-sm font-semibold text-[#2f7d67]";
/** The office a case is already at is never suggested from where to start one (filed mode). */
const NONE_SUGGESTED: CourtOfficeSuggestions = { offices: [], noOffice: [] };
const plain = (words: string) => words.trim().toLowerCase().replace(/’/g, "'");

function OfficeLines({ office }: { office: SmallClaimsOffice }) {
  return (
    <span className="block">
      <span className="font-semibold text-[#16302b]">{office.name}</span>
      <span className="block text-xs text-[#4d675f]">{office.address.join(", ")}</span>
    </span>
  );
}

export function CourtOfficeChoice({ field, record, value, onChoose, filed = false }: { field: string; record: CaseFile | null | undefined; value: string; onChoose: (city: string) => void; filed?: boolean }) {
  const [query, setQuery] = useState("");
  const suggestions = useMemo(() => (filed ? NONE_SUGGESTED : courtOfficeSuggestions(record)), [record, filed]);
  const chosen = smallClaimsOfficeOf(value);
  const offered = suggestions.offices.filter(({ office }) => office.slug !== chosen?.slug);
  const matches = SMALL_CLAIMS_OFFICES.filter((office) => !query.trim() || plain(office.city).includes(plain(query)) || plain(office.name).includes(plain(query)));
  const choose = (office: SmallClaimsOffice) => {
    onChoose(office.city);
    setQuery("");
  };
  // The official list: open when nothing is suggested or chosen; otherwise folded behind "Choose a different office" (H2).
  const list = (
    <>
      <label className="block text-xs font-semibold text-[#16302b]">
        {COURT_OFFICE_TO_FILE.search}
        <input type="search" data-testid="court-office-search" value={query} onChange={(event) => setQuery(event.target.value)} className="mt-1 w-full rounded-xl border border-[#d8e6df] px-3 py-2 text-sm font-normal" />
      </label>
      <ul data-testid="court-office-list" className="max-h-64 space-y-1 overflow-auto rounded-xl border border-[#d8e6df] p-2">
        {matches.map((office) => (
          <li key={office.slug}>
            <button type="button" data-testid="court-office-option" data-office={office.city} onClick={() => choose(office)} className="w-full rounded-lg px-2 py-1 text-left text-sm hover:bg-[#eef6f2]">
              <OfficeLines office={office} />
            </button>
          </li>
        ))}
        {!matches.length ? <li data-testid="court-office-no-match" className="px-2 py-1 text-sm text-[#4d675f]">{COURT_OFFICE_TO_FILE.noMatch}</li> : null}
      </ul>
    </>
  );
  const suggested = offered.length ? (
    <div data-testid="court-office-suggestions">
      <p className="text-xs font-semibold text-[#16302b]">{COURT_OFFICE_TO_FILE.suggested}</p>
      <ul className="mt-1 space-y-2">
        {offered.map(({ office, reasons }) => (
          <li key={office.slug} data-testid="court-office-suggestion" data-office={office.city} className="rounded-xl border border-[#d8e6df] p-3">
            <OfficeLines office={office} />
            <ul className="mt-1 text-xs text-[#4d675f]">
              {reasons.map((reason) => (
                <li key={reason.basis} data-testid="court-office-basis" data-basis={reason.basis}>
                  {COURT_OFFICE_TO_FILE.basis[reason.basis]}: {SUGGESTED_OFFICE_FROM[reason.from]}
                </li>
              ))}
            </ul>
            <button type="button" data-testid="court-office-choose" data-office={office.city} onClick={() => choose(office)} className={`mt-2 ${button}`}>{COURT_OFFICE_TO_FILE.choose(office.city)}</button>
          </li>
        ))}
      </ul>
    </div>
  ) : null;
  const folded = Boolean(chosen) || suggestions.offices.length > 0;
  return (
    <div data-testid="court-office-choice" data-mode={filed ? "filed" : "to-file"} className="mt-2 space-y-3">
      {chosen ? (
        // "You chose" is the saved answer: it carries the saved mark page 1's other answers carry on their "Saved" (E1: no
        // "I'm not sure" or "Saved" under a chosen office).
        <p data-testid={`answer-saved-${field}`} className="text-sm">
          <span className="block text-xs text-[#4d675f]">{COURT_OFFICE_TO_FILE.chosen}</span>
          <span data-testid={`flow-answer-chosen-${field}`} data-office={chosen.city}><OfficeLines office={chosen} /></span>
        </p>
      ) : null}
      {chosen ? null : suggested}
      {chosen ? null : suggestions.noOffice.map((item) => (
        <p key={`${item.basis}-${item.city}`} data-testid="court-office-no-office" data-basis={item.basis} className="text-xs text-[#7a4b12]">{COURT_OFFICE_TO_FILE.noOffice(item.city)}</p>
      ))}
      {folded ? (
        // Keyed on the office chosen: a choice made inside the fold closes it again.
        <details key={chosen?.slug ?? "none"} data-testid="court-office-different" className="rounded-xl border border-[#d8e6df] p-3">
          <summary className="cursor-pointer text-sm font-semibold text-[#2f7d67]">{COURT_OFFICE_TO_FILE.different}</summary>
          <div className="mt-2 space-y-3">
            {chosen ? suggested : null}
            {list}
          </div>
        </details>
      ) : list}
      {filed ? null : (
        <>
          <p data-testid="court-office-plain-line" className="text-sm text-[#16302b]">{COURT_OFFICE_TO_FILE.plainLine}</p>
          <div data-testid="court-office-rule"><Source cite={R_6_01_WHERE_TO_START} open /></div>
        </>
      )}
    </div>
  );
}
