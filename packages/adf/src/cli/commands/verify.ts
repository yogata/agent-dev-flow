import { AdfStore } from "../../core/store.ts";
import { runVerify } from "../../engine/verify.ts";
import type { CliResult } from "./init.ts";

function readFlagValue(args: string[], index: number, flag: string): string {
  const value = args[index + 1];
  if (value === undefined || value.startsWith("-")) {
    throw new Error(`Missing value for option ${flag}`);
  }
  return value;
}

export function runVerifyCommand(args: string[]): CliResult {
  let root = process.cwd();
  const commands: string[] = [];
  let json = false;

  try {
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      if (arg === "--root") {
        root = readFlagValue(args, i++, arg);
      } else if (arg === "--cmd") {
        commands.push(readFlagValue(args, i++, arg));
      } else if (arg === "--json") {
        json = true;
      } else {
        throw new Error(`Unknown option for verify: "${arg}"`);
      }
    }

    const store = new AdfStore(root);
    const report = runVerify(store, { commands });

    if (json) {
      return {
        exitCode: report.ok ? 0 : 1,
        stdout: `${JSON.stringify(report, null, 2)}\n`,
        stderr: "",
      };
    }

    const lines = [
      `ADF Verify: ${report.ok ? "PASS" : "FAIL"}`,
      ...report.gates.map((g) => `  [${g.passed ? "PASS" : "FAIL"}] ${g.name}: ${g.detail}`),
    ];
    return {
      exitCode: report.ok ? 0 : 1,
      stdout: `${lines.join("\n")}\n`,
      stderr: "",
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (json) {
      return { exitCode: 1, stdout: `${JSON.stringify({ ok: false, error: message }, null, 2)}\n`, stderr: "" };
    }
    return { exitCode: 1, stdout: "", stderr: `Error: ${message}\n` };
  }
}
