import { createWorktree, listWorktrees, removeWorktree } from "../../adapters/worktree.ts";
import type { CliResult } from "./init.ts";

function readFlagValue(args: string[], index: number, flag: string): string {
  const value = args[index + 1];
  if (value === undefined || value.startsWith("-")) {
    throw new Error(`Missing value for option ${flag}`);
  }
  return value;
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

function handleList(args: string[], jsonHint: boolean): CliResult {
  let root = process.cwd();
  let json = jsonHint;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--root") { root = readFlagValue(args, i++, arg); }
    else if (arg === "--json") { json = true; }
    else { throw new Error(`Unknown option for worktree list: "${arg}"`); }
  }

  const worktrees = listWorktrees(root);
  const lines = [
    `Worktrees (${worktrees.length}):`,
    ...worktrees.map((w) => `  - ${w.path} (${w.branch ?? w.head.slice(0, 7)})`),
  ];
  return okResult({ ok: true, worktrees }, lines.join("\n"), json);
}

function handleCreate(args: string[], jsonHint: boolean): CliResult {
  let root = process.cwd();
  let path = "";
  let branch = "";
  let baseRef: string | undefined;
  let json = jsonHint;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--root") { root = readFlagValue(args, i++, arg); }
    else if (arg === "--path") { path = readFlagValue(args, i++, arg); }
    else if (arg === "--branch") { branch = readFlagValue(args, i++, arg); }
    else if (arg === "--base") { baseRef = readFlagValue(args, i++, arg); }
    else if (arg === "--json") { json = true; }
    else { throw new Error(`Unknown option for worktree create: "${arg}"`); }
  }

  const created = createWorktree(root, {
    path,
    branch,
    ...(baseRef !== undefined ? { baseRef } : {}),
  });
  return okResult(
    { ok: true, ...created },
    `Created worktree at ${created.path} on branch "${created.branch}"`,
    json,
  );
}

function handleRemove(args: string[], jsonHint: boolean): CliResult {
  let root = process.cwd();
  let path = "";
  let force = false;
  let json = jsonHint;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--root") { root = readFlagValue(args, i++, arg); }
    else if (arg === "--path") { path = readFlagValue(args, i++, arg); }
    else if (arg === "--force") { force = true; }
    else if (arg === "--json") { json = true; }
    else { throw new Error(`Unknown option for worktree remove: "${arg}"`); }
  }

  const removed = removeWorktree(root, { path, force });
  return okResult(
    { ok: true, ...removed },
    `Removed worktree at ${removed.removedPath}`,
    json,
  );
}

export function runWorktreeCommand(args: string[]): CliResult {
  const jsonHint = args.includes("--json");
  const [sub, ...rest] = args;

  try {
    switch (sub) {
      case "list":
        return handleList(rest, jsonHint);
      case "create":
        return handleCreate(rest, jsonHint);
      case "remove":
        return handleRemove(rest, jsonHint);
      default:
        throw new Error(
          `Unknown worktree subcommand: "${String(sub)}". Expected one of: list, create, remove.`,
        );
    }
  } catch (err) {
    return errResult(err, jsonHint);
  }
}
