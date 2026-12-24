/**
 * A DOCUMENT'S LINKS TO CHECKLIST ITEMS, SET IN ITS OWN DETAILS (round of 15 Dec 2026, G4: "Exhibit number and evidence
 * links can be set in each document's own details (today only under Exhibit book and on the results page)").
 *
 * What it checks, with no network, no database and no AI:
 *   1. readDocumentLinks (evidence/documentLinks.ts) takes the request's `links` only when well formed: absent is none; a
 *      non-array, an empty id, a document id that is not a UUID, or too many items is refused.
 *   2. flowWithDocumentLinks applies a link with the one writer, exactly as the results page does (withElements, then
 *      recordLinkedDocuments): the same element map either way; an item the map lacks is added; an emptied list unlinks;
 *      the rest of the flow section and every other item are kept.
 *   3. linksForDocument sends only the items whose tick changed, each with its whole list (this document added or taken
 *      out of the links that still point at a document the case holds).
 *   4. Through factSave.ts saveFactWrites (what POST /api/cases/facts runs), with a stand-in database: links sent with no
 *      fact writes are saved in the case file's element map, and the evidence record (Check my case file, the drafts)
 *      then says the document is linked to that item.
 *   5. The wiring, read from the source: the route reads the links, checks every linked document is the person's own in
 *      the case and not a court decision, BEFORE it saves; the details panel lists the items through scResults and reads
 *      each link through linkedNow, saves through linksForDocument to /api/cases/facts, and keeps its words in flowCopy.
 *
 * WHAT FAILURE THIS CATCHES: a second way of writing a link (a copy of recordLinkedDocuments, or a list of items the
 * results page does not show); a link to a document that is not the person's, or a court decision, saved from a case
 * page; a details-panel link the results page and Check my case file then do not see.
 */
import { readFileSync } from "node:fs";
import { flowWithDocumentLinks, linksForDocument, readDocumentLinks } from "../../src/lib/case-system/evidence/documentLinks";
import { recordLinkedDocuments, withElements } from "../../src/lib/case-system/intake/depth/elementStateMap";
import { saveFactWrites } from "../../src/lib/case-system/caseFile/factSave";
import { caseFileOfMaster } from "../../src/lib/case-system/caseFile/caseFileOfMaster";
import { evidenceRecordOf } from "../../src/lib/case-system/evidence/evidenceRecord";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
};

const DOC_A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const DOC_B = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

// 1.
const none = readDocumentLinks({});
check("1. no links in the request is none", none.ok && none.links.length === 0);
const good = readDocumentLinks({ links: [{ elementId: "el-1", elementName: " The agreement ", documentIds: [DOC_A, DOC_A] }] });
check("1. a well-formed link is read, its name trimmed, its ids once", good.ok && good.links[0].elementName === "The agreement" && good.links[0].documentIds.length === 1, JSON.stringify(good));
for (const [why, links] of [
  ["not a list", { elementId: "el-1" }],
  ["an empty element id", [{ elementId: " ", elementName: "x", documentIds: [] }]],
  ["a document id that is not a UUID", [{ elementId: "el-1", elementName: "x", documentIds: ["../etc"] }]],
  ["too many items", Array.from({ length: 61 }, (_, index) => ({ elementId: `el-${index}`, elementName: "x", documentIds: [] }))],
] as const) check(`1. refused: ${why}`, !readDocumentLinks({ links }).ok);

// 2.
const flow = { other: "kept", elementStates: withElements({}, [{ id: "el-2", name: "The amount" }]) };
const viaPanel = flowWithDocumentLinks(flow, [{ elementId: "el-1", elementName: "The agreement", documentIds: [DOC_A] }]);
const viaResults = recordLinkedDocuments(withElements(flow.elementStates, [{ id: "el-1", name: "The agreement" }]), { elementId: "el-1", documentIds: [DOC_A] });
check("2. the same element map as the results page's save", JSON.stringify(viaPanel.elementStates) === JSON.stringify(viaResults), JSON.stringify(viaPanel.elementStates));
const map = viaPanel.elementStates as Record<string, { documentIds?: string[]; state?: string; elementName?: string }>;
check("2. an item the map lacked is added, linked, recorded as provided", map["el-1"]?.elementName === "The agreement" && map["el-1"]?.state === "provided" && map["el-1"]?.documentIds?.[0] === DOC_A, JSON.stringify(map["el-1"]));
check("2. the rest of the flow section and every other item are kept", viaPanel.other === "kept" && Boolean(map["el-2"]));
const unlinked = flowWithDocumentLinks(viaPanel, [{ elementId: "el-1", elementName: "The agreement", documentIds: [] }]).elementStates as typeof map;
check("2. an emptied list unlinks", unlinked["el-1"]?.documentIds === undefined, JSON.stringify(unlinked["el-1"]));

