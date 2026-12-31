"use client";

/**
 * THE SMALL CLAIMS CATALOGUE BLOCKS, ON THE OVERVIEW (site owner, 27 Nov 2026; block table rows D, E, L, F, W). Layout
 * only: what shows comes from results/scResults.ts (the record and the catalogue's conditions, no AI), in the catalogue's
 * own stored words.
 *
 * Drawn on the case's Overview only, under the next-step card (site owner, fix list of 22 Dec 2026, items 2 and 3: page 2
 * is the facts to confirm and one button; the checklist, the law for the case and its sources live on the Overview). The
 * case is the saved one the Overview reads (`record`); a checklist answer and a document's links are sent to POST
 * /api/cases/facts, where the one writer of each keeps them in the case file's element map (evidence/elementAnswers.ts
 * withElementAnswer, evidence/documentLinks.ts), and the case is read again (`onSaved`). The story fit these blocks read
 * (results/storyFit.ts) is asked on page 2 (useStoryFit.ts) and saved with the case.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { CountedDeadline } from "../../_components/CountedFrom";
import type { CaseFile } from "../../../src/lib/case-system/caseFile/caseFile";
import { formatForPerson } from "../../../src/lib/case-system/dates";
import { authHeaders } from "../../cases/_components/CaseHomeContext";
import { COURT_DECISION_TYPE } from "../../../src/lib/case-workspace/courtDecision";
import { evidenceForRecord, linkedCount, linkedNow, recordedNow, scResults, type ElementLine } from "../../../src/lib/case-system/results/scResults";
import { storyFitOf } from "../../../src/lib/case-system/results/storyFit";
import { SourceLink } from "../../_components/SourceLink";
import { sourceLinkLabel } from "../../../src/lib/content-library/sourceLinkLabel";
import { documentLine, evidenceDocumentOfRow, evidenceRecordOf } from "../../../src/lib/case-system/evidence/evidenceRecord";
import type { ElementAnswerValue } from "../../../src/lib/case-system/evidence/elementAnswers";
import { checkedAdvice, showsNoLawEntry } from "../../../src/lib/case-system/results/lawAdvice";
import { RESULTS_DECISION_SAVED, RESULTS_DECISION_SOURCE, RESULTS_ELEMENT_ADD_DOCUMENTS, RESULTS_ELEMENT_AMOUNTS, RESULTS_ELEMENT_COVERED_BY, RESULTS_ELEMENT_DONT, RESULTS_ELEMENT_HAVE, RESULTS_ELEMENT_LINK, RESULTS_ELEMENT_LINK_CANCEL, RESULTS_ELEMENT_LINK_COUNT, RESULTS_ELEMENT_LINK_SAVE, RESULTS_ELEMENT_LINKED, RESULTS_ELEMENT_NO_DOCUMENTS, RESULTS_ELEMENT_NOT_SAVED, RESULTS_ELEMENT_SAVING, RESULTS_ELEMENT_UNSURE, RESULTS_HEADINGS, RESULTS_HEADINGS_RESPONDING, RESULTS_NO_KIND, RESULTS_VERIFIED } from "../../../src/lib/case-system/copy/flowCopy";
import { storyNoteWithoutQuote } from "../../../src/lib/case-system/flow/storyNotes";
import NarrowFold from "../../_components/NarrowFold";
import { WorkingNote } from "../../_components/Working";
import { ADD_ON_PAGE_ONE, EVIDENCE_GENERAL, EVIDENCE_HEADING, LAW_FOR_YOU } from "../../../src/lib/case-system/copy/flowCopy";
import { pageOneHref } from "../../../src/lib/case-system/flow/pageAddress";
import { KIND_QUESTION } from "../../../src/lib/case-system/flow/storyAnswers";
import { groundsGroups } from "../../../src/lib/case-system/intake/claimGrounds";
import { GROUNDS_PART_OF } from "../../../src/lib/case-system/copy/flowCopy";
import TermsExplained from "@/app/_components/TermsExplained";
import ReadMore from "@/app/_components/ReadMore";
// The lines are the Small Claims results (scResults builds Small Claims kinds only): its terms are explained in that court's words (F7).
const RESULTS_COURT = "small-claims";

// One list of three on every checklist line: what the person will need to show and the points the person being sued may
// raise alike (round of 15 Dec 2026, A4 for the points; E10: "What you will need to show" gets RESULTS_ELEMENT_UNSURE too).
const CHECKLIST_BUTTONS = [[RESULTS_ELEMENT_HAVE, "have"], [RESULTS_ELEMENT_DONT, "dont"], [RESULTS_ELEMENT_UNSURE, "unsure"]] as const;

export function ResultsBlocks({ record, caseId, shownStepId = null, documentsHref, onSaved }: {
  /** The saved case, as the Overview reads it. */
  record: CaseFile | null;
  caseId: string;
  /** The step the card above shows (StageAnswerPanel): an item about a step already behind the person is not drawn. */
  shownStepId?: string | null;
  /** The case's Documents tab. */
  documentsHref: string;
  /** Read the case again after a save. */
  onSaved: () => Promise<void>;
}) {
  // The step the card above shows: an item about a step already behind the person is not drawn (round of 10 Dec 2026, 3.2).
  const results = scResults(record, undefined, undefined, shownStepId);
  // The law-list ids the reading picked, checked against the step the card above shows (site owner, 2 Dec 2026).
  const advice = checkedAdvice(record?.adviceIds ?? [], { stepId: shownStepId ?? "", responding: results.responding });
  // The three buttons (CHECKLIST_BUTTONS) on each item (Chrome on #580 (K); E10): saved in the case file's
  // element map by the one writer, read back from the saved case (scResults recorded), so a reload shows what was pressed.
  // On both sides (site owner, 30 Nov 2026); the points the person being sued may raise are checklist lines too (A4).
  const lines = [...results.elements, ...results.raise];
  // What was just pressed, shown at once while the save runs and the case is read again.
  const [pressed, setPressed] = useState<Record<string, ElementAnswerValue>>({});
  const [saveError, setSaveError] = useState("");
  const send = async (body: Record<string, unknown>): Promise<boolean> => {
    setSaveError("");
    try {
      const headers = await authHeaders();
      if (!headers) { setSaveError(RESULTS_ELEMENT_NOT_SAVED); return false; }
      const response = await fetch("/api/cases/facts", { method: "POST", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify({ caseId, facts: [], ...body }) });
      if (!response.ok) { setSaveError(RESULTS_ELEMENT_NOT_SAVED); return false; }
      await onSaved();
      return true;
    } catch { setSaveError(RESULTS_ELEMENT_NOT_SAVED); return false; }
  };
  // One answer saves at a time: the buttons are held while it runs, so a second press starts nothing.
  const [savingElement, setSavingElement] = useState<string | null>(null);
  const record_ = async (line: ElementLine, value: ElementAnswerValue) => {
    if (savingElement !== null) return false;
    setSavingElement(line.elementId);
    setPressed((now) => ({ ...now, [line.elementId]: value }));
    const saved = await send({ answers: [{ elementId: line.elementId, elementName: line.name, answer: value }] });
    setPressed((now) => { const next = { ...now }; delete next[line.elementId]; return next; });
    setSavingElement(null);
    return saved;
  };
  // Page 1 of this case (the two pages): an "add" here opens it, with the case, never a step address alone.
  const at = { caseId, flowId: null };
  // The person's uploaded documents, for linking to the items they show (round of 10 Dec 2026, Part 2.4): the case's own
  // list (GET /api/workspace/documents, the case and the person checked there), never a court decision they uploaded.
  // Null until it answers: no link control is drawn from a guess.
  const [documents, setDocuments] = useState<{ id: string; name: string }[] | null>(null);
  const [linking, setLinking] = useState<{ elementId: string; chosen: string[] } | null>(null);
  const hasElements = lines.length > 0;
  useEffect(() => {
    if (!caseId || !hasElements) return;
    let live = true;
    void (async () => {
      const headers = await authHeaders().catch(() => null);
      if (!headers) return;
      const response = await fetch(`/api/workspace/documents?caseId=${encodeURIComponent(caseId)}`, { headers }).catch(() => null);
      const payload = response?.ok ? ((await response.json().catch(() => null)) as { documents?: (Parameters<typeof evidenceDocumentOfRow>[0] & { user_type?: string | null })[] } | null) : null;
      if (!live || !payload?.documents) return;
      // Each document by what it is (its label, type, date and exhibit: the evidence record, evidenceRecord.ts), never its
      // file name (A4, as the drafts since A2).
      const rows = payload.documents.filter((row) => row.user_type !== COURT_DECISION_TYPE).map(evidenceDocumentOfRow);
      setDocuments(evidenceRecordOf(null, rows, formatForPerson).documents.map((doc) => ({ id: doc.id, name: documentLine(doc) })));
    })();
    return () => { live = false; };
  }, [caseId, hasElements]);
  const existing = new Set((documents ?? []).map((document) => document.id));
  // Until the documents answer, what was saved; after, a link-only "I have this" with every document gone is not shown.
  const shownRecorded = (line: (typeof results.elements)[number]) => pressed[line.elementId] ?? (documents === null ? line.recorded : recordedNow(line, existing));
  const saveLinks = async (line: ElementLine, documentIds: string[]) => {
    if (await send({ links: [{ elementId: line.elementId, elementName: line.name, documentIds }] })) setLinking(null);
  };
  const headings = results.responding ? { ...RESULTS_HEADINGS, ...RESULTS_HEADINGS_RESPONDING } : RESULTS_HEADINGS;
  const box = "rounded-2xl border border-[#d8e6df] bg-white p-4";
  // One checklist item: its name, its words, its buttons, and the documents the person linked to it.
  // `partOfAbove`: an item that is part of the ground drawn just above it (F2; owner, 18 Dec 2026).
  const checklistItem = (line: ElementLine, testId: string, buttons: readonly (readonly [string, "have" | "dont" | "unsure"])[], partOfAbove = false) => (
    <li key={line.key} data-testid={testId} data-key={line.key} data-element={line.elementId} className={partOfAbove ? "ml-4 border-l-2 border-[#d8e6df] pl-3 text-sm" : "text-sm"}>
      {partOfAbove ? <span data-testid="results-part-of-ground" className="block text-xs font-semibold text-[#2f7d67]">{GROUNDS_PART_OF}</span> : null}
      <span className="font-semibold text-[#16302b]">{line.name}</span>
      <span className="block text-[#24463d]"><ReadMore text={line.text} sourceUrl={line.sourceUrl} court={RESULTS_COURT} testId="results-read-more" /></span>
      <span className="mt-2 flex flex-wrap gap-2" role="group" aria-label={line.name}>
        {buttons.map(([words, value]) => (
          <button key={value} type="button" data-testid={`results-element-${value}`} aria-pressed={shownRecorded(line) === value} disabled={savingElement !== null} onClick={() => void record_(line, value)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${shownRecorded(line) === value ? "border border-[#2f7d67] bg-[#e3efe9] text-[#10231f]" : "border border-[#2f7d67] bg-white text-[#2f7d67]"}`}>{words}</button>
        ))}
      </span>
      {/* The evidence the person confirmed that is linked to this item, in their words (evidenceCovers.ts evidenceLinksOf; item 6 of
          24 Dec and item 4 of 25 Dec 2026); moved on the Documents page. */}
      {line.covered?.length ? (
        <span data-testid="results-element-covered-by" className="mt-1 block text-[#4d675f]">{RESULTS_ELEMENT_COVERED_BY}
          <ul className="ml-4 list-disc">{line.covered.map((item) => <li key={item} data-testid="results-element-covered-item">{item}</li>)}</ul>
        </span>
      ) : null}
      {/* The parts of the amount claimed this item supports (evidenceCovers.ts partsUnderOf; item 3 of 25 Dec 2026). */}
      {line.amountsClaimed?.length ? (
        <span data-testid="results-element-amounts" className="mt-1 block text-[#4d675f]">{RESULTS_ELEMENT_AMOUNTS}
          <ul className="ml-4 list-disc">{line.amountsClaimed.map((part) => <li key={part.figure + part.words} data-testid="results-element-amount">{part.words ? `${part.words}: ${part.figure}` : part.figure}</li>)}</ul>
        </span>
      ) : null}
      {documents?.length ? (
        <ElementDocuments
          linked={documents.filter((document) => linkedNow(line, existing).includes(document.id))}
          documents={documents}
          editing={linking?.elementId === line.elementId ? linking.chosen : null}
          onOpen={() => setLinking({ elementId: line.elementId, chosen: linkedNow(line, existing) })}
          onChoose={(chosen) => setLinking({ elementId: line.elementId, chosen })}
          onSave={(chosen) => void saveLinks(line, chosen)}
          onCancel={() => setLinking(null)}
        />
      ) : null}
    </li>
  );
  // "What the other side may raise" is not on page 2: it is the case page's strategy section's (CaseStrategySection.tsx; site
  // owner, 19 Dec 2026, BIG TEST 1 item 9). The law below is the kind's rules.
  const lawBelow = results.notes.length > 0;
  return (
    <div data-testid="sc-results-blocks" className="space-y-4">
      {!results.claimTypeId ? <p data-testid="results-no-kind" className="text-sm text-[#24463d]">{RESULTS_NO_KIND} <a data-testid="results-no-kind-add" href={pageOneHref(at, KIND_QUESTION)} className="font-semibold underline">{ADD_ON_PAGE_ONE}</a></p> : null}
      {/* A child did it (round of 10 Dec 2026, Part 3.6): the item the story puts first, under its own catalogue name. */}
      {results.leading.map((line) => (
        <section key={line.key} data-testid="results-leading" data-key={line.key} className={box}>
          <h3 className="font-bold text-[#10231f]">{line.name}</h3>
          <div className="mt-1 text-sm text-[#24463d]"><ReadMore text={line.text} sourceUrl={line.sourceUrl} court={RESULTS_COURT} testId="results-read-more" /></div>
        </section>
      ))}
      {results.deadlines.length ? (
        <section data-testid="results-deadlines" className={box}>
          <h3 className="font-bold text-[#10231f]">{headings.deadlines}</h3>
          <ul className="mt-2 space-y-2">
            {results.deadlines.map((line) => (
              <CountedDeadline key={line.key} testId="results-deadline" id={line.key} date={line.date} found={line.countedFrom} className="text-sm text-[#16302b]"><ReadMore text={line.text || line.name} lead={line.name} sourceUrl={line.sourceUrl} court={RESULTS_COURT} testId="results-read-more" /></CountedDeadline>
            ))}
          </ul>
        </section>
      ) : null}
      {lines.length ? (
        <section data-testid="results-checklist" data-kind={results.claimTypeId ?? ""} data-responding={results.responding ? "yes" : "no"} className={box}>
          <h3 className="font-bold text-[#10231f]">{headings.checklist}</h3>
          {saveError ? <p role="alert" data-testid="results-save-error" className="mt-1 text-sm text-red-800">{saveError}</p> : null}
          <WorkingNote working={savingElement !== null}>{RESULTS_ELEMENT_SAVING}</WorkingNote>
          {documents === null ? null : documents.length ? (
            <p data-testid="results-link-count" className="mt-1 text-sm text-[#24463d]">{RESULTS_ELEMENT_LINK_COUNT(linkedCount(lines, existing), lines.length)}</p>
          ) : (
            <p data-testid="results-no-documents" className="mt-1 text-sm text-[#24463d]">
              {RESULTS_ELEMENT_NO_DOCUMENTS}{" "}
              <Link data-testid="results-add-documents" href={documentsHref} className="font-semibold underline">{RESULTS_ELEMENT_ADD_DOCUMENTS}</Link>
            </p>
          )}
          {/* Separate grounds together under their line, then the items needed whichever ground is used (F2; claimGrounds.ts). */}
          {groundsGroups(results.claimTypeId, results.elements, (line) => line.elementId, results.responding).map((group) => (
            <div key={group.kind} data-testid={`results-elements-${group.kind}`}>
              {group.line ? <p data-testid="results-grounds-line" className="mt-3 text-sm font-semibold text-[#16302b]">{group.line}</p> : null}
              <ul className="mt-2 space-y-3">{group.items.map((line) => checklistItem(line, "results-element", CHECKLIST_BUTTONS, group.parts.includes(line)))}</ul>
            </div>
          ))}
          {/* The points the person being sued may raise (A4): the kind's own words, each with three buttons and documents. */}
          {/* Their own sentence denying they owe any of it, in their words, first (site owner, 24 Dec 2026, T2; scResults.ts raisedInOwnWords). */}
          {results.raise.length || results.raisedInOwnWords ? (
            <>
              <h4 data-testid="results-raise-heading" className="mt-4 text-sm font-semibold text-[#16302b]">{headings.considerations}</h4>
              {results.raisedInOwnWords ? (
                <p data-testid="results-raise-own-words" className="mt-2 text-sm text-[#16302b]">“{results.raisedInOwnWords.words}”{results.raisedInOwnWords.confirmed ? null : <span className="text-[#5b6b67]"> {storyNoteWithoutQuote({ quote: results.raisedInOwnWords.words })}</span>}</p>
              ) : null}
              <ul className="mt-2 space-y-3">{results.raise.map((line) => checklistItem(line, "results-raise", CHECKLIST_BUTTONS))}</ul>
            </>
          ) : null}
        </section>
      ) : null}
      {results.claimTypeId && (advice.kept.length || showsNoLawEntry({ kept: advice.kept.length, lawBelow, stepShown: Boolean(shownStepId) })) ? (
        // The entries of the checked law list the reading picked, each after its checks (lawAdvice.ts): their own words only.
        // "No entry for your situation yet" only when no law is shown for the case at all (lawAdvice.ts showsNoLawEntry): not
        // above "The law for this kind of claim" (full review of 3 Dec 2026, I), not under a step card quoting its rules (the
        // owner's live test of T5, 24 Dec 2026, item 3).
        <section data-testid="results-advice" className={box}>
          <h3 className="font-bold text-[#10231f]">{LAW_FOR_YOU.heading}</h3>
          {advice.kept.length ? (
            <ul className="mt-1 space-y-2">
              {advice.kept.map((line) => (
                <li key={line.id} data-testid="results-advice-line" data-id={line.id} className="text-sm">
                  <span className="font-semibold text-[#16302b]">{line.title}</span>
                  <span className="block text-[#24463d]"><TermsExplained text={line.says} court={RESULTS_COURT} /></span>
                  <span className="block text-xs text-[#4d675f]">
                    {LAW_FOR_YOU.source}{" "}
                    <a href={line.url} target="_blank" rel="noreferrer" className="underline">{line.sourceName}, {line.pinpoint}</a>
                    {line.reviewedOn ? ` (${LAW_FOR_YOU.checked} ${line.reviewedOn})` : ""}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p data-testid="results-advice-none" className="mt-1 text-sm text-[#24463d]">{LAW_FOR_YOU.none}</p>
          )}
        </section>
      ) : null}
      {lawBelow ? (
        // Folded on a phone (NarrowFold): long, and read rather than acted on.
        <NarrowFold testId="results-law" className={box} summary={<h3 className="inline">{headings.law}</h3>}>
          {results.notes.length ? (
            <>
              <h4 className="mt-3 text-sm font-semibold text-[#16302b]">{headings.notes}</h4>
              <ul className="mt-1 space-y-2">
                {results.notes.map((line) => <li key={line.key} data-testid="results-note" data-key={line.key} className="text-sm text-[#24463d]"><ReadMore text={line.text} sourceUrl={line.sourceUrl} court={RESULTS_COURT} testId="results-read-more" /></li>)}
              </ul>
            </>
          ) : null}
        </NarrowFold>
      ) : null}
      {/* No "What you can do next" buttons here: the Overview's own tabs and its one filled button do that (one filled button
          per screen, owner decision 3 of 21 Dec 2026). */}
      {results.sources.length ? (
        <NarrowFold testId="results-sources" className={box} summary={<h3 className="inline">{headings.sources}</h3>}>
          <ul className="mt-2 space-y-1">
            {/* A public link, or a decision by its citation: never a file path (scResults.ts sourcesOf). */}
            {results.sources.map((source) => (
              <li key={source.url ?? source.citation} data-testid="results-source" className="text-xs text-[#4d675f]">
                {source.url ? <SourceLink url={source.url} className="underline">{source.title ?? sourceLinkLabel(source.url)}</SourceLink> : RESULTS_DECISION_SOURCE(source.citation ?? "")}
                {/* A link: the day it was checked. A decision: the day its text was saved from the court's own site, or no
                    date when that is not recorded (never the quoting line's date; owner, 3 Dec 2026). */}
                {source.url ? (source.verifiedAt ? ` (${RESULTS_VERIFIED(source.verifiedAt)})` : "") : source.savedOn ? ` (${RESULTS_DECISION_SAVED(source.savedOn)})` : ""}
              </li>
            ))}
          </ul>
        </NarrowFold>
      ) : null}
    </div>
  );
}

/**
 * The evidence people often gather for the kind (moved from page 2 to the Overview, fix list of 22 Dec 2026, items 2 and
 * 3): general information, from the catalogue, the items that fit the story when the case holds a story fit.
 * data-story-fit: "fitted" when the case holds a fit for its kind and story, else "full" (every item, rule 3).
 */
export function EvidenceOftenGathered({ record, shownStepId = null }: { record: CaseFile | null; shownStepId?: string | null }) {
  const evidence = evidenceForRecord(record, {}, shownStepId);
  if (!evidence.length) return null;
  return (
    <section data-testid="evidence-guidance" data-story-fit={storyFitOf(record) ? "fitted" : "full"} className="rounded-2xl border border-[#d8e6df] bg-white p-4">
      <h3 className="font-bold text-[#10231f]">{EVIDENCE_HEADING}</h3>
      <p className="mt-1 text-xs text-[#4d675f]">{EVIDENCE_GENERAL}</p>
      <ul className="mt-3 space-y-2">
        {evidence.map((category) => (
          <li key={category.name} data-testid="evidence-category" className="text-sm">
            <span className="font-semibold text-[#16302b]">{category.name}</span>: {category.why}
            {category.examples.length ? <span className="block text-xs text-[#4d675f]">{category.examples.join(" · ")}</span> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * One checklist item's documents (Part 2.4): the ones the person linked, by name, and the link button (RESULTS_ELEMENT_LINK),
 * which lists the case's documents as checkboxes; Save writes the person's choice (recordLinkedDocuments). Layout only.
 */
function ElementDocuments({ linked, documents, editing, onOpen, onChoose, onSave, onCancel }: {
  linked: { id: string; name: string }[];
  documents: { id: string; name: string }[];
  editing: string[] | null;
  onOpen: () => void;
  onChoose: (chosen: string[]) => void;
  onSave: (chosen: string[]) => void;
  onCancel: () => void;
}) {
  return (
    <div data-testid="results-element-documents" className="mt-2 text-sm text-[#24463d]">
      {linked.length ? (
        <p data-testid="results-element-linked">{RESULTS_ELEMENT_LINKED} {linked.map((document) => document.name).join(", ")}</p>
      ) : null}
      {editing === null ? (
        <button type="button" data-testid="results-element-link" onClick={onOpen} className="mt-1 font-semibold text-[#2f7d67] underline">{RESULTS_ELEMENT_LINK}</button>
      ) : (
        <fieldset className="mt-2 rounded-xl border border-[#d8e6df] p-3">
          <legend className="px-1 font-semibold text-[#16302b]">{RESULTS_ELEMENT_LINK}</legend>
          {documents.map((document) => (
            <label key={document.id} className="flex items-center gap-2 py-0.5">
              <input type="checkbox" data-testid="results-element-link-option" checked={editing.includes(document.id)}
                onChange={(event) => onChoose(event.target.checked ? [...editing, document.id] : editing.filter((id) => id !== document.id))} />
              <span>{document.name}</span>
            </label>
          ))}
          <span className="mt-2 flex gap-2">
            <button type="button" data-testid="results-element-link-save" onClick={() => onSave(editing)} className="rounded-xl border border-[#2f7d67] bg-white text-[#2f7d67] px-4 py-1.5 font-semibold">{RESULTS_ELEMENT_LINK_SAVE}</button>
            <button type="button" onClick={onCancel} className="rounded-xl border border-[#2f7d67] px-4 py-1.5 font-semibold text-[#2f7d67]">{RESULTS_ELEMENT_LINK_CANCEL}</button>
          </span>
        </fieldset>
      )}
    </div>
  );
}
