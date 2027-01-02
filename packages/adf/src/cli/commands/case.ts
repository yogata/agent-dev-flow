import { AdfStore } from "../../core/store.ts";
import { closeCase, openCase, transitionCaseStatus } from "../../engine/case.ts";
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

function handleOpen(args: string[], jsonHint: boolean): CliResult {
  let root = process.cwd();
  let id = "";
  let title = "";
  let mode: "fast" | "define" | "" = "";
  let initiativeId: string | undefined;
  let acceptanceCriteria: string[] = [];
  let json = jsonHint;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--root") { root = readFlagValue(args, i++, arg); }
    else if (arg === "--id") { id = readFlagValue(args, i++, arg); }
    else if (arg === "--title") { title = readFlagValue(args, i++, arg); }
    else if (arg === "--mode") {
      const val = readFlagValue(args, i++, arg);
      if (val !== "fast" && val !== "define") {
        throw new Error(`Invalid --mode "${val}". Expected "fast" or "define".`);
      }
      mode = val;
    }
    else if (arg === "--initiative") { initiativeId = readFlagValue(args, i++, arg); }
    else if (arg === "--criteria") { acceptanceCriteria = splitCsv(readFlagValue(args, i++, arg)); }
    else if (arg === "--json") { json = true; }
    else { throw new Error(`Unknown option for case open: "${arg}"`); }
  }

  if (!mode) {
    throw new Error("Option --mode <fast|define> is required.");
  }

  const store = new AdfStore(root);
  const caseState = store.withLock(`cli:case:${process.pid}`, "open", () =>
    openCase(store, {
      id,
      title,
      mode,
      ...(initiativeId !== undefined ? { initiativeId } : {}),
      acceptanceCriteria,
    }),
  );
  return okResult(
    { ok: true, caseState },
    `Opened case "${caseState.id}" (${caseState.mode}, status=${caseState.status})`,
    json,
  );
}

function handleStatusTransition(
  args: string[],
  targetStatus: "ready" | "running" | "blocked",
  jsonHint: boolean,
): CliResult {
  let root = process.cwd();
  let id = "";
  let reason: string | undefined;
  let json = jsonHint;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--root") { root = readFlagValue(args, i++, arg); }
    else if (arg === "--id") { id = readFlagValue(args, i++, arg); }
    else if (arg === "--reason") { reason = readFlagValue(args, i++, arg); }
    else if (arg === "--json") { json = true; }
    else { throw new Error(`Unknown option for case transition: "${arg}"`); }
  }

  const store = new AdfStore(root);
  const caseState = store.withLock(`cli:case:${process.pid}`, targetStatus, () =>
    transitionCaseStatus(store, {
      id,
      status: targetStatus,
      ...(reason !== undefined ? { reason } : {}),
    }),
  );
  return okResult(
    { ok: true, caseState },
    `Case "${caseState.id}" transitioned to "${caseState.status}"`,
    json,
  );
}

function handleClose(args: string[], jsonHint: boolean): CliResult {
  let root = process.cwd();
  let id = "";
  let evidence: string[] = [];
  let json = jsonHint;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--root") { root = readFlagValue(args, i++, arg); }
    else if (arg === "--id") { id = readFlagValue(args, i++, arg); }
    else if (arg === "--evidence") { evidence = splitCsv(readFlagValue(args, i++, arg)); }
    else if (arg === "--json") { json = true; }
    else { throw new Error(`Unknown option for case close: "${arg}"`); }
  }

  const store = new AdfStore(root);
  const result = store.withLock(`cli:case:${process.pid}`, "close", () =>
    closeCase(store, { id, evidence }),
  );
  return okResult(
    { ok: true, ...result },
    `Closed case "${result.caseState.id}" with ${result.caseState.evidence.length} evidence item(s)`,
    json,
  );
}

export function runCaseCommand(args: string[]): CliResult {
  const jsonHint = args.includes("--json");
  const [sub, ...rest] = args;

  try {
    switch (sub) {
      case "open":
        return handleOpen(rest, jsonHint);
      case "ready":
        return handleStatusTransition(rest, "ready", jsonHint);
      case "run":
        return handleStatusTransition(rest, "running", jsonHint);
      case "block":
        return handleStatusTransition(rest, "blocked", jsonHint);
      case "close":
        return handleClose(rest, jsonHint);
      default:
        throw new Error(
          `Unknown case subcommand: "${String(sub)}". Expected one of: open, ready, run, block, close.`,
        );
    }
  } catch (err) {
    return errResult(err, jsonHint);
  }
}
