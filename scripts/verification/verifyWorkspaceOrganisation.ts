/**
 * Exhibit numbers do not move under a user's feet, the chronology says where every
 * date came from, and the exhibit book's index points at the pages it claims to.
 *
 * WHAT THIS CATCHES, in the order the damage matters:
 *
 *   1. An index that disagrees with its own book. "Exhibit 4, page 7" is said out
 *      loud to a judge holding the book. If it starts on page 8, every reference
 *      after that is wrong and the litigant looks careless. This is checked by
 *      ASSEMBLING a real book from real multi-page PDFs whose pages carry markers,
 *      then reading the finished PDF back and confirming the page the index names
 *      actually contains that exhibit.
 *
 *   2. An exhibit number changing after it has been relied on. Numbers appear in
 *      claims, affidavits and correspondence. `proposeNumbering` must never move
 *      one; only the explicitly dangerous `proposeRenumberFromOne` may, and it must
 *      report every change and warn.
 *
 *   3. A chronology item with no source, or no computed deadlines at all. The second
 *      is the subtle one and it nearly shipped: the first version of the timeline
 *      recovered a deadline's date by regex from a field it had been told was prose
 *      and which is actually ISO, so every computed item would have been dropped
 *      silently. A check that only counted documents would have passed.
 *
 *   4. A sentence about a missing document that grades the case. CLAUDE.md §3 allows
 *      "no document recorded for this" and forbids anything about weakness.
 *
 *   5. A contact with the other side that cannot be added, or is added without the one
 *      check (BIG TEST 1, item 4: one entry form): parseEventRequest with its contact
 *      section refuses an unreal date, a malformed time, a direction or method outside the
 *      lists and a court step as a contact; the events route uses it, writes only the
 *      signed-in owner's case, refuses a future contact and a court decision as its
 *      document; the Timeline has the contact section and keeps no copy of its words; the
 *      log has no form of its own.
 *
 *   6. A book that is silent, or whose cover is wrong for its court (site owner, BIG TEST 1, Part 2, item 3): every page
 *      numbered "Page N of M", a tab page before each exhibit and its pages stamped (read back from the PDF above); each
 *      court's heading and party words (Family "Applicant"/"Respondent", Civil without "Small Claims Court"); the title by
 *      the person's side; the site says "Building your exhibit book…" then "Your exhibit book is ready (N pages)" with Open
 *      and Download, and its index shows the PDF's own page numbers; "Untitled case" is printed nowhere.
 *
 * COSTS NOTHING in money. Builds and re-reads a few small PDFs, so it takes a couple
 * of seconds.
 *
 *   Also: one document's exhibit number set in its own details (G4) moves only that document, from the numbers in use.
 *
 * Run: node --import tsx scripts/verification/verifyWorkspaceOrganisation.ts
 */

import {
  documentOrder,
  exhibitLabel,
  EXHIBIT_NUMBERING_WORDS,
  numberedWithoutDate,
  placeDocumentAt,
  proposeInYourOrder,
  renumberWarning,
  proposeNumbering,
  proposeRenumberFromOne,
  type NumberableDocument,
} from "../../src/lib/case-workspace/exhibitNumbering";
import { buildTimeline } from "../../src/lib/case-workspace/timeline";
import {
  CONTACT_WORDS,
  NO_DOCUMENT_NOTE,
  buildCommunicationLog,
  type CommunicationRow,
} from "../../src/lib/case-workspace/communicationLog";
import { parseEventRequest } from "../../src/lib/case-system/events/caseEventRequest";
import { readFileSync as readSource, readdirSync } from "node:fs";
import path from "node:path";
import { buildExhibitBook, exhibitBookHeading, exhibitBookTitle } from "../../src/lib/case-workspace/exhibitBook";
import { EXHIBIT_BOOK_WORDS, exhibitBookPagesHeader, exhibitBookPagesOf } from "../../src/lib/case-workspace/exhibitBookWords";
import { formatForPerson } from "../../src/lib/case-system/dates";
import type { ComputedDeadline } from "../../src/lib/content-library/computedDeadline";

let failures = 0;
const pass = (m: string) => console.log(`pass  ${m}`);
const fail = (m: string, d?: string) => {
  failures += 1;
  console.log(`FAIL  ${m}`);
  if (d) for (const line of d.split("\n")) console.log(`      ${line}`);
};

const document = (over: Partial<NumberableDocument> & { id: string }): NumberableDocument => ({
  userDate: null,
  exhibitNumber: null,
  exhibitSuffix: null,
  uploadedAt: "2026-03-01T00:00:00Z",
  originalName: `${over.id}.pdf`,
  ...over,
});

