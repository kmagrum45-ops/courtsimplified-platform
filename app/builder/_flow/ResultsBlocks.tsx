"use client";

/**
 * THE NEW SMALL CLAIMS RESULTS STEP'S CATALOGUE BLOCKS (site owner, 27 Nov 2026; block table rows D, E, L, F, W). Layout
 * only: what shows comes from results/scResults.ts (the record and the catalogue's conditions, no AI), in the catalogue's
 * own stored words. The next-step card above it (row A) is the stage map's (StageAnswerPanel), drawn by the builder page.
 */
import { useEffect, useState } from "react";
import { useFlowRecord } from "./useFlowRecord";
import { useStoryFitRead } from "./useStoryFit";
import { formatForPerson } from "../../../src/lib/case-system/dates";
import { authHeaders } from "../../cases/_components/CaseHomeContext";
import { COURT_DECISION_TYPE } from "../../../src/lib/case-workspace/courtDecision";
import { linkedCount, linkedNow, recordedNow, scResults, type ElementLine } from "../../../src/lib/case-system/results/scResults";
import { SourceLink } from "../../_components/SourceLink";
import { sourceLinkLabel } from "../../../src/lib/content-library/sourceLinkLabel";
import { documentLine, evidenceDocumentOfRow, evidenceRecordOf } from "../../../src/lib/case-system/evidence/evidenceRecord";
import { checkedAdvice } from "../../../src/lib/case-system/results/lawAdvice";
import { RESULTS_ACTIONS, RESULTS_DECISION_SAVED, RESULTS_DECISION_SOURCE, RESULTS_ELEMENT_ADD_DOCUMENTS, RESULTS_ELEMENT_DONT, RESULTS_ELEMENT_HAVE, RESULTS_ELEMENT_LINK, RESULTS_ELEMENT_LINK_CANCEL, RESULTS_ELEMENT_LINK_COUNT, RESULTS_ELEMENT_LINK_SAVE, RESULTS_ELEMENT_LINKED, RESULTS_ELEMENT_NO_DOCUMENTS, RESULTS_ELEMENT_UNSURE, RESULTS_HEADINGS, RESULTS_HEADINGS_RESPONDING, RESULTS_NO_KIND, RESULTS_VERIFIED } from "../../../src/lib/case-system/copy/flowCopy";
import { writeAnswer } from "../../_components/caseWrite";
import NarrowFold from "../../_components/NarrowFold";
import OwnClaimCard from "../../_components/OwnClaimCard";
import { ADD_ON_PAGE_ONE, LAW_FOR_YOU } from "../../../src/lib/case-system/copy/flowCopy";
import { pageOneHref } from "../../../src/lib/case-system/flow/pageAddress";
import { KIND_QUESTION } from "../../../src/lib/case-system/flow/storyAnswers";
import { groundsGroups } from "../../../src/lib/case-system/intake/claimGrounds";
import { GROUNDS_PART_OF } from "../../../src/lib/case-system/copy/flowCopy";
import { recordCannotProvide, recordDepthAnswer, recordLinkedDocuments, recordUnsure, withElements, type ElementStateMap } from "../../../src/lib/case-system/intake/depth/elementStateMap";
import TermsExplained from "@/app/_components/TermsExplained";
// Page 2's lines are the Small Claims results (scResults builds Small Claims kinds only): its terms are explained in that court's words (F7).
const RESULTS_COURT = "small-claims";

// One list of three on every checklist line: what the person will need to show and the points the person being sued may
// raise alike (round of 15 Dec 2026, A4 for the points; E10: "What you will need to show" gets RESULTS_ELEMENT_UNSURE too).
const CHECKLIST_BUTTONS = [[RESULTS_ELEMENT_HAVE, "have"], [RESULTS_ELEMENT_DONT, "dont"], [RESULTS_ELEMENT_UNSURE, "unsure"]] as const;

