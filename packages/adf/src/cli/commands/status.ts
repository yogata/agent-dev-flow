import { createGithubAdapter } from "../../adapters/github.ts";
import { AdfStore } from "../../core/store.ts";
import type { CliResult } from "./init.ts";

function readFlagValue(args: string[], index: number, flag: string): string {
  const value = args[index + 1];
  if (value === undefined || value.startsWith("-")) {
    throw new Error(`Missing value for option ${flag}`);
  }
  return value;
}

export function runStatusCommand(args: string[]): CliResult {
  let root = process.cwd();
  let json = false;

  try {
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      if (arg === "--root") {
        root = readFlagValue(args, i, arg);
        i++;
      } else if (arg === "--json") {
        json = true;
      } else {
        throw new Error(`Unknown option for status: "${arg}"`);
      }
    }

    const store = new AdfStore(root);
    const config = store.loadConfig();
    const github = createGithubAdapter(config.github.mode, { repo: config.github.repo });
    const initiatives = store.listInitiatives();
    const cases = store.listCases();
    const lock = store.readLock();

    const payload = {
      initialized: true,
      config,
      githubCapabilities: github.capabilities(),
      initiativesCount: initiatives.length,
      casesCount: cases.length,
      lock,
    };

    if (json) {
      return {
        exitCode: 0,
        stdout: `${JSON.stringify(payload, null, 2)}\n`,
        stderr: "",
      };
    }

    const lines = [
      `ADF Status (${store.paths.root})`,
      `  phases: ${config.phases.join(" -> ")}`,
      `  github.mode: ${config.github.mode} (read=${payload.githubCapabilities.canRead}, write=${payload.githubCapabilities.canWrite})`,
      `  trace.stage: ${config.trace.stage}`,
      `  initiatives: ${initiatives.length}`,
      `  cases: ${cases.length}`,
      `  lock: ${lock ? `${lock.owner} (${lock.reason})` : "none"}`,
    ];
    return {
      exitCode: 0,
      stdout: `${lines.join("\n")}\n`,
      stderr: "",
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (json) {
      return {
        exitCode: 1,
        stdout: `${JSON.stringify({ initialized: false, error: message }, null, 2)}\n`,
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