async function main() {
  console.log("");
  console.log("WORKSPACE ORGANISATION");
  console.log("");

  // -------------------------------------------------------------------------
  // 1. Existing exhibit numbers are never moved by ordinary numbering
  // -------------------------------------------------------------------------

  {
    const problems: string[] = [];

    const documents: NumberableDocument[] = [
      document({ id: "a", userDate: "2026-01-10", exhibitNumber: 1 }),
      document({ id: "b", userDate: "2026-02-10", exhibitNumber: 2 }),
      document({ id: "c", userDate: "2026-03-10", exhibitNumber: 3 }),
      // Arrives later, belongs chronologically between 1 and 2.
      document({ id: "late", userDate: "2026-01-20" }),
      // Arrives later, belongs at the end.
      document({ id: "newest", userDate: "2026-04-01" }),
      // No confirmed date at all.
      document({ id: "undated" }),
    ];

    const proposal = proposeNumbering(documents);

    for (const existing of ["a", "b", "c"]) {
      const entry = proposal.proposed.find((p) => p.documentId === existing);
      const before = documents.find((d) => d.id === existing);
      if (!entry) {
        problems.push(`${existing} is missing from the proposal`);
      } else if (entry.exhibitNumber !== before?.exhibitNumber || entry.isChange) {
        problems.push(
          `${existing} was ${before?.exhibitNumber} and the proposal makes it ` +
            `${entry.label} (isChange: ${entry.isChange}). Ordinary numbering must never move one.`,
        );
      }
    }

    if (proposal.proposed.some((entry) => entry.isChange)) {
      problems.push("proposeNumbering produced a change, so it cannot be applied without a warning");
    }
    if (proposal.warning !== null) {
      problems.push("proposeNumbering produced a warning, which means it is moving something");
    }

    const late = proposal.proposed.find((p) => p.documentId === "late");
    if (!late) {
      problems.push("the in-between document was not numbered");
    } else if (late.exhibitSuffix === null) {
      problems.push(
        `the in-between document got plain number ${late.label} instead of a suffix. ` +
          `A plain number here either sits out of date order or forces a renumber.`,
      );
    } else if (late.exhibitNumber !== 1) {
      problems.push(`the in-between document was suffixed under ${late.exhibitNumber}, expected 1`);
    }

    const newest = proposal.proposed.find((p) => p.documentId === "newest");
    if (newest?.exhibitNumber !== 4 || newest.exhibitSuffix !== null) {
      problems.push(`the newest document got ${newest?.label}, expected plain 4`);
    }

    if (!proposal.needDates.includes("undated")) {
      problems.push("a document with no confirmed date was numbered rather than listed as needing a date");
    }
    if (proposal.proposed.some((entry) => entry.documentId === "undated")) {
      problems.push("a document with no confirmed date was given an exhibit number");
    }

    if (problems.length === 0) {
      pass("ordinary numbering never moves an assigned number, suffixes a late document, and refuses to number an undated one");
    } else {
      fail("exhibit numbering moved something it should not have", problems.join("\n"));
    }
  }

  // -------------------------------------------------------------------------
  // 2. Renumbering from one reports every change and warns
  // -------------------------------------------------------------------------

  {
    const problems: string[] = [];

    const documents: NumberableDocument[] = [
      document({ id: "a", userDate: "2026-03-10", exhibitNumber: 1 }),
      document({ id: "b", userDate: "2026-01-10", exhibitNumber: 2 }),
      document({ id: "enclosure", userDate: "2026-01-05", attachedToId: "b" }),
    ];

    const proposal = proposeRenumberFromOne(documents);

    // b is earliest, so it becomes 1 and a becomes 2. Both change.
    const a = proposal.proposed.find((p) => p.documentId === "a");
    const b = proposal.proposed.find((p) => p.documentId === "b");

    if (b?.exhibitNumber !== 1) problems.push(`the earliest document became ${b?.label}, expected 1`);
    if (a?.exhibitNumber !== 2) problems.push(`the later document became ${a?.label}, expected 2`);

    if (!a?.isChange || !b?.isChange) {
      problems.push(
        "a renumber that moves two documents did not mark both as changes, so a " +
          "confirmation screen would not show what moves",
      );
    }

    if (proposal.warning === null) {
      problems.push(
        "renumbering from one produced NO warning. This is the operation that " +
          "invalidates references already sent to the other side.",
      );
    } else if (!/serv|filed|refer/i.test(proposal.warning)) {
      problems.push("the warning does not mention that references already sent will no longer match");
    }

    const enclosure = proposal.proposed.find((p) => p.documentId === "enclosure");
    if (enclosure?.exhibitNumber !== 1 || enclosure.exhibitSuffix !== "A") {
      problems.push(
        `the enclosure became ${enclosure?.label}, expected 1A — an enclosure follows ` +
          `its parent even though its own date is earlier`,
      );
    }

    if (problems.length === 0) {
      pass("renumbering from one reorders by date, keeps enclosures under their parent, and warns about every move");
    } else {
      fail("renumbering is unsafe", problems.join("\n"));
    }
  }

  // -------------------------------------------------------------------------
  // 3. Ordering is deterministic for documents sharing a date
  // -------------------------------------------------------------------------

  {
    /*
     * Without tie-breakers the order of two documents dated the same day depends on
     * whatever order the database returned, so the exhibit book would reorder itself
     * between renders and the index would stop matching the pages.
     */
    const problems: string[] = [];

    const sameDay: NumberableDocument[] = [
      document({ id: "x", userDate: "2026-03-10", uploadedAt: "2026-03-11T10:00:00Z", originalName: "zebra.pdf" }),
      document({ id: "y", userDate: "2026-03-10", uploadedAt: "2026-03-11T09:00:00Z", originalName: "apple.pdf" }),
      document({ id: "z", userDate: "2026-03-10", uploadedAt: "2026-03-11T09:00:00Z", originalName: "banana.pdf" }),
    ];

    const first = documentOrder(sameDay).dated.map((d) => d.id).join(",");
    const reversed = documentOrder([...sameDay].reverse()).dated.map((d) => d.id).join(",");

    if (first !== reversed) {
      problems.push(
        `the same three documents ordered ${first} one way and ${reversed} reversed. ` +
          `The order depends on input order, so the book will not render the same twice.`,
      );
    }

    // Earliest upload first; same upload time falls back to name.
    if (first !== "y,z,x") {
      problems.push(`expected y,z,x (upload time, then name), got ${first}`);
    }

    if (problems.length === 0) {
      pass("documents sharing a date order identically regardless of input order");
    } else {
      fail("document ordering is not deterministic", problems.join("\n"));
    }
  }

  // -------------------------------------------------------------------------
  // 4. Every chronology item carries a source, and computed items really appear
  // -------------------------------------------------------------------------

  {
    const problems: string[] = [];

    /*
     * *** THE ISO DATE IS THE POINT OF THIS FIXTURE ***
     *
     * ComputedDeadline.date is an ISO date, though its doc comment said "spelled out
     * with its weekday" until 2026-09-27. The timeline believed the comment and
     * recovered a date by regex, which matches nothing against "2026-03-23" — so
     * every computed item vanished. The non-zero assertion below is what catches it.
     */
    const computed: ComputedDeadline[] = [
      {
        deadlineId: "defence-20-days",
        date: "2026-03-23",
        statement: "Based on the date you gave us, the last day for this is Monday 23 March 2026.",
        working: [{ text: "Counted 20 days from Monday 2 March 2026.", citation: null }],
        uncertainty: null,
        caution: "This date was worked out by counting, not taken from your court file.",
        closureWarning: null,
      },
    ];

    const timeline = buildTimeline({
      documents: [
        {
          id: "d1",
          userDate: "2026-03-02",
          userDatePrecision: "day",
          name: "Claim served",
          userType: null,
          exhibitNumber: 1,
          exhibitSuffix: null,
          dateConfirmedByUser: true,
        },
        {
          id: "d2",
          userDate: "2026-03-05",
          name: "Invoice or receipt",
          userType: null,
          exhibitNumber: null,
          exhibitSuffix: null,
          // Read by OCR, not confirmed. Must be labelled as such.
          dateConfirmedByUser: false,
        },
        { id: "d3", userDate: null, name: "No date yet", userType: null, exhibitNumber: null, exhibitSuffix: null, dateConfirmedByUser: false },
      ],
      events: [
        { id: "e1", eventDate: "2026-03-04", title: "Phoned the other side", eventType: null },
        { id: "e2", eventDate: null, title: "Something undated", eventType: null },
      ],
      deadlines: computed,
      deadlineRules: {
        "defence-20-days": {
          rule: "r. 10.01",
          url: "https://www.ontario.ca/laws/regulation/980258",
          what: "Serve and file a defence",
        },
      },
    });

    for (const item of timeline.items) {
      if (!item.source || typeof item.source.kind !== "string") {
        problems.push(`an item titled "${item.title}" has no source`);
      }
      if (!item.source.description || item.source.description.trim().length === 0) {
        problems.push(`an item titled "${item.title}" has an empty source description`);
      }
    }

    if (timeline.counts.computed === 0) {
      problems.push(
        "NO computed deadline reached the chronology, though one was supplied. This is " +
          "the silent-drop failure: a computed item whose date cannot be read is left out.",
      );
    }
    if (timeline.counts.fromDocuments !== 2) {
      problems.push(`expected 2 dated documents, got ${timeline.counts.fromDocuments}`);
    }
    if (timeline.counts.userEntered !== 1) {
      problems.push(`expected 1 user-entered event, got ${timeline.counts.userEntered}`);
    }

    const computedItem = timeline.items.find((item) => item.source.kind === "computed");
    if (computedItem && computedItem.source.kind === "computed") {
      // (E6, round of 18 Dec 2026) A counted deadline is written in the one form a screen writes a day ("2026-12-22" showed).
      if (computedItem.displayDate !== formatForPerson(computedItem.date)) problems.push(`the computed item shows "${computedItem.displayDate}", not "${formatForPerson(computedItem.date)}"`);
      if (computedItem.source.rule !== "r. 10.01") {
        problems.push("the computed item does not name the rule it was counted under");
      }
      if (!computedItem.source.ruleUrl) {
        problems.push("the computed item has no check-the-rule link");
      }
      /*
       * The engine's caution must survive into the chronology VERBATIM. It is the
       * sentence that stops a counted date being read as one taken off a court file.
       *
       * Asserted by identity against the fixture's own string, not by keyword. The
       * first version of this searched for /counted/i and failed against correct
       * code, because the engine's sentence says "counting". A check that depends on
       * which inflection a content-library sentence happens to use will break the
       * next time that sentence is reworded — and the sentence is allowed to be
       * reworded, because it lives in deadlineTemplates.ts and goes through review.
       *
       * What must not change is that the caution reaches the reader unaltered, which
       * is exactly what comparing the whole string tests.
       */
      if (!computedItem.notes.includes(computed[0].caution)) {
        problems.push(
          "the deadline engine's caution did not reach the chronology unaltered. It is " +
            "the sentence that distinguishes a date we counted from one read off a court file.",
        );
      }
      if (!computedItem.notes.includes(computed[0].statement)) {
        problems.push("the engine's guarded statement did not reach the chronology unaltered");
      }
    }

    // An unconfirmed date must be visibly unconfirmed.
    const unconfirmed = timeline.items.find(
      (item) => item.source.kind === "document" && item.source.documentId === "d2",
    );
    if (unconfirmed && unconfirmed.source.kind === "document") {
      if (unconfirmed.source.dateConfirmedByUser !== false) {
        problems.push("an unconfirmed date was marked confirmed");
      }
      if (unconfirmed.notes.length === 0) {
        problems.push("an unconfirmed date carries no note saying so");
      }
    }

    // Sorted, and undated things collected rather than dropped.
    const dates = timeline.items.map((item) => item.date);
    if ([...dates].sort().join(",") !== dates.join(",")) {
      problems.push(`the chronology is not in date order: ${dates.join(", ")}`);
    }
    if (timeline.undated.length !== 2) {
      problems.push(`expected 2 undated entries collected, got ${timeline.undated.length}`);
    }

    if (problems.length === 0) {
      pass(
        `every chronology item carries a source (${timeline.counts.fromDocuments} documents, ` +
          `${timeline.counts.userEntered} entered, ${timeline.counts.computed} computed with rule and link)`,
      );
    } else {
      fail("the chronology is missing provenance", problems.join("\n"));
    }
  }

  // -------------------------------------------------------------------------
  // 5. The communication log says nothing about the merits
  // -------------------------------------------------------------------------

  {
    const problems: string[] = [];

    const rows: CommunicationRow[] = [
      {
        id: "c1",
        occurredOn: "2026-03-10",
        occurredAtTime: null,
        direction: "sent",
        otherParty: "Ms Tremblay",
        method: "email",
        summary: "Asked for payment",
        documentId: "d1",
      },
      {
        id: "c2",
        occurredOn: "2026-03-10",
        occurredAtTime: "09:15",
        direction: "received",
        otherParty: null,
        method: "phone",
        summary: "They said they would pay",
        documentId: null,
      },
    ];

    const log = buildCommunicationLog(rows);

    const withDocument = log.entries.find((entry) => entry.id === "c1");
    const withoutDocument = log.entries.find((entry) => entry.id === "c2");

    if (withDocument?.noDocumentNote !== null) {
      problems.push("an entry WITH a document was given a no-document note");
    }
    if (withoutDocument?.noDocumentNote !== NO_DOCUMENT_NOTE) {
      problems.push(`an entry with no document got "${withoutDocument?.noDocumentNote}"`);
    }

    /*
     * §3: wording is not the shield. The note may state what the file contains and
     * nothing about how the case will go.
     */
    const forbidden = /weak|strong|risk|unlikely|hurt|harm|prove[sn]?\b|credib|believ|chance|proport/i;
    if (forbidden.test(NO_DOCUMENT_NOTE)) {
      problems.push(
        `the no-document note "${NO_DOCUMENT_NOTE}" grades the case, which §3 forbids ` +
          `however it is worded`,
      );
    }

    // Untimed entries sort after timed ones on the same day: an untimed entry has no
    // position within the day, and placing it first would assert one.
    if (log.entries[0]?.id !== "c2") {
      problems.push(`expected the timed entry first on a shared day, got ${log.entries[0]?.id}`);
    }

    if (log.counts.withoutDocument !== 1) {
      problems.push(`expected 1 entry without a document, counted ${log.counts.withoutDocument}`);
    }
    if (log.parties.join(",") !== "Ms Tremblay") {
      problems.push(`party list was ${log.parties.join(",")}`);
    }

    if (problems.length === 0) {
      pass('the communication log states "no document recorded for this" and grades nothing');
    } else {
      fail("the communication log says too much", problems.join("\n"));
    }
  }

  // -------------------------------------------------------------------------
  // 5b. AN ENTRY CAN BE ADDED, through the one form (BIG TEST 1, item 4: "A contact with the other side is an event. One
  // entry form ("Add something that happened") with an optional "This was a contact with the other side" section ...
  // Delete the separate log store and form")
  // -------------------------------------------------------------------------

  {
    const problems: string[] = [];
    const caseId = "00000000-0000-4000-8000-000000000001";
    const good = { caseId, eventType: "other-user-described", source: "user-stated", occurredAtRaw: "August 10, 2026", occurredAtNormalized: "2026-08-10", dateCertainty: "exact", occurredAtTime: "14:30", description: " They said they would pay Friday ", contact: { direction: "received", person: " Ms Tremblay ", methods: ["text-message"] } };
    const ok = parseEventRequest(good);
    if (!ok) problems.push("a good contact was refused");
    else {
      if (ok.contact?.person !== "Ms Tremblay" || ok.description !== "They said they would pay Friday") problems.push("the words were not trimmed");
      if (ok.relatedDocumentId !== null) problems.push("no document should be stored as null");
      if (ok.title !== "Received from Ms Tremblay by text message") problems.push(`the new contact is titled "${ok.title}"`);
    }
    const refused: [string, Record<string, unknown>][] = [
      ["a date that does not exist", { ...good, occurredAtNormalized: "2026-02-30" }],
      ["a time that is not HH:MM", { ...good, occurredAtTime: "2pm" }],
      ["a direction not in the list", { ...good, contact: { ...good.contact, direction: "forwarded" } }],
      ["a method not in the list", { ...good, contact: { ...good.contact, methods: ["fax"] } }],
      ["no method", { ...good, contact: { ...good.contact, methods: [] } }],
      ["a name over the limit", { ...good, contact: { ...good.contact, person: "x".repeat(201) } }],
      ["a court step as a contact", { ...good, eventType: "claim-served" }],
    ];
    for (const [what, input] of refused) if (parseEventRequest(input)) problems.push(`${what} was accepted`);
    if (!parseEventRequest({ ...good, occurredAtTime: "" })) problems.push("a contact with no time was refused");

    // The route and the screen go through the one owner: the events route checks with parseEventRequest, writes the
    // authenticated user's id, refuses a date after today on a contact, and accepts a linked document only when it is this
    // case's own, not deleted, and never an uploaded court decision (CLAUDE.md, CanLII terms).
    const root = path.resolve(__dirname, "../..");
    const route = readSource(path.join(root, "app/api/cases/events/route.ts"), "utf8");
    if (!route.includes("parseEventRequest(raw)")) problems.push("the events route does not check the entry with parseEventRequest");
    if (!route.includes("user_id: user.id")) problems.push("the events route does not write the signed-in user's id");
    if (!/parsed\.contact && parsed\.occurredAtNormalized && parsed\.occurredAtNormalized > todayInOntario\(\)/.test(route)) problems.push("the events route accepts a contact dated after today");
    if (!/user_type === COURT_DECISION_TYPE/.test(route) || !/\.eq\("case_id", caseId\)\s*\.eq\("user_id", user\.id\)\s*\.is\("deleted_at", null\)/.test(route)) problems.push("the events route accepts a linked document that is not this case's own, or an uploaded court decision");
    const timelineScreen = readSource(path.join(root, "app/cases/_components/CaseTimeline.tsx"), "utf8");
    if (!timelineScreen.includes('data-testid="event-contact"')) problems.push("the one form has no contact section");
    for (const word of [CONTACT_WORDS.section, CONTACT_WORDS.person, CONTACT_WORDS.trackingNumber]) if (timelineScreen.includes(word)) problems.push(`the Timeline keeps its own copy of "${word}"`);
    const screen = readSource(path.join(root, "app/cases/_components/CaseWorkspace.tsx"), "utf8");
    if (screen.includes('data-testid="communication-form"') || screen.includes("/api/workspace/communications")) problems.push("the log still has a form of its own");
    if (!screen.includes('data-testid="communication-add-on-timeline"')) problems.push("the log does not point to the one form");

    if (problems.length === 0) pass("a contact is added through the one form, checked once by the log's owner");
    else fail("adding a contact with the other side", problems.join("\n"));
  }

  // -------------------------------------------------------------------------
  // 5c. The exhibit-number control (round of 10 Dec 2026, Part 2.3): the date order is suggested, the person's own order
  // is numbered from 1, a stale or foreign order numbers nothing, and a number in use moves only with the person's tick.
  // Fails when there is no control, when the preview writes, when an order that is not exactly the dated documents is
  // applied, or when a first number is treated as moving a number already in use.
  // -------------------------------------------------------------------------
  {
    const problems: string[] = [];
    const a = document({ id: "a", userDate: "2026-01-05" });
    const b = document({ id: "b", userDate: "2026-02-05" });
    const c = document({ id: "c", userDate: "2026-03-05" });
    const undated = document({ id: "u" });
    const fresh = proposeInYourOrder([a, b, c, undated], ["c", "a", "b"]);
    if (!fresh) problems.push("the person's order of every dated document was refused");
    else {
      const got = fresh.proposed.map((entry) => `${entry.documentId}${entry.label}`).join(" ");
      if (got !== "c1 a2 b3") problems.push(`the person's order was not numbered from 1: ${got}`);
      if (fresh.proposed.some((entry) => entry.isChange) || fresh.warning) problems.push("a first number was reported as moving a number in use");
      if (fresh.needDates.join() !== "u") problems.push("an undated document was numbered, or not listed as needing a date");
    }
    const refused: Array<[string, string[]]> = [
      ["one missing", ["a", "b"]],
      ["one twice", ["a", "a", "b"]],
      ["an undated one", ["a", "b", "c", "u"]],
      ["an unknown one", ["a", "b", "x"]],
    ];
    for (const [what, order] of refused) {
      if (proposeInYourOrder([a, b, c, undated], order)) problems.push(`an order with ${what} was applied`);
    }
    const numbered = [document({ id: "a", userDate: "2026-01-05", exhibitNumber: 1 }), document({ id: "b", userDate: "2026-02-05", exhibitNumber: 2 }), c];
    const swap = proposeInYourOrder(numbered, ["b", "a", "c"]);
    const swapMoves = swap?.proposed.filter((entry) => entry.isChange).map((entry) => entry.documentId).join() ?? "";
    if (swapMoves !== "b,a" || !swap?.warning) problems.push(`swapping exhibits 1 and 2 did not report exactly those two moves with the warning (got "${swapMoves}")`);
    const keep = proposeInYourOrder(numbered, ["a", "b", "c"]);
    if (!keep || keep.proposed.some((entry) => entry.isChange)) problems.push("keeping the numbers in use and adding the next was reported as a move");

    const root = path.resolve(__dirname, "../..");
    const route = readSource(path.join(root, "app/api/workspace/exhibit-book/route.ts"), "utf8");
    const previewAt = route.indexOf("if (body.preview === true)");
    const writeAt = route.indexOf(".update({");
    if (previewAt < 0 || writeAt < 0 || previewAt > writeAt) problems.push("the route's preview is not answered before anything is written");
    if (!route.includes("proposeInYourOrder(numberable, order)")) problems.push("the route does not number the person's order through proposeInYourOrder");
    if (!/mode === "your-order" && !ordered\)\s*\{\s*return refuse\(\s*409/.test(route)) problems.push("the route applies an order that is not exactly the dated documents");
    if (!route.includes("moves > 0 && body.acknowledgeRenumber !== true")) problems.push("the route no longer asks for the tick before a number in use moves");
    const screen = readSource(path.join(root, "app/cases/_components/CaseWorkspace.tsx"), "utf8");
    if (!screen.includes('data-testid="exhibit-numbering-suggest"') || !screen.includes('data-testid="exhibit-numbering-confirm"')) problems.push("the exhibit book has no control to suggest and confirm numbers");
    if (!screen.includes('mode: "renumber-from-one", preview: true')) problems.push("the control does not ask for the date order as a preview");
    if (!screen.includes('mode: "your-order", order, expect, acknowledgeRenumber: acknowledged')) problems.push("the control does not send the person's order with the numbers shown and their tick");
    if (!screen.includes("disabled={busy || (moves > 0 && !acknowledged)}")) problems.push("Confirm is not held until the person ticks that numbers in use will change");
    if (!screen.includes("<ExhibitNumbering caseId={caseId}")) problems.push("the exhibit book does not show the control");
    for (const word of [EXHIBIT_NUMBERING_WORDS.suggest, EXHIBIT_NUMBERING_WORDS.acknowledge, EXHIBIT_NUMBERING_WORDS.confirm]) if (screen.includes(word)) problems.push(`the screen keeps its own copy of "${word}"`);

    // Review of Part 2.3. A document that kept its number but lost its date would share a number with a renumbered one.
    const stranded = numberedWithoutDate([a, b, document({ id: "kept", exhibitNumber: 1 })]);
    if (stranded.map((entry) => entry.id).join() !== "kept") problems.push("a numbered document with no date is not found before renumbering");
    if (numberedWithoutDate([a, b, undated]).length !== 0) problems.push("an undated document with no number blocks renumbering");
    if (!/if \(mode !== "add-new"\) \{\s*const stranded = numberedWithoutDate\(numberable\);\s*if \(stranded\.length > 0\) \{\s*return refuse\(409/.test(route)) problems.push("the route renumbers beside a numbered document with no date (two of one number)");
    // The numbers the person saw are compared, so a number given or moved since is refused, never ticked past.
    if (!/if \(!agrees\) return refuse\(409/.test(route) || !/shown\.length === order!\.length/.test(route)) problems.push("the route does not compare the numbers the screen showed");
    if (!/acknowledgeRenumber: acknowledged, shown \}/.test(screen)) problems.push("the control does not send the numbers it showed");
    // The full warning is shown above the tick; one owner words it; a move clears the tick; an empty suffix is no suffix.
    if (!screen.includes("{renumberWarning(moves)}")) problems.push("the control does not show the warning above the tick");
    if (!/const move = \(index: number, by: -1 \| 1\) => \{\s*setAcknowledged\(false\);/.test(screen)) problems.push("a move keeps a tick given for other moves");
    if ((proposeRenumberFromOne([document({ id: "a", userDate: "2026-02-05", exhibitNumber: 1 }), document({ id: "b", userDate: "2026-01-05", exhibitNumber: 2 })]).warning ?? "") !== renumberWarning(2)) problems.push("the two renumbering proposals word their warning differently");
    const emptySuffix = proposeInYourOrder([document({ id: "a", userDate: "2026-01-05", exhibitNumber: 1, exhibitSuffix: "" })], ["a"]);
    if (emptySuffix?.proposed[0]?.isChange) problems.push("an empty suffix is counted as a move (the screen shows none)");

    if (problems.length === 0) pass("exhibit numbers: the date order is suggested, the person's order is numbered, and a number in use moves only with their tick");
    else fail("the exhibit-number control", problems.join("\n"));
  }

  // -------------------------------------------------------------------------
  // 5b. ONE DOCUMENT'S NUMBER, SET IN ITS OWN DETAILS (round of 15 Dec 2026, G4: "Exhibit number ... can be set in each
  //     document's own details (today only under Exhibit book ...)"). The same control, the same route: the document moves
  //     to the number picked, every other keeps its order, and the start is the numbers in use, never the date order.
  // -------------------------------------------------------------------------

  {
    const problems: string[] = [];
    const ids = (rows: { documentId: string }[]) => rows.map((row) => row.documentId).join();
    const four = ["a", "b", "c", "d"].map((documentId) => ({ documentId }));
    if (ids(placeDocumentAt(four, "d", 2)) !== "a,d,b,c") problems.push(`d to 2: ${ids(placeDocumentAt(four, "d", 2))}`);
    if (ids(placeDocumentAt(four, "a", 4)) !== "b,c,d,a") problems.push(`a to 4: ${ids(placeDocumentAt(four, "a", 4))}`);
    if (ids(placeDocumentAt(four, "b", 99)) !== "a,c,d,b" || ids(placeDocumentAt(four, "c", 0)) !== "c,a,b,d") problems.push("a number past either end is not the first or last place");
    if (ids(placeDocumentAt(four, "z", 1)) !== "a,b,c,d") problems.push("a document not in the order changes the order");

    const root = path.resolve(__dirname, "../..");
    const screen = readSource(path.join(root, "app/cases/_components/CaseWorkspace.tsx"), "utf8");
    if (!screen.includes("<ExhibitNumbering key={document.id} caseId={caseId} documentId={document.id}")) problems.push("a document's details do not draw the numbering control for that document");
    // (Round of 18 Dec 2026, D4) Always suggested in date order: one document's control shows the same date-order proposal
    // as the Exhibit book's list (T2 got upload order when the rows started from the numbers in use).
    if (!screen.includes("setRows((payload.proposed as NumberingRow[]) ?? []);") || /inCurrentNumberOrder|setRows\(documentId \?/.test(screen)) problems.push("one document's suggestion is not the date-order proposal");
    // (D6) Confirm goes once the document holds what was offered: a picked amount counts only while no amount is saved.
    if (!screen.includes("hasSuggestion(document.suggestion) || (chosenAmount && document.amount === null) ?")) problems.push("Confirm still shows after a picked amount is saved");
    if (!/const placeAt = \(number: number\) => \{\s*if \(!documentId\) return;\s*setAcknowledged\(false\);/.test(screen)) problems.push("a new number for one document keeps a tick given before it");
    if (!screen.includes('data-testid="exhibit-numbering-others"')) problems.push("the other documents a number changes are not named before the confirm");
    if (!screen.includes('data-testid="document-exhibit-number"') || !screen.includes("EXHIBIT_NUMBERING_WORDS.notNumbered")) problems.push("a document's details do not say its exhibit number, or that it has none");
    // How a number is written: exhibitLabel, never a screen's own template (the list's Exhibit column had one).
    if (/\$\{document\.exhibitNumber\}\$\{document\.exhibitSuffix/.test(screen)) problems.push("a screen writes an exhibit number its own way, not by exhibitLabel");
    for (const word of [EXHIBIT_NUMBERING_WORDS.setOne, EXHIBIT_NUMBERING_WORDS.othersMove, EXHIBIT_NUMBERING_WORDS.oneNeedsDate, EXHIBIT_NUMBERING_WORDS.notNumbered]) if (screen.includes(word)) problems.push(`the screen keeps its own copy of "${word}"`);

    if (problems.length === 0) pass("exhibit numbers: one document's number is set in its own details through the same control, suggested in date order (D4), Confirm gone once saved (D6)");
    else fail("one document's exhibit number in its details", problems.join("\n"));
  }

  // -------------------------------------------------------------------------
  // 6. THE INDEX POINTS AT THE RIGHT PAGES — checked by reading the book back
  // -------------------------------------------------------------------------

  {
    const problems: string[] = [];

    const { PDFDocument, StandardFonts } = await import("pdf-lib");

    /** A PDF whose every page carries a unique marker, so it can be found again. */
    const markedPdf = async (marker: string, pages: number): Promise<Uint8Array> => {
      const pdf = await PDFDocument.create();
      const font = await pdf.embedFont(StandardFonts.Helvetica);
      for (let n = 1; n <= pages; n += 1) {
        const page = pdf.addPage([612, 792]);
        page.drawText(`${marker} page ${n}`, { x: 72, y: 700, size: 24, font });
      }
      return pdf.save();
    };

    const book = await buildExhibitBook(
      {
        courtPath: "small-claims",
        courtOffice: "Ottawa",
        courtFileNumber: "SC-26-00004471-0000",
        plaintiff: "Jonathan Okonkwo",
        defendant: "Marie Tremblay",
        side: "bringing",
        yourName: "Jonathan Okonkwo",
      },
      [
        {
          id: "1",
          exhibitNumber: 1,
          exhibitSuffix: null,
          userLabel: "The contract",
          originalName: "contract.pdf",
          userType: "contract-agreement",
          userDate: "2026-01-10",
          mime: "application/pdf",
          bytes: await markedPdf("ALPHA", 3),
        },
        {
          id: "2",
          exhibitNumber: 2,
          exhibitSuffix: null,
          userLabel: "The invoice",
          originalName: "invoice.pdf",
          userType: "invoice-receipt",
          userDate: "2026-02-10",
          mime: "application/pdf",
          bytes: await markedPdf("BRAVO", 1),
        },
        {
          id: "3",
          exhibitNumber: 3,
          exhibitSuffix: null,
          userLabel: "The letter",
          originalName: "letter.pdf",
          userType: "letter-demand-letter",
          userDate: "2026-03-10",
          mime: "application/pdf",
          bytes: await markedPdf("CHARLIE", 2),
        },
        {
          // Cannot be merged. Must still be indexed, with no page.
          id: "4",
          exhibitNumber: 4,
          exhibitSuffix: null,
          userLabel: "The agreement in Word",
          originalName: "agreement.docx",
          userType: "contract-agreement",
          userDate: "2026-03-20",
          mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          bytes: new Uint8Array([1, 2, 3]),
        },
      ],
      { preparedOn: "2026-09-27" },
    );

    // Read the assembled book back, page by page, and see what is actually there.
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    const loading = pdfjs.getDocument({
      data: book.bytes,
      disableFontFace: true,
      useSystemFonts: false,
      verbosity: pdfjs.VerbosityLevel.ERRORS,
    });
    const read = await loading.promise;

    const pageText: string[] = [];
    for (let n = 1; n <= read.numPages; n += 1) {
      const page = await read.getPage(n);
      const content = await page.getTextContent();
      pageText.push(content.items.map((item) => ("str" in item ? item.str : "")).join(" "));
      page.cleanup();
    }
    await loading.destroy();

    const expectedMarker: Record<string, string> = { "1": "ALPHA", "2": "BRAVO", "3": "CHARLIE" };
    const expectedPages: Record<string, number> = { "1": 3, "2": 1, "3": 2 };

    /*
     * Site owner, BIG TEST 1, Part 2, item 3: "Before each document, a tab page reading "EXHIBIT <n>" with the exhibit's name
     * and date; and "Exhibit <n>" stamped in the top right corner of every page of that document." The index gives the tab
     * page (where the exhibit starts); the document's own first page follows it. A file that cannot be placed keeps its tab,
     * for the printed copy, and says it is supplied separately.
     */
    for (const entry of book.index) {
      const marker = expectedMarker[entry.label];

      if (entry.page === null) {
        problems.push(`exhibit ${entry.label} has no page number: every exhibit has its tab page`);
        continue;
      }
      const tab = pageText[entry.page - 1] ?? "";
      if (!tab.includes(`EXHIBIT ${entry.label}`) || !tab.includes(entry.description)) {
        problems.push(`THE INDEX IS WRONG: it says exhibit ${entry.label} starts on page ${entry.page}, and that page is not its tab page: ${JSON.stringify(tab.slice(0, 60))}`);
      }

      if (!marker) {
        // Exhibit 4, the .docx: its tab page, and told to the reader.
        if (entry.suppliedSeparately === null) {
          problems.push(`exhibit ${entry.label} was silently left out with no explanation`);
        }
        continue;
      }

      const first = pageText[entry.page] ?? "";
      if (!first.includes(`${marker} page 1`)) {
        problems.push(`exhibit ${entry.label}'s tab page (${entry.page}) is not followed by its first page: ${JSON.stringify(first.slice(0, 40))}`);
      }
      for (let n = 0; n < expectedPages[entry.label]; n += 1) {
        const text = pageText[entry.page + n] ?? "";
        if (!text.includes(`${marker} page ${n + 1}`) || !text.includes(`Exhibit ${entry.label}`)) {
          problems.push(`page ${entry.page + n + 1} (exhibit ${entry.label}, its page ${n + 1}) does not carry the stamp "Exhibit ${entry.label}"`);
        }
      }
    }

    // "Number every page in the footer ("Page N of M"), cover included."
    if (book.pageCount !== pageText.length) problems.push(`the book reports ${book.pageCount} pages; the PDF has ${pageText.length}`);
    pageText.forEach((text, n) => {
      if (!text.includes(`Page ${n + 1} of ${pageText.length}`)) problems.push(`page ${n + 1} does not print "Page ${n + 1} of ${pageText.length}"`);
    });
    // The cover: court, office, file number, parties by side, whose book, never "Untitled case".
    for (const expected of ["ONTARIO", "Superior Court of Justice", "Small Claims Court", "Ottawa", "Claim No.: SC-26-00004471-0000", "BETWEEN: Jonathan Okonkwo", "Plaintiff(s)", "- and -", "Marie Tremblay", "Defendant(s)", "EXHIBIT BOOK OF THE PLAINTIFF, Jonathan Okonkwo", "Prepared September 27, 2026"]) {
      if (!pageText[0].includes(expected)) problems.push(`the cover does not print ${JSON.stringify(expected)}`);
    }
    if (pageText.some((text) => /Untitled case/i.test(text))) problems.push(`the book prints "Untitled case"`);

    if (book.index.length !== 4) {
      problems.push(`expected 4 index entries, got ${book.index.length}`);
    }
    if (book.separateCount !== 1) {
      problems.push(`expected 1 document supplied separately, got ${book.separateCount}`);
    }
    // The index must not be mistaken for an assessment.
    for (const entry of book.index) {
      if (/weak|strong|important|key|best|crucial|proves/i.test(entry.description)) {
        problems.push(`an index description reads as an assessment: ${entry.description}`);
      }
    }

    if (problems.length === 0) {
      pass(
        `the exhibit book's index points at each exhibit's tab page, followed by its first page, ` +
          `every exhibit page stamped and every page numbered "Page N of M", verified by reading the finished ` +
          `${book.pageCount}-page PDF back; the cover carries court, office, file number, parties and whose book; ` +
          `the unmergeable one keeps its tab with an explanation`,
      );
    } else {
      fail("the exhibit book's index does not match its pages", problems.join("\n"));
    }
  }

  // ---- 6. each court's cover, the site's words, and the page numbers it shows ----
  {
    const problems: string[] = [];
    const sc = exhibitBookHeading("small-claims");
    const civil = exhibitBookHeading("civil");
    const family = exhibitBookHeading("family");
    if (sc.lines.join(" / ") !== "ONTARIO / Superior Court of Justice / Small Claims Court" || sc.fileNumber !== "Claim No.") problems.push(`Small Claims heading: ${sc.lines.join(" / ")}, ${sc.fileNumber}`);
    if (civil.lines.join(" / ") !== "ONTARIO / Superior Court of Justice" || civil.lines.includes("Small Claims Court")) problems.push(`Civil heading: ${civil.lines.join(" / ")}`);
    if (family.lines.some((line) => /Superior Court|Small Claims/.test(line))) problems.push(`Family heading names a court the case does not hold: ${family.lines.join(" / ")}`);
    const familyWords = { starts: "Applicant", responds: "Respondent" };
    if (exhibitBookTitle({ courtPath: "family", side: "responding", yourName: "Dana Roy" }) !== "EXHIBIT BOOK OF THE RESPONDENT, Dana Roy") problems.push("the Family respondent's title");
    if (exhibitBookTitle({ courtPath: "small-claims", side: "bringing", yourName: "Jonathan Okonkwo" }) !== "EXHIBIT BOOK OF THE PLAINTIFF, Jonathan Okonkwo") problems.push("the plaintiff's title");
    if (exhibitBookTitle({ courtPath: "small-claims", side: null, yourName: "X" }) !== "EXHIBIT BOOK") problems.push("a title guessing the side");

    // A Family book, built and read back: its cover's own words.
    const familyBook = await buildExhibitBook(
      { courtPath: "family", courtOffice: null, courtFileNumber: null, plaintiff: "Alex Roy", defendant: "Dana Roy", sideWords: familyWords, side: "responding", yourName: "Dana Roy" },
      [{ id: "f1", exhibitNumber: 1, exhibitSuffix: null, userLabel: "Bank statement", originalName: "b.docx", userType: null, userDate: "2026-02-01", mime: "application/msword", bytes: new Uint8Array([1]) }],
      { preparedOn: "2026-12-21" },
    );
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    const loading = pdfjs.getDocument({ data: familyBook.bytes, disableFontFace: true, useSystemFonts: false, verbosity: pdfjs.VerbosityLevel.ERRORS });
    const read = await loading.promise;
    const cover = (await (await read.getPage(1)).getTextContent()).items.map((item) => ("str" in item ? item.str : "")).join(" ");
    await loading.destroy();
    for (const expected of ["ONTARIO", "Court File No.: ________", "BETWEEN: Alex Roy", "Applicant(s)", "Dana Roy", "Respondent(s)", "EXHIBIT BOOK OF THE RESPONDENT, Dana Roy", "Prepared December 21, 2026", `Page 1 of ${familyBook.pageCount}`]) {
      if (!cover.includes(expected)) problems.push(`the Family cover does not print ${JSON.stringify(expected)}`);
    }
    if (/Plaintiff|Defendant|Small Claims/.test(cover)) problems.push("the Family cover prints another court's words");

    // The page numbers the site shows after building are the PDF's own (the route's header, read back by the screen).
    const pages = exhibitBookPagesOf(exhibitBookPagesHeader([{ label: "1", page: 3 }, { label: "4A", page: 12 }, { label: "5", page: null }]));
    if (pages.get("1") !== 3 || pages.get("4A") !== 12 || pages.has("5")) problems.push(`the page-number header does not round trip: ${JSON.stringify([...pages])}`);

    const root = path.resolve(__dirname, "../..");
    const screen = readSource(path.join(root, "app/cases/_components/CaseWorkspace.tsx"), "utf8");
    const route = readSource(path.join(root, "app/api/workspace/exhibit-book/route.ts"), "utf8");
    if (!/EXHIBIT_BOOK_WORDS\.building/.test(screen) || !/EXHIBIT_BOOK_WORDS\.ready\(built\.pages\)/.test(screen) || !/EXHIBIT_BOOK_WORDS\.open/.test(screen) || !/EXHIBIT_BOOK_WORDS\.download/.test(screen)) problems.push("the screen does not say building, then ready with Open and Download");
    if (!/fetched\.message \?\? EXHIBIT_BOOK_WORDS\.failed/.test(screen)) problems.push("a failed build is not said in words");
    if (!/built\?\.pageOf\.get\(entry\.label\) \?\? entry\.page/.test(screen)) problems.push("the site's index does not show the built PDF's page numbers");
    if (!/\[EXHIBIT_BOOK_PAGES_HEADER\]: String\(book\.pageCount\)/.test(route) || !/\[EXHIBIT_BOOK_INDEX_HEADER\]: exhibitBookPagesHeader\(book\.index\)/.test(route)) problems.push("the route does not send the page count and the index's pages");
    for (const word of [EXHIBIT_BOOK_WORDS.building, EXHIBIT_BOOK_WORDS.failed, "Your exhibit book is ready"]) if (screen.includes(word)) problems.push(`the screen keeps its own copy of "${word}"`);
    const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? (entry.name === "node_modules" ? [] : walk(path.join(dir, entry.name))) : /\.(ts|tsx)$/.test(entry.name) ? [path.join(dir, entry.name)] : []));
    const untitled = [...walk(path.join(root, "app")), ...walk(path.join(root, "src"))].filter((file) => /["'`]Untitled case/.test(readSource(file, "utf8")));
    if (untitled.length) problems.push(`"Untitled case" is still written in: ${untitled.map((file) => path.relative(root, file)).join(", ")}`);

    if (problems.length === 0) pass("each court's cover (Small Claims, Civil, Family) prints its own heading and party words and the title by side; the site says building, then ready with its page count, Open and Download, and shows the PDF's page numbers; no \"Untitled case\"");
    else fail("the exhibit book's cover or the site's words about it", problems.join("\n"));
  }
}

void main()
  .catch((error: unknown) => {
    fail("the organisation suite threw", error instanceof Error ? error.message : String(error));
  })
  .finally(() => {
    console.log("");
    if (failures > 0) {
      console.log(`${failures} FAILURE(S).`);
      process.exitCode = 1;
    } else {
      console.log("All checks passed.");
    }
    console.log("");
  });
