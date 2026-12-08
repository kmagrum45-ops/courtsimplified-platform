"use client";
import { amountNumber } from "../../../src/lib/case-system/format/dollarFigures";
import { retrievalSideOf, sideWordOf } from "@/src/lib/case-system/caseFile/side";
import { limitMessageOf } from "../../../src/lib/security/limitWords";
import { authHeaders } from "../../cases/_components/CaseHomeContext";
import { useIntakeReviewView, useSituation } from "../../_components/IntakeRecovery";
import { caseFileOf, heldLocation } from "../../../src/lib/case-system/caseFile/caseFile";
import { sideOf } from "../../../src/lib/case-system/situation/situation";
import { reviewPhase } from "../../../src/lib/case-system/intakeReview";

// Imported from utils rather than smallClaimsEngine: utils is a leaf module,
// so a client component gets the constant without pulling an engine into the
// browser bundle.
import { ONTARIO_SMALL_CLAIMS_LIMIT } from "@/src/lib/case-system/utils";
import AiUseNotice from "../../_components/AiUseNotice";
import LegalInformationNotice from "../../_components/LegalInformationNotice";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { CheckedAnswerView, ResearchFindingView } from "../../../src/lib/case-system/intelligence/intelligenceTypes";
import { supabase } from "../../../src/lib/supabase/client";
import CheckedAnswerPanel from "../../_components/CheckedAnswerPanel";
import { pause } from "../../../src/lib/case-system/pause";
import ResearchPanel from "../../_components/ResearchPanel";

/**
 * "The law on your question" (2026-10-05): each question is also researched
 * (/api/assistant/law), and the provisions that answer it are shown under the
 * assistant's reply, in their own words. Fetched beside the reply, never
 * before it, so a slow search never holds the conversation up. Keyed by the
 * index of the person's message it answers.
 */
type LawState = { state: "loading" } | { state: "done"; findings: ResearchFindingView[]; answer?: CheckedAnswerView };

/** The law found for a question, as the reply under it shows it. */
type SavedLaw = { findings: ResearchFindingView[]; answer?: CheckedAnswerView };

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  /**
   * On a question: the law found for it, kept with the conversation, so a reopened chat shows the
   * sections and citations the live answer showed (Chrome, 28 Oct: only the words came back).
   */
  law?: SavedLaw;
  /** The saved row's id (/api/cases/chat), so the law can be added once its lookup finishes. */
  id?: string;
  /** The law has been saved with the case. */
  lawSaved?: boolean;
  /** A ready-made question the person pressed (a chip), not words they typed (site owner, 11 Nov 2026). */
  source?: "chip";
};

type CourtAssistantChatProps = {
  caseData?: unknown;
  caseId?: string;
  path?: string;
  chatSessionId?: string;
  masterResult?: unknown;
  evidenceData?: unknown;
  strategyData?: unknown;
  workspaceDocument?: unknown;
  proceduralStage?: string;
  onMasterResultUpdate?: (patch: unknown) => void;
  onDashboardUpdate?: (patch: unknown) => void;
  onRecommendedRoute?: (route: string) => void;
  onRoutingStatusChange?: (ready: boolean) => void;
};

function knownLocation(value: unknown): { province: string; city: string } {
  const record = value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
  const intake = record.intake && typeof record.intake === "object"
    ? record.intake as Record<string, unknown>
    : record;
  const extra = intake.extra && typeof intake.extra === "object"
    ? intake.extra as Record<string, unknown>
    : {};
  const civilInput = extra.civilInput && typeof extra.civilInput === "object"
    ? extra.civilInput as Record<string, unknown>
    : {};
  return {
    province: clean(extra.province || civilInput.province || extra.yourProvince),
    city: clean(extra.city || civilInput.city || extra.yourCity),
  };
}

type ValidationState = {
  warnings?: unknown;
  needsLegalVerification?: unknown;
  safeToUseForWorkflow?: boolean;
};

type ConversationIntelligence = {
  validation?: ValidationState;
  conversationFocus?: {
    courtArea?: unknown;
  };
};

type ConversationMemory = {
  memory?: {
    warnings?: unknown;
  };
};

type InvestigationIssue = {
  id?: unknown;
  label?: unknown;
};

type CaseInvestigation = {
  validation?: ValidationState;
  evidenceNeeded?: unknown;
  proceduralStage?: unknown;
  issues?: unknown;
};

type GuidedAssistantResponse = {
  ok: boolean;
  answer?: string;
  userFacingAnswer?: string;
  caseMemory?: unknown;
  conversationIntelligence?: ConversationIntelligence;
  conversationMemory?: ConversationMemory;
  caseInvestigation?: CaseInvestigation;
  gateway?: unknown;
  result?: unknown;
  error?: string;
};

type StoredChatState = {
  messages?: unknown;
  caseMemory?: unknown;
  latestIntelligence?: unknown;
  latestInvestigation?: unknown;
  recommendedRoute?: string | null;
  systemWarnings?: unknown;
  routingConfirmed?: boolean;
};

type ResolvedChatState = {
  messages: ChatMessage[];
  caseMemory: unknown;
  latestIntelligence: unknown;
  latestInvestigation: unknown;
  recommendedRoute: string | null;
  systemWarnings: string[];
  routingConfirmed: boolean;
};

export type ChatHydrationSnapshot = {
  phase: "server" | "browser";
  state: ResolvedChatState;
  persistedSerializedState: string | null;
};

export type ChatStorageLike = Pick<
  Storage,
  "getItem" | "setItem" | "removeItem"
>;

type BrowserStoragePair = {
  localStorage: ChatStorageLike;
  sessionStorage: ChatStorageLike;
};

type ChatExternalStore = {
  getServerSnapshot: () => ChatHydrationSnapshot;
  getSnapshot: () => ChatHydrationSnapshot;
  subscribe: (listener: () => void) => () => void;
  persist: (state: ResolvedChatState, serializedState: string) => void;
};

type CourtPathGuidance = {
  title: string;
  message: string;
  routingMode: "civil-choice" | "direct-civil" | "family";
};

const quickActions = [
  "What is the most important thing I should clarify next?",
  "What evidence am I missing?",
  "What legal issues should be reviewed?",
  "What should I fix before generating documents?",
];

