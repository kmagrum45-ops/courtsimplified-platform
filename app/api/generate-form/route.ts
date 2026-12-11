import { withConfirmedGuidance } from "@/src/lib/security/intakeGuidanceGate";
import { NextResponse } from "next/server";
import { FORM_COMPLETION_PAUSED_MESSAGE } from "../../../src/lib/content-library/phaseScope";
import { featureOnForRequest } from "../../../src/lib/case-system/policy/switchViewer";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { UnprintableText, printableValues, unprintableMessage } from "../../../src/lib/case-system/forms/printableText";
import { createClient } from "@supabase/supabase-js";

import { getCanonicalFormLookup } from "../../../src/lib/case-system/formsSelectedCase";
import { normalizeFormNumber } from "@/src/lib/case-system/utils";
import {
  getAuthenticatedOwnedCase,
  getAuthenticatedUser,
  type AuthenticatedOwnedCase,
} from "../../../src/lib/supabase/serverAuth";
import { caseFileOfMaster, heldWordsOf, otherPartyHeldOfMaster, otherPartyOfMaster } from "../../../src/lib/case-system/caseFile/caseFileOfMaster";
import { stillNeeded } from "../../../src/lib/case-system/caseFile/factStatus";
import { courtOfficeOf } from "../../../src/lib/case-system/caseFile/courtCity";
import { confirmedOnly } from "../../../src/lib/case-system/caseFile/caseFile";
import { knownSideOf, type CaseFile, type SlotFact } from "../../../src/lib/case-system/caseFile/caseFile";
import { safeError } from "@/src/lib/logging/safeLog";
import { partyBoxOf, partyBoxValue, type PartyDetails } from "../../../src/lib/case-system/forms/pdfPartyBoxes";
import type { Side } from "../../../src/lib/case-system/caseFile/side";
import { SIDE_NEEDED_FIRST } from "../../../src/lib/case-system/copy/flowCopy";

type CourtPath = "family" | "small-claims" | "civil";

type IncomingData = {
  canonicalFormId?: string;
  courtType?: CourtPath;
  caseId?: string | null;
  master_result?: unknown;
  [key: string]: unknown;
};

type CleanCourtForm = {
  canonical_form_id: string;
  court_type: CourtPath;
  form_number: string | null;
  official_title: string | null;
  pdf_path: string | null;
  word_path: string | null;
  form_group: string | null;
  procedure_stage: string | null;
  purpose: string | null;
};

type PdfInspection = {
  pageCount: number;
  fieldCount: number;
  fieldNames: string[];
  hasAcroForm: boolean;
  likelyXfa: boolean;
  strategy: "acroform" | "xfa" | "flattened" | "unsupported" | "unknown";
};

type OverlayField = {
  field_key: string;
  field_label: string | null;
  page_number: number;
  x_position: number;
  y_position: number;
  font_size: number | null;
};

type CaseValues = {
  /**
   * The person's own details and the other party's, whichever side each is on. Which BOX each goes into is decided by the
   * person's side from the case file (pdfPartyBoxes.ts partyBoxValue), never by assuming the person is the plaintiff
   * (round 11, rows 86 and 114).
   */
  yourName: string;
  yourAddress: string;
  yourPhone: string;
  yourEmail: string;
  otherPartyName: string;
  otherPartyAddress: string;
  otherPartyPhone: string;
  otherPartyEmail: string;
  /** The side the case file holds, or null while it is not answered (then no form is generated for a saved case). */
  side: Side | null;
  childNames: string;
  courtLocation: string;
  courtFileNumber: string;
  amountClaimed: string;
  facts: string;
  timeline: string;
  evidenceSummary: string;
  requestedResult: string;
  proceduralStage: string;
  caseType: string;
  formPurpose: string;
};

type FillDiagnostic = {
  target: string;
  source: "acroform" | "overlay";
  mappedKey: string;
  valuePresent: boolean;
  filled: boolean;
  reason: string;
};

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

const MAX_GENERATE_FORM_REQUEST_BYTES = 8_000;
const GENERATE_FORM_REQUEST_FIELDS = new Set([
  "canonicalFormId",
  "courtType",
  "caseId",
]);
const CASE_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type GenerateFormRequest = {
  canonicalFormId: string;
  courtType: CourtPath;
  caseId?: string;
};

type GenerateFormAuthorization =
  | { request: GenerateFormRequest; ownedCase: AuthenticatedOwnedCase | null }
  | { error: string; status: number };

