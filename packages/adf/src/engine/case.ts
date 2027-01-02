import type { AdfStore } from "../core/store.ts";
import type { CaseState, CaseStatus } from "../core/types.ts";
import { type TraceCheckReport, checkTraceGraph } from "../trace/graph.ts";

function uniqueStrings(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of items) {
    const item = raw.trim();
    if (item.length === 0 || seen.has(item)) {
      continue;
    }
    seen.add(item);
    out.push(item);
  }
  return out;
}

export interface OpenCaseInput {
  id: string;
  title: string;
  mode: "fast" | "define";
  initiativeId?: string;
  acceptanceCriteria: string[];
}

export function openCase(store: AdfStore, input: OpenCaseInput): CaseState {
  store.loadConfig();
  if (store.getCase(input.id) !== null) {
    throw new Error(`Case "${input.id}" already exists.`);
  }
  if (!input.title.trim()) {
    throw new Error("Case title must be a non-empty string.");
  }
  const acceptanceCriteria = uniqueStrings(input.acceptanceCriteria);
  if (acceptanceCriteria.length === 0) {
    throw new Error("Case requires at least one acceptance criterion.");
  }
  if (input.initiativeId !== undefined) {
    if (store.getInitiative(input.initiativeId) === null) {
      throw new Error(`Referenced initiative "${input.initiativeId}" not found.`);
    }
  }

  const state: CaseState = {
    id: input.id,
    title: input.title.trim(),
    mode: input.mode,
    status: "open",
    ...(input.initiativeId !== undefined ? { initiativeId: input.initiativeId } : {}),
    acceptanceCriteria,
    evidence: [],
    updatedAt: new Date().toISOString(),
  };
  store.saveCase(state);
  return state;
}

export interface TransitionCaseInput {
  id: string;
  status: Exclude<CaseStatus, "closed">;
  reason?: string;
}

export function transitionCaseStatus(store: AdfStore, input: TransitionCaseInput): CaseState {
  const current = store.getCase(input.id);
  if (current === null) {
    throw new Error(`Case "${input.id}" not found.`);
  }
  if (current.status === "closed") {
    throw new Error(`Case "${input.id}" is already closed.`);
  }
  if (current.mode === "define" && current.status === "open" && input.status === "running") {
    throw new Error(
      `Case "${input.id}" in "define" mode cannot transition directly from "open" to "running". Transition to "ready" first.`,
    );
  }
  if (input.status === "blocked" && (!input.reason || !input.reason.trim())) {
    throw new Error(`Transitioning case "${input.id}" to "blocked" requires a reason.`);
  }

  const evidence =
    input.status === "blocked" && input.reason
      ? uniqueStrings([...current.evidence, `blocked: ${input.reason.trim()}`])
      : current.evidence;

  const updated: CaseState = {
    ...current,
    status: input.status,
    evidence,
    updatedAt: new Date().toISOString(),
  };
  store.saveCase(updated);
  return updated;
}

export interface CloseCaseInput {
  id: string;
  evidence: string[];
  skipTraceCheck?: boolean;
}

export function closeCase(
  store: AdfStore,
  input: CloseCaseInput,
): { caseState: CaseState; traceReport?: TraceCheckReport } {
  const current = store.getCase(input.id);
  if (current === null) {
    throw new Error(`Case "${input.id}" not found.`);
  }
  if (current.status === "closed") {
    throw new Error(`Case "${input.id}" is already closed.`);
  }
  if (current.status !== "running") {
    throw new Error(
      `Case "${input.id}" must be in "running" status to close (current: "${current.status}").`,
    );
  }

  const providedEvidence = uniqueStrings(input.evidence);
  if (providedEvidence.length === 0) {
    throw new Error(`Closing case "${input.id}" requires at least one evidence entry.`);
  }

  let traceReport: TraceCheckReport | undefined;
  if (!input.skipTraceCheck) {
    traceReport = checkTraceGraph(store);
    if (!traceReport.ok) {
      throw new Error(
        `Cannot close case "${input.id}": trace check failed with ${traceReport.errors.length} error(s).`,
      );
    }
  }

  const updated: CaseState = {
    ...current,
    status: "closed",
    evidence: uniqueStrings([...current.evidence, ...providedEvidence]),
    updatedAt: new Date().toISOString(),
  };
  store.saveCase(updated);
  return {
    caseState: updated,
    ...(traceReport !== undefined ? { traceReport } : {}),
  };
}
