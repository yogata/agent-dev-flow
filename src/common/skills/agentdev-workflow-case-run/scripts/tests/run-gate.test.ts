import { describe, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { formatSummaryLine, type RunMeta } from "../run-gate.ts";

const runGateEntry = join(import.meta.dir, "..", "run-gate.ts");

async function runGateCli(args: string[]): Promise<{ stdout: string; exitCode: number }> {
  const proc = Bun.spawn(["bun", runGateEntry, ...args], { stdout: "pipe", stderr: "pipe", stdin: "ignore" });
  const stdout = await new Response(proc.stdout).text();
  await proc.exited;
  return { stdout, exitCode: proc.exitCode ?? -1 };
}

function metaPathFrom(stdout: string): string {
  const match = stdout.match(/meta=(\S+)/);
  if (match === null) throw new Error(`summary line has no meta path: ${stdout}`);
  return match[1]!;
}

function makeScratch(): string {
  return mkdtempSync(join(tmpdir(), "run-gate-test-"));
}

describe("run-gate 検証結果表示ランナー", () => {
  test("formatSummaryLine は契約どおりの一行サマリを返す", () => {
    const meta: RunMeta = {
      label: "demo",
      command: ["x"],
      exitCode: 0,
      signal: null,
      targetRevision: null,
      scope: null,
      scratchDir: "s",
      stdoutPath: "s/stdout.log",
      stderrPath: "s/stderr.log",
      startedAt: "2026-01-01T00:00:00.000Z",
      finishedAt: "2026-01-01T00:00:01.000Z",
      durationMs: 1000,
      reclaimed: false,
    };
    const line = formatSummaryLine(meta, "s/meta.json");
    expect(line.startsWith("[run-gate]")).toBe(true);
    expect(line).toContain("label=demo");
    expect(line).toContain("exit=0");
    expect(line).toContain("result=pass");
    expect(line).toContain("meta=s/meta.json");
  });

  test("成功 run は終了コード 0 と result=pass を返し stdout を退避する", async () => {
    const scratch = makeScratch();
    const { stdout, exitCode } = await runGateCli([
      "run", "--label", "ok", "--scratch", scratch, "--",
      "bun", "-e", "process.stdout.write('ok-output')",
    ]);
    expect(exitCode).toBe(0);
    expect(stdout).toContain("result=pass");
    const meta = JSON.parse(readFileSync(metaPathFrom(stdout), "utf8"));
    expect(meta.exitCode).toBe(0);
    expect(meta.signal).toBeNull();
    expect(meta.reclaimed).toBe(false);
    expect(meta.finishedAt).not.toBeNull();
    expect(typeof meta.durationMs).toBe("number");
    expect(readFileSync(meta.stdoutPath, "utf8")).toContain("ok-output");
  });

  test("失敗 run は子の終了コードを透過し stderr を退避して生ログを stdout へ出さない", async () => {
    const scratch = makeScratch();
    const { stdout, exitCode } = await runGateCli([
      "run", "--label", "fail", "--scratch", scratch, "--",
      "bun", "-e", "process.stderr.write('boom'); process.exit(3)",
    ]);
    expect(exitCode).toBe(3);
    expect(stdout).toContain("result=fail");
    expect(stdout).not.toContain("boom");
    const meta = JSON.parse(readFileSync(metaPathFrom(stdout), "utf8"));
    expect(meta.exitCode).toBe(3);
    expect(readFileSync(meta.stderrPath, "utf8")).toContain("boom");
  });

  test("起動失敗は終了コード 2 で fail になる", async () => {
    const scratch = makeScratch();
    const { stdout, exitCode } = await runGateCli([
      "run", "--label", "missing", "--scratch", scratch, "--",
      "definitely-missing-command-xyz",
    ]);
    expect(exitCode).toBe(2);
    expect(stdout).toContain("result=fail");
    const meta = JSON.parse(readFileSync(metaPathFrom(stdout), "utf8"));
    expect(meta.exitCode).toBe(2);
    expect(meta.signal).toBeNull();
  });

  test("--timeout-sec 超過で子を停止し 1 で fail になる", async () => {
    const scratch = makeScratch();
    const { stdout, exitCode } = await runGateCli([
      "run", "--label", "slow", "--scratch", scratch, "--timeout-sec", "1", "--",
      "bun", "-e", "await Bun.sleep(8000)",
    ]);
    expect(exitCode).toBe(1);
    const meta = JSON.parse(readFileSync(metaPathFrom(stdout), "utf8"));
    expect(meta.exitCode).toBeNull();
    expect(meta.signal).not.toBeNull();
  }, 20000);

  test("reclaim は取り損ねた結果行を復元する", async () => {
    const scratch = makeScratch();
    const first = await runGateCli([
      "run", "--label", "ok", "--scratch", scratch, "--",
      "bun", "-e", "process.stdout.write('done')",
    ]);
    expect(first.exitCode).toBe(0);
    const metaPath = metaPathFrom(first.stdout);
    const meta = JSON.parse(readFileSync(metaPath, "utf8"));
    meta.exitCode = null;
    meta.finishedAt = null;
    meta.reclaimed = false;
    writeFileSync(metaPath, `${JSON.stringify(meta, null, 2)}\n`);
    const second = await runGateCli(["reclaim", "--meta", metaPath]);
    expect(second.exitCode).toBe(1);
    expect(second.stdout).toContain("result=fail");
    const restored = JSON.parse(readFileSync(metaPath, "utf8"));
    expect(restored.reclaimed).toBe(true);
    expect(restored.finishedAt).not.toBeNull();
  });

  test("用法エラーは終了コード 2 で stdout を汚さない", async () => {
    const { stdout, exitCode } = await runGateCli(["run", "--scratch", makeScratch(), "--", "bun", "-e", ""]);
    expect(exitCode).toBe(2);
    expect(stdout).toBe("");
  });
});
