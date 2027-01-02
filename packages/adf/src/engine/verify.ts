import type { AdfStore } from "../core/store.ts";
import { checkTraceGraph } from "../trace/graph.ts";
import { verifyTraceDocuments } from "./doc-verify.ts";

export interface VerifyGateResult {
  name: string;
  passed: boolean;
  exitCode: number;
  detail: string;
}

export interface VerifyReport {
  ok: boolean;
  gates: VerifyGateResult[];
}

export type VerifyCommandRunner = (
  command: string,
  cwd: string,
) => { exitCode: number; stdout: string; stderr: string };

function defaultCommandRunner(command: string, cwd: string) {
  const shell = process.platform === "win32" ? ["pwsh", "-NoProfile", "-Command", command] : ["sh", "-c", command];
  const proc = Bun.spawnSync(shell, { cwd });
  return {
    exitCode: proc.exitCode,
    stdout: proc.stdout.toString("utf8"),
    stderr: proc.stderr.toString("utf8"),
  };
}

export function runVerify(
  store: AdfStore,
  opts: { commands?: string[]; runner?: VerifyCommandRunner } = {},
): VerifyReport {
  const gates: VerifyGateResult[] = [];

  try {
    const config = store.loadConfig();
    gates.push({
      name: "config",
      passed: true,
      exitCode: 0,
      detail: `Config valid (github.mode=${config.github.mode}, trace.stage=${config.trace.stage})`,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    gates.push({
      name: "config",
      passed: false,
      exitCode: 1,
      detail: message,
    });
    return { ok: false, gates };
  }

  const trace = checkTraceGraph(store);
  gates.push({
    name: "trace",
    passed: trace.ok,
    exitCode: trace.ok ? 0 : 1,
    detail: trace.ok
      ? `Trace check passed (${trace.nodeCount} nodes, ${trace.linkCount} links, ${trace.warnings.length} warnings)`
      : `Trace check failed (${trace.errors.length} errors, ${trace.warnings.length} warnings)`,
  });

  const docs = verifyTraceDocuments(store);
  gates.push({
    name: "docs",
    passed: docs.passed,
    exitCode: docs.passed ? 0 : 1,
    detail: docs.passed
      ? `Document check passed (${docs.checkedCount} markdown doc(s))`
      : `Document check failed (${docs.errors.length} error(s): ${docs.errors.join("; ")})`,
  });

  const runner = opts.runner ?? defaultCommandRunner;
  for (const command of opts.commands ?? []) {
    const res = runner(command, store.paths.root);
    gates.push({
      name: `cmd:${command}`,
      passed: res.exitCode === 0,
      exitCode: res.exitCode,
      detail:
        res.exitCode === 0
          ? "passed"
          : (res.stderr.trim() || res.stdout.trim() || `exited with code ${res.exitCode}`),
    });
  }

  return {
    ok: gates.every((g) => g.passed),
    gates,
  };
}