export const INITIAL_ASSISTANT_MESSAGE: ChatMessage = Object.freeze({
  role: "assistant",
  content:
    "I have your saved case story and structured intake. What important date, document, or case detail should we clarify next?",
});
const EMPTY_CHAT_STATE: ResolvedChatState = Object.freeze({
  messages: Object.freeze([INITIAL_ASSISTANT_MESSAGE]) as ChatMessage[],
  caseMemory: null,
  latestIntelligence: null,
  latestInvestigation: null,
  recommendedRoute: null,
  systemWarnings: [],
  routingConfirmed: false,
});
const STORAGE_PREFIX = "courtsimplified-ai-case-partner-chat";
const ROUTE_TRANSFER_KEY = `${STORAGE_PREFIX}:route-transfer`;

function serializeChatState(state: ResolvedChatState): string {
  return JSON.stringify({
    messages: state.messages,
    caseMemory: state.caseMemory,
    latestIntelligence: state.latestIntelligence,
    latestInvestigation: state.latestInvestigation,
    recommendedRoute: state.recommendedRoute,
    systemWarnings: state.systemWarnings,
    routingConfirmed: state.routingConfirmed,
  });
}

const EMPTY_CHAT_SNAPSHOT: ChatHydrationSnapshot = Object.freeze({
  phase: "server",
  state: EMPTY_CHAT_STATE,
  persistedSerializedState: serializeChatState(EMPTY_CHAT_STATE),
});

function safeJsonParse(value: string | null): StoredChatState | null {
  try {
    return value ? (JSON.parse(value) as StoredChatState) : null;
  } catch {
    return null;
  }
}

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function normalize(value: unknown): string {
  return clean(value).toLowerCase().replace(/\s+/g, " ").trim();
}

function unknownArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function extractClaimAmount(message: string): number | null {
  const normalized = normalize(message);

  if (
    ![
      "claim",
      "claimed",
      "compensation",
      "damage",
      "damages",
      "money owed",
      "owed me",
      "sue",
      "suing",
      "seeking",
      "want",
    ].some((term) => normalized.includes(term))
  ) {
    return null;
  }

  const amountPattern =
    /\$?\s*(\d{1,3}(?:[,\s]\d{3})+|\d+(?:\.\d+)?)\s*(k|thousand)?\b/gi;
  const amounts: number[] = [];

  for (const match of normalized.matchAll(amountPattern)) {
    const matchIndex = match.index ?? 0;
    const beforeAmount = normalized.slice(
      Math.max(0, matchIndex - 32),
      matchIndex,
    );
    const afterAmount = normalized.slice(
      matchIndex + match[0].length,
      matchIndex + match[0].length + 16,
    );

    const hasCurrencyContext =
      match[0].includes("$") ||
      Boolean(match[2]) ||
      /^\s*(?:dollars?|cad)\b/.test(afterAmount) ||
      /(?:claim(?:ed)?|amount|seeking|sue for)\s+(?:of\s+)?$/.test(
        beforeAmount,
      );

    if (!hasCurrencyContext) {
      continue;
    }

    const baseAmount = Number(match[1].replace(/[,\s]/g, ""));
    const multiplier = match[2] ? 1000 : 1;
    const amount = baseAmount * multiplier;

    if (Number.isFinite(amount) && amount >= 0) {
      amounts.push(amount);
    }
  }

  return amounts.length > 0 ? Math.max(...amounts) : null;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 0,
  }).format(amount);
}

function uniqueStrings(values: unknown[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const value of values) {
    const text = clean(value);
    const key = normalize(text);

    if (!text || !key || seen.has(key)) {
      continue;
    }

    seen.add(key);
    result.push(text);
  }

  return result;
}

function normalizeMessages(input: unknown): ChatMessage[] {
  if (!Array.isArray(input)) {
    return [];
  }

  return input
    .filter(
      (item) =>
        item &&
        typeof item === "object" &&
        ((item as { role?: string }).role === "assistant" ||
          (item as { role?: string }).role === "user") &&
        typeof (item as { content?: unknown }).content === "string",
    )
    .map((item): ChatMessage => {
      const stored = item as { role?: string; content?: unknown; law?: unknown; id?: unknown; lawSaved?: unknown };
      // The law kept with a question, its saved id and whether the law was saved come back too
      // (Chrome, 28 Oct: a reopened chat had only the words; this rebuilt each message without them).
      const law = stored.law && typeof stored.law === "object" && Array.isArray((stored.law as { findings?: unknown }).findings) ? (stored.law as SavedLaw) : undefined;
      return {
        role: stored.role === "assistant" ? "assistant" : "user",
        content: clean(stored.content),
        ...(law ? { law } : {}),
        ...(typeof stored.id === "string" ? { id: stored.id } : {}),
        ...(stored.lawSaved === true ? { lawSaved: true } : {}),
      };
    })
    .filter((item) => item.content.length > 0);
}

function normalizeIssues(input: unknown): Array<{ id: string; label: string }> {
  return unknownArray(input)
    .map((issue): { id: string; label: string } | null => {
      if (!issue || typeof issue !== "object") {
        return null;
      }

      const candidate = issue as InvestigationIssue;
      const label = clean(candidate.label);

      return label
        ? {
            id: clean(candidate.id) || label,
            label,
          }
        : null;
    })
    .filter((issue): issue is { id: string; label: string } => issue !== null);
}

function buildWarnings(data: GuidedAssistantResponse): string[] {
  return uniqueStrings([
    ...unknownArray(data.caseInvestigation?.validation?.warnings),
    ...unknownArray(
      data.conversationIntelligence?.validation?.needsLegalVerification,
    ),
    ...unknownArray(data.conversationMemory?.memory?.warnings),
  ])
    .filter((warning) => {
      const normalized = normalize(warning);

      return (
        !normalized.startsWith("possible ") &&
        !normalized.includes("reasoning profile")
      );
    })
    .slice(0, 8);
}

