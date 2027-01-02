import { AdfStore } from "../../core/store.ts";
import {
  type ArtifactKind,
  type TraceRelation,
  isArtifactKind,
  isTraceRelation,
} from "../../core/types.ts";
import {
  addTraceLink,
  addTraceNode,
  checkTraceGraph,
  computeTraceCoverage,
  computeTraceImpact,
  removeTraceLink,
  removeTraceNode,
} from "../../trace/graph.ts";
import type { CliResult } from "./init.ts";

function readFlagValue(args: string[], index: number, flag: string): string {
  const value = args[index + 1];
  if (value === undefined || value.startsWith("-")) {
    throw new Error(`Missing value for option ${flag}`);
  }
  return value;
}

function okResult(payload: unknown, text: string, json: boolean, exitCode = 0): CliResult {
  if (json) {
    return { exitCode, stdout: `${JSON.stringify(payload, null, 2)}\n`, stderr: "" };
  }
  return { exitCode, stdout: `${text}\n`, stderr: "" };
}

function errResult(err: unknown, json: boolean): CliResult {
  const message = err instanceof Error ? err.message : String(err);
  if (json) {
    return { exitCode: 1, stdout: `${JSON.stringify({ ok: false, error: message }, null, 2)}\n`, stderr: "" };
  }
  return { exitCode: 1, stdout: "", stderr: `Error: ${message}\n` };
}

function handleNodeAdd(args: string[], jsonHint: boolean): CliResult {
  let root = process.cwd();
  let id = "";
  let kind: ArtifactKind | "" = "";
  let title: string | undefined;
  let path: string | undefined;
  let json = jsonHint;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--root") { root = readFlagValue(args, i++, arg); }
    else if (arg === "--id") { id = readFlagValue(args, i++, arg); }
    else if (arg === "--kind") {
      const val = readFlagValue(args, i++, arg);
      if (!isArtifactKind(val)) {
        throw new Error(`Invalid --kind "${val}".`);
      }
      kind = val;
    }
    else if (arg === "--title") { title = readFlagValue(args, i++, arg); }
    else if (arg === "--path") { path = readFlagValue(args, i++, arg); }
    else if (arg === "--json") { json = true; }
    else { throw new Error(`Unknown option for trace node add: "${arg}"`); }
  }

  if (!kind) {
    throw new Error("Option --kind <kind> is required.");
  }

  const store = new AdfStore(root);
  const node = store.withLock(`cli:trace:${process.pid}`, "node:add", () =>
    addTraceNode(store, { id, kind, title, path }),
  );
  return okResult({ ok: true, node }, `Added trace node "${node.id}" (${node.kind})`, json);
}

function handleNodeRemove(args: string[], jsonHint: boolean): CliResult {
  let root = process.cwd();
  let id = "";
  let json = jsonHint;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--root") { root = readFlagValue(args, i++, arg); }
    else if (arg === "--id") { id = readFlagValue(args, i++, arg); }
    else if (arg === "--json") { json = true; }
    else { throw new Error(`Unknown option for trace node remove: "${arg}"`); }
  }

  if (!id) {
    throw new Error("Option --id <nodeId> is required.");
  }

  const store = new AdfStore(root);
  const node = store.withLock(`cli:trace:${process.pid}`, "node:remove", () =>
    removeTraceNode(store, id),
  );
  return okResult({ ok: true, node }, `Removed trace node "${node.id}" (${node.kind})`, json);
}

function handleLinkAdd(args: string[], jsonHint: boolean): CliResult {
  let root = process.cwd();
  let from = "";
  let to = "";
  let relation: TraceRelation | "" = "";
  let json = jsonHint;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--root") { root = readFlagValue(args, i++, arg); }
    else if (arg === "--from") { from = readFlagValue(args, i++, arg); }
    else if (arg === "--to") { to = readFlagValue(args, i++, arg); }
    else if (arg === "--relation") {
      const val = readFlagValue(args, i++, arg);
      if (!isTraceRelation(val)) {
        throw new Error(`Invalid --relation "${val}".`);
      }
      relation = val;
    }
    else if (arg === "--json") { json = true; }
    else { throw new Error(`Unknown option for trace link add: "${arg}"`); }
  }

  if (!relation) {
    throw new Error("Option --relation <resolves|refines|implements|verifies> is required.");
  }

  const store = new AdfStore(root);
  const link = store.withLock(`cli:trace:${process.pid}`, "link:add", () =>
    addTraceLink(store, { from, to, relation }),
  );
  return okResult(
    { ok: true, link },
    `Added trace link "${link.from}" --${link.relation}--> "${link.to}"`,
    json,
  );
}

