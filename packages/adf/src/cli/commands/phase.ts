import { AdfStore } from "../../core/store.ts";
import type { DecisionSource } from "../../core/types.ts";
import {
  addTheme,
  applyAdoption,
  retireTheme,
  startInitiative,
  transitionPhase,
} from "../../engine/phase.ts";
import type { CliResult } from "./init.ts";

function readFlagValue(args: string[], index: number, flag: string): string {
  const value = args[index + 1];
  if (value === undefined || value.startsWith("-")) {
    throw new Error(`Missing value for option ${flag}`);
  }
  return value;
}

function splitCsv(value: string): string[] {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function okResult(payload: unknown, text: string, json: boolean): CliResult {
  if (json) {
    return { exitCode: 0, stdout: `${JSON.stringify(payload, null, 2)}\n`, stderr: "" };
  }
  return { exitCode: 0, stdout: `${text}\n`, stderr: "" };
}

function errResult(err: unknown, json: boolean): CliResult {
  const message = err instanceof Error ? err.message : String(err);
  if (json) {
    return { exitCode: 1, stdout: `${JSON.stringify({ ok: false, error: message }, null, 2)}\n`, stderr: "" };
  }
  return { exitCode: 1, stdout: "", stderr: `Error: ${message}\n` };
}

function handleStart(args: string[], jsonHint: boolean): CliResult {
  let root = process.cwd();
  let id = "";
  let title = "";
  let version = "";
  let phase: string | undefined;
  let json = jsonHint;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--root") { root = readFlagValue(args, i++, arg); }
    else if (arg === "--id") { id = readFlagValue(args, i++, arg); }
    else if (arg === "--title") { title = readFlagValue(args, i++, arg); }
    else if (arg === "--version") { version = readFlagValue(args, i++, arg); }
    else if (arg === "--phase") { phase = readFlagValue(args, i++, arg); }
    else if (arg === "--json") { json = true; }
    else { throw new Error(`Unknown option for phase start: "${arg}"`); }
  }

  const store = new AdfStore(root);
  const initiative = store.withLock(`cli:phase:${process.pid}`, "start", () =>
    startInitiative(store, {
      id,
      title,
      targetVersion: version,
      ...(phase !== undefined ? { initialPhase: phase } : {}),
    }),
  );
  return okResult(
    { ok: true, initiative },
    `Started initiative "${initiative.id}" at phase "${initiative.currentPhase}"`,
    json,
  );
}

function handleTasksAdd(args: string[], jsonHint: boolean): CliResult {
  let root = process.cwd();
  let initiativeId = "";
  let id = "";
  let title = "";
  let isCandidate = false;
  let unresolved: string[] = [];
  let json = jsonHint;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--root") { root = readFlagValue(args, i++, arg); }
    else if (arg === "--initiative") { initiativeId = readFlagValue(args, i++, arg); }
    else if (arg === "--id") { id = readFlagValue(args, i++, arg); }
    else if (arg === "--title") { title = readFlagValue(args, i++, arg); }
    else if (arg === "--candidate") { isCandidate = true; }
    else if (arg === "--unresolved") { unresolved = splitCsv(readFlagValue(args, i++, arg)); }
    else if (arg === "--json") { json = true; }
    else { throw new Error(`Unknown option for phase tasks add: "${arg}"`); }
  }

  const store = new AdfStore(root);
  const theme = store.withLock(`cli:phase:${process.pid}`, "tasks:add", () =>
    addTheme(store, { id, initiativeId, title, isCandidate, unresolved }),
  );
  return okResult(
    { ok: true, theme },
    `Added theme "${theme.id}" (${theme.isCandidate ? "candidate" : "required"}) to phase "${theme.phase}"`,
    json,
  );
}

function handleTasksRetire(args: string[], jsonHint: boolean): CliResult {
  let root = process.cwd();
  let id = "";
  let action: "merged" | "deprecated" | "" = "";
  let reason = "";
  let successorIds: string[] = [];
  let json = jsonHint;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--root") { root = readFlagValue(args, i++, arg); }
    else if (arg === "--id") { id = readFlagValue(args, i++, arg); }
    else if (arg === "--action") {
      const val = readFlagValue(args, i++, arg);
      if (val !== "merged" && val !== "deprecated") {
        throw new Error(`Invalid --action "${val}". Expected "merged" or "deprecated".`);
      }
      action = val;
    }
    else if (arg === "--reason") { reason = readFlagValue(args, i++, arg); }
    else if (arg === "--successors") { successorIds = splitCsv(readFlagValue(args, i++, arg)); }
    else if (arg === "--json") { json = true; }
    else { throw new Error(`Unknown option for phase tasks retire: "${arg}"`); }
  }

  if (!action) {
    throw new Error("Option --action <merged|deprecated> is required.");
  }

  const store = new AdfStore(root);
  const result = store.withLock(`cli:phase:${process.pid}`, "tasks:retire", () =>
    retireTheme(store, { id, action, reason, successorIds }),
  );
  return okResult(
    { ok: true, ...result },
    `Retired theme "${result.retired.id}" as "${result.retired.status}"`,
    json,
  );
}