function buildCourtPathGuidance(
  selectedPath: string | undefined,
  intelligence: unknown,
  routingConfirmed: boolean,
  detectedClaimAmount: number | null,
  /**
   * The intake's court path was confirmed in its review: the chat opens only after
   * that. Nothing then asks to confirm the province, amount and remedy again (L47);
   * only the Small Claims limit, from an amount typed in the chat, is still said.
   */
  intakeConfirmed = false,
): CourtPathGuidance | null {
  const currentPath = clean(selectedPath);
  const detectedArea =
    intelligence && typeof intelligence === "object"
      ? clean(
          (intelligence as ConversationIntelligence).conversationFocus
            ?.courtArea,
        )
      : "";

  if (
    routingConfirmed ||
    !currentPath ||
    !detectedArea ||
    detectedArea === "unknown" ||
    detectedArea === "mixed"
  ) {
    return null;
  }

  if (intakeConfirmed && !(currentPath === "small-claims" && detectedClaimAmount !== null && detectedClaimAmount > ONTARIO_SMALL_CLAIMS_LIMIT)) {
    return null;
  }

  if (detectedArea === "family") {
    if (currentPath === "family") {
      return null;
    }

    return {
      title: "This may be the wrong court path",
      message:
        "The facts currently appear connected to a family court matter rather than the selected court path.",
      routingMode: "family",
    };
  }

  if (detectedArea === "civil" || detectedArea === "small-claims") {
    if (
      currentPath === "small-claims" &&
      detectedClaimAmount !== null &&
      detectedClaimAmount > ONTARIO_SMALL_CLAIMS_LIMIT
    ) {
      return {
        title: "Small Claims Court limit exceeded",
        message: `You indicated a claim of ${formatCurrency(
          detectedClaimAmount,
        )}. This exceeds Ontario Small Claims Court's ${formatCurrency(ONTARIO_SMALL_CLAIMS_LIMIT)} monetary limit. Based on the amount stated, proceed through a Superior Court of Justice civil action.`,
        routingMode: "direct-civil",
      };
    }

    const title =
      currentPath === "family"
        ? "This may be the wrong court path"
        : currentPath === "small-claims"
          ? "Confirm Small Claims Court eligibility"
          : "Confirm civil court eligibility";

    const message =
      currentPath === "family"
        ? "The facts currently describe a civil dispute rather than a family court matter. CourtSimplified must confirm the province, amount claimed, and requested remedy before continuing in the correct intake."
        : "CourtSimplified must confirm the province, total amount claimed, and requested remedy before opening the structured intake.";

    return {
      title,
      message,
      routingMode: "civil-choice",
    };
  }

  return null;
}

/**
 * Which part of the case page the conversation points to. A section name, not
 * a URL: it becomes a link only where there is a saved case to link into.
 * Until 2026-10-04 this returned page paths ("/evidence", "/case-dashboard",
 * "/litigation-strategy") that were printed as text, and all three pages have
 * since been folded into the case page or removed.
 */
function buildRecommendedRoute(
  data: GuidedAssistantResponse,
): string | null {
  const investigation = data.caseInvestigation;

  if (!investigation) {
    return null;
  }

  if (unknownArray(investigation.evidenceNeeded).length > 0) {
    return "documents";
  }

  if (
    investigation.validation?.safeToUseForWorkflow ||
    clean(investigation.proceduralStage) !== "unknown" ||
    unknownArray(investigation.issues).length > 0
  ) {
    return "overview";
  }

  return null;
}

const RECOMMENDED_SECTION_LABELS: Record<string, string> = {
  documents: "Add your documents and evidence",
  overview: "See where your case is and your next step",
};

function buildStorageKey(args: {
  caseId?: string;
  path?: string;
  chatSessionId?: string;
}): string {
  const caseId = clean(args.caseId);
  const sessionId = clean(args.chatSessionId);
  const path = clean(args.path) || "unknown";

  if (caseId) {
    return `${STORAGE_PREFIX}:case:${caseId}`;
  }

  if (sessionId) {
    return `${STORAGE_PREFIX}:session:${sessionId}`;
  }

  return `${STORAGE_PREFIX}:draft:${path}`;
}

function resolveBrowserSnapshot(
  storage: BrowserStoragePair,
  storageKey: string,
  path: string | undefined,
): {
  snapshot: ChatHydrationSnapshot;
  removeRouteTransfer: boolean;
} {
  let saved: StoredChatState | null = null;

  try {
    saved = safeJsonParse(storage.localStorage.getItem(storageKey));
  } catch {
    saved = null;
  }

  let transferredMessages: ChatMessage[] = [];
  let initialRoutingConfirmed = false;
  let routeTransferMatched = false;
  let removeRouteTransfer = false;

  try {
    const rawTransfer = storage.sessionStorage.getItem(ROUTE_TRANSFER_KEY);
    const transfer = rawTransfer
      ? (JSON.parse(rawTransfer) as {
          targetPath?: unknown;
          messages?: unknown;
        })
      : null;

    if (transfer && transfer.targetPath === path) {
      transferredMessages = normalizeMessages(transfer.messages);
      initialRoutingConfirmed = true;
      routeTransferMatched = true;
      removeRouteTransfer = true;
    } else {
      initialRoutingConfirmed = saved?.routingConfirmed === true;
    }
  } catch {
    removeRouteTransfer = true;
  }

  const restoredMessages =
    transferredMessages.length > 0
      ? transferredMessages
      : normalizeMessages(saved?.messages);
  const fromTransfer = transferredMessages.length > 0;
  const state: ResolvedChatState = {
    messages:
      restoredMessages.length > 0
        ? restoredMessages
        : [INITIAL_ASSISTANT_MESSAGE],
    caseMemory: fromTransfer ? null : (saved?.caseMemory ?? null),
    latestIntelligence: fromTransfer
      ? null
      : (saved?.latestIntelligence ?? null),
    latestInvestigation: fromTransfer
      ? null
      : (saved?.latestInvestigation ?? null),
    recommendedRoute:
      typeof saved?.recommendedRoute === "string"
        ? saved.recommendedRoute
        : null,
    systemWarnings: uniqueStrings(
      Array.isArray(saved?.systemWarnings) ? saved.systemWarnings : [],
    ),
    routingConfirmed: initialRoutingConfirmed,
  };

  return {
    snapshot: {
      phase: "browser",
      state,
      persistedSerializedState: routeTransferMatched
        ? null
        : serializeChatState(state),
    },
    removeRouteTransfer,
  };
}

