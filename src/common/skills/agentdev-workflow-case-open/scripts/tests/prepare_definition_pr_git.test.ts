import { afterEach, describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

import { wholeScopeTraceabilityReport } from "./traceability-report-fixture";
import {
  decideExitCode,
  runMeasurementDateConvergence,
  runPrepareDefinitionPr,
  type CommandSpec,
  type GateCommandSpec,
  type MechanicalRunner,
  type PrepareDefinitionPrInput,
} from "../src/prepare_definition_pr";

const tempDirs: string[] = [];

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

function createTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

function runGit(cwd: string, args: readonly string[]): string {
  const res = spawnSync("git", [...args], { cwd, encoding: "utf-8" });
  if (res.status !== 0) {
    throw new Error(`git ${args.join(" ")} failed (${res.status}): ${res.stderr}`);
  }
  return res.stdout ?? "";
}

function initRepoWithFiles(files: Record<string, string>): string {
  const repoDir = createTempDir("adf-prep-git-");
  runGit(repoDir, ["init", "-b", "main"]);
  runGit(repoDir, ["config", "core.autocrlf", "false"]);
  runGit(repoDir, ["config", "user.name", "Test User"]);
  runGit(repoDir, ["config", "user.email", "test@example.com"]);
  for (const [rel, content] of Object.entries(files)) {
    const abs = path.join(repoDir, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, "utf-8");
  }
  runGit(repoDir, ["add", "--", ...Object.keys(files)]);
  runGit(repoDir, ["commit", "-m", "chore: initial commit"]);
  return repoDir;
}

function createRealGitRunner(
  gateResponder: (spec: CommandSpec) => { exitCode: number; stdout: string; stderr: string } | null,
): MechanicalRunner {
  return {
    run(spec) {
      if (spec.command !== "git") {
        const mocked = gateResponder(spec);
        if (mocked !== null) return mocked;
      }
      const res = spawnSync(spec.command, [...spec.args], {
        cwd: spec.cwd,
        encoding: "utf-8",
        timeout: spec.timeoutMs,
      });
      return {
        exitCode: res.status ?? 1,
        stdout: res.stdout ?? "",
        stderr: res.stderr ?? "",
      };
    },
    readTextFile(absolutePath) {
      return fs.readFileSync(absolutePath, "utf-8");
    },
    writeTextFile(absolutePath, content) {
      fs.mkdirSync(path.dirname(absolutePath), { recursive: true });
      fs.writeFileSync(absolutePath, content, "utf-8");
    },
    exists(absolutePath) {
      return fs.existsSync(absolutePath);
    },
  };
}

function makeGate(name: string, cwd: string, extraArgs: readonly string[] = []): GateCommandSpec {
  return {
    name,
    command: "bun",
    args: [name, ...extraArgs],
    cwd,
    timeoutMs: 30000,
  };
}

function makeWholeScopeTraceabilityReport(): string {
  return wholeScopeTraceabilityReport();
}

describe("prepare_definition_pr 実 Git 変更範囲保護", () => {
  test("事前 stage 済み無関係ファイル・未 stage 変更・未追跡ファイルを混入させず、stage 状態も保全する", () => {
    const repoDir = initRepoWithFiles({
      "a.md": "| 行1 | 旧文 |\n",
      "foreign.md": "initial foreign\n",
      "unstaged.md": "initial unstaged\n",
    });

    const worktreeRel = ".worktrees/issue-4246";
    const worktreeAbs = path.join(repoDir, worktreeRel);
    runGit(repoDir, ["worktree", "add", worktreeAbs, "-b", "definition/issue-4246", "main"]);

    // worktree 内に事前 stage・未 stage 変更・未追跡ファイルを配置する
    fs.writeFileSync(path.join(worktreeAbs, "foreign.md"), "staged foreign change\n", "utf-8");
    runGit(worktreeAbs, ["add", "--", "foreign.md"]);
    fs.writeFileSync(path.join(worktreeAbs, "unstaged.md"), "unstaged modification\n", "utf-8");
    fs.writeFileSync(path.join(worktreeAbs, "untracked.md"), "untracked content\n", "utf-8");

    const runner = createRealGitRunner((spec) => {
      if (spec.args.includes("traceability-check")) {
        return { exitCode: 0, stdout: makeWholeScopeTraceabilityReport(), stderr: "" };
      }
      return { exitCode: 0, stdout: "ok\n", stderr: "" };
    });

    const input: PrepareDefinitionPrInput = {
      repoRoot: repoDir,
      worktreeRoot: worktreeRel,
      branch: "definition/issue-4246",
      baseRef: "main",
      rootCaseId: "#4246",
      definitionEdits: [
        {
          path: "a.md",
          oldText: "| 行1 | 旧文 |",
          newText: "| 行1 | 新文 |",
        },
      ],
      requiresIndexRegeneration: false,
      stagePaths: ["a.md"],
      commitMessage: "docs(definition): update a.md",
      traceabilityReqIds: [],
      generateIndexesGate: makeGate("generate_indexes", worktreeAbs),
      checkIntegrityGate: makeGate("check_integrity", worktreeAbs),
      traceabilityGate: makeGate("traceability-check", worktreeAbs),
    };

    const report = runPrepareDefinitionPr(input, runner);
    expect(report.warnings).toEqual([]);
    expect(report.result.steps.filter((s) => s.status === "fail")).toEqual([]);
    expect(decideExitCode(report)).toBe(0);

    // HEAD commit に含まれるファイルは許可対象の a.md のみ
    const committedFilesRaw = runGit(worktreeAbs, ["diff-tree", "--no-commit-id", "--name-only", "-z", "-r", "HEAD"]);
    const committedFiles = committedFilesRaw.split("\0").filter((p) => p.length > 0);
    expect(committedFiles).toEqual(["a.md"]);

    // 事前 stage 済み・未 stage・未追跡状態がすべてそのまま保持される
    const statusRaw = runGit(worktreeAbs, ["status", "--porcelain", "-z"]);
    const statusEntries = statusRaw.split("\0").filter((entry) => entry.length > 0);
    expect(statusEntries).toContain("M  foreign.md");
    expect(statusEntries).toContain(" M unstaged.md");
    expect(statusEntries).toContain("?? untracked.md");
    expect(fs.readFileSync(path.join(worktreeAbs, "foreign.md"), "utf-8")).toBe("staged foreign change\n");
    expect(fs.readFileSync(path.join(worktreeAbs, "unstaged.md"), "utf-8")).toBe("unstaged modification\n");
    expect(fs.readFileSync(path.join(worktreeAbs, "untracked.md"), "utf-8")).toBe("untracked content\n");
  });

  test("日本語・空白を含むパスでも対象のみを正確に stage/commit できる", () => {
    const targetRel = "docs/要件 定義/日本語 ファイル.md";
    const repoDir = initRepoWithFiles({
      [targetRel]: "| 項目 | 旧値 |\n",
      "other/日本語 ファイル.md": "other content\n",
    });

    const worktreeRel = ".worktrees/issue-4246-ja";
    const worktreeAbs = path.join(repoDir, worktreeRel);
    runGit(repoDir, ["worktree", "add", worktreeAbs, "-b", "definition/issue-4246-ja", "main"]);

    // 同名末尾の別ファイルを事前 stage しておく
    fs.writeFileSync(path.join(worktreeAbs, "other/日本語 ファイル.md"), "foreign staged\n", "utf-8");
    runGit(worktreeAbs, ["add", "--", "other/日本語 ファイル.md"]);

    const runner = createRealGitRunner((spec) => {
      if (spec.args.includes("traceability-check")) {
        return { exitCode: 0, stdout: makeWholeScopeTraceabilityReport(), stderr: "" };
      }
      return { exitCode: 0, stdout: "ok\n", stderr: "" };
    });

    const input: PrepareDefinitionPrInput = {
      repoRoot: repoDir,
      worktreeRoot: worktreeRel,
      branch: "definition/issue-4246-ja",
      baseRef: "main",
      rootCaseId: "#4246",
      definitionEdits: [
        {
          path: targetRel,
          oldText: "| 項目 | 旧値 |",
          newText: "| 項目 | 新値 |",
        },
      ],
      requiresIndexRegeneration: false,
      stagePaths: [targetRel],
      commitMessage: "docs(definition): 日本語空白パス更新",
      traceabilityReqIds: [],
      generateIndexesGate: makeGate("generate_indexes", worktreeAbs),
      checkIntegrityGate: makeGate("check_integrity", worktreeAbs),
      traceabilityGate: makeGate("traceability-check", worktreeAbs),
    };

    const report = runPrepareDefinitionPr(input, runner);
    expect(report.warnings).toEqual([]);
    expect(report.result.steps.filter((s) => s.status === "fail")).toEqual([]);
    expect(decideExitCode(report)).toBe(0);

    const committedFilesRaw = runGit(worktreeAbs, ["diff-tree", "--no-commit-id", "--name-only", "-z", "-r", "HEAD"]);
    const committedFiles = committedFilesRaw.split("\0").filter((p) => p.length > 0);
    expect(committedFiles).toEqual([targetRel]);

    const statusRaw = runGit(worktreeAbs, ["status", "--porcelain", "-z"]);
    expect(statusRaw.split("\0")).toContain("M  other/日本語 ファイル.md");
  });

  test("measurement-convergence step でも事前 stage 済み無関係ファイルを混入させない", () => {
    const targetRel = "src/common/requirements/TARGET.md";
    const repoDir = initRepoWithFiles({
      [targetRel]: "---\ntitle: t\nupdated: \"2025-01-01\"\n---\n\n本文\n",
      "foreign.md": "initial\n",
    });

    fs.writeFileSync(path.join(repoDir, "foreign.md"), "staged foreign\n", "utf-8");
    runGit(repoDir, ["add", "--", "foreign.md"]);

    const runner = createRealGitRunner(() => null);
    const checkStdout = `- **[NG]** req-updated-freshness: frontmatter updated (2025-01-01) does not match (2026-11-28) for TARGET.md: desc (${targetRel}) → route: intake`;
    const { steps, warnings } = runMeasurementDateConvergence(runner, repoDir, checkStdout);

    expect(warnings).toEqual([]);
    expect(steps.some((s) => s.status === "fail")).toBe(false);

    const committedFilesRaw = runGit(repoDir, ["diff-tree", "--no-commit-id", "--name-only", "-z", "-r", "HEAD"]);
    const committedFiles = committedFilesRaw.split("\0").filter((p) => p.length > 0);
    expect(committedFiles).toEqual([targetRel]);

    const statusRaw = runGit(repoDir, ["status", "--porcelain", "-z"]);
    expect(statusRaw.split("\0")).toContain("M  foreign.md");
  });
});
