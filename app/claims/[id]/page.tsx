import Link from "next/link";
import { SourceLink } from "@/app/_components/SourceLink";
import TermsExplained from "@/app/_components/TermsExplained";
import { notFound } from "next/navigation";

import {
  LIBRARY_COURT_LABELS,
  LIBRARY_MATTER_TYPES,
  defencesFor,
  libraryMatterType,
  remediesFor,
} from "../../../src/lib/content-library/claimLibrary";
import { assertApprovedUserContent } from "../../../src/lib/content-library/outputGuard";
import { groundsGroups } from "../../../src/lib/case-system/intake/claimGrounds";
import { GROUNDS_PART_OF } from "../../../src/lib/case-system/copy/flowCopy";
import { courtFitClaimType, defenceFitsCourt } from "../../../src/lib/case-system/intake/courtFitSources";
import { consumerOwnsPointAsPersonSuing } from "../../../src/lib/case-system/caseFile/estimateExceeded";
import { conditionFor } from "../../../src/lib/case-system/applicability/itemApplies";
import { sourceFitsCourt } from "../../../src/lib/content-library/sourceCourt";
import { publicSourceUrl } from "../../../src/lib/content-library/publicSourceUrl";

/**
 * One claim or matter type. Every sentence is the catalogue's own sourced
 * text, passed through the output guard; each part links its source.
 */

