"use client";

/**
 * "WHAT WE HAVE SO FAR" (Jason, 2026-10-24): the case file, one line per fact the person
 * has answered or said "not sure" to, each with where it came from and a Change link.
 * A fact they were not sure of is never asked again (site owner, 31 Oct): it shows the quiet line
 * "Not answered yet: add it when you know" (askCopy.ts NOT_KNOWN_YET), with "Add it".
 *
 * Restates the person's own answers; states no law.
 */
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { formatForPerson } from "@/src/lib/case-system/dates";
import { askedBesidesMoneyOf, moneyFoldsOf } from "@/src/lib/case-system/caseFile/moneyOnce";
import { amountBreakdownOf, AMOUNT_AGAINST_LABEL, amountWordsOf, claimsOf } from "@/src/lib/case-system/caseFile/amounts";
import { factLabel } from "@/src/lib/case-system/copy/factLabels";
import { dateSlotOf } from "@/src/lib/case-system/caseFile/dateSlots";
import { claimKindOf, conferenceKind, courtDateIsConference, isUnsureAnswer, slotText, type CaseFile, type SlotFact } from "@/src/lib/case-system/caseFile/caseFile";
import { OTHER_PARTY_LABEL, otherPartyOf } from "../../../src/lib/case-system/caseFile/otherParty";
import { sideLabelOf, sideWordOf } from "@/src/lib/case-system/caseFile/side";
import { factStatus } from "@/src/lib/case-system/caseFile/factStatus";
import { stepWordsWithoutDates } from "@/src/lib/case-system/stage-map/timeRanOut";
import { findStage } from "@/src/lib/case-system/stage-map/stageMap";
import { inWords, optionWords } from "@/src/lib/case-system/copy/rawKeys";
import { caseFileKindWords, heldExtraLines, listedSlotFacts, storyLines } from "@/src/lib/case-system/caseFile/storyLines";
import { ADD_IT_LATER } from "@/src/lib/case-system/copy/askCopy";
import { NOT_KNOWN_YET } from "@/src/lib/case-system/copy/flowCopy";
import { LABELS_TOGETHER, MONEY_ASKED_FOR, TOGETHER_GROUPS, type TogetherGroup } from "@/src/lib/case-system/copy/flowCopy";
import { caseFileGroupOf } from "@/src/lib/case-system/flow/reviewLines";
import { storyNotesForPage } from "@/src/lib/case-system/flow/storyNotes";
import { sameSentence, togetherBySentence } from "@/src/lib/case-system/flow/oncePerScreen";
import { asLine } from "@/src/lib/case-system/caseFile/asLine";
import type { CountedDeadline } from "@/src/lib/case-system/caseFile/stepDeadlines";
import OtherPartySuggestion, { OtherPartyAddressLine, useOtherPartyAddressSuggestion, useOtherPartySuggestion } from "@/app/_components/OtherPartySuggestion";
import TermsExplained from "@/app/_components/TermsExplained";
import DocumentGivesMore from "@/app/_components/DocumentGivesMore";

/** A rough time the person gave for a day ("July 2026"): kept and shown, the day still to add. */
const roughTime = (value: unknown) => typeof value === "string" && Boolean(value.trim()) && !isUnsureAnswer(value);


/** The days the step page itself asks for: a day not known yet is added there (folded, never asked again). */
const STEP_PAGE_DATES = new Set<SlotFact>(["servedDate", "claimAgainstYouServedDate", "whenHappened", "conferenceDate", "courtDate"]);

const COURT: Record<string, string> = { "small-claims": "Small Claims Court", civil: "Superior Court of Justice", family: "Family court" };
const BROAD: Record<string, string> = { "starting-case": "Starting a case", responding: "Served and responding", "already-started": "The case has started" };

