// 検証結果表示ランナー: 子プロセスの生ログをファイルへ退避し、一行サマリだけを返す。
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export interface RunMeta {
  label: string;
  command: string[];
  exitCode: number | null;
  signal: string | null;
  targetRevision: string | null;
  scope: string | null;
  scratchDir: string;
  stdoutPath: string;
  stderrPath: string;
  startedAt: string;
  finishedAt: string | null;
  durationMs: number | null;
  reclaimed: boolean;
}

function byteSize(path: string): number {
  return existsSync(path) ? statSync(path).size : 0;
}

export function formatSummaryLine(meta: RunMeta, metaPath: string): string {
  const exit = meta.exitCode ?? 1;
  const result = exit === 0 ? "pass" : "fail";
  return `[run-gate] label=${meta.label} exit=${exit} result=${result} stdout=${byteSize(meta.stdoutPath)}B stderr=${byteSize(meta.stderrPath)}B meta=${metaPath}`;
}

export function parseFlagArgs(args: string[]): { flags: Map<string, string>; cmd: string[] } {
  const sep = args.indexOf("--");
  const flagPart = sep === -1 ? args : args.slice(0, sep);
  const cmd = sep === -1 ? [] : args.slice(sep + 1);
  const flags = new Map<string, string>();
  for (let i = 0; i < flagPart.length; i++) {
    const arg = flagPart[i]!;
    if (!arg.startsWith("--")) continue;
    const eq = arg.indexOf("=");
    if (eq !== -1) {
      flags.set(arg.slice(2, eq), arg.slice(eq + 1));
      continue;
    }
    const value = flagPart[i + 1];
    if (value === undefined || value.startsWith("--")) {
      flags.set(arg.slice(2), "");
    } else {
      flags.set(arg.slice(2), value);
      i++;
    }
  }
  return { flags, cmd };
}

function persistMeta(metaPath: string, meta: RunMeta): void {
  writeFileSync(metaPath, `${JSON.stringify(meta, null, 2)}\n`);
}

function usageError(message: string): never {
  console.error(`error: ${message}`);
  console.error("usage: run-gate.ts run --label <label> [--scratch <dir>] [--case <id>] [--revision <sha>] [--scope <text>] [--timeout-sec <sec>] -- <command...>");
  console.error("       run-gate.ts reclaim --meta <meta.json>");
  process.exit(2);
}

async function runMode(args: string[]): Promise<never> {
  const { flags, cmd } = parseFlagArgs(args);
  const label = flags.get("label");
  if (!label || label.length === 0) usageError("--label is required");
  if (cmd.length === 0) usageError("command after -- is required");
  const scratchRoot = flags.get("scratch")
    ?? (flags.get("case")
      ? join(".agentdev", "tmp", `case-${flags.get("case")!}`, "run-gate")
      : join(".agentdev", "tmp", "run-gate"));
  const safeLabel = label.replace(/[^A-Za-z0-9._-]+/g, "-");
  const dir = join(scratchRoot, safeLabel);
  mkdirSync(dir, { recursive: true });
  const stdoutPath = join(dir, "stdout.log");
  const stderrPath = join(dir, "stderr.log");
  const metaPath = join(dir, "meta.json");
  const timeoutSec = Number(flags.get("timeout-sec") ?? "0");
  const meta: RunMeta = {
    label,
    command: cmd,
    exitCode: null,
    signal: null,
    targetRevision: flags.get("revision") ?? null,
    scope: flags.get("scope") ?? null,
    scratchDir: dir,
    stdoutPath,
    stderrPath,
    startedAt: new Date().toISOString(),
    finishedAt: null,
    durationMs: null,
    reclaimed: false,
  };
  persistMeta(metaPath, meta);
  let proc: Bun.Subprocess<"ignore", "pipe", "pipe">;
  try {
    proc = Bun.spawn({ cmd, stdout: "pipe", stderr: "pipe", stdin: "ignore" });
  } catch (error) {
    writeFileSync(stderrPath, `run-gate spawn error: ${String(error)}\n`);
    meta.exitCode = 2;
    meta.finishedAt = new Date().toISOString();
    meta.durationMs = Date.now() - Date.parse(meta.startedAt);
    persistMeta(metaPath, meta);
    console.log(formatSummaryLine(meta, metaPath));
    return process.exit(2);
  }
  let timedOut = false;
  const timer = timeoutSec > 0
    ? setTimeout(() => {
      timedOut = true;
      try {
        proc.kill();
      } catch {
        // 既に終了している場合は何もしない
      }
    }, timeoutSec * 1000)
    : null;
  await proc.exited;
  if (timer !== null) clearTimeout(timer);
  const stdoutText = await new Response(proc.stdout as ReadableStream).text();
  const stderrText = await new Response(proc.stderr as ReadableStream).text();
  writeFileSync(stdoutPath, stdoutText);
  writeFileSync(stderrPath, stderrText);
  const signalName: string | null = typeof proc.signalCode === "string" ? proc.signalCode : null;
  meta.signal = timedOut ? "SIGTERM" : signalName;
  meta.exitCode = timedOut ? null : proc.exitCode;
  meta.finishedAt = new Date().toISOString();
  meta.durationMs = Date.now() - Date.parse(meta.startedAt);
  persistMeta(metaPath, meta);
  console.log(formatSummaryLine(meta, metaPath));
  return process.exit(meta.exitCode ?? 1);
}

function reclaimMode(args: string[]): never {
  const { flags } = parseFlagArgs(args);
  const metaPath = flags.get("meta");
  if (!metaPath) usageError("--meta is required");
  if (!existsSync(metaPath)) usageError(`meta not found: ${metaPath}`);
  const meta = JSON.parse(readFileSync(metaPath, "utf8")) as RunMeta;
  if (meta.finishedAt === null) {
    meta.finishedAt = new Date().toISOString();
    meta.exitCode = meta.exitCode ?? 1;
  }
  meta.reclaimed = true;
  persistMeta(metaPath, meta);
  console.log(formatSummaryLine(meta, metaPath));
  return process.exit(meta.exitCode ?? 1);
}

if (import.meta.main) {
  const [mode, ...rest] = process.argv.slice(2);
  if (mode === "run") {
    await runMode(rest);
  } else if (mode === "reclaim") {
    reclaimMode(rest);
  } else {
    usageError(`unknown mode: ${mode ?? "(empty)"}`);
  }
}
