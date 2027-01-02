import type { CaseNotices } from "@/src/lib/content-library/nextStepPractical";
import TermsExplained from "./TermsExplained";
import { courtOfSource } from "@/src/lib/content-library/glossary/termExplanations";
import { officialFormFor } from "@/src/lib/content-library/forms/officialFormLink";
import type { ServedParties } from "../../src/lib/case-system/caseFile/otherParty";
import { CARD_TEXT, FEES_IF_CLAIMED_LABEL, SOURCE_SAVED_ON, feesAsOf, practicalFor, withoutDivorceApplication, withoutLines, type PlainLine, type PracticalCourt } from "@/src/lib/content-library/nextStepPractical";
import { feeLineParts, type Fee } from "@/src/lib/content-library/courtFees";
import { officialUrl, sourceName, type RuleCitation } from "@/src/lib/case-system/stage-map/citations";
import { formatForPerson } from "@/src/lib/case-system/dates";
import { FillFromCaseButton } from "./FillFromCase";

/**
 * The practical half of "Your next step": the form, what filing it costs,
 * where and how to file it, and how to serve it (master plan Phase 2,
 * 2026-10-08). Every line is a fixed fact from the rules, the fee regulations
 * or the ontario.ca filing pages, with its source, pinpoint and the date the
 * source was saved; the official words open underneath. Data and checks:
 * src/lib/content-library/nextStepPractical.ts, npm run test:next-step-practical.
 */

/** One quoted rule's source line: its name and pinpoint as a link, the day it was checked, its words underneath. */
/** `open`: the rule's words shown unfolded (page 1's court office question quotes r. 6.01 (1) under its plain line; Part 4.6). */
export function Source({ cite, open = false }: { cite: RuleCitation; open?: boolean }) {
  const saved = SOURCE_SAVED_ON[cite.sourceId];
  return (
    <details open={open} className="mt-1 text-xs leading-5 text-[#4d675f]">
      <summary className="cursor-pointer">
        <a href={officialUrl(cite)} target="_blank" rel="noreferrer" className="underline">
          {sourceName(cite)}
        </a>
        , {cite.pinpoint}
        {saved ? ` · checked ${saved}` : ""}
      </summary>
      <p className="mt-1 italic">
        <TermsExplained text={cite.quote} court={courtOfSource(cite.sourceId)} quoted />
      </p>
    </details>
  );
}

/**
 * One fee as a line (courtFees.ts feeLineParts, the one owner): its label, its amount, its source, and a coming change
 * ("From Friday, January 1, 2027: $117.") with its own source.
 */
export function FeeLine({ fee }: { fee: Fee }) {
  const line = feeLineParts(fee);
  return (
    <>
      {line.label}<span className="font-semibold">{line.amount}</span>{line.end}
      <Source cite={fee.cite} />
      {line.change && fee.changes ? (
        <span data-testid="next-step-fee-change" data-fee-from={fee.changes.on}>
          {" "}
          {line.change}
          <Source cite={fee.changes.cite} />
        </span>
      ) : null}
    </>
  );
}

function Line({ line, court }: { line: PlainLine; court: string }) {
  return (
    <li>
      <TermsExplained text={line.say} court={court} />
      <Source cite={line.cite} />
    </li>
  );
}

/** One form of a step: its number and official title, the official files, the rule's condition and, on a case page, "Fill in Form N
 *  from my case". The one row every step's forms are drawn with: the step card here and the Forms tab's steps in order. */
export type StepForm = NonNullable<ReturnType<typeof practicalFor>>["forms"][number];
export function StepFormRow({ form, marks }: { form: StepForm; marks: Record<string, string | undefined> }) {
  const official = officialFormFor(form.court, form.number);
  return (
    <li {...marks} data-form={form.number}>
      <span className="font-semibold">Form {form.number}</span>
      {official ? ` — ${official.title}` : ""}
      {official?.pdf ? (
        <a href={official.pdf} target="_blank" rel="noreferrer" className="ml-2 font-semibold text-[#2f7d67] underline">
          PDF
        </a>
      ) : null}
      {official?.docx ? (
        <a href={official.docx} target="_blank" rel="noreferrer" className="ml-2 font-semibold text-[#2f7d67] underline">
          Word
        </a>
      ) : null}
      {form.note ? (
        // The rule's condition for this form, beside it (Form 13 on a
        // responding step, r. 13 (1) (b); legal review 2026-10-14).
        <span data-testid="next-step-form-note" className="block text-[#4d675f]">
          {form.note.say}
          <Source cite={form.note.cite} />
        </span>
      ) : null}
      {/* On a case page, the form filled from the case (FillFromCase.tsx; Part 4.2): nothing on the builder, nothing without a map. */}
      <FillFromCaseButton court={form.court} number={form.number} />
    </li>
  );
}