// 3.
const items = [
  { elementId: "el-1", elementName: "The agreement", current: [DOC_B] },
  { elementId: "el-2", elementName: "The amount", current: [DOC_A, DOC_B] },
  { elementId: "el-3", elementName: "The notice", current: [] },
];
const changes = linksForDocument(DOC_A, items, new Set(["el-1", "el-2"]));
check("3. only the item whose tick changed is sent, with its whole list", JSON.stringify(changes) === JSON.stringify([{ elementId: "el-1", elementName: "The agreement", documentIds: [DOC_B, DOC_A] }]), JSON.stringify(changes));
const off = linksForDocument(DOC_A, items, new Set());
check("3. a tick taken off takes this document out, keeping the others", JSON.stringify(off) === JSON.stringify([{ elementId: "el-2", elementName: "The amount", documentIds: [DOC_B] }]), JSON.stringify(off));

// 4.
async function throughTheSave() {
  const CASE_ID = "11111111-1111-4111-8111-111111111111";
  const REV = "22222222-2222-4222-8222-222222222222";
  type Row = { master_result: Record<string, unknown>; updated_at: string };
  const db = { row: { master_result: { intakeCheckpoint: { version: 1, flowId: CASE_ID, courtPath: "small-claims", revision: REV, sections: { story: { text: "Synthetic story." }, flow: { elementStates: {} } } } }, updated_at: "t1" } as Row };
  const chain = (kind: "select" | "update", values?: Record<string, unknown>) => {
    const filters: Record<string, string> = {};
    const self = {
      eq(column: string, value: string) { filters[column] = value; return self; },
      async maybeSingle() { return { data: { master_result: db.row.master_result, updated_at: db.row.updated_at }, error: null }; },
      async select() {
        if (kind !== "update" || filters.updated_at !== db.row.updated_at) return { data: [], error: null };
        db.row = { master_result: values!.master_result as Record<string, unknown>, updated_at: `${db.row.updated_at}+` };
        return { data: [{ id: CASE_ID }], error: null };
      },
    };
    return self;
  };
  const client = { from: () => ({ select: () => chain("select"), update: (values: Record<string, unknown>) => chain("update", values) }) };
  const outcome = await saveFactWrites(client as never, { caseId: CASE_ID, userId: "u1", court: "small-claims" }, [], undefined, [], undefined, [{ elementId: "el-1", elementName: "The agreement", documentIds: [DOC_A] }]);
  const sections = (db.row.master_result.intakeCheckpoint as { sections: Record<string, Record<string, unknown>> }).sections;
  const saved = (sections.flow?.elementStates as Record<string, { documentIds?: string[] }> | undefined)?.["el-1"];
  check("4. links sent with no fact writes are saved in the case file's element map", outcome.ok && saved?.documentIds?.[0] === DOC_A, JSON.stringify({ outcome, saved }));
  const record = evidenceRecordOf(caseFileOfMaster(db.row.master_result, "small-claims"), [{ id: DOC_A, label: "The contract" }]);
  check("4. the evidence record (Check my case file, the drafts) says the document is linked to the item", JSON.stringify(record.documents.find((doc) => doc.id === DOC_A)?.linkedTo) === JSON.stringify(["The agreement"]), JSON.stringify(record.documents));
}

// 5.
const route = readFileSync("app/api/cases/facts/route.ts", "utf8");
const panel = readFileSync("app/cases/_components/CaseWorkspace.tsx", "utf8");
const docCheck = route.indexOf('.from("workspace_documents")');
check("5. the route reads the links and checks each document is the person's own in the case, not a court decision, before it saves",
  /readDocumentLinks\(body\)/.test(route) && docCheck > 0 && /COURT_DECISION_TYPE/.test(route) && /\.eq\("case_id", caseId\)\.is\("deleted_at", null\)/.test(route) && docCheck < route.indexOf("await saveFactWrites(") && /linked\.links[,)]/.test(route));
const linksPanel = panel.slice(panel.indexOf("function DocumentLinks("), panel.indexOf("function ExhibitNumbering("));
check("5. the details panel lists the results page's items and reads each link through linkedNow",
  /scResults\(caseFileOfMaster\(/.test(linksPanel) && /linkedNow\(line, existing\)/.test(linksPanel) && /\.\.\.results\.elements, \.\.\.results\.raise/.test(linksPanel));
check("5. it saves through linksForDocument to /api/cases/facts, and reads the case again",
  /linksForDocument\(documentId, items, ticked\)/.test(linksPanel) && /fetch\("\/api\/cases\/facts"/.test(linksPanel) && /home\.reload\(\)/.test(linksPanel));
check("5. it writes no link itself and keeps its words in flowCopy",
  !/recordLinkedDocuments|elementStates/.test(linksPanel) && /DOCUMENT_LINKS\.question/.test(linksPanel) && !/Which checklist items does this document show\?/.test(panel));
check("5. the details panel draws it for the case's evidence only (never a court decision)", /evidenceIds\.includes\(document\.id\) \? <DocumentLinks/.test(panel));

void throughTheSave().then(() => {
  if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
  console.log("\nA document's links are set in its own details through the one writer, and every screen sees them.");
});