export function createChatExternalStore(args: {
  storageKey: string;
  path?: string;
  isBrowser?: () => boolean;
  getBrowserStorage?: () => BrowserStoragePair;
  subscribeToBrowserStorage?: (
    listener: (changedKey: string | null) => void,
  ) => () => void;
}): ChatExternalStore {
  const isBrowser =
    args.isBrowser ?? (() => typeof window !== "undefined");
  const getBrowserStorage =
    args.getBrowserStorage ??
    (() => ({
      localStorage: window.localStorage,
      sessionStorage: window.sessionStorage,
    }));
  const subscribeToBrowserStorage =
    args.subscribeToBrowserStorage ??
    ((listener: (changedKey: string | null) => void) => {
      const handleStorage = (event: StorageEvent) => listener(event.key);
      window.addEventListener("storage", handleStorage);
      return () => window.removeEventListener("storage", handleStorage);
    });
  const listeners = new Set<() => void>();
  let browserSnapshot: ChatHydrationSnapshot | null = null;
  let removeRouteTransfer = false;

  function notify() {
    for (const listener of listeners) {
      listener();
    }
  }

  function getServerSnapshot() {
    return EMPTY_CHAT_SNAPSHOT;
  }

  function getSnapshot() {
    if (!isBrowser()) {
      return EMPTY_CHAT_SNAPSHOT;
    }

    if (!browserSnapshot) {
      const resolved = resolveBrowserSnapshot(
        getBrowserStorage(),
        args.storageKey,
        args.path,
      );
      browserSnapshot = resolved.snapshot;
      removeRouteTransfer = resolved.removeRouteTransfer;
    }

    return browserSnapshot;
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);

    if (isBrowser() && removeRouteTransfer) {
      try {
        getBrowserStorage().sessionStorage.removeItem(ROUTE_TRANSFER_KEY);
      } catch {
        // Storage cleanup is best-effort; the cached snapshot remains stable.
      }
      removeRouteTransfer = false;
    }

    const unsubscribeStorage = isBrowser()
      ? subscribeToBrowserStorage((changedKey) => {
          if (
            changedKey !== args.storageKey &&
            changedKey !== ROUTE_TRANSFER_KEY
          ) {
            return;
          }

          browserSnapshot = null;
          notify();
        })
      : () => undefined;

    return () => {
      listeners.delete(listener);
      unsubscribeStorage();
    };
  }

  function persist(state: ResolvedChatState, serializedState: string) {
    if (!isBrowser()) {
      return;
    }

    try {
      getBrowserStorage().localStorage.setItem(
        args.storageKey,
        serializedState,
      );
    } catch {
      return;
    }

    browserSnapshot = {
      phase: "browser",
      state,
      persistedSerializedState: serializedState,
    };
    notify();
  }

  return {
    getServerSnapshot,
    getSnapshot,
    subscribe,
    persist,
  };
}

type CourtAssistantChatInnerProps = CourtAssistantChatProps & {
  initialSnapshot: ChatHydrationSnapshot;
  storageKey: string;
  chatStore: ChatExternalStore;
};

/**
 * The conversation saved with the case (2026-10-08, /api/cases/chat), so it
 * follows the person to another device or a cleared browser. Best effort:
 * until the case_chat_messages migration is applied, or without a saved
 * case, these do nothing and the browser copy is all there is, as before.
 */
const SAVED_CASE_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function caseChatRequest(method: "GET" | "POST" | "PATCH" | "DELETE", caseId: string, body?: unknown): Promise<unknown> {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.access_token) return null;
    const response = await fetch(method === "GET" ? `/api/cases/chat?caseId=${encodeURIComponent(caseId)}` : "/api/cases/chat", {
      method,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    return await response.json();
  } catch {
    return null;
  }
}

