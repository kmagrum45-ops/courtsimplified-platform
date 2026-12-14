"use client";

/**
 * THE NEW SMALL CLAIMS RESULTS STEP'S CATALOGUE BLOCKS (site owner, 27 Nov 2026; block table rows D, E, L, F, W). Layout
 * only: what shows comes from results/scResults.ts (the record and the catalogue's conditions, no AI), in the catalogue's
 * own stored words. The next-step card above it (row A) is the stage map's (StageAnswerPanel), drawn by the builder page.
 */
import { useEffect, useState } from "react";
import { useFlowRecord } from "./useFlowRecord";
import { useStoryFitRead } from "./useStoryFit";
import { authHeaders } from "../../cases/_components/CaseHomeContext";
import { COURT_DECISION_TYPE } from "../../../src/lib/case-workspace/courtDecision";
import { courtCityOf } from "@/src/lib/case-system/caseFile/courtCity";
import { linkedCount, linkedNow, recordedNow, scResults } from "../../../src/lib/case-system/results/scResults";
import { checkedAdvice } from "../../../src/lib/case-system/results/lawAdvice";
import { RESULTS_ACTIONS, RESULTS_DECISION_SAVED, RESULTS_DECISION_SOURCE, RESULTS_ELEMENT_ADD_DOCUMENTS, RESULTS_ELEMENT_DONT, RESULTS_ELEMENT_HAVE, RESULTS_ELEMENT_LINK, RESULTS_ELEMENT_LINK_CANCEL, RESULTS_ELEMENT_LINK_COUNT, RESULTS_ELEMENT_LINK_SAVE, RESULTS_ELEMENT_LINKED, RESULTS_ELEMENT_NO_DOCUMENTS, RESULTS_HEADINGS, RESULTS_HEADINGS_RESPONDING, RESULTS_NO_KIND, RESULTS_VERIFIED } from "../../../src/lib/case-system/copy/flowCopy";
import { writeAnswer } from "../../_components/caseWrite";
import NextStepPractical, { Source } from "../../_components/NextStepPractical";
import NarrowFold from "../../_components/NarrowFold";
import { ownClaimStep } from "../../../src/lib/case-system/results/ownClaimStep";
import { todayInOntario } from "../../../src/lib/case-system/dates";
import { ADD_ON_PAGE_ONE, LAW_FOR_YOU, OWN_CLAIM_ANSWER_FEE, OWN_CLAIM_CARD_HEADING, OWN_CLAIM_CHECK_WITH_COURT, OWN_CLAIM_DEADLINE_PASSED } from "../../../src/lib/case-system/copy/flowCopy";
import { pageOneHref } from "../../../src/lib/case-system/flow/pageAddress";
import { KIND_QUESTION } from "../../../src/lib/case-system/flow/storyAnswers";
import { recordCannotProvide, recordDepthAnswer, recordLinkedDocuments, withElements, type ElementStateMap } from "../../../src/lib/case-system/intake/depth/elementStateMap";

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
  // The person being sued's own claim, after their yes on the Forms step (site owner, 1 Dec 2026): its step, from the map.
  const ownClaim = ownClaimStep(record, todayInOntario(), shownStepId, city);
  // "I have this" / "I don't have this" on each item (Chrome on #580 (K)): saved in the case file's element map by the one
  // writer, read back from the saved case (scResults recorded), so a reload shows what was pressed. On both sides
  // (site owner, 30 Nov 2026): the person responding gets the same two buttons on their side's list.
  const record_ = (elementId: string, have: boolean) => {
    if (!recovery || !record) return;
    const held = withElements((record.elementStates ?? {}) as ElementStateMap, results.elements.map((line) => ({ id: line.elementId, name: line.name })));
    const args = { elementId, questionId: `attestation:${elementId}` };
    writeAnswer(recovery, "flow", "elementStates", have ? recordDepthAnswer(held, { ...args, answerText: "" }) : recordCannotProvide(held, args));
  };
  // Page 1 of this case (the two pages): every "change" or "add" here opens it, with the case, never a step address alone.
  const at = { caseId: recovery?.getCaseId() ?? null, flowId: recovery?.flowId ?? null };
  // The person's uploaded documents, for linking to the items they show (round of 10 Dec 2026, Part 2.4): the case's own
  // list (GET /api/workspace/documents, the case and the person checked there), never a court decision they uploaded.
  // Null until it answers (or with no case): no link control is drawn from a guess.
  const [documents, setDocuments] = useState<{ id: string; name: string }[] | null>(null);
  const [linking, setLinking] = useState<{ elementId: string; chosen: string[] } | null>(null);
  const hasElements = results.elements.length > 0;
  useEffect(() => {
    if (!at.caseId || !hasElements) return;
    let live = true;
    void (async () => {
      const headers = await authHeaders().catch(() => null);
      if (!headers) return;
      const response = await fetch(`/api/workspace/documents?caseId=${encodeURIComponent(at.caseId!)}`, { headers }).catch(() => null);
      const payload = response?.ok ? ((await response.json().catch(() => null)) as { documents?: { id: string; original_name?: string; user_label?: string | null; user_type?: string | null }[] } | null) : null;
      if (!live || !payload?.documents) return;
      setDocuments(payload.documents.filter((row) => row.user_type !== COURT_DECISION_TYPE).map((row) => ({ id: row.id, name: row.user_label || row.original_name || "" })));
    })();
    return () => { live = false; };
  }, [at.caseId, hasElements]);
  const existing = new Set((documents ?? []).map((document) => document.id));
  // Until the documents answer, what was saved; after, a link-only "I have this" with every document gone is not shown.
  const shownRecorded = (line: (typeof results.elements)[number]) => (documents === null ? line.recorded : recordedNow(line, existing));
  const saveLinks = (elementId: string, documentIds: string[]) => {
    if (!recovery || !record) return;
    const held = withElements((record.elementStates ?? {}) as ElementStateMap, results.elements.map((line) => ({ id: line.elementId, name: line.name })));
    writeAnswer(recovery, "flow", "elementStates", recordLinkedDocuments(held, { elementId, documentIds }));
    setLinking(null);
  };
  const headings = results.responding ? { ...RESULTS_HEADINGS, ...RESULTS_HEADINGS_RESPONDING } : RESULTS_HEADINGS;
  const box = "rounded-2xl border border-[#d8e6df] bg-white p-4";
  const lawBelow = results.considerations.length > 0 || results.notes.length > 0;
  return (
    <div data-testid="sc-results-blocks" className="space-y-4">
      {!results.claimTypeId ? <p data-testid="results-no-kind" className="text-sm text-[#24463d]">{RESULTS_NO_KIND} <a data-testid="results-no-kind-add" href={pageOneHref(at, KIND_QUESTION)} className="font-semibold underline">{ADD_ON_PAGE_ONE}</a></p> : null}
      {/* A child did it (round of 10 Dec 2026, Part 3.6): the item the story puts first, under its own catalogue name. */}
      {results.leading.map((line) => (
        <section key={line.key} data-testid="results-leading" data-key={line.key} className={box}>
          <h3 className="font-bold text-[#10231f]">{line.name}</h3>
          <p className="mt-1 text-sm text-[#24463d]">{line.text}</p>
        </section>
      ))}
      {ownClaim ? (
        <section data-testid="results-own-claim" data-step={ownClaim.stepId} className={box}>
          <h3 className="font-bold text-[#10231f]">{OWN_CLAIM_CARD_HEADING}</h3>
          <p data-testid="own-claim-deadline" data-date={ownClaim.deadline.date ?? ""} className="mt-2 text-sm text-[#16302b]">{ownClaim.deadline.words}</p>
          {ownClaim.deadline.leave ? <p data-testid="own-claim-leave" className="mt-1 text-sm text-[#8a4b12]">{OWN_CLAIM_DEADLINE_PASSED} {ownClaim.deadline.leave}</p> : null}
          <Source cite={ownClaim.deadline.rule} />
          {ownClaim.answerFee ? (
            // What the plaintiff pays to answer the person's own claim: another step's fee, not the case's (fix/own-claim-card-tags).
            <div data-testid="own-claim-answer-fee" data-other-step="fee" data-fee="sc-defence" className="mt-2 text-sm text-[#16302b]">
              {OWN_CLAIM_ANSWER_FEE.replace("{form}", ownClaim.answerFee.form)}: ${ownClaim.answerFee.fee.amount}
              <Source cite={ownClaim.answerFee.rule} />
              <Source cite={ownClaim.answerFee.fee.cite} />
            </div>
          ) : null}
          <p data-testid="own-claim-check-with-court" className="mt-1 text-sm text-[#16302b]">{OWN_CLAIM_CHECK_WITH_COURT}</p>
          {/* The form, its fee and how to serve it: the stage's own practical card (nextStepPractical.ts), the same as every step's. */}
          <NextStepPractical stepId={ownClaim.stepId} court="small-claims" city={city} courtCity={courtCityOf(record)} responding sideKnown leaveOut={ownClaim.leaveOut} otherStep />
        </section>
      ) : null}
      {results.deadlines.length ? (
        <section data-testid="results-deadlines" className={box}>
          <h3 className="font-bold text-[#10231f]">{headings.deadlines}</h3>
          <ul className="mt-2 space-y-2">
            {results.deadlines.map((line) => (
              <li key={line.key} data-testid="results-deadline" data-key={line.key} className="text-sm text-[#16302b]">{line.name || line.text}</li>
            ))}
          </ul>
        </section>
      ) : null}
      {results.elements.length ? (
        <section data-testid="results-checklist" className={box}>
          <h3 className="font-bold text-[#10231f]">{headings.checklist}</h3>
          {documents === null ? null : documents.length ? (
            <p data-testid="results-link-count" className="mt-1 text-sm text-[#24463d]">{RESULTS_ELEMENT_LINK_COUNT(linkedCount(results.elements, existing), results.elements.length)}</p>
          ) : (
            <p data-testid="results-no-documents" className="mt-1 text-sm text-[#24463d]">
              {RESULTS_ELEMENT_NO_DOCUMENTS}{" "}
              <button type="button" data-testid="results-add-documents" onClick={() => onCaseSection("documents")} className="font-semibold underline">{RESULTS_ELEMENT_ADD_DOCUMENTS}</button>
            </p>
          )}
          <ul className="mt-2 space-y-3">
            {results.elements.map((line) => (
              <li key={line.key} data-testid="results-element" data-key={line.key} className="text-sm">
                <span className="font-semibold text-[#16302b]">{line.name}</span>
                <span className="block text-[#24463d]">{line.text}</span>
                <span className="mt-2 flex flex-wrap gap-2" role="group" aria-label={line.name}>
                  {([[true, RESULTS_ELEMENT_HAVE, "have"], [false, RESULTS_ELEMENT_DONT, "dont"]] as const).map(([have, words, value]) => (
                    <button key={value} type="button" data-testid={`results-element-${value}`} aria-pressed={shownRecorded(line) === value} onClick={() => record_(line.elementId, have)}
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
            ))}
          </ul>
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
                  <span className="block text-[#24463d]">{line.says}</span>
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
                    <span className="block text-[#24463d]">{line.text}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          {results.notes.length ? (
            <>
              <h4 className="mt-3 text-sm font-semibold text-[#16302b]">{headings.notes}</h4>
              <ul className="mt-1 space-y-2">
                {results.notes.map((line) => <li key={line.key} data-testid="results-note" data-key={line.key} className="text-sm text-[#24463d]">{line.text}</li>)}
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
                {source.url ? <a href={source.url} target="_blank" rel="noreferrer" className="underline">{source.url}</a> : RESULTS_DECISION_SOURCE(source.citation ?? "")}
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
