import type { AdfStore } from "../core/store.ts";
import { checkTraceGraph } from "../trace/graph.ts";

export type NextActionKind =
  | "wait-lock"
  | "fix-trace"
  | "unblock-case"
  | "close-case"
  | "run-case"
  | "ready-case"
  | "continue-phase"
  | "idle";

export interface NextAction {
  kind: NextActionKind;
  targetId?: string;
  command?: string;
  reason: string;
}

export interface NextActionsReport {
  lockHeld: boolean;
  traceOk: boolean;
  actions: NextAction[];
}

export function computeNextActions(store: AdfStore): NextActionsReport {
  store.loadConfig();
  const lock = store.readLock();
  const traceReport = checkTraceGraph(store);
  const actions: NextAction[] = [];

  if (lock !== null) {
    return {
      lockHeld: true,
      traceOk: traceReport.ok,
      actions: [
        {
          kind: "wait-lock",
          reason: `Engine lock is held by "${lock.owner}" (${lock.reason}).`,
        },
      ],
    };
  }

  if (!traceReport.ok) {
    actions.push({
      kind: "fix-trace",
      command: "adf trace check",
      reason: `Trace graph has ${traceReport.errors.length} error(s).`,
    });
  }

  const cases = store.listCases();
  for (const c of cases) {
    if (c.status === "blocked") {
      actions.push({
        kind: "unblock-case",
        targetId: c.id,
        command: `adf case run --id ${c.id}`,
        reason: `Case "${c.id}" is blocked and needs resolution.`,
      });
    } else if (c.status === "running") {
      actions.push({
        kind: "close-case",
        targetId: c.id,
        command: `adf case close --id ${c.id} --evidence <evidence>`,
        reason: `Case "${c.id}" is running and ready to verify and close.`,
      });
    } else if (c.status === "ready" || (c.status === "open" && c.mode === "fast")) {
      actions.push({
        kind: "run-case",
        targetId: c.id,
        command: `adf case run --id ${c.id}`,
        reason: `Case "${c.id}" (${c.mode}) is ready to start running.`,
      });
    } else if (c.status === "open" && c.mode === "define") {
      actions.push({
        kind: "ready-case",
        targetId: c.id,
        command: `adf case ready --id ${c.id}`,
        reason: `Case "${c.id}" (define) needs definition readiness before running.`,
      });
    }
  }

  const initiatives = store.listInitiatives();
  for (const init of initiatives) {
    if (!init.terminated) {
      actions.push({
        kind: "continue-phase",
        targetId: init.id,
        command: `adf context --initiative ${init.id}`,
        reason: `Initiative "${init.id}" is in phase "${init.currentPhase}".`,
      });
    }
  }

  if (actions.length === 0) {
    actions.push({
      kind: "idle",
      reason: "No pending actions.",
    });
  }

  return {
    lockHeld: false,
    traceOk: traceReport.ok,
    actions,
  };
}