type GenerateFormDependencies = {
  authenticate: typeof getAuthenticatedUser;
  loadOwnedCase: typeof getAuthenticatedOwnedCase;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function parseGenerateFormRequest(value: unknown): GenerateFormRequest | null {
  if (
    !isRecord(value) ||
    Object.keys(value).some((key) => !GENERATE_FORM_REQUEST_FIELDS.has(key))
  ) {
    return null;
  }

  const lookup = getCanonicalFormLookup({
    canonicalFormId: value.canonicalFormId,
    courtType: value.courtType,
  });
  const rawCaseId = value.caseId;

  if (
    !lookup ||
    (rawCaseId !== undefined &&
      (typeof rawCaseId !== "string" || !CASE_ID_PATTERN.test(rawCaseId)))
  ) {
    return null;
  }

  return {
    canonicalFormId: lookup.canonicalFormId,
    courtType: lookup.courtType,
    ...(typeof rawCaseId === "string" ? { caseId: rawCaseId } : {}),
  };
}

export async function resolveGenerateFormAuthorization(
  request: Request,
  body: unknown,
  dependencies: GenerateFormDependencies = {
    authenticate: getAuthenticatedUser,
    loadOwnedCase: getAuthenticatedOwnedCase,
  },
): Promise<GenerateFormAuthorization> {
  const parsed = parseGenerateFormRequest(body);

  if (!parsed) {
    return { error: "A valid form generation request is required.", status: 400 };
  }

  if (!parsed.caseId) {
    return { request: parsed, ownedCase: null };
  }

  const user = await dependencies.authenticate(request);
  if (!user) {
    return { error: "Sign in to generate a form for a saved case.", status: 401 };
  }

  const ownedCase = await dependencies.loadOwnedCase(request, user, parsed.caseId);
  if (!ownedCase || ownedCase.court_path !== parsed.courtType) {
    return {
      error: "The selected case could not be used for this form.",
      status: 404,
    };
  }

  return { request: parsed, ownedCase };
}

/**
 * The boxes that are not a party's detail, by the words their name may hold. A party's own boxes (plaintiff, defendant,
 * applicant, respondent, your name, other party) are read by pdfPartyBoxes.ts instead, and put the right party in each by the
 * person's side: none is listed here, so no alias can send the person to the plaintiff's box.
 */
type PartyValueKey = "yourName" | "yourAddress" | "yourPhone" | "yourEmail" | "otherPartyName" | "otherPartyAddress" | "otherPartyPhone" | "otherPartyEmail" | "side";
const FIELD_ALIASES: Record<Exclude<keyof CaseValues, PartyValueKey>, string[]> = {
  childNames: [
    "child",
    "children",
    "childname",
    "childrennames",
    "namesofchildren",
  ],
  courtLocation: [
    "courtlocation",
    "court",
    "location",
    "city",
    "municipality",
    "placeofcourt",
  ],
  courtFileNumber: [
    "courtfilenumber",
    "filenumber",
    "claimnumber",
    "applicationnumber",
    "casenumber",
    "courtfile",
  ],
  amountClaimed: [
    "amountclaimed",
    "claimamount",
    "amount",
    "damages",
    "moneyclaimed",
    "totalclaimed",
  ],
  facts: [
    "facts",
    "details",
    "reasons",
    "reason",
    "story",
    "claimdetails",
    "background",
    "summary",
  ],
  timeline: [
    "timeline",
    "chronology",
    "dates",
    "events",
  ],
  evidenceSummary: [
    "evidence",
    "evidencesummary",
    "documents",
    "attachments",
    "exhibits",
  ],
  requestedResult: [
    "orders",
    "order",
    "relief",
    "remedy",
    "request",
    "requestedresult",
    "whatyouwant",
  ],
  proceduralStage: [
    "stage",
    "proceduralstage",
    "step",
    "currentstage",
  ],
  caseType: [
    "casetype",
    "courtpath",
    "path",
    "mattertype",
  ],
  formPurpose: [
    "purpose",
    "formpurpose",
  ],
};

function safe(value: unknown, fallback = "") {
  const text = String(value ?? "").trim();
  return text.length ? text : fallback;
}

function normalize(value: unknown) {
  return String(value || "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]/g, "");
}

function cleanText(value: unknown) {
  return String(value ?? "")
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function extractFormNumber(label: string) {
  const cleaned = String(label || "").replace(/[–—]/g, "-");
  const match = cleaned.match(
    /\b(?:form\s*)?([0-9]+[a-z]?(?:\.[0-9]+)?[a-z]?)\b/i,
  );

  return match ? normalize(match[1].replace(/^form\s*/i, "")) : "";
}

function titleCaseFromSlug(value: string) {
  return String(value || "")
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function inferTitleFromPath(filePath: string) {
  const fileName = String(filePath || "").split("/").pop() || "";
  const withoutExtension = fileName.replace(/\.[a-z0-9]+$/i, "");
  const withoutLeadingNumber = withoutExtension.replace(
    /^[a-z]*-?[0-9]+[a-z]?(?:\.[0-9]+)?[a-z]?[-_\s]*/i,
    "",
  );

  return titleCaseFromSlug(withoutLeadingNumber || withoutExtension);
}

function displayFormNumber(form: CleanCourtForm) {
  const raw = safe(form.form_number);

  if (!raw) return "";

  return raw.toLowerCase().startsWith("form ") ? raw : `Form ${raw}`;
}

function displayFormTitle(form: CleanCourtForm) {
  return safe(
    form.official_title,
    inferTitleFromPath(form.pdf_path || form.word_path || ""),
  );
}

function getPrimaryPdfPath(form: CleanCourtForm) {
  return safe(form.pdf_path);
}

function getFallbackWordPath(form: CleanCourtForm) {
  return safe(form.word_path);
}

function formSearchText(form: CleanCourtForm) {
  return normalize(
    [
      displayFormNumber(form),
      displayFormTitle(form),
      form.form_group || "",
      form.procedure_stage || "",
      form.purpose || "",
      form.pdf_path || "",
      form.word_path || "",
    ].join(" "),
  );
}

function isExactFormNumberMatch(form: CleanCourtForm, wantedNumber: string) {
  if (!wantedNumber) return false;

  const actualNumber = normalizeFormNumber(form.form_number || "");
  return actualNumber === wantedNumber;
}

function getRecordValue(source: unknown, keys: string[]) {
  if (!source || typeof source !== "object") return "";

  const record = source as Record<string, unknown>;

  for (const key of keys) {
    const direct = record[key];

    if (direct !== undefined && direct !== null && safe(direct)) {
      return safe(direct);
    }
  }

  return "";
}

function deepPick(source: unknown, keys: string[]): string {
  if (!source || typeof source !== "object") return "";

  const queue: unknown[] = [source];
  const seen = new Set<unknown>();

  while (queue.length > 0) {
    const current = queue.shift();

    if (!current || typeof current !== "object" || seen.has(current)) {
      continue;
    }

    seen.add(current);

    const record = current as Record<string, unknown>;

    for (const key of keys) {
      if (record[key] !== undefined && record[key] !== null && safe(record[key])) {
        return safe(record[key]);
      }
    }

    for (const value of Object.values(record)) {
      if (value && typeof value === "object") {
        queue.push(value);
      }
    }
  }

  return "";
}

function arrayText(source: unknown, keys: string[]) {
  const found: string[] = [];

  if (!source || typeof source !== "object") return "";

  const queue: unknown[] = [source];
  const seen = new Set<unknown>();

  while (queue.length > 0) {
    const current = queue.shift();

    if (!current || typeof current !== "object" || seen.has(current)) {
      continue;
    }

    seen.add(current);

    const record = current as Record<string, unknown>;

    for (const key of keys) {
      const value = record[key];

      if (Array.isArray(value)) {
        const joined = value
          .map((item) => {
            if (typeof item === "string") return item;
            if (item && typeof item === "object") {
              return cleanText(
                (item as Record<string, unknown>).name ||
                  (item as Record<string, unknown>).title ||
                  (item as Record<string, unknown>).label ||
                  (item as Record<string, unknown>).description ||
                  JSON.stringify(item),
              );
            }

            return cleanText(item);
          })
          .filter(Boolean)
          .join("; ");

        if (joined) found.push(joined);
      } else if (typeof value === "string" && value.trim()) {
        found.push(value);
      }
    }

    for (const nested of Object.values(record)) {
      if (nested && typeof nested === "object") {
        queue.push(nested);
      }
    }
  }

  return found.filter(Boolean).slice(0, 8).join("; ");
}

async function findFormFromCleanView(data: GenerateFormRequest) {
  const lookup = getCanonicalFormLookup({
    canonicalFormId: data.canonicalFormId,
    courtType: data.courtType,
  });

  if (!lookup) return null;

  const { data: form, error } = await supabase
    .from("court_form_clean_view")
    .select(
      "canonical_form_id, court_type, form_number, official_title, pdf_path, word_path, form_group, procedure_stage, purpose",
    )
    .eq("canonical_form_id", lookup.canonicalFormId)
    .eq("court_type", lookup.courtType)
    .maybeSingle();

  if (error) {
    throw new Error("Could not resolve the requested catalog form.");
  }

  return (form as CleanCourtForm | null) || null;
}

/**
 * A saved case whose side the case file does not hold gets no generated form: nobody is taken to be the plaintiff (round 11,
 * rows 86 and 114). Exported for test:side-forms.
 */
export function sideNeededForForm(masterResult: unknown, courtType: CourtPath): boolean {
  return knownSideOf(caseFileOfMaster(masterResult || {}, courtType)) === null;
}

/** Exported for test:no-names-to-model: the form is filled from the case file, names included, with no model. */
export function getCaseValues(masterResult: unknown, courtType: CourtPath): CaseValues {
  const data: IncomingData = { courtType, master_result: masterResult || {} };
  const extra =
    masterResult && typeof masterResult === "object"
      ? (masterResult as Record<string, unknown>)
      : {};
  const allSources = {
    ...extra,
    ...data,
    master_result: masterResult,
  };

  // The person's own name, from side-neutral keys only: no key named for the plaintiff, claimant or applicant (a person who
  // was sued is not one; which BOX the name goes in is decided by the person's side, pdfPartyBoxes.ts).
  const yourName = safe(
    data.yourName ||
      extra.yourName ||
      deepPick(allSources, ["yourName", "fullName"]),
  );

  /*
   * THE OTHER PARTY AND WHAT THEY WANT, THROUGH THE CASE FILE (G1a, 1 Nov). A filed form is the last
   * place a removed name may reappear: once the case file says anything of the other party (its fact
   * record, the person's "Change", their answer), that is the name, and "" after a removal -- no
   * search of the saved row brings an older copy back. Only when it says nothing (an older saved case)
   * are the row's own name keys searched.
   */
  const file = caseFileOfMaster(masterResult, courtType);
  // An amount held from the story and not yet confirmed fills no box (site owner, 9 Dec 2026; caseFile.ts storyPending):
  // blank, never an older copy beside it (everywhere review of #715, finding 5).
  const heldAmount = file.amount.storyPending ? ({ held: true, words: "" } as const) : heldWordsOf(file, "amount");
  const otherPartyName = safe(
    // The one owner (caseFile/otherParty.ts, through otherPartyOfMaster): the record, the case file's answer, an older copy only when none is held.
    otherPartyHeldOfMaster(masterResult, courtType, file).settled
      ? ""
      : otherPartyOfMaster(masterResult, courtType, file),
  );
  // The side, as the case file holds it (side.ts, the one owner's order): null while it is not answered.
  const side = knownSideOf(file);

  /*
   * "summary" REMOVED from this fallback chain, 2026-09-23.
   *
   * The destination is a PDF the user prints and files at a court counter, so
   * the bar for what may land here is the highest in the product.
   *
   * `deepPick(..., "summary")` could resolve to `analysis.summary`, which is
   * `buildSummary()`'s output — and that carried model prose until the same
   * review. The other four keys are the user's own account of what happened,
   * which is exactly what a court form's fact field should contain.
   *
   * It fired only when every earlier key was empty, so this was a narrow path.
   * It is removed rather than guarded because there is no version of "the
   * model's summary of your case" that belongs on a filed document.
   */
  const facts = safe(
    data.facts ||
      extra.facts ||
      extra.story ||
      extra.caseSummary ||
      deepPick(allSources, ["facts", "story", "caseSummary"]),
  );

  const timeline = safe(
    data.timeline ||
      extra.timeline ||
      deepPick(allSources, ["timeline", "chronology"]),
  );

  const evidenceSummary = safe(
    data.evidence ||
      extra.evidence ||
      arrayText(allSources, ["evidence", "exhibits", "evidenceItems"]),
  );

  const heldWants = file.wants.storyPending ? ({ held: true, words: "" } as const) : file.wants.changed ? heldWordsOf(file, "wants") : ({ held: false } as const);
  const requestedResult = safe(
    heldWants.held ? heldWants.words : data.goal ||
      extra.goal ||
      extra.ordersRequested ||
      extra.requestedResult ||
      deepPick(allSources, ["goal", "ordersRequested", "requestedResult", "relief"]),
  );

  const childNames = safe(
    extra.childNames ||
      arrayText(allSources, ["children", "childNames", "childrenNames"]),
  );

  return {
    yourName,
    yourAddress: safe(
      extra.yourAddress ||
        extra.address ||
        deepPick(allSources, ["yourAddress", "address"]),
    ),
    yourPhone: safe(
      extra.yourPhone ||
        extra.phone ||
        deepPick(allSources, ["yourPhone", "phone"]),
    ),
    yourEmail: safe(
      extra.yourEmail ||
        extra.email ||
        deepPick(allSources, ["yourEmail", "email"]),
    ),
    otherPartyName,
    otherPartyAddress: safe(
      extra.otherPartyAddress ||
        deepPick(allSources, ["otherPartyAddress"]),
    ),
    otherPartyPhone: safe(
      extra.otherPartyPhone ||
        deepPick(allSources, ["otherPartyPhone"]),
    ),
    otherPartyEmail: safe(
      extra.otherPartyEmail ||
        deepPick(allSources, ["otherPartyEmail"]),
    ),
    side,
    childNames,
    // Small Claims: the court office the case holds, from its one owner (caseFile/courtCity.ts courtOfficeOf), in the words
    // every page shows; nothing when it holds none. Never the city where the person lives (extra.city, the home page's box):
    // that printed the person's home town as the court (places list fix-court-office-one-owner, row 4).
    courtLocation: safe(
      courtType === "small-claims"
        // Read from the confirmed file: an office the story gives and the person has not confirmed fills no box (site owner,
        // 9 Dec 2026; second review of #715, finding 1).
        ? courtOfficeOf(confirmedOnly(file)).words
        : extra.courtLocation ||
            extra.court ||
            deepPick(allSources, ["courtLocation", "court"]),
    ),
    courtFileNumber: safe(
      extra.claimNumber ||
        extra.courtFileNumber ||
        extra.fileNumber ||
        deepPick(allSources, ["claimNumber", "courtFileNumber", "fileNumber"]),
    ),
    // The record's amount when it holds one (the person's answer, or "" once removed or "not sure"): never an older copy
    // beside it (Chrome milestone pass 2: drafts and forms kept $5,468.45 after a change to $5,100).
    amountClaimed: safe(
      heldAmount.held ? heldAmount.words :
      extra.amountClaimed ||
        extra.claimAmount ||
        extra.amount ||
        deepPick(allSources, ["amountClaimed", "claimAmount", "amount", "damages"]),
    ),
    facts,
    timeline,
    evidenceSummary,
    requestedResult,
    proceduralStage: safe(
      extra.proceduralStage ||
        extra.stage ||
        deepPick(allSources, ["proceduralStage", "currentStage", "stage"]),
    ),
    caseType: safe(
      data.courtType ||
        extra.courtPath ||
        deepPick(allSources, ["courtPath", "casePath", "path", "caseType"]),
    ),
    formPurpose: safe(extra.formPurpose || deepPick(allSources, ["formPurpose", "purpose"])),
  };
}

/**
 * The person's details and the other party's, as the box reader takes them (pdfPartyBoxes.ts partyBoxValue).
 */
const personOf = (values: CaseValues): PartyDetails => ({ Name: values.yourName, Address: values.yourAddress, Phone: values.yourPhone, Email: values.yourEmail });
const otherOf = (values: CaseValues): PartyDetails => ({ Name: values.otherPartyName, Address: values.otherPartyAddress, Phone: values.otherPartyPhone, Email: values.otherPartyEmail });

/** A box that is a party's detail: the value for the box's own party, by the person's side (null side: empty for a plaintiff or defendant box). */
function partyValueByKey(key: string, values: CaseValues): { key: keyof CaseValues; value: string } | null {
  const box = partyBoxOf(key);
  if (!box) return null;
  const mapped = `${box.party === "yours" ? "your" : box.party === "other" ? "otherParty" : box.party}${box.detail}` as keyof CaseValues;
  return { key: mapped, value: safe(partyBoxValue(box, values.side, personOf(values), otherOf(values))) };
}

function getValueByKey(key: string, values: CaseValues) {
  const normalizedKey = normalize(key);
  const party = partyValueByKey(key, values);
  if (party) return party;

  for (const [caseValueKey, aliases] of Object.entries(FIELD_ALIASES)) {
    const typedKey = caseValueKey as keyof CaseValues;

    if (
      normalize(caseValueKey) === normalizedKey ||
      aliases.some((alias) => normalizedKey.includes(alias) || alias.includes(normalizedKey))
    ) {
      return {
        key: typedKey,
        value: safe(values[typedKey]),
      };
    }
  }

  const directKey = key as keyof CaseValues;

  if (values[directKey]) {
    return {
      key: directKey,
      value: safe(values[directKey]),
    };
  }

  return {
    key: "" as keyof CaseValues,
    value: "",
  };
}

export function pickValueForField(fieldName: string, values: CaseValues) {
  const name = normalize(fieldName);

  const aliasMatch = getValueByKey(name, values);

  if (aliasMatch.value) return aliasMatch;
  // A party's box with nothing to put in it stays empty: it never falls through to another party's detail.
  if (partyBoxOf(fieldName)) return aliasMatch;

  if (name.includes("amount") || name.includes("damages")) {
    return {
      key: "amountClaimed" as keyof CaseValues,
      value: values.amountClaimed,
    };
  }

  if (name.includes("file") && name.includes("number")) {
    return {
      key: "courtFileNumber" as keyof CaseValues,
      value: values.courtFileNumber,
    };
  }

  if (name.includes("court") && name.includes("location")) {
    return {
      key: "courtLocation" as keyof CaseValues,
      value: values.courtLocation,
    };
  }

  if (name.includes("child") || name.includes("children")) {
    return {
      key: "childNames" as keyof CaseValues,
      value: values.childNames,
    };
  }

  if (name.includes("timeline") || name.includes("chronology")) {
    return {
      key: "timeline" as keyof CaseValues,
      value: values.timeline,
    };
  }

  if (name.includes("evidence") || name.includes("exhibit")) {
    return {
      key: "evidenceSummary" as keyof CaseValues,
      value: values.evidenceSummary,
    };
  }

  if (name.includes("facts") || name.includes("details") || name.includes("reason")) {
    return {
      key: "facts" as keyof CaseValues,
      value: values.facts,
    };
  }

  if (
    name.includes("order") ||
    name.includes("relief") ||
    name.includes("remedy") ||
    name.includes("request")
  ) {
    return {
      key: "requestedResult" as keyof CaseValues,
      value: values.requestedResult,
    };
  }

  return {
    key: "" as keyof CaseValues,
    value: "",
  };
}

function inspectPdf(pdfDoc: PDFDocument): PdfInspection {
  try {
    const pageCount = pdfDoc.getPageCount();

    let fieldNames: string[] = [];
    let fieldCount = 0;
    let hasAcroForm = false;

    try {
      const form = pdfDoc.getForm();
      const fields = form.getFields();

      fieldNames = fields.map((field) => field.getName());
      fieldCount = fields.length;
      hasAcroForm = fieldCount > 0;
    } catch {
      hasAcroForm = false;
    }

    const likelyXfa = !hasAcroForm && pageCount > 0;

    let strategy: PdfInspection["strategy"] = "unknown";

    if (hasAcroForm && fieldCount > 0) {
      strategy = "acroform";
    } else if (likelyXfa) {
      strategy = "xfa";
    } else if (!hasAcroForm && pageCount > 0) {
      strategy = "flattened";
    }

    return {
      pageCount,
      fieldCount,
      fieldNames,
      hasAcroForm,
      likelyXfa,
      strategy,
    };
  } catch {
    return {
      pageCount: 0,
      fieldCount: 0,
      fieldNames: [],
      hasAcroForm: false,
      likelyXfa: false,
      strategy: "unsupported",
    };
  }
}

async function loadOverlayFields(filePath: string) {
  const { data, error } = await supabase
    .from("pdf_overlay_fields")
    .select("field_key, field_label, page_number, x_position, y_position, font_size")
    .eq("file_path", filePath)
    .order("field_key", { ascending: true });

  if (error) {
    throw new Error(`Could not load overlay fields: ${error.message}`);
  }

  return (data || []) as OverlayField[];
}

async function applyOverlayFields(
  pdfDoc: PDFDocument,
  overlayFields: OverlayField[],
  values: CaseValues,
) {
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const pages = pdfDoc.getPages();

  let overlayCount = 0;
  const diagnostics: FillDiagnostic[] = [];

  for (const overlay of overlayFields) {
    const pageIndex = Math.max(0, Number(overlay.page_number || 1) - 1);
    const page = pages[pageIndex];

    const valueMatch = getValueByKey(overlay.field_key, values);

    if (!page) {
      diagnostics.push({
        target: overlay.field_key,
        source: "overlay",
        mappedKey: safe(valueMatch.key),
        valuePresent: Boolean(valueMatch.value),
        filled: false,
        reason: "Overlay page was not found in the PDF.",
      });
      continue;
    }

    if (!valueMatch.value) {
      diagnostics.push({
        target: overlay.field_key,
        source: "overlay",
        mappedKey: safe(valueMatch.key),
        valuePresent: false,
        filled: false,
        reason: "No matching case value was available for this overlay key.",
      });
      continue;
    }

    page.drawText(valueMatch.value, {
      x: Number(overlay.x_position),
      y: Number(overlay.y_position),
      size: Number(overlay.font_size || 11),
      font,
      color: rgb(0, 0, 0),
    });

    overlayCount++;

    diagnostics.push({
      target: overlay.field_key,
      source: "overlay",
      mappedKey: safe(valueMatch.key),
      valuePresent: true,
      filled: true,
      reason: "Overlay value was drawn successfully.",
    });
  }

  return {
    overlayCount,
    diagnostics,
  };
}

function supportsTextFilling(field: unknown): field is {
  setText(value: string): void;
} {
  return (
    typeof field === "object" &&
    field !== null &&
    "setText" in field &&
    typeof (field as { setText?: unknown }).setText === "function"
  );
}

async function fillAcroFieldsOnly(pdfDoc: PDFDocument, values: CaseValues) {
  const form = pdfDoc.getForm();
  const fields = form.getFields();

  let filledCount = 0;
  const diagnostics: FillDiagnostic[] = [];

  for (const field of fields) {
    const fieldName = field.getName();
    const valueMatch = pickValueForField(fieldName, values);

    if (!valueMatch.value) {
      diagnostics.push({
        target: fieldName,
        source: "acroform",
        mappedKey: safe(valueMatch.key),
        valuePresent: false,
        filled: false,
        reason: "No matching case value was available for this PDF field.",
      });
      continue;
    }

    try {
      if (supportsTextFilling(field)) {
        field.setText(valueMatch.value);
        filledCount++;

        diagnostics.push({
          target: fieldName,
          source: "acroform",
          mappedKey: safe(valueMatch.key),
          valuePresent: true,
          filled: true,
          reason: "AcroForm field was filled successfully.",
        });
      } else {
        diagnostics.push({
          target: fieldName,
          source: "acroform",
          mappedKey: safe(valueMatch.key),
          valuePresent: true,
          filled: false,
          reason: "PDF field does not support text filling.",
        });
      }
    } catch (error) {
      diagnostics.push({
        target: fieldName,
        source: "acroform",
        mappedKey: safe(valueMatch.key),
        valuePresent: true,
        filled: false,
        reason:
          error instanceof Error
            ? `Could not fill field: ${error.message}`
            : "Could not fill field.",
      });
    }
  }

  try {
    form.updateFieldAppearances();
  } catch {
    console.warn("Could not update field appearances.");
  }

  return {
    filledCount,
    diagnostics,
  };
}

async function savePdfSafely(pdfDoc: PDFDocument) {
  return await pdfDoc.save({
    useObjectStreams: false,
    addDefaultPage: false,
    updateFieldAppearances: false,
  });
}

/**
 * The values the form still lacks: a fact the case file holds is missing only when the one function says it is not known
 * (caseFile/factStatus.ts stillNeeded); the boxes with no fact of their own (the court file number, the courthouse, the
 * facts, the timeline, the evidence) when empty, as before.
 */
const MISSING_BY_FACT: Partial<Record<keyof CaseValues, SlotFact>> = { otherPartyName: "otherParty", amountClaimed: "amount", requestedResult: "wants" };
function summarizeMissingValues(values: CaseValues, file?: CaseFile | null) {
  const importantKeys: (keyof CaseValues)[] = [
    "yourName",
    "otherPartyName",
    "courtFileNumber",
    "courtLocation",
    "facts",
    "requestedResult",
    "amountClaimed",
    "timeline",
    "evidenceSummary",
  ];

  return importantKeys
    .filter((key) => !safe(values[key]) && (!file || !MISSING_BY_FACT[key] || stillNeeded(file, [MISSING_BY_FACT[key]!]).length > 0))
    .map((key) => String(key));
}

function buildFailureMessage(
  inspection: PdfInspection,
  overlayFields: OverlayField[],
  diagnostics: FillDiagnostic[],
) {
  if (overlayFields.length === 0 && inspection.fieldCount === 0) {
    return "This PDF has no fillable AcroForm fields and no overlay mappings yet. It needs overlay mapping before automatic generation can work.";
  }

  if (inspection.fieldCount > 0 && overlayFields.length === 0) {
    return "This PDF has fillable fields, but none matched the available case data. More case data or field aliases may be needed.";
  }

  if (overlayFields.length > 0) {
    const missing = diagnostics.filter((item) => !item.valuePresent);

    if (missing.length > 0) {
      return "Overlay mappings were found, but the case is missing values needed to fill this form.";
    }
  }

  return "No fields were filled. This form may need additional field mapping or richer case data.";
}

async function postGuidance(req: Request) {
  // Paused: the formCompletion switch (policy/switches.ts), decided for this request's signed-in viewer
  // (switchViewer.ts: "off" before anything is read). Refuses before the request body is read.
  if (!(await featureOnForRequest("formCompletion", req))) {
    return NextResponse.json({ error: FORM_COMPLETION_PAUSED_MESSAGE, paused: true }, { status: 503 });
  }

  try {
    const contentLength = Number(req.headers.get("content-length") || 0);
    if (
      Number.isFinite(contentLength) &&
      contentLength > MAX_GENERATE_FORM_REQUEST_BYTES
    ) {
      return NextResponse.json(
        { error: "The form generation request is too large." },
        { status: 413 },
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "A valid form generation request is required." },
        { status: 400 },
      );
    }

    if (JSON.stringify(body).length > MAX_GENERATE_FORM_REQUEST_BYTES) {
      return NextResponse.json(
        { error: "The form generation request is too large." },
        { status: 413 },
      );
    }

    const authorization = await resolveGenerateFormAuthorization(req, body);
    if ("error" in authorization) {
      return NextResponse.json(
        { error: authorization.error },
        { status: authorization.status },
      );
    }

    const { request: data, ownedCase } = authorization;

    // A saved case whose side the case file does not hold is not filled as the plaintiff's: the person is asked the start
    // question first (round 11, rows 86 and 114). A form asked for with no case holds none of the person's details.
    if (ownedCase && sideNeededForForm(ownedCase.master_result, data.courtType)) {
      return NextResponse.json({ error: SIDE_NEEDED_FIRST, sideNeeded: true }, { status: 409 });
    }

    const form = await findFormFromCleanView(data);

    if (!form) {
      return NextResponse.json(
        {
          error: "The requested form could not be resolved.",
        },
        { status: 404 },
      );
    }

    const pdfPath = getPrimaryPdfPath(form);
    const wordPath = getFallbackWordPath(form);

    if (!pdfPath) {
      return NextResponse.json(
        {
          error: wordPath
            ? "This form is Word-only right now. Download the Word fallback instead."
            : `No PDF path is connected for ${displayFormNumber(form)}.`,
          formNumber: displayFormNumber(form),
          formTitle: displayFormTitle(form),
          wordPath: wordPath || null,
          sourceView: "court_form_clean_view",
        },
        { status: 400 },
      );
    }

    const { data: publicData } = supabase.storage
      .from("court-forms")
      .getPublicUrl(pdfPath);

    const pdfResponse = await fetch(publicData.publicUrl);

    if (!pdfResponse.ok) {
      return NextResponse.json(
        {
          error: `Could not load PDF from Supabase: ${pdfPath}`,
        },
        { status: 500 },
      );
    }

    const originalBytes = await pdfResponse.arrayBuffer();

    let pdfDoc: PDFDocument;

    try {
      pdfDoc = await PDFDocument.load(originalBytes, {
        ignoreEncryption: true,
        throwOnInvalidObject: false,
        updateMetadata: false,
      });
    } catch (error) {
      return NextResponse.json(
        {
          error:
            error instanceof Error
              ? `Could not open this PDF: ${error.message}`
              : "Could not open this PDF.",
          filePath: pdfPath,
        },
        { status: 500 },
      );
    }

    const inspection = inspectPdf(pdfDoc);
    // pdf-lib draws every value in its standard Helvetica (WinAnsi): French prints; a character it cannot write
    // (Chinese, for example) stops the download with the official-form download's message, rather than a blank box or
    // a raw encoding error (printableText.ts printableValues, 16 Nov 2026).
    const values = printableValues(getCaseValues(ownedCase?.master_result || {}, data.courtType), "pages");
    const missingCoreValues = summarizeMissingValues(values, caseFileOfMaster(ownedCase?.master_result || {}, data.courtType));
    const overlayFields = await loadOverlayFields(pdfPath);

    let acroFilledCount = 0;
    let overlayFilledCount = 0;
    let acroDiagnostics: FillDiagnostic[] = [];
    let overlayDiagnostics: FillDiagnostic[] = [];

    if (inspection.strategy === "acroform") {
      try {
        const acroResult = await fillAcroFieldsOnly(pdfDoc, values);
        acroFilledCount = acroResult.filledCount;
        acroDiagnostics = acroResult.diagnostics;
      } catch (error) {
        console.warn("AcroForm fill failed, trying overlay fallback:", safeError(error));
      }
    }

    if (overlayFields.length > 0) {
      const overlayResult = await applyOverlayFields(pdfDoc, overlayFields, values);
      overlayFilledCount = overlayResult.overlayCount;
      overlayDiagnostics = overlayResult.diagnostics;
    }

    const allDiagnostics = [...acroDiagnostics, ...overlayDiagnostics];

    if (acroFilledCount === 0 && overlayFilledCount === 0) {
      return NextResponse.json(
        {
          error: buildFailureMessage(inspection, overlayFields, allDiagnostics),
          strategy: inspection.strategy,
          acroFilledCount,
          overlayFilledCount,
          overlayMappingsFound: overlayFields.length,
          fieldCount: inspection.fieldCount,
          pageCount: inspection.pageCount,
          formNumber: displayFormNumber(form),
          formTitle: displayFormTitle(form),
          filePath: pdfPath,
          sourceView: "court_form_clean_view",
          missingCoreValues,
          diagnostics: allDiagnostics.slice(0, 50),
        },
        { status: 400 },
      );
    }

    let pdfBytes: Uint8Array;

    try {
      pdfBytes = await savePdfSafely(pdfDoc);
    } catch (error) {
      return NextResponse.json(
        {
          error:
            error instanceof Error
              ? `Could not save generated PDF: ${error.message}`
              : "Could not save generated PDF.",
          filePath: pdfPath,
        },
        { status: 500 },
      );
    }

    const cleanFileName = `${displayFormNumber(form)}-${displayFormTitle(form)}`
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "_");

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${cleanFileName}.pdf"`,
        ...(ownedCase
          ? { "X-CourtSimplified-Case-Id": ownedCase.id }
          : {}),
        "X-CourtSimplified-Source-View": "court_form_clean_view",
        "X-CourtSimplified-Strategy": inspection.strategy,
        "X-CourtSimplified-Acro-Filled-Fields": String(acroFilledCount),
        "X-CourtSimplified-Overlay-Filled-Fields": String(overlayFilledCount),
        "X-CourtSimplified-Overlay-Mappings": String(overlayFields.length),
        "X-CourtSimplified-Field-Count": String(inspection.fieldCount),
        "X-CourtSimplified-Page-Count": String(inspection.pageCount),
        "X-CourtSimplified-Missing-Core-Values": missingCoreValues.join(","),
      },
    });
  } catch (error) {
    // Logged by name only: the characters are the person's own words.
    if (error instanceof UnprintableText) {
      console.error("generate-form route error:", safeError(error));
      return NextResponse.json({ error: unprintableMessage(error.characters) }, { status: 422 });
    }
    console.error("generate-form route error:", safeError(error));

    const message =
      error instanceof Error ? error.message : "Failed to generate form.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export const POST = withConfirmedGuidance(postGuidance, {"currentAnalysis":true});