function CourtAssistantChatInner({
  caseData,
  caseId,
  path,
  masterResult,
  evidenceData,
  strategyData,
  workspaceDocument,
  proceduralStage,
  onMasterResultUpdate,
  onDashboardUpdate,
  onRecommendedRoute,
  onRoutingStatusChange,
  initialSnapshot,
  storageKey,
  chatStore,
}: CourtAssistantChatInnerProps) {
  const initialChatState = initialSnapshot.state;
  // The case id as it is now: a question asked while the new case is still saving is sent
  // again once it has saved (item 9: a reply never fails silently).
  const caseIdRef = useRef(caseId);
  caseIdRef.current = caseId;
  const [law, setLaw] = useState<Record<number, LawState>>({});
  const [messages, setMessages] = useState<ChatMessage[]>(
    initialChatState.messages,
  );
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const savedCaseId = caseId && SAVED_CASE_ID.test(caseId) ? caseId : "";

  // A conversation this browser does not have, but the case does, is brought
  // back (another device, a cleared browser). Only when the page has no
  // conversation of its own (checked inside the update, so a newer one wins).
  useEffect(() => {
    if (!savedCaseId) return;
    let active = true;
    void caseChatRequest("GET", savedCaseId).then((result) => {
      const saved = (result as { ok?: boolean; messages?: ChatMessage[] } | null)?.messages;
      if (!active || !Array.isArray(saved) || saved.length === 0) return;
      setMessages((current) => (current.some((message) => message.role === "user") ? current : [...current.slice(0, 1), ...saved]));
    });
    return () => {
      active = false;
    };
  }, [savedCaseId]);
  // A question's law, once both it and the saved row's id are known, is saved with the case once.
  const savingLaw = useRef(new Set<string>());
  useEffect(() => {
    if (!savedCaseId) return;
    messages.forEach((message, index) => {
      if (message.role !== "user" || !message.law || !message.id || message.lawSaved || savingLaw.current.has(message.id)) return;
      const id = message.id;
      // Tried once per visit: a refusal (no column yet) is not sent again on every later message.
      savingLaw.current.add(id);
      void caseChatRequest("PATCH", savedCaseId, { caseId: savedCaseId, id, law: message.law }).then((result) => {
        if ((result as { ok?: boolean } | null)?.ok) setMessages((current) => current.map((item, at) => (at === index && item.id === id ? { ...item, lawSaved: true } : item)));
      });
    });
  }, [messages, savedCaseId]);
  const [caseMemory, setCaseMemory] = useState<unknown>(
    initialChatState.caseMemory,
  );
  const [latestIntelligence, setLatestIntelligence] = useState<unknown>(
    initialChatState.latestIntelligence,
  );
  const [latestInvestigation, setLatestInvestigation] = useState<unknown>(
    initialChatState.latestInvestigation,
  );
  const [recommendedRoute, setRecommendedRoute] = useState<string | null>(
    initialChatState.recommendedRoute,
  );
  const [systemWarnings, setSystemWarnings] = useState<string[]>(
    initialChatState.systemWarnings,
  );
  const [routingProvince, setRoutingProvince] = useState("Ontario");
  const [routingAmount, setRoutingAmount] = useState("");
  const [routingRelief, setRoutingRelief] = useState<
    "money-or-property" | "other-relief"
  >("money-or-property");
  const [routingError, setRoutingError] = useState("");
  // The intake was confirmed in its review (L47): its court path is not asked about again.
  const reviewView = useIntakeReviewView();
  // The side is the person's situation answer (situation.ts), when they gave one (step 2).
  const [situation] = useSituation();
  const sideFromStart = sideOf(situation);
  const intakeConfirmed = Boolean(reviewView && reviewPhase(reviewView.workflowStatus, reviewView.checkpoint) === "user-confirmed");
  const [routingConfirmed, setRoutingConfirmed] = useState(
    initialChatState.routingConfirmed,
  );
  const lastPersistedSerializedState = useRef(
    initialSnapshot.persistedSerializedState,
  );
  const transcriptRef = useRef<HTMLDivElement | null>(null);
  const shouldAutoScrollRef = useRef(true);
  // The city and province the case file holds from the home page first (heldLocation, C9), then the analysis's copy: the
  // chat never asks "What province or territory did this happen in?" of a person who already gave it.
  const location = useMemo(() => {
    const held = heldLocation(reviewView ? caseFileOf(reviewView.checkpoint) : null);
    const fromData = knownLocation(caseData);
    return { province: held?.province || fromData.province, city: held?.city || fromData.city };
  }, [caseData, reviewView]);

  const detectedClaimAmount = useMemo(() => {
    const latestUserMessage = [...messages]
      .reverse()
      .find((message) => message.role === "user");

    return latestUserMessage
      ? extractClaimAmount(latestUserMessage.content)
      : null;
  }, [messages]);

  const courtPathGuidance = useMemo(
    () =>
      buildCourtPathGuidance(
        path,
        latestIntelligence,
        routingConfirmed,
        detectedClaimAmount,
        intakeConfirmed,
      ),
    [detectedClaimAmount, latestIntelligence, path, routingConfirmed, intakeConfirmed],
  );

  const investigationIssues = useMemo(
    () =>
      latestInvestigation && typeof latestInvestigation === "object"
        ? normalizeIssues(
            (latestInvestigation as CaseInvestigation).issues,
          )
        : [],
    [latestInvestigation],
  );

  useEffect(() => {
    const transcript = transcriptRef.current;
    if (!transcript || !shouldAutoScrollRef.current) return;
    transcript.scrollTop = transcript.scrollHeight;
  }, [messages, loading, systemWarnings, investigationIssues]);

  useEffect(() => {
    if (initialSnapshot.phase === "browser") {
      onRoutingStatusChange?.(initialChatState.routingConfirmed);
    }
  }, [
    initialChatState.routingConfirmed,
    initialSnapshot.phase,
    onRoutingStatusChange,
  ]);

  useEffect(() => {
    const state: ResolvedChatState = {
      messages,
      caseMemory,
      latestIntelligence,
      latestInvestigation,
      recommendedRoute,
      systemWarnings,
      routingConfirmed,
    };
    const serializedState = serializeChatState(state);

    if (serializedState === lastPersistedSerializedState.current) {
      return;
    }

    lastPersistedSerializedState.current = serializedState;
    chatStore.persist(state, serializedState);
  }, [
    caseMemory,
    chatStore,
    latestIntelligence,
    latestInvestigation,
    messages,
    recommendedRoute,
    routingConfirmed,
    storageKey,
    systemWarnings,
  ]);

  async function sendMessage(customMessage?: string, source?: "chip") {
    const trimmed = clean(customMessage ?? input);

    if (!trimmed || loading) {
      return;
    }

    const userMessage: ChatMessage = {
      role: "user",
      content: trimmed,
      ...(source ? { source } : {}),
    };

    const nextMessages = [...messages, userMessage];

    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    // Whether the checked-law lookup for this message brought an answer back (Part 3b).
    let lawLookup: Promise<boolean> = Promise.resolve(false);
    if (path === "small-claims" || path === "civil" || path === "family") {
      const turn = nextMessages.length - 1;
      const record = (caseData && typeof caseData === "object" ? caseData : {}) as Record<string, unknown>;
      const story = clean(record.facts).slice(0, 8000);
      const side = retrievalSideOf(sideFromStart ?? sideWordOf(clean(record.yourRole) || clean(record.role))) ?? "";
      setLaw((current) => ({ ...current, [turn]: { state: "loading" } }));
      lawLookup = (async () => {
        try {
          const {
            data: { session },
          } = await supabase.auth.getSession();
          const response = await fetch("/api/assistant/law", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
            },
            body: JSON.stringify({
              question: trimmed.slice(0, 1000),
              // What they wrote before in this chat, so a follow-up ("It
              // happened in Ottawa") is answered with what it follows.
              earlier: messages
                .filter((message) => message.role === "user")
                .map((message) => message.content.slice(0, 1000))
                .slice(-4),
              courtPath: path,
              ...(story ? { story } : {}),
              ...(side ? { side } : {}),
              // The saved case, so the answer knows what is already recorded
              // (read on the server from the case the person owns).
              ...(caseId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(caseId) ? { caseId } : {}),
            }),
          });
          const data = (await response.json()) as { findings?: ResearchFindingView[]; answer?: CheckedAnswerView };
          const findings = Array.isArray(data.findings) ? data.findings : [];
          const answer = data.answer && data.answer.status !== "unavailable" ? data.answer : undefined;
          setLaw((current) => ({ ...current, [turn]: { state: "done", findings, ...(answer ? { answer } : {}) } }));
          // Kept with the question it answers, in the conversation that is saved (Chrome, 28 Oct): only
          // that question (a chat cleared and asked again since has another at this place), as not yet
          // saved, and only a law small enough to keep (the browser copy has a limit too).
          const kept = { findings, ...(answer ? { answer } : {}) };
          if ((findings.length > 0 || answer) && JSON.stringify(kept).length <= 150_000) setMessages((current) => current.map((message, index) => (index === turn && message.role === "user" && message.content === trimmed ? { ...message, law: kept, lawSaved: false } : message)));
          return findings.length > 0 || Boolean(answer);
        } catch {
          setLaw((current) => ({ ...current, [turn]: { state: "done", findings: [] } }));
          return false;
        }
      })();
    }

    // A limit reached is said as it is, with when to come back (limitWords.ts), not "try again in a moment".
    let limited: string | null = null;
    try {
      const ask = async () => fetch("/api/guided-assistant", {
        method: "POST",
        headers: await authHeaders() ?? { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          caseId: caseIdRef.current,
          mode: "builder-chat",
          courtContext: {
            courtPath: path,
            jurisdiction: location.province || routingProvince,
            city: location.city || undefined,
            stage: proceduralStage,
          },
          // No case memory: the route reads the saved case itself, and sending the whole
          // case risked the gate's 1,000,000-byte limit (Part 3b).
          conversation: nextMessages,
        }),
      });
      let response = await ask();
      // The case not found yet (still saving, just after the next step was shown): asked
      // once more after a short wait, never shown as a failure on the first try.
      for (let attempt = 0; response.status === 404 && attempt < 2; attempt += 1) {
        await pause(2_000);
        response = await ask();
      }

      const data: GuidedAssistantResponse = await response.json();
      limited = limitMessageOf(response.status, data);

      if (!response.ok || !data.ok) {
        throw new Error(
          data?.error || "CourtSimplified guided assistant error.",
        );
      }

      if (data.caseMemory) {
        setCaseMemory(data.caseMemory);

        onMasterResultUpdate?.({
          guidedAssistantMemory: data.caseMemory,
        });
      }

      if (data.conversationIntelligence) {
        setLatestIntelligence(data.conversationIntelligence);
      }

      if (data.caseInvestigation) {
        setLatestInvestigation(data.caseInvestigation);

        onDashboardUpdate?.({
          guidedAssistantInvestigation: data.caseInvestigation,
        });
      }

      const route = buildRecommendedRoute(data);

      if (route) {
        setRecommendedRoute(route);
        onRecommendedRoute?.(route);
      }

      setSystemWarnings(buildWarnings(data));

      const coreAnswer =
        clean(data.answer) ||
        clean(data.userFacingAnswer) ||
        "CourtSimplified recorded that update. Please add the next missing fact, document, or question you want to organize.";

      const pathGuidance = buildCourtPathGuidance(
        path,
        data.conversationIntelligence,
        routingConfirmed,
        extractClaimAmount(trimmed),
        intakeConfirmed,
      );

      const detectedArea = clean(
        data.conversationIntelligence?.conversationFocus?.courtArea,
      );

      if (!pathGuidance && detectedArea === "family" && path === "family") {
        setRoutingConfirmed(true);
        onRoutingStatusChange?.(true);
      }

      const answer = pathGuidance
        ? `${pathGuidance.message}\n\nBefore CourtSimplified continues, confirm the routing information shown below.`
        : coreAnswer;

      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: answer,
        },
      ]);
      if (savedCaseId) {
        const asked = nextMessages.length - 1;
        void caseChatRequest("POST", savedCaseId, {
          caseId: savedCaseId,
          messages: [
            { role: "user", content: trimmed },
            { role: "assistant", content: answer },
          ],
        }).then((result) => {
          // The saved ids, so the question's law can be added when its lookup finishes.
          const ids = (result as { ids?: unknown } | null)?.ids;
          if (!Array.isArray(ids) || typeof ids[0] !== "string") return;
          setMessages((current) => current.map((message, index) => (index === asked && message.role === "user" ? { ...message, id: ids[0] as string } : index === asked + 1 && message.role === "assistant" && typeof ids[1] === "string" ? { ...message, id: ids[1] as string } : message)));
        });
      }
    } catch (error) {
      console.error(
        "CourtSimplified guided assistant request failed.",
        error instanceof Error ? { message: error.message } : { message: "unknown" },
      );

      // Never while the checked-law lookup is still running, and not at all when it
      // answered: that answer is the reply (Part 3b, #465 re-test). The reply is added
      // empty at once, because the law answer is shown inside the reply to its question.
      const reply = nextMessages.length;
      setMessages((current) => [...current, { role: "assistant", content: "" }]);
      if (!(await lawLookup)) {
        setMessages((current) => current.map((message, index) => index === reply
          ? { ...message, content: limited ?? "CourtSimplified could not respond right now. Please try again in a moment." }
          : message));
      }
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(
    event: React.KeyboardEvent<HTMLTextAreaElement>,
  ) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  }

  function clearCurrentChat() {
    setMessages([INITIAL_ASSISTANT_MESSAGE]);
    // A lookup still running belongs to the conversation just cleared (reviewer, 28 Oct).
    setLaw({});
    if (savedCaseId) void caseChatRequest("DELETE", savedCaseId, { caseId: savedCaseId });
    setInput("");
    setCaseMemory(null);
    setLatestIntelligence(null);
    setLatestInvestigation(null);
    setRecommendedRoute(null);
    setSystemWarnings([]);
    setRoutingAmount("");
    setRoutingError("");
    setRoutingConfirmed(false);
    onRoutingStatusChange?.(false);
  }

  function continueInCorrectCourt(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (courtPathGuidance?.routingMode === "family") {
      transferToCourtPath("family");
      return;
    }

    if (!routingAmount.trim()) {
      setRoutingError(
        "Enter the total amount being claimed using numbers, for example 10000.",
      );
      return;
    }

    const numericAmount = amountNumber(routingAmount) ?? Number.NaN;

    if (routingProvince !== "Ontario") {
      setRoutingError(
        "CourtSimplified currently needs Ontario selected before it can apply the Ontario court limits.",
      );
      return;
    }

    if (!Number.isFinite(numericAmount) || numericAmount < 0) {
      setRoutingError(
        "Enter the total amount being claimed using numbers, for example 10000.",
      );
      return;
    }

    const targetPath =
      numericAmount <= ONTARIO_SMALL_CLAIMS_LIMIT &&
      routingRelief === "money-or-property"
        ? "small-claims"
        : "civil";

    if (targetPath === path) {
      setRoutingConfirmed(true);
      onRoutingStatusChange?.(true);
      setRoutingError("");
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            targetPath === "small-claims"
              ? "The court-path check is complete. This claim can continue in the Ontario Small Claims intake based on the information provided."
              : "The court-path check is complete. This claim can continue in the Superior Court of Justice civil intake based on the information provided.",
        },
      ]);
      return;
    }

    transferToCourtPath(targetPath);
  }

  function transferToCourtPath(targetPath: string) {
    sessionStorage.setItem(
      ROUTE_TRANSFER_KEY,
      JSON.stringify({
        targetPath,
        messages,
        routingConfirmed: true,
        transferredAt: new Date().toISOString(),
      }),
    );

    window.location.assign(`/builder?path=${targetPath}`);
  }

  return (
    <section className="rounded-3xl border border-[#d8e6df] bg-white shadow-sm">
      <div className="border-b border-[#d8e6df] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#2f7d67]">
              Guided assistant
            </p>

            <h2 className="text-xl font-bold text-[#10231f]">
              Questions about your case
            </h2>
          </div>

          <button
            type="button"
            onClick={clearCurrentChat}
            disabled={loading}
            className="rounded-xl border border-[#c9d9d2] bg-white px-4 py-2 text-xs font-semibold text-[#4d675f] hover:bg-[#f4fbf8] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Clear this conversation
          </button>
        </div>

        <p className="mt-2 text-sm leading-6 text-[#4d675f]">
          Your saved case information is available here. Ask about the next
          detail you need to confirm, a document, or an important date.
        </p>

        {/*
          THE DISCLOSURES, ADDED 2026-09-23.

          docs/chat-engine-report.md found this surface carried none of them —
          no "legal information, not legal advice", no AI-use notice — while
          every other AI-adjacent surface in the product does. It is also the
          most conversational surface here, and therefore the one most likely
          to be read as advice.

          The AI notice's wording is deliberately narrow. This assistant makes
          no model call at all: `gateway.externalModelUsed` is false by
          construction and verifyGuidedAssistantContext asserts it. Saying "AI
          helps..." here would be the opposite error from the one the report
          found — claiming a model where there is none.
        */}
        <div className="mt-4 space-y-3">
          <LegalInformationNotice />
          <AiUseNotice activity="select from written guidance based on what you have already recorded — no AI model reads this conversation" />
        </div>

        {recommendedRoute && caseId && RECOMMENDED_SECTION_LABELS[recommendedRoute] && (
          <div className="mt-4 rounded-2xl border border-[#d5ebe2] bg-[#f4fbf8] px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#2f7d67]">
              Suggested next step
            </p>

            <a
              href={`/cases/${encodeURIComponent(caseId)}${recommendedRoute === "documents" ? "/documents" : ""}`}
              className="mt-1 inline-block text-sm font-semibold text-[#2f7d67] underline"
            >
              {RECOMMENDED_SECTION_LABELS[recommendedRoute]}
            </a>
          </div>
        )}

        {/* No issue chips: they were the engine's internal labels ("Context / privilege /
            recipient issue", "Reasoning domain: unknown") (#469 re-test). */}
      </div>

      {courtPathGuidance && (
        <div className="border-b border-[#ead9a7] bg-[#fffaf0] p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#8a6517]">
            Court path review
          </p>

          <h3 className="mt-2 text-base font-bold text-[#5f4715]">
            {courtPathGuidance.title}
          </h3>

          <p className="mt-2 text-sm leading-6 text-[#6e5726]">
            {courtPathGuidance.message}
          </p>

          {courtPathGuidance.routingMode === "family" ? (
            <button
              type="button"
              onClick={() => transferToCourtPath("family")}
              className="mt-4 rounded-full bg-[#725514] px-5 py-2 text-sm font-semibold text-white hover:bg-[#5f4715]"
            >
              Continue in the family court intake
            </button>
          ) : courtPathGuidance.routingMode === "direct-civil" ? (
            <button
              type="button"
              onClick={() => transferToCourtPath("civil")}
              className="mt-4 rounded-full bg-[#725514] px-5 py-2 text-sm font-semibold text-white hover:bg-[#5f4715]"
            >
              Proceed to Superior Court Civil Intake
            </button>
          ) : (
            <form
              onSubmit={continueInCorrectCourt}
              className="mt-4 grid gap-4 rounded-2xl border border-[#ead9a7] bg-white p-4 md:grid-cols-3"
            >
              <label className="text-sm font-semibold text-[#5f4715]">
                Province
                <select
                  value={routingProvince}
                  onChange={(event) =>
                    setRoutingProvince(event.target.value)
                  }
                  className="mt-2 w-full rounded-xl border border-[#d9bd72] bg-white px-3 py-2 font-normal text-[#16302b]"
                >
                  <option value="Ontario">Ontario</option>
                </select>
              </label>

              <label className="text-sm font-semibold text-[#5f4715]">
                Total amount claimed
                <input
                  value={routingAmount}
                  onChange={(event) => {
                    setRoutingAmount(event.target.value);
                    setRoutingError("");
                  }}
                  inputMode="decimal"
                  placeholder="Example: 10000"
                  className="mt-2 w-full rounded-xl border border-[#d9bd72] bg-white px-3 py-2 font-normal text-[#16302b]"
                />
              </label>

              <label className="text-sm font-semibold text-[#5f4715]">
                Remedy requested
                <select
                  value={routingRelief}
                  onChange={(event) =>
                    setRoutingRelief(
                      event.target.value as
                        | "money-or-property"
                        | "other-relief",
                    )
                  }
                  className="mt-2 w-full rounded-xl border border-[#d9bd72] bg-white px-3 py-2 font-normal text-[#16302b]"
                >
                  <option value="money-or-property">
                    Money or return of property
                  </option>
                  <option value="other-relief">
                    Another type of court order
                  </option>
                </select>
              </label>

              <div className="md:col-span-3">
                {routingError && (
                  <p className="mb-3 text-sm font-semibold text-[#a63b3b]">
                    {routingError}
                  </p>
                )}

                <button
                  type="submit"
                  className="rounded-full bg-[#725514] px-5 py-2 text-sm font-semibold text-white hover:bg-[#5f4715]"
                >
                  Continue in the correct court intake
                </button>

                <p className="mt-3 text-xs leading-5 text-[#7a673a]">
                  In Ontario, Small Claims Court generally handles claims for
                  money or return of personal property up to $
                  {ONTARIO_SMALL_CLAIMS_LIMIT.toLocaleString()}, excluding
                  interest and costs. Other remedies or larger claims may
                  require civil court review.
                </p>
              </div>
            </form>
          )}
        </div>
      )}

      {!courtPathGuidance && (
        <div className="border-b border-[#d8e6df] p-4">
          <p className="mb-3 text-sm font-semibold text-[#16302b]">
            Suggested questions
          </p>

          <div className="flex flex-wrap gap-2">
            {quickActions.map((action) => (
              <button
                key={action}
                type="button"
                onClick={() => sendMessage(action, "chip")}
                disabled={loading}
                className="rounded-full border border-[#b8d8cc] bg-[#f4fbf8] px-4 py-2 text-sm font-medium text-[#2f7d67] hover:bg-[#e8f6f1] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {action}
              </button>
            ))}
          </div>
        </div>
      )}

      <div
        ref={transcriptRef}
        data-testid="case-partner-transcript"
        onScroll={(event) => {
          const element = event.currentTarget;
          shouldAutoScrollRef.current =
            element.scrollHeight - element.scrollTop - element.clientHeight < 72;
        }}
        className="max-h-[500px] space-y-4 overflow-y-auto p-4"
      >
        {messages.map((message, index) => (
          <div
            key={`${message.role}-${index}-${message.content.slice(0, 30)}`}
            className={
              message.role === "user"
                ? "ml-auto max-w-[88%] rounded-2xl bg-[#2f7d67] px-4 py-3 text-sm text-white"
                : "mr-auto max-w-[88%] rounded-2xl bg-[#f1f5f3] px-4 py-3 text-sm text-[#24463d]"
            }
          >
            <div className="whitespace-pre-wrap leading-relaxed">
              {message.content}
            </div>
            {message.role === "assistant" && law[index - 1]?.state === "loading" ? (
              <p data-testid="assistant-law-loading" className="mt-3 text-xs text-[#4d675f]">
                Looking up the law on your question and checking every statement against the official text. This usually takes one to three minutes, and can take up to four and a half when the question needs a wider search.
              </p>
            ) : null}
            {message.role === "assistant" && (law[index - 1]?.state === "done" || messages[index - 1]?.law)
              ? (() => {
                  // The page's own lookup, or the law kept with the question (a reopened chat).
                  const entry = (law[index - 1]?.state === "done" ? law[index - 1] : { state: "done", ...messages[index - 1]?.law }) as { state: "done"; findings: ResearchFindingView[]; answer?: CheckedAnswerView };
                  // 2026-10-07: a checked answer, when there is one, is the
                  // answer: plain statements, each with its official words.
                  if (entry.answer) {
                    return (
                      <div data-testid="assistant-law" className="mt-4 border-t border-[#d8e6df] pt-3">
                        <p className="mb-2 text-sm font-semibold text-[#16302b]">The law on your question</p>
                        <CheckedAnswerPanel answer={entry.answer} />
                      </div>
                    );
                  }
                  const answered = entry.findings.filter((finding) => finding.provisions.length > 0 || finding.missingSource);
                  return answered.length > 0 ? (
                    <div data-testid="assistant-law" className="mt-4 border-t border-[#d8e6df] pt-3">
                      <p className="mb-2 text-sm font-semibold text-[#16302b]">The law on your question</p>
                      <ResearchPanel findings={answered} />
                    </div>
                  ) : null;
                })()
              : null}
          </div>
        ))}

        {loading && (
          <div className="mr-auto max-w-[88%] rounded-2xl bg-[#f1f5f3] px-4 py-3 text-sm text-[#4d675f]">
            CourtSimplified is reviewing this case and choosing the next focused
            response...
          </div>
        )}

        {/* No "Information still to confirm" box: its lines were the engine's own warnings
            ("Knowledge retrieval warning: procedural stage is uncertain ..."), not
            anything the person needs to confirm (#469 re-test). */}
      </div>

      {!courtPathGuidance && (
        <div className="border-t border-[#d8e6df] p-4">
          <textarea
            disabled={initialSnapshot.phase !== "browser"}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            rows={4}
            className="w-full resize-none rounded-2xl border border-[#c9d9d2] p-3 text-sm text-[#16302b] outline-none focus:border-[#2f7d67] focus:ring-2 focus:ring-[#d8eee7]"
            placeholder="Ask about an important date, document, or case detail."
          />

          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="text-xs text-[#6b8078]">
              Check anything important against the official source before you
              file it.
            </p>

            <button
              type="button"
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              className="rounded-2xl bg-[#2f7d67] px-5 py-2 text-sm font-semibold text-white hover:bg-[#276b58] disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {loading ? "Working on it..." : "Ask"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default function CourtAssistantChat(props: CourtAssistantChatProps) {
  const storageKey = useMemo(
    () =>
      buildStorageKey({
        caseId: props.caseId,
        path: props.path,
        chatSessionId: props.chatSessionId,
      }),
    [props.caseId, props.chatSessionId, props.path],
  );
  const chatStore = useMemo(
    () =>
      createChatExternalStore({
        storageKey,
        path: props.path,
      }),
    [props.path, storageKey],
  );
  const subscribe = useCallback(
    (listener: () => void) => chatStore.subscribe(listener),
    [chatStore],
  );
  const snapshot = useSyncExternalStore(
    subscribe,
    chatStore.getSnapshot,
    chatStore.getServerSnapshot,
  );

  return (
    <CourtAssistantChatInner
      key={`${storageKey}:${snapshot.phase}`}
      {...props}
      initialSnapshot={snapshot}
      storageKey={storageKey}
      chatStore={chatStore}
    />
  );
}