function shownValue(fact: SlotFact, file: CaseFile, stageLine?: (stepId: string) => string | null): string {
  const slot = file[fact];
  // The other side, from the parties record: each party its own name, never two merged into one (rule 2).
  if (fact === "otherParty") {
    const other = otherPartyOf(file);
    if (other.held) return other.words;
  }
  // What is filed, by name, where the person said (case 16: "the filed application and answer").
  if (fact === "filed" && slot.state === "answered" && slot.value === true && file.documents?.length) return `Yes: ${inWords(file.documents)}`;
  if (slot.state === "answered" && typeof slot.value === "string") {
    if (fact === "court") return COURT[slot.value] ?? slot.value;
    if (fact === "side") return sideLabelOf(sideWordOf(slot.value), file.area) || slot.value.replace(/-/g, " ");
    // The step picked, by its own title ("Case conference scheduled"), never its code.
    // A step whose time to defend or answer is counted is said in its dates, from the same days the page's deadlines are
    // counted from (stepDeadlines.ts caseStageLine, given by the page; decision 2, 4 Dec 2026: story 17's case page said
    // "time to defend still running" beside "served November 2, 2026").
    if (fact === "stage") return stageLine?.(slot.value) ?? findStage(slot.value)?.title ?? BROAD[slot.value] ?? optionWords(slot.value) ?? slot.value.replace(/-/g, " ");
    if (optionWords(slot.value) && fact !== "claimKind") return optionWords(slot.value)!;
  }
  // The kind of claim in the words every screen shows for it (caseFile.ts claimKindOf, site owner 29 Oct).
  // A confirmed kind by the name the person picked (storyLines.ts caseFileKindWords, site owner 28 Nov 2026); else as before.
  if (fact === "claimKind" && slot.state === "answered") return slot.confirmed && typeof slot.value === "string" ? caseFileKindWords(file) : claimKindOf(file, inWords).words ?? "";
  // A list of choices ("decision-making-responsibility, parenting-time" on case 14): each in its words.
  if (slot.state === "answered" && Array.isArray(slot.value)) return inWords(slot.value.filter((item) => item !== "not-sure"));
  // The person being sued's amount: "$3,200 claimed against you" (amounts.ts amountWordsOf; item 5 (c) of 27 Dec 2026).
  if (fact === "amount") return amountWordsOf(file, slotText(slot, (iso) => formatForPerson(iso)));
  return slotText(slot, (iso) => formatForPerson(iso));
}

