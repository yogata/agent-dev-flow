import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { type CommandRunner, createGithubAdapter } from "../../adapters/github.ts";
import { AdfStore } from "../../core/store.ts";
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

function parsePositiveInt(value: string, flag: string): number {
  if (!/^\d+$/.test(value)) {
    throw new Error(`Invalid ${flag} "${value}". Expected a positive integer.`);
  }
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    throw new Error(`Invalid ${flag} "${value}". Expected a positive integer.`);
  }
  return num;
}

function resolveBody(root: string, body: string | undefined, bodyFile: string | undefined): string {
  if (body !== undefined && bodyFile !== undefined) {
    throw new Error("Options --body and --body-file are mutually exclusive.");
  }
  if (body === undefined && bodyFile === undefined) {
    throw new Error("Either --body <text> or --body-file <path> is required.");
  }
  if (body !== undefined) {
    return body;
  }
  const absPath = resolve(root, bodyFile!);
  return readFileSync(absPath, { encoding: "utf8" });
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

function buildAdapter(root: string, runner?: CommandRunner) {
  const store = new AdfStore(root);
  const config = store.loadConfig();
  const adapter = createGithubAdapter(config.github.mode, {
    repo: config.github.repo,
    ...(runner !== undefined ? { runner } : {}),
  });
  return { store, adapter };
}

function handleIssueView(args: string[], jsonHint: boolean, runner?: CommandRunner): CliResult {
  let root = process.cwd();
  let numberRaw = "";
  let json = jsonHint;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--root") { root = readFlagValue(args, i++, arg); }
    else if (arg === "--number") { numberRaw = readFlagValue(args, i++, arg); }
    else if (arg === "--json") { json = true; }
    else { throw new Error(`Unknown option for gh issue view: "${arg}"`); }
  }

  const issueNumber = parsePositiveInt(numberRaw, "--number");
  const { store, adapter } = buildAdapter(root, runner);
  const issue = adapter.readIssue(issueNumber, store.paths.root);
  return okResult(
    { ok: true, issue },
    `Issue #${issue.number} [${issue.state}]: ${issue.title}\n${issue.url}`,
    json,
  );
}

function handleIssueCreate(args: string[], jsonHint: boolean, runner?: CommandRunner): CliResult {
  let root = process.cwd();
  let title = "";
  let body: string | undefined;
  let bodyFile: string | undefined;
  let labels: string[] = [];
  let json = jsonHint;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--root") { root = readFlagValue(args, i++, arg); }
    else if (arg === "--title") { title = readFlagValue(args, i++, arg); }
    else if (arg === "--body") { body = readFlagValue(args, i++, arg); }
    else if (arg === "--body-file") { bodyFile = readFlagValue(args, i++, arg); }
    else if (arg === "--labels") { labels = splitCsv(readFlagValue(args, i++, arg)); }
    else if (arg === "--json") { json = true; }
    else { throw new Error(`Unknown option for gh issue create: "${arg}"`); }
  }

  const resolvedBody = resolveBody(root, body, bodyFile);
  const { store, adapter } = buildAdapter(root, runner);
  const issue = adapter.createIssue({ title, body: resolvedBody, labels }, store.paths.root);
  return okResult(
    { ok: true, issue },
    `Created issue #${issue.number} (verified sha256=${issue.bodyDigest}): ${issue.url}`,
    json,
  );
}

function handleIssueComment(args: string[], jsonHint: boolean, runner?: CommandRunner): CliResult {
  let root = process.cwd();
  let numberRaw = "";
  let body: string | undefined;
  let bodyFile: string | undefined;
  let json = jsonHint;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--root") { root = readFlagValue(args, i++, arg); }
    else if (arg === "--number") { numberRaw = readFlagValue(args, i++, arg); }
    else if (arg === "--body") { body = readFlagValue(args, i++, arg); }
    else if (arg === "--body-file") { bodyFile = readFlagValue(args, i++, arg); }
    else if (arg === "--json") { json = true; }
    else { throw new Error(`Unknown option for gh issue comment: "${arg}"`); }
  }

  const issueNumber = parsePositiveInt(numberRaw, "--number");
  const resolvedBody = resolveBody(root, body, bodyFile);
  const { store, adapter } = buildAdapter(root, runner);
  const comment = adapter.addIssueComment(issueNumber, resolvedBody, store.paths.root);
  return okResult(
    { ok: true, comment },
    `Commented on issue #${comment.issueNumber} (sha256=${comment.bodyDigest})`,
    json,
  );
}

function handlePrView(args: string[], jsonHint: boolean, runner?: CommandRunner): CliResult {
  let root = process.cwd();
  let numberRaw = "";
  let json = jsonHint;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--root") { root = readFlagValue(args, i++, arg); }
    else if (arg === "--number") { numberRaw = readFlagValue(args, i++, arg); }
    else if (arg === "--json") { json = true; }
    else { throw new Error(`Unknown option for gh pr view: "${arg}"`); }
  }

  const prNumber = parsePositiveInt(numberRaw, "--number");
  const { store, adapter } = buildAdapter(root, runner);
  const pr = adapter.readPr(prNumber, store.paths.root);
  return okResult(
    { ok: true, pr },
    `PR #${pr.number} [${pr.state}] (${pr.headRefName}): ${pr.title}\n${pr.url}`,
    json,
  );
}

export function runGhCommand(args: string[], opts?: { runner?: CommandRunner }): CliResult {
  const jsonHint = args.includes("--json");
  const [resource, action, ...rest] = args;

  try {
    if (resource === "issue") {
      if (action === "view") return handleIssueView(rest, jsonHint, opts?.runner);
      if (action === "create") return handleIssueCreate(rest, jsonHint, opts?.runner);
      if (action === "comment") return handleIssueComment(rest, jsonHint, opts?.runner);
      throw new Error(`Unknown gh issue subcommand: "${String(action)}". Expected one of: view, create, comment.`);
    }
    if (resource === "pr") {
      if (action === "view") return handlePrView(rest, jsonHint, opts?.runner);
      throw new Error(`Unknown gh pr subcommand: "${String(action)}". Expected: view.`);
    }
    throw new Error(`Unknown gh resource: "${String(resource)}". Expected "issue" or "pr".`);
  } catch (err) {
    return errResult(err, jsonHint);
  }
}
