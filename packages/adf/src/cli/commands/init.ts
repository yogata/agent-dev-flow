import { AdfStore } from "../../core/store.ts";
import { type GithubMode, type TraceStage, isGithubMode, isTraceStage } from "../../core/types.ts";

export interface CliResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

function readFlagValue(args: string[], index: number, flag: string): string {
  const value = args[index + 1];
  if (value === undefined || value.startsWith("-")) {
    throw new Error(`Missing value for option ${flag}`);
  }
  return value;
}

export function runInitCommand(args: string[]): CliResult {
  let root = process.cwd();
  let githubMode: GithubMode | undefined;
  let phases: string[] | undefined;
  let repo: string | undefined;
  let traceStage: TraceStage | undefined;
  let force = false;
  let json = false;

  try {
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      if (arg === "--root") {
        root = readFlagValue(args, i, arg);
        i++;
      } else if (arg === "--github-mode") {
        const value = readFlagValue(args, i, arg);
        if (!isGithubMode(value)) {
          throw new Error(`Invalid --github-mode "${value}". Expected one of: none, read-only, sync.`);
        }
        githubMode = value;
        i++;
      } else if (arg === "--phases") {
        const value = readFlagValue(args, i, arg);
        phases = value.split(",").map((p) => p.trim()).filter((p) => p.length > 0);
        i++;
      } else if (arg === "--repo") {
        repo = readFlagValue(args, i, arg);
        i++;
      } else if (arg === "--trace-stage") {
        const value = readFlagValue(args, i, arg);
        if (!isTraceStage(value)) {
          throw new Error(`Invalid --trace-stage "${value}". Expected one of: manufacturing, v-model.`);
        }
        traceStage = value;
        i++;
      } else if (arg === "--force") {
        force = true;
      } else if (arg === "--json") {
        json = true;
      } else {
        throw new Error(`Unknown option for init: "${arg}"`);
      }
    }

    const store = new AdfStore(root);
    const config = store.init({
      ...(phases !== undefined ? { phases } : {}),
      ...(githubMode !== undefined ? { githubMode } : {}),
      ...(repo !== undefined ? { repo } : {}),
      ...(traceStage !== undefined ? { traceStage } : {}),
      force,
    });

    if (json) {
      return {
        exitCode: 0,
        stdout: `${JSON.stringify({ initialized: true, configPath: store.paths.configPath, config }, null, 2)}\n`,
        stderr: "",
      };
    }

    return {
      exitCode: 0,
      stdout: `Initialized ADF at ${store.paths.configPath} (github.mode=${config.github.mode}, trace.stage=${config.trace.stage})\n`,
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
