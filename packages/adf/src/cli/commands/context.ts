import { buildPhaseContext, formatPhaseContextMarkdown } from "../../collab/context.ts";
import { AdfStore } from "../../core/store.ts";
import type { CliResult } from "./init.ts";

function readFlagValue(args: string[], index: number, flag: string): string {
  const value = args[index + 1];
  if (value === undefined || value.startsWith("-")) {
    throw new Error(`Missing value for option ${flag}`);
  }
  return value;
}

export function runContextCommand(args: string[]): CliResult {
  let root = process.cwd();
  let initiativeId = "";
  let json = false;

  try {
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      if (arg === "--root") {
        root = readFlagValue(args, i, arg);
        i++;
      } else if (arg === "--initiative") {
        initiativeId = readFlagValue(args, i, arg);
        i++;
      } else if (arg === "--json") {
        json = true;
      } else {
        throw new Error(`Unknown option for context: "${arg}"`);
      }
    }

    if (!initiativeId) {
      throw new Error("Option --initiative <id> is required.");
    }

    const store = new AdfStore(root);
    const bundle = buildPhaseContext(store, initiativeId);

    if (json) {
      return {
        exitCode: 0,
        stdout: `${JSON.stringify(bundle, null, 2)}\n`,
        stderr: "",
      };
    }

    return {
      exitCode: 0,
      stdout: formatPhaseContextMarkdown(bundle),
      stderr: "",
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (json) {
      return {
        exitCode: 1,
        stdout: `${JSON.stringify({ ok: false, error: message }, null, 2)}\n`,
        stderr: "",
      };
    }
    return {
      exitCode: 1,
      stdout: "",
      stderr: `Error: ${message}\n`,
    };
  }
}