export default function CaseFilePanel({ file, court, changeHref, situationHref, stepHref, deadlines = [], stageLine, step = null, printed = false }: { file: CaseFile; /** The Case file tab's printed page (D2, round of 15 Dec 2026): the same lines, no links or buttons, no heading of its own. */ printed?: boolean; court?: string | null; changeHref: string; situationHref: string; stepHref: string; deadlines?: CountedDeadline[]; stageLine?: (stepId: string) => string | null; /** The step the case page, the header and the next-step card all stand on (caseStep.ts stepOfCase): shown for "Where the case is" while no step is chosen. */ step?: string | null }) {
  // Small Claims lists the record only (3 Dec 2026, review causes B2, D1, D4): its story facts are already in the record
  // from the checked reading (flowCaseFile.ts), and the pattern readers here named the other side "Your ex" and showed
  // scraps ("it on sept 14 2025") and a second "Evidence you have". Civil and Family keep them until they move to the
  // same record (two-day plan, after Small Claims).
  // The other party the story names while none is confirmed: the same suggestion as page 2 (site owner, 8 Dec 2026, decision 2).
  // A printed page shows what the case holds: no suggestion to accept (D2).
  const suggested = useOtherPartySuggestion(printed || otherPartyOf(file).held ? null : file);
  // Their address the story gives, once the name is held: the same suggestion as page 2 (owner, 14 Dec 2026, item 2).
  const addressOffered = useOtherPartyAddressSuggestion(file);
  const addressSuggested = printed ? [] : addressOffered;
  // A printed page has nothing to press: every Change, Add and "See your next step" link is left out.
  const link = (node: ReactNode) => (printed ? null : node);
  // Who they are when no name is given and none is suggested (B0 answer 3, 8 Dec 2026), from the one owner.
  const described = suggested ? "" : otherPartyOf(file).described;
  const fromStory = court === "small-claims" ? [] : storyLines(file.storyText ?? "", file, file.side.state === "answered" && file.side.value === "responding");
  // A fact answered "not sure" that the story gives is listed once, in the story's words (from your story).
  const toldInStory = new Set<string>(fromStory.map((line) => (line.fact === "amountAgainst" ? "amount" : line.fact)));
  // The story is shown as the story, not as a line of its own (it is a fact so nothing asks it again).
  // Which facts are listed, and which say "Not answered yet", from the one function (caseFile/factStatus.ts): known or offered
  // from the story is listed with its value; settled ("I'm not sure" confirmed) is the quiet line; one still to ask is not
  // listed (an unconfirmed "not sure" was shown as settled: Chrome milestone pass 2, S1 case page).
  const status = (fact: SlotFact) => factStatus(file, fact);
  // The conference is the next court date: one day is listed once (26 Oct re-test, case 16 showed it twice).
  const listedFacts = listedSlotFacts(file, toldInStory, (fact) => Boolean(shownValue(fact, file, stageLine)), courtDateIsConference(file));
  // "What you want" folds into the amount's line when its figures are the amount and the claim's parts, as on page 2
  // (caseFile/moneyOnce.ts; the owner's live test of T5, 24 Dec 2026, item 4); the parts are drawn under the amount.
  const wantsFolded = moneyFoldsOf(file).get("wants") === "amount" && listedFacts.includes("amount");
  const lines = wantsFolded ? listedFacts.filter((fact) => fact !== "wants") : listedFacts;
  const amountParts = amountBreakdownOf(file);
  // What "What you want" asks for besides the money, under the amount when it is folded there (fix 2 of 25 Dec 2026).
  const amountAsked = wantsFolded ? askedBesidesMoneyOf(file) : [];
  // What the case holds with no slot of its own (what was paid, what was tried, the person's own details).
  const extras = heldExtraLines(file);
  if (!lines.length && !extras.length && !fromStory.length && !deadlines.length && !suggested && !described && !addressSuggested.length) return null;
  // Each story sentence once on the page (rule (f), as page 2's togetherBySentence does): facts holding the same sentence
  // share one line with all their labels, and a story line whose sentence is already shown adds its label there (live run
  // of 3 Dec 2026: "Evidence you have" and "What was agreed" both held one story sentence; so did "What was agreed" and
  // "The claim against you").
  const claims = claimsOf(file);
  const groups = togetherBySentence(lines, (fact) => (status(fact) === "settled" && file[fact].state === "unsure" ? "" : shownValue(fact, file, stageLine)));
  const groupOf = new Map<string, SlotFact[]>();
  for (const group of groups) { const key = sameSentence(shownValue(group[0], file, stageLine)); if (key && group.length) groupOf.set(key, group); }
  const storyJoined = new Map<string, string[]>();
  const storyShown = fromStory.filter((line) => {
    const group = groupOf.get(sameSentence(line.value));
    if (!group) return true;
    storyJoined.set(group[0], [...(storyJoined.get(group[0]) ?? []), line.label]);
    return false;
  });
  // This page's story notes: each sentence of the story quoted once, in the order the lines are shown (flow/storyNotes.ts).
  const notes = storyNotesForPage();
  // The other party's suggestion, first on the page, quotes its own sentence (OtherPartySuggestion.tsx).
  if (suggested) notes.seen(suggested.quote);
  const addressQuote = addressSuggested.length ? notes.quote(addressSuggested[0].quote) : "";
  // The other party's own line in the record (the name, held): the address line is drawn under it.
  const otherPartyListed = groups.some((group) => group.includes("otherParty"));
  const otherPartyChangeHref = `${changeHref}${changeHref.includes("?") ? "&" : "?"}change=otherParty`;
  // Grouped as page 2 groups them (the owner's round of 25 Dec 2026, item 11: "You, The other side, Others, What happened,
  // Money, Court, the person's name first"): each line goes to its group (flow/reviewLines.ts caseFileGroupOf, the one place),
  // and the groups are drawn in page 2's order under page 2's headings (TOGETHER_GROUPS). Within a group the lines keep the
  // order they had, so the person's own name is the first line of "You".
  const rows: { group: TogetherGroup; key: string; node: ReactNode }[] = [];
  const row = (group: TogetherGroup, key: string, node: ReactNode) => { if (node) rows.push({ group, key, node }); };
  row("other", "other-top", suggested ? (
          <div className="contents" data-testid="case-file-line" data-question="otherParty" data-state="suggested">
            <dt className="font-semibold text-[#10231f]">{OTHER_PARTY_LABEL}</dt>
            <dd><OtherPartySuggestion offer={suggested} /></dd>
          </div>
        ) : addressSuggested.length && !otherPartyListed ? (
          // The name held but not listed below, their address from the story not yet confirmed (item 2): the name on its own
          // line, then the address on its own (owner, 15 Dec 2026: one fact per line). When the name's line is listed below,
          // the address line is drawn under it, and the name is never shown twice.
          <>
            <div className="contents" data-testid="case-file-line" data-question="otherParty" data-state="held">
              <dt className="font-semibold text-[#10231f]">{OTHER_PARTY_LABEL}</dt>
              <dd><span data-fact="otherParty" data-party-name="">{otherPartyOf(file).words}</span></dd>
            </div>
            <OtherPartyAddressLine file={file} address={addressSuggested} quote={addressQuote} layout="case" change={printed ? null : { href: otherPartyChangeHref, testId: "case-file-change" }} />
          </>
        ) : described ? (
          // No name, and the story says who they are: "your client (name not given)", as page 2 shows it (B0 answer 3).
          <div className="contents" data-testid="case-file-line" data-question="otherParty" data-state="described">
            <dt className="font-semibold text-[#10231f]">{OTHER_PARTY_LABEL}</dt>
            <dd>{described}</dd>
          </div>
        ) : null);
  groups.forEach((group) => {
          const fact = group[0];
          const slot = file[fact];
          const question = slot.source?.kind === "answer" ? slot.source.question : "";
          // "Change" opens that fact's own choices in the review (?change=<fact>, ChangeAnswer.tsx, the one
          // write path; rule 6, 31 Oct). Side, court, stage and papers choose the court and its steps:
          // they are changed with the start questions; a day picked on the step page, there.
          const viaChange = !question.startsWith("situation:") && !/date|^step$/.test(question) && !["side", "court", "stage", "papers"].includes(fact);
          const href = question.startsWith("situation:") ? situationHref : /date|^step$/.test(question) ? stepHref : viaChange ? `${changeHref}${changeHref.includes("?") ? "&" : "?"}change=${fact}` : changeHref;
          row(caseFileGroupOf(fact, file), `fact:${fact}`, (
            <Fragment key={fact}>
            <div className="contents" data-testid="case-file-line" data-fact={group.join(" ")} data-claim={group.includes("amount") ? "own" : undefined} data-state={slot.state} data-question={fact} data-source={question}>
              <dt className="font-semibold text-[#10231f]">{[...group.map((each) => (each === "conferenceDate" ? conferenceKind(file[each]) : null) ?? factLabel(each, file)), ...(wantsFolded && group.includes("amount") ? [factLabel("wants", file)] : []), ...extras.filter((line) => line.joinedTo && group.includes(line.joinedTo)).map((line) => line.label), ...(storyJoined.get(fact) ?? [])].join(LABELS_TOGETHER)}</dt>
              <dd>
                {fact === "stage" && slot.state !== "answered" && step && findStage(step) ? (
                  // No step chosen yet: the step the header and the next-step card stand on (stepOfCase), worded as they word it, marked a suggestion.
                  <>
                    <span data-fact="step">{printed ? (stageLine?.(step) ?? stepWordsWithoutDates(step) ?? findStage(step)!.title) : <TermsExplained text={stageLine?.(step) ?? stepWordsWithoutDates(step) ?? findStage(step)!.title} court={court} />}</span>{" "}<span data-testid="step-suggested" className="text-[#4d675f]">(suggested; not right? choose another step)</span>{" "}
                    {link(<Link data-testid="case-file-change" href={stepHref} className="font-semibold text-[#2f7d67] underline">Change</Link>)}
                  </>
                ) : status(fact) === "settled" && slot.state === "unsure" && !roughTime(slot.value) ? (
                  // Said "not sure": never asked again (site owner, 31 Oct). The quiet line, and "Add it": a day on
                  // the step page below (folded there too), a start answer at the top, anything else in the review.
                  <>
                    <span data-testid="not-answered-yet" data-fact={fact}>{NOT_KNOWN_YET}.</span>{" "}
                    {link(<Link data-testid="case-file-change" href={STEP_PAGE_DATES.has(fact) ? stepHref : ["side", "court", "stage", "papers"].includes(fact) ? situationHref : `${changeHref}${changeHref.includes("?") ? "&" : "?"}change=${fact}`} className="font-semibold text-[#2f7d67] underline">{ADD_IT_LATER}</Link>)}
                  </>
                ) : <>
                {/* A date line carries its slot (dateSlots.ts, #685); the side is tagged on the row above (#683). */}
                {/* The other party's held name alone is marked (data-party-name): the element the cross-page check reads (owner, 15 Dec 2026). */}
                <span {...(dateSlotOf(fact) ? { "data-fact": "dates", "data-slot": dateSlotOf(fact) } : fact === "otherParty" && otherPartyOf(file).held ? { "data-fact": "otherParty", "data-party-name": "" } : {})}>{fact === "stage" && !printed ? <TermsExplained text={asLine(shownValue(fact, file, stageLine))} court={court} /> : asLine(shownValue(fact, file, stageLine))}</span>{group.includes("amount") && amountParts.length ? (
                  <span data-testid="case-file-amount-parts" className="block">{amountParts.map((part) => <span key={part.figure + part.words} data-testid="case-file-amount-part" className="block">{part.figure} {part.words}</span>)}</span>
                ) : null}{group.includes("amount") && amountAsked.length ? (
                  <span data-testid="case-file-amount-asked" className="block">{amountAsked.map((each) => <span key={each} data-testid="case-file-amount-asked-for" data-asked={each} className="block">{MONEY_ASKED_FOR[each]}</span>)}</span>
                ) : null}{" "}
                {/* Read from the story, not yet the person's (site owner, 9 Dec 2026): confirmed on "Your case, together". */}
                {group.map((each) => file[each].storyPending).find(Boolean) ? <><span data-testid="case-file-pending" className="text-[#8a4b12]">{notes.pending(group.map((each) => file[each].storyPending).find(Boolean)!, asLine(shownValue(fact, file, stageLine)))}</span>{" "}</> : null}
                {slot.state === "unsure" && STEP_PAGE_DATES.has(fact) ? (
                  // A rough time given ("July 2026"), the day not known: added on the step page below, where it is folded.
                  link(<Link data-testid="case-file-change" href={stepHref} className="font-semibold text-[#2f7d67] underline">Add it with your next step</Link>)
                ) : (
                  link(<Link data-testid="case-file-change" href={href} className="font-semibold text-[#2f7d67] underline">Change</Link>)
                )}
                {/* (D3) A notice's more precise day and time for the conference held, as page 2 offers it (not on paper). */}
                {!printed && group.includes("conferenceDate") && typeof file.conferenceDate.value === "string" ? <DocumentGivesMore held={file.conferenceDate.value} /> : null}
                </>}
              </dd>
            </div>
            {/* Their address, its own line under the name, as page 2 draws it (owner, 15 Dec 2026). */}
            {group.includes("otherParty") ? <OtherPartyAddressLine file={file} address={addressSuggested} quote={addressQuote} layout="case" change={printed ? null : { href, testId: "case-file-change" }} /> : null}
            </Fragment>
          ));
  });
  row("money", "claim-against", claims.against ? (
          // The claim against the person, beside their own amount (caseFile/amounts.ts): both held, both shown.
          <div className="contents" data-testid="case-file-line" data-fact="amount" data-claim="against">
            <dt className="font-semibold text-[#10231f]">{AMOUNT_AGAINST_LABEL}</dt>
            <dd>{claims.against.value}{file.storyPendingAnswers?.claimAgainst ? <span data-testid="case-file-pending" className="text-[#8a4b12]"> {notes.pending(file.storyPendingAnswers.claimAgainst, claims.against.value)}</span> : claims.against.confirmed ? null : <span className="text-[#4f685f]"> {notes.offered(claims.against.quote, claims.against.value)}</span>}{" "}{link(<Link data-testid="case-file-change" href={changeHref} className="font-semibold text-[#2f7d67] underline">Change</Link>)}</dd>
          </div>
        ) : null);
  extras.filter((line) => line.fact !== "claimAgainst" && !line.shownWith && (!line.joinedTo || !lines.includes(line.joinedTo))).forEach((line) => row(caseFileGroupOf(line.fact, file), `extra:${line.fact}`, (
          <div key={line.fact} className="contents" data-testid="case-file-extra-line" data-fact={line.fact}>
            {/* A money line this one already shows is drawn here, its label beside this one's (moneyOnce.ts, item 4). */}
            <dt className="font-semibold text-[#10231f]">{[line.label, ...extras.filter((each) => each.shownWith === line.fact).map((each) => each.label)].join(LABELS_TOGETHER)}</dt>
            <dd>{line.value}{line.pending ? <span data-testid="case-file-pending" className="text-[#8a4b12]"> {notes.pending(line.pending, line.value)}</span> : null}{" "}{link(<Link data-testid="case-file-change" href={changeHref} className="font-semibold text-[#2f7d67] underline">Change</Link>)}</dd>
          </div>
        )));
  // The deadlines counted for the step, the same count as the next-step card (stepDeadlines.ts).
  deadlines.forEach((deadline) => row("court", `deadline:${deadline.id}`, (
          <div key={deadline.id} className="contents" data-testid="case-file-deadline" data-fact="deadline" data-deadline={deadline.date} data-deadline-id={deadline.id}>
            <dt className="font-semibold text-[#10231f]">Deadline</dt>
            <dd>{deadline.what}: {formatForPerson(deadline.date)}{deadline.passed ? ". That date has already passed." : ""}{" "}{link(<Link data-testid="case-file-change" href={stepHref} className="font-semibold text-[#2f7d67] underline">See your next step</Link>)}</dd>
          </div>
        )));
  storyShown.forEach((line) => row(caseFileGroupOf(line.fact, file), `story:${line.fact}`, (
          <div key={line.fact} className="contents" data-testid="case-file-story-line" data-fact={line.fact}>
            <dt className="font-semibold text-[#10231f]">{line.label}</dt>
            <dd>
              {/* Each fact in plain words; the sentence it came from is one click away (Charter re-test 27 Oct). */}
              {asLine(line.value)}{" "}
              {line.quote.trim() !== line.value.trim() ? (
                <details className="inline text-[#4f685f]" data-testid="case-file-story-quote">
                  <summary className="inline cursor-pointer">(from your story)</summary>
                  <span className="block">&ldquo;{line.quote.trim()}&rdquo;</span>
                </details>
              ) : <span className="text-[#4f685f]">(from your story)</span>}{" "}
              {link(<Link data-testid="case-file-change" href={changeHref} className="font-semibold text-[#2f7d67] underline">Change</Link>)}
            </dd>
          </div>
        )));
  const listed = (
    <div data-testid={printed ? "case-file-facts" : undefined} className="mt-3 space-y-4">
      {TOGETHER_GROUPS.filter((group) => rows.some((each) => each.group === group.id)).map((group) => (
        <section key={group.id} data-testid="case-file-group" data-group={group.id}>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[#4d675f]">{group.heading}</h3>
          <dl className="mt-1 grid grid-cols-[auto,1fr] gap-x-4 gap-y-2 text-sm">
            {rows.filter((each) => each.group === group.id).map((each) => <Fragment key={each.key}>{each.node}</Fragment>)}
          </dl>
        </section>
      ))}
    </div>
  );
  // Printed on the Case file tab: the lines alone, under the page's own section title (D2).
  if (printed) return listed;
  return (
    <section aria-labelledby="case-file-heading" data-testid="case-file" className="rounded-3xl border border-[#d8e6df] bg-white p-5">
      <h2 id="case-file-heading" className="text-xl font-bold text-[#10231f]">What we have so far</h2>
      <p className="mt-1 text-sm text-[#4f685f]">Your answers, each asked once. Change any of them here.</p>
      {listed}
    </section>
  );
}