function handleLinkRemove(args: string[], jsonHint: boolean): CliResult {
  let root = process.cwd();
  let from = "";
  let to = "";
  let relation: TraceRelation | "" = "";
  let json = jsonHint;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--root") { root = readFlagValue(args, i++, arg); }
    else if (arg === "--from") { from = readFlagValue(args, i++, arg); }
    else if (arg === "--to") { to = readFlagValue(args, i++, arg); }
    else if (arg === "--relation") {
      const val = readFlagValue(args, i++, arg);
      if (!isTraceRelation(val)) {
        throw new Error(`Invalid --relation "${val}".`);
      }
      relation = val;
    }
    else if (arg === "--json") { json = true; }
    else { throw new Error(`Unknown option for trace link remove: "${arg}"`); }
  }

  if (!relation) {
    throw new Error("Option --relation <resolves|refines|implements|verifies> is required.");
  }

  const store = new AdfStore(root);
  const link = store.withLock(`cli:trace:${process.pid}`, "link:remove", () =>
    removeTraceLink(store, { from, to, relation }),
  );
  return okResult(
    { ok: true, link },
    `Removed trace link "${link.from}" --${link.relation}--> "${link.to}"`,
    json,
  );
}

function handleCheck(args: string[], jsonHint: boolean): CliResult {
  let root = process.cwd();
  let json = jsonHint;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--root") { root = readFlagValue(args, i++, arg); }
    else if (arg === "--json") { json = true; }
    else { throw new Error(`Unknown option for trace check: "${arg}"`); }
  }

  const store = new AdfStore(root);
  const report = checkTraceGraph(store);
  const lines = [
    `Trace Check (${report.stage}): ${report.ok ? "PASS" : "FAIL"} (${report.nodeCount} nodes, ${report.linkCount} links, ${report.errors.length} errors, ${report.warnings.length} warnings)`,
    ...report.errors.map((e) => `  [ERROR] ${e.code}: ${e.message}`),
    ...report.warnings.map((w) => `  [WARN] ${w.code}: ${w.message}`),
  ];
  return okResult(report, lines.join("\n"), json, report.ok ? 0 : 1);
}

function handleCoverage(args: string[], jsonHint: boolean): CliResult {
  let root = process.cwd();
  let json = jsonHint;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--root") { root = readFlagValue(args, i++, arg); }
    else if (arg === "--json") { json = true; }
    else { throw new Error(`Unknown option for trace coverage: "${arg}"`); }
  }

  const store = new AdfStore(root);
  const report = computeTraceCoverage(store);
  const lines = [
    `Trace Coverage: ${report.coveredCount}/${report.requirementCount} requirements covered`,
    ...report.items.map((item) => `  ${item.requirementId}: ${item.downstreamCount} downstream`),
  ];
  return okResult(report, lines.join("\n"), json);
}

function handleImpact(args: string[], jsonHint: boolean): CliResult {
  let root = process.cwd();
  let id = "";
  let json = jsonHint;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--root") { root = readFlagValue(args, i++, arg); }
    else if (arg === "--id") { id = readFlagValue(args, i++, arg); }
    else if (arg === "--json") { json = true; }
    else { throw new Error(`Unknown option for trace impact: "${arg}"`); }
  }

  if (!id) {
    throw new Error("Option --id <nodeId> is required.");
  }

  const store = new AdfStore(root);
  const report = computeTraceImpact(store, id);
  const lines = [
    `Trace Impact for "${report.targetId}" (${report.targetKind}): ${report.impacted.length} downstream`,
    ...report.impacted.map((item) => `  [d=${item.distance}] ${item.id} (${item.kind})`),
  ];
  return okResult(report, lines.join("\n"), json);
}

export function runTraceCommand(args: string[]): CliResult {
  const jsonHint = args.includes("--json");
  const [sub, ...rest] = args;

  try {
    switch (sub) {
      case "node": {
        const [action, ...nodeRest] = rest;
        if (action === "add") return handleNodeAdd(nodeRest, jsonHint);
        if (action === "remove") return handleNodeRemove(nodeRest, jsonHint);
        throw new Error(`Unknown trace node subcommand: "${String(action)}". Expected "add" or "remove".`);
      }
      case "link": {
        const [action, ...linkRest] = rest;
        if (action === "add") return handleLinkAdd(linkRest, jsonHint);
        if (action === "remove") return handleLinkRemove(linkRest, jsonHint);
        throw new Error(`Unknown trace link subcommand: "${String(action)}". Expected "add" or "remove".`);
      }
      case "check":
        return handleCheck(rest, jsonHint);
      case "coverage":
        return handleCoverage(rest, jsonHint);
      case "impact":
        return handleImpact(rest, jsonHint);
      default:
        throw new Error(
          `Unknown trace subcommand: "${String(sub)}". Expected one of: node, link, check, coverage, impact.`,
        );
    }
  } catch (err) {
    return errResult(err, jsonHint);
  }
}