export default function NextStepPractical({
  stepId,
  court,
  city = "",
  responding = false,
  story = "",
  noticeStepId = "",
  notices = null,
  deadline = "",
  serveBy = "",
  divisionalOnly = false,
  today = "",
  timeRanOut = false,
  notMarried = false,
  sideKnown = false,
  leaveOut = [],
  courtCity = "",
  courtCityBelongs = false,
  courtCityWillFile = false,
  otherStep = false,
  served = null,
}: {
  /** Who the papers are served on (caseFile/otherParty.ts servedPartiesOf; Part 3.3): the service lines follow it. Not given: every line. */
  served?: ServedParties | null;
  /** This card shows another, optional step beside the person's own (the own-claim card on page 2): its forms and fees are not
   *  the case's form and fee, so they are marked data-other-step, never data-fact (fix/own-claim-card-tags). */
  otherStep?: boolean;
  /** The court city is where the claim belongs (filed in the wrong place), not where it was filed. */
  courtCityBelongs?: boolean;
  /** Small Claims: nothing filed yet and the person is bringing the case (courtCity.ts stepOfficeOf willFile): "You will file your claim in". */
  courtCityWillFile?: boolean;
  /** Small Claims: the city of the court office the claim is filed at (caseFile/courtCity.ts), "" when not known (finding 5). */
  courtCity?: string;
  /** What another card on the same page already shows (practicalKeys): left out here, so nothing is said twice. */
  leaveOut?: readonly string[];
  /** The person's side is known from their own answer: an either-side step leaves out the other side's own form (onlyFor). */
  sideKnown?: boolean;
  /** The person recorded that they were never married to the other person: Form 8A is not listed (B4). */
  notMarried?: boolean;
  stepId: string;
  court: string;
  city?: string;
  responding?: boolean;
  /** The person's own words, used only for the service lines about whom the papers go to (linesAbout). */
  story?: string;
  /** The written-notice step the case's facts point to (a municipal one keeps the municipal service line). */
  noticeStepId?: string;
  /** The notices the case file's checked facts give (nextStepPractical.ts noticesOfFacts): the step's notice rules follow them. */
  notices?: CaseNotices | null;
  /** The step's counted last day and Ontario's today: a deadline too close to file online, and mail timing (walkthrough run 38525903567, SD). */
  deadline?: string;
  /** The person's own serving deadline, for the mail timing (personDeadlineOf). */
  serveBy?: string;
  /** The filing deadline is an appeal step the guide covers only in the Divisional Court. */
  divisionalOnly?: boolean;
  today?: string;
  /** The step's own counted time has passed (whenTimeRunsOut): forms that can only be used inside that time are not listed. */
  timeRanOut?: boolean;
}) {
  if (court !== "small-claims" && court !== "civil" && court !== "family") return null;
  // The same not-married view the next-step panel shows (nextStepPractical.ts withoutDivorceApplication).
  const read = withoutDivorceApplication(practicalFor(stepId, court as PracticalCourt, city, responding, story, noticeStepId, { deadline, serveBy, today, divisionalOnly, notMarried, sideKnown, courtCity, timeRanOut, served, notices }), notMarried);
  if (!read) return null;
  // What only fits while the time to defend runs (Form 18B and its fee) is left out inside practicalFor, the one owner (timeRanOut).
  const view = withoutLines(read, leaveOut);
  // The case's own form and fee carry data-fact; another step's carry data-other-step (otherStep above).
  // "fee-other": a fee only some people pay, folded under "Other fees" (F5); not the step's own fee, so the checks that read
  // data-fact="fee" (the case page against the Case file, the agreement between pages) never count it as one.
  const mark = (fact: "form" | "fee" | "fee-other") => (otherStep ? { "data-other-step": fact } : { "data-fact": fact });
  return (
    <div data-testid="next-step-practical" className="mt-3 space-y-3 text-sm leading-6 text-[#16302b]">
      {view.forms.length > 0 ? (
        <div data-testid="next-step-forms">
          <p className="font-semibold">The form{view.forms.length > 1 ? "s" : ""}</p>
          <ul className="mt-1 space-y-1">
            {view.forms.map((form) => <StepFormRow key={`${form.court}-${form.number}`} form={form} marks={mark("form")} />)}
          </ul>
          {view.formsIfClaimed.length > 0 ? (
            // Forms a rule needs only with a claim the person's words do not
            // name (2026-10-13: a parenting-only respondent was shown the
            // support financial statement as his form). Folded, with the rule.
            <details data-testid="next-step-forms-if-claimed" className="mt-2">
              <summary className="cursor-pointer font-semibold text-[#2f7d67]">
                {CARD_TEXT.formsIfClaimed} ({view.formsIfClaimed.length})
              </summary>
              <ul className="mt-1 space-y-1">
                {view.formsIfClaimed.map((form) => {
                  const official = officialFormFor(form.court, form.number);
                  return (
                    <li key={`${form.court}-${form.number}`} {...mark("form")} data-form={form.number} data-only-if-claimed="yes">
                      <span className="font-semibold">Form {form.number}</span>
                      {official ? ` — ${official.title}` : ""}
                      {official?.pdf ? (
                        <a href={official.pdf} target="_blank" rel="noreferrer" className="ml-2 font-semibold text-[#2f7d67] underline">
                          PDF
                        </a>
                      ) : null}
                      <span className="block text-[#4d675f]">{form.when.say}</span>
                      <Source cite={form.when.cite} />
                    </li>
                  );
                })}
              </ul>
            </details>
          ) : null}
          <p className="text-xs text-[#4d675f]">{CARD_TEXT.formsSource}</p>
        </div>
      ) : null}

      {/* A step with no fee of its own says so (2026-10-13: a motion to change
          showed no "What it costs" at all, because only a fee opened it). */}
      {view.fees.length > 0 || view.feeNotes.length > 0 ? (
        <div data-testid="next-step-fee">
          <p className="font-semibold">{CARD_TEXT.costs}</p>
          <ul className="mt-1 space-y-1">
            {view.feeNotesFirst ? view.feeNotes.map((line) => <Line court={court} key={line.cite.pinpoint + line.say} line={line} />) : null}
            {view.fees.map((fee) => (
              <li key={fee.id} {...mark("fee")} data-fee={fee.id}>
                <FeeLine fee={fee} />
              </li>
            ))}
            {view.feeNotesFirst ? null : view.feeNotes.map((line) => <Line court={court} key={line.cite.pinpoint + line.say} line={line} />)}
            {view.feeWaiver ? <Line court={court} line={view.feeWaiver} /> : null}
          </ul>
          {/* A fee only some people pay, folded under the step's own fees (round of 15 Dec 2026, F5: the $228). */}
          {view.otherFees.length > 0 ? (
            <details className="mt-1" data-testid="next-step-other-fees">
              <summary className="cursor-pointer text-sm text-[#2f7d67] underline">{CARD_TEXT.otherFees}</summary>
              <ul className="mt-1 space-y-1">
                {view.otherFees.map((fee) => (
                  <li key={fee.id} {...mark("fee-other")} data-fee={fee.id}>
                    <FeeLine fee={fee} />
                  </li>
                ))}
              </ul>
            </details>
          ) : null}
          {/* The date the fees were checked against the fee regulation (owner, 2 Dec 2026: fees change from January 1, 2027). */}
          {(() => {
            const asOf = feesAsOf([...view.fees, ...view.otherFees, ...(view.feesIfClaimed?.fees ?? [])]);
            return asOf && view.fees.length + (view.feesIfClaimed?.fees.length ?? 0) > 0 ? <p data-testid="next-step-fees-as-of" className="mt-1 text-xs text-[#4d675f]">{CARD_TEXT.feesAsOf.replace("{date}", formatForPerson(asOf))}</p> : null;
          })()}
          {view.feesIfClaimed ? (
            // Parenting-only words: the no-fee rule above leads, and the
            // amounts wait under their condition (walkthrough run 38525903567, FR).
            <details data-testid="next-step-fees-if-claimed" className="mt-2">
              <summary className="cursor-pointer font-semibold text-[#2f7d67]">{FEES_IF_CLAIMED_LABEL}</summary>
              <ul className="mt-1 space-y-1">
                {view.feesIfClaimed.fees.map((fee) => (
                  <li key={fee.id} {...mark("fee")} data-fee={fee.id} data-only-if-claimed="yes">
                    <FeeLine fee={fee} />
                  </li>
                ))}
                {view.feesIfClaimed.notes.map((line) => (
                  <Line court={court} key={line.cite.pinpoint + line.say} line={line} />
                ))}
                {view.feesIfClaimed.waiver ? <Line court={court} line={view.feesIfClaimed.waiver} /> : null}
              </ul>
            </details>
          ) : null}
        </div>
      ) : null}

      {view.filing.length > 0 ? (
        <div data-testid="next-step-filing">
          <p className="font-semibold">Where and how to file</p>
          <ul className="mt-1 space-y-1">
            {view.filing.map((line) => (
              <Line court={court} key={line.say} line={line} />
            ))}
            {view.courtOffices?.place.map((line) => (
              <Line court={court} key={line.say} line={line} />
            ))}
          </ul>
          {view.courtOffices && view.courtOffices.offices.length > 0 ? (
            // The court offices in the person's city (2026-10-13: two family
            // cases were never told where their court is; 2026-10-14: the
            // same was true for Small Claims and civil, where the
            // courthouse data was already there -- see nextStepPractical.ts,
            // civilCourtOfficesFor).
            <div data-testid="next-step-court-office" className="mt-2">
              {court === "small-claims" ? (
                <p>{(courtCityBelongs ? CARD_TEXT.officeBelongsIn : courtCityWillFile ? CARD_TEXT.officeWillFile : CARD_TEXT.officeFiledAt).replace("{city}", view.courtOffices.city)}</p>
              ) : (
                <p>
                  If your case is in {view.courtOffices.city}, the {court === "family" ? "family" : "civil"}{" "}
                  court office{view.courtOffices.offices.length > 1 ? "s" : ""} there {view.courtOffices.offices.length > 1 ? "are" : "is"}:
                </p>
              )}
              <ul className="mt-1 space-y-1">
                {view.courtOffices.offices.map((office) => (
                  <li key={office.name}>
                    <a href={office.url} target="_blank" rel="noreferrer" className="font-semibold underline">
                      {office.name}
                    </a>{" "}
                    ({office.court}){office.address.length ? `, ${office.address.join(", ")}` : ""}
                    {office.emails.length ? <span className="block text-xs text-[#4d675f]">{office.emails.join(" · ")}</span> : null}
                  </li>
                ))}
              </ul>
              <p className="text-xs text-[#4d675f]">
                From the courts&apos; own location pages, read {view.courtOffices.source.readOn}. {CARD_TEXT.officesSource}{" "}
                <a href={`/courthouses?court=${court}`} className="underline">
                  All courthouses
                </a>
              </p>
              {court === "small-claims" && courtCityBelongs && !responding ? <p data-testid="next-step-office-ask-to-move" className="mt-1">{CARD_TEXT.officeAskHowToMove}</p> : null}
            </div>
          ) : court === "small-claims" && view.courtOffices?.claimExists ? (
            // The claim's court office is not recorded: no city's offices are listed as the person's (finding 5).
            <p data-testid="next-step-court-office-unknown" className="mt-2">
              {CARD_TEXT.officeNotKnown}{" "}
              <a href="/courthouses?court=small-claims" className="underline">
                All courthouses
              </a>
            </p>
          ) : null}
        </div>
      ) : null}

      {view.garnishee ? (
        // An employer named only vaguely (walkthrough run 38525903567, SJ):
        // what the rules say about naming the garnishee, and the examination
        // that is their way to find out more. Options the rules give, side by side.
        <div data-testid="next-step-garnishee">
          <p className="font-semibold">Naming the employer</p>
          <p className="mt-1">
            You wrote: “{view.garnishee.quote}” {CARD_TEXT.garnisheeChoice}
          </p>
          <ul className="mt-1 space-y-1">
            {view.garnishee.lines.map((line) => (
              <Line court={court} key={line.say} line={line} />
            ))}
          </ul>
        </div>
      ) : null}

      {view.serving.length > 0 ? (
        <div data-testid="next-step-service">
          <p className="font-semibold">{view.servingHeading}</p>
          <ul className="mt-1 space-y-1">
            {view.serving.map((line) => (
              <Line court={court} key={line.say} line={line} />
            ))}
          </ul>
        </div>
      ) : null}

      {view.noticeHow.length > 0 ? (
        // What the notice must say and who gets it (2026-10-13, walkthrough:
        // a Toronto sidewalk fall had no help writing the notice to the City).
        <div data-testid="next-step-notice-how">
          <p className="font-semibold">How to give the notice</p>
          <ul className="mt-1 space-y-1">
            {view.noticeHow.map((line) => (
              <Line court={court} key={line.say} line={line} />
            ))}
          </ul>
        </div>
      ) : null}

      {view.also.length > 0 ? (
        <div data-testid="next-step-also">
          <p className="font-semibold">The rule for this step</p>
          <ul className="mt-1 space-y-1">
            {view.also.map((rule) => (
              <li key={rule.pinpoint}>
                <span className="italic">
                  <TermsExplained text={rule.quote} court={courtOfSource(rule.sourceId)} quoted />
                </span>
                <span className="block text-xs text-[#4d675f]">
                  <a href={officialUrl(rule)} target="_blank" rel="noreferrer" className="underline">
                    {sourceName(rule)}
                  </a>
                  , {rule.pinpoint}
                  {SOURCE_SAVED_ON[rule.sourceId] ? ` · checked ${SOURCE_SAVED_ON[rule.sourceId]}` : ""}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {view.afterNotice.length > 0 ? (
        // After the notice, never before it: the form that starts the court
        // case, and its fee (walkthrough run 38500825561, SW: the notice card
        // never named the later claim form).
        <div data-testid="next-step-after-notice">
          <p className="font-semibold">Then, starting the court case</p>
          <ul className="mt-1 space-y-1">
            {view.afterNotice.map((line) => (
              <Line court={court} key={line.say} line={line} />
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