function handleApply(args: string[], jsonHint: boolean): CliResult {
  let root = process.cwd();
  let initiativeId = "";
  let id = "";
  let approvedBy = "";
  let summary = "";
  let source: DecisionSource = "direct-user";
  let affectedArtifacts: string[] = [];
  let json = jsonHint;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--root") { root = readFlagValue(args, i++, arg); }
    else if (arg === "--initiative") { initiativeId = readFlagValue(args, i++, arg); }
    else if (arg === "--id") { id = readFlagValue(args, i++, arg); }
    else if (arg === "--approved-by") { approvedBy = readFlagValue(args, i++, arg); }
    else if (arg === "--summary") { summary = readFlagValue(args, i++, arg); }
    else if (arg === "--source") {
      const val = readFlagValue(args, i++, arg);
      if (val !== "direct-user" && val !== "external-return") {
        throw new Error(`Invalid --source "${val}". Expected "direct-user" or "external-return".`);
      }
      source = val;
    }
    else if (arg === "--artifacts") { affectedArtifacts = splitCsv(readFlagValue(args, i++, arg)); }
    else if (arg === "--json") { json = true; }
    else { throw new Error(`Unknown option for phase apply: "${arg}"`); }
  }

  const store = new AdfStore(root);
  const result = store.withLock(`cli:phase:${process.pid}`, "apply", () =>
    applyAdoption(store, {
      id,
      initiativeId,
      approvedBy,
      summary,
      source,
      affectedArtifacts,
    }),
  );
  return okResult(
    { ok: true, ...result },
    `${result.duplicate ? "Restored duplicate" : "Recorded"} adoption "${result.record.id}" in phase "${result.record.phase}"`,
    json,
  );
}

function handleTransition(args: string[], jsonHint: boolean): CliResult {
  let root = process.cwd();
  let initiativeId = "";
  let approvedBy = "";
  let toPhase: string | undefined;
  let adopted: string[] = [];
  let upstreamConstraints: string[] = [];
  let unresolved: string[] = [];
  let candidates: string[] = [];
  let json = jsonHint;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--root") { root = readFlagValue(args, i++, arg); }
    else if (arg === "--initiative") { initiativeId = readFlagValue(args, i++, arg); }
    else if (arg === "--approved-by") { approvedBy = readFlagValue(args, i++, arg); }
    else if (arg === "--to") { toPhase = readFlagValue(args, i++, arg); }
    else if (arg === "--adopted") { adopted = splitCsv(readFlagValue(args, i++, arg)); }
    else if (arg === "--constraints") { upstreamConstraints = splitCsv(readFlagValue(args, i++, arg)); }
    else if (arg === "--unresolved") { unresolved = splitCsv(readFlagValue(args, i++, arg)); }
    else if (arg === "--candidates") { candidates = splitCsv(readFlagValue(args, i++, arg)); }
    else if (arg === "--json") { json = true; }
    else { throw new Error(`Unknown option for phase transition: "${arg}"`); }
  }

  const store = new AdfStore(root);
  const result = store.withLock(`cli:phase:${process.pid}`, "transition", () =>
    transitionPhase(store, {
      initiativeId,
      approvedBy,
      ...(toPhase !== undefined ? { toPhase } : {}),
      adopted,
      upstreamConstraints,
      unresolved,
      candidates,
    }),
  );
  return okResult(
    { ok: true, ...result },
    `${result.duplicate ? "Restored duplicate" : "Transitioned"} "${result.transition.fromPhase}" -> "${result.transition.toPhase ?? "END"}"`,
    json,
  );
}

export function runPhaseCommand(args: string[]): CliResult {
  const jsonHint = args.includes("--json");
  const [sub, ...rest] = args;

  try {
    switch (sub) {
      case "start":
        return handleStart(rest, jsonHint);
      case "tasks": {
        const [action, ...taskRest] = rest;
        if (action === "add") return handleTasksAdd(taskRest, jsonHint);
        if (action === "retire") return handleTasksRetire(taskRest, jsonHint);
        throw new Error(`Unknown phase tasks subcommand: "${String(action)}". Expected "add" or "retire".`);
      }
      case "apply":
        return handleApply(rest, jsonHint);
      case "transition":
        return handleTransition(rest, jsonHint);
      default:
        throw new Error(
          `Unknown phase subcommand: "${String(sub)}". Expected one of: start, tasks, apply, transition.`,
        );
    }
  } catch (err) {
    return errResult(err, jsonHint);
  }
}