export function ResultsBlocks({ onCasePage, onCaseSection, shownStepId = null, city = "" }: {
  onCasePage: () => void;
  onCaseSection: (section: "documents" | "forms") => void;
  /** The step the card above shows (StageAnswerPanel): the own claim's card leaves out what it says. */
  shownStepId?: string | null;
  /** The person's city, as the card above is given it. */
  city?: string;
}) {
  const { record, recovery } = useFlowRecord();
  // Which of the kind's evidence examples and conditional items fit the story: asked once per case, story and kind, here
  // only (site owner, 14 Dec 2026, round 3.5; useStoryFit.ts). Until it answers, and with no answer, every item shows.
  useStoryFitRead(record, recovery);
  // The step the card above shows: an item about a step already behind the person is not drawn (round of 10 Dec 2026, 3.2).
  const results = scResults(record, undefined, undefined, shownStepId);
  // The law-list ids the reading picked, checked against the step the card above shows (site owner, 2 Dec 2026).
  const advice = checkedAdvice(record?.adviceIds ?? [], { stepId: shownStepId ?? "", responding: results.responding });
  // "I have this" / "I don't have this" on each item (Chrome on #580 (K)): saved in the case file's element map by the one
  // writer, read back from the saved case (scResults recorded), so a reload shows what was pressed. On both sides
  // (site owner, 30 Nov 2026): the person responding gets the same buttons on their side's list. The points the person
  // being sued may raise are checklist lines too. Each line has a third button, RESULTS_ELEMENT_UNSURE (round of 15 Dec 2026,
  // A4 for the points; E10 for what the person will need to show).
  const lines = [...results.elements, ...results.raise];
  const heldMap = () => withElements(((record?.elementStates ?? {}) as ElementStateMap), lines.map((line) => ({ id: line.elementId, name: line.name })));
  const record_ = (elementId: string, value: "have" | "dont" | "unsure") => {
    if (!recovery || !record) return;
    const held = heldMap();
    const args = { elementId, questionId: `attestation:${elementId}` };
    writeAnswer(recovery, "flow", "elementStates", value === "have" ? recordDepthAnswer(held, { ...args, answerText: "" }) : value === "unsure" ? recordUnsure(held, args) : recordCannotProvide(held, args));
  };
  // Page 1 of this case (the two pages): every "change" or "add" here opens it, with the case, never a step address alone.
  const at = { caseId: recovery?.getCaseId() ?? null, flowId: recovery?.flowId ?? null };
  // The person's uploaded documents, for linking to the items they show (round of 10 Dec 2026, Part 2.4): the case's own
  // list (GET /api/workspace/documents, the case and the person checked there), never a court decision they uploaded.
  // Null until it answers (or with no case): no link control is drawn from a guess.
  const [documents, setDocuments] = useState<{ id: string; name: string }[] | null>(null);
  const [linking, setLinking] = useState<{ elementId: string; chosen: string[] } | null>(null);
  const hasElements = lines.length > 0;
  useEffect(() => {
    if (!at.caseId || !hasElements) return;
    let live = true;
    void (async () => {
      const headers = await authHeaders().catch(() => null);
      if (!headers) return;
      const response = await fetch(`/api/workspace/documents?caseId=${encodeURIComponent(at.caseId!)}`, { headers }).catch(() => null);
      const payload = response?.ok ? ((await response.json().catch(() => null)) as { documents?: (Parameters<typeof evidenceDocumentOfRow>[0] & { user_type?: string | null })[] } | null) : null;
      if (!live || !payload?.documents) return;
      // Each document by what it is (its label, type, date and exhibit: the evidence record, evidenceRecord.ts), never its
      // file name (A4, as the drafts since A2).
      const rows = payload.documents.filter((row) => row.user_type !== COURT_DECISION_TYPE).map(evidenceDocumentOfRow);
      setDocuments(evidenceRecordOf(null, rows, formatForPerson).documents.map((doc) => ({ id: doc.id, name: documentLine(doc) })));
    })();
    return () => { live = false; };
  }, [at.caseId, hasElements]);
  const existing = new Set((documents ?? []).map((document) => document.id));
  // Until the documents answer, what was saved; after, a link-only "I have this" with every document gone is not shown.
  const shownRecorded = (line: (typeof results.elements)[number]) => (documents === null ? line.recorded : recordedNow(line, existing));
  const saveLinks = (elementId: string, documentIds: string[]) => {
    if (!recovery || !record) return;
    writeAnswer(recovery, "flow", "elementStates", recordLinkedDocuments(heldMap(), { elementId, documentIds }));
    setLinking(null);
  };
  const headings = results.responding ? { ...RESULTS_HEADINGS, ...RESULTS_HEADINGS_RESPONDING } : RESULTS_HEADINGS;
  const box = "rounded-2xl border border-[#d8e6df] bg-white p-4";
  // One checklist item: its name, its words, its buttons, and the documents the person linked to it.
  // `partOfAbove`: an item that is part of the ground drawn just above it (F2; owner, 18 Dec 2026).
  const checklistItem = (line: ElementLine, testId: string, buttons: readonly (readonly [string, "have" | "dont" | "unsure"])[], partOfAbove = false) => (
    <li key={line.key} data-testid={testId} data-key={line.key} data-element={line.elementId} className={partOfAbove ? "ml-4 border-l-2 border-[#d8e6df] pl-3 text-sm" : "text-sm"}>
      {partOfAbove ? <span data-testid="results-part-of-ground" className="block text-xs font-semibold text-[#2f7d67]">{GROUNDS_PART_OF}</span> : null}
      <span className="font-semibold text-[#16302b]">{line.name}</span>
      <span className="block text-[#24463d]"><TermsExplained text={line.text} court={RESULTS_COURT} /></span>
      <span className="mt-2 flex flex-wrap gap-2" role="group" aria-label={line.name}>
        {buttons.map(([words, value]) => (
          <button key={value} type="button" data-testid={`results-element-${value}`} aria-pressed={shownRecorded(line) === value} onClick={() => record_(line.elementId, value)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${shownRecorded(line) === value ? "bg-[#2f7d67] text-white" : "border border-[#2f7d67] bg-white text-[#2f7d67]"}`}>{words}</button>
        ))}
      </span>
      {documents?.length ? (
        <ElementDocuments
          linked={documents.filter((document) => linkedNow(line, existing).includes(document.id))}
          documents={documents}
          editing={linking?.elementId === line.elementId ? linking.chosen : null}
          onOpen={() => setLinking({ elementId: line.elementId, chosen: linkedNow(line, existing) })}
          onChoose={(chosen) => setLinking({ elementId: line.elementId, chosen })}
          onSave={(chosen) => saveLinks(line.elementId, chosen)}
          onCancel={() => setLinking(null)}
        />
      ) : null}
    </li>
  );
  const lawBelow = results.considerations.length > 0 || results.notes.length > 0;
  return (
    <div data-testid="sc-results-blocks" className="space-y-4">
      {!results.claimTypeId ? <p data-testid="results-no-kind" className="text-sm text-[#24463d]">{RESULTS_NO_KIND} <a data-testid="results-no-kind-add" href={pageOneHref(at, KIND_QUESTION)} className="font-semibold underline">{ADD_ON_PAGE_ONE}</a></p> : null}
      {/* A child did it (round of 10 Dec 2026, Part 3.6): the item the story puts first, under its own catalogue name. */}
      {results.leading.map((line) => (
        <section key={line.key} data-testid="results-leading" data-key={line.key} className={box}>
          <h3 className="font-bold text-[#10231f]">{line.name}</h3>
          <p className="mt-1 text-sm text-[#24463d]"><TermsExplained text={line.text} court={RESULTS_COURT} /></p>
        </section>
      ))}
      {/* The own claim's card (one card, drawn the same on the case page and the Forms page: app/_components/OwnClaimCard.tsx). */}
      <OwnClaimCard record={record} shownStepId={shownStepId} city={city} className={box} />
      {results.deadlines.length ? (
        <section data-testid="results-deadlines" className={box}>
          <h3 className="font-bold text-[#10231f]">{headings.deadlines}</h3>
          <ul className="mt-2 space-y-2">
            {results.deadlines.map((line) => (
              <li key={line.key} data-testid="results-deadline" data-key={line.key} className="text-sm text-[#16302b]"><TermsExplained text={line.name || line.text} court={RESULTS_COURT} /></li>
            ))}
          </ul>
        </section>
      ) : null}
      {lines.length ? (
        <section data-testid="results-checklist" data-kind={results.claimTypeId ?? ""} data-responding={results.responding ? "yes" : "no"} className={box}>
          <h3 className="font-bold text-[#10231f]">{headings.checklist}</h3>
          {documents === null ? null : documents.length ? (
            <p data-testid="results-link-count" className="mt-1 text-sm text-[#24463d]">{RESULTS_ELEMENT_LINK_COUNT(linkedCount(lines, existing), lines.length)}</p>
          ) : (
            <p data-testid="results-no-documents" className="mt-1 text-sm text-[#24463d]">
              {RESULTS_ELEMENT_NO_DOCUMENTS}{" "}
              <button type="button" data-testid="results-add-documents" onClick={() => onCaseSection("documents")} className="font-semibold underline">{RESULTS_ELEMENT_ADD_DOCUMENTS}</button>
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
          {results.raise.length ? (
            <>
              <h4 data-testid="results-raise-heading" className="mt-4 text-sm font-semibold text-[#16302b]">{headings.considerations}</h4>
              <ul className="mt-2 space-y-3">{results.raise.map((line) => checklistItem(line, "results-raise", CHECKLIST_BUTTONS))}</ul>
            </>
          ) : null}
        </section>
      ) : null}
      {results.claimTypeId && (advice.kept.length || !lawBelow) ? (
        // The entries of the checked law list the reading picked, each after its checks (lawAdvice.ts): their own words only.
        // "No entry for your situation yet" only when no law is shown below either (full review of 3 Dec 2026, I: it sat
        // right above a filled "The law for this kind of claim").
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
          {results.considerations.length ? (
            <>
              <h4 className="mt-2 text-sm font-semibold text-[#16302b]">{headings.considerations}</h4>
              <ul className="mt-1 space-y-2">
                {results.considerations.map((line) => (
                  <li key={line.key} data-testid="results-consideration" data-key={line.key} className="text-sm">
                    <span className="font-semibold text-[#16302b]">{line.name}</span>
                    <span className="block text-[#24463d]"><TermsExplained text={line.text} court={RESULTS_COURT} /></span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          {results.notes.length ? (
            <>
              <h4 className="mt-3 text-sm font-semibold text-[#16302b]">{headings.notes}</h4>
              <ul className="mt-1 space-y-2">
                {results.notes.map((line) => <li key={line.key} data-testid="results-note" data-key={line.key} className="text-sm text-[#24463d]"><TermsExplained text={line.text} court={RESULTS_COURT} /></li>)}
              </ul>
            </>
          ) : null}
        </NarrowFold>
      ) : null}
      <section data-testid="results-actions" className={box}>
        <h3 className="font-bold text-[#10231f]">{headings.next}</h3>
        <div className="mt-2 flex flex-wrap gap-3">
          <button type="button" data-testid="open-case-home" onClick={onCasePage} className="rounded-xl bg-[#2f7d67] px-5 py-3 text-sm font-semibold text-white">{RESULTS_ACTIONS.casePage}</button>
          <button type="button" onClick={() => onCaseSection("documents")} className="rounded-xl border border-[#2f7d67] bg-white px-5 py-3 text-sm font-semibold text-[#2f7d67]">{RESULTS_ACTIONS.documents}</button>
          <button type="button" onClick={() => onCaseSection("forms")} className="rounded-xl border border-[#2f7d67] bg-white px-5 py-3 text-sm font-semibold text-[#2f7d67]">{RESULTS_ACTIONS.forms}</button>
          <a href={pageOneHref(at)} data-testid="results-change-answers" className="rounded-xl border border-[#2f7d67] bg-white px-5 py-3 text-sm font-semibold text-[#2f7d67]">{RESULTS_ACTIONS.change}</a>
        </div>
      </section>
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
            <button type="button" data-testid="results-element-link-save" onClick={() => onSave(editing)} className="rounded-xl bg-[#2f7d67] px-4 py-1.5 font-semibold text-white">{RESULTS_ELEMENT_LINK_SAVE}</button>
            <button type="button" onClick={onCancel} className="rounded-xl border border-[#2f7d67] px-4 py-1.5 font-semibold text-[#2f7d67]">{RESULTS_ELEMENT_LINK_CANCEL}</button>
          </span>
        </fieldset>
      )}
    </div>
  );
}
