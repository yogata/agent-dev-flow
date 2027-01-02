import { AdfStore } from "../../core/store.ts";
import {
  LEARNING_CATEGORIES,
  type LearningCategory,
  isLearningCategory,
} from "../../core/types.ts";
import { recordLearning } from "../../engine/learning.ts";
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

function handleAdd(args: string[], jsonHint: boolean): CliResult {
  let root = process.cwd();
  let id = "";
  let category: LearningCategory | "" = "";
  let title = "";
  let insight = "";
  let sourceRef: string | undefined;
  let json = jsonHint;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--root") { root = readFlagValue(args, i++, arg); }
    else if (arg === "--id") { id = readFlagValue(args, i++, arg); }
    else if (arg === "--category") {
      const val = readFlagValue(args, i++, arg);
      if (!isLearningCategory(val)) {
        throw new Error(
          `Invalid --category "${val}". Expected one of: ${LEARNING_CATEGORIES.join(", ")}.`,
        );
      }
      category = val;
    }
    else if (arg === "--title") { title = readFlagValue(args, i++, arg); }
    else if (arg === "--insight") { insight = readFlagValue(args, i++, arg); }
    else if (arg === "--source-ref") { sourceRef = readFlagValue(args, i++, arg); }
    else if (arg === "--json") { json = true; }
    else { throw new Error(`Unknown option for learning add: "${arg}"`); }
  }

  if (!category) {
    throw new Error(`Option --category <${LEARNING_CATEGORIES.join("|")}> is required.`);
  }

  const store = new AdfStore(root);
  const record = store.withLock(`cli:learning:${process.pid}`, "add", () =>
    recordLearning(store, {
      id,
      category,
      title,
      insight,
      ...(sourceRef !== undefined ? { sourceRef } : {}),
    }),
  );
  return okResult(
    { ok: true, record },
    `Recorded learning "${record.id}" (${record.category}): ${record.title}`,
    json,
  );
}

function handleList(args: string[], jsonHint: boolean): CliResult {
  let root = process.cwd();
  let category: LearningCategory | undefined;
  let json = jsonHint;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--root") { root = readFlagValue(args, i++, arg); }
    else if (arg === "--category") {
      const val = readFlagValue(args, i++, arg);
      if (!isLearningCategory(val)) {
        throw new Error(
          `Invalid --category "${val}". Expected one of: ${LEARNING_CATEGORIES.join(", ")}.`,
        );
      }
      category = val;
    }
    else if (arg === "--json") { json = true; }
    else { throw new Error(`Unknown option for learning list: "${arg}"`); }
  }

  const store = new AdfStore(root);
  store.loadConfig();
  const items = store.listLearnings(category);
  const lines = [
    `Learnings (${items.length}):`,
    ...items.map((item) => `  - [${item.category}] ${item.id}: ${item.title}`),
  ];
  return okResult({ ok: true, items }, lines.join("\n"), json);
}

export function runLearningCommand(args: string[]): CliResult {
  const jsonHint = args.includes("--json");
  const [sub, ...rest] = args;

  try {
    switch (sub) {
      case "add":
        return handleAdd(rest, jsonHint);
      case "list":
        return handleList(rest, jsonHint);
      default:
        throw new Error(`Unknown learning subcommand: "${String(sub)}". Expected "add" or "list".`);
    }
  } catch (err) {
    return errResult(err, jsonHint);
  }
}
