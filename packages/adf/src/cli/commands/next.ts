import { AdfStore } from "../../core/store.ts";
import { computeNextActions } from "../../engine/next.ts";
import type { CliResult } from "./init.ts";

function readFlagValue(args: string[], index: number, flag: string): string {
  const value = args[index + 1];
  if (value === undefined || value.startsWith("-")) {
    throw new Error(`Missing value for option ${flag}`);
  }
  return value;
}

export function runNextCommand(args: string[]): CliResult {
  let root = process.cwd();
  let json = false;

  try {
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      if (arg === "--root") {
        root = readFlagValue(args, i++, arg);
      } else if (arg === "--json") {
        json = true;
      } else {
        throw new Error(`Unknown option for next: "${arg}"`);
      }
    }

    const store = new AdfStore(root);
    const report = computeNextActions(store);

    if (json) {
      return { exitCode: 0, stdout: `${JSON.stringify(report, null, 2)}\n`, stderr: "" };
    }

    const lines = [
      `ADF Next (lockHeld=${report.lockHeld}, traceOk=${report.traceOk})`,
      ...report.actions.map((a) => `  - [${a.kind}]${a.targetId ? ` ${a.targetId}` : ""}: ${a.reason}`),
    ];
    return { exitCode: 0, stdout: `${lines.join("\n")}\n`, stderr: "" };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (json) {
      return { exitCode: 1, stdout: `${JSON.stringify({ ok: false, error: message }, null, 2)}\n`, stderr: "" };
    }
    return { exitCode: 1, stdout: "", stderr: `Error: ${message}\n` };
  }
}