export function generateStaticParams() {
  return LIBRARY_MATTER_TYPES.map((entry) => ({ id: entry.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const entry = libraryMatterType((await params).id);
  return { title: entry ? `${entry.name} | CourtSimplified` : "Types of claims | CourtSimplified" };
}

function Source({ url }: { url?: string }) {
  const href = publicSourceUrl(url);
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs text-[#4d675f] underline">
      Source
    </a>
  );
}

export default async function ClaimTypePage({ params }: { params: Promise<{ id: string }> }) {
  const found = libraryMatterType((await params).id);
  if (!found) notFound();
  // Nothing from another court's source (courtFitSources.ts).
  const entry = courtFitClaimType(found);
  const ok = (text: string, where: string) => assertApprovedUserContent(text, `ClaimTypePage:${entry.id}:${where}`);
  const defences = defencesFor(entry).filter((concept) => defenceFitsCourt(concept, entry.courtArea));
  const remedies = remediesFor(entry);
  // A legal term in a line's text opens its glossary opening beside it, in this page's court (F7; owner, 17 Dec 2026).
  // The bold names stay plain, as on page 2.
  const court = entry.courtArea;
  // The consumer's own Consumer Protection Act s. 10 point, in a kind the consumer brings, is listed with what the person
  // bringing it shows, never under "For the person responding" (site owner, 1 Jan 2027, item B7; estimateExceeded.ts).
  const ownPoints = entry.defendantConsiderations.filter((item) => consumerOwnsPointAsPersonSuing(entry.id, conditionFor(entry.id, "consideration", item.id)));
  const responding = entry.defendantConsiderations.filter((item) => !ownPoints.includes(item));

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link href="/claims" className="text-sm font-semibold text-[#2f7d67] underline">
        All types of claims
      </Link>
      <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-[#2f7d67]">{LIBRARY_COURT_LABELS[entry.courtArea]}</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#10231f]">{entry.name}</h1>
      <p className="mt-3 text-base leading-7 text-[#4d675f]"><TermsExplained text={ok(entry.broughtBy, "broughtBy")} court={court} /></p>
      <p className="mt-3 rounded-2xl border border-[#d8e6df] bg-[#f8fcfa] p-4 text-sm leading-6 text-[#4d675f]">
        This page explains, in general, what situations like this involve. It does not say whether a particular case
        has these elements or how it would turn out; a licensed lawyer or paralegal can.
      </p>

      <section className="mt-8">
        <h2 className="text-2xl font-bold text-[#10231f]">What someone bringing this kind of claim generally has to show</h2>
        {/* Separate grounds together under their line, then the items needed whichever ground is used (F2; claimGrounds.ts). */}
        {groundsGroups(entry.id, entry.plaintiffElements, (element) => element.id, false).map((group, index, all) => (
          <div key={group.kind} data-testid={`kind-elements-${group.kind}`}>
            {group.line ? <p className="mt-4 text-sm font-semibold text-[#16302b]">{group.line}</p> : null}
            <ol start={all.slice(0, index).reduce((count, before) => count + before.items.length, 0) + 1} className="mt-4 space-y-4">
              {group.items.map((element) => (
                <li key={element.id} className={`rounded-2xl border border-[#d8e6df] bg-white p-5${group.parts.includes(element) ? " ml-6" : ""}`}>
                  {group.parts.includes(element) ? <p className="text-xs font-semibold text-[#2f7d67]">{GROUNDS_PART_OF}</p> : null}
                  <h3 className="font-bold text-[#10231f]">{ok(element.name, "element-name")}</h3>
                  {element.plainExplanation ? <p className="mt-2 text-sm leading-6 text-[#24463d]"><TermsExplained text={ok(element.plainExplanation, "element")} court={court} /></p> : null}
                  <Source url={element.sourceUrl} />
                  {element.evidenceCategories.length > 0 ? (
                    <details className="mt-3 text-sm text-[#4d675f]">
                      <summary className="cursor-pointer font-semibold text-[#1c473d]">Records that tend to matter</summary>
                      <ul className="mt-2 space-y-2">
                        {element.evidenceCategories.map((category) => (
                          <li key={category.name}>
                            <span className="font-semibold text-[#16302b]">{ok(category.name, "evidence")}</span>: <TermsExplained text={ok(category.why, "evidence")} court={court} />
                            <span className="block text-xs">For example: {category.examples.map((example) => ok(example, "evidence")).filter(Boolean).join("; ")}</span>
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : null}
                </li>
              ))}
            </ol>
          </div>
        ))}
        {ownPoints.length > 0 ? (
          <ol start={entry.plaintiffElements.length + 1} className="mt-4 space-y-4" data-testid="kind-own-points">
            {ownPoints.map((item) => (
              <li key={item.id} className="rounded-2xl border border-[#d8e6df] bg-white p-5 text-sm leading-6">
                <h3 className="font-bold text-[#10231f]">{ok(item.name, "defendant")}</h3>
                <p className="mt-1 text-[#24463d]"><TermsExplained text={ok(item.plainExplanation, "defendant")} court={court} /></p>
                <p className="mt-1 text-[#4d675f]"><TermsExplained text={ok(item.whenThisComesUp, "defendant")} court={court} /></p>
                <Source url={item.sourceUrl} />
              </li>
            ))}
          </ol>
        ) : null}
      </section>

      {responding.length > 0 ? (
        <section className="mt-8">
          <h2 className="text-2xl font-bold text-[#10231f]">For the person responding</h2>
          <ul className="mt-4 space-y-3" data-testid="kind-responding-points">
            {responding.map((item) => (
              <li key={item.id} className="rounded-2xl border border-[#d8e6df] bg-white p-5 text-sm leading-6">
                <h3 className="font-bold text-[#10231f]">{ok(item.name, "defendant")}</h3>
                <p className="mt-1 text-[#24463d]"><TermsExplained text={ok(item.plainExplanation, "defendant")} court={court} /></p>
                <p className="mt-1 text-[#4d675f]"><TermsExplained text={ok(item.whenThisComesUp, "defendant")} court={court} /></p>
                <Source url={item.sourceUrl} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {defences.length > 0 ? (
        <section className="mt-8">
          <h2 className="text-2xl font-bold text-[#10231f]">Defences that can come up</h2>
          <ul className="mt-4 space-y-3">
            {defences.map((concept) => (
              <li key={concept.id} className="rounded-2xl border border-[#d8e6df] bg-white p-5 text-sm leading-6">
                <h3 className="font-bold text-[#10231f]">{ok(concept.name, "defence")}</h3>
                <p className="mt-1 text-[#24463d]"><TermsExplained text={ok(concept.plainExplanation, "defence")} court={court} /></p>
                <Source url={concept.sourceUrl} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {remedies.length > 0 ? (
        <section className="mt-8">
          <h2 className="text-2xl font-bold text-[#10231f]">What the court can order</h2>
          <ul className="mt-4 space-y-3">
            {remedies.map((remedy) => (
              <li key={remedy.id} className="rounded-2xl border border-[#d8e6df] bg-white p-5 text-sm leading-6">
                <h3 className="font-bold text-[#10231f]">{remedy.title}</h3>
                <p className="mt-1 text-[#24463d]"><TermsExplained text={ok(remedy.plainExplanation, "remedy")} court={court} /></p>
                <Source url={remedy.citations[0]?.officialUrl} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {entry.proceduralNotes.length > 0 ? (
        <section className="mt-8">
          <h2 className="text-2xl font-bold text-[#10231f]">Procedure notes</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-[#24463d]">
            {entry.proceduralNotes.map((note, index) => (
              <li key={index}>
                <TermsExplained text={ok(note.note, "note")} court={court} /> <Source url={note.sourceUrl} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-10 rounded-2xl border border-[#d8e6df] bg-white p-5">
        <h2 className="text-lg font-bold text-[#10231f]">Sources</h2>
        <ul className="mt-3 space-y-2 text-sm text-[#4d675f]">
          {entry.citations.filter((citation) => sourceFitsCourt(citation.officialUrl, entry.courtArea)).map((citation) => (
            <li key={`${citation.sourceName}-${citation.pinpoint ?? ""}`}>
              <SourceLink url={citation.officialUrl} className="font-semibold underline">
                {citation.sourceName}
              </SourceLink>
              {citation.pinpoint ? `, ${citation.pinpoint}` : ""} (checked {citation.verifiedAt})
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
